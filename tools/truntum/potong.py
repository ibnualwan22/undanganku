"""Cuts the magenta or blue sheets into clean pieces: python potong.py <folder of sheets> <output folder>

Every piece becomes a PNG with a clean rim. Light that the backdrop left behind, also in the middle
of a drawing, is removed as if it had never been there."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd

SHEETS = 'tuwuhan pemandangan joglo gapura upacara rangkaian satuan ronce kepodang bingkai sindur blonyo benda pembatas'.split()
# Sheets where the cast also sits inside the drawing, with the colour it should have been.
WHOLE = {'tuwuhan': np.array([1.32, 1.0, .5], np.float32), 'ronce': np.array([1.12, 1.0, .66], np.float32)}

REACH = {'motif': 24}  # how far apart the parts of one drawing may lie, in pixels
def off_blue(c, key):
    """For designs in red and gold: the backdrop is pure blue and nothing in the drawing is."""
    m = c[..., 2] - np.maximum(c[..., 0], c[..., 1]); full = key[2] - max(key[0], key[1])
    a = 1 - np.clip((m - 14) / (full * .92 - 14), 0, 1); f = np.clip((c - (1 - a[..., None]) * key) / np.maximum(a[..., None], .08), 0, 255)
    f[..., 2] = np.minimum(f[..., 2], np.maximum(f[..., 1], f[..., 0] * .55)); return f, a

def off_magenta(c, key, name):
    m = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; full = min(key[0], key[2]) - key[1]
    a = 1 - np.clip((m - 16) / (full * .9 - 16), 0, 1)
    f = np.clip((c - (1 - a[..., None]) * key) / np.maximum(a[..., None], .08), 0, 255)
    # What is still pink inside the drawing is backdrop light too: take exactly that share out.
    t = np.clip((np.minimum(f[..., 0], f[..., 2]) - f[..., 1]) / 252, 0, .9)[..., None]
    f = np.clip((f - t * key) / (1 - t), 0, 255)
    # Thin twigs and petal rims keep a crimson cast because the camera colour is coarser than the line.
    # Those turn into the brown, ivory or ripe gold they were drawn in, at the same brightness.
    r, g, b = f[..., 0], f[..., 1], f[..., 2]; cast = (b > g * .84) & (r > g * 1.16) & (r > b * 1.1)
    if name not in WHOLE: cast &= nd.distance_transform_edt(a > .5) < 6
    share = nd.gaussian_filter(cast.astype(np.float32), .8)[..., None]; light = (f @ np.array([.3, .59, .11], np.float32))[..., None]
    f = np.clip(f * (1 - share) + light * WHOLE.get(name, np.array([1.1, .99, .76], np.float32)) * share, 0, 255); return f, a

def cut(source, name, out):
    c = np.asarray(Image.open(source / f'{name}.jpg').convert('RGB')).astype(np.float32); h, w, _ = c.shape
    key = np.median(np.concatenate([c[:8].reshape(-1, 3), c[-8:].reshape(-1, 3)]), 0)
    f, a = off_blue(c, key) if key[0] < 90 else off_magenta(c, key, name)
    solid = a > .5; lab, n = nd.label(nd.binary_dilation(solid, iterations=REACH.get(name, 5))); boxes = nd.find_objects(lab); area = nd.sum(solid, lab, range(1, n + 1))
    big = sorted((i for i in range(n) if area[i] > 2500), key=lambda i: (round(boxes[i][0].start / (h / 4)), boxes[i][1].start))
    rgba = np.dstack([f, a * 255]).round().astype(np.uint8); sizes = []
    for j, i in enumerate(big):
        y, x = (slice(max(0, s.start - 2), s.stop + 2) for s in boxes[i]); p = rgba[y, x].copy()
        p[..., 3] = np.where(lab[y, x] == i + 1, p[..., 3], 0); Image.fromarray(p).save(out / f'{name}-{j}.png'); sizes.append(f'{p.shape[1]}x{p.shape[0]}')
    print(name, *sizes)

if __name__ == '__main__':
    source, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[3:] or SHEETS: cut(source, name, out)
