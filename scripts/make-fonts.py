"""Subsets Nunito (SIL OFL 1.1) to Latin + Vietnamese and writes WOFF2 files to src/fonts.
Run after changing the TTF sources: python3 scripts/make-fonts.py (needs fonttools and brotli)."""
from pathlib import Path
from fontTools import subset

ROOT = Path(__file__).resolve().parents[1]
UNICODES = (
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,"  # Latin-1 and common marks
    "U+0100-024F,U+0259,U+1E00-1EFF,"  # Latin Extended (incl. Vietnamese U+1EA0-1EF9)
    "U+0300-0323,U+0329,"  # combining diacritics
    "U+2000-206F,U+20AB,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD"  # punctuation, đồng, euro, arrows
)
for weight in ("Regular", "ExtraLight"):
    src = ROOT / f"src/fonts/Nunito-{weight}.ttf"
    dst = ROOT / f"src/fonts/Nunito-{weight}.woff2"
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    font = subset.load_font(str(src), opts)
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=subset.parse_unicodes(UNICODES))
    sub.subset(font)
    subset.save_font(font, str(dst), opts)
    print(dst.name, src.stat().st_size // 1024, "KB ->", dst.stat().st_size // 1024, "KB")
