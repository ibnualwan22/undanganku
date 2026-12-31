"""Packs the cut pieces of Gunungan Biru into public/assets/gunungan-biru/ and writes src/gunungan-biru-atlas.js.

  python tools/gunungan-biru/gambar.py <folder of sheets> <folder of pieces> <project>

Run potong.py first."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra

SHEETS, PIECES, PROJECT = map(Path, sys.argv[1:4]); OUT = PROJECT / 'public/assets/gunungan-biru'; [(OUT / sub).mkdir(parents=True, exist_ok=True) for sub in ('foto', 'angin')]; ATLAS, jobs = {}, []
def sheet(name): return next(iter(SHEETS.glob(name + '.*')), None)
FLOWERS = ('satuan', 'sabit', 'pita', 'rangkaian', 'rumpun')
def piece(name):
    im = Image.open(PIECES / f'{name}.png').convert('RGBA')
    if not name.startswith(FLOWERS): return im
    # The orchids came out a shade more violet than the landscape; a little less red brings them back to cobalt.
    p = np.asarray(im).astype(np.float32); cool = np.clip((p[..., 2] - p[..., 0]) / 60, 0, 1); p[..., 0] *= 1 - .08 * cool; return Image.fromarray(p.round().clip(0, 255).astype(np.uint8))
def wide(im, w): return im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
def keep(name, im, quality=80):
    if '/' not in name: ATLAS[name] = list(im.size)
    jobs.append((name, im, quality))
def write(job): name, im, quality = job; im.save(OUT / f'{name}.webp', lossless=quality is None, quality=quality or 60, alpha_quality=84, method=6)

# ---- the gate: its jambs are made longer, so that the painted panel with the peacocks fits its opening as it is
gate = np.asarray(piece('bingkai-0')).astype(np.float32); a, b, more = 1694, 1786, 207
gate = np.concatenate([gate[:a], nd.zoom(gate[a:b], ((b - a + more) / (b - a), 1, 1), order=1, grid_mode=True, mode='nearest'), gate[b:]])
k = 1000 / gate.shape[1]; frame = Image.fromarray(gate.round().clip(0, 255).astype(np.uint8)).resize((1000, round(gate.shape[0] * k)), Image.LANCZOS); keep('bingkai', frame, 84)
solid = np.asarray(frame.getchannel('A')) > 120; H, W = solid.shape; lab, _ = nd.label(~solid); hole = lab == lab[H // 2, W // 2]; ys = np.flatnonzero(hole.any(1)); left, right = hole.argmax(1), W - hole[:, ::-1].argmax(1)
widest = int(ys[np.argmax((right - left)[ys])]); rows = sorted({*np.linspace(ys[0], ys[-1], 70).round().astype(int).tolist(), widest}); middle = float(np.mean((left + right)[ys[60:]]) / 2)
half = [round(float(right[y] - left[y]) / 2, 1) for y in rows]
panel = trim(piece('gunungan-0')); p = np.asarray(panel.getchannel('A')) > 120; span = p.sum(1); at = int(np.median(np.flatnonzero(span >= span.max() - 2))); scale = ((right - left)[widest] + 2 * 27) / span.max()
keep('gunungan', wide(panel, 940), 84)
GERBANG = {'tengah': round(middle, 1), 'perut': widest, 'lubang': [[int(y), w] for y, w in zip(rows, half)], 'panel': [float(v) for v in [round(middle - panel.width * scale / 2, 1), round(widest - at * scale, 1), round(panel.width * scale, 1), round(panel.height * scale, 1)]]}

# ---- flowers and animals, one by one
for name, source, w in [('anggrek-depan', 'satuan-0', 330), ('anggrek-kiri', 'satuan-1', 320), ('anggrek-kanan', 'satuan-2', 320), ('anggrek-separuh', 'satuan-4', 290), ('anggrek-putih', 'satuan-6', 330),
                        ('pohon', 'pohon-0', 860), ('semak-kiri', 'semak-0', 640), ('semak-kanan', 'semak-1', 620), *[(f'kupu-{i + 1}', f'kupu-{i}', 300) for i in range(3)],
                        ('sabit', 'sabit-0', 760), ('sabit-kecil', 'sabit-1', 480), ('rangkaian', 'rangkaian-0', 1150), ('pembatas', 'rangkaian-1', 900), ('garis', 'rangkaian-2', 900), ('merak-kiri', 'merak-0', 620), ('merak-kanan', 'merak-1', 660),
                        ('lambang-gunungan', 'lambang-0', 260), ('lambang-cincin', 'lambang-1', 280), ('lambang-surat', 'lambang-4', 280), ('lambang-kado', 'lambang-5', 240), ('sulur', 'lambang-6', 520)]: keep(name, wide(trim(piece(source)), w))
gong, boss = piece('lambang-2'), piece('lambang-3'); gong.alpha_composite(boss, (1583 - 1373, 504 - 260)); keep('lambang-gong', wide(trim(gong), 280))
# The border repeats itself after 1285 pixels; the piece is one round of it and a little more, to run past both edges.
band = piece('pita-0'); keep('pita', wide(band.crop((640, 0, 640 + 1364, band.height - 3)), 1240))

# ---- the tree of the story, in lengths that fit onto each other: every cut is the same trunk, at the same place
tree = np.asarray(piece('pohon-cerita-0')).astype(np.float32); X = lambda v: v * 1.288 - 41 + 3; Y = lambda v: round(v * 1.288 - 186 + 3); X0, W0 = 250, 78
def trunk(y):
    row = tree[y - 3:y + 4, :, 3].mean(0) > 120; lab, n = nd.label(row); runs = [(s.start, s.stop) for s, in nd.find_objects(lab) if s.stop - s.start > 24 and s.start < X(300)]; s = min(runs); return (s[0] + s[1]) / 2, s[1] - s[0]
def length(top, bottom, fix=(True, True)):
    t, b = Y(top), min(Y(bottom), tree.shape[0]); ends = [trunk(y) if ok else None for y, ok in zip((t, b - 1), fix)]; ends = [end or next(filter(None, ends)) for end in ends]
    u = np.linspace(0, 1, b - t); c = ends[0][0] * (1 - u) + ends[1][0] * u; s = W0 / (ends[0][1] * (1 - u) + ends[1][1] * u); xs = (np.arange(1060)[None] - X0) / s[:, None] + c[:, None]; ys = np.broadcast_to(np.arange(t, b)[:, None], xs.shape); pm = tree.copy(); pm[..., :3] *= pm[..., 3:] / 255
    out = np.stack([nd.map_coordinates(pm[..., i], [ys, xs], order=1, cval=0) for i in range(4)], -1); out[..., :3] /= np.maximum(out[..., 3:], 1) / 255; return Image.fromarray(out.round().clip(0, 255).astype(np.uint8))
parts = {'cerita-pucuk': length(148, 806, (False, True)), 'cerita-dahan': length(806, 1282), 'cerita-ruas': length(1282, 1660), 'cerita-akar': length(1660, 2000, (True, False))}
for name, im in parts.items(): keep(name, wide(im, 490))
# Between two branches the trunk may be as long as it likes: a straightened stretch of its own bark, and the same upside down, so it repeats.
rows = np.arange(Y(1366), Y(1540)); found = np.array([trunk(y) for y in rows], np.float32); found = nd.median_filter(found, (41, 1), mode='nearest'); mid, thick = (nd.gaussian_filter1d(found[:, i], 12, mode='nearest') for i in (0, 1)); xs = (np.arange(1060)[None] - X0) * (thick / W0)[:, None] + mid[:, None]
bark = np.stack([nd.map_coordinates(tree[..., i], [np.broadcast_to(rows[:, None], xs.shape), xs], order=1, cval=0) for i in range(4)], -1); bark[..., 3] *= np.clip(W0 * .56 - abs(np.arange(1060) - X0), 0, 1)[None]; bark = np.concatenate([bark, bark[::-1]]); im = Image.fromarray(bark.round().clip(0, 255).astype(np.uint8)); im = im.resize((1060, round(im.height * W0 / float(thick.mean()))), Image.LANCZOS); keep('cerita-batang', wide(im, 490), 84)

# ---- backgrounds
for name, source, quality in [('latar', 'latar', 82), ('danau', 'danau', 82), ('kertas', 'kertas', 80)]: keep(name, Image.open(sheet(source)).convert('RGB').resize((1080, 1920), Image.LANCZOS), quality)
cloth = np.asarray(Image.open(sheet('kain')).convert('RGB').resize((1000, 1000), Image.LANCZOS)).astype(np.float32); fade = 36; ramp = np.linspace(0, 1, fade)[:, None, None]; ramp = ramp * ramp * (3 - 2 * ramp)
for turn in (0, 1): c = cloth if not turn else cloth.transpose(1, 0, 2); c = c.copy(); c[:fade] = c[-fade:] * (1 - ramp) + c[:fade] * ramp; c = c[:-fade]; cloth = c if not turn else c.transpose(1, 0, 2)
base = np.array([22, 50, 95], np.float32); keep('kain', Image.fromarray((base + (cloth - np.median(cloth, (0, 1))) * .62).round().clip(0, 255).astype(np.uint8)), 76)
# Where water falls in the painting (in pixels of 1125 x 2000): three steps, soft at the edges.
falls = Image.new('L', (1125, 2000)); from PIL import ImageDraw; d = ImageDraw.Draw(falls)
AIR = [[(538, 836), (622, 832), (617, 940), (613, 1120), (497, 1120), (508, 980), (524, 880)], [(478, 1178), (588, 1174), (584, 1276), (458, 1278), (466, 1220)], [(508, 1338), (602, 1330), (622, 1400), (638, 1552), (512, 1552), (506, 1430)]]
for shape in AIR: d.polygon(shape, fill=255)
box = (440, 815, 660, 1575); mask = falls.filter(ImageFilter.GaussianBlur(5)).crop(box).resize((330, 1140), Image.LANCZOS); keep('air', Image.merge('RGBA', [Image.new('L', mask.size, 255)] * 3 + [mask]), 90)

# ---- photos of the demo
def crop(im, w, h, top=.3, zoom=1.0, x=.5):
    r = w / h; cw, ch = (im.width, im.width / r) if im.width / im.height < r else (im.height * r, im.height); cw, ch = cw / zoom, ch / zoom; l, t = (im.width - cw) * x, (im.height - ch) * top; return im.crop((round(l), round(t), round(l + cw), round(t + ch))).resize((w, h), Image.LANCZOS)
photo = lambda name: Image.open(sheet(name)).convert('RGB') if sheet(name) else None
for name, source, how in [('sampul', 'foto-berdua', (1080, 1920)), ('salma', 'foto-salma', (800, 1200, .75, 1.12)), ('faris', 'foto-faris', (800, 1200, .55, 1.12)), ('tawa', 'foto-tawa', (1200, 1200)), ('galeri-berdua', 'foto-berdua', (800, 1200, 1)), ('galeri-tawa', 'foto-tawa', (800, 1200, 1, 1, .53)), ('duduk', 'foto-duduk', (800, 1200, .5, 1, .51)), ('cerita-duduk', 'foto-duduk', (1000, 750, .33)), ('buket', 'foto-buket', (800, 1200, .5, 1, .5)), ('cerita-buket', 'foto-buket', (1000, 750, .5))]:
    if photo(source): keep(f'foto/{name}', crop(photo(source), *how), 80)

keep('rumpun', wide(piece('rumpun-0'), 1100))
leaf = piece('satuan-8').crop((102, 146, 178, 262)); lab, _ = nd.label(np.asarray(leaf.getchannel('A')) > 60); own = np.asarray(leaf).copy(); own[..., 3] = np.where(lab == lab[50, 38], own[..., 3], 0); keep('helai', trim(Image.fromarray(own)))

# ---- the wind: how far every spot is from the root, walking inside the plant. Red says when it has grown, green how much it sways.
def walk(im, seeds, width=230):
    a = np.asarray(wide(im, width).getchannel('A')).astype(np.float32) / 255; h, w = a.shape; solid = a > .3; cost = np.where(solid, 1., np.where(nd.binary_dilation(solid, iterations=2), 5., 60.)); at = np.arange(h * w).reshape(h, w); rows, cols, data = [], [], []
    for dy, dx, far in ((0, 1, 1), (1, 0, 1), (1, 1, 1.414), (1, -1, 1.414)):
        one = (slice(0, h - dy), slice(max(0, -dx), w - max(0, dx))); two = (slice(dy, h), slice(max(0, dx), w - max(0, -dx))); rows.append(at[one].ravel()); cols.append(at[two].ravel()); data.append(((cost[one] + cost[two]) / 2 * far).ravel())
    y, x = np.mgrid[0:h, 0:w]; start = np.flatnonzero((seeds(x / w, y / h) & solid).ravel()); d = dijkstra(csr_matrix((np.concatenate(data), (np.concatenate(rows), np.concatenate(cols))), (h * w, h * w)), directed=False, indices=start, min_only=True).reshape(h, w)
    d = np.where(solid, np.clip(d / np.percentile(d[solid], 99.5), 0, 1), np.nan); near = nd.distance_transform_edt(np.isnan(d), return_distances=False, return_indices=True); return nd.gaussian_filter(d[tuple(near)], 1.1), (x / w, y / h)
low = lambda x, y: y > .94
ROOTS = {'rumpun': lambda x, y: (y > .97) & (x > .12) & (x < .72), 'sabit': lambda x, y: np.hypot(x - .35, y - .77) < .06, 'sabit-kecil': lambda x, y: np.hypot(x - .73, y - .6) < .08, 'pita': low, 'rangkaian': lambda x, y: np.hypot(x - .5, (y - .6) * .22) < .05, 'pembatas': lambda x, y: abs(x - .5) < .05, 'garis': lambda x, y: abs(x - .5) < .05,
         'pohon': low, 'semak-kiri': low, 'semak-kanan': low, 'cerita-pucuk': lambda x, y: y > .97, 'cerita-dahan': lambda x, y: x < .275, 'cerita-ruas': lambda x, y: x < .275}
def wind(name):
    made = {n: im for n, im, _ in jobs}; grown, (x, y) = walk(made[name], ROOTS[name]); sway = nd.gaussian_filter(grown, 5)
    if name == 'pita': sway = nd.gaussian_filter(1 - y, 2)
    return Image.fromarray(np.stack([grown * 255, np.clip(sway - .04, 0, 1) / .96 * 255, grown * 0], -1).round().clip(0, 255).astype(np.uint8))
for name in ROOTS: jobs.append((f'angin/{name}', wind(name), None))
# Of a peacock only the train moves: the further from the body, the more.
for name, side in (('merak-kiri', 1), ('merak-kanan', -1)):
    w, h = ATLAS[name]; y, x = np.mgrid[0:h * 200 // w, 0:200].astype(np.float32); x = x / 200 if side > 0 else 1 - x / 200; y = y / y.shape[0]; far = np.clip((.52 - x) / .52, 0, 1) * np.clip((y - .5) / .4, 0, 1); jobs.append((f'angin/{name}', Image.fromarray(np.stack([far * 0, far * 255, far * 0], -1).round().astype(np.uint8)), None))

with ThreadPoolExecutor(4) as pool: list(pool.map(write, jobs))
text = '// Written by tools/gunungan-biru/gambar.py: width and height of every piece, and the opening of the gate in pixels of bingkai.webp.\nexport const ATLAS = {\n' + ''.join(f'  {json.dumps(n)}: {json.dumps(v)},\n' for n, v in ATLAS.items()) + '};\n// The middle, the row where the opening is widest, half its width per row, and where the panel with the peacocks lies: x, y, width, height.\nexport const GERBANG = ' + json.dumps(GERBANG) + ';\n'
(PROJECT / 'src/gunungan-biru-atlas.js').write_text(text); print(len(ATLAS), 'pieces', round(sum(f.stat().st_size for f in OUT.rglob('*.webp')) / 1e6, 2), 'MB', {k: GERBANG[k] for k in ('tengah', 'perut', 'panel')}, GERBANG['lubang'][0], GERBANG['lubang'][-1], frame.size)
