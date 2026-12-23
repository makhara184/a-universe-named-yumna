# Public site (Freebuff Sites)

- Site ID: `80748865-14c3-47f3-a9d7-dc060ae38ce8`
- Production URL: https://a-universe-named-yumna-7pz5o1.freebuff.site
- Preview URL: https://a-universe-named-yumna-7pz5o1-preview.freebuff.site
- Manifest: `freebuff-site.json`
- Worker: `sites-worker.js` (serves `dist/` and checks the secret door phrase)
- Build for this host: `VITE_SITE_URL="https://a-universe-named-yumna-7pz5o1.freebuff.site" bun run build`
- Secret phrase: `I LOVE YOU` by default. Set the Worker secret `SECRET_DOOR_PASSWORD` to change it.
