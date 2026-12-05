# Research

Two different questions live here, and they are kept apart:

1. **What do the typefaces measure?** — run automatically.
2. **Do readers read faster or with better comprehension in them?** — a protocol, not a result.

## Typeface metrics (run)

`research/measure_fonts.py` reads the exported TTFs with fontTools and writes:

- `research/out/font-metrics.csv`
- `research/out/font-metrics.json`
- `research/out/chars-per-line.svg`
- `research/out/x-height.svg`

```bash
pip install -r research/requirements.txt
npm run fonts       # regenerate TTF files from the WOFF2 pack
npm run research
```

Measured per face:

| Metric                 | Definition                                                               |
| ---------------------- | ------------------------------------------------------------------------ |
| `xHeight`              | `OS/2.sxHeight ÷ unitsPerEm`, falling back to the `x` glyph bounding box |
| `capHeight`            | `OS/2.sCapHeight ÷ unitsPerEm`, falling back to `H`                      |
| `avgAdvancePx`         | English-letter-frequency-weighted advance at 19 px                       |
| `charsPerLine`         | 620 px column ÷ average advance                                          |
| `wordsPerLine`         | `charsPerLine ÷ 5.1`                                                     |
| `latinCoverage`        | Share of the weighted corpus present in the cmap                         |
| `glyphs`, `devanagari` | Coverage facts                                                           |

Devanagari-only subsets report `latin: false` and no Latin line measure. Charts exclude them; the CSV keeps them with empty values.

### What the charts mean

A face that fits more characters per line is **wider or narrower**, not automatically better. A larger x-height means lowercase letters look bigger at the same point size. These are design facts that explain why two presets feel different; they are not evidence of comprehension gains.

## Human reading study (not run)

The repository contains a complete protocol in `research/protocol.md`. It has **not** been executed. No reading-speed, comprehension, preference or fatigue claim is made anywhere in this project.

If you run it, report:

- pre-registered hypothesis and primary outcome;
- sample size and power calculation;
- counterbalanced passages and font order;
- comprehension questions and scoring;
- exclusion rules (self-reported dyslexia, vision correction, native language);
- effect sizes with confidence intervals, not just p-values;
- the raw anonymised data and analysis script.

## Threats to validity

- Typeface metrics ignore spacing, colour, display quality and reader strategy.
- English letter frequencies do not describe Hindi, code, names or technical prose.
- A browser canvas is not a printing press; hinting and rasterisation differ.
- Lab reading speed rarely predicts sustained reading of real documents.
- Any single-sample readability score is noisy; treat short text as indicative.
