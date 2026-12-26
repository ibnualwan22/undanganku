"""Shared by the cutters of the painted designs: blue paper out, growth map in, everything onto one atlas."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric

WIDTH, GAP = 2048, 6
blur = lambda x, s: nd.gaussian_filter(x, (s, s, 0) if x.ndim == 3 else s)


def key(path, leafy=False):
    """Blue background to transparency, with the blue taken back out of the edges (`leafy`: out of fine leaves too)."""
    c = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    bg = np.median(c[:40].reshape(-1, 3), 0)
    blue = c[..., 2] - np.maximum(c[..., 0], c[..., 1])
    a = 1 - np.clip((blue - 26) / ((bg[2] - max(bg[0], bg[1])) * .93 - 26), 0, 1)
    f = np.clip((c - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .12), 0, 255)
    soft = np.clip((nd.gaussian_filter(a, 1.3) - .6) / .33, 0, 1) * np.minimum(1, a * 1.2)
    core = (nd.gaussian_filter(a, 2.2) > .93).astype(np.float32)
    near = blur(core, 3.5)
    inner = blur(f * core[..., None], 3.5) / np.maximum(near, 1e-4)[..., None]
    pull = np.clip(near * 5, 0, 1) * (1 - np.clip(blur(core, 1.2) * 1.15 - .1, 0, 1)) * .8
    f = f * (1 - pull[..., None]) + inner * pull[..., None]
    rim = 1 - np.clip(nd.gaussian_filter(a, 3) * 6 - 5, 0, 1)
    limit = np.maximum(f[..., 0], f[..., 1]) + 4
    limit = limit * (1 - rim) + np.minimum(limit, (f[..., 0] + f[..., 1]) / 2 * .97 + 2) * rim
    f[..., 2] = np.minimum(f[..., 2], limit)
    if leafy: f[..., 2] = np.minimum(f[..., 2], np.maximum((f[..., 0] + f[..., 1]) / 2 * 1.02, f[..., 1] * .8))
    return f, soft


def part(sheet, box, pad=6):
    f, a = sheet
    x, y, w, h = box
    x0, y0, x1, y1 = max(0, x - pad), max(0, y - pad), x + w + pad, y + h + pad
    lab, _ = nd.label(a > .02, np.ones((3, 3)))
    cut = lab[y0:y1, x0:x1]
    own = np.bincount(cut[cut > 0]).argmax()
    edge = np.unique(np.concatenate([cut[0], cut[-1], cut[:, 0], cut[:, -1]]))
    # A loose bit of this plant stays; anything reaching in from the plant next to it goes.
    keep = nd.binary_dilation((cut == own) | ((cut > 0) & ~np.isin(cut, edge)), iterations=2)
    return f[y0:y1, x0:x1], a[y0:y1, x0:x1] * keep


def shrink(f, a, width):
    """Resize premultiplied, so hidden colours never leak into the edge."""
    size = (round(width), max(1, round(a.shape[0] * width / a.shape[1])))
    layer = lambda x: np.asarray(Image.fromarray(x.astype(np.float32), 'F').resize(size, Image.LANCZOS))
    al = np.clip(layer(a), 0, 1)
    rgb = np.stack([layer(f[..., i] * a) for i in range(3)], -1) / np.maximum(al, .02)[..., None]
    return np.clip(rgb, 0, 255), al


def growth(a, root):
    """When each spot appears: the walking distance from the root, inside the plant."""
    h, w = a.shape
    if root is None: return np.zeros((h, w), np.float32)
    if callable(root): return root(h, w).astype(np.float32)
    if root == 'top': return np.repeat(np.linspace(0, 1, h, dtype=np.float32)[:, None], w, 1)
    solid = a > .25
    ys, xs = np.nonzero(solid)
    if root == 'bottom': y = ys.max() - 2; x = int(np.median(xs[ys >= y])); start = (y, x)
    else: start = (int(root[1] * h), int(root[0] * w))
    if not solid[start]: k = np.argmin((ys - start[0]) ** 2 + (xs - start[1]) ** 2); start = (ys[k], xs[k])
    cost = np.where(solid, 1., np.where(nd.binary_dilation(solid, iterations=5), 6., 60.))
    d, _ = MCP_Geometric(cost).find_costs([start])
    far = np.percentile(d[solid], 99.6)
    d = np.where(solid, np.minimum(d / far, 1), np.nan)
    at = nd.distance_transform_edt(np.isnan(d), return_distances=False, return_indices=True)
    return nd.gaussian_filter(d[tuple(at)], .8).astype(np.float32)


def pack(made, order):
    """Shelves, with short parts filling the gaps; returns the height used."""
    spots, free, x, top, shelf = {}, [], 0, 0, 0
    for name in order:
        h, w = made[name][1].shape
        place = next((s for s in sorted(free, key=lambda s: s[2] * s[3]) if s[2] >= w and s[3] >= h), None)
        if place:
            free.remove(place); px, py, pw, ph = place; spots[name] = (px, py)
            free += [s for s in ((px + w + GAP, py, pw - w - GAP, h), (px, py + h + GAP, pw, ph - h - GAP)) if s[2] > 60 and s[3] > 60]
            continue
        if x + w > WIDTH: free.append((x, top, WIDTH - x, shelf)); top += shelf + GAP; x = shelf = 0
        shelf = max(shelf, h); spots[name] = (x, top)
        if shelf - h > 90: free.append((x, top + h + GAP, w, shelf - h - GAP))
        x += w + GAP
    return top + shelf, spots


def cut(sheets, parts):
    """parts: name: sheet, box on the sheet, width in the atlas, where it starts to grow, pivot."""
    made = {}
    for name, (sheet, box, width, root, pivot) in parts.items():
        f, a = shrink(*part(sheets[sheet], box), width)
        if pivot is None: ys, xs = np.nonzero(a > .4); y = ys.max(); pivot = (float(np.median(xs[ys > y - 5]) / a.shape[1]), float(y / a.shape[0]))
        made[name] = (f, a, growth(a, root), pivot)
    made['polos'] = (np.full((12, 12, 3), 255, np.float32), np.ones((12, 12), np.float32), np.zeros((12, 12), np.float32), (.5, .5))  # plain white, for thread
    return made


def lay(made):
    """Everything on one sheet: the picture, the growth map and where each part lies."""
    tall, rng = sorted(made, key=lambda n: -made[n][1].shape[0]), np.random.default_rng(7)
    tries = [sorted(tall, key=lambda n: -made[n][1].shape[0] * rng.uniform(1 - k / 900, 1)) for k in range(600)]
    used, spots = min((pack(made, t) for t in tries), key=lambda r: r[0])
    HEIGHT = int(np.ceil(used / 64) * 64)
    atlas, grow, rects = np.zeros((HEIGHT, WIDTH, 4), np.float32), np.zeros((HEIGHT, WIDTH), np.float32), {}
    for name, (px, py) in spots.items():
        f, a, g, pivot = made[name]; h, w = a.shape
        atlas[py:py + h, px:px + w, :3] = f; atlas[py:py + h, px:px + w, 3] = a * 255; grow[py:py + h, px:px + w] = g * 255
        rects[name] = [px, py, w, h, round(pivot[0], 3), round(pivot[1], 3)]
    return atlas, grow, rects, HEIGHT


def save(x, path, **o): Image.fromarray(np.clip(x, 0, 255).round().astype(np.uint8)).save(path, method=6, **o)
