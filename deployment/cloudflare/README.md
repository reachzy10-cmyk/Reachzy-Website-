# Imprio Cloudflare deployment state

Updated 2026-12-22. The repository root is the IMA Next.js/OpenNext Worker application. Corporate static assets live in corporate/ and Fathom static assets in fathom/. The Cloudflare projects below were created as direct-upload Pages projects; they are not Git-connected. Web Update's Git push does not deploy them.

Fathom direct uploads are automated by `.github/workflows/deploy-fathom.yml`. It uploads `fathom/` to the existing `fathom-studio` Pages project whenever that directory changes on `main`. GitHub Actions requires a repository Actions secret named `CLOUDFLARE_API_TOKEN` with Cloudflare Pages edit permission for this account. Once configured, `web-update` continues to sync GitHub only; the GitHub workflow performs the Cloudflare upload.

| Site | Project | Project ID | Deployment | Status / hostname |
| --- | --- | --- | --- | --- |
| Corporate | imprio-corporate | 9cee0ae3-c358-400e-b748-dca7aa624447 | 31b99275-e646-414e-b618-c5f973737dff | www.imprio.org active; pages.dev works |
| Fathom | fathom-studio | 8fe42ca6-cfeb-4537-9201-2ac44ce76004 | 7fa574db-c1ec-40d4-9626-2113a1fe09b7 | fathom.imprio.org active; pages.dev works |
| IMA | reachzy-website | existing Worker | unchanged | imprio.org returns IMA (200); ima.imprio.org still 520 |

Cloudflare API confirmed both Pages deployments successful and both listed custom domains active. HTTPS checks returned 200 and the intended titles at www.imprio.org and fathom.imprio.org. The apex remains on IMA. Do not cut over the apex until ima.imprio.org is bound to IMA and verified healthy. The Worker script GET returned 403 “No access to the specified resource”; Worker domains GET returned 403, error 10000 “Authentication error”. Required access to complete IMA is Workers Scripts Read to inspect reachzy-website, Workers Editor at the account/Workers product scope, and Zone → Workers Routes → Write scoped to imprio.org to attach ima.imprio.org. Cloudflare currently does not support per-Worker roles for Custom Domains.

## DNS changes and protected records

Only two records changed:

- www.imprio.org: proxied A 66.223.49.89 → proxied CNAME imprio-corporate.pages.dev.
- fathom.imprio.org: proxied CNAME to 4410bc4e-ec14-49a3-a5ca-b33ae96df40c.cfargotunnel.com → proxied CNAME fathom-studio-9d3.pages.dev.

The mail digest remained 5d79b83d44a9d63ce774b08832231bf924fd7dcd53994c585c5f48b44a9a0fc9. The protected DNS digest remained dc4cbcf6851cb5b262e26772e6824491bf6df66d0cbbabf2df2a8546e8dec13a. No mail, wildcard, unrelated DNS record, IMA Worker binding, or apex record was changed. Per-host rollback audits are in the ignored mode-0600 deployment/cloudflare/.state/ directory.

Rollback for www: restore the original proxied A 66.223.49.89 from the matching private audit and detach the Pages domain if needed. Rollback for Fathom: restore the original proxied tunnel CNAME and detach the Pages domain if needed. Then verify HTTPS and protected/mail digests. Do not roll back or change the apex as part of either host rollback.

## Revalidation

Run with CLOUDFLARE_API_TOKEN in the process environment; the helper does not print or persist the credential:

    python3 deployment/cloudflare/cloudflare.py inventory
    python3 deployment/cloudflare/cloudflare.py validate

The guard can inspect the zone, Pages projects/domains and protected DNS. It cannot validate the existing IMA Worker with the current token.
