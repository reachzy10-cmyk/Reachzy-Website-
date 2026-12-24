import unittest
import tempfile
from pathlib import Path
from unittest.mock import patch

import cloudflare


class CloudflareInventoryTests(unittest.TestCase):
    def test_hostname_allowlist_is_exact(self):
        self.assertEqual(cloudflare.require_hostname("IMA.IMPRIO.ORG."), "ima.imprio.org")
        for hostname in ("*.imprio.org", "notima.imprio.org", "mail.imprio.org", "imprio.org.evil.test"):
            with self.subTest(hostname=hostname), self.assertRaises(cloudflare.CloudflareError):
                cloudflare.require_hostname(hostname)

    def test_address_records_match_only_exact_web_host_and_address_types(self):
        records = [
            {"id": "1", "name": "fathom.imprio.org", "type": "CNAME", "content": "old.example"},
            {"id": "2", "name": "fathom.imprio.org", "type": "TXT", "content": "verification"},
            {"id": "3", "name": "notfathom.imprio.org", "type": "CNAME", "content": "other.example"},
        ]
        self.assertEqual([row["id"] for row in cloudflare.address_records(records, "fathom.imprio.org")], ["1"])

    def test_protected_digest_ignores_only_web_address_records(self):
        records = [
            {"id": "1", "name": "imprio.org", "type": "AAAA", "content": "100::"},
            {"id": "2", "name": "imprio.org", "type": "TXT", "content": "v=spf1 include:example.test ~all"},
            {"id": "3", "name": "_dmarc.imprio.org", "type": "TXT", "content": "v=DMARC1; p=quarantine"},
            {"id": "4", "name": "*.imprio.org", "type": "A", "content": "66.223.49.89"},
        ]
        before = cloudflare.digest(cloudflare.protected_records(records))
        records[0]["content"] = "2001:db8::1"
        self.assertEqual(before, cloudflare.digest(cloudflare.protected_records(records)))
        records[1]["content"] = "v=spf1 include:changed.test ~all"
        self.assertNotEqual(before, cloudflare.digest(cloudflare.protected_records(records)))

    def test_mail_digest_covers_root_spf_and_dmarc(self):
        rows = [
            {"id": "1", "type": "TXT", "name": "imprio.org", "content": "v=spf1 a mx ~all"},
            {"id": "2", "type": "TXT", "name": "_dmarc.imprio.org", "content": "v=DMARC1; p=quarantine"},
            {"id": "3", "type": "A", "name": "imprio.org", "content": "100::"},
        ]
        self.assertEqual({row["id"] for row in cloudflare.mail_records(rows)}, {"1", "2"})

    def test_pages_inventory_paginates_without_per_page_parameter(self):
        class FakeClient:
            def __init__(self):
                self.paths = []

            def request(self, method, path):
                self.paths.append(path)
                page = 1 if "?page=" not in path else int(path.rsplit("=", 1)[1])
                return {"result": [{"name": "site-" + str(page)}], "result_info": {"total_pages": 2}}

        fake = FakeClient()
        self.assertEqual([row["name"] for row in cloudflare.Client.pages(fake, "account")], ["site-1", "site-2"])
        self.assertEqual(fake.paths, ["/accounts/account/pages/projects", "/accounts/account/pages/projects?page=2"])

    def test_pages_custom_domains_use_project_domain_endpoint(self):
        class FakeClient:
            def __init__(self):
                self.paths = []

            def request(self, method, path):
                self.paths.append((method, path))
                return {"result": [{"name": "fathom.imprio.org", "status": "pending"}]}

        fake = FakeClient()
        domains = cloudflare.Client.pages_domains(fake, "account", "fathom-studio")
        self.assertEqual(domains[0]["name"], "fathom.imprio.org")
        self.assertEqual(fake.paths, [("GET", "/accounts/account/pages/projects/fathom-studio/domains")])

    def test_target_record_comparison_does_not_require_new_cloudflare_id(self):
        current = [{"id": "generated", "type": "CNAME", "name": "ima.imprio.org", "content": "ima-site.pages.dev", "proxied": True, "ttl": 1}]
        planned = [{"type": "CNAME", "name": "ima.imprio.org", "content": "ima-site.pages.dev", "proxied": True, "ttl": 1}]
        self.assertEqual(cloudflare.digest(cloudflare.record_values(current)), cloudflare.digest(cloudflare.record_values(planned)))

    def test_target_dns_comparison_ignores_server_generated_metadata(self):
        current = [{"id": "generated", "type": "CNAME", "name": "www.imprio.org", "content": "site.pages.dev", "proxied": True, "ttl": 1, "comment": None, "tags": []}]
        planned = [{"type": "CNAME", "name": "www.imprio.org", "content": "site.pages.dev", "proxied": True, "ttl": 1}]
        self.assertEqual(cloudflare.digest(cloudflare.web_record_values(current)), cloudflare.digest(cloudflare.web_record_values(planned)))

    def test_pages_cname_must_match_selected_project_origin(self):
        project = {"subdomain": "verified-site.pages.dev"}
        cloudflare.verify_pages_origin("corporate", project, "verified-site.pages.dev")
        with self.assertRaises(cloudflare.CloudflareError):
            cloudflare.verify_pages_origin("corporate", project, "other-site.pages.dev")

    def test_audit_is_private_and_contains_only_web_records_and_hashes(self):
        entry = {
            "event": "dns_applied",
            "hostname": "www.imprio.org",
            "before_web_records": [{"type": "A", "content": "66.223.49.89"}],
            "after_web_records": [{"type": "CNAME", "content": "site.pages.dev"}],
            "mail_records_sha256": "digest-only",
        }
        with tempfile.TemporaryDirectory() as folder, patch.object(cloudflare, "state_dir", return_value=Path(folder)):
            path = cloudflare.write_audit(entry)
            self.assertEqual(path.stat().st_mode & 0o077, 0)
            contents = path.read_text()
            self.assertIn("site.pages.dev", contents)
            self.assertNotIn("MX", contents)
            self.assertNotIn("mail.example", contents)


if __name__ == "__main__":
    unittest.main()
