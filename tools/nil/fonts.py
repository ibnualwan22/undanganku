"""Prepares the lettering of Sungai Nil: a carved-looking headline font, a text font and the outlines of the hieroglyphs.

    pip install fonttools brotli
    python tools/nil/fonts.py <folder> <project folder>

The folder holds, from github.com/google/fonts (all SIL Open Font License): metamorphous.ttf, quat.ttf and quat-b.ttf
(Quattrocento) and hiero.ttf (Noto Sans Egyptian Hieroglyphs).
"""
import json, sys, unicodedata
from pathlib import Path
from fontTools import subset
from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
LATIN = [*range(0x20, 0x7f), *range(0xa0, 0x180), 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x2022]


def small(font, name):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.name_IDs = ['*']; o.notdef_outline = True; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=LATIN); s.subset(font); font.flavor = 'woff2'; font.save(OUT / 'public/assets/fonts' / name)


# In Metamorphous the letter u looks like a v, so "satu" reads as "satv". Here u is its own n, turned upside
# down. The licence reserves the original name for the original font, so this one is called Nil Pahat.
font = TTFont(SRC / 'metamorphous.ttf'); glyphs, table = font.getGlyphSet(), font['glyf']; top = BoundsPen(glyphs); glyphs['u'].draw(top); wide = font['hmtx']['n'][0]
n = DecomposingRecordingPen(glyphs); glyphs['n'].draw(n); made = TTGlyphPen(None); n.replay(TransformPen(made, Transform(-1, 0, 0, -1, wide, top.bounds[3]))); shift = wide - font['hmtx']['u'][0]
table['u'] = made.glyph(); table['u'].recalcBounds(table); font['hmtx']['u'] = (wide, table['u'].xMin)
for name in font.getGlyphOrder():  # accents move along to the middle of the new letter
    glyph = table[name]
    if glyph.isComposite() and any(c.glyphName == 'u' for c in glyph.components):
        for c in glyph.components:
            if c.glyphName != 'u': c.x += shift // 2
        glyph.recalcBounds(table); font['hmtx'][name] = (wide, glyph.xMin)
for record in list(font['name'].names):
    if record.nameID in (1, 3, 4, 16): record.string = 'Nil Pahat'
    elif record.nameID == 6: record.string = 'NilPahat-Regular'
    elif record.nameID == 7: font['name'].names.remove(record)
small(font, 'nil-pahat.woff2')
for source, name in (('quat.ttf', 'quattrocento-regular.woff2'), ('quat-b.ttf', 'quattrocento-bold.woff2')): small(TTFont(SRC / source), name)

# One sign for every sound. Coordinates are cut to whole numbers on a 1000 unit grid, y downwards from the foot.
SIGNS = {'a': 'G001', 'b': 'D058', 'c': 'V013', 'd': 'D046', 'i': 'M017', 'f': 'I009', 'g': 'W011', 'h': 'O004', 'j': 'I010', 'k': 'V031', 'l': 'E023', 'm': 'G017', 'n': 'N035', 'o': 'V004', 'p': 'Q003', 'q': 'N029', 'r': 'D021', 's': 'S029', 't': 'X001', 'u': 'G043', 'y': 'M017A', 'z': 'O034', 'sy': 'N037', 'kh': 'AA001'}
font = TTFont(SRC / 'hiero.ttf'); glyphs, code = font.getGlyphSet(), font.getBestCmap(); rows = []
for sound, sign in SIGNS.items():
    glyph = glyphs[code[ord(unicodedata.lookup('EGYPTIAN HIEROGLYPH ' + sign))]]; box = BoundsPen(glyphs); glyph.draw(box); x0, y0, x1, y1 = box.bounds
    pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v))); glyph.draw(TransformPen(pen, Transform(1, 0, 0, -1, -x0, y1))); rows.append(f"  {sound}: [{round(x1 - x0)}, {round(y1 - y0)}, '{pen.getCommands()}'],")
(OUT / 'src/nil-glyphs.js').write_text('// Written by tools/nil/fonts.py. Outlines from Noto Sans Egyptian Hieroglyphs, © 2022 The Noto Project Authors,\n// SIL Open Font License 1.1 (public/assets/fonts/noto-hieroglyphs-OFL.txt). Each sign: width, height, outline.\nexport const SIGNS = {\n' + '\n'.join(rows) + '\n};\n')
print({p.name: p.stat().st_size for p in [*(OUT / 'public/assets/fonts').glob('nil-*'), *(OUT / 'public/assets/fonts').glob('quattro*'), OUT / 'src/nil-glyphs.js']})
