# `web-update`

The installed command points at `~/website_finalisation` and syncs that entire Git repository to `origin/main`. Running `web-update` with no arguments stages all non-ignored repository changes, creates a commit when needed, pushes to GitHub, and verifies that remote `main` matches the local commit. It does not call Cloudflare or deploy a site.

The command works from any current directory. Its project and authentication settings live in the private user config at `~/.config/web-update/config.json`; the GitHub credential store is outside this repository and must remain private (`0600`). The checked-in `config.json` is a non-secret template and contains no credential path for this device.

Install this checked-in command on the Termux device with:

```sh
install -m 700 deployment/web-update/web_update.py /data/data/com.termux/files/usr/bin/web-update
```

Optional local-only checks are explicit commands:

```sh
web-update status
web-update preview
web-update validate
web-update --scope fathom status
```

The configured scopes are useful for inspection; the bare command has no scope and syncs the full repository. To start all local website previews together, run `sh scripts/preview-all-sites.sh` from this repository. It starts IMA on port 3000, corporate on 8081, and Fathom on 8080.
