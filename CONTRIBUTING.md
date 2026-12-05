# Contributing to NeuroFont

Thanks for taking the time. This is a small project with a bias toward clarity: small modules, named formulas, no invented claims.

## Setup

```bash
git clone https://github.com/Avdh512/NAAC-NeuroFont.git
cd NAAC-NeuroFont
npm install
npm run dev          # web app
npm run api          # optional API on :8787
```

Node 20.19+ is required. Python 3 + `fonttools` is only needed for the research script or regenerating TTF exports.

## Before opening a PR

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

All four must pass. If you changed fonts, run `npm run fonts` and commit the regenerated WOFF2/TTF/manifest. If you changed the research output, run `npm run research` and commit the charts.

## Where things live

| Path             | Change here for                                                               |
| ---------------- | ----------------------------------------------------------------------------- |
| `src/core`       | readability, contrast, presets, profiles, handwriting layout — pure functions |
| `src/pages`      | screens                                                                       |
| `src/components` | reusable UI                                                                   |
| `api`            | REST endpoints and OpenAPI                                                    |
| `extension`      | MV3 extension (excluded from the web build)                                   |
| `research`       | font metrics and study protocol                                               |
| `docs`           | long-form documentation                                                       |
| `legacy`         | archive; do not modernise it                                                  |

## Coding conventions

- TypeScript strict; no `any` unless unavoidable and commented.
- Pure logic in `src/core`, DOM/browser work in `src/lib`, rendering in pages/components.
- Validate anything crossing a boundary with the shared Zod schema in `src/core/profiles.ts`.
- New UI must use design tokens from `src/styles/tokens.css`; do not hard-code hex colours in components.
- Every interactive control needs a label, keyboard operation and a visible focus state.
- Motion must respect `prefers-reduced-motion`.
- No new runtime dependency without a reason in the PR description.

## Tests

- Add a unit test for every behaviour change in `src/core` and `api`.
- UI tests use Testing Library; assert user-visible outcomes, not implementation details.
- Keep coverage at or above 70% for `src/core` and `api` (Vitest enforces this).
- Do not test generated font pixels; test the layout maths that drives them.

## Commits and PRs

Conventional Commits are preferred:

```
feat(handwriting): add multi-page PDF export
fix(analyzer): do not score Devanagari with Flesch
docs(api): document the 409 profile limit
```

In the PR description, include:

- what changed and why;
- screenshots for visual changes (before/after if relevant);
- test/verification commands;
- accessibility impact (keyboard, contrast, screen reader, motion);
- anything not done.

## Claims policy

This repository does **not** accept copy that implies a reading-speed, dyslexia-treatment or clinical result that has not been measured. Font metrics and readability formulas are welcome; they must be named and their limits stated. See `research/protocol.md` before proposing a study.

## Accessibility

Accessibility bugs are treated as normal bugs. Use the accessibility issue template. If your change affects the reading panes or the handwriting canvas, check the text alternative and the 200% zoom layout.

## Licence

By contributing you agree that your code is licensed under the repository’s MIT licence. Do not add assets that you cannot redistribute; bundled fonts must be SIL OFL 1.1 or similarly permissive, with the licence file included.
