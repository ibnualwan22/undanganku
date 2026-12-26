"""Cuts the fifteen pictures of Kelir into two atlases: puppets that can move their arms, the gunungan, the instruments
and clouds on one; the stage, animals, flowers and all shadows on the other. Then the three places. The stage, clouds,
flowers and animals are taken apart in panggung.py; the palms and other plants are drawn by kertas.py.

    python3 -m venv /tmp/kelir && /tmp/kelir/bin/pip install numpy pillow scipy scikit-image shapely
    /tmp/kelir/bin/python tools/kelir/cut.py <folder with 1.jpg … 15.jpg> <project folder>

Writes public/assets/kelir/*.webp and src/kelir-atlas.js. The pictures are listed, with their prompts, in docs/assets.md.
"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

sys.path[:0] = [str(Path(__file__).resolve().parent.parent), str(Path(__file__).resolve().parent)]
import kertas, panggung
from cutout import WIDTH, cut, growth, key, lay, part, save, shrink

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2]); BLUE = (1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15); rng = np.random.default_rng(12)
with ThreadPoolExecutor(4) as pool: sheets = dict(zip(BLUE, pool.map(lambda n: key(SRC / f'{n}.jpg', leafy=n == 14), BLUE)))


def area(n, points, soft=1.2):
    """A soft mask inside a polygon, on sheet n."""
    a = sheets[n][1]; m = Image.new('L', a.shape[::-1]); ImageDraw.Draw(m).polygon([tuple(p) for p in points], fill=255); return nd.gaussian_filter(np.asarray(m, np.float32) / 255, soft)


def put(n, m, colour, solid=True):
    """Paint `colour` (one colour or a picture) through a mask."""
    f, a = sheets[n]; m3 = m[..., None]; f[:] = f * (1 - m3) + np.asarray(colour, np.float32) * m3
    if solid: a[:] = np.maximum(a, m)


raw = {n: np.asarray(Image.open(SRC / f'{n}.jpg').convert('RGB')).astype(np.float32) for n in (2, 3, 4, 5)}
faces = {}; wool = lambda shape, s=1.2: nd.gaussian_filter(rng.normal(size=shape), s)[..., None]

# The garuda's blue face and the white of the eyes are paint, not holes: solid again, in the colours of the rest.
for n, garuda, eye in ((3, [(470, 350), (520, 335), (600, 345), (625, 380), (628, 440), (600, 470), (500, 480), (465, 440)], [(800, 535), (838, 548), (880, 585), (868, 592), (822, 572)]),
                       (4, [(472, 372), (520, 355), (570, 352), (612, 370), (630, 420), (600, 452), (510, 450), (474, 430)], [(212, 592), (222, 572), (262, 548), (300, 530), (284, 552), (246, 578)])):
    c = raw[n]; blue = c[..., 2] - np.maximum(c[..., 0], c[..., 1]); paint = np.clip((150 - blue) / 40, 0, 1); grey = c.mean(-1, keepdims=True); m = area(n, garuda, 2) * paint; faces[n] = m
    tone = np.clip(blue / 60, 0, 1)[..., None]; put(n, m, c * (1 - tone) + (grey * np.array([.6, .7, .62]) + 4) * tone); m = area(n, eye, 1) * paint; put(n, m, np.minimum(c, (c[..., :2].max(-1) * .96)[..., None]) * (1 - tone * .5) + np.array([232, 222, 200]) * tone * .5)

# Everything else is gold, bone and brown: blue that crept into the finest cuts goes.
for n in (1, 2, 3, 4, 5, 6): f = sheets[n][0]; warm = np.minimum(f[..., 2], f[..., 1] * .87 + 3); keep = faces.get(n); f[..., 2] = warm if keep is None else warm * (1 - keep) + f[..., 2] * keep

# Shinta: upper lip instead of a moustache, and a low diadem over combed hair instead of a king's crown.
f4, a4 = sheets[4]; lip = area(4, [(247, 627), (254, 621.5), (263, 618.5), (275, 617.6), (288, 619), (297, 620.5), (303, 618), (305.5, 612), (308, 618), (305, 625.5), (299, 628), (286, 627), (272, 626), (262, 629), (254, 635.5), (250, 634)], .6)
dark = np.clip((150 - f4.max(-1)) / 60, 0, 1) * lip; put(4, dark, np.array([146, 74, 62]) + wool(a4.shape) * 26, False)
top = [(150, 60), (150, 296), (244, 299), (262, 303), (267.5, 312), (272, 325), (277, 337), (283, 333), (291, 325), (300, 317.5), (310, 311), (320, 305.5), (330, 302), (340, 299), (352, 296.5), (358, 296), (363, 289), (369, 283.5), (374, 277), (380, 284), (386, 289), (391, 296), (400, 298), (412, 299.5), (425, 304), (437, 311), (448, 319), (458, 328), (465, 336), (472, 335), (478, 325), (485, 315), (493, 307), (503, 300), (503, 60)]
a4 *= 1 - area(4, top, .7); hair = np.zeros(a4.shape, np.float32); yy, xx = np.mgrid[:a4.shape[0], :a4.shape[1]].astype(np.float32)
dome = np.clip((1 - np.hypot((xx - 374) / 122, (yy - 398) / 128)) * 60, 0, 1) * (yy < 400); comb = np.sin(np.arctan2(yy - 430, xx - 372) * 46 + nd.gaussian_filter(rng.normal(size=a4.shape), 9) * 26); rim = np.clip((1 - np.hypot((xx - 374) / 122, (yy - 398) / 128)) * 122 / 2.2, 0, 1)
strands = np.array([40, 40, 38], np.float32) + np.clip(comb - .45, 0, 1)[..., None] * 58 * rim[..., None] + wool(a4.shape) * 9; holes = dome * (1 - a4); whole = np.clip(a4 + holes, 0, 1); f4[:] = np.where(whole[..., None] > .01, (f4 * a4[..., None] + strands * holes[..., None]) / np.maximum(whole, .01)[..., None], f4); a4[:] = np.maximum(a4, whole)

# The gunungan without the stick across its door: the door mirrors itself, steps and roof run on. The stick starts below the frame.
f5, a5 = sheets[5]; X, Y = 425, 1442; col = np.arange(X + 280, X + 325)
def run_on(y0, y1, shift): f5[y0:y1, X + 281:X + 323] = f5[y0:y1, X + 281 - shift:X + 323 - shift]; a5[y0:y1, X + 281:X + 323] = 1
def bridge(y0, y1):
    l, r = f5[y0:y1, X + 274:X + 280].mean(1), f5[y0:y1, X + 325:X + 331].mean(1); t = np.linspace(0, 1, 45)[None, :, None]; f5[y0:y1, X + 280:X + 325] = l[:, None] * (1 - t) + r[:, None] * t + wool((y1 - y0, 45)) * 14; a5[y0:y1, X + 280:X + 325] = 1
stick = (f5[1980:2476, X + 262:X + 342].copy(), a5[1980:2476, X + 262:X + 342].copy()); bridge(Y + 34, Y + 74); bridge(Y + 302, Y + 470)
for x in range(X + 282, X + 303): f5[Y + 74:Y + 302, x] = f5[Y + 74:Y + 302, 2 * (X + 248) - x]
for x in range(X + 303, X + 324): f5[Y + 74:Y + 302, x] = f5[Y + 74:Y + 302, 2 * X + 605 - x]
a5[Y + 74:Y + 302, X + 280:X + 325] = 1; run_on(Y + 470, Y + 514, 44); a5[2035:, X + 200:X + 420] *= np.clip((2040 - np.arange(2035, a5.shape[0])) / 4, 0, 1)[:, None]

PARTS = {
    'rama': (3, (145, 77, 768, 1895), 410, None, (.5, .985)), 'rama-atas-b': (3, (1153, 300, 175, 627), 93, None, None), 'rama-atas-d': (3, (1576, 302, 171, 623), 91, None, None), 'rama-bawah': (3, (1189, 1082, 286, 735), 153, None, None), 'rama-jempol': (3, (1583, 1080, 221, 673), 118, None, None),
    'shinta': (4, (176, 270, 824, 1701), 440, None, (.42, .985)), 'shinta-atas-d': (4, (972, 695, 119, 428), 64, None, None), 'shinta-atas-b': (4, (1209, 693, 121, 430), 65, None, None), 'shinta-angkat': (4, (1663, 587, 208, 534), 111, None, None),
    'kayon': (5, (118, 98, 1212, 1946), 640, None, (.5, 1)),
    'daun-emas': (6, (1412, 1415, 498, 532), 120, (.12, .95), (.1, .97)),
    'lampu': (7, (236, 330, 634, 648), 330, None, (.41, 0)), 'gong': (7, (1115, 169, 790, 810), 430, None, (.5, .985)), 'bonang': (7, (145, 1361, 679, 364), 380, None, (.5, .985)), 'lontar': (7, (1235, 1420, 669, 226), 290, None, (.5, .5)), 'melati': (7, (969, 1075, 111, 841), 84, None, (.5, .012)),
}
RIG = {}
def joint(name, sheet, box, hole):  # where a piece turns, as shares of its box
    x, y, w, h = box; f, a = part(sheets[sheet], box); return ((hole[0] - x + 6) / a.shape[1], (hole[1] - y + 6) / a.shape[0])


# Joints on the sheets: the shoulders on each body, then both ends of every arm.
HOLES = {'rama-atas-b': (1269, 343), 'rama-atas-d': (1635, 344), 'rama-bawah': (1261, 1122), 'rama-jempol': (1637, 1122), 'shinta-atas-d': (1048, 725), 'shinta-atas-b': (1252, 724), 'shinta-angkat': (1707, 1090)}
for name, hole in HOLES.items(): s, box, w, g, _ = PARTS[name]; PARTS[name] = (s, box, w, g, joint(name, s, box, hole))
made = cut(sheets, PARTS)

# Shinta's hanging hand comes from the whole puppet, where it lies free of the dress.
f2, a2 = sheets[2]; s2 = 1449 / 1125; box = [round(v * s2) for v in (146, 1036, 226, 472)]; m = np.zeros_like(a2); m[round(1040 * s2):round(1512 * s2), round(148 * s2):round(373 * s2)] = 1
round_top = np.hypot(np.mgrid[:a2.shape[0], :a2.shape[1]][1] - 340 * s2, np.mgrid[:a2.shape[0], :a2.shape[1]][0] - 1066 * s2) < 25 * s2; below = np.mgrid[:a2.shape[0], :a2.shape[1]][0] > 1066 * s2; a2 = a2 * np.maximum(round_top, below) * m
scale4, scale2 = 440 / 824, 440 / 824 * (1701 + 193) / (2378)  # both sheets show her at another size
x, y, w, h = box; f, a = shrink(f2[y:y + h, x:x + w], a2[y:y + h, x:x + w], w * scale2); made['shinta-bawah'] = (f, a, growth(a, None), ((340 * s2 - x) / w, (1066 * s2 - y) / h))

# Brass pins over the joints, and the chain of the lamp made longer from its own links.
yy, xx = np.mgrid[-1:1:26j, -1:1:26j]; r = np.hypot(xx, yy); shine = np.clip(1.05 - np.hypot(xx + .3, yy + .35) * .75, .2, 1.1); made['paku'] = (np.array([206, 164, 96], np.float32) * shine[..., None], np.clip((1 - r) * 9, 0, 1).astype(np.float32), np.zeros((26, 26), np.float32), (.5, .5))
f7, a7 = sheets[7]; k = 330 / 646; link = (slice(196, 300), slice(490, 532)); fl, al = np.tile(f7[link], (7, 1, 1)), np.tile(a7[link], (7, 1)); f, a = shrink(fl, al, 42 * k); made['rantai'] = (f, a, growth(a, None), (.5, 1))
f, a = shrink(stick[0], stick[1], 80 * 640 / 1224); made['gagang'] = (f, a, growth(a, None), (.5, 0))

moon = np.asarray(Image.open(SRC / '9.jpg').convert('RGB')).astype(np.float32); mx, my, mr = 725, 439, 194; f = moon[my - 200:my + 200, mx - 200:mx + 200]; yy, xx = np.mgrid[-200:200, -200:200]; f, a = shrink(f, np.clip(mr - 1 - np.hypot(xx, yy), 0, 1).astype(np.float32), 290); made['bulan'] = (f, a, growth(a, None), (.5, .5))
v, u = np.mgrid[-1:1:128j, -1:1:128j]; made['cahaya'] = (np.full((128, 128, 3), 255, np.float32), (np.clip(1 - u * u - v * v, 0, 1) ** 2.2).astype(np.float32), np.zeros((128, 128), np.float32), (.5, .5))  # light
v, u = np.mgrid[0:1:120j, -1:1:64j]; wide = np.sin(np.pi * np.clip(v, 0, 1) ** 1.7) ** .9 * .62 + .02; made['api'] = (np.full((120, 64, 3), 255, np.float32), (np.clip(1 - np.abs(u) / wide, 0, 1) ** .7 * np.clip((1 - v) * 9, 0, 1)).astype(np.float32), np.zeros((120, 64), np.float32), (.5, .93))  # a flame
v, u = np.mgrid[-1:1:160j, -1:1:160j]; r = np.hypot(u, v); made['gema'] = (np.full((160, 160, 3), 255, np.float32), (np.exp(-((r - .86) / .05) ** 2) + np.exp(-((r - .7) / .035) ** 2) * .5).clip(0, 1).astype(np.float32), np.zeros((160, 160), np.float32), (.5, .5))  # the sound of the gong
for name, (value, alpha) in kertas.plants().items():
    h, w = alpha.shape; pivot = (.5, .97); made[name] = (np.repeat(value[..., None] * 255, 3, -1), alpha, np.zeros((h, w), np.float32), pivot)
made['kelapa'] = (*made['kelapa'][:3], (.42, .975))
made |= panggung.clouds(sheets[12]) | panggung.sea(sheets[13]); atlas, grow, rects, HEIGHT = lay(made)
frame, PILLAR = panggung.stage(sheets[11]); beasts, WHERE = panggung.animals(sheets[15]); second = {**frame, **beasts, **panggung.flowers(sheets[14])}

# Shadows on the screen: the same pieces out of focus, small, with room around them for the blur.
soft = {}; from_here = {**made, **beasts}
for name in ('kayon', 'rama', 'shinta', 'rama-atas-b', 'rama-atas-d', 'rama-bawah', 'rama-jempol', 'shinta-atas-b', 'shinta-atas-d', 'shinta-bawah', 'shinta-angkat', 'gong', 'bonang', 'kijang', 'merak', 'kereta', 'garuda'):
    f, a, _, pivot = from_here[name]; w = round(a.shape[1] * .3); _, s = shrink(f, a, w); pad = 12; s = np.pad(s, pad); s = nd.gaussian_filter(s, 2.6); soft[name] = (s, ((pivot[0] * w + pad) / s.shape[1], (pivot[1] * (s.shape[0] - pad * 2) + pad) / s.shape[0]), s.shape[1] / w)
for name, (s, pivot, _) in soft.items(): second[f'{name}-bayang'] = (np.full((*s.shape, 3), 255, np.float32), s, np.zeros(s.shape, np.float32), pivot)
shade, _, SOFT, LOW = lay(second)

# How the puppets hang together: for each shoulder its place on the body, for each arm its width and length as shares of the body.
for who, n, shoulders in (('rama', 3, {'b': (243, 724), 'd': (753, 724)}), ('shinta', 4, {'d': (333, 727), 'b': (846, 727)})):
    x, y, w, h = PARTS[who][1]; bw, bh = made[who][1].shape[1], made[who][1].shape[0]; w2, h2 = w + 12, min(sheets[n][1].shape[0], y + h + 6) - max(0, y - 6); RIG[who] = {'size': [bw, bh], 'bahu': {k: [round((sx - x + 6) / w2, 4), round((sy - y + 6) / h2, 4)] for k, (sx, sy) in shoulders.items()}, 'lengan': {}}
    for name in made:
        if name.startswith(who + '-'): RIG[who]['lengan'][name.split('-', 1)[1]] = round(made[name][1].shape[1] / bw, 4)
    RIG[who]['siku'] = round((540 if who == 'rama' else 366) / w2, 4)

folder = OUT / 'public/assets/kelir'; folder.mkdir(parents=True, exist_ok=True)
save(atlas, folder / 'pagelaran.webp', quality=74, alpha_quality=84); save(shade, folder / 'panggung.webp', quality=74, alpha_quality=84)
Image.fromarray(grow.round().astype(np.uint8)).resize((WIDTH // 2, HEIGHT // 2), Image.BOX).save(folder / 'tumbuh.webp', quality=88, method=6)
f, a = shrink(*part(sheets[6], (1219, 436, 731, 993)), 620); save(np.dstack([f, a * 255]), folder / 'bingkai.webp', quality=78, alpha_quality=88)  # the oval frame for portraits, ordinary HTML
sheets[6][1][740:1160, 410:1180] = 0  # the crest that lies inside the corner
f, a = shrink(*part(sheets[6], (100, 671, 1221, 1278)), 420); save(np.dstack([f, a * 255]), folder / 'sudut.webp', quality=78, alpha_quality=88)

# Paper with a cloud edge for the longer texts, in nine parts: puffs of two sizes in turn, rings that follow them.
from shapely.geometry import Point, box
from shapely.ops import unary_union
L, near, step, r = 640, 76, 81.333, 50; spots = [near + i * step for i in range(7)]; puffs = [Point(*c).buffer(r, 48) for v in spots for c in ((v, near), (v, L - near), (near, v), (L - near, v))]
body = unary_union(puffs + [box(near, near, L - near, L - near)]).buffer(6).buffer(-6)
value, alpha = kertas.stack([(body, .7, 0)] + [(body.buffer(-d - 5).buffer(5), t, 0) for d, t in ((13, .8), (28, .94))], L, L, fall=(0, 1, 5, .5), outer=.42)
thread = np.maximum.reduce([kertas.mask(g.boundary.buffer(w), L, L) for g, w in ((body.buffer(-1.6), 1.5), (body.buffer(-18).buffer(5), 1.2), (body.buffer(-33).buffer(5), 1.2))])[..., None]
for name, edge, face in (('malam', (.40, .30, .225), (.235, .17, .128)), ('pagi', (.80, .62, .47), (.992, .949, .87))): t = np.clip((value - .7) / .24, 0, 1)[..., None]; tone = (np.array(edge) * (1 - t) + np.array(face) * t) * np.minimum(1, value / (.7 + .24 * t[..., 0]))[..., None]; line = thread * (.42 if name == 'malam' else .8); tone = tone * (1 - line) + np.array([.80, .63, .36]) * line; save(np.dstack([tone * 255, alpha * 255]), folder / f'kertas-{name}.webp', quality=82, alpha_quality=88)

# The screen: cotton with a lamp behind it.
W, H = 1080, 1920; yy, xx = np.mgrid[:H, :W].astype(np.float32); r = np.hypot((xx / W - .5) * .82, (yy / H - .3) * 1.12); glow = np.exp(-(r / .34) ** 2); far = np.clip(r / .95, 0, 1) ** 1.35
cloth = np.array([252, 239, 209], np.float32) * (1 - far[..., None]) + np.array([205, 170, 126], np.float32) * far[..., None] + glow[..., None] * np.array([6, 12, 18])
weave = nd.gaussian_filter(rng.normal(size=(H, W)), (.5, 5)) * 5 + nd.gaussian_filter(rng.normal(size=(H, W)), (5, .5)) * 5; folds = nd.gaussian_filter(rng.normal(size=(H, W)), (220, 34)); cloth *= (1 + weave * .012 + folds / np.abs(folds).max() * .022)[..., None]
save(cloth, folder / 'kelir.webp', quality=74)
# The places. The moon comes out of the mountain picture, so it can rise behind the puppets.
sky = moon.copy(); small = np.asarray(Image.fromarray(moon.astype(np.uint8)).resize((181, 322), Image.BOX)).astype(np.float32); yy, xx = np.mgrid[:322, :181]; hole = np.hypot(xx - mx / 8, yy - my / 8) < 41; fill = small.copy(); fill[hole] = np.median(small[70:80, 60:120].reshape(-1, 3), 0)
for _ in range(2600): b = nd.uniform_filter(fill, (3, 3, 0)); fill[hole] = b[hole]
big = np.stack([np.asarray(Image.fromarray(fill[..., i]).resize((1449, 2576), Image.BICUBIC)) for i in range(3)], -1); yy, xx = np.mgrid[:2576, :1449]; m = nd.gaussian_filter((np.hypot(xx - mx, yy - my) < 316).astype(np.float32), 9)[..., None]; dust = moon[60:120, 100:400] - nd.gaussian_filter(moon[60:120, 100:400], (6, 6, 0)); dust = np.tile(np.concatenate([dust, dust[::-1]]), (22, 6, 1))[:2576, :1449]
sky = moon * (1 - m) + (big + dust) * m
TOPS = []
for name, image in (('pendopo', Image.open(SRC / '8.jpg').convert('RGB')), ('gunung', Image.fromarray(np.clip(sky, 0, 255).astype(np.uint8))), ('sawah', Image.open(SRC / '10.jpg').convert('RGB'))):
    image = image.crop((8, 8, 1441, 2556)).resize((1080, 1920), Image.LANCZOS); image.save(folder / f'{name}.webp', quality=74, method=6); c = np.asarray(image).astype(np.float32); TOPS.append([[round(float(v) / 255, 3) for v in np.median(c[s].reshape(-1, 3), 0)] for s in (slice(0, 30), slice(-30, None))])
rows = lambda parts: ',\n'.join(f"  '{n}': {json.dumps([round(v, 3) for v in r])}" for n, r in parts.items())
(OUT / 'src/kelir-atlas.js').write_text(f"// Written by tools/kelir/cut.py. Each part: x, y, width, height, pivot x, pivot y.\nexport const PIECES = {{ size: [{WIDTH}, {HEIGHT}], parts: {{\n{rows(rects)},\n}} }};\n// The second sheet: stage, animals, flowers, and every shadow.\nexport const STAGE = {{ size: [{WIDTH}, {LOW}], parts: {{\n{rows(SOFT)},\n}} }};\n// Shoulders as shares of the body; width of each arm piece and the distance to the elbow as shares of its width.\nexport const RIG = {json.dumps(RIG)};\n// The pillar of the stage as shares of one half's width: centre and width of the shaft above and below, height of a tile.\nexport const PILLAR = {json.dumps(PILLAR)};\n// Wings and wheels: where they turn on the body and how wide they are, as shares of it.\nexport const LIMBS = {json.dumps(WHERE)};\n")
print('atlas', HEIGHT, LOW, {p.name: p.stat().st_size // 1024 for p in folder.iterdir()}, TOPS)
