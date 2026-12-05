# API

The API is optional. The web app works without it; it exists for integrations, parity testing and the extension.

- Base URL locally: `http://localhost:8787`
- OpenAPI 3.1: `/openapi.json`
- Swagger UI: `/docs` (server route, not the app’s `/#/docs`)
- Content type: `application/json`
- Body limit: 64 KB
- Text limit: 20,000 characters
- Rate limits: 60 requests/minute per IP, 30 analyses/minute
- Demo profile store: in memory, max 50 entries, resets on restart

## Endpoints

| Method   | Path                | Result                                      |
| -------- | ------------------- | ------------------------------------------- |
| `GET`    | `/api/health`       | status, version, uptime                     |
| `GET`    | `/api/fonts`        | registry, weights, licence, WOFF2/TTF URLs  |
| `POST`   | `/api/analyze`      | readability report + setup audit + contrast |
| `GET`    | `/api/profiles`     | list demo profiles + storage note           |
| `POST`   | `/api/profiles`     | create `{ name, preset }`                   |
| `GET`    | `/api/profiles/:id` | read one                                    |
| `PUT`    | `/api/profiles/:id` | update `name` and/or `preset`               |
| `DELETE` | `/api/profiles/:id` | delete (204)                                |

## Analyze

```bash
curl -s http://localhost:8787/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "The cat sat on the mat. The dog ran away. The sun was warm.",
    "preset": {
      "fontId": "neurofont-reading",
      "sizePx": 19,
      "lineHeight": 1.7,
      "letterSpacingEm": 0.01,
      "wordSpacingEm": 0.08,
      "measureCh": 66,
      "weight": 400,
      "inkColor": "#1B1B1B",
      "paperColor": "#FBF7EE",
      "tintColor": "#E8DCC4"
    }
  } | jq '{ease: .readability.scores.fleschReadingEase, grade: .audit.grade}'
```

Response shape (abridged):

```json
{
  "readability": {
    "applicable": true,
    "script": "latin",
    "stats": { "words": 13, "sentences": 3, "avgWordsPerSentence": 4.3 },
    "scores": {
      "fleschReadingEase": 105.1,
      "fleschKincaidGrade": 1.2,
      "gunningFog": 3.3,
      "smog": 4.4,
      "colemanLiau": 3.2,
      "automatedReadabilityIndex": 0.5
    },
    "band": "very-easy",
    "suggestions": [],
    "hardestSentences": []
  },
  "audit": {
    "checks": [{ "id": "contrast", "status": "pass", "measured": "16.11:1" }],
    "score": 100,
    "grade": "A",
    "verdict": "This reading setup passes every check."
  },
  "contrast": { "ratio": 16.11, "largeText": false, "level": "AAA", "passesAA": true },
  "preset": { "...": "normalised preset" },
  "meta": { "version": "2.0.0", "engine": "neurofont-core", "generatedAt": "…" }
}
```

`preset` is optional. When omitted the shipped default is used. When supplied, unknown fonts, missing weights and out-of-range numbers are rejected by the shared Zod schema. Local storage and JSON imports use the same schema, so an exported profile validates everywhere.

## Errors

```json
{
  "error": {
    "code": "invalid_request",
    "message": "Paste some text to analyze",
    "issues": [{ "path": "text", "message": "Paste some text to analyze" }]
  }
}
```

| Status | Code              | Meaning                            |
| ------ | ----------------- | ---------------------------------- |
| 400    | `invalid_request` | Zod validation failed              |
| 400    | `invalid_json`    | body is not JSON                   |
| 404    | `not_found`       | unknown route or profile           |
| 409    | `profile_limit`   | 50 demo profiles already exist     |
| 429    | `rate_limited`    | budget exceeded                    |
| 500    | `internal_error`  | unexpected failure (no stack sent) |

## Security notes

- `x-powered-by` disabled; `nosniff`, `no-referrer`, `DENY` framing and a restrictive permissions policy are set.
- CORS is restricted by `CORS_ORIGIN` when set; no credentials are allowed.
- No authentication: do not deploy the demo profile store as multi-tenant storage. It is explicitly in-memory.
- Errors never echo request bodies or stack traces.

## Profiles are client-side

The browser’s `localStorage` is the source of truth. `/api/profiles` is a validation playground and integration demo, not sync storage. Import/export uses the same `schemaVersion: 1` envelope either way.
