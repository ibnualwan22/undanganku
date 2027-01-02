"""Cuts the 25 pictures of Amplop Renda into layers that can move on their own.

  python tools/amplop-renda/potong.py <folder with 01.jpg .. 25.jpg> <project> [part ...]

Objects stand on magenta, lace on black, engravings on white. The envelope becomes five layers (back, open flap, pocket,
closed flap and the card, which is drawn by the page), so that it really opens. The line drawings become pen strokes for
src/goresan.js. Parts: amplop, benda, renda, ukiran, latar, foto, goresan. Needs numpy, scipy, pillow, scikit-image."""
import importlib.util, json, sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd

SRC = OUT = ROOT = None
load = lambda n: np.asarray(Image.open(SRC / f'{n:02d}.jpg').convert('RGB')).astype(np.float32)

def save(rgba, name, width, q=84, aq=90):
    image = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8)); h = round(image.height * width / image.width)
    if image.mode == 'RGBA': # resize with the colour weighed by its cover, so no dark or pink rim appears
        p = np.asarray(image).astype(np.float32); a = p[..., 3:] / 255; small = [np.asarray(Image.fromarray(c).resize((width, h), Image.LANCZOS)) for c in (*np.moveaxis(p[..., :3] * a, 2, 0), p[..., 3] / 255)]
        cover = np.clip(small[3], 0, 1); image = Image.fromarray(np.dstack([np.clip(c / np.maximum(cover, 1e-3), 0, 255) for c in small[:3]] + [cover * 255]).astype(np.uint8))
    else: image = image.resize((width, h), Image.LANCZOS)
    image.save(OUT / f'{name}.webp', quality=q, alpha_quality=aq, method=6); print(name, image.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')

def magenta(c, pink=1.0):
    """Cover of everything that is not magenta, and the colour without its pink light."""
    low = np.minimum(c[..., 0], c[..., 2]); high = np.maximum(c[..., 0], c[..., 2]); cast = np.clip((low - c[..., 1]) / np.maximum(high, 30), 0, 1)
    a = 1 - np.clip((cast - .16) / .5, 0, 1); a = np.clip((nd.gaussian_filter(nd.minimum_filter(a, 3), .9) - .12) / .84, 0, 1)
    out = c.copy(); edge = nd.maximum_filter((a < .99).astype(np.float32), 9); limit = c[..., 1] * pink
    out[..., 2] = np.where(edge > 0, np.minimum(c[..., 2], limit), c[..., 2]); out[..., 0] = np.where(edge > 0, np.minimum(c[..., 0], np.maximum(c[..., 1] * 1.16, out[..., 2])), c[..., 0])
    return np.dstack([out, a * 255])

def trim(rgba, pad=4):
    ys, xs = np.nonzero(rgba[..., 3] > 12); return rgba[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]

def seam(light, points, band=26, below=True):
    """A torn paper edge near a hand-drawn line: the brightest step between paper and shadow. Returns the mask under (or over) it."""
    h, w = light.shape; xs = np.arange(int(points[0][0]), int(points[-1][0]) + 1); guide = np.interp(xs, *zip(*points)); smooth = nd.gaussian_filter(light, 1.6); sign = 1 if below else -1
    step = sign * (np.roll(smooth, -4, 0) - np.roll(smooth, 4, 0)); cost = np.full((len(xs), band * 2 + 1), 1e3, np.float32)
    for i, x in enumerate(xs):
        ys = np.clip((guide[i] + np.arange(-band, band + 1)).round().astype(int), 0, h - 1); cost[i] = -step[ys, x] + np.abs(np.arange(-band, band + 1)) * .35
    total, came = cost.copy(), np.zeros(cost.shape, int); reach = 4
    for i in range(1, len(xs)):
        shift = guide[i] - guide[i - 1]
        for j in range(cost.shape[1]):
            k = np.clip(np.arange(j - reach, j + reach + 1) + round(shift), 0, cost.shape[1] - 1); prev = total[i - 1, k] + np.abs(np.arange(-reach, reach + 1)) * 1.2; m = int(prev.argmin()); came[i, j] = k[m]; total[i, j] = cost[i, j] + prev[m]
    j = int(total[-1].argmin()); line = np.zeros(len(xs))
    for i in range(len(xs) - 1, -1, -1): line[i] = guide[i] + j - band; j = came[i, j]
    line = nd.gaussian_filter1d(line, 1.2); full = np.interp(np.arange(w), xs, line, left=line[0], right=line[-1]); rows = np.arange(h)[:, None]; return np.clip((rows - full) * sign + .5, 0, 1)

def amplop():
    k = 1728 / 1500; open_, shut = load(1), load(24); o, s = magenta(open_), magenta(shut); fold = round(834 * k); at = lambda pts: [(x * k, y * k) for x, y in pts]
    pocket = seam(open_.mean(2), at([(138, 838), (205, 878), (290, 972), (400, 1052), (500, 1150), (560, 1225), (632, 1300), (760, 1312), (880, 1305), (935, 1245), (1000, 1160), (1100, 1050), (1180, 960), (1260, 890), (1358, 836)]))
    flap = seam(shut.mean(2), at([(140, 845), (165, 935), (290, 1040), (420, 1185), (540, 1325), (640, 1420), (720, 1490), (750, 1500), (800, 1462), (880, 1380), (960, 1290), (1040, 1200), (1160, 1100), (1270, 1000), (1335, 935), (1358, 850)]), below=False)
    box = (slice(round(140 * k), round(1830 * k)), slice(round(128 * k), round(1372 * k))); rows = np.arange(open_.shape[0])[:, None]
    inner = o.copy(); inner[..., 3] *= (rows >= fold - 1) * (1 - nd.minimum_filter(pocket, 15)) # the back wall reaches a little under the pocket
    up = o.copy(); up[..., 3] *= rows < fold + 1
    front = o.copy(); front[..., 3] *= pocket * (rows >= fold - 1); down = s.copy(); down[..., 3] *= flap * (rows >= fold - 2)
    for part, name in ((inner, 'amplop-dalam'), (up, 'amplop-tutup-buka'), (front, 'amplop-saku'), (down, 'amplop-tutup')): save(part[box], name, 760, 82, 88)
    h = box[0].stop - box[0].start; print('fold at', (fold - box[0].start) / h, 'ratio', (box[1].stop - box[1].start) / h, 'pocket low at', (1310 * k - box[0].start) / h, 'flap point', (1500 * k - box[0].start) / h)

def benda():
    save(trim(magenta(load(2), .78)), 'segel', 420, 88)
    for n, name, w in ((9, 'nampan-perak', 900), (11, 'nampan-timah', 820), (13, 'bingkai', 620)):
        made = trim(magenta(load(n))); save(made, name, w, 84)
        if n == 13: hole, count = nd.label(made[..., 3] < 20); i = hole[made.shape[0] // 2, made.shape[1] // 2]; ys, xs = np.nonzero(hole == i); print('hole', [round(v, 4) for v in (xs.min() / made.shape[1], ys.min() / made.shape[0], xs.max() / made.shape[1], ys.max() / made.shape[0])])
    dry = magenta(load(8), .9); dry[..., 0] = np.minimum(dry[..., 0], dry[..., 1] * 1.17); w = dry.shape[1]
    for a, b, name, size in ((0, .36, 'kering-1', 420), (.355, .675, 'kering-2', 440), (.69, .92, 'kering-3', 260)): save(trim(dry[:, int(a * w):int(b * w)]), name, size, 82)

def renda():
    for n, name, width in ((10, 'serbet', 900), (12, 'taplak', 900)):
        c = load(n); v = c.mean(2); ground = nd.gaussian_filter(nd.minimum_filter(v, 41), 30); a = np.clip((v - ground - 9) / (205 - ground), 0, 1)
        solid = nd.binary_opening(nd.binary_closing(v > 120, iterations=2), np.ones((3, 3)), iterations=44); lab, count = nd.label(solid); sizes = nd.sum(solid, lab, range(1, count + 1)); centre = nd.binary_fill_holes(lab == 1 + int(np.argmax(sizes)))
        centre = nd.gaussian_filter(centre.astype(np.float32), 2); lit = nd.binary_closing(a > .3, iterations=10); lab2, many = nd.label(lit); piece = lab2 == 1 + int(np.argmax(nd.sum(lit, lab2, range(1, many + 1)))); inside = nd.gaussian_filter(nd.binary_dilation(nd.binary_fill_holes(piece), iterations=4).astype(np.float32), 1.5); a = np.where(a < .07, 0, a) * inside
        a = np.maximum(a, centre); tone = np.where(a > .02, (v - ground * (1 - a)) / np.maximum(a, .02), 235); tone = np.where(centre > .5, v, np.clip(tone, 214, 255)); tone = np.clip(tone * np.where(centre > .5, 1.12, 1), 0, 252)
        made = np.dstack([tone, tone * .99, tone * .965, a * 255]); cut = trim(np.where(made[..., 3:] < 10, 0, made)); save(cut, name, 780, 70, 62)
        ys, xs = np.nonzero(centre > .5); t = trim(np.where(made[..., 3:] < 10, 0, made)); ya, xa = np.nonzero(made[..., 3] > 12); print('centre', [round(float(q), 4) for q in ((xs.min() - xa.min() + 4) / t.shape[1], (ys.min() - ya.min() + 4) / t.shape[0], (xs.max() - xa.min() + 4) / t.shape[1], (ys.max() - ya.min() + 4) / t.shape[0])])

INK = np.array([138, 112, 80], np.float32)
def etched(c, body=0):
    v = c.mean(2); a = np.clip((246 - v) / 128, 0, 1); a = np.where(a < .05, 0, a)
    if body: # the bird itself is paper-white, so nothing behind it shows through
        shape = nd.binary_fill_holes(nd.binary_closing(a > .25, iterations=7)); shape = nd.gaussian_filter(nd.binary_erosion(shape, iterations=2).astype(np.float32), 1); cover = np.maximum(a, shape * body); tone = (INK * a[..., None] + np.array([250, 247, 241]) * (cover - a)[..., None]) / np.maximum(cover, .01)[..., None]; return np.dstack([tone, cover * 255])
    return np.dstack([np.broadcast_to(INK, c.shape), a * 255])

def ukiran():
    save(trim(etched(load(4))), 'mahkota', 720, 50, 60)
    birds = etched(load(6), 1); w = birds.shape[1]; save(trim(birds[:, :w // 2]), 'merpati-kiri', 460, 80, 86); save(trim(birds[:, w // 2:]), 'merpati-kanan', 460, 80, 86)
    row = etched(load(7)); h = row.shape[0]; cut = row[int(h * .375):int(h * .642)]; save(cut, 'deret', 1200, 50, 60)
    tree = etched(load(25)); h, w = tree.shape[:2]; tree = tree[int(.0195 * h):int(.981 * h), int(.0345 * w):int(.966 * w)]; h = tree.shape[0]; save(tree[:int(.755 * h)], 'pohon', 800, 50, 55); save(tree[int(.735 * h):], 'batang', 800, 50, 55)

def latar():
    for n, name, w, q in ((3, 'dinding', 860, 80), (5, 'hutan', 860, 76), (18, 'kain', 800, 76)): save(load(n), name, w, q)
    for n, name in ((16, 'kertas-susu'), (17, 'kertas-tua')): # mirrored below itself, so a long section has no seam
        c = load(n); m = round(c.shape[1] * .012); c = c[m:-m, m:-m]; c = c[:int(c.shape[0] * .6)]; save(np.vstack([c, c[::-1]]), name, 620, 62)

def foto():
    for n, name, w, box in ((19, 'pengantin', 900, None), (20, 'buket', 900, None), (21, 'pria', 720, None), (22, 'wanita', 720, None), (23, 'beranda', 1000, None), (23, 'dekat', 800, (.24, .27, .78, .68)), (20, 'bunga', 760, (.42, .32, .9, .76))):
        c = load(n); h, wd = c.shape[:2]
        if box: c = c[int(box[1] * h):int(box[3] * h), int(box[0] * wd):int(box[2] * wd)]
        save(c, f'foto/{name}', w, 80)

def goresan():
    spec = importlib.util.spec_from_file_location('pena', ROOT / 'tools/kaligrafi-arab/goresan.py'); pena = importlib.util.module_from_spec(spec); spec.loader.exec_module(pena); made = {}
    gray = lambda n: np.asarray(Image.open(SRC / f'{n:02d}.jpg').convert('L')).astype(np.float32)
    house = gray(14); ys, xs = np.nonzero(house > 62); made['gedung'] = pena.strokes(house, (.5, .9)); line = gray(15); w = line.shape[1]; print('house box', xs.min() / house.shape[1], ys.min() / house.shape[0], xs.max() / house.shape[1], ys.max() / house.shape[0])
    for a, b, name, seed in ((.08, .37, 'angsa', (.5, .9)), (.39, .61, 'kado', (.5, 1)), (.67, .92, 'surat', (.5, .6))): made[name] = pena.strokes(line[:, int(a * w):int(b * w)], seed)
    (ROOT / 'src/amplop-renda-goresan.js').write_text('// Made by tools/amplop-renda/potong.py: pen strokes, [width, height, [[line, start, end, x, y, dx, dy, ...]]].\nexport const GORESAN = {\n' + ''.join(f"  '{k}': {json.dumps(v, separators=(',', ':'))},\n" for k, v in made.items()) + '};\n')
    for k, v in made.items(): print(k, v[:2], len(v[2]))

if __name__ == '__main__':
    SRC, ROOT = Path(sys.argv[1]), Path(sys.argv[2]).resolve(); OUT = ROOT / 'public/assets/amplop-renda'
    for part in sys.argv[3:] or ['amplop', 'benda', 'renda', 'ukiran', 'latar', 'foto', 'goresan']: globals()[part]()
