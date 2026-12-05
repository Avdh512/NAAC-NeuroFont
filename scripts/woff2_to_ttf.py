"""Convert the bundled WOFF2 subsets to TTF for download.

Keeps the source-of-truth WOFF2 files byte-identical to what the browser loads,
and produces a TTF sibling with fontTools. Both formats are covered by the SIL
Open Font License; see public/fonts/licenses/.
"""
from pathlib import Path
import sys

try:
    from fontTools.ttLib import TTFont
except ImportError:
    print("fontTools is not installed; run `pip install fonttools brotli`", file=sys.stderr)
    sys.exit(1)

root = Path(__file__).resolve().parent.parent
woff2_dir = root / "public" / "fonts" / "woff2"
ttf_dir = root / "public" / "fonts" / "ttf"
ttf_dir.mkdir(parents=True, exist_ok=True)

count = 0
for source in sorted(woff2_dir.glob("*.woff2")):
    target = ttf_dir / f"{source.stem}.ttf"
    font = TTFont(source)
    font.flavor = None
    font.save(target)
    count += 1
    print(f"  {target.name}")

print(f"Converted {count} WOFF2 files to TTF.")
