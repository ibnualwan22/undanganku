"""Cuts the magenta sheets of Ragi Hotang into pieces: python kunci.py <folder of sheets> <folder for the pieces> [names]

The backdrop of these sheets carries soft shadows. So the key is not measured against one magenta but against the magenta
that lies next to each spot, and thin red threads of the ulos keep their body."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd

SHEETS = 'rumah ulos penari bukit air kampung solu langit pohon ulos-lebar sortali beras hidangan taganing ogung gorga kartu rangkaian satuan bingkai pembatas'.split()
THREADS = {'ulos', 'ulos-lebar'}  # sheets with a fringe
LIGHT = np.array([.3, .59, .11], np.float32)
REACH = {'gorga': 9, 'langit': 9, 'penari': 9}

def blur_fill(value, weight, sigma): w = nd.gaussian_filter(weight, sigma); return nd.gaussian_filter(value * weight, sigma) / np.maximum(w, 1e-6), w

def key(c, threads=False):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]; low = np.minimum(r, b); m = np.clip(low - g, 0, None)
    # The backdrop next to each spot, the nearest first.
    sure = (g < 16) & (np.abs(r - b) < 18) & (m > 60); weight = sure.astype(np.float32); plate = np.full(m.shape, 250, np.float32); found = np.zeros(m.shape, bool)
    for sigma in (3, 9, 30, 90):
        value, w = blur_fill(m, weight, sigma); take = (w > .03) & ~found; plate[take] = value[take]; found |= take
    a = np.clip((1 - m / np.maximum(plate, 60) - .06) / .88, 0, 1)
    # A shadow is magenta too, only darker: what has the hue of the backdrop is backdrop, whatever its brightness.
    hue = m / np.maximum(low, 1); apart = np.abs(r - b) / np.maximum(np.maximum(r, b), 1)
    shade = np.clip((hue - .8) / .14, 0, 1) * (np.abs(r - b) < 22) if threads else np.clip((hue - .38) / .16, 0, 1) * np.clip((.34 - apart) / .08, 0, 1); a = a * (1 - shade); a[sure] = 0
    a = np.where(m < 10, np.maximum(a, 1), a); back = np.dstack([plate, np.zeros_like(plate), plate])
    f = np.clip((c - back * (1 - a[..., None])) / np.maximum(a, .12)[..., None], 0, 255); extra = np.clip(np.minimum(f[..., 0], f[..., 2]) - f[..., 1], 0, None); f[..., 0] -= extra; f[..., 2] -= extra
    if threads:
        solid = a > .97; side, w = zip(*(blur_fill(f[..., i], solid.astype(np.float32), 1.8) for i in range(3))); rim = ((~solid) & (w[0] > .04))[..., None]; return np.where(rim, np.dstack(side) * .85 + f * .15, f), a
    a = np.clip((nd.gaussian_filter(a, .7) - .5) / .42, 0, 1); lab, n = nd.label(a > .1); small = nd.sum(a > .1, lab, range(1, n + 1)) < 160; a[np.concatenate([[False], small])[lab]] = 0
    # The camera colour is coarser than the paper: the outer pixels carry the pink of the backdrop. They keep their own light and
    # take the colour of the paper further in.
    deep = nd.distance_transform_edt(a > .6); light = f @ LIGHT; inner = (deep > 4.5).astype(np.float32); tint = f - light[..., None]; near = np.zeros_like(f); left = np.ones(a.shape, np.float32)
    for sigma in (2.2, 5, 14):
        parts = [blur_fill(tint[..., i], inner if sigma < 14 else (deep > 3).astype(np.float32), sigma) for i in range(3)]; k = np.clip(parts[0][1] / .06, 0, 1) * left; near += np.dstack([p[0] for p in parts]) * k[..., None]; left = left - k
    body = blur_fill(light, (deep > 1.6).astype(np.float32), 1.4); own = np.where(deep < 1.7, np.where(body[1] > .03, body[0], light), light); k = (np.clip((5.5 - deep) / 1.5, 0, 1) * (1 - left))[..., None]
    return np.clip(f * (1 - k) + (own[..., None] + near) * k, 0, 255), a

def cut(source, name, out):
    c = np.asarray(Image.open(source / f'{name}.jpg').convert('RGB')).astype(np.float32); f, a = key(c, name in THREADS); h = c.shape[0]
    solid = a > .5; lab, n = nd.label(nd.binary_dilation(solid, iterations=REACH.get(name, 5))); boxes = nd.find_objects(lab); area = nd.sum(solid, lab, range(1, n + 1))
    big = sorted((i for i in range(n) if area[i] > 700), key=lambda i: (round(boxes[i][0].start / (h / 5)), boxes[i][1].start)); rgba = np.dstack([f, a * 255]).round().clip(0, 255).astype(np.uint8); sizes = []
    for j, i in enumerate(big):
        y, x = (slice(max(0, s.start - 2), s.stop + 2) for s in boxes[i]); p = rgba[y, x].copy(); p[..., 3] = np.where(lab[y, x] == i + 1, p[..., 3], 0); Image.fromarray(p).save(out / f'{name}-{j}.png'); sizes.append(f'{j}:{p.shape[1]}x{p.shape[0]}')
    print(name, *sizes, flush=True)

if __name__ == '__main__':
    source, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[3:] or SHEETS: cut(source, name, out)
