# Security policy

## Supported versions

The `main` branch is supported. There are no LTS releases.

## Reporting a vulnerability

Do not open a public issue for a security problem. Use GitHub’s **Private vulnerability reporting** on the repository (Security → Report a vulnerability), or contact the maintainer through the GitHub profile [@Avdh512](https://github.com/Avdh512).

Include:

- affected page or endpoint;
- reproduction steps;
- impact (data exposure, denial of service, XSS, etc.);
- browser/Node versions;
- whether you want credit.

You can expect an acknowledgement within 7 days and a public disclosure once a fix is available, or within 90 days, whichever comes first.

## Scope

In scope:

- the web app at its deployed origin;
- the REST API when run from this repository;
- the browser extension;
- dependency and supply-chain issues;
- data handling in `localStorage` and the demo API store.

Out of scope:

- the archived `legacy/` application (kept for provenance, not deployed);
- social engineering;
- denial of service through enormous local text input (the UI caps at 20,000 characters; the API at 64 KB bodies);
- missing security headers on third-party hosts.

## Security posture

- No secrets are stored in the repository. `.env.example` documents optional configuration only.
- No authentication is implemented. The API’s profile store is in-memory, capped at 50 and explicitly a demo. Do not deploy it as multi-tenant storage.
- User text is processed locally. The only network call is the explicit “Run via API” action.
- CORS is allowlisted when `CORS_ORIGIN` is set.
- Errors do not echo request bodies or stack traces.
- Uploaded handwriting fonts are parsed by the browser’s `FontFace` implementation and kept in memory for the session; the bytes are never persisted or uploaded.

## Dependency updates

`npm audit` runs locally and in CI. Dependabot is not configured; open a PR with the lockfile update and note the advisory.
