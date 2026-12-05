# Research

This folder measures **typeface geometry**, not human reading speed. The human study is documented in [`protocol.md`](./protocol.md) and has **not** been run.

```bash
pip install -r requirements.txt
python measure_fonts.py
```

Outputs in `out/`:

| File                 | Contents                                                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `font-metrics.csv`   | One row per script/weight: x-height, cap height, average advance, characters per line, coverage |
| `font-metrics.json`  | Same data plus the method and an explicit “not a reading-speed result” note                     |
| `chars-per-line.svg` | Latin faces sorted by characters per 620 px line at 19 px                                       |
| `x-height.svg`       | Latin faces sorted by x-height share of the em                                                  |

## Method

- Read the TTFs produced by `npm run fonts` with fontTools.
- Average advance is weighted by English letter frequency, then scaled by `size / unitsPerEm`.
- Line length assumes a 620 px column and a 19 px font size.
- Devanagari-only subsets have `latin: false` and no Latin line measure.
- x-height and cap height prefer the OS/2 metrics, falling back to glyph bounding boxes.

## Why this is not a readability study

A wider face fits fewer characters per line; a larger x-height makes lowercase letters look bigger. Both are design facts. Neither proves comprehension, speed, preference, or reduced fatigue. Those require readers and the protocol above.

Committed charts are generated artifacts. Re-run the script after changing fonts; do not hand-edit them.
