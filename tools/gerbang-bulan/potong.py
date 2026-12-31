"""Cuts the sheets of Gerbang Bulan out of their blue paper.

  python tools/gerbang-bulan/potong.py <folder of sheets> <folder for pieces> [sheet ...]

Every piece becomes <sheet>-<number>.png, counted from left to right and from top to bottom. Needs numpy, pillow and scipy."""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

# How far apart two parts may lie and still be one piece, per sheet.
SHEETS = {'pintu': 5, 'satuan': 5, 'tembok': 5, 'bulan': 5, 'pohon': 9, 'rumpun': 9, 'teratai': 40, 'lampion': 5, 'murai': 5, 'awan': 5, 'koi': 5, 'sabit': 9, 'pita': 14, 'rangkaian': 9, 'pohon-cerita': 9, 'bebek': 5, 'lambang': 5}

def lift(path):
    """The drawing in its own colours and how solid it is, without a trace of blue along the edge."""
    c = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    paper = np.median(np.concatenate([c[:8].reshape(-1, 3), c[:, -8:].reshape(-1, 3)]), 0); blue = lambda x: x[..., 2] - np.maximum(x[..., 0], x[..., 1])
    full = float(blue(paper[None])[0]); b = blue(c)
    # A teal feather is a little blue too, never this much: only what lies next to paper can be partly paper itself.
    near = nd.binary_dilation(b > full * .34, iterations=6); a = np.where(near, 1 - np.clip((b - 10) / (full * .84 - 10), 0, 1), 1).astype(np.float32)
    f = np.clip((c - (1 - a[..., None]) * paper) / np.maximum(a[..., None], .12), 0, 255); calm = f.copy(); calm[..., 2] = np.minimum(calm[..., 2], calm[..., 1] + 12)
    # Along the edge the colour comes from the drawing just inside it; in a thin twig, which is all edge, blue simply may not exceed green.
    sure = nd.binary_erosion(a > .985, iterations=2); far, at = nd.distance_transform_edt(~sure, return_indices=True); soft = nd.gaussian_filter(sure.astype(np.float32), 1.8)
    inner = np.where(soft[..., None] > .02, np.stack([nd.gaussian_filter(calm[..., i] * sure, 1.8) for i in range(3)], -1) / np.maximum(soft[..., None], .02), calm[at[0], at[1]])
    edge = nd.gaussian_filter((near & ~sure).astype(np.float32), .7)[..., None]; k = np.clip((6 - far) / 3, 0, 1)[..., None] * .8
    return f * (1 - edge) + (inner * k + calm * (1 - k)) * edge, a

def tidy(rgba):
    p = np.pad(rgba.astype(np.float32), ((3, 3), (3, 3), (0, 0))); a = p[..., 3] / 255
    return Image.fromarray(np.dstack([p[..., :3], nd.gaussian_filter(np.clip((a - .34) / .56, 0, 1), .4) * 255]).round().clip(0, 255).astype(np.uint8))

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
        y, x = boxes[i]; p = rgba[y, x].copy(); p[..., 3] = np.where(lab[y, x] == i + 1, p[..., 3], 0); piece = tidy(p); piece.save(Path(out) / f'{Path(path).stem}-{len(made)}.png', compress_level=1); made.append((piece.size, (x.start, y.start)))
    return Path(path).stem, made

if __name__ == '__main__':
    source, out = map(Path, sys.argv[1:3]); out.mkdir(parents=True, exist_ok=True); only = sys.argv[3:]
    jobs = [(str(next(source.glob(name + '.*'))), str(out), gap) for name, gap in SHEETS.items() if (not only or name in only) and list(source.glob(name + '.*'))]
    with ProcessPoolExecutor(4) as pool:
        for name, made in pool.map(cut, jobs): print(name, len(made), made, flush=True)
