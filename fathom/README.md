# Fathom Studio local preview

Run `npm run dev` from this directory to preview the Fathom site at `http://127.0.0.1:8080/`. From the repository root, use `npm run dev:fathom`. Set `PORT` to use a different port, for example `PORT=8082 npm run dev`.

The root `npm run dev` remains the IMA Next.js development server. Fathom is a separate static site under this directory and is deployed from this directory by the `fathom-studio` Cloudflare Pages project.
