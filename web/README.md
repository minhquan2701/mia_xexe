# miaxexe (web)

Private two-person web app: Home (days together, countdown, "I miss u"), Chat, Map (foreground-only live location), shared List, and Us (dog + settings). No photos — this is the photo-free web counterpart to the iOS app in `mia_xexe/`.

Login is just "pick your name" (Quan / Mia), stored on the device. There are no passwords — access is controlled only by whoever has the app link.

## Develop

```sh
npm install
npm run dev
```

Needs `.env.local` (copy `.env.example`) with your Supabase project's URL and publishable key.

## Deploy

Pushing to `main` with changes under `web/` runs `.github/workflows/deploy-web.yml`, which builds the app and publishes it to GitHub Pages. One-time setup: in the repo's Settings → Pages, set "Build and deployment: Source" to **GitHub Actions**.

Live at `https://<your-github-username>.github.io/mia_xexe/` once deployed.
