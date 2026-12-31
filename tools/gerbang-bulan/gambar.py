"""Packs the cut pieces of Gerbang Bulan into public/assets/gerbang-bulan/ and writes src/gerbang-bulan-atlas.js.

  python tools/gerbang-bulan/gambar.py <folder of sheets> <folder of pieces> <project>

Run potong.py first."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra

SHEETS, PIECES, PROJECT = map(Path, sys.argv[1:4]); OUT = PROJECT / 'public/assets/gerbang-bulan'; [(OUT / sub).mkdir(parents=True, exist_ok=True) for sub in ('foto', 'angin')]; ATLAS, jobs = {}, []
K = 1449 / 1125 # the tall sheets are 1449 pixels wide; places on them are written down as if they were 1125 x 2000
def sheet(name): return next(iter(SHEETS.glob(name + '.*')), None)
def piece(name):
    # What little blue of the paper is left deep between petals goes. Only the birds have blue feathers of their own.
    p = np.asarray(Image.open(PIECES / f'{name}.png').convert('RGBA')).astype(np.float32); most = p[..., 1] + 26 if name.startswith(('murai', 'bebek')) else p[..., 1] * .95 if name.startswith('awan') else np.maximum(p[..., 1] + 12, p[..., 0] * .45); p[..., 2] = np.minimum(p[..., 2], most); return Image.fromarray(p.round().astype(np.uint8))
def wide(im, w): return im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
def image(p): return Image.fromarray(np.asarray(p).round().clip(0, 255).astype(np.uint8))
def keep(name, im, quality=80):
    if '/' not in name: ATLAS[name] = list(im.size)
    jobs.append((name, im, quality))
def write(job): name, im, quality = job; im.save(OUT / f'{name}.webp', lossless=quality is None, quality=quality or 60, alpha_quality=84, method=6)

# ---- the wall: its round opening is measured, and gives the ring of stone that frames every portrait
wall = np.asarray(piece('tembok-0')).astype(np.float32)[3:-3, 3:-3]; solid = wall[..., 3] > 120; H, W = solid.shape; lab, _ = nd.label(~solid); hole = lab == lab[round(H * .3), W // 2]; ys, xs = np.nonzero(hole); cx, cy, r = xs.mean(), ys.mean(), float(np.sqrt(hole.sum() / np.pi))
one = image(wall); s = 1080 / W; keep('tembok', wide(one, 1080), 82); GERBANG = {'x': round(float(cx) * s, 1), 'y': round(float(cy) * s, 1), 'jari': round(r * s, 1)}
rim = 412 * K; n = 760; v, u = np.mgrid[0:n, 0:n]; u, v = ((a + .5) / n * 2 - 1 for a in (u, v)); far = np.hypot(u, v); turn = np.arctan2(u, -v) # 0 at the top, pi at the foot
def ring(at): d = far * rim; return np.stack([nd.map_coordinates(wall[..., i], [cy - np.cos(at) * d, cx + np.sin(at) * d], order=1, mode='nearest') for i in range(3)], -1)
# The step covers the foot of the ring; what lies beside it is drawn on over it.
foot = np.clip((np.abs(turn) - 2.62) / .06, 0, 1)[..., None]; side = np.clip((turn % (2 * np.pi) - 2.62) / (2 * np.pi - 5.24), 0, 1)[..., None]; stone = ring(turn) * (1 - foot) + (ring(np.full_like(turn, 2.62)) * (1 - side) + ring(np.full_like(turn, -2.62)) * side) * foot
d = far * n / 2; inner, outer = (r - 3) / rim * n / 2, n / 2 - 5; keep('cincin', image(np.dstack([stone, 255 * np.clip(d - inner, 0, 1) * np.clip(outer - d, 0, 1)])), 84); GERBANG['cincin'] = round(inner / (n / 2), 4)
at = lambda y: round((y - 2000) * K + H); keep('atap', wide(image(wall[at(308):at(566)]), 1080), 82); keep('lantai', wide(image(wall[at(1431):at(1800), :, :3]), 1080), 80)
plaster = wall[at(575):at(1420)]; clean = nd.binary_erosion(plaster[..., 3] > 250, iterations=3) & (np.hypot(*(np.mgrid[0:plaster.shape[0], 0:W] - np.array([cy - at(575), cx])[:, None, None])) > 432 * K); soft = lambda a, k: nd.gaussian_filter(a.astype(np.float32), k, mode='nearest')
tone = np.median(plaster[clean][:, :3], 0); share = soft(clean, 46) + .04; low = np.stack([(soft(plaster[..., i] * clean, 46) + tone[i] * .04) / share for i in range(3)], -1) * .5 + tone * .5; grain = nd.gaussian_filter(np.random.default_rng(3).normal(0, 1, plaster.shape[:2]), (1.2, 3.4)); low += (grain / grain.std() * 1.5)[..., None]; keep('dinding', wide(image(np.concatenate([low, low[::-1]])), 620), 70)

# ---- flowers, lanterns and animals, one by one
for name, source, w in [('pohon', 'pohon-0', 900), ('rumpun', 'rumpun-0', 1100), ('teratai-kiri', 'teratai-0', 620), ('teratai-kanan', 'teratai-1', 680), *[(f'awan-{i + 1}', f'awan-{i}', 760) for i in range(3)], *[(f'koi-{i + 1}', f'koi-{i}', 250) for i in range(3)],
                        ('lampion-bulat', 'lampion-0', 300), ('lampion-lonjong', 'lampion-1', 180), ('lampion-istana', 'lampion-2', 290), ('lampion-tiang', 'lampion-3', 330), ('bebek-jantan', 'bebek-0', 420), ('bebek-betina', 'bebek-1', 420),
                        ('sabit', 'sabit-0', 800), ('sabit-kecil', 'sabit-1', 470), ('rangkaian', 'rangkaian-0', 1150), ('pembatas', 'rangkaian-1', 900), ('garis', 'rangkaian-2', 900), ('kuncup', 'satuan-3', 200),
                        ('lambang-gerbang', 'lambang-0', 300), ('lambang-cincin', 'lambang-1', 290), ('lambang-teko', 'lambang-2', 290), ('lambang-angpau', 'lambang-5', 180), ('mega', 'lambang-6', 520), ('sudut', 'lambang-7', 300)]: keep(name, wide(trim(piece(source)), w))
moon = np.asarray(trim(piece('bulan-0')).resize((900, 900), Image.LANCZOS)).astype(np.float32); y, x = np.mgrid[0:900, 0:900]; away = np.hypot(x - 449.5, y - 449.5); moon[..., 3] = 255 * np.clip(449 - away, 0, 1); keep('bulan', image(moon), 80)
door = trim(piece('pintu-0')).resize((1200, 1200), Image.LANCZOS); door.putalpha(Image.fromarray((255 * np.clip(596 - np.hypot(*(np.mgrid[0:1200, 0:1200] - 599.5)), 0, 1)).astype(np.uint8))); keep('pintu', door, 86)
a, b = trim(piece('lambang-3')), trim(piece('lambang-4')); pair = Image.new('RGBA', (a.width + b.width - 8, max(a.height, b.height) + 34)); pair.alpha_composite(a, (0, 0)); pair.alpha_composite(b, (a.width - 8, 34)); keep('lambang-lampion', wide(pair, 240))
for i, name in enumerate(['naik', 'turun', 'layang', 'kanan', 'kiri', 'toleh']): im = trim(piece(f'murai-{i}')); keep(f'murai-{name}', im.resize((round(im.width * .46), round(im.height * .46)), Image.LANCZOS), 82) # one size for all six
# For the pond: open flowers and buds without their stems, seen a little from above, and the leaves they lie on.
for name, source, foot in [('teratai-mekar', 'satuan-0', 317), ('teratai-samping', 'satuan-1', 271), ('teratai-separuh', 'satuan-2', 280)]:
    p = np.asarray(piece(source)).astype(np.float32).copy(); green = p[..., 1] > p[..., 0] + 4; stem = np.zeros(green.shape, bool); middle = p.shape[1] * {'teratai-mekar': .485, 'teratai-samping': .47, 'teratai-separuh': .5}[name]; stem[foot:, round(middle - 34):round(middle + 40)] = True
    lab, m = nd.label((p[..., 3] > 90) & ~(stem & nd.binary_dilation(green, iterations=3))); sizes = nd.sum(np.ones_like(lab), lab, range(1, m + 1)); body = nd.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=1); p[..., 3] *= body & ~(stem & nd.binary_dilation(green, iterations=2)); keep(name, wide(trim(image(p)), 300))
for i, source in enumerate(['satuan-8', 'satuan-9', 'satuan-10']): keep(f'daun-{i + 1}', wide(trim(piece(source)), 300))

# ---- the tree of the story: a crown, two branches that tuck in behind the trunk, and a trunk as long as the story needs
tree = np.asarray(piece('pohon-cerita-0')).astype(np.float32); left, top = 0 - 3, 147 - 3; X = lambda v: v * K - left; Y = lambda v: round(v * K - top)
def part(shape, seed=None):
    m = Image.new('L', (tree.shape[1], tree.shape[0])); ImageDraw.Draw(m).polygon([(X(x), v * K - top) for x, v in shape], fill=255); p = tree.copy(); p[..., 3] *= np.asarray(m) / 255
    if seed: lab, _ = nd.label(p[..., 3] > 60); own = nd.binary_dilation(lab == lab[Y(seed[1]), round(X(seed[0]))], iterations=2); p[..., 3] *= own
    return image(p)
crown = part([(0, 0), (1125, 0), (1125, 748), (0, 748)], (222, 735)); base = np.flatnonzero(np.asarray(crown.getchannel('A'))[Y(742)] > 120); box = crown.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); box = (box[0], box[1], box[2], Y(745)); crown = crown.crop(box); wide_u = 66 # how wide the crown stands on the page, in hundredths of it
unit = wide_u / crown.width; POHON = {'pucuk': wide_u, 'batang': round(float(base[-1] - base[0]) * unit, 2), 'x': round(float((base[0] + base[-1]) / 2 - box[0]) * unit, 2)}; keep('cerita-pucuk', wide(crown, 560))
keep('cerita-dahan', wide(trim(part([(352, 1588), (352, 1690), (900, 1690), (900, 1290), (405, 1290), (396, 1566)], (420, 1590))), 420)); keep('cerita-ranting', wide(trim(part([(268, 1040), (268, 1130), (780, 1130), (780, 810), (400, 810), (352, 1000), (300, 1020)], (380, 1038))), 420))
rows = np.arange(Y(1318), Y(1580)); found = []
for y in rows: line = tree[y - 2:y + 3, :, 3].mean(0) > 120; lab, _ = nd.label(line); runs = [(s.start, s.stop) for s, in nd.find_objects(lab) if s.stop - s.start > 50 and s.start < X(330)]; found.append(min(runs))
found = np.array(found, np.float32); found = np.stack([nd.gaussian_filter1d(nd.median_filter(found[:, i], 31, mode='nearest'), 9, mode='nearest') for i in (0, 1)], 1); mid, thick = found.mean(1), found[:, 1] - found[:, 0]; wave = np.arange(len(rows)) / len(rows) * np.pi; W0 = 60; lebar = 96; xs = (np.arange(lebar)[None] - lebar / 2 - np.sin(wave)[:, None] * 5) * (thick / W0)[:, None] + mid[:, None]
bark = np.stack([nd.map_coordinates(tree[..., i], [np.broadcast_to(rows[:, None], xs.shape), xs], order=1, cval=0) for i in range(4)], -1); bark[..., :3] = bark[..., :3] * .5 + nd.gaussian_filter(bark[..., :3], (34, 1.2, 0), mode='wrap') * .5; rough = nd.gaussian_filter1d(np.random.default_rng(8).normal(0, 1, (2, len(rows))), 5, axis=1); far = np.arange(lebar)[None] - lebar / 2 - np.sin(wave)[:, None] * 5; bark[..., 3] = 255 * np.clip(W0 / 2 + rough[0][:, None] * 5 + far, 0, 1) * np.clip(W0 / 2 + rough[1][:, None] * 5 - far, 0, 1); flip = bark[::-1]
bark = np.concatenate([bark, flip]); im = image(bark); keep('cerita-batang', im.resize((lebar, round(im.height * W0 / float(thick.mean()))), Image.LANCZOS), 84); POHON['kain'] = round(lebar / W0, 3) # the picture is wider than the trunk in it

# ---- backgrounds
for name, quality in [('telaga', 82), ('jembatan', 82), ('sutra', 78)]: keep(name, Image.open(sheet(name)).convert('RGB').resize((1080, 1920), Image.LANCZOS), quality)
cloth = np.asarray(Image.open(sheet('brokat')).convert('RGB')).astype(np.float32)[:1254, :1254]; half = cloth[:627, :627] * .5 + cloth[627:, 627:] * .5; whole = cloth.copy(); fade = 40; ramp = np.linspace(0, 1, fade)[:, None, None]; ramp = ramp * ramp * (3 - 2 * ramp)
def seam(c):
    # Its own period is a little over half the sheet; the best one is looked for, so the pattern meets itself.
    n = c.shape[0]; small = c.mean(-1); best = min(range(600, 660), key=lambda p: float(np.abs(small[:n - p] - small[p:]).mean())); return best
p = seam(cloth); q = seam(cloth.transpose(1, 0, 2)); tile = cloth[:p + fade, :q + fade].copy(); tile[:fade] = tile[p:p + fade] * (1 - ramp) + tile[:fade] * ramp; tile = tile[:p]; tile[:, :fade] = tile[:, q:q + fade] * (1 - ramp.transpose(1, 0, 2)) + tile[:, :fade] * ramp.transpose(1, 0, 2); tile = tile[:, :q]; ground = np.array([90, 15, 28], np.float32); print('brocade repeats after', p, q); keep('brokat', image(ground + (tile - np.median(tile, (0, 1))) * .4), 78)
# The mountains stand before the moon. Their skyline was read by eye and then moved to the nearest drawn outline.
paint = np.asarray(Image.open(sheet('telaga')).convert('L').resize((1125, 2000), Image.LANCZOS)).astype(np.float32); drop = np.abs(nd.gaussian_filter(paint, (1.6, 1), order=(1, 0)))
LINE = [(0, 958), (45, 945), (85, 956), (110, 976), (150, 976), (166, 985), (182, 940), (198, 912), (235, 884), (272, 869), (312, 880), (336, 902), (346, 940), (358, 975), (368, 1002), (400, 984), (430, 988), (456, 1012), (472, 984), (510, 971), (540, 985), (560, 1012), (570, 1048), (584, 1078), (620, 1062), (650, 1047), (690, 1072), (712, 1100), (736, 1096), (770, 1073), (802, 1080), (848, 1088), (872, 1030), (892, 1000), (930, 980), (972, 986), (994, 1012), (1010, 1042), (1050, 1021), (1082, 1022), (1125, 1035)]
guess = np.interp(np.arange(1125), *zip(*LINE)); found = np.array([max(range(int(g) - 14, int(g) + 15), key=lambda y: drop[y, x] - abs(y - g) * .12) for x, g in enumerate(guess)], np.float32); found = nd.gaussian_filter1d(nd.median_filter(found, 9, mode='nearest'), 1.2)
mask = np.clip(np.arange(2000)[:, None] - found[None] + 1, 0, 1); keep('gunung', image(np.dstack([np.full((420, 1125, 3), 255), nd.gaussian_filter(mask, .8)[840:1260] * 255])), 90)

# ---- photos of the demo
def crop(im, w, h, top=.3, zoom=1.0, x=.5):
    r = w / h; cw, ch = (im.width, im.width / r) if im.width / im.height < r else (im.height * r, im.height); cw, ch = cw / zoom, ch / zoom; l, t = (im.width - cw) * x, (im.height - ch) * top; return im.crop((round(l), round(t), round(l + cw), round(t + ch))).resize((w, h), Image.LANCZOS)
photo = lambda name: Image.open(sheet(name)).convert('RGB')
for name, source, how in [('sampul', 'foto-berdua', (1080, 1920)), ('perempuan', 'foto-perempuan', (900, 900, .33, 1.62, .53)), ('lelaki', 'foto-lelaki', (900, 900, .31, 1.62, .5)), ('tawa', 'foto-tawa', (1200, 1200)), ('teh', 'foto-teh', (960, 1200, .6)), ('galeri-tawa', 'foto-tawa', (960, 1200, 1, 1.18, .52)), ('cangkir', 'foto-cangkir', (960, 1200, .5, 1, .5)), ('galeri-berdua', 'foto-berdua', (960, 1200, .78, 1.12)), ('cerita-teh', 'foto-teh', (1000, 750, .42)), ('cerita-cangkir', 'foto-cangkir', (1000, 750, .5))]: keep(f'foto/{name}', crop(photo(source), *how), 80)

# ---- the wind: how far every spot is from the root, walking inside the plant. Red says when it has grown, green how much it sways.
def walk(im, seeds, width=230):
    a = np.asarray(wide(im, width).getchannel('A')).astype(np.float32) / 255; h, w = a.shape; solid = a > .3; cost = np.where(solid, 1., np.where(nd.binary_dilation(solid, iterations=2), 5., 60.)); at = np.arange(h * w).reshape(h, w); rows, cols, data = [], [], []
    for dy, dx, far in ((0, 1, 1), (1, 0, 1), (1, 1, 1.414), (1, -1, 1.414)):
        one = (slice(0, h - dy), slice(max(0, -dx), w - max(0, dx))); two = (slice(dy, h), slice(max(0, dx), w - max(0, -dx))); rows.append(at[one].ravel()); cols.append(at[two].ravel()); data.append(((cost[one] + cost[two]) / 2 * far).ravel())
    y, x = np.mgrid[0:h, 0:w]; start = np.flatnonzero((seeds(x / w, y / h) & solid).ravel()); assert len(start); d = dijkstra(csr_matrix((np.concatenate(data), (np.concatenate(rows), np.concatenate(cols))), (h * w, h * w)), directed=False, indices=start, min_only=True).reshape(h, w)
    d = np.where(solid, np.clip(d / np.percentile(d[solid], 99.5), 0, 1), np.nan); near = nd.distance_transform_edt(np.isnan(d), return_distances=False, return_indices=True); return nd.gaussian_filter(d[tuple(near)], 1.1), (x / w, y / h)
low = lambda x, y: y > .94; begin = lambda x, y: (x < .06) & (y > .5)
ROOTS = {'pohon': low, 'rumpun': lambda x, y: (y > .97) & (x > .12) & (x < .55), 'teratai-kiri': lambda x, y: y > .86, 'teratai-kanan': lambda x, y: y > .84, 'sabit': lambda x, y: np.hypot(x - .3, y - .74) < .07, 'sabit-kecil': lambda x, y: np.hypot(x - .72, y - .5) < .08, 'pita': lambda x, y: y > .95, 'rangkaian': lambda x, y: np.hypot(x - .5, (y - .7) * .3) < .05, 'pembatas': lambda x, y: abs(x - .5) < .05, 'garis': lambda x, y: abs(x - .5) < .05, 'cerita-pucuk': lambda x, y: y > .97, 'cerita-dahan': begin, 'cerita-ranting': begin}
# The border of peonies: from one bush to the same bush further on, so its two ends meet when it lies edge to edge.
band = piece('pita-0'); keep('pita', wide(band.crop((3, 3, band.width - 3, band.height - 4)), 1500), 80)
def wind(name):
    made = {n: im for n, im, _ in jobs}; grown, (x, y) = walk(made[name], ROOTS[name]); sway = nd.gaussian_filter(grown, 5)
    if name == 'pita': sway = nd.gaussian_filter(1 - y, 2)
    return image(np.stack([grown * 255, np.clip(sway - .04, 0, 1) / .96 * 255, grown * 0], -1))
for name in ROOTS: jobs.append((f'angin/{name}', wind(name), None))

with ThreadPoolExecutor(4) as pool: list(pool.map(write, jobs))
text = '// Written by tools/gerbang-bulan/gambar.py: width and height of every piece.\nexport const ATLAS = {\n' + ''.join(f'  {json.dumps(n)}: {json.dumps(v)},\n' for n, v in ATLAS.items()) + '};\n// The round opening in pixels of tembok.webp: its middle and its radius, and how much of cincin.webp is opening.\nexport const GERBANG = ' + json.dumps(GERBANG) + ';\n// The tree of the story, in hundredths of the page: how wide its crown is, where in it the trunk stands and how thick that is.\nexport const POHON = ' + json.dumps(POHON) + ';\n'
(PROJECT / 'src/gerbang-bulan-atlas.js').write_text(text); print(len(ATLAS), 'pieces', round(sum(f.stat().st_size for f in OUT.rglob('*.webp')) / 1e6, 2), 'MB', GERBANG, POHON)
