# Browser extension

A Manifest V3 extension that applies a reading preset to any web page.

## Install (unpacked)

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. **Load unpacked** → select this `extension/` folder.
4. Pin NeuroFont and open the popup.

## What it does

- Per-site toggle: nothing changes until you switch the current site on.
- Typeface: bundled Atkinson Hyperlegible 400, Verdana, system UI or Georgia.
- Text size 14–28px, line height 1.2–2.4, letter spacing 0–0.12em.
- Applies typography only to `p, li, blockquote, dd, td` (excluding navigation). It never changes colours, images or layout.
- Settings sync through `chrome.storage.sync` when the browser account has sync enabled.

## What it does not do

- It does not read page content, collect analytics, or make network requests.
- It does not run on `chrome://`, the Chrome Web Store, or PDF viewers.
- It cannot beat a site’s Shadow DOM or an `!important` rule with higher specificity; the preset uses `!important` on four typography properties, which is the practical limit for a content script.
- It does not use the app’s saved JSON profiles; the popup keeps its own small preset.

## Files

| File                                    | Purpose                                           |
| --------------------------------------- | ------------------------------------------------- |
| `manifest.json`                         | MV3 declaration                                   |
| `content.js` / `content.css`            | applies and clears the preset                     |
| `popup.html` / `popup.css` / `popup.js` | per-site controls                                 |
| `fonts/`                                | Atkinson Hyperlegible subset (SIL OFL 1.1)        |
| `icons/`                                | generated PNGs (`npm run icons` at the repo root) |

## Testing

There is no automated browser test for the extension yet; it is excluded from the web bundle and Vitest. The preset logic it reuses is unit-tested in `src/core`. Manual check: load unpacked, toggle on a news page, confirm prose changes and code blocks do not; toggle off and confirm the original typography returns.
