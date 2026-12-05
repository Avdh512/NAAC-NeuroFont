# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

Nothing yet.

## [2.0.0] — 2026-12-05

A complete rebuild of the 2024 NAAC prototype. The original text-to-handwriting idea is now the primary product.

### Added

- **Handwriting studio** (`/write`): six open handwriting faces, custom font upload, six ink presets, paper/rule/margin/date/scanned controls, size/leading/offset/word-spacing sliders, A4 and US Letter, multi-page layout, PNG and PDF export, CSS export, symbol palette, live canvas preview and page navigation.
- **Handwriting core** (`src/core/handwriting.ts`): pure wrapping, pagination, geometry and settings normalisation, with unit tests.
- **Font pack**: 6 handwriting + 5 reading faces (ten SIL OFL 1.1, Homemade Apple Apache-2.0); WOFF2 and TTF with SHA-256 manifest and licence texts.
- **Reading playground**: side-by-side NeuroFont vs baseline, eight live typography controls, colour schemes, preset save/export.
- **Readability analyzer**: Flesch, Flesch–Kincaid, Gunning Fog, SMOG, Coleman–Liau, ARI, surface statistics, sentence diagnostics and plain-language suggestions; English-only guard for other scripts.
- **Accessibility checker**: ten setup checks with WCAG criteria and fixes; computed-style page audit.
- **Contrast checker**: WCAG 2.2 relative luminance, AA/AAA ratings and a suggested compliant ink.
- **Personal profiles**: versioned Zod schema, localStorage, JSON import/export, rename/delete, 50-profile cap.
- **REST API**: `/api/health`, `/api/fonts`, `/api/analyze`, `/api/profiles` CRUD, Zod validation, rate limiting, security headers, OpenAPI 3.1 and Swagger UI.
- **Browser extension**: Manifest V3 per-site reading preset with size/line/letter-spacing controls.
- **Research module**: fontTools metrics, CSV/JSON, two SVG charts, documented reading-study protocol (not run).
- **Design system**: paper/ink/amber tokens generated with `ui-ux-pro-max` (Swiss Modernism 2.0 direction), Cormorant Garamond display + Atkinson Hyperlegible body, flat panels, hairline grid, marker highlights; light/dark/high-contrast themes, global text scaling, reduced-motion support, skip link, visible focus and keyboard-first controls. Master file in `design-system/neurofont/MASTER.md`.
- **Engineering**: 141 Vitest tests, 95.6% line coverage, ESLint 9, Prettier, TypeScript strict, pre-commit config, GitHub Actions CI, Dockerfile + Compose, issue/PR templates.
- **Deploy**: primary Surge site at https://neurofont.surge.sh/ with `npm run deploy:surge`; GitHub Pages remains an automatic mirror.
- **Docs**: README, AUDIT, architecture, API, accessibility statement, handwriting engine, research, deployment and legacy notes.

### Changed

- Handwriting settings now use `neurofont.handwriting.v2`, so the new classic default is not shadowed by an older Caveat preset.
- Default handwriting output now matches the original Type-To-Write page: Homemade Apple, deep blue `#000F55` ink, grey `#EDEDED` scanned paper, `#999`-scale ruled lines, the `#FF8C9F` margin cross with a tilted date in the corner, and the strong top-to-bottom scan shadow.
- Repository restructured into `src/`, `api/`, `extension/`, `docs/`, `tests/`, `research/`, `assets/`, `legacy/`.
- 2024 archive flattened into `legacy/`; the nested duplicate tree was removed.
- UI rebuilt with React 19 + Vite 8 + Tailwind CSS and WCAG AA tokens.

### Removed

- Duplicated nested `NAAC-NeuroFont/` tree and duplicate `Type-To-Write-master/` copy.
- Two unlicensed third-party TTF files (`Avdhesh_firsttry.ttf`, `Stork Delivery.ttf`).
- Personal voice recordings (`recorded.wav`, `recorded1.wav`); transcripts kept.

### Fixed

- Broken MIME type in the original PNG export (`img/jpeg`).
- Unsafe paste handling that inserted raw HTML into a contenteditable region.
- Moji-baked equation palette; replaced with an insert-at-caret symbol grid.
- No validation of preset/profile imports; now schema-validated and clamped.
- No error, empty or loading states; all three are now explicit.

### Known limitations

- No human reading-speed study has been run.
- The API is not publicly deployed; Docker is the supported unit.
- No axe-core/Pa11y run in CI yet.
- Extension has no automated browser test.
