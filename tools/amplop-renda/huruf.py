"""Makes the naskh of Amplop Renda: Scheherazade New whose joining stroke (tatweel, U+0640) is one long, sagging pen line.

  python tools/amplop-renda/huruf.py <scheherazade-new-arabic-400.woff2> <scheherazade-new-latin-700.woff2> <project>

It is still the letter U+0640, so joining, direction, copying and reading aloud stay with the browser. The Latin bold
gives the digits of the date. Changed versions may not keep the reserved name (SIL OFL, section 3). Needs fonttools, brotli."""
import math, sys
from pathlib import Path
from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

def name(font, text):
    for r in font['name'].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = text.replace(' ', '') if r.nameID == 6 else text

def main(arabic, latin, project, wide=3.1):
    out = Path(project) / 'public/assets/fonts'; f = TTFont(arabic); g = f.getBestCmap()[0x640]; glyf = f['glyf']; old = glyf[g]; old.recalcBounds(glyf); lo, hi = old.yMin, old.yMax; W = int(wide * f['head'].unitsPerEm); n = 28; top, low = [], []
    for i in range(n + 1):
        k = i / n; x = round(-20 + (W + 40) * k); middle = (lo + hi) / 2 - W * .06 * math.sin(math.pi * k) ** 1.15; half = (hi - lo) / 2 * (1 + .28 * math.sin(math.pi * k) ** 2); top.append((x, round(middle + half))); low.append((x, round(middle - half)))
    pen = TTGlyphPen(None); points = top + low[::-1]; pen.moveTo(points[0]); [pen.lineTo(p) for p in points[1:]]; pen.closePath(); glyf[g] = pen.glyph(); glyf[g].recalcBounds(glyf); f['hmtx'][g] = (W, glyf[g].xMin); name(f, 'Renda Naskh')
    for tag in ('Silf', 'Glat', 'Gloc', 'Feat', 'Sill', 'DSIG'):
        if tag in f: del f[tag]
    f.flavor = 'woff2'; f.save(out / 'renda-naskh.woff2')
    d = TTFont(latin); cut = subset.Subsetter(subset.Options(layout_features=[])); cut.populate(text='0123456789 '); cut.subset(d); name(d, 'Renda Naskh Angka'); d.flavor = 'woff2'; d.save(out / 'renda-naskh-angka.woff2')

if __name__ == '__main__': main(*sys.argv[1:4])
