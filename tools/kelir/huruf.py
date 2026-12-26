"""Letters drawn with two pens, the way Javanese script is built: a broad pen for the stems and a fine one for the
line that runs beside them. Units: baseline 0, x-height 500, capitals 740."""
import math, re, sys
from shapely.geometry import Polygon, MultiPoint, Point
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

def nib(w, t, deg):  # a rounded rectangle turned by deg
    r = t / 2; a = math.radians(deg); pts = []
    for sx in (-1, 1):
        for k in range(12):
            q = 2 * math.pi * k / 12; x, y = sx * (w / 2 - r) + r * math.cos(q), r * math.sin(q); pts.append((x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)))
    return MultiPoint(pts).convex_hull
BROAD, FINE, MID, DOT = nib(112, 26, 9), nib(26, 22, 14), nib(64, 28, 26), nib(100, 62, 14); SX = 1.27

def path(d):  # M L Q C, absolute
    out, cur = [], None; tok = re.findall(r'[MLQC]|-?\d+(?:\.\d+)?', d); i = 0; cmd = None
    def num(): 
        nonlocal i; v = float(tok[i]); i += 1; return v
    while i < len(tok):
        if tok[i] in 'MLQC': cmd = tok[i]; i += 1
        n = {'M': 1, 'L': 1, 'Q': 2, 'C': 3}[cmd]; p = [(num(), num()) for _ in range(n)]
        if cmd in 'ML': out.append(p[0])
        else:
            c = [cur] + p; m = 18
            for k in range(1, m + 1):
                t = k / m; q = c
                while len(q) > 1: q = [((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in zip(q, q[1:])]
                out.append(q[0])
        cur = p[-1]
        if cmd == 'M': cmd = 'L'
    return out
def stroke(pen, d):
    pts = path(d); hull = lambda a, b: unary_union([affinity.translate(pen, a[0] * SX, a[1]), affinity.translate(pen, b[0] * SX, b[1])]).convex_hull
    return unary_union([hull(a, b) for a, b in zip(pts, pts[1:])] or [affinity.translate(pen, pts[0][0] * SX, pts[0][1])])

exec(open(sys.argv[1]).read())  # G: name -> (width, [(pen, path)...])
if __name__ == '__main__':
    pens = {'b': BROAD, 'f': FINE, 'm': MID, 'd': DOT}; shapes = {}
    for ch, (w, strokes) in G.items():
        g = unary_union([stroke(pens[p], d) for p, d in strokes]).buffer(6).buffer(-10).buffer(4).simplify(.7); 
        from shapely.geometry import box
        body = g.intersection(box(-900, 20, 2000, 470)) if ch in 'fgjyQ' else g; l, _, r, _ = (body if not body.is_empty else g).bounds; side = 40 if ch not in 'AVWXYT' else 22
        shapes[ch] = (round(r - l + side * 2), affinity.translate(g, side - l, 0))
    names = {ch: f'uni{ord(ch):04X}' for ch in shapes}; order = ['.notdef', 'space'] + list(names.values()); fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order)
    fb.setupCharacterMap({32: 'space', 160: 'space', **{ord(c): n for c, n in names.items()}}); glyf = {}; met = {'.notdef': (400, 0), 'space': (300, 0)}
    for n in order[:2]: glyf[n] = TTGlyphPen(None).glyph()
    for ch, (w, g) in shapes.items():
        pen = TTGlyphPen(None)
        for poly in getattr(g, 'geoms', [g]):
            for ring, cw in [(poly.exterior, True)] + [(r, False) for r in poly.interiors]:
                pts = list(ring.coords)[:-1]; area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
                if (area < 0) != cw: pts.reverse()
                pen.moveTo(tuple(map(round, pts[0]))); [pen.lineTo(tuple(map(round, p))) for p in pts[1:]]; pen.closePath()
        gl = pen.glyph(); glyf[names[ch]] = gl; met[names[ch]] = (w, 0)
    fb.setupGlyf(glyf); met = {n: (w, getattr(fb.font['glyf'][n], 'xMin', 0) if fb.font['glyf'][n].numberOfContours else 0) for n, (w, _) in met.items()}; fb.setupHorizontalMetrics(met); fb.setupHorizontalHeader(ascent=900, descent=-320); fb.setupNameTable({'familyName': 'Kelir', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=900, sTypoDescender=-320, usWinAscent=980, usWinDescent=340); fb.setupPost(); fb.font.flavor = 'woff2'; fb.save(sys.argv[2])
