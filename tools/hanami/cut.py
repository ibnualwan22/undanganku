"""Cuts the ten painted sheets of Hanami into one atlas, the tea house with its paper doors, and three places.

    python3 -m venv /tmp/hanami && /tmp/hanami/bin/pip install numpy pillow scipy scikit-image
    /tmp/hanami/bin/python tools/hanami/cut.py <folder with 1.jpg … 10.jpg> <project folder>

Writes public/assets/hanami/{sakura,tumbuh,rumah,pagi,sore,malam}.webp and src/hanami-atlas.js.
The sheets are listed, with their prompts, in docs/assets.md.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from cutout import WIDTH, cut, key, lay, save, shrink

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
sheets = {n: key(SRC / f'{n}.jpg', leafy=n == 4) for n in (1, 2, 3, 4, 5, 9, 10)}


def fan(h, w):  # opens leaf by leaf, from left to right
    y, x = np.mgrid[:h, :w]
    return np.clip(np.arctan2(h * .92 - y, w * .5 - x) / np.pi, 0, 1) * .94


PARTS = {
    'gugus-a': (1, (77, 380, 601, 602), 300, (.5, .45), (.5, .5)), 'gugus-b': (1, (720, 380, 620, 608), 300, (.5, .45), (.5, .5)),
    'sakura': (1, (1383, 388, 587, 571), 300, (.5, .5), (.5, .5)), 'sakura-sisi': (1, (805, 1174, 504, 509), 240, 'bottom', (.5, .5)), 'tunas': (1, (1440, 1152, 496, 544), 230, 'bottom', (.1, .97)),
    'kecil-a': (2, (145, 341, 409, 391), 170, (.5, .5), (.5, .5)), 'kecil-b': (2, (656, 357, 373, 369), 160, (.45, .5), (.5, .5)), 'kecil-c': (2, (1129, 352, 333, 378), 150, 'bottom', (.5, .5)), 'kecil-d': (2, (1566, 364, 339, 363), 150, 'bottom', (.5, .5)),
    'kuncup-a': (2, (497, 894, 219, 380), 80, 'bottom', (.92, .98)), 'kuncup-b': (2, (923, 873, 203, 407), 76, 'bottom', (.38, .98)), 'kuncup-c': (2, (1339, 889, 220, 393), 82, 'bottom', (.05, .98)),
    'kelopak-a': (2, (173, 1412, 245, 298), 96, None, (.5, .5)), 'kelopak-b': (2, (524, 1441, 258, 257), 100, None, (.5, .5)), 'kelopak-c': (2, (885, 1446, 261, 254), 100, None, (.5, .5)), 'kelopak-d': (2, (1229, 1472, 300, 221), 110, None, (.5, .5)), 'kelopak-e': (2, (1603, 1450, 270, 250), 104, None, (.5, .5)),
    'dahan': (3, (154, 131, 1389, 635), 900, (.02, .76), (.02, .76)), 'juntai': (3, (200, 750, 510, 1197), 340, (.29, .012), (.29, .012)), 'cabang': (3, (810, 834, 1094, 1084), 640, 'bottom', None), 'ranting': (3, (1392, 525, 505, 723), 320, 'bottom', None),
    'azalea': (4, (118, 470, 562, 466), 440, 'bottom', (.5, .97)), 'pinus': (4, (732, 425, 636, 524), 500, 'bottom', (.44, .985)), 'bambu': (4, (1407, 375, 514, 585), 420, 'bottom', None), 'batu': (4, (101, 1274, 582, 379), 460, 'bottom', (.5, .94)), 'pakis': (4, (702, 1116, 662, 557), 500, (.5, .84), (.5, .86)), 'iris': (4, (1414, 1135, 504, 537), 400, 'bottom', (.5, .97)),
    'lentera-merah': (9, (140, 191, 533, 857), 260, None, (.5, .012)), 'lentera-krem': (9, (829, 189, 390, 816), 200, None, (.5, .012)), 'lentera-batu': (9, (1416, 211, 432, 835), 240, 'bottom', (.5, .985)),
    'payung': (9, (230, 1169, 694, 694), 440, (.5, .5), (.5, .5)), 'kipas': (9, (1042, 1256, 836, 522), 480, fan, (.5, .92)),
    'bangau-a': (10, (102, 295, 598, 513), 230, None, (.52, .47)), 'bangau-b': (10, (735, 295, 563, 527), 220, None, (.5, .455)), 'bangau-c': (10, (1350, 297, 598, 510), 230, None, (.49, .467)),
    'koi-a': (10, (195, 963, 421, 875), 190, None, (.5, .35)), 'koi-b': (10, (817, 962, 412, 877), 186, None, (.5, .35)), 'koi-c': (10, (1438, 963, 418, 875), 188, None, (.5, .35)),
}
made = cut(sheets, PARTS)
y, x = np.mgrid[-1:1:128j, -1:1:128j]
made['cahaya'] = (np.full((128, 128, 3), 255, np.float32), (np.clip(1 - x * x - y * y, 0, 1) ** 2.2).astype(np.float32), np.zeros((128, 128), np.float32), (.5, .5))  # light, for lanterns
atlas, grow, rects, HEIGHT = lay(made)

# The tea house, and one paper door made from its own wood, plaster and planks.
frame, hole = sheets[5]; paint = np.asarray(Image.open(SRC / '5.jpg').convert('RGB')).astype(np.float32)
x, y, w, h = 37, 746, 1375, 1084; SIZE = 1240; scale = SIZE / w
house_f, house_a = shrink(frame[y:y + h, x:x + w], hole[y:y + h, x:x + w], SIZE)
lab, _ = nd.label(hole[y:y + h, x:x + w] < .05); inside = lab == lab[int(h * .72), w // 2]
ys, xs = np.nonzero(inside); l, r, t, b = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
PW, PH = round((r - l + 12) / 2 * scale) * 2, round((b - t + 12) * scale) * 2  # drawn at twice its size
swatch = lambda box, size: np.asarray(Image.fromarray(paint[box[1]:box[3], box[0]:box[2]].astype(np.uint8)).resize(size, Image.LANCZOS)).astype(np.float32)
paper = swatch((1006, 1272, 1174, 1512), (PW, PH)); leaf = nd.gaussian_filter(paper, (9, 9, 0)) * .55 + paper * .45; leaf = np.clip(leaf * .8 + np.array([252, 243, 224]) * .24, 0, 255)
post = swatch((470, 1300, 502, 1700), (30, PH)); beam = swatch((560, 1206, 900, 1232), (PW, 28)); planks = swatch((272, 1566, 452, 1718), (PW, round(PH * .24)))
ink = np.array([58, 42, 32], np.float32); rng = np.random.default_rng(3); wobble = nd.gaussian_filter1d(rng.normal(size=4096), 40) * 9


def line(a, at, vertical, wide=2.2, strength=.85):
    n = a.shape[0] if vertical else a.shape[1]
    for i in range(n):
        c = at + wobble[(i + int(at) * 7) % 4096]
        for k in range(int(c - wide) - 1, int(c + wide) + 2):
            s = np.clip(wide / 2 + .5 - abs(k - c), 0, 1) * strength
            if s <= 0 or not 0 <= k < (a.shape[1] if vertical else a.shape[0]): continue
            spot = (i, k) if vertical else (k, i); a[spot] = a[spot] * (1 - s) + ink * s


def bar(a, at, wide, vertical):
    if vertical: a[:, at:at + wide] = post[:, 6:6 + wide] if wide <= 24 else post[:, :wide]
    else: a[at:at + wide] = beam[2:2 + wide]
    line(a, at, vertical); line(a, at + wide, vertical)


foot = PH - planks.shape[0] - 26; leaf[foot:foot + planks.shape[0]] = planks
for k in range(1, 3): bar(leaf, round(PW * k / 3) - 4, 8, True)
for k in range(1, 5): bar(leaf, round(28 + (foot - 28) * k / 5) - 4, 8, False)
leaf[foot + 20:foot + planks.shape[0]] = planks[20:]
for at in (0, foot, PH - 27): bar(leaf, at, 26, False)
for at in (0, PW - 28): bar(leaf, at, 28, True)
door, solid = shrink(leaf, np.ones((PH, PW), np.float32), PW // 2)
HW, HH = SIZE + 12 + PW // 2, max(house_a.shape[0], PH // 2 + 8)
house = np.zeros((HH, HW, 4), np.float32); house[:house_a.shape[0], :SIZE, :3] = house_f; house[:house_a.shape[0], :SIZE, 3] = house_a * 255
house[4:4 + PH // 2, SIZE + 8:SIZE + 8 + PW // 2, :3] = door; house[4:4 + PH // 2, SIZE + 8:SIZE + 8 + PW // 2, 3] = 255
HOUSE = {'rumah': [0, 0, SIZE, house_a.shape[0], .5, 1], 'shoji': [SIZE + 8, 4, PW // 2, PH // 2, .5, 1]}
opening = {k: round(float(v), 4) for k, v in {'x': (l - 6) / w, 'y': (t - 6) / h, 'w': (r - l + 12) / w, 'h': (b - t + 12) / h}.items()}

folder = OUT / 'public/assets/hanami'; folder.mkdir(parents=True, exist_ok=True)
save(atlas, folder / 'sakura.webp', quality=74, alpha_quality=85); save(house, folder / 'rumah.webp', quality=76, alpha_quality=85)
Image.fromarray(grow.round().astype(np.uint8)).resize((WIDTH // 2, HEIGHT // 2), Image.BOX).save(folder / 'tumbuh.webp', quality=88, method=6)
for sheet, name in ((6, 'pagi'), (7, 'sore'), (8, 'malam')):
    place = Image.open(SRC / f'{sheet}.jpg').convert('RGB'); place.crop((30, 30, place.width - 30, place.height - 36)).resize((1200, 2168), Image.LANCZOS).save(folder / f'{name}.webp', quality=72, method=6)
rows = lambda parts: ',\n'.join(f"  '{n}': {json.dumps(r)}" for n, r in parts.items())
(OUT / 'src/hanami-atlas.js').write_text(f"// Written by tools/hanami/cut.py. Each part: x, y, width, height, pivot x, pivot y.\nexport const BLOSSOMS = {{ size: [{WIDTH}, {HEIGHT}], parts: {{\n{rows(rects)},\n}} }};\nexport const HOUSE = {{ size: [{HW}, {HH}], door: {json.dumps(opening)}, parts: {{\n{rows(HOUSE)},\n}} }};\n")
print('atlas', WIDTH, HEIGHT, 'house', HW, HH, opening, {p.name: p.stat().st_size // 1024 for p in folder.iterdir()})
