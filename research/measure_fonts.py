"""Measure the bundled fonts and produce CSV, JSON and SVG charts.

Run from the repository root:

    pip install fonttools brotli
    python research/measure_fonts.py

These are *typeface metrics*, not reading-speed results. A wider average
advance or a larger x-height describes the drawing; it does not prove that one
face is easier for a person to read. See research/protocol.md for the human
study that would be needed to make that claim.
"""
from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path

from fontTools.ttLib import TTFont

# Relative frequency of letters in English prose (Norvig/Concise Oxford corpus).
LETTER_FREQUENCY = {
    "a": 8.17, "b": 1.49, "c": 2.78, "d": 4.25, "e": 12.70, "f": 2.23,
    "g": 2.02, "h": 6.09, "i": 6.97, "j": 0.15, "k": 0.77, "l": 4.03,
    "m": 2.41, "n": 6.75, "o": 7.51, "p": 1.93, "q": 0.10, "r": 5.99,
    "s": 6.33, "t": 9.06, "u": 2.76, "v": 0.98, "w": 2.36, "x": 0.15,
    "y": 1.97, "z": 0.07, " ": 18.0,
}

HANDWRITING_FAMILIES = {
    "Caveat",
    "Patrick Hand",
    "Shadows Into Light",
    "Indie Flower",
    "Kalam",
}


def glyph_advance(font: TTFont, char: str) -> int | None:
    cmap = font.getBestCmap() or {}
    name = cmap.get(ord(char))
    if not name:
        return None
    try:
        return int(font["hmtx"][name][0])
    except KeyError:
        return None


def glyph_bounds(font: TTFont, char: str) -> tuple[int, int] | None:
    cmap = font.getBestCmap() or {}
    name = cmap.get(ord(char))
    if not name:
        return None
    try:
        glyph = font["glyf"][name]
        if glyph.numberOfContours == 0:
            return None
        return int(glyph.yMin), int(glyph.yMax)
    except (KeyError, AttributeError):
        return None


def family_name(font: TTFont) -> str:
    try:
        for record in font["name"].names:
            if record.nameID == 1:
                return record.toUnicode()
    except Exception:
        pass
    return "Unknown"


def font_category(family: str) -> str:
    return "handwriting" if family in HANDWRITING_FAMILIES else "reading"


def weight(path: Path) -> int:
    for part in path.stem.split("-"):
        if part.isdigit() and len(part) == 3:
            return int(part)
    return 400


def measure(path: Path, column_px: int = 620, size_px: int = 19) -> dict:
    font = TTFont(path)
    upem = int(font["head"].unitsPerEm) or 1000
    os2 = font["OS/2"] if "OS/2" in font else None
    hhea = font["hhea"]

    weighted = 0.0
    total = 0.0
    missing_letters = 0
    for char, frequency in LETTER_FREQUENCY.items():
        advance = glyph_advance(font, char)
        if advance is None:
            if char != " ":
                missing_letters += 1
            continue
        weighted += advance * frequency
        total += frequency
    latin_coverage = total / sum(LETTER_FREQUENCY.values())
    latin = missing_letters == 0
    average_advance = weighted / total if latin and total else None
    family = family_name(font)

    x_height = getattr(os2, "sxHeight", 0) or 0
    if not x_height:
        bounds = glyph_bounds(font, "x")
        x_height = bounds[1] if bounds else round(upem * 0.48)
    cap_height = getattr(os2, "sCapHeight", 0) or 0
    if not cap_height:
        bounds = glyph_bounds(font, "H")
        cap_height = bounds[1] if bounds else round(upem * 0.7)

    try:
        glyph_count = len(font.getGlyphOrder())
    except Exception:
        glyph_count = 0
    cmap = font.getBestCmap() or {}
    has_devanagari = any(0x0900 <= codepoint <= 0x097F for codepoint in cmap)
    avg_advance_px = (average_advance / upem * size_px) if average_advance else None
    chars_per_line = (column_px / avg_advance_px) if avg_advance_px else None
    words_per_line = (chars_per_line / 5.1) if chars_per_line else None

    return {
        "file": path.name,
        "family": family,
        "label": f"{family} {weight(path)}",
        "category": font_category(family),
        "weight": weight(path),
        "latin": latin,
        "latinCoverage": round(latin_coverage, 3),
        "unitsPerEm": upem,
        "ascender": int(hhea.ascent),
        "descender": int(hhea.descent),
        "xHeight": round(x_height / upem, 4),
        "capHeight": round(cap_height / upem, 4),
        "avgAdvancePx": round(avg_advance_px, 2) if avg_advance_px else None,
        "charsPerLine": round(chars_per_line, 1) if chars_per_line else None,
        "wordsPerLine": round(words_per_line, 1) if words_per_line else None,
        "glyphs": glyph_count,
        "devanagari": has_devanagari,
    }


def bar_chart(rows: list[dict], key: str, title: str, subtitle: str, filename: Path) -> None:
    rows = sorted(rows, key=lambda row: row[key], reverse=True)
    width, row_height, margin = 860, 40, 210
    height = margin + row_height * len(rows) + 52
    max_value = max(row[key] for row in rows) or 1
    scale = (width - margin - 120) / max_value

    parts = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" role="img" aria-labelledby="chart-title chart-desc">',
        f'<title id="chart-title">{title}</title>',
        f'<desc id="chart-desc">{subtitle}</desc>',
        '<rect width="100%" height="100%" fill="#FBF7EE"/>',
        '<g font-family="Atkinson Hyperlegible, Segoe UI, sans-serif" fill="#1B1B1B">',
        f'<text x="24" y="42" font-size="22" font-weight="700">{title}</text>',
        f'<text x="24" y="66" font-size="13" fill="#545A68">{subtitle}</text>',
    ]
    for index, row in enumerate(rows):
        y = margin + index * row_height
        color = "#9A490C" if row["category"] == "handwriting" else "#0D6E5C"
        bar = max(2, row[key] * scale)
        parts.append(
            f'<text x="{margin - 16}" y="{y + 18}" font-size="13" text-anchor="end">{row["label"]} '
            f'<tspan fill="#545A68" font-size="11">{row["weight"]}</tspan></text>'
        )
        parts.append(f'<rect x="{margin}" y="{y + 4}" width="{bar:.1f}" height="20" rx="3" fill="{color}"/>')
        parts.append(
            f'<text x="{margin + bar + 8}" y="{y + 19}" font-size="12" font-weight="700" fill="#1B1B1B">'
            f'{row[key]:.1f}</text>'
        )
    parts.append(
        f'<text x="24" y="{height - 16}" font-size="11" fill="#545A68">'
        "Generated by research/measure_fonts.py · typeface metrics only, not a reading-speed result</text>"
    )
    parts.append("</g></svg>")
    filename.write_text("\n".join(parts), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fonts", default="public/fonts/ttf", help="Directory of TTF files")
    parser.add_argument("--out", default="research/out", help="Output directory")
    parser.add_argument("--column", type=int, default=620, help="Column width in CSS px")
    parser.add_argument("--size", type=int, default=19, help="Font size in CSS px")
    args = parser.parse_args()

    fonts_dir = Path(args.fonts)
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = sorted(fonts_dir.glob("*.ttf"))
    if not paths:
        raise SystemExit(f"No TTF files found in {fonts_dir}. Run `npm run fonts` first.")

    rows = []
    seen: set[tuple[str, int, str]] = set()
    for path in paths:
        try:
            row = measure(path, column_px=args.column, size_px=args.size)
        except Exception as error:  # keep the report going if one font is unusual
            print(f"! skipped {path.name}: {error}")
            continue
        key = (row["family"], row["weight"], "latin" if row["latin"] else "devanagari")
        if key in seen:
            continue
        seen.add(key)
        rows.append(row)
        measure_text = (
            f"{row['charsPerLine']:.1f} chars/line" if row["charsPerLine"] else "Devanagari subset · no Latin measure"
        )
        print(
            f"{row['label']:<24} {row['category']:<11} "
            f"x-height {row['xHeight']:.3f} · {measure_text}"
        )

    csv_path = out_dir / "font-metrics.csv"
    with csv_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    (out_dir / "font-metrics.json").write_text(
        json.dumps(
            {
                "method": "Typeface metrics at 19px in a 620px column, weighted by English letter frequency.",
                "not": "These are not reading-speed, comprehension or preference measurements.",
                "fonts": rows,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    latin_rows = [row for row in rows if row["latin"]]
    bar_chart(
        latin_rows,
        "charsPerLine",
        "Characters per line (Latin)",
        f"{args.size}px type in a {args.column}px column · higher means a wider face, not necessarily an easier one",
        out_dir / "chars-per-line.svg",
    )
    bar_chart(
        latin_rows,
        "xHeight",
        "x-height as a share of the em",
        "A larger x-height usually means larger-looking lowercase letters at the same point size",
        out_dir / "x-height.svg",
    )

    print(f"\nWrote {csv_path}, font-metrics.json and 2 SVG charts to {out_dir}/")
    print(f"{len(rows)} faces measured. No human reading-speed claim is made.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
