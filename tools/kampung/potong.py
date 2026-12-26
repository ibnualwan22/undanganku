"""Cuts the seventeen pixel pictures of Kampung Hajatan into the files the map plays with.

    python3 -m venv /tmp/kampung && /tmp/kampung/bin/pip install numpy pillow scipy
    /tmp/kampung/bin/python tools/kampung/potong.py <folder with 01.jpg … 17.jpg> <project folder>

Writes public/assets/kampung/*.webp and src/kampung-atlas.js. The pictures are listed, with their prompts, in docs/assets.md.
One pixel in these files is one "map pixel": the page only ever enlarges them by whole steps, so nothing blurs.
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2]); BLUE = [*range(1, 14), 15, 16, 17]


def key(n):
    """Takes the flat blue away and the blue light it leaves on the edges."""
    c = np.asarray(Image.open(SRC / f'{n:02d}.jpg').convert('RGB')).astype(np.float32); bg = np.median(c[:40].reshape(-1, 3), 0); d = c[..., 2] - np.maximum(c[..., 0], c[..., 1])
    a = 1 - np.clip((d - 18) / ((bg[2] - max(bg[:2])) * .92 - 18), 0, 1); rgb = np.clip((c - (1 - a)[..., None] * bg) / np.maximum(a, .15)[..., None], 0, 255)
    rgb[..., 2] = np.minimum(rgb[..., 2], np.maximum(rgb[..., 0], rgb[..., 1]) * 1.06 + 6); return rgb, a


def pieces(n):
    """Every separate thing on one picture, in reading order: (x, y, rgba)."""
    rgb, a = key(n); m = a > .5; L, _ = nd.label(nd.binary_dilation(m, iterations=5)); out = []
    for i, s in enumerate(nd.find_objects(L)):
        inside = (L[s] == i + 1) & m[s]
        if inside.sum() < 3500: continue
        ys, xs = np.where(inside); y0, x0 = s[0].start + ys.min(), s[1].start + xs.min(); sl = (slice(y0, s[0].start + ys.max() + 1), slice(x0, s[1].start + xs.max() + 1))
        out.append((int(x0), int(y0), np.dstack([rgb[sl], a[sl] * (L[sl] == i + 1) * 255]).astype(np.uint8)))
    out.sort(key=lambda p: (round((p[1] + p[2].shape[0]) / 330), p[0])); return out


def small(arr, s, extra=()):
    """Shrinks to map pixels: averaged colour, hard edge."""
    al = arr[..., 3:].astype(np.float32) / 255; pre = arr[..., :3] * al; h, w = arr.shape[:2]; size = max(1, round(w * s)), max(1, round(h * s))
    f = lambda c: np.asarray(Image.fromarray(c.astype(np.float32)).resize(size, Image.BOX)); A = f(al[..., 0]); rgb = np.dstack([f(pre[..., i]) for i in range(3)]) / np.maximum(A, .01)[..., None]
    return np.dstack([np.clip(rgb, 0, 255), np.where(A > .5, 255, 0)]).astype(np.uint8), [f(e.astype(np.float32)) > .5 for e in extra]


# ---- the six guests who walk: which pixels are headscarf or shirt (1) and which are the second garment (2)
WALK = {'peci': (1, .143), 'kebaya': (2, .148), 'beskap': (3, .150), 'gamis': (4, .148), 'kacamata': (15, .150), 'sanggul': (16, .148)}


def flood(m, x, y):
    L, _ = nd.label(m); yy, xx = np.where(L[max(0, y - 9):y + 9, max(0, x - 9):x + 9] > 0)
    if not len(yy): return np.zeros_like(m)
    i = np.argmin((yy - 9) ** 2 + (xx - 9) ** 2); return L == L[max(0, y - 9) + yy[i], max(0, x - 9) + xx[i]]


def garments(n, i, a):
    c = a[..., :3].astype(np.float32); on = a[..., 3] > 128; r, g, b = c[..., 0], c[..., 1], c[..., 2]; h, w = on.shape; y = np.arange(h)[:, None] / h; x = np.arange(w)[None] / w; lum = c.mean(2); row = i // 3
    m = nd.uniform_filter(lum, 17); sd = np.sqrt(np.maximum(nd.uniform_filter(lum * lum, 17) - m * m, 0))
    hand = on & (r - b > 55) & (r - g > 25) & (r - g < 85) & (r > 165) & (sd < 16) & (y > .55); hand = nd.binary_dilation(nd.binary_opening(hand, iterations=3), iterations=9); side = hand & (np.abs(x - .5) > .24); face = np.zeros_like(on)
    if row < 2:
        fx, fy = (int(w * .5), int(h * .41)) if row == 0 else (int(w * (.80 if i == 3 else .70)), int(h * .385)); s = c[fy - 4:fy + 4, fx - 4:fx + 4].reshape(-1, 3).mean(0)
        face = nd.binary_dilation(nd.binary_fill_holes(nd.binary_closing(np.pad(flood(on & (np.abs(c - s).max(2) < 26), fx, fy), 20), iterations=12)), iterations=4)[20:-20, 20:-20]
    A = B = np.zeros_like(on)
    if n == 1: A = on & (y > .445) & (y < .735) & ~hand & (r - b > 18) & ~((y > .70) & (lum < 70) & (r - b < 30))
    if n == 2: B = on & (r - g > 60) & (b - g > -6) & (y > .42) & (y < .80) & (r > 110); A = on & (r > 150) & (r - b > 45) & (r - g < 115) & ~B & ~face & (y < (.64 if row == 2 else .60)) & ~side & ~((y > .52) & (g - b > 42))
    if n == 3: A = on & (lum < 82) & (r - b < 14) & (lum > 34) & (y > .45) & (y < .80); B = on & (r > 140) & (g < 80) & (y > .5) & (y < .8)
    if n == 4: B = on & (g >= r - 10) & (g - b > 22) & (lum > 45) & (y > .42); A = on & (lum > 120) & (r - g < 45) & (r - b < 100) & (r - b > 8) & ~face & ~B & (y < .72) & ~side & ~((r - g > 30) & (y > .6))
    if n == 15: A = on & (r - g > 45) & (np.abs(g - b) < 34) & (r < 190) & (y > .44) & (y < .80)
    if n == 16: A = on & (g >= r - 4) & (g - b > 16) & (lum > 90) & (y > .44) & (y < .82)
    A = nd.binary_closing(A, iterations=2) & on
    if n in (2, 4): A &= ~face
    return A, B & (~A if n != 3 else True)


def walkers(P):
    CW, CH = 56, 88; sheet = Image.new('RGBA', (CW * 9, CH * len(WALK))); mask = np.zeros((CH * len(WALK), CW * 9), np.uint8); refs = {}
    for r, (name, (n, s)) in enumerate(WALK.items()):
        sums = [[], []]
        for i in range(9):
            a = P[n][i][2]; px, (A, B) = small(a, s, garments(n, i, a)); h, w = px.shape[:2]; xs = np.where(px[:int(h * .36), :, 3].any(0))[0]; mid = (xs[0] + xs[-1] + 1) / 2 + (-1.5 if name == 'sanggul' and i < 3 else 3 if name == 'sanggul' and i < 6 else 0)
            x, y = i * CW + int(np.clip(round(CW / 2 - mid), 0, CW - w)), r * CH + CH - h; sheet.paste(Image.fromarray(px), (x, y)); mask[y:y + h, x:x + w][A] = 1; mask[y:y + h, x:x + w][B] = 2; lum = px[..., :3].mean(2); [q.extend(lum[z]) for q, z in zip(sums, (A, B))]
        refs[name] = [round(float(np.percentile(q, 72))) if q else 0 for q in sums]
    return sheet, mask, dict(w=CW, h=CH, baris=list(WALK), terang=refs)


# ---- everything that stands still: name: (picture, which one, scale)
STILL = {'mempelai-pria': (5, 0, .1), 'mempelai-wanita': (5, 1, .1), 'terima-ibu': (5, 2, .1), 'terima-bapak': (5, 3, .1), 'kiai': (5, 4, .1), 'rewang': (5, 5, .1), 'rebana-1': (6, 0, .135), 'rebana-2': (6, 1, .135), 'rebana-3': (6, 2, .135), 'vokal': (6, 3, .138),
         'bakso': (6, 4, .138), 'dawet': (6, 5, .138), 'bocah': (6, 6, .128), 'gadis': (6, 7, .128), 'pelaminan': (7, 0, .24), 'masjid': (8, 0, .215), 'gapura': (9, 0, .28), 'janur': (9, 1, .26), 'umbul': (9, 2, .20), 'papan': (9, 3, .215), 'meja-tamu': (10, 0, .165), 'galeri': (10, 1, .215), 'meja-kado': (10, 2, .16),
         'penunjuk': (10, 3, .16), 'panggung': (11, 0, .28), 'gubuk-bakso': (11, 1, .205), 'gubuk-dawet': (11, 2, .205), 'pohon': (11, 3, .29), 'joglo': (12, 0, .38), 'dapur': (12, 1, .38), 'kelapa': (12, 2, .34), 'pisang': (12, 3, .28), 'bambu': (12, 4, .33), 'mangga': (12, 5, .34), 'semak': (12, 6, .13), 'pagar': (12, 7, .20),
         'meja': (13, 0, .175), 'kursi': (13, 1, .138), 'kursi-pita': (13, 2, .138), 'becak': (13, 3, .20), 'motor': (13, 4, .185), 'sumur': (13, 5, .18), 'lampu': (13, 6, .18), 'ayam': (13, 7, .10), 'kucing': (13, 8, .10), 'bebek': (13, 9, .10), 'tenda': (17, 0, .36), 'papan-bunga': (17, 1, .20), 'prasmanan': (17, 2, .185), 'seserahan': (17, 3, .16)}


def flat_fields(arr, s, test, least):
    """Finds the blank frames and boards that the page writes on, in map pixels, reading order."""
    c = arr[..., :3].astype(int); m = nd.binary_opening(test(c[..., 0], c[..., 1], c[..., 2]) & (arr[..., 3] > 200), iterations=4); L, _ = nd.label(m); out = [(z[1].start, z[0].start, z[1].stop, z[0].stop) for i, z in enumerate(nd.find_objects(L)) if (L[z] == i + 1).sum() > least]
    out.sort(key=lambda b: (round(b[1] / 90), b[0])); return [[round(b[0] * s), round(b[1] * s), round((b[2] - b[0]) * s), round((b[3] - b[1]) * s)] for b in out]


def places(P):
    got = {}
    for name, (n, i, s) in STILL.items():
        a = P[n][i][2]
        if name == 'tenda':  # the two back poles are drawn behind the guests who stand inside
            back = np.zeros(a.shape[:2], bool); back[310:, 150:770] = True; far = a.copy(); far[~back, 3] = 0; a = a.copy(); a[back, 3] = 0; got['tenda-belakang'] = small(far, s)[0]
        got[name] = small(a, s)[0]
    x = y = shelf = 0; W = 1024; at = {}; pad = 1
    for name in sorted(got, key=lambda k: -got[k].shape[0]):
        h, w = got[name].shape[:2]
        if x + w > W: x, y, shelf = 0, y + shelf + pad, 0
        at[name] = [x, y, w, h]; x += w + pad; shelf = max(shelf, h)
    # small things fall into the gaps of the first shelves
    sheet = Image.new('RGBA', (W, y + shelf)); [sheet.paste(Image.fromarray(got[k]), at[k][:2]) for k in got]; return sheet, at


FACE = {**{k: (n, 0) for k, (n, _) in WALK.items()}, **{k: STILL[k][:2] for k in ('mempelai-pria', 'mempelai-wanita', 'terima-ibu', 'terima-bapak', 'kiai', 'rewang', 'vokal', 'bakso', 'dawet', 'bocah', 'gadis')}}


def faces(P):
    Z = 88; sheet = Image.new('RGBA', (Z * len(FACE), Z)); mask = np.zeros((Z, Z * len(FACE)), np.uint8)
    for k, (name, (n, i)) in enumerate(FACE.items()):
        a = P[n][i][2]; h, w = a.shape[:2]; tall = {5: .50, 6: .62}.get(n, .60); part = a[:int(h * tall)]; s = Z / part.shape[0]; ex = [m[:int(h * tall)] for m in garments(n, 0, a)] if n in (1, 2, 3, 4, 15, 16) else [np.zeros(part.shape[:2], bool)] * 2
        px, (A, B) = small(part, s, ex); pw = px.shape[1]; head = np.where(px[:int(Z * .55), :, 3].any(0))[0]; cx = pw // 2 if n != 6 else int((head[0] + head[-1]) / 2); x0 = max(0, cx - Z // 2); cut = slice(x0, min(pw, x0 + Z)); w2 = cut.stop - cut.start; ox = k * Z + (Z - w2) // 2 if pw <= Z else k * Z + max(0, Z // 2 - cx)
        w2 = min(w2, (k + 1) * Z - ox); px, A, B = px[:, x0:x0 + w2], A[:, x0:x0 + w2], B[:, x0:x0 + w2]; sheet.paste(Image.fromarray(px), (ox, Z - px.shape[0])); mask[Z - px.shape[0]:, ox:ox + w2][A] = 1; mask[Z - px.shape[0]:, ox:ox + w2][B] = 2
    return sheet, mask, dict(z=Z, urut=list(FACE))


# ---- ground: six textures, cut so that they join on every side
def seam(cost):
    """The cheapest path from top to bottom, one column per row."""
    h, w = cost.shape; acc = cost.copy(); 
    for y in range(1, h): p = np.pad(acc[y - 1], 1, constant_values=1e9); acc[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    x = int(acc[-1].argmin()); path = [x]
    for y in range(h - 2, -1, -1): lo = max(0, x - 1); x = lo + int(acc[y, lo:x + 2].argmin()); path.append(x)
    return path[::-1]


def wrap(t, o=26):
    """Joins the right edge to the left one (then bottom to top) along the least visible line."""
    for _ in range(2):
        t = t.astype(np.float32); h, w = t.shape[:2]; left, right = t[:, :o], t[:, w - o:]; path = seam(((left - right) ** 2).sum(2)); out = t[:, o // 2: w - o // 2].copy(); body = t[:, :w - o].copy()
        for y, x in enumerate(path): body[y, :x] = right[y, :x]
        t = body.transpose(1, 0, 2)
    return t.astype(np.uint8)


def grounds():
    T = np.asarray(Image.open(SRC / '14.jpg').convert('RGB')); k = T.shape[1] / 1932
    cut = lambda x0, y0, x1, y1, s: np.asarray(Image.fromarray(T[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)]).resize((round((x1 - x0) * k * s), round((y1 - y0) * k * s)), Image.BOX))
    tiles = {'rumput': wrap(cut(4, 4, 634, 955, .30)), 'tanah': wrap(cut(656, 4, 1276, 955, .30)), 'batu': wrap(cut(1296, 4, 1928, 955, .30), 20), 'bata': wrap(cut(4, 1012, 634, 1886, .30), 14)}
    rice = cut(664, 1078, 1270, 1822, .30); tiles['sawah'] = rice[:rice.shape[0] // 6 * 6]; carpet = cut(1300, 992, 1920, 1880, .20); tiles['karpet'] = carpet
    W = sum(t.shape[1] + 1 for t in tiles.values()); H = max(t.shape[0] for t in tiles.values()); sheet = Image.new('RGB', (W, H)); at = {}; x = 0
    for name, t in tiles.items(): sheet.paste(Image.fromarray(t), (x, 0)); at[name] = [x, 0, t.shape[1], t.shape[0]]; x += t.shape[1] + 1
    return sheet, at


def fewer(im, at, n=96):
    """Gives every piece its own small palette, the way pixel art is painted; it also halves the file."""
    rgba = im.convert('RGBA'); out = Image.new('RGBA', im.size)
    for x, y, w, h in at.values():
        part = rgba.crop((x, y, x + w, y + h)); a = np.asarray(part)[..., 3]; c = np.asarray(part.convert('RGB').quantize(n if w * h > 6000 else n // 2, Image.Quantize.MEDIANCUT, kmeans=2, dither=0).convert('RGB'))
        out.paste(Image.fromarray(np.dstack([c * (a > 0)[..., None], a]).astype(np.uint8)), (x, y))
    return out


def save(im, name): path = OUT / 'public/assets/kampung' / f'{name}.webp'; im.save(path, 'WEBP', lossless=True, quality=80, method=4); return f'{name} {im.size} {path.stat().st_size // 1024} KB'


if __name__ == '__main__':
    with ProcessPoolExecutor(4) as pool: P = dict(zip(BLUE, pool.map(pieces, BLUE)))
    sheet, mask, walk = walkers(P); still, at = places(P); face, fmask, fa = faces(P); ground, tiles = grounds()
    cream = lambda r, g, b: (r > 222) & (g > 205) & (b > 175) & (r - b < 62); n, i, s = STILL['galeri']; frames = flat_fields(P[n][i][2], s, cream, 5000); n, i, s = STILL['papan-bunga']; flower = flat_fields(P[n][i][2], s, cream, 60000)
    print(save(sheet, 'tokoh'), save(Image.fromarray(np.dstack([mask * 100, fz := np.zeros_like(mask), fz])), 'tokoh-topeng'), save(fewer(still, at), 'tempat'), save(face, 'wajah'), save(Image.fromarray(np.dstack([fmask * 100, fz := np.zeros_like(fmask), fz])), 'wajah-topeng'), save(fewer(ground, tiles, 72).convert('RGB'), 'tanah'), sep='\n'); print(frames, flower, walk)
    (OUT / 'src/kampung-atlas.js').write_text('// Written by tools/kampung/potong.py. Where every piece lies in public/assets/kampung/*.webp, in map pixels.\nexport const TOKOH = %s;\nexport const TEMPAT = %s;\nexport const WAJAH = %s;\nexport const TANAH = %s;\nexport const BINGKAI = %s;\nexport const PAPAN_BUNGA = %s;\n' % tuple(json.dumps(v, separators=(',', ':')) for v in (walk, at, fa, tiles, frames, flower[0])))
