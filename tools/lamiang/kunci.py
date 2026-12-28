"""Takes the blue backdrop off a sheet of beadwork and cuts it into its pieces: name-0.png, name-1.png, … (upper half first, then from left to right).
The beads are black, white, red, yellow and green, so blue is the only colour that cannot belong to them. Black beads are
bluish themselves: a pixel is backdrop only when its blue is clearly stronger than the rest, not just relatively stronger."""
import json, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
SHEETS = 'betang tingang penari hutan sungai jukung pohon langit gapura pesilat garing lamiang garantung balanga kepala hidangan sulur kartu rangkaian satuan bingkai pembatas'.split()

def cut(sheets, name, out):
    c = np.asarray(Image.open(Path(sheets) / f'{name}.jpg').convert('RGB')).astype(np.float32); m = c[..., 2] - np.maximum(c[..., 0], c[..., 1]); q = m / np.maximum(c[..., 2], 24)
    a = 1 - np.clip((q - .2) / .3, 0, 1) * np.clip((m - 34) / 34, 0, 1); a = np.clip((nd.gaussian_filter(a, .8) - .45) / .45, 0, 1)
    lab, n = nd.label(a > .1); small = nd.sum(a > .1, lab, range(1, n + 1)) < 400; a[np.concatenate([[False], small])[lab]] = 0
    hole, k = nd.label(a < .5); area = nd.sum(a < .5, hole, range(1, k + 1)); a[np.concatenate([[False], area < 24])[hole]] = 1  # specks in black beads
    f = c.copy(); f[..., 2] -= np.clip(f[..., 2] - np.maximum(f[..., 0], f[..., 1]) * 1.02 - 3, 0, None)  # the glow of the backdrop on the beads
    deep = nd.distance_transform_edt(a > .6); inner = (deep > 3).astype(np.float32); w = nd.gaussian_filter(inner, 3); near = np.dstack([nd.gaussian_filter(f[..., i] * inner, 3) / np.maximum(w, 1e-4) for i in range(3)])
    t = (np.clip((3 - deep) / 2, 0, 1) * (w > .02))[..., None] * .7; f = f * (1 - t) + near * t  # the rim takes its colour from the beads just inside
    lab, n = nd.label(nd.binary_dilation(a > .5, iterations=4)); area = nd.sum(a > .5, lab, range(1, n + 1)); box = nd.find_objects(lab); half = c.shape[0] * .5
    big = sorted((i for i in range(n) if area[i] > 3000), key=lambda i: (box[i][0].start > half, box[i][1].start)); sheet = np.dstack([f, a * 255]).clip(0, 255).astype(np.uint8); places = []
    for j, i in enumerate(big):
        p = sheet[box[i]].copy(); p[..., 3] = np.where(lab[box[i]] == i + 1, p[..., 3], 0); Image.fromarray(p).save(Path(out) / f'{name}-{j}.png'); places.append([box[i][1].start, box[i][0].start, box[i][1].stop, box[i][0].stop])
    (Path(out) / f'{name}.json').write_text(json.dumps(places)); return places
