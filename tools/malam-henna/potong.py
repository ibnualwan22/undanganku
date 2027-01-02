"""Cuts the 19 pictures of Malam Henna.

  python tools/malam-henna/potong.py <folder with 01.jpg .. 19.jpg> <project> [part ...]

Henna drawings are on white: they become one ink colour with a cover, which the page tints, and pen strokes along which
the page reveals that same picture. Objects stand on green and the roses on blue. Parts: henna, benda, latar, foto.
Needs numpy, scipy, pillow and scikit-image."""
import importlib.util, json, sys
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
from skimage.measure import approximate_polygon

SRC = OUT = ROOT = None
load = lambda n: np.asarray(Image.open(SRC / f'{n:02d}.jpg').convert('RGB')).astype(np.float32)
MAROON = (122, 31, 34)

def save(rgba, name, width, q=82, aq=88):
    image = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8)); h = round(image.height * width / image.width)
    if image.mode == 'RGBA':  # resize with the colour weighed by its cover, so no green or white rim appears
        p = np.asarray(image).astype(np.float32); a = p[..., 3] / 255; small = lambda c: np.asarray(Image.fromarray(c.astype(np.float32)).resize((width, h), Image.LANCZOS))
        cover = np.clip(small(a), 0, 1); image = Image.fromarray(np.dstack([np.clip(small(p[..., k] * a) / np.maximum(cover, 1e-3), 0, 255) for k in range(3)] + [cover * 255]).astype(np.uint8))
    else: image = image.resize((width, h), Image.LANCZOS)
    image.save(OUT / f'{name}.webp', quality=q, alpha_quality=aq, method=6); print(name, image.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')

def box(mask, pad=4):
    ys, xs = np.nonzero(mask); return (slice(max(0, ys.min() - pad), ys.max() + 1 + pad), slice(max(0, xs.min() - pad), xs.max() + 1 + pad))
trim = lambda rgba: rgba[box(rgba[..., 3] > 12)]

# ---- henna
def ink(n):
    v = load(n).mean(2); core = np.percentile(v[v < 150], 30); a = np.clip((244 - v) / (244 - core), 0, 1); return np.where(a < .07, 0, a)
def rgba(a): return np.dstack([np.broadcast_to(np.array(MAROON, np.float32), a.shape + (3,)), a * 255])

def pena():
    spec = importlib.util.spec_from_file_location('pena', ROOT / 'tools/kaligrafi-arab/goresan.py'); made = importlib.util.module_from_spec(spec); spec.loader.exec_module(made); return made

def goresan(a, seed, tool):
    """Strokes in the units of the picture, plus a touch for every dot the thinning lost."""
    light = a * 255; w, h, rows = tool.strokes(light, seed); mask = nd.binary_closing(light > 62); ys, xs = np.nonzero(mask); k = w / (a.shape[1]); seen = np.zeros(mask.shape, bool); out = []
    for size, begin, end, *flat in rows:
        xy = np.cumsum(np.array(flat).reshape(-1, 2), 0); xy = approximate_polygon(xy, 1.7); steps = np.diff(xy, axis=0); out.append([round(size, 1), begin, end, int(xy[0][0]), int(xy[0][1]), *[int(v) for v in steps.ravel()]])
        for (x0, y0), (x1, y1) in zip(xy[:-1], xy[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0)) / k) + 2; seen[np.clip((np.linspace(y0, y1, n) / k).astype(int), 0, mask.shape[0] - 1), np.clip((np.linspace(x0, x1, n) / k).astype(int), 0, mask.shape[1] - 1)] = True
    labels, n = nd.label(mask, np.ones((3, 3))); touched = set(np.unique(labels[nd.binary_dilation(seen, iterations=4)])); sx, sy = seed[0] * a.shape[1], seed[1] * a.shape[0]; far = max(np.hypot(sx - x, sy - y) for x in (0, a.shape[1]) for y in (0, a.shape[0]))
    for i, part in enumerate(nd.find_objects(labels), 1):
        if i in touched: continue
        cy, cx = (part[0].start + part[0].stop) / 2, (part[1].start + part[1].stop) / 2; wide = max(part[0].stop - part[0].start, part[1].stop - part[1].start)
        if wide < 4: continue
        begin = round(float(np.hypot(cx - sx, cy - sy) / far) * .8, 3); out.append([round(wide * k, 1), begin, round(min(1, begin + .08), 3), round(cx * k), round(cy * k), 1, 0])
    return [w, h, sorted(out, key=lambda r: r[1])]

def henna():
    tool, made = pena(), {}
    for n, name, seed, width in ((1, 'mandala', (.5, .5), 1100), (2, 'sudut', (0, 0), 900), (4, 'pembatas', (.5, .5), 900), (5, 'tangan', (.5, 1), 900)):
        a = ink(n); a = a[box(a > .25, 6)]; made[name] = goresan(a, seed, tool); save(rgba(a), name, width, 78, 72); print(name, 'strokes', len(made[name][2]))
    (ROOT / 'src/malam-henna-goresan.js').write_text('// Made by tools/malam-henna/potong.py: pen strokes, [width, height, [[line, start, end, x, y, dx, dy, ...]]].\nexport const GORESAN = {\n' + ''.join(f"  '{k}': {json.dumps(v, separators=(',', ':'))},\n" for k, v in made.items()) + '};\n')
    vine = ink(3); cols = np.nonzero((vine > .25).sum(0) > 4)[0]; vine = vine[:, cols.min() - 4:cols.max() + 5]
    row = vine[200:-200].mean(1); row = row - row.mean(); lags = range(150, 320); period = max(lags, key=lambda p: float(np.dot(row[:-p], row[p:]) / (len(row) - p))); start = 300
    save(rgba(vine[start:start + period * 3]), 'sulur', 300, 76, 70); print('vine period', period)

# ---- things
def key(n, lead, lo=20, hi=100):
    """Cover of everything that is not the coloured ground (lead = 1 green, 2 blue), and the colour without its light."""
    c = load(n); others = np.max(np.delete(c, lead, 2), 2); extra = c[..., lead] - others; a = 1 - np.clip((extra - lo) / (hi - lo), 0, 1); a = np.clip((nd.gaussian_filter(nd.minimum_filter(a, 3), .8) - .06) / .9, 0, 1)
    c[..., lead] = np.where(extra > 0, others, c[..., lead]) if lead == 1 else np.where(nd.maximum_filter((a < .99).astype(np.float32), 7) > 0, np.minimum(c[..., 2], np.maximum(c[..., 0] * .6, c[..., 1])), c[..., 2])
    return np.dstack([c, a * 255])

def pieces(made, least=4000):
    """The separate objects of one picture, largest first."""
    labels, n = nd.label(nd.binary_opening(made[..., 3] > 60, iterations=3)); sizes = nd.sum(labels > 0, labels, range(1, n + 1)); found = []
    for i in np.argsort(sizes)[::-1]:
        if sizes[i] < least: break
        near = nd.binary_dilation(labels == i + 1, iterations=8); cut = made.copy(); cut[..., 3] *= near; found.append(trim(cut))
    return found

def benda():
    save(trim(key(6, 1)), 'nampan', 900, 80)
    pair = key(7, 1); w = pair.shape[1]; cut = int(w * .56); save(trim(pair[:, :cut]), 'mangkuk', 420, 84); save(trim(pair[:, cut:]), 'corong', 260, 84)
    save(pieces(key(8, 1))[0], 'lilin', 300, 84)
    save(trim(key(9, 1, 0, 90)), 'lentera', 440, 82)
    roses = pieces(key(10, 2, 30, 120), 12000)
    for i, part in enumerate(roses[:3], 1): save(part, f'mawar-{i}', 380, 82)
    for i, part in enumerate(roses[3:7], 1): save(part, f'kelopak-{i}', 130, 82)
    frame = trim(key(11, 1)); save(frame, 'lengkung', 720, 84)
    hole, _ = nd.label(frame[..., 3] < 30); h, w = hole.shape; inside = hole == hole[h // 2, w // 2]; ys = np.nonzero(inside.any(1))[0]; left, right = [], []
    for y in np.unique(np.concatenate([np.linspace(ys.min(), ys.min() + (ys.max() - ys.min()) * .4, 14), [ys.max()]]).astype(int)):
        xs = np.nonzero(inside[y])[0]; left.append(((xs.min() / w) * 100 - 1.4, y / h * 100)); right.append(((xs.max() / w) * 100 + 1.4, y / h * 100))
    top = (50, ys.min() / h * 100 - 1.4); left[-1] = (left[-1][0], left[-1][1] + 1.2); right[-1] = (right[-1][0], right[-1][1] + 1.2)
    print('arch', ', '.join(f'{x:.1f}% {y:.1f}%' for x, y in [top, *right, *left[::-1]]), 'ratio', w, h)

def latar():
    for n, name, q in ((12, 'kertas', 70), (13, 'beludru', 72), (14, 'damas', 74)):
        c = load(n); m = round(c.shape[1] * .012); c = c[m:-m, m:-m]; c = c[:int(c.shape[0] * .62)]; save(np.vstack([c, c[::-1]]), name, 640, q)

def foto():
    for n, name, width, cut in ((16, 'henna', 800, None), (17, 'wanita', 720, None), (18, 'pria', 720, None), (19, 'berdua', 900, None), (19, 'dekat', 800, (.22, .27, .78, .65))):
        c = load(n); h, w = c.shape[:2]
        if cut: c = c[int(cut[1] * h):int(cut[3] * h), int(cut[0] * w):int(cut[2] * w)]
        save(c, f'foto/{name}', width, 78)
    hands = Image.fromarray(np.clip(trim(key(15, 1, 12, 70)), 0, 255).astype(np.uint8)); ground = Image.fromarray(load(13).astype(np.uint8)).crop((0, 0, 900, 1100)).convert('RGBA')
    hands = hands.resize((880, round(hands.height * 880 / hands.width)), Image.LANCZOS); ground.alpha_composite(hands, (10, 0), (0, 0, 880, min(1100, hands.height)))
    save(np.asarray(ground.convert('RGB')), 'foto/tangan', 800, 78)

if __name__ == '__main__':
    SRC, ROOT = Path(sys.argv[1]), Path(sys.argv[2]).resolve(); OUT = ROOT / 'public/assets/malam-henna'
    for part in sys.argv[3:] or ['henna', 'benda', 'latar', 'foto']: globals()[part]()
