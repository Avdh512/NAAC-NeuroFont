# Deployment

## Local

```bash
npm install
npm run dev        # http://localhost:5173
npm run api        # http://localhost:8787 + /docs
```

`npm run dev:full` runs both with one terminal. Vite proxies `/api` to port 8787. If you change `PORT`, set `VITE_API_PROXY`.

Build and check:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run preview
```

## Surge (primary live app)

Live at **https://neurofont.surge.sh/**.

```bash
npx surge login          # once, stores a token in ~/.netrc
npm run deploy:surge     # build -> dist/200.html -> surge deploy
```

`npm run deploy:surge` builds with the default base (`/`), writes a `200.html`
fallback and publishes `dist/` to `neurofont.surge.sh`. No `CNAME` is added to
`dist`, because that file would also be served by GitHub Pages and break the
mirror.

Surge ignores `robots.txt` on `*.surge.sh` subdomains; the sitemap still points
at the Surge origin. The static app has no API — the analyzer runs on the local
core there.

## Docker (app + API on one origin)

```bash
docker compose up --build
# http://localhost:8787
# Swagger: http://localhost:8787/docs
```

The image builds the front end, then serves `dist/` from Express. `/api/*` is handled first, so the SPA fallback never swallows API routes.

Environment variables:

| Variable               | Default | Purpose                                                      |
| ---------------------- | ------- | ------------------------------------------------------------ |
| `PORT`                 | `8787`  | HTTP port                                                    |
| `CORS_ORIGIN`          | unset   | Comma-separated allowlist; unset reflects the request origin |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Global API window                                            |
| `RATE_LIMIT_MAX`       | `60`    | Requests per window per IP                                   |
| `TRUST_PROXY`          | unset   | Set `1` behind a reverse proxy                               |

No secret is required. `.env.example` documents the same values.

## GitHub Pages (mirror)

`.github/workflows/deploy-pages.yml` builds with `VITE_BASE=/NAAC-NeuroFont/` and publishes `dist/` as an automatic mirror. The canonical URL points at Surge, so the Pages copy is a fallback, not the advertised demo.

1. Push to `main`.
2. Repository → Settings → Pages → Source: **GitHub Actions**.
3. The workflow deploys on the next push (or run it manually).

Hash routing means deep links work without a 404 rewrite.

## Hosting the API separately

Build the front end with `VITE_API_URL=https://your-api.example.com`. The analyzer’s “Run via API” button then calls that origin; the rest of the app stays local. Set `CORS_ORIGIN` on the API to the front-end origin.

The API is not deployed by this repository. The Docker image is the supported deployment unit.

## Troubleshooting

| Symptom                                   | Fix                                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------ |
| “Could not reach the API” on the analyzer | Start `npm run api`; check `VITE_API_URL`                                                        |
| Blank page on GitHub Pages                | Ensure the build used `VITE_BASE=/NAAC-NeuroFont/` and Pages source is GitHub Actions            |
| Fonts look wrong in the studio            | Wait for the webfont; the layout re-measures after `document.fonts.ready`. Check the Network tab |
| PDF export fails                          | jsPDF is a lazy chunk; confirm it is reachable from the host. Check the console                  |
| Rate limited while testing                | Raise `RATE_LIMIT_MAX` locally or wait for the window                                            |
| `npm` blocked by PowerShell               | Use `npm.cmd` on Windows, or fix the execution policy                                            |
