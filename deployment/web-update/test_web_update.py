import json
import importlib.util
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

HOME = Path.home()
REPO = HOME / "website_finalisation"
CONFIG = REPO / "deployment/web-update/config.json"
SCRIPT = REPO / "deployment/web-update/web_update.py"
COMMAND = shutil.which("web-update")

spec = importlib.util.spec_from_file_location("web_update_under_test", SCRIPT)
web_update = importlib.util.module_from_spec(spec)
spec.loader.exec_module(web_update)

def run_cli(*args, cwd=REPO):
    return subprocess.run([COMMAND, *args], cwd=cwd, text=True, capture_output=True,
                          env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1"}, timeout=15)

class InstalledWebUpdateRecoveryTests(unittest.TestCase):
    def test_default_config_resolves_current_git_root_from_both_workspaces(self):
        self.assertTrue(COMMAND)
        default = json.loads((HOME / ".config/web-update/config.json").read_text())
        root = Path(default["project_dir"]).resolve()
        self.assertEqual(root, REPO.resolve())
        self.assertTrue((root / "package.json").is_file())
        top = subprocess.check_output(["git", "-C", str(root), "rev-parse", "--show-toplevel"], text=True).strip()
        self.assertEqual(Path(top).resolve(), root)
        for cwd in (HOME / "Fathom", REPO):
            result = run_cli("status", cwd=cwd)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertNotIn("E_PROJECT", result.stderr + result.stdout)
            self.assertEqual(json.loads(result.stdout)["project_dir"], str(root))

    def test_bare_command_defaults_to_full_repository_update(self):
        args = web_update.build_parser().parse_args([])
        self.assertEqual(args.operation, "update")
        self.assertIsNone(args.scope)
        private = json.loads((HOME / ".config/web-update/config.json").read_text())
        credential = Path(private["credential_file"])
        self.assertTrue(credential.is_file())
        self.assertEqual(credential.stat().st_mode & 0o077, 0)

    def test_status_is_explicit_and_has_no_implicit_scope(self):
        self.assertTrue(COMMAND)
        result = run_cli("status")
        self.assertEqual(result.returncode, 0, result.stderr)
        data = json.loads(result.stdout)
        self.assertIsNone(data["scope"])
        self.assertEqual(data["project_type"], "nextjs")
        self.assertEqual(Path(data["site_root"]).resolve(), REPO.resolve())
        result = run_cli("--scope", "ima", "status")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout)["scope"], "ima")

    def test_preview_is_read_only_and_bare_update_would_stage_all_changes(self):
        result = run_cli("preview")
        self.assertEqual(result.returncode, 0, result.stderr)
        data = json.loads(result.stdout)
        self.assertTrue(data["would_stage_all_changes"])
        self.assertFalse(data["network_used"])

    def test_site_scopes_discover_types_without_mutating_git_status(self):
        before = subprocess.check_output(["git", "-C", str(REPO), "status", "--porcelain=v1", "--untracked-files=all"], text=True)
        expected = {"ima": "nextjs", "corporate": "static-html", "fathom": "static-html", "shared": "repository", "website": "multi-site"}
        for scope, kind in expected.items():
            result = run_cli("--config", str(CONFIG), "--scope", scope, "status")
            self.assertEqual(result.returncode, 0, result.stderr)
            data = json.loads(result.stdout)
            self.assertEqual(data["project_type"], kind)
            root = "." if scope in ("ima", "website") else ("deployment" if scope == "shared" else scope)
            self.assertEqual(Path(data["site_root"]).resolve(), (REPO / root).resolve())
            if scope not in ("shared", "website"):
                self.assertEqual(data["deployment_config"]["root_directory"], root)
            self.assertFalse(data["network_used"])
        after = subprocess.check_output(["git", "-C", str(REPO), "status", "--porcelain=v1", "--untracked-files=all"], text=True)
        self.assertEqual(after, before)

    def test_static_git_root_does_not_require_package_json(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            subprocess.run(["git", "init", "-q", "-b", "main", str(root)], check=True)
            subprocess.run(["git", "-C", str(root), "config", "user.name", "Web Update Test"], check=True)
            subprocess.run(["git", "-C", str(root), "config", "user.email", "web-update-test@example.invalid"], check=True)
            (root / "index.html").write_text("<title>Static</title>")
            subprocess.run(["git", "-C", str(root), "add", "index.html"], check=True)
            subprocess.run(["git", "-C", str(root), "commit", "-qm", "fixture"], check=True)
            remote = "https://github.com/example/static.git"
            subprocess.run(["git", "-C", str(root), "remote", "add", "origin", remote], check=True)
            config = root / "update-config.json"
            config.write_text(json.dumps({"project_dir": str(root), "remote": "origin", "branch": "main", "expected_url": remote}))
            result = run_cli("--config", str(config), "status", cwd=root)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(json.loads(result.stdout)["project_type"], "static-html")

if __name__ == "__main__":
    unittest.main(verbosity=2)
