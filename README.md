<div align="center">

<img src="assets/banner.svg" width="860" alt="NeuroFont — type it, hand it in">

<h1>NeuroFont</h1>

<p><em>Type it. Hand it in. Then make it readable.</em><br>
Turn typed notes into a handwritten page on ruled paper — then tune the type until reading feels easier.</p>

<a href="https://avdh512.github.io/NAAC-NeuroFont/">
  <img src="https://img.shields.io/badge/%E2%96%B6%20OPEN%20THE%20APP-GitHub%20Pages-0D6E5C?style=for-the-badge&logo=github&logoColor=white" height="38" alt="Open the app">
</a>
<a href="https://github.com/Avdh512/NAAC-NeuroFont">
  <img src="https://img.shields.io/badge/SOURCE-GitHub-181717?style=for-the-badge&logo=github&logoColor=white" height="38" alt="Source">
</a>
<a href="docs/accessibility.md">
  <img src="https://img.shields.io/badge/ACCESSIBILITY-STATEMENT-8A5CF6?style=for-the-badge&logo=accessible-icon&logoColor=white" height="38" alt="Accessibility statement">
</a>

<br><br>

![CI](https://img.shields.io/github/actions/workflow/status/Avdh512/NAAC-NeuroFont/ci.yml?branch=main&style=for-the-badge&label=CI)
![License](https://img.shields.io/badge/license-MIT-2ea44f?style=for-the-badge)
![Version](https://img.shields.io/badge/version-2.0.0-0D6E5C?style=for-the-badge)
![Tests](https://img.shields.io/badge/tests-138%20passing-2ea44f?style=for-the-badge)
![Coverage](https://img.shields.io/badge/coverage-95.6%25%20lines-2ea44f?style=for-the-badge)
![Fonts](https://img.shields.io/badge/fonts-10%20%7C%20SIL%20OFL%201.1-9A490C?style=for-the-badge)
![Node](https://img.shields.io/badge/node-%E2%89%A520.19-339933?style=for-the-badge&logo=node.js&logoColor=white)

<br>

<a href="#-quick-start"><b>Quick start</b></a> &nbsp;·&nbsp;
<a href="#-api"><b>API</b></a> &nbsp;·&nbsp;
<a href="#-architecture"><b>Architecture</b></a> &nbsp;·&nbsp;
<a href="#-accessibility"><b>Accessibility</b></a> &nbsp;·&nbsp;
<a href="docs/"><b>Docs</b></a>

</div>

---

<div align="center">

> **“The reader should not have to work harder than the text.”**

</div>

---

## ✍️ What it is

NeuroFont has two halves that share one tested TypeScript core:

|              | **Handwriting studio**                                                                                            | **Reading lab**                                                                               |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **What**     | Typed text → a handwritten page on ruled paper                                                                    | The same text, tested for readability and recast in legible type                              |
| **Controls** | 5 open hands, custom font, ink, paper, rules, margin, date, size, leading, offset, word spacing, scanned lighting | 5 reading faces, size, line height, tracking, word spacing, measure, colour schemes, profiles |
| **Output**   | **PNG** (current page) + **multi-page PDF** (A4/US Letter)                                                        | Readability score, sentence fixes, contrast check, 10-point audit, portable CSS/JSON          |
| **Why**      | The original 2024 project                                                                                         | The accessibility thread that came out of it                                                  |

Everything runs in the browser. There is no account, no analytics, and no upload. The optional API is for integrations and parity checks, not for storing your text.

## 🖼️ Real output, not a mockup

<div align="center">

<img src="assets/handwriting-sample.jpg" width="540" alt="A real A4 export: 15 lines of blue Caveat handwriting on cream ruled paper, with a red margin line, date and scanned lighting">

<br>
<sub>A real export from the studio: 128 words, 15 lines, one A4 page, PDF 250 KB. No screenshots, no mockup.</sub>

</div>

## 💡 Why this exists

The 2024 NAAC project asked why making a personal, readable typeface is still so tedious. The report proposed an OCR + CNN/LSTM pipeline for turning handwriting into a font. The working prototype went the other way: it turned typed homework into a handwritten-looking image.

The prototype worked, but it was a vendored third-party app with no tests, no licence boundary, no mobile layout, no accessibility, and two unlicensed fonts. The report's accessibility idea was never implemented.

This rebuild does both things properly:

- **It keeps the useful, concrete product** — the homework converter — and rebuilds it with open fonts, real pagination, a custom-font upload, and multi-page PDF export.
- **It adds the accessibility layer the report talked about** — readable presets, six named readability formulas, contrast maths, profiles, and a checker that explains every fix.
- **It refuses fake claims** — no reading-speed result, no “dyslexia font” label, no English score for Hindi text.

**Who it helps:** students who want a neat handwritten page, readers who need larger or better-spaced type, teachers and designers checking contrast and line length, and anyone who wants to understand why a page feels hard.

## ✨ Features

### ✍️ Handwriting studio

- **Five open hands** — Caveat, Patrick Hand, Shadows Into Light, Indie Flower, Kalam (Hindi + Latin), all SIL OFL 1.1
- **Upload your own** TTF/OTF/WOFF/WOFF2 (8 MB cap, parsed by the browser, session-only, never uploaded)
- **Paper controls** — ruled lines, red margin, editable date, cream/ivory/white, scanned lighting with deterministic grain and vignette
- **Layout controls** — 20–46 px writing, 1.4–2.4 line spacing, 0–60 px top offset, 0–10 px word spacing
- **A4 or US Letter**, automatic wrapping and pagination
- **PNG** of the current page, **PDF** of every page, **CSS** export of the preset
- **Maths/science symbol palette** that inserts at the caret
- **Live canvas preview** with page navigation and a labelled text alternative

### 📖 Reading lab

- NeuroFont Reading vs a familiar baseline, same measure and spacing
- Adjustable size, line height, letter spacing, word spacing, measure, weight, ink and paper
- Six colour schemes including night reading
- Portable CSS export + JSON profiles

### 🔬 Analysis

- Flesch Reading Ease, Flesch–Kincaid, Gunning Fog, SMOG, Coleman–Liau, ARI
- Surface statistics, longest sentences, hard-word ratio, reading time
- Plain-language suggestions with the exact edit
- **English-only guard**: Devanagari gets surface stats, not a misleading score

### ♿ Accessibility

- WCAG 2.2 AA contrast maths and a suggested compliant ink
- Ten reading-setup checks with fixes and the matching WCAG criterion
- Computed-style page audit for contrast, line height and estimated line length
- Light, dark and pure-black high-contrast themes
- Global interface text scaling, reduced-motion support, skip link, visible focus rings
- Keyboard-first controls and native semantics

### ⚙️ Engineering

- 138 Vitest tests · 95.6% line coverage on core + API
- Strict TypeScript, ESLint 9, Prettier, pre-commit hooks
- Express 5 REST API with Zod validation, rate limits, security headers, OpenAPI 3.1 and Swagger UI
- Manifest V3 browser extension with per-site toggle and spacing sliders
- Docker + Compose, GitHub Actions CI, GitHub Pages workflow
- Font pack with WOFF2, TTF, SHA-256 manifest and licence texts

## 🏗️ Architecture

```mermaid
flowchart LR
  subgraph Core["src/core — pure TypeScript"]
    HW[handwriting<br/>wrap · paginate · geometry]
    RD[readability<br/>6 formulas]
    TY[typography<br/>10-face registry · presets]
    A11[accessibility<br/>10 checks]
    CT[contrast<br/>WCAG maths]
    PR[profiles<br/>Zod · localStorage]
  end

  UI["React UI<br/>Write · Reading · Analyzer"]
  CV["Canvas 2D<br/>handwriting-render"]
  PDF["lazy jsPDF<br/>multi-page export"]
  API["Express 5<br/>/api/*"]
  EXT["MV3 extension"]
  RES["fontTools<br/>metrics + charts"]

  Core --> UI
  Core --> API
  Core --> EXT
  HW --> CV
  TY --> CV
  CV --> PDF
  RES -.reads TTF.-> TY

  style Core fill:#e8f7f2,stroke:#0d6e5c,color:#171a21
  style UI fill:#fdf2e4,stroke:#9a490c,color:#171a21
  style API fill:#eef2ff,stroke:#4f46e5,color:#171a21
```

| Subsystem             | Code                                                       | Tests                                        |
| --------------------- | ---------------------------------------------------------- | -------------------------------------------- |
| Handwriting engine    | `src/core/handwriting.ts`, `src/lib/handwriting-render.ts` | layout, wrapping, pagination, normalisation  |
| Font engine           | `src/core/typography.ts`, `scripts/export-fonts.mjs`       | registry, files on disk, weights, CSS export |
| Readability analyzer  | `src/core/readability.ts`                                  | formulas, scripts, suggestions, edge cases   |
| Accessibility checker | `src/core/accessibility.ts`, `src/lib/pageAudit.ts`        | checks, grades, fixes                        |
| Personal profiles     | `src/core/profiles.ts`                                     | schema, import/export, storage, caps         |
| REST API              | `api/app.ts`, `api/openapi.ts`                             | validation, CRUD, limits, headers            |
| Research              | `research/measure_fonts.py`                                | CI regenerates metrics                       |

## 🧰 Tech stack

| Layer              | Choice                                           |
| ------------------ | ------------------------------------------------ |
| UI                 | React 19, Vite 8, TypeScript 5.9, Tailwind CSS 3 |
| Routing            | React Router 7 (`HashRouter` for GitHub Pages)   |
| Validation         | Zod 4 (shared by UI, import/export and API)      |
| Handwriting render | Canvas 2D; jsPDF 4 loaded lazily                 |
| API                | Express 5, express-rate-limit, Swagger UI        |
| Tests              | Vitest 5, Testing Library, SuperTest             |
| Quality            | ESLint 9, Prettier 3, strict TS, pre-commit      |
| Fonts              | 10 faces, SIL OFL 1.1, WOFF2 + TTF               |
| Deploy             | GitHub Pages (web), Docker (web + API)           |

## 🚀 Quick start

```bash
git clone https://github.com/Avdh512/NAAC-NeuroFont.git
cd NAAC-NeuroFont
npm install
npm run dev
# http://localhost:5173
```

Optional API (Swagger at <http://localhost:8787/docs>):

```bash
npm run api
```

Run both together:

```bash
npm run dev:full
```

### Docker — one command, web + API on one origin

```bash
docker compose up --build
# http://localhost:8787
```

No secrets are required. `.env.example` documents the optional API settings.

### Useful scripts

| Command                      | What it does                        |
| ---------------------------- | ----------------------------------- |
| `npm run dev`                | Vite dev server with HMR            |
| `npm run api`                | Express API + Swagger UI            |
| `npm run lint` · `typecheck` | ESLint · strict TypeScript          |
| `npm run test` · `coverage`  | Vitest · coverage gate (70%)        |
| `npm run build`              | typecheck + production build        |
| `npm run fonts`              | rebuild WOFF2 → TTF pack + manifest |
| `npm run icons`              | regenerate extension PNGs           |
| `npm run check:extension`    | validate MV3 manifest and assets    |
| `npm run research`           | font metrics → CSV/JSON/SVG         |

## 🔌 API

```bash
curl -s http://localhost:8787/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"Short sentences are easier to read. This one is short."}' \
  | jq '{ease: .readability.scores.fleschReadingEase, grade: .audit.grade}'
```

```json
{ "ease": 91.8, "grade": "A" }
```

| Method                   | Endpoint            | Purpose                              |
| ------------------------ | ------------------- | ------------------------------------ |
| `GET`                    | `/api/health`       | status, version, uptime              |
| `GET`                    | `/api/fonts`        | registry + WOFF2/TTF URLs + licences |
| `POST`                   | `/api/analyze`      | readability + setup audit + contrast |
| `GET` / `POST`           | `/api/profiles`     | list / create demo profiles          |
| `GET` / `PUT` / `DELETE` | `/api/profiles/:id` | read / update / delete               |

Validation, the 20,000-character limit, 60 req/min rate limit and error schema are documented in [`docs/api.md`](docs/api.md). Profiles are stored in the browser by design; the API store is an in-memory demo capped at 50 profiles.

## 📁 Project structure

```text
NAAC-NeuroFont/
├── src/
│   ├── core/          # pure engines: handwriting, readability, contrast, fonts, profiles
│   ├── lib/           # browser adapters: canvas render, exports, page audit
│   ├── components/    # design-system primitives + shared UI
│   ├── pages/         # Write, Reading, Analyzer, Gallery, Settings, Docs, About
│   ├── context/       # preferences, reading preset, profiles, toasts
│   └── styles/        # tokens (AA-tested), base CSS, font imports
├── api/               # Express app, OpenAPI, demo store
├── extension/         # Manifest V3 extension
├── research/          # fontTools metrics, charts, study protocol
├── tests/             # core, API and UI tests
├── docs/              # architecture, API, accessibility, engine, research, deploy, legacy
├── public/fonts/      # WOFF2, TTF, licences, SHA-256 manifest
├── assets/            # banner, logo, real export sample
├── legacy/            # 2024 archive (excluded from the build)
└── AUDIT.md           # the honest before/after
```

## ♿ Accessibility

The short version:

- Semantic colour tokens pass WCAG 2.2 AA in light, dark and high-contrast themes; a **unit test parses the real CSS** and fails the build below 4.5:1.
- Keyboard path, skip link, focus-to-main on route change, visible 3 px focus rings.
- 90–130% interface text scale; independent reading size, line height and spacing.
- `prefers-reduced-motion` and an in-app motion toggle.
- Canvas preview has a labelled text alternative; the source text stays in a labelled textarea.
- Hindi is marked `lang="hi"` and never scored with English formulas.
- Known limits: no automated axe run in CI, no screen-reader matrix, PDF text is rasterised. [Full statement →](docs/accessibility.md)

## 🔬 Research

Typeface metrics are generated with fontTools from the exact TTFs the app offers for download.

<div align="center">
  <img src="research/out/chars-per-line.svg" width="700" alt="Bar chart of characters per line for sixteen Latin font variants at 19px in a 620px column">
  <br>
  <img src="research/out/x-height.svg" width="700" alt="Bar chart of x-height as a share of the em for the same fonts">
</div>

> **These are design measurements, not reading-speed results.** A wider face fits fewer characters; a larger x-height makes lowercase letters look bigger. Neither proves comprehension or preference.

A full human study — counterbalanced passages, comprehension scoring, pre-registration, ethics — is specified in [`research/protocol.md`](research/protocol.md). **It has not been run.**

## 🧩 Browser extension

`extension/` is a Manifest V3 per-site reading preset: Atkinson Hyperlegible, Verdana, system UI or Georgia; size 14–28 px; line height 1.2–2.4; letter spacing 0–0.12 em. Typography only — it never reads page content or makes a request.

```text
chrome://extensions → Developer mode → Load unpacked → select extension/
```

Not published to a store. See [`extension/README.md`](extension/README.md).

## 🗺️ Roadmap

- [x] Rebuild the handwriting converter with open fonts and multi-page PDF
- [x] Readability engine, profiles, contrast checker, 10-point audit
- [x] REST API, extension, CI, Docker, docs, tests
- [ ] First GitHub Pages deployment _(workflow committed; pending merge)_
- [ ] axe-core/Pa11y gate in CI + a screen-reader test matrix
- [ ] Selectable, vector-text PDF export
- [ ] Persist custom fonts in IndexedDB (opt-in) instead of session-only
- [ ] Hindi readability formula validated on Hindi text
- [ ] Run the reading-speed/comprehension study
- [ ] The 2024 report's inverse pipeline: handwriting → personal font (OCR + CNN/LSTM)

## 🤝 Contributing

Issues and PRs are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) first; the PR template asks for verification, accessibility impact and anything left undone. Accessibility bugs are normal bugs. Please do not add claims that the repository cannot measure.

## 📄 License

- **Code:** [MIT](LICENSE)
- **Bundled fonts:** SIL OFL 1.1 — texts in [`public/fonts/licenses/`](public/fonts/licenses)
- **Archived Type-To-Write app:** LGPL-2.1, retained in `legacy/type-to-write/` with its own licence
- **Archived report, poster, deck and notebooks:** original authors

## 🙏 Credits

- **Original NAAC project:** Avdhesh, Tejwant and Vansh · mentor Dr. Parneeta Dhaliwal (Manav Rachna University). The 2024 report and archive are preserved under `legacy/`.
- **Inspiration and starting point:** [Type-To-Write](https://github.com/karanshah0206/Type-To-Write) by Karan Shah — the vendored prototype that showed the idea was useful.
- **Typefaces:** Braille Institute (Atkinson Hyperlegible), SIL International (Andika), Bonnie Shaver-Troup / Lexend Project, Rasmus Andersson (Inter), Google Noto, Impallari Type (Caveat), Patrick Wagesreiter (Patrick Hand), Kimberly Geswein (Shadows Into Light, Indie Flower), Indian Type Foundry (Kalam). All SIL OFL 1.1.
- **Libraries:** React, Vite, Tailwind CSS, React Router, Zod, Express, jsPDF, lucide-react, Vitest, Testing Library, SuperTest.
- **Readability formulas:** Flesch, Flesch–Kincaid, Gunning, McLaughlin (SMOG), Coleman–Liau, Senter & Smith (ARI).

<br>

<div align="center">

**Made with care by [Avdh512](https://github.com/Avdh512)**

<a href="https://opencode.ai"><img src="https://img.shields.io/badge/Built_with-OpenCode-111111?style=for-the-badge&logo=terminal&logoColor=white" alt="OpenCode"></a>
<a href="https://deepseek.com"><img src="https://img.shields.io/badge/Model-DeepSeek_V4.1_Flash_1017-4D6BFE?style=for-the-badge" alt="DeepSeek V4.1 Flash 1017"></a>

<br><br>

<sub>Type it. Hand it in. Then make it easier to read.</sub>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0D6E5C,100:9A490C&height=90&section=footer" width="100%" alt="footer">

</div>
