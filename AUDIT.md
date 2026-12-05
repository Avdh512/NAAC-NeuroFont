# Audit — NAAC-NeuroFont

**Audited commit:** `8e9b81b` (the last 2024 state, before `feat/ui-overhaul`)
**Audit date:** 5 December 2026
**Scope:** repository history, both copies of the static app, READMEs, the one-page report, font metadata, notebooks at a structural level, assets and configuration.

This file is the honest starting point. It records what the project was, what was broken, what this overhaul changed, and what is still not done. It is updated with resolution status rather than deleted.

---

## 1. What the project was

A 2024 NAAC submission by **Avdhesh, Tejwant and Vansh** (mentor Dr. Parneeta Dhaliwal, Manav Rachna University) about personalised handwriting.

Two different ideas were mixed together in the repository:

1. **The report proposal** (inverse direction): take a person's handwriting, run OCR/CNN/LSTM feature extraction, and generate a personal digital typeface. No implementation of this existed in the repository.
2. **The working artifact** (forward direction): a vendored **Type-To-Write** web app that converts typed text into a handwriting-styled image and exports PNG/PDF. This is the part that actually ran, and the part the author identifies as the project.

The notebooks explore speech-to-text and text-to-handwriting with PIL, Matplotlib and OpenCV. There is no trained model, no dataset pipeline and no font-generation code.

**Plain description of the running app:** type an assignment, choose a Google handwriting font, set ink/size/spacing, toggle notebook lines/margin/date, click “Write it!”, then save the rendered page as PNG or PDF.

## 2. Stack, structure and how to run it (before)

- **Front end:** static HTML, CSS, vanilla JavaScript.
- **Libraries:** `html2canvas` (PNG), `jsPDF` (PDF), both vendored minified files.
- **Fonts:** Google Fonts loaded from a CDN (Caveat, Homemade Apple, Zeyada, etc.).
- **Research:** five Jupyter notebooks (Python), OpenCV/PIL/Matplotlib, two WAV recordings.
- **No build system, package manager, tests, linting, types, CI or Docker.**
- **Run:** open `Text-to-Handwriting/index.html` in a browser. Google Fonts require a network connection; the file:// origin blocks some browser APIs.
- **Repo shape:** 144 tracked files. The entire project was committed twice: once at the root and again inside a nested `NAAC-NeuroFont/` folder. `Old_Code/` held yet another copy of the app plus notebooks, trials, a 9 MB poster, a 6 MB deck and two TTFs.

### Asset reality check

- `Avdhesh_firsttry.ttf` is **not** a font made for this project. Its name table says `QEJER` by Kate Rothrock / Quantum Enterprises, with no licence file permitting redistribution.
- `Stork Delivery.ttf` says “Copyright (c) 2023 by Misti's Fonts. All rights reserved.” It cannot be redistributed.
- The 2.6 MB report PDF contains the teammates' phone numbers and personal email addresses. It was already public.
- The WAV files are personal voice recordings with no project value.
- The poster is 8.9 MB and the deck 6.3 MB — larger than all source code combined.

## 3. Weaknesses found

### Documentation

- Root README: `# NAAC-NeuroFont` — three words. No description, setup, screenshots, licence or scope.
- `Old_Code/README.md`: one heading. No explanation of the notebooks.
- The only real README belonged to the third-party Type-To-Write project and described features that were not this project's work.
- No architecture, API, accessibility, research or deployment documentation.
- No licence at the repository root (`Text-to-Handwriting/LICENSE` is the vendored LGPL-2.1, which does not cover the project as a whole).

### Testing and engineering

- No tests of any kind.
- No build, lint, format, typecheck or CI.
- No dependency lockfile; CDN versions float.
- No `package.json`; the app cannot be reproduced or deployed reliably.
- Duplicated trees make every change ambiguous and bloat clones.
- No `.gitignore`, `.env.example`, Dockerfile, issue templates or contribution guide.

### UI, UX and accessibility

- Fixed 500×600 px “page”, horizontal overflow on mobile.
- No dark mode, no high-contrast mode, no text-size control.
- Icon-only info button with no accessible name; switches are unlabelled custom divs.
- Contenteditable region has no label; the page is not keyboard-operable end-to-end.
- Colour-only status (green/red/yellow) and low-contrast placeholder text.
- No empty, loading or error states; failures call `alert()`.
- No page titles per view, no landmarks, no skip link.
- The layout relies on `onclick` attributes and UA sniffing (`/iPhone|iPad|iPod|Android/`).
- Canvas/image output has no text alternative.
- The “equation palette” contains mojibake (`�^'`, `A�`) because of a broken encoding pass.
- Download file names are always `assignment.png` / `assignment.pdf`.
- Mobile “Save PNG/PDF” logic is duplicated with different classes.

### Bugs

- `canvas.toDataURL("img/jpeg")` uses an invalid MIME type; export only worked by accident of browser fallback.
- Paste handler calls `document.execCommand("insertHTML", false, text)`, inserting raw clipboard HTML into the editable page — an XSS path and a layout breaker.
- Per-font vertical padding is an eight-branch `if (value == "...")` chain; any new font needs code changes.
- Date/day/month/year listeners repeat the same format logic four times; date state is split between a `dateState` counter and a `dateBool` flag.
- Date inputs accept `1000–9999`, and the “format” switch is ambiguous (DD/MM vs MM/DD).
- `generateImage()` always calls `removePaperStyles()` after export; a thrown error can leave the preview in a half-styled state.
- Random tilt is applied even when the date is hidden.
- `smoothScrollTo` pushes history entries for every anchor click.
- “Info” panel toggles by swapping an image `src`, with no label change.
- Custom font loading creates a new `FontFace('temp-font')` each time and never cleans up.
- No maximum text length; large pastes freeze html2canvas.
- No validation of uploaded files; any file is passed to `FontFace`.

### Security and privacy

- HTML injection through paste (above).
- No CSP, no referrer policy, no framing protection.
- Google Fonts on every load leaks reader IPs to a third party.
- No rate limiting or input validation anywhere (there was no API).
- Personal phone numbers published in the report; personal audio published as WAV.
- Two unlicensed fonts redistributed.
- Vendored LGPL code with no clear licence boundary for the repository.

### Missing product surface

- No real font engine: fonts were a CDN `<select>` plus an upload; no metadata, weights, subsets, licence or export.
- No readability analysis, profiles, accessibility auditing, API or extension.
- No demo data, onboarding or explanation of what the tool does not do.
- No deployment story.

## 4. What the overhaul adds or fixes

### Priority 1 — the actual product (handwriting)

| Item                                                              | Status   | Where                           |
| ----------------------------------------------------------------- | -------- | ------------------------------- |
| Rebuild text → handwriting as a first-class studio                | **Done** | `src/pages/WritePage.tsx`       |
| Open handwriting faces (5) with licences and weights              | **Done** | `src/core/typography.ts`        |
| Custom font upload (TTF/OTF/WOFF/WOFF2, 8 MB cap, session-only)   | **Done** | `WritePage.tsx`                 |
| Ink presets, custom ink, paper colours                            | **Done** | `src/core/handwriting.ts`       |
| Ruled paper, margin line, editable date, scanned lighting + grain | **Done** | `src/lib/handwriting-render.ts` |
| Size, line spacing, top offset, word spacing controls             | **Done** | `WritePage.tsx`                 |
| A4 and US Letter geometry                                         | **Done** | `handwriting.ts`                |
| Multi-page wrapping and pagination                                | **Done** | `handwriting.ts` + tests        |
| PNG export of the current page                                    | **Done** | `src/lib/export-handwriting.ts` |
| Multi-page PDF export (lazy jsPDF)                                | **Done** | same                            |
| Symbol palette that inserts at the caret                          | **Done** | `WritePage.tsx`                 |
| Text alternative for the canvas, labelled controls, keyboard path | **Done** | `WritePage.tsx`                 |
| Honest note about academic-integrity rules                        | **Done** | `WritePage.tsx`                 |

### Priority 2 — readability layer

| Item                                                    | Status                     |
| ------------------------------------------------------- | -------------------------- |
| Six named readability formulas + surface stats          | **Done**                   |
| Plain-language suggestions tied to the actual edit      | **Done**                   |
| English-only guard for Devanagari (no fake scores)      | **Done**                   |
| Ten accessibility checks with WCAG criteria and fixes   | **Done**                   |
| WCAG 2.2 contrast maths + suggested compliant ink       | **Done**                   |
| Side-by-side reading playground with 8 controls         | **Done**                   |
| Profiles in localStorage + versioned JSON import/export | **Done**                   |
| Computed-style page audit                               | **Done**                   |
| Reading research metrics + charts                       | **Done**                   |
| Reading-speed study                                     | **Protocol only, not run** |

### Priority 3 — engineering

| Item                                                                                            | Status                                                                |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Clean structure (`src`, `api`, `extension`, `docs`, `tests`, `assets`, `legacy`)                | **Done**                                                              |
| TypeScript strict + ESLint 9 + Prettier + pre-commit                                            | **Done**                                                              |
| 141 Vitest tests, 93.4% statement / 95.6% line / 83.7% branch coverage                          | **Done**                                                              |
| REST API with Zod validation, rate limits, OpenAPI, Swagger, security headers                   | **Done**                                                              |
| Dockerfile + Compose, one command                                                               | **Done**                                                              |
| GitHub Actions CI (format, lint, typecheck, extension check, coverage, build, research)         | **Done**                                                              |
| Surge deployment (web app) + GitHub Pages mirror                                                | **Done — live at neurofont.surge.sh**                                 |
| MIT + OFL boundaries, CONTRIBUTING, CoC, SECURITY, CHANGELOG, templates                         | **Done**                                                              |
| README, AUDIT, architecture, API, accessibility, handwriting, research, deployment, legacy docs | **Done**                                                              |
| Browser extension (MV3) with per-site toggle and spacing sliders                                | **Done, manual install only**                                         |
| Design system from ui-ux-pro-max (paper/ink/amber, Swiss direction, AA tokens)                  | **Done**                                                              |
| Screenshots in the README (home, studio, analyzer, gallery, mobile)                             | **Done** — real captures, plus the exported page and generated charts |

### Removed (explicitly)

- Nested duplicate `NAAC-NeuroFont/` tree and duplicate `Type-To-Write-master/`.
- `Avdhesh_firsttry.ttf` and `Stork Delivery.ttf` (unlicensed).
- `recorded.wav`, `recorded1.wav` (personal data; transcripts kept).
- The vendored LGPL app is retained once, in `legacy/type-to-write/`, with its own licence.

## 5. Still not done — no silent drops

1. **The web app is deployed; the API is not.** Surge serves the static app (no `/api`), with GitHub Pages as an automatic mirror, so the analyzer uses the local core there. The Express API still runs from Docker/local only.
2. **No human reading-speed/comprehension study.** The protocol is documented in `research/protocol.md`; no data was collected and no claim is made.
3. **No OCR/CNN/LSTM handwriting-to-font generator.** That remains the research direction from the 2024 report. Turning a person's handwriting into a font is a different pipeline from the studio and was not built.
4. **No axe-core/Pa11y in CI.** Lighthouse manual spot check scored 100 for accessibility; automated a11y gates are on the roadmap.
5. **No screen-reader matrix.** Manual checks only.
6. **PDF text is rasterised** (exact visual fidelity, not selectable text).
7. **Custom handwriting fonts are session-only**; persisting font bytes was judged worse than asking for a re-upload.
8. **Extension has no automated browser test** and is not published to any store.
9. **The report PDF’s personal contact details remain unredacted.** This is documented in `legacy/archive/README.md`; the author decides whether to remove it.
10. **No server-side rendering or i18n.** The UI is English; the content supports English and Hindi samples.

## 6. Verification performed

- `npm run lint` — clean.
- `npm run typecheck` — clean.
- `npm run test` — 141 tests passing.
- `npm run coverage` — 93.37% statements, 83.66% branches, 93.28% functions, 95.63% lines.
- `npm run build` — succeeds; lazy routes and lazy jsPDF chunks.
- `npm run check:extension` — manifest, icons, font and MV3 rules validated.
- `python research/measure_fonts.py` — 20 script/weight combinations measured; 2 charts generated.
- Manual browser pass: landing, studio (128-word sample → 15 lines, 1 page), PDF export (A4, 595.28×841.89 pt, 1 embedded image, 250 KB), reading playground, analyzer (74/100, 10 checks), gallery, settings, docs.
- Lighthouse on the production build (Express serving `dist/`): accessibility 100, best practices 100, SEO 100. The SEO score initially flagged a missing valid `robots.txt`; `public/robots.txt` and `public/sitemap.xml` were added and the audit re-run to 100.
- Multi-page export verified: 768 words → 95 lines → 4 A4 pages, 1.2 MB PDF, four embedded page images.
- Docker build not run on this machine (Docker is not installed); the image is unverified. This is listed as a follow-up.
- Surge deployment verified live on 2026-12-05 (https://neurofont.surge.sh/), with the GitHub Pages workflow still passing as a mirror.
