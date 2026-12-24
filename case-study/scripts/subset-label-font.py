"""Builds app/fonts/label-sans-rl-500.woff2 from the official Fira Sans Medium (Mozilla Fira 4.202).

Why: the Google Fonts / Fontsource build of Fira Sans has no small caps (smcp, c2sc), and the
title-block and table-header labels need true small caps (DESIGN.md A.4). The Mozilla release has them.

Licence: Fira is SIL OFL 1.1 with the Reserved Font Name "Fira". A subset is a Modified Version,
so the font is renamed "Label Sans RL" here. The OFL text ships next to it in app/fonts/licences.

Usage (fonttools and brotli, e.g. in a virtualenv):
  curl -fL -o FiraSans-Medium.woff2 https://raw.githubusercontent.com/mozilla/Fira/4.202/woff2/FiraSans-Medium.woff2
  python scripts/subset-label-font.py FiraSans-Medium.woff2
"""

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

NEW_NAME = "Label Sans RL"
LATIN = (
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,"
    "U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
)
FEATURES = "kern,liga,calt,ccmp,locl,mark,mkmk,smcp,c2sc,tnum,lnum,pnum,case"

src = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / "app" / "fonts" / "label-sans-rl-500.woff2"

options = subset.Options()
options.flavor = "woff2"
options.layout_features = FEATURES.split(",")
options.name_IDs = ["*"]
options.notdef_outline = True

font = TTFont(src)
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=subset.parse_unicodes(LATIN))
subsetter.subset(font)

# Rename: family, full name, PostScript name, typographic family. Keep copyright and licence IDs.
names = {1: NEW_NAME, 3: f"{NEW_NAME} Medium; subset", 4: f"{NEW_NAME} Medium",
         6: NEW_NAME.replace(" ", "") + "-Medium", 16: NEW_NAME, 17: "Medium"}
for rec in font["name"].names:
    if rec.nameID in names:
        rec.string = names[rec.nameID]
    elif rec.nameID in (18, 21, 22):
        rec.string = NEW_NAME
if "CFF " in font:
    font["CFF "].cff.fontNames = [names[6]]

font.flavor = "woff2"
font.save(out)
print(f"{out.name}: {out.stat().st_size / 1024:.1f} KB")
