"""Cuts the sheets of Gunungan Biru out of their magenta paper.

  python tools/gunungan-biru/potong.py <folder of sheets> <folder for pieces>

Every piece becomes <sheet>-<number>.png, counted from left to right and from top to bottom. Needs numpy, pillow and scipy."""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SHEETS = {'gunungan': 5, 'satuan': 5, 'bingkai': 5, 'pohon': 5, 'semak': 9, 'kupu': 5, 'sabit': 12, 'pita': 14, 'rangkaian': 9, 'pohon-cerita': 5, 'merak': 5, 'lambang': 9, 'rumpun': 14}

# The sheets use two families of colour. Along the edge of a piece, and in twigs that are all edge, the magenta leaves a pink
# cast that no arithmetic takes out, so there every colour is looked up again by its lightness in one of these two scales.
BLUE = [(0, 10, 28, 62), (45, 20, 47, 92), (75, 44, 76, 132), (110, 79, 113, 170), (145, 118, 149, 196), (180, 158, 184, 218), (215, 200, 218, 236), (240, 233, 241, 247), (255, 252, 254, 255)]
GOLD = [(0, 40, 24, 8), (45, 74, 46, 18), (80, 116, 78, 36), (115, 157, 113, 60), (145, 190, 143, 84), (170, 211, 169, 112), (195, 227, 195, 141), (220, 241, 220, 175), (242, 250, 242, 216), (255, 255, 252, 240)]
scale = lambda table, light: np.stack([np.interp(light, [row[0] for row in table], [row[i] for row in table]) for i in (1, 2, 3)], -1).astype(np.float32)

def lift(path):
    """The drawing in its own colours and how solid it is, without a trace of magenta along the edge."""
    c = np.asarray(Image.open(path).convert('RGB')).astype(np.float32); h, w, _ = c.shape
    paper = np.median(np.concatenate([c[:8].reshape(-1, 3), c[-8:].reshape(-1, 3), c[:, -8:].reshape(-1, 3)]), 0); pink = lambda x: np.minimum(x[..., 0], x[..., 2]) - x[..., 1]
    a = 1 - np.clip((pink(c) - 14) / (float(min(paper[0], paper[2]) - paper[1]) * .9 - 14), 0, 1)
    f = np.clip((c - (1 - a[..., None]) * paper) / np.maximum(a[..., None], .08), 0, 255); left = np.clip(pink(f) / 252, 0, .9)[..., None]; pure = np.clip((f - left * paper) / (1 - left), 0, 255)
    # Where a pixel is mostly paper its colour is guesswork: it takes that of the nearest one that is mostly drawing.
    thin = a < .55; near = nd.distance_transform_edt(thin, return_distances=False, return_indices=True); pure = np.where(thin[..., None], pure[near[0], near[1]], pure)
    light = nd.gaussian_filter(pure @ np.array([.3, .59, .11], np.float32), .4); warm = nd.gaussian_filter(((pure[..., 0] - pure[..., 2]) > 4).astype(np.float32), .9)[..., None]
    known = scale(GOLD, light) * warm + scale(BLUE, light) * (1 - warm); edge = np.clip((8 - nd.distance_transform_edt(a > .97)) / 4, 0, 1)[..., None]
    return np.where(edge > 0, f * (1 - edge) + known * edge, f), a

def tidy(rgba):
    """No soft shadow around a piece."""
    p = np.pad(rgba.astype(np.float32), ((3, 3), (3, 3), (0, 0))); a = p[..., 3] / 255
    return Image.fromarray(np.dstack([p[..., :3], nd.gaussian_filter(np.clip((a - .3) / .55, 0, 1), .4) * 255]).round().clip(0, 255).astype(np.uint8))

def cut(job):
    path, out, gap = job; f, a = lift(path); h, w = a.shape; solid = a > .5; lab, n = nd.label(nd.binary_dilation(solid, iterations=gap)); boxes = nd.find_objects(lab); area = nd.sum(solid, lab, range(1, n + 1))
    big = sorted((i for i in range(n) if area[i] > w * h * .0008), key=lambda i: boxes[i][0].start); rows = []
    for i in big:
        y = boxes[i][0]; middle = (y.start + y.stop) / 2
        for row in rows:
            if row[0] <= middle <= row[1]: row[2].append(i); row[0] = min(row[0], y.start); row[1] = max(row[1], y.stop); break
        else: rows.append([y.start, y.stop, [i]])
    rgba = np.dstack([f, a * 255]); made = []
    for i in (i for row in rows for i in sorted(row[2], key=lambda i: boxes[i][1].start)):
        y, x = boxes[i]; p = rgba[y, x].copy(); p[..., 3] = np.where(lab[y, x] == i + 1, p[..., 3], 0); piece = tidy(p); piece.save(Path(out) / f'{Path(path).stem}-{len(made)}.png', compress_level=2); made.append((piece.size, (x.start, y.start)))
    return Path(path).stem, made

if __name__ == '__main__':
    source, out = map(Path, sys.argv[1:3]); out.mkdir(parents=True, exist_ok=True); only = sys.argv[3:]
    jobs = [(str(next(source.glob(name + '.*'))), str(out), gap) for name, gap in SHEETS.items() if (not only or name in only) and list(source.glob(name + '.*'))]
    with ProcessPoolExecutor(3) as pool:
        for name, made in pool.map(cut, jobs): print(name, len(made), made)
