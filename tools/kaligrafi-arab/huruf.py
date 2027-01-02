"""Makes the two Arabic faces of Kaligrafi Arab: open naskh fonts leant back to the left, the way the tall letters of thuluth stand.

  python tools/kaligrafi-arab/huruf.py <scheherazade-new-arabic-700.woff2> <lateef-arabic-500.woff2> <project>

Outlines and every anchor of a mark or a joint lean together, so dots and vowels stay above their letters. Needs fonttools and brotli."""
import math, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates

def lean(source, target, name, degrees):
    font = TTFont(source); t = math.tan(math.radians(degrees)); glyf = font['glyf']; move = lambda x, y: round(x - t * y)
    for key in font.getGlyphOrder():
        g = glyf[key]
        if g.isComposite():
            for part in g.components:
                if hasattr(part, 'x'): part.x = move(part.x, part.y)
        elif g.numberOfContours > 0: g.coordinates = GlyphCoordinates([(move(x, y), y) for x, y in g.coordinates])
        if g.isComposite() or g.numberOfContours > 0:
            g.removeHinting()
    for key in font.getGlyphOrder():
        g = glyf[key]
        if g.isComposite() or g.numberOfContours > 0: g.recalcBounds(glyf); font['hmtx'][key] = (font['hmtx'][key][0], g.xMin)
    seen = set()
    def walk(node):
        if node is None or id(node) in seen or isinstance(node, (str, int, float, bytes)): return
        seen.add(id(node))
        if type(node).__name__ == 'Anchor': node.XCoordinate = move(node.XCoordinate, node.YCoordinate); return
        for value in (node if isinstance(node, (list, tuple)) else list(getattr(node, '__dict__', {}).values())): walk(value)
    if 'GPOS' in font: font['GPOS'].ensureDecompiled(); walk(font['GPOS'].table.LookupList)
    for tag in ('fpgm', 'prep', 'cvt ', 'gasp', 'hdmx', 'VDMX', 'LTSH', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill', 'DSIG'):
        if tag in font: del font[tag]
    # Reserved names may not be kept by a changed version (SIL Open Font License, section 3).
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16): record.string = name.replace(' ', '') if record.nameID == 6 else name
    font.flavor = 'woff2'; font.save(target); print(name, len(glyf.keys()), 'glyphs', Path(target).stat().st_size)

if __name__ == '__main__':
    bold, thin, project = sys.argv[1:4]; out = Path(project) / 'public/assets/fonts'
    lean(bold, out / 'aksara-khat-tebal.woff2', 'Aksara Khat', 13); lean(thin, out / 'aksara-khat.woff2', 'Aksara Khat', 13)
