# API

Express 5 + TypeScript, run with `tsx`. It imports the same `src/core` functions as the browser app.

```bash
npm run api        # http://localhost:8787
```

- Swagger UI: <http://localhost:8787/docs>
- OpenAPI JSON: <http://localhost:8787/openapi.json>
- Health: <http://localhost:8787/api/health>

Full endpoint documentation, validation rules, rate limits and curl examples live in [`../docs/api.md`](../docs/api.md).

## Layout

| File         | Responsibility                                   |
| ------------ | ------------------------------------------------ |
| `app.ts`     | middleware, routes, validation, static front end |
| `server.ts`  | listen + graceful shutdown                       |
| `openapi.ts` | OpenAPI 3.1 document                             |
| `store.ts`   | capped in-memory demo profile store              |

## Tests

`tests/api/api.test.ts` uses SuperTest against `createApp({ rateLimits: false })` and covers health, fonts, analysis, validation, malformed JSON, profile CRUD, the 50-profile cap, 404s, security headers and rate limiting.

## Security posture

No authentication, no cookies, no user content persisted. The profile store is explicitly a demo and resets when the process exits. Do not expose it as multi-tenant storage. CORS is allowlisted through `CORS_ORIGIN`; rate limits are configurable through env vars.
