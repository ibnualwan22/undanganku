"""Lets the birds of Satu Kain fly: python terbang.py <clean sheets> <project> [preview folder]

The sheet shows birds with raised wings. The near wing is cut out and the back behind it is closed again. A wing is a flat
piece that turns around the axis of the body, seen a little from above: every point keeps its place along the body, and its
distance from the shoulder is laid out along an arc of angles. The tip follows the shoulder, and on the way up the hand folds."""
import sys, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.interpolate import splprep, splev

ABU, LAV, NILA, WAX = (230, 230, 230), (207, 214, 234), (21, 13, 168), (150, 164, 224)
SS = 1.4                                       # drawn larger than the sheet, then made small
unit = lambda v: np.array(v, float) / np.hypot(*v)

BIRDS = {
    # box on the sheet, shoulder, body from tail to head, contour of the near wing, area of the far wing, the back that was hidden
    'terbang': dict(box=(70, 240, 700, 930), R=(450, 371), axis=(305, -165), far=(26, -30), up=62,
        wing=[(118, 45), (152, 45), (250, 140), (300, 188), (346, 226), (353, 233), (379, 252), (401, 272), (413, 292), (422, 315), (432, 335), (440, 347), (463, 366), (442, 377), (400, 403), (372, 409), (345, 427), (318, 436), (300, 429), (286, 424), (262, 420), (238, 372), (208, 332), (180, 285), (146, 230), (118, 150)],
        gone=[(345, 226), (350, 60), (440, 0), (520, 200), (505, 300), (482, 323), (474, 329), (457, 338), (441, 344), (430, 346), (400, 330)],
        back=[(442, 346), (418, 352), (385, 366), (350, 385), (318, 406), (290, 425), (270, 438)], line=8.2),
    'mendarat': dict(box=(110, 1020, 690, 1800), R=(402, 366), axis=(255, -260), far=(24, -36), up=62,
        wing=[(0, 85), (40, 88), (100, 135), (200, 190), (262, 230), (302, 252), (328, 274), (348, 303), (363, 326), (384, 348), (412, 366), (390, 379), (352, 414), (346, 420), (327, 445), (306, 461), (281, 472), (262, 470), (236, 466), (185, 400), (138, 348), (68, 272), (0, 170)],
        gone=[(258, 228), (235, 120), (262, 0), (300, 0), (430, 230), (424, 300), (414, 314), (398, 331), (380, 345), (350, 330)],
        back=[(390, 341), (376, 352), (352, 374), (322, 404), (292, 437), (266, 469), (250, 490)], line=8.2),
}

def mask(size, poly, soft=.7):
    im = Image.new('L', (size[0] * 4, size[1] * 4)); ImageDraw.Draw(im).polygon([(x * 4, y * 4) for x, y in poly], fill=255); return nd.gaussian_filter(np.asarray(im.resize(size, Image.BOX), float) / 255, soft)
def curve(points, n=200): (x, y) = splev(np.linspace(0, 1, n), splprep(np.array(points, float).T, s=0)[0]); return np.stack([x, y], 1)
def pre(im): a = np.asarray(im.convert('RGBA'), float) / 255; a[..., :3] *= a[..., 3:]; return a
def over(under, top): return top + under * (1 - top[..., 3:])

def cut(sheet, bird):
    """The body without wings, the near wing alone, and the same wing in the paler shade of the far side."""
    im = sheet.crop(bird['box']); whole = pre(im); size = im.size; near = mask(size, bird['wing']); wing = whole * near[..., None]
    body = whole * (1 - np.maximum(near, mask(size, bird['gone'])))[..., None]; lab, n = nd.label(body[..., 3] > .02); body *= (lab == 1 + np.argmax(nd.sum(body[..., 3], lab, range(1, n + 1))))[..., None]; back = curve(bird['back']); w, h = size
    # Close the back: cloth white below the curve where the wing was, and the indigo line on top of it.
    inner = Image.new('L', (w * 4, h * 4)); pen = ImageDraw.Draw(inner); c = unit(bird['axis']); down = np.array([-c[1], c[0]]); down = down if down[1] > 0 else -down
    pen.polygon([tuple(p * 4) for p in [back[0] + c * 34 + down * 62, back[0] + c * 34 + down * 6, *back, *(back[::-1] + down * 62)]], fill=255); fill = np.asarray(inner.resize(size, Image.BOX), float) / 255 * np.maximum(near, mask(size, bird['gone'], 1.2))
    white = np.dstack([np.full((h, w), v / 255) for v in ABU] + [np.ones((h, w))]); body = body + white * np.minimum(fill, 1 - body[..., 3])[..., None]
    stroke = Image.new('L', (w * 4, h * 4)); pen = ImageDraw.Draw(stroke); pen.line([tuple(p * 4) for p in back], fill=255, width=round(bird['line'] * 4), joint='curve'); s = np.asarray(stroke.resize(size, Image.BOX), float) / 255
    ink = np.dstack([np.full((h, w), v / 255) for v in NILA] + [np.ones((h, w))]) * s[..., None]; body = over(body, ink)
    pale = wing.copy(); a = np.maximum(wing[..., 3:], 1e-3); rgb = wing[..., :3] / a; light = np.clip((rgb.min(-1, keepdims=True) - .35) / .3, 0, 1); gold = np.clip((rgb[..., :1] - rgb[..., 2:3] - .2) / .3, 0, 1); keep = nd.maximum_filter(gold, (5, 5, 1)); keep = np.maximum(light, keep * (nd.maximum_filter(light, (9, 9, 1)) > .5)); pale[..., :3] = (rgb * (1 - keep) + np.array(LAV) / 255 * keep) * a
    return body, wing, pale

def swing(tex, bird, phase, far, shape, at):
    """The wing at one moment. `at` is where the crop lies on the larger stage."""
    axis = unit(bird['axis']); c = -axis; U = np.array([axis[1], -axis[0]]); U = U if U[1] < 0 else -U; R = np.array(bird['R'], float); L = np.array(shape['side'], float) * (-.6 if far else 1); up = np.radians(bird['up'])
    L0 = np.array(shape['side'], float); S0 = np.sin(up) * U + np.cos(up) * L0; base = np.linalg.inv(np.stack([c, S0], 1)); ys, xs = np.where(tex[..., 3] > .02); span = (base @ (np.stack([xs, ys]) - R[:, None]))[1].max(); n = 44; bs = np.linspace(-14, span, n + 1)
    fold = np.clip(-np.sin(phase), 0, 1) ** 1.3 * shape['fold']; P = np.zeros((n + 1, 2)); root = np.zeros(2)
    def way(b):
        s = np.clip(b / span, 0, 1); th = np.radians(shape['mid'] + (shape['swing'] + shape['tip'] * s) * np.cos(phase - shape['lag'] * s)); d = np.sin(th) * U + np.cos(th) * L; back = (.62 if far else .30) * max(0, -np.sin(th)) + fold * s; return d * (1 - .22 * fold * s) + c * back
    P[0] = way(0) * bs[0]
    for i in range(n): P[i + 1] = P[i] + way((bs[i] + bs[i + 1]) / 2) * (bs[i + 1] - bs[i])
    P += R + (np.array(bird['far'], float) if far else 0); H, W = shape['stage']; out = np.zeros((H, W, 4)); yy, xx = np.mgrid[:H, :W]; px = np.stack([xx.ravel(), yy.ravel()]) / SS - np.array(at, float)[:, None]
    a0, a1 = (base @ (np.stack([xs, ys]) - R[:, None]))[0].min() - 4, (base @ (np.stack([xs, ys]) - R[:, None]))[0].max() + 4
    for i in range(n):
        d = P[i + 1] - P[i]; M = np.stack([c, d], 1)
        if abs(np.linalg.det(M)) < .12: continue
        corners = np.stack([P[i] + c * a0, P[i] + c * a1, P[i + 1] + c * a0, P[i + 1] + c * a1]) + at; lo, hi = np.floor(corners.min(0) * SS).astype(int) - 1, np.ceil(corners.max(0) * SS).astype(int) + 2; l, t = np.maximum(lo, 0); r, b = min(hi[0], W), min(hi[1], H)
        if r <= l or b <= t: continue
        q = np.stack([xx[t:b, l:r].ravel(), yy[t:b, l:r].ravel()]) / SS - np.array(at, float)[:, None]; a, k = np.linalg.inv(M) @ (q - P[i][:, None]); inside = (k >= -.02) & (k <= 1.02); bb = bs[i] + k * (bs[i + 1] - bs[i]); src = R[:, None] + c[:, None] * a + S0[:, None] * bb
        got = np.stack([nd.map_coordinates(tex[..., j], [src[1], src[0]], order=1, cval=0) for j in range(4)], -1) * inside[:, None]; patch = got.reshape(b - t, r - l, 4); out[t:b, l:r] = over(out[t:b, l:r], patch)
    return out

def waxed(p, by):
    a = p[..., 3]; far = nd.distance_transform_edt(a < .5); rim = np.clip(by + .5 - far, 0, 1) * (1 - a); return p + np.dstack([rim * v / 255 for v in WAX] + [rim])

def one(sheet, name, i, count, shape=None):
    shape = shape or FLY; bird = BIRDS[name]; body, wing, pale = cut(sheet, bird); at = shape['at']; H, W = shape['stage']
    big = np.stack([nd.affine_transform(body[..., j], [1 / SS, 1 / SS], offset=(-at[1], -at[0]), output_shape=(H, W), order=1) for j in range(4)], -1)
    ph = 2 * np.pi * i / count; stage = swing(pale, bird, ph, True, shape, at); stage = over(stage, big); stage = over(stage, swing(wing, bird, ph, False, shape, at)); lift = shape['lift'] * np.sin(ph + .5) * SS
    return waxed(nd.shift(stage, (-lift, 0, 0), order=1), 4 * SS)

def small(p, size):
    a = Image.fromarray((np.clip(p, 0, 1) * 255).round().astype(np.uint8), 'RGBa').resize(size, Image.LANCZOS); return a.convert('RGBA')

# ---- a bird that sits: the head turns on the neck, and now and then it blinks
PERCH = {
    'kiri': dict(box=(715, 1160, 1320, 1790), neck=(500, 135), head=(490, 65), eye=(494.5, 73, 13), feet=(422, 424)),
    'kanan': dict(box=(1448, 1140, 1950, 1790), neck=(120, 145), head=(150, 60), eye=(146.5, 69, 13), feet=(150, 452)),
}
def perched(sheet, name, turns):
    bird = PERCH[name]; im = sheet.crop(bird['box']); base = pre(im); lab, n = nd.label(base[..., 3] > .02); base *= (lab == 1 + np.argmax(nd.sum(base[..., 3], lab, range(1, n + 1))))[..., None]; h, w = base.shape[:2]; yy, xx = np.mgrid[:h, :w].astype(float); neck, to = np.array(bird['neck'], float), unit(np.array(bird['head'], float) - bird['neck']); out = []
    weight = np.clip(((xx - neck[0]) * to[0] + (yy - neck[1]) * to[1] + 55) / 90, 0, 1); weight = weight * weight * (3 - 2 * weight)
    for turn in turns:
        art = base
        if turn is None:
            ex, ey, er = bird['eye']; lid = np.clip(er + 3 - np.hypot(xx - ex, yy - ey), 0, 1); line = np.clip(2.6 - np.abs(np.hypot(xx - ex, (yy - ey + 7)) - 12), 0, 1) * (yy > ey + 1) * (np.abs(xx - ex) < 11); art = over(base, np.dstack([lid * v / 255 for v in ABU] + [lid])); art = over(art, np.dstack([line * v / 255 for v in NILA] + [line]))
        a = -np.radians(turn or 0) * weight; dx, dy = xx - neck[0], yy - neck[1]; sx, sy = neck[0] + dx * np.cos(a) - dy * np.sin(a), neck[1] + dx * np.sin(a) + dy * np.cos(a)
        out.append(waxed(np.stack([nd.map_coordinates(art[..., j], [sy, sx], order=1) for j in range(4)], -1), 4))
    return out

FLY = dict(side=(-.20, .36), mid=12, swing=44, tip=16, lag=.85, fold=.45, lift=5, at=(30, 150), stage=(int(1090 * SS), int(760 * SS)))
def pack(cells, columns, to, quality=82):
    """One sheet with every moment, cut to what is used. Returns where the crop starts and the size of one cell."""
    h, w = cells[0].shape[:2]; used = np.max([c[..., 3] for c in cells], 0) > .02; ys, xs = np.where(used.any(1))[0], np.where(used.any(0))[0]; l, t, r, b = max(0, xs[0] - 2), max(0, ys[0] - 2), min(w, xs[-1] + 3), min(h, ys[-1] + 3); return (l, t), (r - l, b - t), [c[t:b, l:r] for c in cells]
def tile(cells, columns, size, to, quality=80):
    sheet = Image.new('RGBA', (size[0] * columns, size[1] * -(-len(cells) // columns)))
    for i, c in enumerate(cells): sheet.paste(small(c, size), (i % columns * size[0], i // columns * size[1]))
    sheet.save(to, quality=quality, alpha_quality=70, method=6); return sheet

if __name__ == '__main__':
    import json; from multiprocessing import Pool
    clean, project = Path(sys.argv[1]), Path(sys.argv[2]); sheet = Image.open(clean / 'burung.png').convert('RGBA'); out = project / 'public/assets/satu-kain'; K = .46; facts = {}
    with Pool(4) as pool:
        jobs = {(name, i): pool.apply_async(one, (sheet, name, i, n)) for name, n in (('terbang', 20), ('mendarat', 16)) for i in range(n)}
        got = {name: [jobs[name, i].get() for i in range(n)] for name, n in (('terbang', 20), ('mendarat', 16))}
    for name, cells in got.items():
        (l, t), (w, h), cells = pack(cells, 0, 0); size = (round(w / SS * K), round(h / SS * K)); tile(cells, 4, size, out / f'{name}.webp'); at = FLY['at']; mark = (355, 430) if name == 'terbang' else (313, 552)   # the middle of the body, and the claws
        facts[name] = dict(n=len(cells), kolom=4, w=size[0], h=size[1], x=round(((at[0] + mark[0]) * SS - l) / SS * K, 1), y=round(((at[1] + mark[1]) * SS - t) / SS * K, 1), skala=K)
    for name, turns in (("kiri", [0, 4, 8, -7, None]), ('kanan', [0, 7, -8, None])):
        (l, t), (w, h), cells = pack(perched(sheet, name, turns), 0, 0); size = (round(w * K), round(h * K)); tile(cells, len(cells), size, out / f'hinggap-{name}.webp'); feet = PERCH[name]['feet']; facts[f'hinggap-{name}'] = dict(n=len(cells), kolom=len(cells), w=size[0], h=size[1], x=round((feet[0] - l) * K, 1), y=round((feet[1] - t) * K, 1), skala=K)
    (project / 'src/satu-kain-kepak.js').write_text('// Written by tools/satu-kain/terbang.py: the moments of one wing beat, and where the body (or the feet) is in every cell.\nexport const KEPAK = ' + json.dumps(facts, separators=(',', ':')) + ';\n'); print(facts)
