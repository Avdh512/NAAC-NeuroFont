<div align="center">

<img src="assets/banner.svg" width="100%" alt="NeuroFont — type it, hand it in">

<h1>NeuroFont</h1>

<p><em>Type it. Hand it in. Then make it readable.</em><br>
<strong>The homework writer for the brilliantly lazy.</strong><br>
Paste the answer once, pick a hand, export a PDF. Then make the text easier to read — flat, local-first, and honest about what it measures.</p>

<a href="https://neurofont.surge.sh">
  <img src="https://img.shields.io/badge/%E2%96%B6%20OPEN%20THE%20APP-FFFBEB?style=for-the-badge&logo=github&labelColor=92400E&color=D97706" height="38" alt="Open the app">
</a>
<a href="https://github.com/Avdh512/NAAC-NeuroFont">
  <img src="https://img.shields.io/badge/SOURCE-GitHub-181717?style=for-the-badge&logo=github&logoColor=white" height="38" alt="Source">
</a>
<a href="docs/accessibility.md">
  <img src="https://img.shields.io/badge/ACCESSIBILITY-STATEMENT-166534?style=for-the-badge&logo=accessible-icon&logoColor=white" height="38" alt="Accessibility statement">
</a>

<br><br>

![CI](https://img.shields.io/github/actions/workflow/status/Avdh512/NAAC-NeuroFont/ci.yml?branch=main&style=for-the-badge&label=CI)
![License](https://img.shields.io/badge/license-MIT-92400E?style=for-the-badge)
![Version](https://img.shields.io/badge/version-2.0.0-D97706?style=for-the-badge)
![Tests](https://img.shields.io/badge/tests-141%20passing-166534?style=for-the-badge)
![Coverage](https://img.shields.io/badge/coverage-95.6%25%20lines-166534?style=for-the-badge)
![Fonts](https://img.shields.io/badge/fonts-11%20%7C%20OFL%20%2B%20Apache-57534E?style=for-the-badge)
![Node](https://img.shields.io/badge/node-%E2%89%A520.19-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Homework mode](https://img.shields.io/badge/homework%20mode-for%20the%20brilliantly%20lazy-D97706?style=for-the-badge)

<br>

<a href="#-the-app"><b>Screenshots</b></a> &nbsp;·&nbsp;
<a href="#-design-system"><b>Design system</b></a> &nbsp;·&nbsp;
<a href="#-quick-start"><b>Quick start</b></a> &nbsp;·&nbsp;
<a href="#-api"><b>API</b></a> &nbsp;·&nbsp;
<a href="#-architecture"><b>Architecture</b></a> &nbsp;·&nbsp;
<a href="#-accessibility"><b>Accessibility</b></a>

</div>

---

<div align="center">

> **“The reader should not have to work harder than the text.”**

</div>

---

## 🖼️ The app

<div align="center">

<table>
<tr>
<td width="50%"><img src="assets/screenshots/home.png" alt="NeuroFont landing page: paper background, Cormorant headline, handwriting specimen on ruled paper"></td>
<td width="50%"><img src="assets/screenshots/studio.png" alt="Handwriting studio: text editor, ink and hand controls, live A4 page preview"></td>
</tr>
<tr>
<td><sub><b>Landing</b> — the two halves of the project, one specimen.</sub></td>
<td><sub><b>Studio</b> — type, choose a hand, export PNG or multi-page PDF.</sub></td>
</tr>
</table>

<table>
<tr>
<td width="50%"><img src="assets/screenshots/analyzer.png" alt="Readability analyzer with a 74/100 reading-ease ring and metric grid"></td>
<td width="50%"><img src="assets/screenshots/gallery.png" alt="Font gallery with handwriting and reading faces"></td>
</tr>
<tr>
<td><sub><b>Analyzer</b> — named formulas, live contrast, sentence fixes.</sub></td>
<td><sub><b>Gallery</b> — 11 open faces, WOFF2 + TTF, licences included.</sub></td>
</tr>
</table>

</div>

### Real output, not a mockup

<div align="center">

<img src="assets/handwriting-sample.jpg" width="470" alt="A real A4 export: deep blue Homemade Apple cursive on grey scanned ruled paper with a pink margin, top rule and tilted date">

<br>
<sub>A real export from the studio: 128 words, 19 lines, one A4 page. No screenshots of fake data.</sub>

</div>

## 🛋️ Homework mode (for the brilliantly lazy)

Three steps. No signup. No hand cramp.

1. **Paste the answer** into the studio.
2. **Pick a hand, ink and paper** — Homemade Apple for the classic Type-To-Write look, Patrick Hand if the teacher must actually read it.
3. **Set the date if you need one, then download the PDF.** Multi-page works; the page is A4 or US Letter.

Then, if the answer is also hard to read, switch to the reading lab and fix the sentences. Yes, we thought of that too.

> This is for notes, drafts and practice. Submitting generated handwriting as your own work may break your school's rules — check before you hand it in. The lazy route should not get you expelled.

## ✍️ Why this exists

Let's be honest: this started because writing pages by hand is boring. The lazy solution is to type the answer once, pick a hand, and export something that looks handwritten. The responsible version also makes the text easier to read.

The 2024 NAAC project asked why making a personal, readable typeface is still so tedious. The report proposed an OCR + CNN/LSTM pipeline that learns a hand and turns it into a font. The working prototype went the other way: typed homework became a handwriting-styled image.

The prototype worked, but it was a vendored third-party app with no tests, no licence boundary, no mobile layout, no accessibility, and two unlicensed fonts. The report's accessibility idea was never implemented.

This rebuild keeps the useful, concrete product and does the unglamorous part:

- **Handwriting, done properly.** Six open hands (the original Homemade Apple included), custom font upload, real pagination, A4/Letter geometry, scanned lighting, PNG + multi-page PDF.
- **Reading, measured honestly.** Six named formulas, contrast maths, ten setup checks, profiles, and an English-only guard for Hindi.
- **No invented claims.** No reading-speed result, no “dyslexia font” label, no English score for Devanagari text.

**Who it helps:** students who need a neat handwritten page, readers who need larger or better-spaced type, teachers and designers checking contrast and line length, and anyone curious why a page feels hard.

## 🎨 Design system

The interface is built from a **generated design system**, not an ad-hoc set of colours. It looks like a notebook, not a dashboard.

|                  |                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Source**       | [`ui-ux-pro-max`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — Swiss Modernism 2.0, book brown + page amber |
| **Master file**  | [`design-system/neurofont/MASTER.md`](design-system/neurofont/MASTER.md)                                                  |
| **Signature**    | Warm paper, hairline grid, flat panels, a serif display voice, amber as highlighter rather than decoration                |
| **Display type** | Cormorant Garamond — large, editorial, only for headings                                                                  |
| **Body type**    | Atkinson Hyperlegible — deliberately kept over the generic serif recommendation because the product is about readable UI  |
| **Palette**      | `#FFFBEB` paper · `#1C1917` ink · `#92400E` brand · `#D97706` marker                                                      |
| **Motion**       | 150–340 ms, subtle, disabled by `prefers-reduced-motion` and the in-app toggle                                            |
| **Contrast**     | Every token pair is parsed from the real CSS in `tests/core/tokens.test.ts` and must pass WCAG AA                         |

The design is intentionally **flat**: no glassmorphism, no blurred cards, no gradient soup. The handwriting paper preview is the only place with a soft light effect, because that effect is the product.

## ✨ Features

### ✍️ Handwriting studio

- **Six open hands** — Homemade Apple (Apache-2.0), Caveat, Patrick Hand, Shadows Into Light, Indie Flower, Kalam (Hindi + Latin); the rest SIL OFL 1.1
- **Upload your own** TTF/OTF/WOFF/WOFF2 (8 MB cap, browser-parsed, session-only, never uploaded)
- **Paper controls** — ruled lines, red margin, editable date, cream/ivory/white, scanned lighting with deterministic grain and a strong top-to-bottom shadow
- **Layout controls** — 20–46 px writing, 1.4–2.4 line spacing, 0–60 px top offset, 0–10 px word spacing
- **A4 or US Letter**, automatic wrapping and pagination
- **PNG** of the current page, **PDF** of every page, **CSS** export
- **Maths/science symbol palette** that inserts at the caret
- **Live canvas preview** with page navigation and a labelled text alternative

### 📖 Reading lab

- NeuroFont Reading vs a familiar baseline at the same measure
- Size, line height, letter spacing, word spacing, measure, weight, ink and paper
- Six colour schemes, portable CSS, JSON profiles
- Ten-item accessibility audit with fixes and WCAG criteria

### 🔬 Analysis

- Flesch Reading Ease, Flesch–Kincaid, Gunning Fog, SMOG, Coleman–Liau, ARI
- Surface statistics, longest sentences, hard-word ratio, reading time
- Suggestions that name the edit, not just the problem
- **No fake precision**: Devanagari is reported as surface stats, not scored with English formulas

### ⚙️ Engineering

- 141 Vitest tests · 95.6% line coverage on core + API
- Strict TypeScript, ESLint 9, Prettier, pre-commit hooks
- Express 5 API with Zod, rate limits, security headers, OpenAPI 3.1 + Swagger UI
- Manifest V3 extension with a per-site toggle and spacing sliders
- Docker + Compose, GitHub Actions CI, Surge deployment (GitHub Pages mirror)
- Font pack with WOFF2, TTF, SHA-256 manifest and licence texts

## 🏗️ Architecture

```mermaid
flowchart LR
  subgraph Core["src/core — pure TypeScript"]
    HW[handwriting<br/>wrap · paginate · geometry]
    RD[readability<br/>6 formulas]
    TY[typography<br/>11-face registry · presets]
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

  style Core fill:#FFFBEB,stroke:#92400E,color:#1C1917
  style UI fill:#F5EEDE,stroke:#D97706,color:#1C1917
  style API fill:#FDF2E4,stroke:#D97706,color:#1C1917
  style CV fill:#FFFBEB,stroke:#57534E,color:#1C1917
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

| Layer              | Choice                                                             |
| ------------------ | ------------------------------------------------------------------ |
| UI                 | React 19, Vite 8, TypeScript 5.9, Tailwind CSS 3                   |
| Design             | Cormorant Garamond + Atkinson Hyperlegible, paper/ink/amber tokens |
| Routing            | React Router 7 (`HashRouter` for static hosts)                     |
| Validation         | Zod 4 (shared by UI, import/export and API)                        |
| Handwriting render | Canvas 2D; jsPDF 4 loaded lazily                                   |
| API                | Express 5, express-rate-limit, Swagger UI                          |
| Tests              | Vitest 5, Testing Library, SuperTest                               |
| Quality            | ESLint 9, Prettier 3, strict TS, pre-commit                        |
| Fonts              | 11 faces — 10 OFL + Apache-2.0, WOFF2 + TTF                        |
| Deploy             | Surge (web), GitHub Pages mirror, Docker (web + API)               |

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

Run both:

```bash
npm run dev:full
```

### Live

**https://neurofont.surge.sh/** — the Surge deployment is the primary demo.

```bash
npm run deploy:surge     # build + 200.html + surge publish
```

GitHub Pages still deploys automatically as a mirror. The canonical URL in the app points at Surge.

### Docker — web + API on one origin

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

Validation, the 20,000-character limit, 60 req/min rate limit and error schema are documented in [`docs/api.md`](docs/api.md). Personal profiles live in the browser; the API store is an in-memory demo capped at 50 profiles.

## 📁 Project structure

```text
NAAC-NeuroFont/
├── src/
│   ├── core/          # pure engines: handwriting, readability, contrast, fonts, profiles
│   ├── lib/           # browser adapters: canvas render, exports, page audit
│   ├── components/    # design-system primitives + shared UI
│   ├── pages/         # Write, Reading, Analyzer, Gallery, Settings, Docs, About
│   ├── context/       # preferences, reading preset, profiles, toasts
│   └── styles/        # paper/ink/amber tokens (AA-tested), base CSS, fonts
├── api/               # Express app, OpenAPI, demo store
├── extension/         # Manifest V3 extension
├── research/          # fontTools metrics, charts, study protocol
├── tests/             # core, API and UI tests
├── docs/              # architecture, API, accessibility, engine, research, deploy, legacy
├── public/fonts/      # WOFF2, TTF, licences, SHA-256 manifest
├── assets/            # banner, screenshots, real export sample
├── design-system/     # ui-ux-pro-max master + tokens
├── legacy/            # 2024 archive (excluded from the build)
└── AUDIT.md           # the honest before/after
```

## ♿ Accessibility

- Semantic colour tokens pass WCAG 2.2 AA in light, dark and high-contrast themes; a **unit test parses the real CSS** and fails the build below 4.5:1.
- Keyboard path, skip link, focus-to-main on route change, visible 3 px focus rings.
- 90–130% interface text scale; independent reading size, line height and spacing.
- `prefers-reduced-motion` and an in-app motion toggle.
- Canvas preview has a labelled text alternative; the source text stays in a labelled textarea.
- Hindi is marked `lang="hi"` and never scored with English formulas.
- Lighthouse on the production build: **100 accessibility · 100 best practices · 100 SEO**.
- Known limits: no axe-core in CI yet, no screen-reader matrix, PDF text is rasterised. [Full statement →](docs/accessibility.md)

## 🔬 Research

Typeface metrics are generated with fontTools from the exact TTFs the app offers for download.

<div align="center">
  <img src="research/out/chars-per-line.svg" width="720" alt="Bar chart of characters per line for sixteen Latin font variants at 19px in a 620px column">
  <br>
  <img src="research/out/x-height.svg" width="720" alt="Bar chart of x-height as a share of the em for the same fonts">
</div>

> **These are design measurements, not reading-speed results.** A wider face fits fewer characters; a larger x-height makes lowercase letters look bigger. Neither proves comprehension or preference.

A full human study — counterbalanced passages, comprehension scoring, pre-registration, ethics — is specified in [`research/protocol.md`](research/protocol.md). **It has not been run.**

## 🧩 Browser extension

`extension/` is a Manifest V3 per-site reading preset: bundled Atkinson Hyperlegible, Verdana, system UI or Georgia; size 14–28 px; line height 1.2–2.4; letter spacing 0–0.12 em. Typography only — it never reads page content or makes a request.

```text
chrome://extensions → Developer mode → Load unpacked → select extension/
```

Not published to a store. See [`extension/README.md`](extension/README.md).

## 🎬 Motion experiment

A 60-second A6 “Amber Noir” cut, drawn entirely in code: **30 shots × 2 s**, a
hook inside the first 3 seconds, one narrator, one page.

<a href="video/napoleon-a6/renders/napoleon-1812.mp4"><img src="video/napoleon-a6/renders/poster.jpg" width="300" alt="NAPOLEON 1812 poster: amber 600,000 over a plum campaign map"></a>

**[Watch NAPOLEON 1812](video/napoleon-a6/renders/napoleon-1812.mp4)** ·
[style brief](video/A6-STYLE.md) · [provenance](video/PROVENANCE.md) ·
[shot list](video/napoleon-a6/README.md)

It is a separate motion study, not part of the handwriting app. The A6 style
brief is adapted from [`kaomei/stickman-video-director`](https://github.com/kaomei/stickman-video-director)
(MIT); every frame, the score and the captions in this cut are original.

## 🗺️ Roadmap

- [x] Rebuild the handwriting converter with open fonts and multi-page PDF
- [x] Readability engine, profiles, contrast checker, 10-point audit
- [x] Paper-and-ink design system + AA token tests
- [x] REST API, extension, CI, Docker, docs, tests
- [x] Surge deployment + GitHub Pages mirror
- [ ] axe-core/Pa11y gate in CI + a screen-reader test matrix
- [ ] Selectable, vector-text PDF export
- [ ] Persist custom fonts in IndexedDB (opt-in) instead of session-only
- [ ] Hindi readability formula validated on Hindi text
- [ ] Run the reading-speed/comprehension study
- [ ] The 2024 report's inverse pipeline: handwriting → personal font (OCR + CNN/LSTM)

## 📌 Honest limits

- No human reading-speed study has been run.
- The PDF is rasterised for exact visual output; its text is not selectable.
- Custom handwriting fonts last for the session and are never stored.
- The browser extension is unpacked-only and has no automated browser test.
- The 2024 report PDF contains contact details from that year; see [`legacy/archive/README.md`](legacy/archive/README.md).
- Docker files are included but were not exercised on the author's Windows machine (Docker is not installed there); CI verifies the web build and tests.

## 🤝 Contributing

Issues and PRs are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) first; the PR template asks for verification, accessibility impact and anything left undone. Accessibility bugs are normal bugs. Please do not add claims that the repository cannot measure.

## 📄 License

- **Code:** [MIT](LICENSE)
- **Bundled fonts:** 10 SIL OFL 1.1 + Homemade Apple Apache-2.0 — texts in [`public/fonts/licenses/`](public/fonts/licenses)
- **Archived Type-To-Write app:** LGPL-2.1, retained in `legacy/type-to-write/` with its own licence
- **Archived report, poster, deck and notebooks:** original authors

## 🙏 Credits

- **Original NAAC project:** Avdhesh, Tejwant and Vansh · mentor Dr. Parneeta Dhaliwal (Manav Rachna University). The 2024 archive is preserved under `legacy/`.
- **Starting point:** [Type-To-Write](https://github.com/karanshah0206/Type-To-Write) by Karan Shah.
- **Design intelligence:** [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — Swiss Modernism 2.0 / book brown + page amber direction, adapted for AA.
- **Typefaces:** Braille Institute (Atkinson Hyperlegible), SIL International (Andika), Bonnie Shaver-Troup / Lexend Project, Rasmus Andersson (Inter), Google Noto, Google Fonts (Homemade Apple, Apache-2.0), Impallari Type (Caveat), Patrick Wagesreiter (Patrick Hand), Kimberly Geswein (Shadows Into Light, Indie Flower), Indian Type Foundry (Kalam), Christian Thalmann (Cormorant Garamond). All open: ten SIL OFL 1.1, Homemade Apple Apache-2.0.
- **Libraries:** React, Vite, Tailwind CSS, React Router, Zod, Express, jsPDF, lucide-react, Vitest, Testing Library, SuperTest.
- **Readability formulas:** Flesch, Flesch–Kincaid, Gunning, McLaughlin (SMOG), Coleman–Liau, Senter & Smith (ARI).

<br>

<div align="center">

**Made with care by [Avdh512](https://github.com/Avdh512)**

<a href="https://opencode.ai"><img src="https://img.shields.io/badge/Built_with-OpenCode-111111?style=for-the-badge&logo=terminal&logoColor=white" alt="OpenCode"></a>
<a href="https://deepseek.com"><img src="https://img.shields.io/badge/Model-DeepSeek_V4.1_Flash_1017-4D6BFE?style=for-the-badge" alt="DeepSeek V4.1 Flash 1017"></a>

<br><br>

<sub>Type it. Hand it in. Then make it easier to read.</sub>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:92400E,100:D97706&height=90&section=footer" width="100%" alt="footer">

</div>
