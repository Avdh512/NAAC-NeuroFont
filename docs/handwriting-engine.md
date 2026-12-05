# Handwriting engine

The studio turns typed text into a handwritten page and exports it. This document explains the maths, the rendering, and the limits.

## Inputs

| Setting               | Range                 | Notes                                                                                                  |
| --------------------- | --------------------- | ------------------------------------------------------------------------------------------------------ |
| Hand                  | 6 bundled + custom    | Open faces: Homemade Apple (Apache-2.0), Caveat, Patrick Hand, Shadows Into Light, Indie Flower, Kalam |
| Size                  | 20–46 px (page units) | A4 is 1240 px wide at ~150 dpi, so 30 px ≈ 14.4 pt printed                                             |
| Line spacing          | 1.4–2.4×              | Drives both the rule pitch and the baseline step                                                       |
| Ink                   | 6 presets + custom    | Any `#rgb`/`#rrggbb`                                                                                   |
| Paper                 | white / cream / ivory | Independent of the site theme                                                                          |
| Rules · margin · date | toggles               | Drawn into the page canvas                                                                             |
| Scanned lighting      | toggle                | Deterministic grain, top-to-bottom scan shadow, side shade                                             |
| Page                  | A4 / US Letter        | 1240×1754 or 1275×1650                                                                                 |
| Top offset            | 0–60 px               | Vertical alignment without changing the rule pitch                                                     |
| Word spacing          | 0–10 px               | Canvas2D `wordSpacing` where supported                                                                 |

## Layout

```text
wrapParagraph(paragraph, maxWidth, measure)
  → lines[]                    # word wrap, over-long token split by character
layoutHandwriting({ text, maxWidth, linesPerPage, measure })
  → pages: string[][]          # blank lines preserved, trailing blanks trimmed
pageGeometry(settings)
  → width, height, margins, lineHeightPx, linesPerPage
```

With the default A4 geometry: left 170, right 80, top 150 (including the dated header band), bottom 100, line height 57 → **26 lines per page**. Margin off gives left 100.

The core accepts a `measure` callback. Tests use `text.length * 10`; the browser uses a Canvas context with the loaded webfont. Fonts are awaited with `document.fonts.load` before measuring, and the layout is re-measured once loading completes.

## Rendering

`drawHandwritingPage(canvas, lines, settings, pageIndex, pageCount)`:

1. Fill paper; add cached 180×180 grain if scanned.
2. Draw horizontal rules at the baseline pitch, from the left margin to the right edge.
3. Draw the red margin rule.
4. Draw the date, rotated −1.5°, at font size × 0.66.
5. Draw each line at `firstBaseline + index × lineHeight`.
6. Overlay a top-to-bottom scan shadow, a gentle side shade and grain.
7. Page number at the bottom when there is more than one page.

The preview and both exports call this function. There is no second rendering path to drift.

## Exports

- **PNG** — current preview page, full 1240×1754, `image/png`.
- **PDF** — every page, lazy-loaded jsPDF, A4 or Letter, each page embedded as JPEG at 0.92 quality.
- **CSS** — a `.nf-handwriting` rule with the chosen font stack, size, line height and ink.

Filenames: `neurofont-homework-YYYY-MM-DD.pdf`, `…-pN.png`.

## Custom fonts

The browser parses the file with `FontFace`, adds it to `document.fonts`, and keeps it for the session. It is never persisted (ArrayBuffer in `localStorage` would be wasteful and surprising). Selecting a custom font without loading one falls back to Caveat. Maximum file size is 8 MB.

## Honest limits

- This is a rendering tool, not handwriting forgery. It does not add natural variation per letter, pressure, or page tilt beyond the scanned gradient.
- Canvas2D word spacing is not supported in every browser; the control degrades to default spacing there.
- Very long unbroken tokens are character-split; there is no hyphenation dictionary.
- PDF text is rasterised, so it is not selectable or searchable. That is a deliberate trade for exact visual output.
- Submitting generated handwriting may violate a school’s academic-integrity rules. The studio says so on the page.
