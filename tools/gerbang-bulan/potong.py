"""Cuts the sheets of Gerbang Bulan out of their pure-blue paper.

  python tools/gerbang-bulan/potong.py <folder of sheets> <folder for pieces>

Every piece becomes <sheet>-<number>.png, counted from left to right and from top to bottom. Needs numpy, pillow and scipy."""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SHEETS = {
    'satuan': 5, 'panel': 5, 'bingkai': 5, 'bulan': 5, 'pohon': 5, 'rumpun': 8,
    'semak': 8, 'lampion': 6, 'burung': 6, 'koi': 6, 'awan': 6, 'sabit': 10,
    'pita': 14, 'rangkaian': 8, 'pohon-cerita': 5, 'bebek': 6, 'lambang': 6,
}


def lift(path):
    """Separates the Gongbi painting from its pure #0000FF backdrop without blue spill on thin twigs or cloud tips."""
    c = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    blue_mask = (c[..., 2] - np.maximum(c[..., 0], c[..., 1])) > 140
    key = np.median(c[blue_mask], axis=0)
    m = c[..., 2] - np.maximum(c[..., 0], c[..., 1])
    full = float(key[2] - max(key[0], key[1]))
    a = 1.0 - np.clip((m - 16.0) / (full * 0.90 - 16.0), 0.0, 1.0)
    f = np.clip((c - (1.0 - a[..., None]) * key) / np.maximum(a[..., None], 0.08), 0.0, 255.0)
    thin = a < 0.62
    near = nd.distance_transform_edt(thin, return_distances=False, return_indices=True)
    pure = np.where(thin[..., None], f[near[0], near[1]], f)
    rim = np.clip((9.0 - nd.distance_transform_edt(a > 0.97)) / 4.0, 0.0, 1.0)
    clamped_b = np.minimum(pure[..., 2], np.maximum(pure[..., 1], pure[..., 0] * 0.58))
    f[..., 2] = np.where(rim > 0, f[..., 2] * (1.0 - rim) + clamped_b * rim, f[..., 2])
    f[..., :2] = np.where(thin[..., None], pure[..., :2], f[..., :2])
    return f, a


def cut(job):
    path, out, gap = job
    stem = Path(path).stem
    f, a = lift(path)
    h, w = a.shape
    if stem == 'bingkai':
        # Keep full-bleed courtyard wall geometry intact so its sides and floor meet the screen edges cleanly.
        a_clean = nd.gaussian_filter(np.clip((a - 0.28) / 0.55, 0.0, 1.0), 0.45)
        im = Image.fromarray(np.dstack([f, a_clean * 255.0]).round().clip(0, 255).astype(np.uint8))
        im.save(Path(out) / 'bingkai-0.png', compress_level=2)
        return stem, [(im.size, (0, 0))]

    solid = a > 0.5
    lab, n = nd.label(nd.binary_dilation(solid, iterations=gap))
    boxes = nd.find_objects(lab)
    area = nd.sum(solid, lab, range(1, n + 1))
    big = sorted((i for i in range(n) if area[i] > w * h * 0.0012), key=lambda i: boxes[i][0].start)
    rows = []
    for i in big:
        y = boxes[i][0]
        middle = (y.start + y.stop) / 2
        for row in rows:
            if row[0] <= middle <= row[1]:
                row[2].append(i)
                row[0] = min(row[0], y.start)
                row[1] = max(row[1], y.stop)
                break
        else:
            rows.append([y.start, y.stop, [i]])

    rgba = np.dstack([f, a * 255.0])
    made = []
    for i in (i for row in rows for i in sorted(row[2], key=lambda i: boxes[i][1].start)):
        y, x = boxes[i]
        p = rgba[y, x].copy()
        p[..., 3] = np.where(lab[y, x] == i + 1, p[..., 3], 0)
        pt = 0 if y.start == 0 else 3
        pb = 0 if y.stop == h else 3
        pl = 0 if x.start == 0 else 3
        pr = 0 if x.stop == w else 3
        p = np.pad(p, ((pt, pb), (pl, pr), (0, 0)))
        pa = nd.gaussian_filter(np.clip((p[..., 3] / 255.0 - 0.30) / 0.55, 0.0, 1.0), 0.4) * 255.0
        piece = Image.fromarray(np.dstack([p[..., :3], pa]).round().clip(0, 255).astype(np.uint8))
        piece.save(Path(out) / f'{stem}-{len(made)}.png', compress_level=2)
        made.append((piece.size, (x.start, y.start)))
    return stem, made


if __name__ == '__main__':
    source, out = map(Path, sys.argv[1:3])
    out.mkdir(parents=True, exist_ok=True)
    only = sys.argv[3:]
    jobs = [(str(next(source.glob(name + '.*'))), str(out), gap) for name, gap in SHEETS.items() if (not only or name in only) and list(source.glob(name + '.*'))]
    with ProcessPoolExecutor(3) as pool:
        for name, made in pool.map(cut, jobs):
            print(name, len(made), made)
