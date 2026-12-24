#!/usr/bin/env python3
"""Guarded Cloudflare inventory, DNS planning, apply, validation and rollback."""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import stat
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any


API = "https://api.cloudflare.com/client/v4"
CONFIG_PATH = Path(__file__).with_name("projects.json")
WEB_HOSTS = {"imprio.org", "www.imprio.org", "ima.imprio.org", "fathom.imprio.org"}
ADDRESS_TYPES = {"A", "AAAA", "CNAME"}


class CloudflareError(RuntimeError):
    def __init__(self, message: str, code: int | str | None = None):
        super().__init__(message)
        self.code = code


def canonical_json(value: Any) -> bytes:
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


def digest(value: Any) -> str:
    return hashlib.sha256(canonical_json(value)).hexdigest()


def record_values(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [{key: value for key, value in row.items() if key != "id"} for row in records]


def web_record_values(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    fields = ("type", "name", "content", "proxied", "ttl")
    return [{key: row[key] for key in fields if key in row} for row in records]


def clean_record(record: dict[str, Any]) -> dict[str, Any]:
    fields = ("id", "type", "name", "content", "proxied", "ttl", "priority", "comment", "tags")
    return {key: record[key] for key in fields if key in record}


def address_records(records: list[dict[str, Any]], hostname: str) -> list[dict[str, Any]]:
    return sorted(
        [clean_record(row) for row in records if row.get("name", "").lower() == hostname.lower() and row.get("type") in ADDRESS_TYPES],
        key=lambda row: (row.get("type", ""), row.get("content", ""), row.get("id", "")),
    )


def protected_records(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return sorted(
        [clean_record(row) for row in records if not (row.get("name", "").lower() in WEB_HOSTS and row.get("type") in ADDRESS_TYPES)],
        key=lambda row: (row.get("name", ""), row.get("type", ""), row.get("content", ""), row.get("id", "")),
    )


def mail_records(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    def is_mail(row: dict[str, Any]) -> bool:
        name = row.get("name", "").lower()
        value = row.get("content", "").lower()
        return (
            row.get("type") == "MX"
            or "_domainkey" in name
            or "_dmarc" in name
            or "partnerships" in name
            or (row.get("type") == "TXT" and (name == "imprio.org" or "v=spf1" in value or "brevo-code:" in value))
        )

    return sorted(
        [clean_record(row) for row in records if is_mail(row)],
        key=lambda row: (row.get("name", ""), row.get("type", ""), row.get("content", ""), row.get("id", "")),
    )


def require_hostname(hostname: str) -> str:
    normalized = hostname.rstrip(".").lower()
    if normalized not in WEB_HOSTS:
        raise CloudflareError("Hostname is outside the approved web-host allowlist")
    return normalized


def read_config() -> dict[str, Any]:
    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    if config.get("schema_version") != 1:
        raise CloudflareError("Unsupported projects.json schema")
    return config


class Client:
    def __init__(self, token: str):
        if not token:
            raise CloudflareError("CLOUDFLARE_API_TOKEN is not set")
        self.token = token

    def request(self, method: str, path: str, body: dict[str, Any] | None = None) -> dict[str, Any]:
        data = canonical_json(body) if body is not None else None
        request = urllib.request.Request(
            API + path,
            data=data,
            method=method,
            headers={
                "Authorization": "Bearer " + self.token,
                "Accept": "application/json",
                "Content-Type": "application/json",
                "User-Agent": "imprio-website-deployment/1.0",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=25) as response:
                payload = json.load(response)
        except urllib.error.HTTPError as error:
            try:
                payload = json.loads(error.read().decode("utf-8"))
                errors = payload.get("errors", [])
                codes = [item.get("code") for item in errors]
                messages = [item.get("message") for item in errors if item.get("message")]
            except Exception:
                codes = []
                messages = []
            detail = ": " + "; ".join(str(message) for message in messages) if messages else ""
            raise CloudflareError(f"Cloudflare API returned HTTP {error.code}{detail}", codes[0] if codes else error.code) from None
        except (urllib.error.URLError, TimeoutError) as error:
            raise CloudflareError("Cloudflare API request failed or timed out") from None
        if not payload.get("success"):
            errors = payload.get("errors", [])
            code = errors[0].get("code") if errors else None
            raise CloudflareError("Cloudflare API rejected the request", code)
        return payload

    def pages(self, account_id: str) -> list[dict[str, Any]]:
        page = 1
        result: list[dict[str, Any]] = []
        while True:
            query = "" if page == 1 else "?page=" + str(page)
            payload = self.request("GET", f"/accounts/{account_id}/pages/projects{query}")
            batch = payload.get("result", [])
            if not isinstance(batch, list):
                raise CloudflareError("Cloudflare Pages project listing had an unexpected shape")
            result.extend(batch)
            info = payload.get("result_info", {})
            if page >= int(info.get("total_pages", page)):
                break
            page += 1
        return result

    def pages_domains(self, account_id: str, project_name: str) -> list[dict[str, Any]]:
        payload = self.request(
            "GET", f"/accounts/{account_id}/pages/projects/{project_name}/domains"
        )
        result = payload.get("result", [])
        if not isinstance(result, list):
            raise CloudflareError("Cloudflare Pages domain listing had an unexpected shape")
        return result

    def dns(self, zone_id: str) -> list[dict[str, Any]]:
        page = 1
        result: list[dict[str, Any]] = []
        while True:
            payload = self.request("GET", f"/zones/{zone_id}/dns_records?per_page=100&page={page}")
            batch = payload.get("result", [])
            if not isinstance(batch, list):
                raise CloudflareError("Cloudflare DNS listing had an unexpected shape")
            result.extend(batch)
            info = payload.get("result_info", {})
            if page >= int(info.get("total_pages", page)):
                break
            page += 1
        return result


def make_client() -> Client:
    return Client(os.environ.get("CLOUDFLARE_API_TOKEN", ""))


def state_dir() -> Path:
    directory = Path(__file__).with_name(".state")
    directory.mkdir(mode=0o700, exist_ok=True)
    directory.chmod(0o700)
    return directory


def write_private(path: Path, value: dict[str, Any]) -> None:
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as stream:
        json.dump(value, stream, indent=2, sort_keys=True)
        stream.write("\n")
    path.chmod(stat.S_IRUSR | stat.S_IWUSR)


def write_audit(entry: dict[str, Any]) -> Path:
    """Persist only the selected web host records and protected-record digests."""
    path = state_dir() / ("change-" + digest(entry)[:24] + ".private.json")
    write_private(path, entry)
    return path


def collect(client: Client, config: dict[str, Any]) -> dict[str, Any]:
    cloud = config["cloudflare"]
    zone_id = cloud["zone_id"]
    zone_payload = client.request("GET", f"/zones/{zone_id}")
    zone = zone_payload.get("result", {})
    if zone.get("id") != zone_id or zone.get("name") != cloud["zone_name"]:
        raise CloudflareError("The configured zone ID did not resolve to the expected zone")
    if (zone.get("account") or {}).get("id") != cloud["account_id"]:
        raise CloudflareError("The zone belongs to a different Cloudflare account")
    records = client.dns(zone_id)
    pages = client.pages(cloud["account_id"])
    token_status = client.request("GET", "/user/tokens/verify").get("result", {}).get("status")
    return {"zone": zone, "records": records, "pages": pages, "token_status": token_status}


def sanitized_inventory(snapshot: dict[str, Any], config: dict[str, Any]) -> dict[str, Any]:
    records = snapshot["records"]
    cloud = config["cloudflare"]
    website = []
    for host in sorted(WEB_HOSTS):
        matching = address_records(records, host)
        if matching:
            website.append({"hostname": host, "records": [{k: row.get(k) for k in ("id", "type", "content", "proxied", "ttl", "priority")} for row in matching]})
    wildcard = address_records(records, "*.imprio.org")
    mail = mail_records(records)
    projects = []
    for project in snapshot["pages"]:
        projects.append({
            "name": project.get("name"),
            "production_branch": project.get("production_branch"),
            "domains": project.get("domains", []),
            "build_config": project.get("build_config", {}),
            "source": project.get("source"),
        })
    return {
        "account_id": cloud["account_id"],
        "zone_id": cloud["zone_id"],
        "zone_name": snapshot["zone"].get("name"),
        "zone_status": snapshot["zone"].get("status"),
        "token_status": snapshot["token_status"],
        "dns_record_count": len(records),
        "website_address_records": website,
        "wildcard_web_record": [{k: row.get(k) for k in ("type", "content", "proxied", "ttl")} for row in wildcard],
        "mail_record_count": len(mail),
        "mail_record_names_and_types": sorted({row.get("type", "") + " " + row.get("name", "") for row in mail}),
        "mail_records_sha256": digest(mail),
        "protected_dns_sha256": digest(protected_records(records)),
        "pages_project_count": len(snapshot["pages"]),
        "pages_projects": projects,
    }


def cmd_inventory(args: argparse.Namespace) -> int:
    config = read_config()
    client = make_client()
    snapshot = collect(client, config)
    snapshot["captured_at"] = dt.datetime.now(dt.timezone.utc).isoformat()
    filename = "inventory-" + dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ") + ".private.json"
    path = Path(args.out) if args.out else state_dir() / filename
    write_private(path, snapshot)
    print(json.dumps({"inventory": sanitized_inventory(snapshot, config), "private_snapshot": str(path), "snapshot_mode": "0600"}, indent=2))
    return 0


def project_plan(config: dict[str, Any]) -> dict[str, Any]:
    return {
        "repository": config["repository"],
        "sites": config["sites"],
        "steps": [
            "Create corporate and Fathom through Git-integrated Pages; do not use direct upload.",
            "Attach and test ima.imprio.org on the existing IMA Worker before the apex changes.",
            "Reconcile the existing Fathom Tunnel hostname before attaching the completed Fathom site.",
            "Transfer imprio.org to the corporate Pages project only after owner approval and a rollback-ready preview.",
        ],
        "writes": [],
    }


def verify_pages_origin(project_name: str, project: dict[str, Any], target: str) -> None:
    expected = project.get("subdomain") or (project_name + ".pages.dev")
    if target.rstrip(".").lower() != str(expected).rstrip(".").lower():
        raise CloudflareError("DNS CNAME target does not match the selected Pages project's verified pages.dev origin")


def cmd_plan(args: argparse.Namespace) -> int:
    if args.hostname:
        return cmd_plan_dns(args)
    config = read_config()
    print(json.dumps(project_plan(config), indent=2))
    return 0


def cmd_plan_dns(args: argparse.Namespace) -> int:
    hostname = require_hostname(args.hostname)
    if args.type not in ADDRESS_TYPES:
        raise CloudflareError("Only A, AAAA, or CNAME records are allowed")
    config = read_config()
    project = next((p for p in config["sites"].values() if p.get("project_name") == args.pages_project), None)
    if project is None or "Pages" not in project.get("platform", ""):
        raise CloudflareError("The selected target must be a configured Pages project")
    if hostname not in project.get("domains", [project.get("hostname")]):
        raise CloudflareError("The selected Pages project is not assigned to that hostname")
    if args.type == "CNAME" and ("/" in args.content or "://" in args.content or not args.content.endswith(".pages.dev")):
        raise CloudflareError("Pages DNS CNAME target must be the exact project hostname ending in .pages.dev")
    client = make_client()
    snapshot = collect(client, config)
    current = address_records(snapshot["records"], hostname)
    target = {"type": args.type, "name": hostname, "content": args.content, "proxied": args.proxied == "true", "ttl": 1}
    if args.type == "MX":
        raise CloudflareError("Mail record types are never accepted")
    pages = next((row for row in snapshot["pages"] if row.get("name") == args.pages_project), None)
    if pages is None:
        raise CloudflareError("The selected Pages project is not present in the verified account inventory")
    if args.type == "CNAME":
        verify_pages_origin(args.pages_project, pages, args.content)
    attached = any(
        domain.get("name") == hostname
        for domain in client.pages_domains(config["cloudflare"]["account_id"], args.pages_project)
    )
    body = {
        "schema_version": 1,
        "created_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "zone_id": config["cloudflare"]["zone_id"],
        "account_id": config["cloudflare"]["account_id"],
        "hostname": hostname,
        "pages_project": args.pages_project,
        "pages_domain_attached_at_plan_time": attached,
        "before": current,
        "before_sha256": digest(current),
        "protected_dns_sha256": digest(protected_records(snapshot["records"])),
        "mail_records_sha256": digest(mail_records(snapshot["records"])),
        "target": target,
    }
    body["plan_sha256"] = digest(body)
    path = Path(args.out) if args.out else state_dir() / f"dns-plan-{hostname.replace('.', '-')}-{body['plan_sha256'][:12]}.private.json"
    write_private(path, body)
    print(json.dumps({"plan": {k: v for k, v in body.items() if k != "before"}, "before_records": [{k: row.get(k) for k in ("id", "type", "content", "proxied", "ttl", "priority")} for row in current], "plan_file": str(path), "writes": [], "ready_for_apply": attached}, indent=2))
    return 0


def load_plan(path: str) -> dict[str, Any]:
    plan = json.loads(Path(path).read_text(encoding="utf-8"))
    if plan.get("schema_version") != 1:
        raise CloudflareError("Unsupported DNS plan schema")
    stored = plan.get("plan_sha256")
    core = {key: value for key, value in plan.items() if key != "plan_sha256"}
    if stored != digest(core):
        raise CloudflareError("DNS plan digest does not match its contents")
    require_hostname(plan.get("hostname", ""))
    if plan.get("target", {}).get("type") not in ADDRESS_TYPES:
        raise CloudflareError("DNS plan contains an unsupported target type")
    return plan


def confirm(args: argparse.Namespace, plan: dict[str, Any]) -> None:
    if not args.apply:
        raise CloudflareError("No changes made; pass --apply after reviewing the plan and obtaining owner approval")
    if not args.approval_ref.strip():
        raise CloudflareError("An owner approval reference is required")
    if args.confirm_sha256 != plan["plan_sha256"]:
        raise CloudflareError("The supplied plan confirmation does not match this plan")


def require_safe_prestate(client: Client, config: dict[str, Any], plan: dict[str, Any], expect_target: bool) -> dict[str, Any]:
    snapshot = collect(client, config)
    hostname = plan["hostname"]
    current = address_records(snapshot["records"], hostname)
    expected = [plan["target"]] if expect_target else plan["before"]
    current_digest = digest(current) if not expect_target else digest(web_record_values(current))
    expected_digest = digest(expected) if not expect_target else digest(web_record_values(expected))
    if current_digest != expected_digest:
        actual = web_record_values(current) if expect_target else record_values(current)
        planned = web_record_values(expected) if expect_target else record_values(expected)
        raise CloudflareError(
            "Current host DNS differs from the expected record set; refusing to overwrite it (actual="
            + json.dumps(actual, sort_keys=True) + ", expected=" + json.dumps(planned, sort_keys=True) + ")"
        )
    if digest(protected_records(snapshot["records"])) != plan["protected_dns_sha256"]:
        raise CloudflareError("A protected non-web or mail DNS record changed since planning")
    if digest(mail_records(snapshot["records"])) != plan["mail_records_sha256"]:
        raise CloudflareError("Mail DNS changed since planning")
    pages = next((row for row in snapshot["pages"] if row.get("name") == plan["pages_project"]), None)
    domains = client.pages_domains(config["cloudflare"]["account_id"], plan["pages_project"]) if pages else []
    if not pages or not any(domain.get("name") == hostname for domain in domains):
        raise CloudflareError("The target Pages project and hostname binding are not both visible; DNS apply is blocked")
    return snapshot


def restore_records(client: Client, config: dict[str, Any], hostname: str, desired: list[dict[str, Any]]) -> None:
    current = address_records(client.dns(config["cloudflare"]["zone_id"]), hostname)
    for row in current:
        client.request("DELETE", f"/zones/{config['cloudflare']['zone_id']}/dns_records/{row['id']}")
    for row in desired:
        body = {key: row[key] for key in ("type", "name", "content", "proxied", "ttl", "priority") if key in row}
        client.request("POST", f"/zones/{config['cloudflare']['zone_id']}/dns_records", body)


def cmd_apply_dns(args: argparse.Namespace) -> int:
    plan = load_plan(args.plan)
    confirm(args, plan)
    config = read_config()
    if plan["zone_id"] != config["cloudflare"]["zone_id"] or plan["account_id"] != config["cloudflare"]["account_id"]:
        raise CloudflareError("DNS plan targets a different account or zone")
    client = make_client()
    require_safe_prestate(client, config, plan, expect_target=False)
    try:
        restore_records(client, config, plan["hostname"], [plan["target"]])
        post_snapshot = require_safe_prestate(client, config, plan, expect_target=True)
    except Exception as original:
        try:
            restore_records(client, config, plan["hostname"], plan["before"])
            state = "original DNS restore attempted"
        except Exception:
            state = "rollback outcome uncertain; inspect Cloudflare before retrying"
        reason = str(original)
        code = original.code if isinstance(original, CloudflareError) else None
        raise CloudflareError(f"DNS apply failed: {reason}; {state}", code) from None
    after = address_records(post_snapshot["records"], plan["hostname"])
    audit = {"event": "dns_applied", "at": dt.datetime.now(dt.timezone.utc).isoformat(),
             "hostname": plan["hostname"], "pages_project": plan["pages_project"],
             "approval_ref": args.approval_ref, "plan_sha256": plan["plan_sha256"],
             "before_web_records": record_values(plan["before"]), "after_web_records": record_values(after),
             "mail_records_sha256": plan["mail_records_sha256"], "protected_dns_sha256": plan["protected_dns_sha256"]}
    try:
        audit_path = write_audit(audit)
    except OSError:
        print(json.dumps({"status": "applied_audit_write_failed", "hostname": plan["hostname"], "plan_sha256": plan["plan_sha256"]}, indent=2), file=sys.stderr)
        return 2
    print(json.dumps({"status": "applied", "hostname": plan["hostname"], "approval_ref": args.approval_ref, "audit_file": str(audit_path), "mail_records_sha256": plan["mail_records_sha256"]}, indent=2))
    return 0


def cmd_rollback_dns(args: argparse.Namespace) -> int:
    plan = load_plan(args.plan)
    confirm(args, plan)
    config = read_config()
    client = make_client()
    require_safe_prestate(client, config, plan, expect_target=True)
    try:
        restore_records(client, config, plan["hostname"], plan["before"])
        after = client.dns(config["cloudflare"]["zone_id"])
        if digest(record_values(address_records(after, plan["hostname"]))) != digest(record_values(plan["before"])):
            raise CloudflareError("Restored host record set did not match the recorded before state")
        if digest(protected_records(after)) != plan["protected_dns_sha256"] or digest(mail_records(after)) != plan["mail_records_sha256"]:
            raise CloudflareError("Protected or mail DNS changed during rollback")
    except Exception as error:
        raise CloudflareError(f"Rollback failed ({type(error).__name__}); inspect Cloudflare before retrying") from None
    audit = {"event": "dns_rolled_back", "at": dt.datetime.now(dt.timezone.utc).isoformat(),
             "hostname": plan["hostname"], "pages_project": plan["pages_project"],
             "approval_ref": args.approval_ref, "plan_sha256": plan["plan_sha256"],
             "before_web_records": record_values([plan["target"]]), "after_web_records": record_values(plan["before"]),
             "mail_records_sha256": plan["mail_records_sha256"], "protected_dns_sha256": plan["protected_dns_sha256"]}
    try:
        audit_path = write_audit(audit)
    except OSError:
        print(json.dumps({"status": "rolled_back_audit_write_failed", "hostname": plan["hostname"], "plan_sha256": plan["plan_sha256"]}, indent=2), file=sys.stderr)
        return 2
    print(json.dumps({"status": "rolled_back", "hostname": plan["hostname"], "approval_ref": args.approval_ref, "audit_file": str(audit_path), "mail_records_sha256": plan["mail_records_sha256"]}, indent=2))
    return 0


def cmd_validate(args: argparse.Namespace) -> int:
    config = read_config()
    client = make_client()
    snapshot = collect(client, config)
    expected = config["sites"]
    output = []
    for name, site in expected.items():
        project = next((row for row in snapshot["pages"] if row.get("name") == site.get("project_name")), None)
        if "Pages" not in site.get("platform", ""):
            output.append({"site": name, "status": "manual_worker_validation_required", "project_name": site["project_name"]})
            continue
        domains = site.get("domains", [site["hostname"]])
        domain_rows = client.pages_domains(config["cloudflare"]["account_id"], site["project_name"]) if project else []
        by_name = {row.get("name"): row for row in domain_rows}
        attached = {domain: domain in by_name for domain in domains}
        domain_status = {domain: by_name[domain].get("status") for domain in domains if domain in by_name}
        output.append({
            "site": name,
            "project_name": site["project_name"],
            "status": "ready" if all(attached.values()) and all(domain_status.get(domain) == "active" for domain in domains) else "not_ready",
            "project_found": bool(project),
            "domain_attached": attached,
            "domain_status": domain_status,
            "production_branch": project.get("production_branch") if project else None,
        })
    result = {"zone": snapshot["zone"].get("name"), "pages_project_count": len(snapshot["pages"]), "sites": output, "mail_records_sha256": digest(mail_records(snapshot["records"])), "protected_dns_sha256": digest(protected_records(snapshot["records"]))}
    print(json.dumps(result, indent=2))
    return 0 if all(row["status"] in {"ready", "manual_worker_validation_required"} for row in output) else 2


def parser() -> argparse.ArgumentParser:
    result = argparse.ArgumentParser(description=__doc__)
    sub = result.add_subparsers(dest="command")
    inventory = sub.add_parser("inventory", help="read and summarize current Cloudflare state")
    inventory.add_argument("--out")
    plan = sub.add_parser("plan", help="print the site plan without changes")
    plan.add_argument("--hostname")
    plan.add_argument("--type", choices=sorted(ADDRESS_TYPES))
    plan.add_argument("--content")
    plan.add_argument("--proxied", choices=("true", "false"), default="true")
    plan.add_argument("--pages-project")
    plan.add_argument("--out")
    plan_dns = sub.add_parser("plan-dns", help="create a private compare-and-swap DNS plan")
    plan_dns.add_argument("--hostname", required=True)
    plan_dns.add_argument("--type", required=True, choices=sorted(ADDRESS_TYPES))
    plan_dns.add_argument("--content", required=True)
    plan_dns.add_argument("--proxied", choices=("true", "false"), default="true")
    plan_dns.add_argument("--pages-project", required=True)
    plan_dns.add_argument("--out")
    for name in ("apply-dns", "rollback-dns"):
        command = sub.add_parser(name)
        command.add_argument("--plan", required=True)
        command.add_argument("--approval-ref", required=True)
        command.add_argument("--confirm-sha256", required=True)
        command.add_argument("--apply", action="store_true")
    sub.add_parser("validate", help="read Cloudflare projects and attached domains")
    return result


def main(argv: list[str] | None = None) -> int:
    args = parser().parse_args(argv)
    try:
        if args.command == "inventory":
            return cmd_inventory(args)
        if args.command == "plan":
            if args.hostname:
                required = (args.type, args.content, args.pages_project)
                if not all(required):
                    raise CloudflareError("DNS plans require --type, --content, and --pages-project")
                return cmd_plan_dns(args)
            print(json.dumps(project_plan(read_config()), indent=2))
            return 0
        if args.command == "plan-dns":
            return cmd_plan_dns(args)
        if args.command == "apply-dns":
            return cmd_apply_dns(args)
        if args.command == "rollback-dns":
            return cmd_rollback_dns(args)
        if args.command == "validate":
            return cmd_validate(args)
        parser().print_help()
        return 0
    except (CloudflareError, OSError, ValueError, KeyError, json.JSONDecodeError) as error:
        detail = f" (Cloudflare code {error.code})" if isinstance(error, CloudflareError) and error.code is not None else ""
        print(json.dumps({"error": str(error), "code": error.code if isinstance(error, CloudflareError) else None}) if args and getattr(args, "command", None) else str(error), file=sys.stderr)
        if detail:
            print("Cloudflare API error code:" + str(error.code), file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
