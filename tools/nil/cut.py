"""Cuts the ten painted sheets of Sungai Nil into one atlas, birds that can beat their wings, papers and three places.

    python3 -m venv /tmp/nil && /tmp/nil/bin/pip install numpy pillow scipy scikit-image
    /tmp/nil/bin/python tools/nil/cut.py <folder with 1.jpg … 10.jpg> <project folder>

Writes public/assets/nil/*.webp and src/nil-atlas.js. The sheets are listed, with their prompts, in docs/assets.md.
"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from cutout import WIDTH, cut, growth, key, lay, save, shrink

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
with ThreadPoolExecutor(4) as pool: sheets = dict(zip((1, 2, 3, 4, 5, 9, 10), pool.map(lambda n: key(SRC / f'{n}.jpg', leafy=n in (2, 3)), (1, 2, 3, 4, 5, 9, 10))))


def tidy(sheet, reach=9):
    """Specks floating far from any plant are dust on the paper, not leaves."""
    f, a = sheet; lab, n = nd.label(a > .02, np.ones((3, 3))); size = np.bincount(lab.ravel()); size[0] = 0
    return f, a * ((size[lab] > 2500) | nd.binary_dilation(size[lab] > 2500, iterations=reach))


for n in (2, 3): sheets[n] = tidy(sheets[n])
PARTS = {
    'teratai': (1, (100, 387, 573, 548), 330, (.5, .48), (.5, .5)), 'teratai-putih': (1, (737, 382, 592, 554), 330, (.5, .47), (.5, .5)), 'teratai-mekar': (1, (1405, 427, 533, 440), 300, 'bottom', (.5, .9)),
    'kuncup': (1, (242, 1119, 282, 570), 150, 'bottom', (.78, .985)), 'daun': (1, (728, 1257, 546, 302), 330, (.53, .5), (.5, .55)), 'daun-tiga': (1, (1358, 1230, 596, 380), 400, (.5, .5), (.5, .55)),
    'papirus': (2, (76, 439, 408, 1254), 300, 'bottom', None), 'papirus-miring': (2, (396, 767, 374, 921), 270, 'bottom', None), 'rumpun': (2, (711, 363, 621, 1328), 470, 'bottom', (.42, .985)), 'buluh': (2, (1172, 1082, 472, 605), 400, 'bottom', (.48, .985)), 'lembing': (2, (1531, 427, 443, 1265), 330, 'bottom', (.53, .985)),
    'kurma': (3, (101, 310, 585, 718), 470, 'bottom', None), 'kurma-miring': (3, (783, 387, 517, 631), 420, 'bottom', None), 'kurma-muda': (3, (1355, 393, 592, 621), 460, 'bottom', (.47, .985)), 'pelepah': (3, (128, 1173, 550, 558), 420, 'bottom', None), 'oleander': (3, (710, 1171, 616, 572), 480, 'bottom', (.5, .985)), 'akasia': (3, (1377, 1156, 557, 569), 460, (.01, .985), (.01, .985)),
    'perahu': (5, (518, 74, 1015, 682), 500, None, (.5, .93)), 'perahu-lipat': (5, (516, 817, 1017, 624), 460, None, (.5, .93)), 'haluan': (5, (479, 1502, 1090, 479), 860, None, (.5, 1)),
    'fanus-kuning': (9, (178, 232, 421, 864), 210, None, (.5, .012)), 'fanus-merah': (9, (837, 232, 376, 864), 188, None, (.5, .012)), 'fanus-hijau': (9, (1436, 231, 446, 865), 222, None, (.5, .012)),
    'pelita': (9, (337, 1328, 623, 360), 260, None, (.46, .985)), 'surat': (9, (1118, 1301, 600, 409), 200, None, (.5, .5)), 'hudhud': (10, (1385, 1126, 568, 616), 260, None, (.545, .955)),
}
made = cut(sheets, PARTS)

# Two birds that can really beat their wings. The body comes from the picture with raised wings; the raised
# wings from the same one, the lowered wings from the other. Each wing turns about its own shoulder.
def mask(shape, points, soft=1.2):
    m = Image.new('L', shape[::-1]); ImageDraw.Draw(m).polygon([tuple(p) for p in points], fill=255); return nd.gaussian_filter(np.asarray(m, np.float32) / 255, soft)


BIRDS = {
    'kuntul': {'size': 300, 'body': ((133, 308, 844, 636), (560, 770)), 'back': ([(380, 792), (400, 768), (450, 748), (520, 716), (590, 694), (640, 694), (668, 712), (640, 770), (500, 800)], (247, 243, 232)),
        'wings': {'atas': ([(405, 772), (460, 757), (520, 752), (575, 752), (614, 740), (610, 702), (568, 632), (536, 580), (524, 528), (506, 488), (462, 436), (340, 280), (200, 290), (200, 520), (390, 772)], (592, 728), (592, 732)),
            'atas-jauh': ([(531, 577), (600, 694), (640, 692), (664, 703), (680, 640), (760, 560), (760, 350), (600, 350), (540, 540)], (648, 700), (646, 712)),
            'bawah': ([(1322, 586), (1400, 566), (1470, 548), (1530, 536), (1560, 552), (1553, 590), (1596, 640), (1614, 690), (1632, 760), (1645, 850), (1670, 1000), (1380, 1000), (1310, 640)], (1548, 566), (598, 742)),
            'bawah-jauh': ([(1590, 636), (1640, 626), (1668, 630), (1700, 650), (1850, 880), (1850, 930), (1660, 930), (1642, 850), (1622, 720), (1606, 660)], (1636, 634), (640, 762))}},
    'terbang': {'size': 260, 'body': ((102, 1151, 596, 553), (420, 1540)), 'back': ([(268, 1580), (292, 1552), (330, 1520), (380, 1488), (424, 1466), (470, 1462), (470, 1510), (360, 1560)], (196, 150, 112)),
        'wings': {'atas': ([(288, 1556), (325, 1528), (352, 1502), (402, 1498), (450, 1481), (430, 1460), (402, 1402), (378, 1346), (338, 1256), (268, 1135), (110, 1140), (110, 1420), (260, 1560)], (420, 1484), (420, 1486)),
            'atas-jauh': ([(397, 1398), (426, 1457), (480, 1461), (489, 1441), (474, 1433), (452, 1420), (438, 1397), (506, 1404), (570, 1310), (570, 1150), (400, 1150), (346, 1318)], (462, 1454), (460, 1470)),
            'bawah': ([(903, 1402), (922, 1352), (985, 1344), (1060, 1343), (1116, 1333), (1121, 1362), (1142, 1396), (1158, 1432), (1166, 1482), (1190, 1560), (1240, 1690), (1000, 1740), (890, 1420)], (1094, 1352), (412, 1490)),
            'bawah-jauh': ([(1140, 1392), (1186, 1361), (1216, 1382), (1360, 1550), (1360, 1620), (1212, 1620), (1198, 1578), (1168, 1484), (1160, 1430)], (1172, 1380), (462, 1500))}},
}
RIG = {}
f10, a10 = sheets[10]
for bird, spec in BIRDS.items():
    (x, y, w, h), root = spec['body']; size = spec['size']; scale = size / w; whole = np.zeros_like(a10); whole[y:y + h, x:x + w] = a10[y:y + h, x:x + w]
    gone = np.clip(sum(mask(a10.shape, spec['wings'][k][0], .8) for k in ('atas', 'atas-jauh')), 0, 1); points, colour = spec['back']; back = mask(a10.shape, points, 1); rim = np.clip(back - nd.gaussian_filter(mask(a10.shape, points, .5), 2.4) + .12, 0, 1) * (back > .3)
    paint = np.array(colour, np.float32) * (1 + nd.gaussian_filter(np.random.default_rng(4).normal(size=a10.shape), 5)[..., None] * .35); paint = paint * (1 - rim[..., None] * .5)
    kept = whole * (1 - gone); body = f10 * kept[..., None] + paint * (back * (1 - kept))[..., None]; alpha = kept + back * (1 - kept); body = body / np.maximum(alpha, .01)[..., None]
    lab, _ = nd.label(alpha > .2, np.ones((3, 3))); alpha = alpha * nd.binary_dilation(lab == np.bincount(lab[lab > 0]).argmax(), iterations=3)
    ys, xs = np.nonzero(alpha > .05); x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5; bw = x1 - x0
    f, a = shrink(body[y0:y1, x0:x1], alpha[y0:y1, x0:x1], bw * scale); made[bird] = (f, a, growth(a, None), ((root[0] - x0) / bw, (root[1] - y0) / (y1 - y0))); RIG[bird] = {}
    for name, (points, at, on) in spec['wings'].items():
        wing = a10 * mask(a10.shape, points); ys, xs = np.nonzero(wing > .05); wx0, wx1, wy0, wy1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5
        f, a = shrink(f10[wy0:wy1, wx0:wx1], wing[wy0:wy1, wx0:wx1], (wx1 - wx0) * scale); made[f'{bird}-{name}'] = (f, a, growth(a, None), ((at[0] - wx0) / (wx1 - wx0), (at[1] - wy0) / (wy1 - wy0)))
        RIG[bird][name] = [round(v / bw, 4) for v in (on[0] - root[0], on[1] - root[1], wx1 - wx0)]  # shoulder on the body and width of the wing, as shares of the body

v, u = np.mgrid[-1:1:128j, -1:1:128j]
made['cahaya'] = (np.full((128, 128, 3), 255, np.float32), (np.clip(1 - u * u - v * v, 0, 1) ** 2.2).astype(np.float32), np.zeros((128, 128), np.float32), (.5, .5))  # light
v, u = np.mgrid[0:1:120j, -1:1:64j]; wide = np.sin(np.pi * np.clip(v, 0, 1) ** 1.7) ** .9 * .62 + .02
made['api'] = (np.full((120, 64, 3), 255, np.float32), (np.clip(1 - np.abs(u) / wide, 0, 1) ** .7 * np.clip((1 - v) * 9, 0, 1)).astype(np.float32), np.zeros((120, 64), np.float32), (.5, .93))  # a flame
v, u = np.mgrid[-1:1:72j, -1:1:240j]; r = np.hypot(u, v); ring = lambda at, wide: np.exp(-((r - at) / wide) ** 2)
made['riak'] = (np.full((72, 240, 3), 255, np.float32), np.clip(ring(.62, .05) * .8 + ring(.86, .04) * .5, 0, 1).astype(np.float32), np.zeros((72, 240), np.float32), (.5, .5))  # rings on the water
atlas, grow, rects, HEIGHT = lay(made)

# Poles, crossbar, rope and a roll of papyrus, painted here: cylinders with streaks along the grain and an ink outline.
rng = np.random.default_rng(12); INK = np.array([52, 34, 22], np.float32)
def noise(shape, sigma): n = nd.gaussian_filter(rng.normal(size=shape), sigma); return n / (np.abs(n).max() + 1e-6)


def rod(long, thick, dark, light, wobble=2.):
    pad = 8; across = np.arange(thick + pad * 2) - pad; edge = nd.gaussian_filter1d(rng.normal(size=long), 60) * 60 * wobble / 8
    t = (across[:, None] - edge[None]) / thick; inside = np.clip(np.minimum(t, 1 - t) * thick + .5, 0, 1); shade = np.clip(np.sin(np.pi * np.clip(t * .86 + .2, 0, 1)), 0, 1) ** .8
    grain = noise(t.shape, (1.1, 70)) * .3 + noise(t.shape, (3, 160)) * .35; c = np.array(dark, np.float32) + (np.array(light, np.float32) - np.array(dark, np.float32)) * np.clip(shade + grain, 0, 1.1)[..., None]
    ink = np.clip(1.7 - np.minimum(t, 1 - t) * thick, 0, 1) * .85 + np.clip(noise(t.shape, (.7, 34)) - .42, 0, 1) * 1.5; ends = np.clip(np.minimum(np.arange(long), long - 1 - np.arange(long)) / 2, 0, 1)
    return c * (1 - np.clip(ink, 0, .9)[..., None]) + INK * np.clip(ink, 0, .9)[..., None], inside * ends[None]


beam, beam_a = rod(1100, 34, (104, 66, 38), (196, 146, 96)); post, post_a = rod(1100, 40, (98, 62, 36), (190, 140, 92), 3.)  # lies on its side; nil.js stands it up
sheet_f, sheet_a = sheets[4]; X, Y, SW, SH = 143, 304, 1173, 1990
# The roll: strips of the same sheet around a cylinder, with its layers showing at both ends.
strip = np.asarray(Image.fromarray(sheet_f[Y + 900:Y + 1060, X + 60:X + SW - 60].astype(np.uint8)).resize((1100, 110), Image.LANCZOS)).astype(np.float32); v = np.linspace(0, 1, 110)[:, None]
lit = np.clip(np.sin(np.pi * np.clip(v * .9 + .14, 0, 1)), 0, 1) ** .75; roll = strip * (.42 + .62 * lit[..., None]) * (1 - np.exp(-((v - .74) / .012) ** 2)[..., None] * .35); roll_a = np.clip(np.minimum(v, 1 - v) * 110 + .3, 0, 1) * np.ones((1, 1100))
side = np.minimum(np.arange(1100), 1099 - np.arange(1100)); roll_a = roll_a * np.clip(side[None] - (1 + nd.gaussian_filter1d(rng.normal(size=110), 5) * 9)[:, None] + .5, 0, 1); roll *= (1 - np.clip(1.6 - np.minimum(v, 1 - v) * 110, 0, 1) * .6)[..., None]
# A lashing: rope wound crosswise over the corner.
lash = np.zeros((130, 130, 3), np.float32); lash_a = np.zeros((130, 130), np.float32); yy, xx = np.mgrid[:130, :130].astype(np.float32)
for tilt in (-1, 1):
    for k in range(-2, 3):
        d = np.abs((yy - 65) - tilt * (xx - 65) * .82 - k * 11.5) / 1.29; along = (xx - 65) * tilt + (yy - 65); inside = np.clip(5 - d, 0, 1) * np.clip(50 - np.hypot(xx - 65, yy - 65) + 6, 0, 1); shade = .72 + .28 * np.cos(d / 5 * 1.5); twist = .86 + .14 * np.sign(np.sin(along * .55 + d * .7 * tilt))
        c = np.array([214, 184, 132], np.float32) * (shade * twist)[..., None]; line = np.clip(1.4 - np.abs(d - 4.2), 0, 1) * .7; c = c * (1 - line[..., None]) + INK * line[..., None]; lash = lash * (1 - inside[..., None]) + c * inside[..., None]; lash_a = lash_a * (1 - inside) + inside
FRAME = [('palang', beam, beam_a, (.5, .5)), ('gulung', roll, roll_a, (.5, .5)), ('tiang', post, post_a, (0, .5)), ('tali', lash, lash_a, (.5, .5))]
wood = np.zeros((384, 1110, 4), np.float32); GATE, spots = {}, {'palang': (4, 4), 'gulung': (4, 64), 'tiang': (4, 184), 'tali': (4, 248)}
for name, f, a, pivot in FRAME: x, y = spots[name]; h, w = a.shape; wood[y:y + h, x:x + w, :3] = f; wood[y:y + h, x:x + w, 3] = a * 255; GATE[name] = [x, y, w, h, *pivot]

folder = OUT / 'public/assets/nil'; folder.mkdir(parents=True, exist_ok=True)
save(atlas, folder / 'tepian.webp', quality=74, alpha_quality=85); save(wood, folder / 'tiang.webp', quality=78, alpha_quality=88)
Image.fromarray(grow.round().astype(np.uint8)).resize((WIDTH // 2, HEIGHT // 2), Image.BOX).save(folder / 'tumbuh.webp', quality=88, method=6)
save(np.dstack([roll, roll_a * 255])[:, :], folder / 'gulung.webp', quality=74, alpha_quality=85)
rail = np.dstack([beam, beam_a * 255]); save(rail, folder / 'kayu.webp', quality=74, alpha_quality=85)

# The sheet every text is written on: calmer in the middle than at its edges, so letters stay easy to read.
f, a = shrink(sheet_f[Y:Y + SH, X:X + SW], sheet_a[Y:Y + SH, X:X + SW], 720); h, w = a.shape; yy, xx = np.mgrid[:h, :w]; near = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)); calm = np.clip((near - 18) / 90, 0, 1)[..., None]
broad = nd.gaussian_filter(f, (26, 26, 0)); mean = np.array([242, 222, 174], np.float32); quiet = mean + (broad - broad.mean((0, 1))) * .28 + (f - broad) * .5; save(np.dstack([f * (1 - calm) + quiet * calm, a * 255]), folder / 'papirus.webp', quality=72, alpha_quality=85)
# Sailcloth: linen panels sewn together, hemmed, a little slack between the corners.
W, H = 720, 960; yy, xx = np.mgrid[:H, :W].astype(np.float32); slack = 9 * np.sin(np.pi * yy / H), 7 * np.sin(np.pi * xx / W); edge = np.minimum(np.minimum(xx - slack[0], W - 1 - xx - slack[0]), np.minimum(yy - 2, H - 1 - yy - slack[1]))
cloth = np.array([247, 239, 219], np.float32) * (1 + noise((H, W), (90, 60)) * .035 + noise((H, W), (.6, 9)) * .03 + noise((H, W), (9, .6)) * .03)[..., None]
for x in (.25, .5, .75): d = np.abs(xx - W * x - noise((H, 1), (120, 0)) * 3); cloth *= (1 - np.clip(1.1 - d, 0, 1) * .16 - np.exp(-((xx - W * x - 5) / 6) ** 2) * .035)[..., None]
hem = np.clip(1.2 - np.abs(edge - 17), 0, 1) * (np.sin((xx + yy) * .7) > -.2); cloth *= (1 - hem * .4 - np.clip(1.6 - edge, 0, 1) * .55 - np.clip(1 - edge / 17, 0, 1) * .06)[..., None]; cloth = cloth * (1 - hem[..., None] * .2) + np.array([150, 104, 60]) * hem[..., None] * .2
save(np.dstack([cloth, np.clip(edge + .5, 0, 1) * 255]), folder / 'layar.webp', quality=70, alpha_quality=85)

night = np.asarray(Image.open(SRC / '8.jpg').convert('RGB')).astype(np.float32) / 255; x0, y0, x1, y1 = 780, 1240, 880, 1330; patch = night[y0:y1, x0:x1]
scribble = mask(patch.shape[:2], [(806 - x0, 1286 - y0), (843 - x0, 1268 - y0), (843 - x0, 1284 - y0), (806 - x0, 1299 - y0)], 1.2)[..., None]
wall = np.median(patch[1258 - y0:1270 - y0, 806 - x0:842 - x0].reshape(-1, 3), 0); night[y0:y1, x0:x1] = patch * (1 - scribble) + (wall + nd.gaussian_filter(rng.normal(size=patch.shape[:2]), 1.4)[..., None] * .03) * scribble  # strokes that looked like writing
for name, image in (('pagi', Image.open(SRC / '6.jpg').convert('RGB')), ('senja', Image.open(SRC / '7.jpg').convert('RGB')), ('malam', Image.fromarray((np.clip(night, 0, 1) * 255).round().astype(np.uint8)))):
    image.crop((30, 30, image.width - 30, image.height - 36)).resize((1200, 2168), Image.LANCZOS).save(folder / f'{name}.webp', quality=72, method=6)
rows = lambda parts: ',\n'.join(f"  '{n}': {json.dumps([round(v, 3) for v in r])}" for n, r in parts.items())
(OUT / 'src/nil-atlas.js').write_text(f"// Written by tools/nil/cut.py. Each part: x, y, width, height, pivot x, pivot y.\nexport const BANKS = {{ size: [{WIDTH}, {HEIGHT}], parts: {{\n{rows(rects)},\n}} }};\nexport const FRAME = {{ size: [{wood.shape[1]}, {wood.shape[0]}], parts: {{\n{rows(GATE)},\n}} }};\n// Each wing: where its shoulder sits, measured from the middle of the body, and how wide it is, as shares of the body.\nexport const RIG = {json.dumps(RIG)};\n")
print('atlas', WIDTH, HEIGHT, {p.name: p.stat().st_size // 1024 for p in folder.iterdir()})
