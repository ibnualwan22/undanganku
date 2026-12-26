"""Cuts the seventeen pixel pictures of Pesta Istana into the files the map plays with.

    /tmp/kampung/bin/python tools/istana/potong.py <folder with 01.jpg … 17.jpg> <project folder>

Same idea and same helpers as tools/kampung/potong.py; these pictures stand on magenta instead of blue.
Writes public/assets/istana/*.webp and src/istana-atlas.js. The prompts are in docs/assets.md.
"""
import importlib.util, json, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

spec = importlib.util.spec_from_file_location('kampung_potong', Path(__file__).parents[1] / 'kampung/potong.py'); dasar = importlib.util.module_from_spec(spec); spec.loader.exec_module(dasar)
small, flood, flat_fields, wrap, fewer = dasar.small, dasar.flood, dasar.flat_fields, dasar.wrap, dasar.fewer
SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2]); PICTURES = range(1, 17)

# Small crosses on spires, windows and crowns do not belong on this invitation: [picture, box, what covers it]
MAGENTA = (255, 0, 255)
COVER = [(9, (990, 473, 1059, 498), MAGENTA), (9, (1010, 530, 1040, 565), (34, 0)), (9, (662, 492, 681, 517), (21, 0)), (9, (1636, 1367, 1674, 1405), 'amber'), (9, (368, 1367, 406, 1405), 'amber'),
         (14, (1519, 1100, 1553, 1131), MAGENTA), (16, (471, 750, 499, 777), MAGENTA)]
SOFT = {13, 14, 15, 16}  # pictures with glowing lamps or smoke: the glow is painted by the page, not cut out


def picture(n):
    c = np.asarray(Image.open(SRC / f'{n:02d}.jpg').convert('RGB')).copy()
    for m, (x0, y0, x1, y1), how in COVER:
        if m != n: continue
        if how == 'amber':
            yy, xx = np.mgrid[y0:y1, x0:x1]; r = np.hypot(yy - (y0 + y1 - 1) / 2, xx - (x0 + x1 - 1) / 2); part = c[y0:y1, x0:x1]; part[r < 18] = (226, 156, 62); part[(r < 18) & (np.abs((xx + yy) % 12 - 6) < 1.2)] = (150, 92, 42)
        elif len(how) == 2: c[y0:y1, x0:x1] = c[y0 + how[1]:y1 + how[1], x0 + how[0]:x1 + how[0]]
        else: c[y0:y1, x0:x1] = how
    return c


def key(n):
    """Takes the flat magenta away, and the pink it leaves on edges, veils and water."""
    c = picture(n).astype(np.float32); bg = np.median(c[:40].reshape(-1, 3), 0); d = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; full = min(bg[0], bg[2]) - bg[1]
    a = 1 - np.clip((d - 34) / (full * (.22 if n in SOFT else .9) - 34), 0, 1); rgb = np.clip((c - (1 - a)[..., None] * bg) / np.maximum(a, .15)[..., None], 0, 255)
    pink = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 6); rgb[..., 0] -= pink; rgb[..., 2] -= pink; return rgb, a


def pieces(n):
    rgb, a = key(n); m = a > .5; L, _ = nd.label(nd.binary_dilation(m, iterations=5)); out = []
    for i, s in enumerate(nd.find_objects(L)):
        inside = (L[s] == i + 1) & m[s]
        if inside.sum() < 9000: continue
        ys, xs = np.where(inside); y0, x0 = s[0].start + ys.min(), s[1].start + xs.min(); sl = (slice(y0, s[0].start + ys.max() + 1), slice(x0, s[1].start + xs.max() + 1))
        out.append((int(x0), int(y0), np.dstack([rgb[sl], a[sl] * (L[sl] == i + 1) * 255]).astype(np.uint8)))
    step = {7: 2000, 8: 720, 15: 1050}.get(n, 330 if n != 16 else 0)
    out.sort(key=(lambda p: (round((p[1] + p[2].shape[0]) / step), p[0])) if step else lambda p: (0 if p[1] < 400 else 1 if p[1] < 900 else 2, p[0])); return out


# ---- the six guests who walk
WALK = {'bangsawan': (1, .149), 'putri': (2, .149), 'sepuh': (3, .147), 'ibunda': (4, .148), 'ksatria': (5, .148), 'jelita': (6, .147)}


def garments(n, i, a):
    """Which pixels are the first cloth (1) and which the second (2)."""
    c = a[..., :3].astype(np.float32); on = a[..., 3] > 128; r, g, b = c[..., 0], c[..., 1], c[..., 2]; h, w = on.shape; y = np.arange(h)[:, None] / h; lum = c.mean(2); no = np.zeros_like(on)
    if n == 1: A, B = on & (b - r > 38) & (y > .4), no
    if n == 2: A, B = on & (g - r > 14) & (b > r) & (y > .42), on & (r > 150) & (r - b < 62) & (r - g < 26) & (y < .62)
    if n == 3: A, B = on & (r - g > 48) & (np.abs(g - b) < 26) & (g < 70) & (y > .46), no
    if n == 4: A, B = on & (b - r > 8) & (y > .46), on & (r > 150) & (r - b < 62) & (r - g < 26) & (y < .74)
    if n == 5: A, B = on & (r - g > 62) & (np.abs(g - b) < 34) & (g < 90) & (y > .46), no
    if n == 6: A, B = on & (g - r > 26) & (b - r > 20) & (y > .42), no
    A = nd.binary_opening(A, iterations=1); B = nd.binary_opening(B, iterations=2); L, k = nd.label(B)
    if k: B = np.isin(L, 1 + np.where(nd.sum(B, L, range(1, k + 1)) > 700)[0])  # the white of an eye is no cloth
    return A, B & ~A


def walkers(P):
    CW, CH = 56, 88; sheet = Image.new('RGBA', (CW * 9, CH * len(WALK))); mask = np.zeros((CH * len(WALK), CW * 9), np.uint8); refs = {}
    for r, (name, (n, s)) in enumerate(WALK.items()):
        sums = [[], []]
        for i in range(9):
            a = P[n][i][2]; px, (A, B) = small(a, s, garments(n, i, a)); h, w = px.shape[:2]; xs = np.where(px[int(h * .12):int(h * .36), :, 3].any(0))[0]; mid = (xs[0] + xs[-1] + 1) / 2 + (3 if name == 'jelita' and 2 < i < 6 else 0)
            x, y = i * CW + int(np.clip(round(CW / 2 - mid), 0, CW - w)), r * CH + CH - h; sheet.paste(Image.fromarray(px), (x, y)); mask[y:y + h, x:x + w][A] = 1; mask[y:y + h, x:x + w][B] = 2; lum = px[..., :3].mean(2); [q.extend(lum[z]) for q, z in zip(sums, (A, B))]
        refs[name] = [round(float(np.percentile(q, 72))) if q else 0 for q in sums]
    return sheet, mask, dict(w=CW, h=CH, baris=list(WALK), terang=refs)


# ---- everything that stands still: name: (picture, which one, scale)
STILL = {'pangeran': (7, 0, .096), 'putri-hijab': (7, 1, .096), 'putri-rambut': (7, 2, .096), 'juru-tulis': (7, 3, .096), 'dayang': (7, 4, .096), 'penghulu': (7, 5, .096),
         'pengawal': (8, 0, .148), 'terompet': (8, 1, .148), 'harpa': (8, 2, .148), 'biola': (8, 3, .148), 'gambus': (8, 4, .148), 'koki': (8, 5, .142), 'bocah': (8, 6, .132), 'gadis': (8, 7, .130),
         'kastel': (9, 0, .31), 'masjid': (10, 0, .24), 'gerbang': (11, 0, .36), 'panji': (11, 1, .20), 'maklumat': (11, 2, .225), 'lengkung': (11, 3, .26), 'meja-tulis': (12, 0, .17), 'galeri': (12, 1, .225), 'peti': (12, 2, .165), 'dongeng': (12, 3, .20),
         'paviliun': (13, 0, .38), 'pohon': (13, 1, .30), 'mancur': (13, 2, .24), 'kue': (13, 3, .155), 'tenda': (14, 0, .36), 'jamuan': (14, 1, .185), 'gerobak': (14, 2, .20), 'papan-bunga': (14, 3, .20),
         'rumah': (15, 0, .44), 'menara': (15, 1, .40), 'cemara': (15, 2, .31), 'ek': (15, 3, .37), 'topiari': (15, 4, .155), 'mawar': (15, 5, .15), 'pagar': (15, 6, .20), 'balustrade': (15, 7, .20),
         'meja': (16, 0, .175), 'kursi': (16, 1, .132), 'kursi-balik': (16, 2, .132), 'zirah': (16, 3, .17), 'kereta': (16, 4, .24), 'lampu': (16, 5, .18), 'angsa': (16, 6, .125), 'kucing': (16, 7, .10), 'naga-atas': (16, 8, .17), 'naga-bawah': (16, 9, .17)}


def wall():
    """A stretch of castle wall in the stones of the gate; three of its merlons fill its width, so pieces join."""
    W, H, P = 96, 86, 32; rng = np.random.default_rng(4); im = np.zeros((H, W, 4), np.uint8); ink, mortar, light = (96, 70, 62), (196, 178, 148), (246, 238, 216); stones = [(228, 216, 188), (234, 223, 196), (222, 208, 178), (238, 228, 203)]
    box = lambda x0, y0, x1, y1, c: im.__setitem__((slice(y0, y1), slice(max(0, x0), min(W, x1))), (*c, 255))
    box(0, 13, W, H, stones[1])
    for k in range(3): x = k * P + 6; box(x, 0, x + 20, 14, stones[3]); box(x, 0, x + 20, 1, ink); box(x + 1, 1, x + 19, 3, light); box(x, 0, x + 1, 14, ink); box(x + 19, 0, x + 20, 14, ink); box(x + 16, 3, x + 19, 13, stones[2])
    for k in range(-1, 3): x = k * P + 26; box(x, 13, x + 12, 14, ink); box(x + 1, 14, x + 11, 16, light)
    for row, y in enumerate(range(16, H, 9)):
        for x in range(-16 + row % 2 * 8, W + 16, 16):
            c = stones[(rng.integers(4))]
            for xx in range(x, x + 16): box(xx % W, y, xx % W + 1, min(H, y + 9), c)
            for xx in range(x, x + 15): box(xx % W, y, xx % W + 1, y + 1, tuple(min(255, v + 9) for v in c))
            box(x % W, y, x % W + 1, min(H, y + 9), mortar)
        box(0, min(H - 1, y + 8), W, min(H, y + 9), mortar)
    box(0, 27, W, 28, ink); box(0, 28, W, 31, light); box(0, 31, W, 32, ink)
    for x in range(0, W, 12): box(x, 32, x + 12, 38, (176, 156, 130)); box(x + 2, 32, x + 9, 37, stones[1]); box(x + 2, 37, x + 9, 38, ink); box(x + 2, 32, x + 3, 37, light)
    for y in range(H - 14, H): im[y, :, :3] = (im[y, :, :3] * (1 - .022 * (y - H + 15))).astype(np.uint8)
    im[H - 1, :, :3] = ink; return im


def places(P):
    got = {}
    for name, (n, i, s) in STILL.items():
        a = P[n][i][2]
        if name == 'kereta':  # what one sees through the coach windows is its dark inside, not the meadow
            hole = (a[..., 3] < 128); hole[:, :200] = hole[:, 600:] = False; hole[:175] = hole[385:] = False; a = a.copy(); a[hole] = (104, 78, 84, 255)
        if name in ('ek', 'cemara', 'menara', 'mawar'):  # no patch of bare earth under what grows on grass
            h = a.shape[0]; c = a[..., :3].astype(int); earth = (c[..., 0] - c[..., 2] > 22) & (c[..., 0] - c[..., 1] > 12) & (c.sum(2) > (330 if name != 'mawar' else 250)) & (np.arange(h)[:, None] > h * (.965 if name == 'menara' else .93)); earth[:, a.shape[1] // 2 - 60:a.shape[1] // 2 + 60] &= name != 'menara'; a = a.copy(); a[nd.binary_dilation(earth, iterations=2) & (c[..., 0] >= c[..., 1] - 4), 3] = 0
        if name == 'tenda':  # roof and front poles are drawn over the feast, floor and back poles under it
            front = np.zeros(a.shape[:2], bool); front[:452] = True
            for x0, x1 in ((0, 50), (232, 274), (620, 662), (838, 890)): front[:742, x0:x1] = True
            under = a.copy(); under[:330, :, 3] = 0; a = a.copy(); a[~front, 3] = 0; got['tenda-lantai'] = small(under, s)[0]
        got[name] = small(a, s)[0]
    got['tembok'] = wall()
    x = y = shelf = 0; W = 1024; at = {}; pad = 1; rest = sorted(got, key=lambda k: -got[k].shape[0])
    while rest:  # a shelf takes the tallest piece, then whatever still fits beside it
        fit = next((k for k in rest if x + got[k].shape[1] <= W), None)
        if fit is None: x, y, shelf = 0, y + shelf + pad, 0; continue
        rest.remove(fit); h, w = got[fit].shape[:2]; at[fit] = [x, y, w, h]; x += w + pad; shelf = max(shelf, h)
    sheet = Image.new('RGBA', (W, y + shelf)); [sheet.paste(Image.fromarray(got[k]), tuple(at[k][:2])) for k in got]; return sheet, at


# ---- portraits: the head and shoulders of everybody who talks; (picture, which one, square in that piece: x, y, side)
FACE = {**{k: (n, 0, None) for k, (n, _) in WALK.items()}, **{k: (*STILL[k][:2], None) for k in ('pangeran', 'putri-hijab', 'putri-rambut', 'juru-tulis', 'dayang', 'penghulu')},
        'pengawal': (8, 0, (132, 60, 290)), 'terompet': (8, 1, (0, 0, 290)), 'harpa': (8, 2, (150, 0, 290)), 'biola': (8, 3, (0, 0, 290)), 'gambus': (8, 4, (8, 0, 290)), 'koki': (8, 5, (0, 0, 310)), 'bocah': (8, 6, (46, 0, 280)), 'gadis': (8, 7, (44, 0, 280)),
        'naga': (16, 8, (180, 10, 230)), 'kucing': (16, 7, (0, 0, 235)), 'angsa': (16, 6, (0, 0, 235))}


def faces(P):
    Z = 88; sheet = Image.new('RGBA', (Z * len(FACE), Z)); mask = np.zeros((Z, Z * len(FACE)), np.uint8)
    for k, (name, (n, i, box)) in enumerate(FACE.items()):
        a = P[n][i][2]; h, w = a.shape[:2]
        if box is None: side = round(h * (.60 if n < 7 else .52)); box = ((w - side) // 2, 0, side)
        x0, y0, side = box; big = np.zeros((side, side, 4), np.uint8); ex = garments(n, 0, a) if n < 7 else [np.zeros((h, w), bool)] * 2; bex = [np.zeros((side, side), bool) for _ in ex]; sx, sy = max(0, x0), max(0, y0); ex_x, ex_y = min(w, x0 + side), min(h, y0 + side)
        big[sy - y0:ex_y - y0, sx - x0:ex_x - x0] = a[sy:ex_y, sx:ex_x]
        for q, z in zip(bex, ex): q[sy - y0:ex_y - y0, sx - x0:ex_x - x0] = z[sy:ex_y, sx:ex_x]
        px, (A, B) = small(big, Z / side, bex); sheet.paste(Image.fromarray(px), (k * Z, 0)); mask[:, k * Z:k * Z + Z][A] = 1; mask[:, k * Z:k * Z + Z][B] = 2
    return sheet, mask, dict(z=Z, urut=list(FACE))


def grounds():
    T = np.asarray(Image.open(SRC / '17.jpg').convert('RGB')); fit = lambda t, w, h: np.asarray(Image.fromarray(t).resize((w, h), Image.BOX)); cut = lambda x0, y0, x1, y1, s: fit(T[y0:y1, x0:x1], round((x1 - x0) * s), round((y1 - y0) * s))
    water = T[1034:2044, 694:1354].astype(np.float32); calm = nd.gaussian_filter1d(np.median(water, 1), 60, axis=0)[:, None]; water = np.clip(water - calm + np.array([44, 106, 178]), 0, 255).astype(np.uint8)
    red = T[1034:2046, 1372:2046]; g = red.astype(np.float32).mean(2); best = min(range(130, 190), key=lambda p: np.abs(g[:-p * 5] - g[p * 5:]).mean()); red = np.clip(red[40:40 + best * 5] * np.array([1.12, 1.12, 1.0]), 0, 255).astype(np.uint8)
    edge, tall = 192, round(best * 4 * 134 / red.shape[1]); half = lambda t: np.vstack([fit(t[:best * 4], 22, tall // 2)] * 2); carpet = np.hstack([half(red[:, :edge]), fit(red[:, edge:-edge], 90, tall // 2 * 2)[: tall // 2 * 2], half(red[:, -edge:])])
    tiles = {'rumput': wrap(cut(4, 4, 673, 1014, .30)), 'pasir': wrap(cut(694, 4, 1354, 1014, .30)), 'batu': wrap(cut(1374, 4, 2044, 1014, .28), 20), 'marmer': fit(T[1193:1875, 169:510], 52, 104), 'air': wrap(fit(water, 198, 303)), 'karpet': carpet}
    W = sum(t.shape[1] + 1 for t in tiles.values()); H = max(t.shape[0] for t in tiles.values()); sheet = Image.new('RGB', (W, H)); at = {}; x = 0
    for name, t in tiles.items(): sheet.paste(Image.fromarray(t), (x, 0)); at[name] = [x, 0, t.shape[1], t.shape[0]]; x += t.shape[1] + 1
    return sheet, at


def save(im, name): path = OUT / 'public/assets/istana' / f'{name}.webp'; path.parent.mkdir(parents=True, exist_ok=True); im.save(path, 'WEBP', lossless=True, quality=80, method=4); return f'{name} {im.size} {path.stat().st_size // 1024} KB'
def topeng(m): z = np.zeros_like(m); return Image.fromarray(np.dstack([m * 100, z, z]))


if __name__ == '__main__':
    with ProcessPoolExecutor(4) as pool: P = dict(zip(PICTURES, pool.map(pieces, PICTURES)))
    print({n: len(p) for n, p in P.items()}); sheet, mask, walk = walkers(P); still, at = places(P); face, fmask, fa = faces(P); ground, tiles = grounds()
    cream = lambda r, g, b: (r > 226) & (g > 212) & (b > 180) & (r - b < 66)
    field = lambda name, test, least: flat_fields(P[STILL[name][0]][STILL[name][1]][2], STILL[name][2], test, least)
    frames, notice, flower, book = field('galeri', cream, 6000), field('maklumat', lambda r, g, b: (r > 215) & (g > 190) & (b > 140), 20000), field('papan-bunga', cream, 60000), field('dongeng', lambda r, g, b: (r > 215) & (g > 195) & (b > 150), 30000)
    sign = field('gerbang', lambda r, g, b: (r > 130) & (r - b > 50) & (r < 200) & (g < 140), 4000); print(frames, notice, flower, book, sign, walk, sep='\n')
    print(save(sheet, 'tokoh'), save(topeng(mask), 'tokoh-topeng'), save(fewer(still, at), 'tempat'), save(face, 'wajah'), save(topeng(fmask), 'wajah-topeng'), save(fewer(ground, tiles, 72).convert('RGB'), 'tanah'), sep='\n')
    (OUT / 'src/istana-atlas.js').write_text('// Written by tools/istana/potong.py. Where every piece lies in public/assets/istana/*.webp, in map pixels.\n' + ''.join(f'export const {k} = {json.dumps(v, separators=(",", ":"))};\n' for k, v in dict(TOKOH=walk, TEMPAT=at, WAJAH=fa, TANAH=tiles, BINGKAI=frames, PERKAMEN=notice[0], PAPAN_BUNGA=flower[0], BUKU=book, PAPAN_NAMA=sign[0] if sign else None).items()))
