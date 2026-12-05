# Accessibility statement

NeuroFont targets **WCAG 2.2 Level AA** for its own interface. It is not certified, audited by a third party, or a medical product. This page states what is implemented, how it is tested, and what is still missing.

## Scope

The React interface, the reading presets, the handwriting export, and the downloadable assets. The archived legacy app under `legacy/` is out of scope.

## Implemented

- **Contrast** — semantic colour tokens for light, dark and high-contrast themes. A unit test parses `src/styles/tokens.css` and fails if any text pair drops below 4.5:1, or if the focus colour drops below 3:1.
- **Keyboard** — native buttons, links, inputs, selects and range controls. A skip link targets `main`; route changes move focus to `main`; the mobile menu closes on navigation and Escape.
- **Focus** — a 3 px outline with 3 px offset on every focusable element, including range thumbs and file-input labels.
- **Zoom / text size** — browser zoom works; the app also offers a 90–130% interface text scale and independent reading-size controls.
- **Text spacing** — WCAG 1.4.12 is treated as a product feature: line height 1.2–2.6, letter spacing −0.02–0.16 em, word spacing 0–0.5 em.
- **Motion** — transitions are 150–300 ms and convey state only. The OS `prefers-reduced-motion` setting and an in-app toggle both disable them.
- **Colour independence** — status uses an icon, a text label and a border, not colour alone.
- **Semantics** — one `h1` per page, labelled landmarks, fieldset-like groups for swatches, `aria-pressed` on toggles, `aria-live` for results and exports.
- **Canvas alternative** — the handwriting preview is a labelled image (`role="img"`, page/line summary). The source text remains in a labelled textarea, and the export is optional.
- **Language** — Hindi samples are marked `lang="hi"` and are never scored with English readability formulas.
- **Local data** — no analytics, no account, no network call unless “Run via API” is pressed.

## Testing

| Layer          | What runs                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------- |
| Token contrast | `tests/core/tokens.test.ts` parses the real CSS variables                                          |
| Core logic     | 141 Vitest tests across readability, contrast, profiles, audit, handwriting layout and preferences |
| API            | SuperTest covers validation, rate limits, CRUD, headers and malformed JSON                         |
| UI             | Testing Library covers navigation, the accessibility panel and hero mode switch                    |
| Manual         | Keyboard-only pass, browser zoom at 200%, light/dark/high-contrast themes, reduced motion          |

Lighthouse on the local build reports **100 / 100 / 100** for accessibility, best practices and SEO at the time of writing. Lighthouse is a spot check, not a conformance audit.

## Known limitations

- No axe-core or Pa11y run in CI yet. Wiring `@axe-core/playwright` is on the roadmap.
- No screen-reader matrix beyond manual checks with browser defaults (NVDA/VoiceOver testing is welcome).
- The handwriting preview is pixels. Screen-reader users get the page summary and their own text, not a line-by-line rendering.
- The page auditor estimates line length from element width and font size. It is labelled a smoke test.
- Some third-party font files may render differently when a user has a local copy installed.
- The Hindi readability score is explicitly unavailable; only surface statistics are shown.

## Reporting

Open an issue with the **Accessibility** template. Include the page, browser, assistive technology, and the expected vs actual behaviour. Do not include personal text samples.

## Standards referenced

- WCAG 2.2: 1.4.3 Contrast, 1.4.4 Resize Text, 1.4.10 Reflow, 1.4.12 Text Spacing, 2.1.1 Keyboard, 2.4.3 Focus Order, 2.4.7 Focus Visible, 2.5.7 Dragging Movements (not applicable: no drag-only controls).
- WAI-ARIA Authoring Practices for dialogs, switches and disclosure widgets.
