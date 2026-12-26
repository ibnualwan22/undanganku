"""Plants of the Kelir design, and its cloud-edged paper: outlines from shapely, then stacked sheet by sheet with
their own thickness, grain and shadow. Everything is grey; kelir.js gives each piece the colour of the hour.
"""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

PI, SS = math.pi, 3
rng = np.random.default_rng(5)


def mask(geom, w, h):
    """A shape with its holes, smooth at the edge."""
    m = Image.new('L', (w * SS, h * SS)); d = ImageDraw.Draw(m); scale = lambda ring: [(x * SS, y * SS) for x, y in ring.coords]
    for p in getattr(geom, 'geoms', [geom]):
        if p.is_empty or p.geom_type != 'Polygon': continue
        one = Image.new('L', m.size); e = ImageDraw.Draw(one); e.polygon(scale(p.exterior), fill=255)
        for hole in p.interiors: e.polygon(scale(hole), fill=0)
        m.paste(255, (0, 0), one)
    return np.asarray(m.resize((w, h), Image.BOX), np.float32) / 255


def grain(w, h):
    n = nd.gaussian_filter(rng.normal(size=(h, w)), .7) * .6 + nd.gaussian_filter(rng.normal(size=(h, w)), (1.2, 5)) * 1.1 + nd.gaussian_filter(rng.normal(size=(h, w)), 14) * 9
    return n.astype(np.float32)


def stack(layers, w, h, fall=(3, 7, 7, .5), outer=.34):
    """layers: shape, tone, and how much lighter it gets towards the top left. Later sheets lie on earlier ones."""
    v, a, dust = np.zeros((h, w), np.float32), np.zeros((h, w), np.float32), grain(w, h); yy, xx = np.mgrid[:h, :w].astype(np.float32); dx, dy, soft, dark = fall
    for shape, tone, slope in layers:
        m = mask(shape, w, h)
        if m.max() == 0: continue
        shade = nd.shift(nd.gaussian_filter(m, soft), (dy, dx), order=1) * dark; v *= 1 - shade * (1 - m) * a
        ys, xs = np.nonzero(m > .5); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        gy, gx = np.gradient(nd.gaussian_filter(m, 1.1)); edge = (gx * .55 + gy * .83) * m
        face = tone * (1 + slope * (.5 - (xx - x0) / (x1 - x0)) + slope * (.5 - (yy - y0) / (y1 - y0))) + dust * .021 + np.clip(edge, 0, 1) * .42 + np.clip(edge, -1, 0) * .3
        v = v * (1 - m) + face * m; a = a + m - a * m
    if outer: # the shadow it throws on whatever is behind
        s = nd.shift(nd.gaussian_filter(a, 9), (8, 3), order=1) * outer; v = np.where(a > .003, v / np.maximum(a, .003), .12); whole = a + s * (1 - a); v = (np.clip(v, 0, 1) * a + .12 * s * (1 - a)) / np.maximum(whole, .003); a = whole
    else: v = v / np.maximum(a, .003)
    return np.clip(v, 0, 1), np.clip(a, 0, 1)


# Lines drawn with a brush: thin where they start, full in the middle.
def taper(points, widths): return unary_union([unary_union([Point(p).buffer(max(wp, .2)), Point(q).buffer(max(wq, .2))]).convex_hull for p, q, wp, wq in zip(points, points[1:], widths, widths[1:])])


def spline(points, n=40):
    out = []
    for i in range(len(points) - 1):
        p = [points[max(0, i - 1)], points[i], points[i + 1], points[min(len(points) - 1, i + 2)]]
        for k in range(n): t = k / n; out.append(tuple(.5 * (2 * p[1][j] + (p[2][j] - p[0][j]) * t + (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) * t * t + (3 * p[1][j] - p[0][j] - 3 * p[2][j] + p[3][j]) * t ** 3) for j in (0, 1)))
    return out + [points[-1]]


def fitted(layers, width, pad=26):
    """Move a drawing to the corner and give it its width; returns the layers and the size of the sheet."""
    x0, y0, x1, y1 = unary_union([l[0] for l in layers]).bounds; k = (width - pad * 2) / (x1 - x0)
    move = lambda g: affinity.translate(affinity.scale(g, k, k, origin=(0, 0)), pad - x0 * k, pad - y0 * k); return [(move(g), t, s) for g, t, s in layers], width, round((y1 - y0) * k + pad * 2)


# Plants. Each leaf is its own sheet of paper, with a crease along the middle.
def leaf(points, wide, tip=.5, back=1.):
    """A blade along a line: `tip` says where it is widest."""
    n = len(points); shape = lambda t: (math.sin(PI * min(1, t ** (math.log(.5) / math.log(tip))))) ** .8 * back; return taper(points, [max(.4, wide / 2 * shape(k / (n - 1))) for k in range(n)])


def arc(x, y, long, angle, droop, n=26):
    pts = [(x, y)]; a = angle
    for k in range(n): a += droop / n * (.4 + 1.2 * k / n); pts.append((pts[-1][0] + long / n * math.cos(a), pts[-1][1] - long / n * math.sin(a))); 
    return pts


def frond(x, y, long, angle, droop, wide, blade=5.6, step=1):
    """A palm leaf: narrow leaflets on both sides of a bent rib."""
    rib = arc(x, y, long, angle, droop, 34); parts = [taper(rib, [3.4 * (1 - k / 36) + .8 for k in range(len(rib))])]
    for k in range(3, 34, step):
        t = k / 34; (x0, y0), (x1, y1) = rib[k - 1], rib[k]; a = math.atan2(-(y1 - y0), x1 - x0); size = wide * math.sin(PI * min(1, .16 + t * .8)) ** .8
        for side in (-1, 1): b = a + side * (.86 - .46 * t); parts.append(leaf(arc(x1, y1, size, b, -.62 * math.cos(b), 9), blade * step ** .5, .34))
    return unary_union(parts)


def palm():
    random.seed(4); trunk = spline([(214, 820), (222, 640), (246, 470), (250, 300)], 26); body = taper(trunk, [22 - 9 * k / len(trunk) for k in range(len(trunk))]); layers = []
    back = [(2.9, -.9, 215), (.35, .9, 220), (1.75, .7, 190), (1.2, -.6, 196)]; front = [(2.45, 1.15, 235), (.85, -1.2, 236), (3.25, 1.3, 215), (-.05, -1.25, 214), (1.45, -1.1, 210), (2.0, 1.1, 220)]
    layers += [(frond(250, 300, l, a, d, 84), .62 + .03 * i, .12) for i, (a, d, l) in enumerate(back)] + [(body, .72, .1)]
    for k in range(3, 26): x, y = trunk[k * 3]; layers.append((LineString([(x - 24, y + 5), (x, y), (x + 24, y + 5)]).buffer(1.1).intersection(body), .5, 0))
    layers += [(frond(250, 300, l, a, d, 92), .8 + .03 * (i % 4), .16) for i, (a, d, l) in enumerate(front)] + [(Point(x, y).buffer(15), t, .3) for x, y, t in ((234, 316, .7), (262, 322, .78), (248, 336, .86))]
    return stack(*fitted(layers, 460), fall=(2, 4, 4, .5))


def torn(points, wide, seed):
    """A banana leaf, torn along its veins."""
    random.seed(seed); body = leaf(points, wide, .46); cuts, n = [], len(points)
    for k in range(5, n - 4, 3):
        (x0, y0), (x1, y1) = points[k - 1], points[k]; a = math.atan2(y1 - y0, x1 - x0)
        for side in (-1, 1):
            if random.random() < .62: b = a + side * 1.0; r0, r1 = wide * random.uniform(.12, .26), wide * .75; cuts.append(Polygon([(x1 + r0 * math.cos(b), y1 + r0 * math.sin(b)), (x1 + r1 * math.cos(b - .06), y1 + r1 * math.sin(b - .06)), (x1 + r1 * math.cos(b + .07), y1 + r1 * math.sin(b + .07))]))
    return body.difference(unary_union(cuts)), taper(points, [2.6 * (1 - k / n) + .5 for k in range(n)]), unary_union([LineString([points[k], (points[k][0] + wide * .5 * math.cos(math.atan2(points[k][1] - points[k - 1][1], points[k][0] - points[k - 1][0]) + s * .95), points[k][1] + wide * .5 * math.sin(math.atan2(points[k][1] - points[k - 1][1], points[k][0] - points[k - 1][0]) + s * .95))]).buffer(.55) for k in range(2, n - 1, 1) for s in (-1, 1)])


def banana():
    layers = [(taper([(200, 560), (203, 420), (206, 300)], [27, 22, 14]), .7, .1), (taper([(212, 560), (216, 430), (216, 320)], [15, 12, 7]), .8, .1)]
    for i, (a, d, l, wide, tone) in enumerate([(2.6, .8, 250, 78, .6), (.6, -.9, 250, 78, .64), (1.95, .55, 290, 86, .7), (1.15, -.6, 296, 88, .74), (3.0, 1.0, 225, 84, .82), (.15, -1.05, 228, 84, .84), (1.6, -.25, 300, 84, .88), (2.4, 1.3, 220, 80, .92), (.75, -1.45, 215, 80, .95)]):
        blade, rib, veins = torn(arc(206, 330 + (i % 3) * 10, l, a, d, 30), wide, i + 3); layers += [(blade, tone, .14), (veins.intersection(blade), tone * .86, 0), (rib, min(1, tone * 1.1), 0)]
    return stack(*fitted(layers, 420), fall=(2, 4, 4, .5))


def bamboo():
    random.seed(9); layers = []
    for x, lean, r, tone in ((70, -.03, 9, .58), (188, .05, 9, .62), (108, .035, 12, .78), (154, -.02, 13, .88)):
        y, k = 760, 0
        while y > 40: long = 88 + 6 * k; x1 = x + lean * long; layers.append((taper([(x, y - 2), (x + lean * 12, y - 12), (x1 - lean * 12, y - long + 12), (x1, y - long + 2)], [r * 1.12, r * .92, r * .9, r * 1.06]), tone, .1)); y -= long; x = x1; r *= .97; k += 1
    for i in range(30):
        x, y, side = random.choice([70, 108, 154, 188]), random.uniform(50, 560), random.choice([-1, 1]); tone = .62 + .34 * i / 30; a = PI / 2 - side * random.uniform(.75, 1.25); twig = arc(x, y, random.uniform(40, 84), a, -side * .5, 10); layers.append((taper(twig, [1.6] * len(twig)), tone * .9, 0))
        for j, spread in enumerate((-.75, -.3, .15, .6)): layers.append((leaf(arc(*twig[-1 - (j % 2) * 3], random.uniform(48, 70), a - side * (.35 + spread * .9), -side * .25, 10), 13, .36), tone + .015 * j, .12))
    return stack(*fitted(layers, 330), fall=(1.5, 3, 3, .45))


def rice():
    random.seed(12); layers = []
    for i in range(58):
        u = random.random(); x = 60 + 280 * u; side = 1 if u > .5 else -1; tone = .56 + .4 * i / 58; out = abs(u - .5) * 2; a = PI / 2 - side * (random.uniform(-.12, .14) + .2 * out)
        if i % 3: layers.append((leaf(arc(x, 420, random.uniform(210, 370) * (1 - .3 * out), a, -side * random.uniform(.05, .7), 20), 14, .3), tone, .14)); continue
        stalk = arc(x, 420, random.uniform(300, 390) * (1 - .22 * out), a, -side * random.uniform(1.3, 2.1), 30); layers.append((taper(stalk, [2.6 - 1.5 * k / 30 for k in range(len(stalk))]), tone, 0)); ears = []
        for k in range(17, 31):
            (x0, y0), (x1, y1) = stalk[k - 1], stalk[k]; b = math.atan2(-(y1 - y0), x1 - x0)
            for s in (-1, 1): ears.append(leaf(arc(x1, y1, 19, b + s * .46, 0, 5), 8.6, .5))
        layers.append((unary_union(ears), min(1, tone + .1), .1))
    return stack(*fitted(layers, 380), fall=(1.5, 3, 3, .45))


def heart(x, y, long, angle):
    """A taro leaf: two round lobes at the stalk, one point."""
    half = [(-.16, .0), (-.24, .2), (-.12, .4), (.12, .47), (.4, .4), (.7, .22), (1, 0)]; line = spline([(p, q) for p, q in half], 10); ring = line + [(p, -q) for p, q in line[::-1]]; c, s = math.cos(angle), math.sin(angle); at = lambda p, q: (x + (p * c + q * s) * long, y + (-p * s + q * c) * long)
    veins = [LineString([at(0, 0), at(.94, 0)]).buffer(1.3)] + [LineString([at(t, 0), at(t + .24, k * .3 * (1 - t * .6))]).buffer(.8) for t in (.02, .22, .42) for k in (-1, 1)]; return Polygon([at(p, q) for p, q in ring]).buffer(0), unary_union(veins)


def fern():
    random.seed(6); layers = []
    for i, (a, d, l) in enumerate([(2.75, .7, 200), (.4, -.7, 200), (2.3, .8, 236), (.85, -.8, 236), (1.85, .7, 240), (1.3, -.7, 240)]): layers.append((frond(200, 262, l, a, d, 50, 5), .6 + .04 * i, .14))
    for i, (x, a, d, l, t) in enumerate([(176, 2.3, .7, 128, 3.5), (226, .85, -.7, 128, -.36), (188, 1.95, .5, 164, 2.6), (214, 1.2, -.5, 158, .5), (200, 1.6, .1, 96, 1.2)]):
        s = arc(x, 268, l, a, d, 12); layers.append((taper(s, [3] * len(s)), .72, 0)); blade, veins = heart(*s[-1], 84 - 4 * (i % 2), t); layers += [(blade, .78 + .045 * i, .22), (veins.intersection(blade), .66 + .04 * i, 0)]
    return stack(*fitted(layers, 380), fall=(1.5, 3, 3, .45))


def plants(): return {'kelapa': palm(), 'pisang': banana(), 'bambu': bamboo(), 'padi': rice(), 'pakis': fern()}
