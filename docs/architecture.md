# Architecture

NeuroFont is two products on one TypeScript core:

1. **Handwriting studio** — typed text → ruled page → PNG/PDF.
2. **Reading lab** — typeface comparison, readability scoring, accessibility audits and saved reading profiles.

Both are local-first. The API is optional and reuses the same core.

```mermaid
flowchart TB
  subgraph Core["src/core — pure TypeScript"]
    HW[handwriting.ts<br/>wrap · paginate · geometry]
    RD[readability.ts<br/>six formulas · suggestions]
    TY[typography.ts<br/>font registry · presets · CSS export]
    A11[accessibility.ts<br/>10 setup checks]
    CT[contrast.ts<br/>WCAG maths]
    PR[profiles.ts<br/>Zod schemas · JSON]
    ST[sample-texts.ts]
  end

  UI["src/pages + components<br/>React 19 · Vite 8"]
  CANVAS["src/lib/handwriting-render.ts<br/>Canvas 2D"]
  PDF["src/lib/export-handwriting.ts<br/>lazy jsPDF"]
  API["api/app.ts<br/>Express 5"]
  EXT["extension/<br/>Manifest V3"]
  RESEARCH["research/measure_fonts.py<br/>fontTools"]

  Core --> UI
  Core --> API
  Core --> EXT
  HW --> CANVAS --> PDF
  TY --> CANVAS
  RESEARCH -.reads TTF.-> TY
```

## Boundaries

| Module        | Imports                            | Never does                                         |
| ------------- | ---------------------------------- | -------------------------------------------------- |
| `src/core/*`  | each other only                    | touch the DOM, `window`, network, or storage       |
| `src/lib/*`   | core + browser APIs                | own product copy or page state                     |
| `src/pages/*` | components, contexts, core         | contain calculation logic that tests would need    |
| `api/*`       | core + Express                     | serve as the source of truth for personal profiles |
| `extension/*` | a copy of the reading preset logic | read page content or phone home                    |

## Why the core is DOM-free

The readability report, audit and preset normalisation must agree in three places: the browser, the API, and the extension. Keeping them as pure functions makes them cheap to test (138 tests, 95.6% line coverage) and means the UI never waits for a network round-trip just to show a score.

`handwriting.ts` also stays pure: it accepts a `measure(text)` callback. Tests pass a fake 10-px-per-character measurer; the browser passes Canvas `measureText` after the webfont loads. Rendering is isolated in `handwriting-render.ts`.

## Handwriting pipeline

1. **Normalise settings** — clamp sliders, validate colours, reject reading faces as handwriting, drop session-only custom fonts from persistence.
2. **Geometry** — A4 1240×1754 (150 dpi) or US Letter; margins, line height, lines per page.
3. **Wrap + paginate** — split on explicit newlines, wrap words to the content width, break over-long tokens by character, chunk into pages.
4. **Render** — paper fill, optional grain, rules, margin line, date, text baselines, scanned lighting, page number.
5. **Preview** — the same draw function paints the visible canvas.
6. **Export** — PNG of the current page; PDF of every page through lazily imported jsPDF.

The PDF embeds each page as a JPEG at 92% quality. A 1-page A4 export is roughly 250 KB; multi-page exports grow linearly.

## Reading pipeline

1. `analyzeReadability(text)` → surface stats, six scores, suggestions, hardest sentences.
2. `auditReadingEnvironment({ preset, text })` → ten pass/warn/fail checks with fixes.
3. UI renders locally; “Run via API” sends the same payload to `/api/analyze` for a parity check.
4. Profiles persist in `localStorage`; export is a versioned JSON envelope.

## Routing and deployment

`HashRouter` is used so GitHub Pages needs no 404 rewrite. Deep links such as `/#/analyzer` and `/#/docs` work. In Docker, Express serves `dist/` and the API on one origin; the hash route still protects direct navigation.

## Deliberate omissions

- No database. Personal profiles never leave the browser; the API store is in-memory and documented as a demo.
- No server-side font generation. Everything renders on the device.
- No human reading-speed result. The research module measures typeface geometry; the study protocol is documented but not run.
