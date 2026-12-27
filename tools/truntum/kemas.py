"""Packs the cut pieces for the web: python kemas.py <pieces> <sheets> <project>

Pieces that are drawn on screen get two companions: `-garis` holds the outline the canting draws,
and `-waktu` holds the moment every spot is reached (red: outline, green: colour)."""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

# name: (piece, width, where the canting starts: x and y from 0 to 1)
DRAWN = {
    'gapura': ('gapura-0', 940, [(.08, 1), (.92, 1)]), 'tuwuhan': ('tuwuhan-0', 460, [(.5, 1)]), 'bulan': ('pemandangan-0', 440, [(.5, .5)]),
    'gunung': ('pemandangan-3', 1100, [(.03, .95), (.97, .95)]), 'pohon': ('pemandangan-4', 1200, [(.2, 1), (.5, 1), (.8, 1)]), 'joglo': ('joglo-0', 1000, [(.5, 1)]),
    'mayang': ('upacara-0', 300, [(.5, 1)]), 'payung': ('upacara-1', 360, [(.5, 1)]), 'lampu': ('upacara-2', 320, [(.5, 0)]),
    'untai': ('rangkaian-0', 860, [(.02, .95)]), 'sudut': ('rangkaian-1', 640, [(.05, .95)]), 'medali': ('ronce-3', 340, [(.5, .5)]),
    'oval': ('bingkai-0', 720, [(.5, 1)]), 'persegi': ('bingkai-1', 760, [(.5, 1)]), 'sindur': ('sindur-0', 960, [(.04, .05), (.96, .05)]),
    'pria': ('blonyo-0', 440, [(.5, 1)]), 'wanita': ('blonyo-1', 350, [(.5, 1)]),
    'gentong': ('benda-0', 380, [(.5, 1)]), 'gayung': ('benda-1', 280, [(1, 0)]), 'sirih': ('benda-2', 340, [(.5, 1)]), 'kotak': ('benda-3', 420, [(.5, 1)]), 'gulung': ('benda-4', 340, [(.1, .9)]),
}
PLAIN = {
    'awan-kecil': ('pemandangan-1', 360), 'awan-panjang': ('pemandangan-2', 600), 'ronce': ('ronce-0', 110), 'ronce-lengkung': ('ronce-1', 560), 'rumbai': ('ronce-2', 170),
    'burung-kanan': ('kepodang-0', 260), 'burung-kiri': ('kepodang-1', 200), 'burung-naik': ('kepodang-2', 280), 'burung-turun': ('kepodang-3', 300), 'canting': ('benda-5', 300),
    **{name: (f'satuan-{i}', 230) for i, name in enumerate(['magnolia', 'kuncup', 'mawar', 'mawar-gading', 'kenanga', 'ranting-kuncup', 'ranting-daun', 'melati', 'pakis', 'daun'])},
}
STRIPS = {'tumpal': 0, 'jati': 1, 'janur': 2, 'bunga': 3}

def resized(image, width): return image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)

def outline(image):
    p = np.asarray(image).astype(np.float32); a = p[..., 3] / 255; light = (p[..., :3] @ [.3, .59, .11]) * a + 128 * (1 - a)
    fine = np.abs(nd.gaussian_filter(light, .6) - nd.gaussian_filter(light, 3.2)) * nd.minimum_filter(a, 3)
    rim = np.clip(nd.maximum_filter(a, 3) - nd.minimum_filter(a, 3), 0, 1) * a
    return np.clip(np.maximum(np.clip((fine - 9) / 26, 0, 1) ** .8, rim * .95), 0, 1)

def arrival(cost, inside, seeds):
    """When a wave that starts at the seeds reaches each spot, spread evenly over 0..1."""
    h, w = cost.shape; index = np.arange(h * w).reshape(h, w); rows, cols, weights = [], [], []
    for dy, dx, far in ((0, 1, 1), (1, 0, 1), (1, 1, 1.414), (1, -1, 1.414)):
        a = (slice(0, h - dy), slice(max(0, -dx), w - max(0, dx))); b = (slice(dy, h), slice(max(0, dx), w - max(0, -dx)))
        rows.append(index[a].ravel()); cols.append(index[b].ravel()); weights.append((far * (cost[a] + cost[b]) / 2).ravel())
    graph = coo_matrix((np.concatenate(weights), (np.concatenate(rows), np.concatenate(cols))), shape=(h * w, h * w)).tocsr()
    time = dijkstra(graph, directed=False, indices=seeds, min_only=True).reshape(h, w)
    known = np.sort(time[inside]); even = np.searchsorted(known, time) / len(known); straight = np.clip(time / known[-1], 0, 1)
    return np.clip(.6 * even + .4 * straight, 0, 1)

def times(image, line, starts, name):
    w = min(200, max(110, image.width // 4)); h = round(image.height * w / image.width); rng = np.random.default_rng(sum(map(ord, name)))
    small = lambda values, how: np.asarray(Image.fromarray((values * 255).astype(np.uint8)).resize((w, h), how)).astype(np.float32) / 255
    alpha = small(np.asarray(image)[..., 3] / 255, Image.BOX); inside = alpha > .3; strokes = np.clip(small(line, Image.BOX) * 2.2, 0, 1)
    near = lambda x, y: int(np.argmin(np.where(inside, (np.arange(w)[None] - x * (w - 1)) ** 2 + (np.arange(h)[:, None] - y * (h - 1)) ** 2, 1e9)))
    seeds = [near(*s) for s in starts]
    # The canting runs quickly along a line and slowly across open cloth.
    drawn = arrival(1 / (.12 + strokes) + (1 - inside) * 14, inside, seeds)
    # Dye runs freely inside a shape and is held back by the wax of its outline.
    spots = seeds + [near(*rng.random(2)) for _ in range(7)]; grain = nd.gaussian_filter(rng.random((h, w)), 2.2); grain = (grain - grain.mean()) / grain.std()
    soaked = arrival((1 + 7 * strokes ** 1.5) * np.clip(1 + .28 * grain, .4, 2) + (1 - inside) * 6, inside, spots)
    soaked = np.clip(.62 * soaked + .38 * drawn, 0, 1); soaked = (soaked - soaked[inside].min()) / np.ptp(soaked[inside])
    return Image.fromarray(np.dstack([drawn, np.clip(soaked, 0, 1), np.zeros((h, w))]).__mul__(255).round().astype(np.uint8))

def seamless(image, period, spans, start=(0, 0)):
    """A tile of whole pattern repeats, with its last strip blended into the first."""
    p = np.asarray(image.convert('RGB')).astype(np.float32); n = round(period * spans); b = round(period * .12); x0, y0 = start
    t = p[y0:y0 + n + b, x0:x0 + n + b].copy(); k = np.linspace(0, 1, b)
    t[:b] = t[:b] * k[:, None, None] + t[n:n + b] * (1 - k[:, None, None]); t = t[:n]
    t[:, :b] = t[:, :b] * k[None, :, None] + t[:, n:n + b] * (1 - k[None, :, None]); return Image.fromarray(t[:, :n].clip(0, 255).round().astype(np.uint8))

def flower(cloth, repeat):
    """One truntum flower, lifted off its indigo ground."""
    c = np.asarray(cloth.convert('RGB')).astype(np.float32); p = round(repeat); light = c @ np.array([.3, .59, .11], np.float32)
    ground = np.median(c.reshape(-1, 3)[light.ravel() < 45], 0); far = np.abs(c - ground).sum(2); a = np.clip((far - 55) / 110, 0, 1)
    y, x = (3 * p, 3 * p); box = slice(y, y + 2 * p), slice(x, x + 2 * p); lab, n = nd.label(nd.binary_closing(a[box] > .35, iterations=2)); size = nd.sum(lab > 0, lab, range(1, n + 1)); inside = nd.find_objects(lab)
    whole = [i for i in range(n) if inside[i][0].start > 2 and inside[i][1].start > 2 and inside[i][0].stop < 2 * p - 2 and inside[i][1].stop < 2 * p - 2]; best = max(whole, key=lambda i: size[i]); keep = nd.binary_dilation(lab == best + 1, iterations=2)
    f = np.clip((c[box] - (1 - a[box][..., None]) * ground) / np.maximum(a[box][..., None], .2), 0, 255); cy, cx = nd.center_of_mass(lab == best + 1); yy, xx = np.mgrid[:2 * p, :2 * p]; reach = p * .305
    keep = keep * np.clip((reach - np.hypot(yy - cy, xx - cx)) / 3, 0, 1); k = slice(round(cy - reach), round(cy + reach)), slice(round(cx - reach), round(cx + reach))
    return Image.fromarray(np.dstack([f, a[box] * keep * 255]).astype(np.uint8)[k])

def period(image):
    g = np.asarray(image.convert('L')).astype(np.float32); g -= g.mean(); f = np.fft.fft2(g); c = np.fft.ifft2(np.abs(f) ** 2).real; out = []
    for line in (c[0], c[:, 0]):
        lo, hi = 60, len(line) // 3; peak = lo + int(np.argmax(line[lo:hi])); far = max((k for k in range(1, 9) if peak * k < len(line) * .6), default=1)
        near = round(peak * far); window = line[near - 12:near + 13]; out.append((near - 12 + int(np.argmax(window))) / far)
    return out

if __name__ == '__main__':
    pieces, sheets, project = map(Path, sys.argv[1:4]); out = project / 'public/assets/truntum'; out.mkdir(parents=True, exist_ok=True); atlas = {}; only = set(sys.argv[4:])
    for name, (source, width, starts) in DRAWN.items():
        image = resized(Image.open(pieces / f'{source}.png'), width); atlas[name] = [*image.size, 1]
        if only and name not in only: continue
        image.save(out / f'{name}.webp', quality=76, alpha_quality=80, method=6); line = outline(image)
        Image.fromarray((line * 255).astype(np.uint8)).resize((round(image.width * .75), round(image.height * .75)), Image.LANCZOS).save(out / f'{name}-garis.webp', quality=38, method=6)
        times(image, line, starts, name).save(out / f'{name}-waktu.webp', quality=82, method=6)
    for name, (source, width) in PLAIN.items():
        image = resized(Image.open(pieces / f'{source}.png'), width); atlas[name] = [*image.size, 0]
        if not only: image.save(out / f'{name}.webp', quality=78, alpha_quality=80, method=6)
    if not only:
        for name, i in STRIPS.items():
            image = Image.open(pieces / f'pembatas-{i}.png'); image = image.crop((4, 0, image.width - 4, image.height)); image = resized(image, 1400); atlas[name] = [*image.size, 0]; image.save(out / f'{name}.webp', quality=70, alpha_quality=75, method=6)
        for name in ('sampul', 'pembuka', 'malam'):
            image = Image.open(sheets / f'latar-{name}.jpg').convert('RGB'); resized(image, 1000).save(out / f'latar-{name}.webp', quality=66, method=6)
        for name, spans, width in (('latar-terang', 2, 420), ('kain-truntum', 2, 420)):
            image = Image.open(sheets / f'{name}.jpg'); px, py = period(image); print(name, 'jarak motif', round(px, 1), round(py, 1)); image = image.resize((image.width, round(image.height * px / py)), Image.LANCZOS)
            if name == 'kain-truntum': star = flower(image, px); atlas['truntum'] = [*star.size, 0]; star.save(out / 'truntum.webp', quality=84, method=6)
            seamless(image, px, spans, (round(px * 2), round(px * 2))).resize((width, width), Image.LANCZOS).save(out / f'{name}.webp', quality=74, method=6)
        Image.open(sheets / 'kain-sidomukti.jpg').convert('RGB').resize((800, 800), Image.LANCZOS).save(out / 'kain-sidomukti.webp', quality=58, method=6)
    lines = ',\n'.join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in atlas.items() if len(v))
    if not only: (project / 'src/truntum-atlas.js').write_text('// Written by tools/truntum/kemas.py: width, height, and 1 when the piece is drawn on screen.\nexport const ATLAS = {\n' + lines + ',\n};\n')
    print(sum(f.stat().st_size for f in out.iterdir()) // 1024, 'KB')
