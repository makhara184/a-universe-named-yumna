# Public site (Freebuff Sites)

- Site ID: `80748865-14c3-47f3-a9d7-dc060ae38ce8`
- Production URL: https://a-universe-named-yumna-7pz5o1.freebuff.site
- Preview URL: https://a-universe-named-yumna-7pz5o1-preview.freebuff.site
- Manifest: `freebuff-site.json`
- Worker: `sites-worker.js` (serves `dist/` and checks the secret door phrase)
- Build for this host: `VITE_SITE_URL="https://a-universe-named-yumna-7pz5o1.freebuff.site" bun run build`
- Secret phrase: `I LOVE YOU` by default. Set the Worker secret `SECRET_DOOR_PASSWORD` to change it.

# GitHub Pages copy

- Repo: https://github.com/makhara184/a-universe-named-yumna (public)
- URL: https://makhara184.github.io/a-universe-named-yumna/
- Source: `docs/` folder on `main`; Pages source is `main` + `/docs`
- Build for Pages: `VITE_BASE_PATH="a-universe-named-yumna" VITE_SITE_URL="https://makhara184.github.io/a-universe-named-yumna" bun run build`, then copy `dist/` to `docs/` and add `docs/.nojekyll`
- The Pages copy is static only: the secret door API and admin API need the Freebuff Sites Worker.
