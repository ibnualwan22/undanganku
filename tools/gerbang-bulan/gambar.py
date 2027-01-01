"""Packs the cut pieces of Gerbang Bulan into public/assets/gerbang-bulan/ and writes src/gerbang-bulan-atlas.js.

  python tools/gerbang-bulan/gambar.py <folder of sheets> <folder of pieces> <project>

Run potong.py first."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra

SHEETS, PIECES, PROJECT = map(Path, sys.argv[1:4])
OUT = PROJECT / 'public/assets/gerbang-bulan'
for sub in ('foto', 'angin'):
    (OUT / sub).mkdir(parents=True, exist_ok=True)
ATLAS, jobs = {}, []


def sheet(name):
    return next(iter(SHEETS.glob(name + '.*')), None)


def piece(name):
    return Image.open(PIECES / f'{name}.png').convert('RGBA')


def wide(im, w):
    return im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())


def keep(name, im, quality=80):
    if '/' not in name:
        ATLAS[name] = list(im.size)
    jobs.append((name, im, quality))


def write(job):
    name, im, quality = job
    im.save(OUT / f'{name}.webp', lossless=quality is None, quality=quality or 60, alpha_quality=84, method=6)


# ---- the Moon Gate wall and the circular paired-phoenix door panel
raw_gate = piece('bingkai-0')
frame = raw_gate.resize((1000, round(raw_gate.height * 1000 / raw_gate.width)), Image.LANCZOS)
keep('bingkai', frame, 84)
solid = np.asarray(frame.getchannel('A')) > 120
H, W = solid.shape
atap = int(np.flatnonzero(solid.any(1))[0])
lab, _ = nd.label(~solid)
hole = lab == lab[int(H * .52), W // 2]
ys = np.flatnonzero(hole.any(1))
left, right = hole.argmax(1), W - hole[:, ::-1].argmax(1)
widest = int(ys[np.argmax((right - left)[ys])])
rows = sorted({*np.linspace(ys[0], ys[-1], 70).round().astype(int).tolist(), widest})
middle = float(np.mean((left + right)[ys]) / 2)
half = [round(float(right[y] - left[y]) / 2, 1) for y in rows]

panel = trim(piece('panel-0'))
p = np.asarray(panel.getchannel('A')) > 120
span = p.sum(1)
at = int(np.median(np.flatnonzero(span >= span.max() - 4)))
scale = ((right - left)[widest] + 2 * 26) / span.max()
keep('panel', wide(panel, 940), 84)
GERBANG = {
    'tengah': round(middle, 1),
    'perut': widest,
    'atap': atap,
    'lubang': [[int(y), w] for y, w in zip(rows, half)],
    'panel': [float(v) for v in [
        round(middle - panel.width * scale / 2, 1),
        round(widest - at * scale, 1),
        round(panel.width * scale, 1),
        round(panel.height * scale, 1),
    ]],
}

# ---- flowers, lanterns, birds, koi, ducks, clouds, and golden emblems
SINGLE = [
    ('teratai-depan', 'satuan-0', 300), ('teratai-miring', 'satuan-1', 290),
    ('teratai-separuh', 'satuan-2', 230), ('teratai-kuncup', 'satuan-3', 150),
    ('daun-lengkung', 'satuan-4', 280), ('daun-bulat', 'satuan-5', 280),
    ('daun-lipat', 'satuan-6', 170), ('polong', 'satuan-7', 160), ('daun-apung', 'satuan-8', 280),
    ('bulan', 'bulan-0', 540), ('pohon', 'pohon-0', 820), ('rumpun', 'rumpun-0', 950),
    ('semak-kiri', 'semak-0', 540), ('semak-kanan', 'semak-1', 540),
    ('lampion-bulat', 'lampion-0', 270), ('lampion-panjang', 'lampion-1', 170),
    ('lampion-istana', 'lampion-2', 250), ('tiang-lampion', 'lampion-3', 270),
    ('burung-naik', 'burung-0', 300), ('burung-turun', 'burung-1', 320), ('burung-datar', 'burung-2', 320),
    ('burung-kanan', 'burung-3', 300), ('burung-kiri', 'burung-4', 300), ('burung-menoleh', 'burung-5', 270),
    ('koi-1', 'koi-0', 240), ('koi-2', 'koi-1', 240), ('koi-3', 'koi-2', 240),
    ('awan-1', 'awan-0', 640), ('awan-2', 'awan-1', 600), ('awan-3', 'awan-2', 640),
    ('sabit', 'sabit-0', 660), ('sabit-kecil', 'sabit-1', 420),
    ('rangkaian', 'rangkaian-0', 930), ('pembatas', 'rangkaian-1', 816), ('garis', 'rangkaian-2', 820),
    ('bebek-kiri', 'bebek-0', 350), ('bebek-kanan', 'bebek-1', 350),
    ('lambang-gerbang', 'lambang-0', 280), ('lambang-cincin', 'lambang-1', 280),
    ('lambang-teh', 'lambang-2', 280), ('lambang-angpao', 'lambang-5', 210),
    ('sulur', 'lambang-6', 520), ('sudut-emas', 'lambang-7', 300),
]
for name, source, w in SINGLE:
    keep(name, wide(trim(piece(source)), w))

# Pair the two hanging golden lanterns side-by-side into one balanced emblem
l_left, l_right = trim(piece('lambang-3')), trim(piece('lambang-4'))
pair_h = max(l_left.height, l_right.height)
pair = Image.new('RGBA', (l_left.width + 26 + l_right.width, pair_h))
pair.paste(l_left, (0, 0), l_left)
pair.paste(l_right, (l_left.width + 26, 0), l_right)
keep('lambang-lampion', wide(pair, 260))

# Single drifting pink petal shaped cleanly from the sunlit pink gradient of a lotus petal
lotus = np.asarray(trim(piece('satuan-2'))).astype(np.float32)
lh, lw = lotus.shape[:2]
patch = lotus[round(lh * .10):round(lh * .50), round(lw * .33):round(lw * .67)].copy()
ph_p, pw_p = patch.shape[:2]
yy, xx = np.mgrid[0:ph_p, 0:pw_p].astype(np.float32)
u = (xx - pw_p * .5) / (pw_p * .46)
v = (yy - ph_p * .5) / (ph_p * .48)
# Tapered petal silhouette: pointed tip at top, rounded base at bottom
width_at_v = np.clip(1.0 - v * v, 0, 1) ** .65 * (.78 + .22 * v)
inside_petal = (np.abs(u) / np.maximum(width_at_v, 1e-3)) < 1.0
petal_mask = nd.gaussian_filter(inside_petal.astype(np.float32), 1.3)
patch[..., 3] = np.minimum(patch[..., 3], petal_mask * 255.0)
keep('helai', wide(trim(Image.fromarray(patch.round().clip(0, 255).astype(np.uint8))), 72))

# Seamless peony border strip
band = np.asarray(piece('pita-0')).astype(np.float32)
overlap = 48
ramp_x = np.linspace(0, 1, overlap)[None, :, None]
ramp_x = ramp_x * ramp_x * (3 - 2 * ramp_x)
band_wrap = band[:, :-overlap].copy()
band_wrap[:, :overlap] = band[:, -overlap:] * (1 - ramp_x) + band[:, :overlap] * ramp_x
# Repeat 1.35x so it spans past both edges generously
ext = round(band_wrap.shape[1] * .35)
band_full = np.concatenate([band_wrap, band_wrap[:, :ext]], axis=1)
keep('pita', wide(trim(Image.fromarray(band_full.round().clip(0, 255).astype(np.uint8))), 1240))

# ---- story plum-blossom tree: four sections aligned to one constant trunk (X0, W0) + repeating bark
tree = np.asarray(piece('pohon-cerita-0')).astype(np.float32)
X0, W0, TW = 136, 62, 680


def trunk(y):
    row = tree[max(0, y - 3):min(tree.shape[0], y + 4), :210, 3].mean(0) > 120
    row = nd.binary_closing(row, iterations=6)
    lab, _ = nd.label(row)
    runs = [(s.start, s.stop) for s, in nd.find_objects(lab) if s.stop - s.start > 18]
    s = max(runs, key=lambda r: r[1] - r[0])
    return (s[0] + s[1]) / 2, s[1] - s[0]


def length(t, b, fix=(True, True)):
    b = min(b, tree.shape[0])
    ends = [trunk(y) if ok else None for y, ok in zip((t, b - 1), fix)]
    ends = [end or next(filter(None, ends)) for end in ends]
    u = np.linspace(0, 1, b - t)
    c = ends[0][0] * (1 - u) + ends[1][0] * u
    s = W0 / (ends[0][1] * (1 - u) + ends[1][1] * u)
    xs = (np.arange(TW)[None] - X0) / s[:, None] + c[:, None]
    ys = np.broadcast_to(np.arange(t, b)[:, None], xs.shape)
    pm = tree.copy()
    if not fix[0]:
        # Remove tiny 4px twig tip at y=344..350 x=152..160 that belongs to the middle branch below
        pm[343:351, 148:170] = 0
    pm[..., :3] *= pm[..., 3:] / 255
    out = np.stack([nd.map_coordinates(pm[..., i], [ys, xs], order=1, cval=0) for i in range(4)], -1)
    out[..., :3] /= np.maximum(out[..., 3:], 1) / 255
    return Image.fromarray(out.round().clip(0, 255).astype(np.uint8))


parts = {
    'cerita-pucuk': length(0, 350, (False, True)),
    'cerita-dahan': length(350, 580),
    'cerita-ruas': length(580, 815),
    'cerita-akar': length(815, tree.shape[0], (True, False)),
}
for name, im in parts.items():
    keep(name, wide(im, 560))

rows = np.arange(825, 955)
found = np.array([trunk(int(y)) for y in rows], np.float32)
found = nd.median_filter(found, (25, 1), mode='nearest')
mid, thick = (nd.gaussian_filter1d(found[:, i], 8, mode='nearest') for i in (0, 1))
xs = (np.arange(TW)[None] - X0) * (thick / W0)[:, None] + mid[:, None]
bark = np.stack([nd.map_coordinates(tree[..., i], [np.broadcast_to(rows[:, None], xs.shape), xs], order=1, cval=0) for i in range(4)], -1)
bark[..., 3] *= np.clip(W0 * .54 - abs(np.arange(TW) - X0), 0, 1)[None]
bark = np.concatenate([bark, bark[::-1]])
im_bark = Image.fromarray(bark.round().clip(0, 255).astype(np.uint8))
im_bark = im_bark.resize((TW, round(im_bark.height * W0 / float(thick.mean()))), Image.LANCZOS)
keep('cerita-batang', wide(im_bark, 560), 84)

# ---- full backgrounds & seamless crimson silk damask
for name, source, quality in [('latar', 'latar', 82), ('danau', 'danau', 82), ('kertas', 'kertas', 80)]:
    keep(name, Image.open(sheet(source)).convert('RGB').resize((1080, 1920), Image.LANCZOS), quality)

# kain.jpg repeats every 512px in 1024x1024; wrap 512+32 seamlessly to a quiet imperial crimson silk
raw_kain = np.asarray(Image.open(sheet('kain')).convert('RGB'), np.float32)[:544, :544]
fade = 32
ramp = np.linspace(0, 1, fade)[:, None, None]
ramp = ramp * ramp * (3 - 2 * ramp)
for turn in (0, 1):
    c = raw_kain if not turn else raw_kain.transpose(1, 0, 2)
    c = c.copy()
    c[:fade] = c[-fade:] * (1 - ramp) + c[:fade] * ramp
    c = c[:-fade]
    raw_kain = c if not turn else c.transpose(1, 0, 2)
base = np.array([92, 16, 26], np.float32)
kain_toned = (base + (raw_kain - np.median(raw_kain, (0, 1))) * .58).round().clip(0, 255).astype(np.uint8)
keep('kain', Image.fromarray(kain_toned).resize((760, 760), Image.LANCZOS), 76)


# ---- demo studio photos
def crop(im, w, h, top=.3, zoom=1.0, x=.5):
    r = w / h
    cw, ch = (im.width, im.width / r) if im.width / im.height < r else (im.height * r, im.height)
    cw, ch = cw / zoom, ch / zoom
    l, t = (im.width - cw) * x, (im.height - ch) * top
    return im.crop((round(l), round(t), round(l + cw), round(t + ch))).resize((w, h), Image.LANCZOS)


photo = lambda name: Image.open(sheet(name)).convert('RGB') if sheet(name) else None
PHOTO_SPECS = [
    ('sampul', 'foto-berdua', (1080, 1920)),
    ('mei', 'foto-wanita', (800, 1200, .45, 1.08)),
    ('evan', 'foto-pria', (800, 1200, .42, 1.08)),
    ('tawa', 'foto-tawa', (1200, 1200)),
    ('galeri-berdua', 'foto-berdua', (800, 1200, .85)),
    ('galeri-tawa', 'foto-tawa', (800, 1200, .85, 1.0, .5)),
    ('duduk', 'foto-duduk', (800, 1200, .5, 1.0, .5)),
    ('cerita-duduk', 'foto-duduk', (1000, 750, .34)),
    ('teh', 'foto-teh', (800, 1200, .5, 1.0, .5)),
    ('cerita-teh', 'foto-teh', (1000, 750, .5)),
]
for name, source, how in PHOTO_SPECS:
    if photo(source):
        keep(f'foto/{name}', crop(photo(source), *how), 80)


# ---- wind & growth distance maps for src/angin.js (red = growth arrival, green = wind sway amplitude)
def walk(im, seeds, width=230):
    a = np.asarray(wide(im, width).getchannel('A')).astype(np.float32) / 255
    h, w = a.shape
    solid_m = a > .28
    cost = np.where(solid_m, 1., np.where(nd.binary_dilation(solid_m, iterations=2), 5., 60.))
    at_idx = np.arange(h * w).reshape(h, w)
    rows_l, cols_l, data_l = [], [], []
    for dy, dx, far in ((0, 1, 1), (1, 0, 1), (1, 1, 1.414), (1, -1, 1.414)):
        one = (slice(0, h - dy), slice(max(0, -dx), w - max(0, dx)))
        two = (slice(dy, h), slice(max(0, dx), w - max(0, -dx)))
        rows_l.append(at_idx[one].ravel())
        cols_l.append(at_idx[two].ravel())
        data_l.append(((cost[one] + cost[two]) / 2 * far).ravel())
    y, x = np.mgrid[0:h, 0:w]
    start = np.flatnonzero((seeds(x / w, y / h) & solid_m).ravel())
    if not len(start):
        start = np.flatnonzero(solid_m.ravel())[:1]
    d = dijkstra(csr_matrix((np.concatenate(data_l), (np.concatenate(rows_l), np.concatenate(cols_l))), (h * w, h * w)), directed=False, indices=start, min_only=True).reshape(h, w)
    d = np.where(solid_m, np.clip(d / max(1e-3, float(np.percentile(d[solid_m], 99.5))), 0, 1), np.nan)
    near = nd.distance_transform_edt(np.isnan(d), return_distances=False, return_indices=True)
    return nd.gaussian_filter(d[tuple(near)], 1.1), (x / w, y / h)


low = lambda x, y: y > .94
top_hook = lambda x, y: y < .08
ROOTS = {
    'rumpun': lambda x, y: (y > .95) & (x < .70),
    'sabit': lambda x, y: np.hypot(x - .32, y - .76) < .08,
    'sabit-kecil': lambda x, y: np.hypot(x - .72, y - .56) < .09,
    'pita': low,
    'rangkaian': lambda x, y: np.hypot(x - .5, (y - .55) * .26) < .07,
    'pembatas': lambda x, y: abs(x - .5) < .06,
    'garis': lambda x, y: abs(x - .5) < .05,
    'pohon': low,
    'semak-kiri': lambda x, y: y > .91,
    'semak-kanan': lambda x, y: y > .91,
    'cerita-pucuk': lambda x, y: y > .96,
    'cerita-dahan': lambda x, y: x < .32,
    'cerita-ruas': lambda x, y: x < .32,
    'lampion-bulat': top_hook,
    'lampion-panjang': top_hook,
    'lampion-istana': top_hook,
}

made_map = {n: im for n, im, _ in jobs}
for name, seed_fn in ROOTS.items():
    grown, (x, y) = walk(made_map[name], seed_fn)
    sway = nd.gaussian_filter(grown, 5)
    if name == 'pita':
        sway = nd.gaussian_filter(1 - y, 2)
    wind_im = Image.fromarray(np.stack([grown * 255, np.clip(sway - .04, 0, 1) / .96 * 255, grown * 0], -1).round().clip(0, 255).astype(np.uint8))
    jobs.append((f'angin/{name}', wind_im, None))

with ThreadPoolExecutor(4) as pool:
    list(pool.map(write, jobs))

text = (
    '// Written by tools/gerbang-bulan/gambar.py: width and height of every piece, and the opening of the Moon Gate in pixels of bingkai.webp.\n'
    'export const ATLAS = {\n'
    + ''.join(f'  {json.dumps(n)}: {json.dumps(v)},\n' for n, v in ATLAS.items())
    + '};\n'
    '// The middle, the row where the circular opening is widest, the top of the green roof, half-width per row, and where the paired-phoenix panel lies: x, y, width, height.\n'
    'export const GERBANG = ' + json.dumps(GERBANG) + ';\n'
)
(PROJECT / 'src/gerbang-bulan-atlas.js').write_text(text)
print(len(ATLAS), 'pieces', round(sum(f.stat().st_size for f in OUT.rglob('*.webp')) / 1e6, 2), 'MB', {k: GERBANG[k] for k in ('tengah', 'perut', 'atap', 'panel')})
