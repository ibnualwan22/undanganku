"""Packs the pieces of Satu Kain for the web: python kemas.py <clean sheets> <motif of the client> <raw sheets> <project> [part ...]

Pieces that are drawn on screen get two companions, like in tools/truntum/kemas.py: `-garis` is the outline,
`-waktu` tells when every spot is reached (red: outline, green and blue: colour)."""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
sys.dont_write_bytecode = True
from importlib.util import spec_from_file_location, module_from_spec
spec = spec_from_file_location('truntum_kemas', Path(__file__).resolve().parents[1] / 'truntum/kemas.py'); truntum = module_from_spec(spec); spec.loader.exec_module(truntum); outline, arrival = truntum.outline, truntum.arrival

NAVY, NILA, ABU, EMAS, LAV = (4, 22, 89), (21, 13, 168), (230, 230, 230), (235, 174, 7), (207, 214, 234)
rng = np.random.default_rng(16)
fit = lambda im, w: im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
unit = lambda a: (a - a.min()) / max(1e-6, np.ptp(a))
def grain(h, w, soft=5):
    g = nd.gaussian_filter(rng.random((h, w)), soft); return (g - g.mean()) / g.std()
def parts(im, reach=3, least=60):
    a = np.asarray(im)[..., 3] > 127; lab, n = nd.label(nd.binary_dilation(a, iterations=reach) if reach else a); size = nd.sum(a, lab, range(1, n + 1)); return a, np.where(a, lab, 0), n, size
def crop(im, box=None, pad=3):
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 40); l, t, r, b = max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad), min(im.height, ys.max() + pad); return im.crop((l, t, r, b))
def pieces(sheet, reach, least=2500):
    """The separate drawings of one sheet, row by row."""
    p = np.asarray(sheet).copy(); a = p[..., 3] > 127; lab, n = nd.label(nd.binary_dilation(a, iterations=reach)); size = nd.sum(a, lab, range(1, n + 1)); out = []
    for i, box in enumerate(nd.find_objects(lab)):
        if size[i] < least: continue
        q = p[box].copy(); q[..., 3] = np.where(lab[box] == i + 1, q[..., 3], 0); out.append((round(box[0].start / (sheet.height / 5)), box[1].start, crop(Image.fromarray(q)), box))
    return [(im, box) for _, _, im, box in sorted(out, key=lambda o: o[:2])]
def wax(im, by, colour=LAV, only=None):
    """The line of bare cloth that wax leaves around a shape, so that indigo stays readable on indigo."""
    p = np.asarray(im).astype(np.float32); a = p[..., 3] / 255; src = a if only is None else a * only
    far = nd.distance_transform_edt(src < .5); rim = np.clip(by + .5 - far, 0, 1) * (1 - a); alpha = np.clip(a + rim, 0, 1)
    rgb = (p[..., :3] * a[..., None] + np.array(colour, np.float32) * rim[..., None]) / np.maximum(alpha, 1e-3)[..., None]
    return Image.fromarray(np.dstack([rgb, alpha * 255]).round().clip(0, 255).astype(np.uint8))

class Out:
    def __init__(self, folder): self.at = folder; folder.mkdir(parents=True, exist_ok=True)
    def plain(self, name, im, width, q=70):
        im = fit(im, width) if width else im; im.save(self.at / f'{name}.webp', quality=q, alpha_quality=62, method=6); return im
    def drawn(self, name, im, width, when, q=70, line=None, fine=.8):
        """`when(small)` gives the two arrival maps, both 0..1, for the picture at the size of the map."""
        im = self.plain(name, im, width, q); strokes = outline(im) if line is None else line(im)
        Image.fromarray((strokes * 255).astype(np.uint8)).resize((round(im.width * fine), round(im.height * fine)), Image.LANCZOS).save(self.at / f'{name}-garis.webp', quality=48, method=6)
        w = min(230, max(120, im.width // 4)); small = im.resize((w, round(im.height * w / im.width)), Image.BOX); first, dye = when(small, strokes)
        self.maps(name, first, dye)
    def maps(self, name, first, dye):
        both = np.clip(dye, 0, 1) * 254; whole = np.floor(both)
        Image.fromarray(np.dstack([np.clip(first, 0, 1) * 255, whole, (both - whole) * 255]).round().astype(np.uint8)).save(self.at / f'{name}-waktu.webp', lossless=True, method=6)

def spread(time, inside):
    known = np.sort(time[inside]); return .55 * np.searchsorted(known, time) / len(known) + .45 * np.clip(time / known[-1], 0, 1)

# ---- the flower of the client: one petal first, then the other three, then the dye from the middle, and the star at the very end
def petal_paths(im):
    """Where the tip of the canting is while it draws the first petal, in hundredths of the picture."""
    a = np.asarray(im)[..., 3] > 127; n = a.shape[0]; quarter = a.copy(); quarter[n // 2:] = False; quarter[:, :n // 2] = False
    yy, xx = np.mgrid[:n, :n]; quarter &= np.hypot(yy - n / 2, xx - n / 2) > n * .19; cy, cx = nd.center_of_mass(nd.binary_fill_holes(quarter)); ys, xs = np.where(quarter); ang = (np.arctan2(ys - cy, xs - cx) - np.arctan2(n / 2 - cy, n / 2 - cx)) % (2 * np.pi); far = np.hypot(ys - cy, xs - cx); path = []
    for t in np.linspace(0, 1, 49):
        near = np.abs((ang - t * 2 * np.pi + np.pi) % (2 * np.pi) - np.pi) < .07; k = np.argmax(np.where(near, far, -1)); path.append((xs[k] / n * 100, ys[k] / n * 100))
    path = np.array(path); soft = nd.uniform_filter1d(path, 3, axis=0, mode='nearest'); return (cx / n, cy / n), [[round(float(x), 1), round(float(y), 1)] for x, y in soft]
def flower_times(centre):
    def when(small, strokes):
        n = small.width; yy, xx = np.mgrid[:n, :n] / (n - 1.); u, v = xx - .5, yy - .5; first = np.zeros((n, n)); cx, cy = centre[0] - .5, centre[1] - .5
        for sx, sy in ((1, -1), (-1, -1), (1, 1), (-1, 1)):
            here = (np.sign(u + 1e-9) == sx) & (np.sign(v + 1e-9) == sy); x, y = u * sx, -v * sy   # folded onto the upper right petal
            turn = ((np.arctan2(-(y - (-cy)), x - cx) - np.arctan2(-cy, -cx)) % (2 * np.pi)) / (2 * np.pi); first[here] = (turn * .5 if (sx, sy) == (1, -1) else .5 + turn * .44)[here]
        r = np.hypot(u, v); p = np.asarray(small).astype(int); star = (p[..., 0] - p[..., 2] > 60) & (r < .2); first[star] = .93 + .07 * unit(r)[star]
        dye = unit(r + .035 * grain(n, n, 6)) * .84; dye[star] = .87 + .13 * (r / .2)[star]; return first, dye
    return when

# ---- the tree: up the trunk, along every branch, and each blossom opens once its branch has arrived
def tree_times(small, strokes):
    a, lab, n, size = parts(small, 0); h, w = a.shape; trunk = lab == 1 + int(np.argmax(size)); cost = np.where(trunk, 1., 60.); seeds = [int((h - 2) * w + x) for x in np.where(trunk[h - 2])[0]]
    grown = arrival_raw(cost, seeds); reach = grown[trunk].max(); grown = grown / reach; first = np.where(trunk, grown, 0); dye = np.where(trunk, .06 + grown * .66, 0)
    _, (iy, ix) = nd.distance_transform_edt(~trunk, return_indices=True); far = nd.distance_transform_edt(~trunk) / w
    groups, m = nd.label(nd.binary_dilation(a & ~trunk, iterations=1) & ~trunk); yy, xx = np.mgrid[:h, :w]
    for i, box in enumerate(nd.find_objects(groups)):
        here = groups[box] == i + 1; cy, cx = nd.center_of_mass(groups == i + 1); cy, cx = int(cy), int(cx); at = grown[iy[cy, cx], ix[cy, cx]] * .78 + far[cy, cx] * 1.1 + rng.random() * .05; r = np.hypot(yy[box] - cy, xx[box] - cx); r = r / max(r[here].max(), 1)
        first[box] = np.where(here, np.clip(at + r * .05, 0, 1), first[box]); dye[box] = np.where(here, np.clip(.16 + at * .72 + r * .12, 0, 1), dye[box])
    # Spots between the pieces take the value of their nearest piece, so soft rims follow.
    known = trunk | (groups > 0); _, (iy, ix) = nd.distance_transform_edt(~known, return_indices=True); return first[iy, ix], unit(dye[iy, ix])
def arrival_raw(cost, seeds):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra
    h, w = cost.shape; index = np.arange(h * w).reshape(h, w); rows, cols, weights = [], [], []
    for dy, dx, far in ((0, 1, 1), (1, 0, 1), (1, 1, 1.414), (1, -1, 1.414)):
        a = (slice(0, h - dy), slice(max(0, -dx), w - max(0, dx))); b = (slice(dy, h), slice(max(0, dx), w - max(0, -dx))); rows.append(index[a].ravel()); cols.append(index[b].ravel()); weights.append((far * (cost[a] + cost[b]) / 2).ravel())
    return dijkstra(coo_matrix((np.concatenate(weights), (np.concatenate(rows), np.concatenate(cols))), shape=(h * w, h * w)).tocsr(), directed=False, indices=seeds, min_only=True).reshape(h, w)

def burst_times(small, strokes):
    h, w = small.height, small.width; yy, xx = np.mgrid[:h, :w]; r = np.hypot((yy - h / 2) / h, (xx - w / 2) / w) * 2; r = np.clip(r / r[np.asarray(small)[..., 3] > 60].max(), 0, 1); return r ** 1.15, r
seeds = lambda *spots: lambda small, strokes: soak(small, strokes, spots)
def soak(small, strokes, spots):
    """Outline and dye both start at `spots`: quick along a drawn line, held back by it when the colour comes."""
    w, h = small.size; line = np.clip(np.asarray(Image.fromarray((strokes * 255).astype(np.uint8)).resize((w, h), Image.BOX)) / 255. * 2.2, 0, 1); inside = np.asarray(small)[..., 3] > 70; at = []
    for x, y in spots: at.append(int(np.argmin(np.where(inside, (np.arange(w)[None] - x * (w - 1)) ** 2 + (np.arange(h)[:, None] - y * (h - 1)) ** 2, 1e9))))
    first = arrival(1 / (.12 + line) + (1 - inside) * 9, inside, at); dye = arrival(np.clip(1 + .25 * grain(h, w, 2.2), .4, 2) * (1 + 4 * line) + (1 - inside) * 5, inside, at); return first, unit(np.clip(.7 * dye + .3 * first, 0, 1))

def disc(emblem, n=560):
    """The emblem of the client on a full moon."""
    yy, xx = np.mgrid[:n, :n]; r = np.hypot(yy - n / 2 + .5, xx - n / 2 + .5); a = np.clip(n / 2 - 5 - r, 0, 1); e = emblem.resize((round(n * .985),) * 2, Image.LANCZOS).getchannel('A'); m = Image.new('L', (n, n)); m.paste(e, ((n - e.width) // 2,) * 2); k = np.asarray(m)[..., None] / 255. * (r < n / 2 - 12)[..., None]
    return Image.fromarray(np.dstack([np.array(EMAS) * (1 - k) + np.array(NAVY) * k, a * 255]).round().astype(np.uint8))

def weave(sheet, box, tint, depth, n=640):
    """A tile of real cloth: only the threads of the photograph stay, the colour is the one of the palette."""
    g = np.asarray(sheet.convert('L').crop(box)).astype(np.float32); g = g - nd.gaussian_filter(g, 26); g /= g.std(); m = n // 6; t = g[:n + m, :n + m].copy(); k = np.linspace(0, 1, m)
    t[:m] = t[:m] * k[:, None] + t[n:n + m] * (1 - k[:, None]); t = t[:n]; t[:, :m] = t[:, :m] * k[None] + t[:, n:n + m] * (1 - k[None]); t = np.clip(t[:, :n], -2.6, 2.6)
    return Image.fromarray((np.array(tint, np.float32) + t[..., None] * np.array(depth, np.float32)).round().clip(0, 255).astype(np.uint8))

def dyed_edge(sheet, width=1200):
    """The rim of the dye as the photograph shows it: clear cloth above, the first pale blue, then navy that fades into the tile below."""
    im = fit(sheet.convert('RGB'), width); c = np.asarray(im).astype(np.float32); h = c.shape[0]; top = c[:int(h * .42)].reshape(-1, 3).mean(0); low = c[int(h * .62):int(h * .8)].reshape(-1, 3).mean(0); d = low - top
    a = np.clip(((c - top) @ d) / (d @ d), 0, 1); a = np.clip((nd.gaussian_filter(a, .7) - .1) / .8, 0, 1); y0 = int(np.argmax(a.mean(1) > .02)) - 8; a = a[y0:y0 + round(width * .3)]; H = a.shape[0]; pale = np.array((104, 140, 214), np.float32); rgb = pale + (np.array(NAVY, np.float32) - pale) * np.clip((a - .35) / .5, 0, 1)[..., None] ** .8
    y = np.arange(H) / H; a = a * np.clip((1 - y) / .28, 0, 1)[:, None]; return Image.fromarray(np.dstack([rgb, a * 255]).round().clip(0, 255).astype(np.uint8))

def road(motif, w=1080):
    """The cloth of the client rolled out towards one star. src/satu-kain.js knows the same curve."""
    K = 3; W, H = 780 * K, 918 * K; S = (np.arange(H) + .5)[:, None] / H; UJ = .085
    def tile(s=1024):
        c = Image.new('RGB', (s, s), (240, 241, 243)); b = motif['bunga-l'].resize((int(s * .95),) * 2, Image.LANCZOS); o = (s - b.width) // 2; c.paste(b, (o, o), b); t = motif['bintang'].resize((int(s * .24),) * 2, Image.LANCZOS)
        for x in (0, s):
            for y in (0, s): c.paste(t, (x - t.width // 2, y - t.height // 2), t)
        return [np.asarray(c.resize((max(8, s >> i),) * 2, Image.BOX)).astype(np.float32) for i in range(8)]
    T = tile(); LB, P = 690 * K, .36; c = (390 + 205 * np.sin(2.55 * np.pi * S ** .62 + .35) * S ** .72 * (1 - .35 * S)) * K; x = np.arange(W)[None]; r = (x - c) / (LB * S); v = np.broadcast_to(1 / (P * S), r.shape)
    lx = np.log2(np.maximum(2 * 1024 / (LB * S * .8), 1)); ly = np.log2(np.maximum(1024 / (P * S * S * H), 1)); lv = np.broadcast_to(np.clip(np.round((lx + ly) / 2 - .6), 0, 7).astype(int), r.shape); o = np.zeros(r.shape + (4,), np.float32); R = np.abs(r); on = (R < .5) & (S > UJ); u = (r + .5 - .075) / .85 * 2
    for i, t in enumerate(T):
        m = on & (lv == i); n = t.shape[0]
        if m.any(): o[m, :3] = t[((v[m] % 1) * n).astype(int) % n, ((u[m] % 1) * n).astype(int) % n]
    o[on, 3] = 1
    for a, b, colour in ((.425, .5, NILA), (.425, .432, EMAS), (.488, .5, EMAS)): m = (R >= a) & (R < b) & (S > UJ); o[m, :3] = colour
    vt = (v * 7) % 1; m = (((R - .459) * LB * S) ** 2 + ((vt - .5) / 7 * P * S * S * H) ** 2 < (LB * S * .011) ** 2) & (S > UJ); o[m, :3] = ABU
    im = Image.fromarray(np.dstack([o[..., :3] * o[..., 3:], o[..., 3:] * 255]).clip(0, 255).astype(np.uint8)).resize((w, round(w * 918 / 780)), Image.BOX); a = np.asarray(im).astype(np.float32); a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3); return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def rows(motif, w=1240, across=4, down=3):
    """Rows of flowers that bloom from the middle of the cloth."""
    s = w // across; im = Image.new('RGBA', (w, s * down)); b = motif['bunga-l'].resize((round(s * .97),) * 2, Image.LANCZOS); t = motif['bintang'].resize((round(s * .22),) * 2, Image.LANCZOS)
    for j in range(down):
        for i in range(across): im.alpha_composite(b, (i * s + (s - b.width) // 2, j * s + (s - b.width) // 2))
    for j in range(1, down):
        for i in range(across + 1): x, y = i * s - t.width // 2, j * s - t.width // 2; cut = t.crop((max(0, -x), 0, min(t.width, w - x), t.height)); im.alpha_composite(cut, (max(0, x), y))
    def when(small, strokes):
        W, H = small.size; yy, xx = np.mgrid[:H, :W]; c = W / across; i, j = np.floor(xx / c), np.floor(yy / c); cell = np.hypot(i - (across - 1) / 2, (j - (down - 1) / 2) * .9) / np.hypot((across - 1) / 2, (down - 1) / 2 * .9); r = np.hypot(xx / c - i - .5, yy / c - j - .5) / .71; first = cell * .62 + r * .38; return first, unit(cell * .6 + r * .4)
    return im, when

def main(sheets, motifs, raw, project, only):
    out = Out(project / 'public/assets/satu-kain'); want = lambda key: not only or key in only; M = {f.stem: Image.open(f).convert('RGBA') for f in motifs.glob('*.png')}; sheet = lambda name: Image.open(sheets / f'{name}.png')
    if want('motif'):
        b = fit(M['bunga-l'], 1000); centre, _ = petal_paths(b); out.drawn('bunga', b, 1000, flower_times(centre), 78)
        im, when = rows(M); out.drawn('deret', im, 1240, when); out.drawn('bulan', disc(M['g-lambang']), 520, lambda s, l: soak(s, l, [(.5, .5)]))
        out.plain('bintang', M['bintang'], 260, 80); out.plain('bunga-kecil', M['bunga-l'], 340); out.plain('anfa', M['anfa'], 760, 84); out.plain('anfa-terang', M['anfa-terang'], 760, 84)
        for n in ('g-bunga', 'g-kufi', 'g-lambang'): out.plain(n, M[n], 340, 60)
    if want('pohon'):
        tree = crop(sheet('pohon')); tree = tree.crop((0, 0, tree.width, tree.height)); a, lab, n, size = parts(tree, 0); trunk = nd.binary_dilation(lab == 1 + int(np.argmax(size)), iterations=2); out.drawn('pohon', wax(tree, 5, (150, 164, 224), trunk), 1240, tree_times)
    if want('kembang'):
        for i, (im, box) in enumerate(pieces(sheet('kembang-api'), 26, 9000)):
            n = max(im.size); sq = Image.new('RGBA', (n, n)); sq.paste(im, ((n - im.width) // 2, (n - im.height) // 2))
            if i == 2: out.drawn('api-3', sq, 720, burst_times, fine=.6)  # drawn at the end of the road; the other two only burst
            else: out.plain(f'api-{i + 1}', sq, 720)
    if want('satuan'):
        names = ['kuncup-1', 'kuncup-2', 'kuncup-3', 'kuncup-4']; got = pieces(sheet('kuncup'), 12); print('kuncup', len(got))
        for name, (im, box) in zip(names, got): out.plain(name, wax(im, 5, (150, 164, 224)), round(im.width * .5), 78); print(name, im.size, [s.start for s in box])
    if want('burung'):
        for i, (im, box) in enumerate(pieces(sheet('burung'), 8)):
            if i + 1 in (1, 2, 3, 5): out.plain(f'burung-{i + 1}', wax(im, 4, (150, 164, 224)), round(im.width * .72), 78)
    if want('rangkaian'):
        for (im, box), name, spots in zip(pieces(sheet('rangkaian'), 40, 30000), ('sudut', 'rumpun'), ([(.22, .82)], [(.5, 1)])): print(name, im.size); out.drawn(name, im, 900, seeds(*spots))
    if want('bingkai'): im = crop(sheet('bingkai')); print('bingkai', im.size); out.drawn('bingkai', im, 1300, seeds((.13, .165), (.87, .165), (.13, .84), (.87, .84)))
    if want('kain'):
        cloth, dip = Image.open(raw / 'kain.jpg'), Image.open(raw / 'celup.jpg'); w, h = dip.size
        weave(cloth, (300, 300, 1100, 1100), (240, 241, 243), (5.2, 5.2, 5.0)).save(out.at / 'kain-terang.webp', quality=74, method=6); weave(dip, (300, int(h * .64), 1100, int(h * .64) + 800), NAVY, (3.6, 5.2, 9.5)).save(out.at / 'kain-malam.webp', quality=74, method=6)
        out.plain('celup', dyed_edge(dip), 1200, 74); out.plain('jalan', road(M), 1080, 84)
    if want('atlas'):  # last: it is read back from the folder, so the parts before it may be made at the same time
        sizes = {f.stem: list(Image.open(f).size) for f in sorted(out.at.glob('*.webp')) if not f.stem.endswith(('-garis', '-waktu'))}; js = lambda value: json.dumps(value, separators=(',', ':'))
        (project / 'src/satu-kain-atlas.js').write_text(f"// Written by tools/satu-kain/kemas.py: width and height of every piece, and the way of the canting along the first petal.\nexport const ATLAS = {js(sizes)};\nexport const JALUR = {js(petal_paths(fit(M['bunga-l'], 1000))[1])};\n")

if __name__ == '__main__': main(*map(Path, sys.argv[1:5]), set(sys.argv[5:]))
