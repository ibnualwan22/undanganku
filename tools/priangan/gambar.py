"""Cuts and packs the Priangan sheets: python gambar.py <folder of sheets> <folder for the pieces> <project> [names]

The cutting, the outline and the wave that travels through a piece come from tools/truntum. What is different here
is the needle: `-garis` holds a running stitch along the contours, and the colour channel of `-waktu` follows the
direction of the threads in the picture, so the filling appears thread by thread."""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'truntum'))
import kemas, potong

SHEETS = 'imah kujang langit lanskap payung angklung lengser merak japati siger upacara sawer rangkaian satuan bingkai pembatas'.split()
# name: (piece, width, where the needle starts: x and y from 0 to 1)
DRAWN = {
    'kujang': ('kujang-0', 420, [(.6, 1)]), 'matahari': ('langit-0', 440, [(.5, .5)]), 'imah': ('imah-0', 960, [(.5, 1)]), 'curug': ('langit-4', 380, [(.5, 0)]),
    'payung': ('payung-0', 720, [(.5, .5)]), 'payung-tegak': ('payung-1', 560, [(.5, 1)]), 'angklung': ('angklung-0', 340, [(.5, 0)]),
    'merak-kipas': ('merak-0', 640, [(.6, .95)]), 'merak-juntai': ('merak-1', 640, [(.3, .95)]), 'siger': ('siger-0', 440, [(.5, .8)]), 'bendo': ('siger-1', 440, [(.5, .5)]),
    'bokor': ('upacara-0', 480, [(.5, 1)]), 'kendi': ('upacara-1', 330, [(.5, 1)]), 'telur': ('upacara-2', 380, [(.5, 1)]), 'harupat': ('upacara-3', 330, [(0, 1)]), 'kotak': ('upacara-4', 440, [(.5, 1)]), 'lipatan': ('upacara-5', 440, [(.5, 1)]),
    'hamparan': ('rangkaian-0', 1000, [(.1, 1), (.5, 1), (.9, 1)]), 'sudut': ('rangkaian-1', 760, [(0, 1)]), 'oval': ('bingkai-0', 720, [(.5, 1)]), 'persegi': ('bingkai-1', 800, [(.5, 1)]),
}
# The landscape strips: only the part that a phone can show, in the picture's own size.
LAND = {'gunung': (0, 420, [(.02, 1), (.98, 1)]), 'hutan': (1, 0, [(.2, 1), (.5, 1), (.8, 1)]), 'teh': (2, 420, [(.05, 1), (.95, 1)]), 'sawah': (3, 472, [(.5, 1)])}
WINDOW = 1400
PLAIN = {
    'bros': ('kujang-1', 170), 'awan': ('langit-2', 520), 'awan-kecil': ('langit-3', 420),
    'panayung': ('lengser-0', 500), 'lengser': ('lengser-1', 340), 'pagar-ayu': ('lengser-2', 330), 'ronce': ('siger-2', 130),
    'burung-kanan': ('japati-0', 280), 'burung-kiri': ('japati-1', 280), 'burung-naik': ('japati-2', 270), 'burung-turun': ('japati-3', 290),
    **{f'sawer-{name}': (f'sawer-{i}', 170) for i, name in enumerate(['koin', 'permen', 'beras', 'sirih', 'kunyit'])},
    **{name: (f'satuan-{i}', 230) for i, name in enumerate(['anggrek', 'merakan', 'melati', 'sedap-malam', 'kembang-teh', 'pucuk-teh', 'mawar', 'bambu', 'pakis', 'daun'])},
}
FLIP = {'burung-naik', 'burung-turun'}  # the flying poses face the way the engine expects
STRIPS = {'renda': 'pembatas-0', 'ikatan': 'pembatas-1', 'sulur': 'pembatas-2', 'kembang': 'pembatas-3'}
LINEN = np.array([1.055, 1.0, .87], np.float32)

def neutral(image, whole=False):
    """The linen rim of every patch picked up a mauve cast from the backdrop: give it back its ivory."""
    p = np.asarray(image.convert('RGBA')).astype(np.float32); r, g, b, a = (p[..., i] for i in range(4)); light = r * .3 + g * .59 + b * .11
    plain = np.clip((60 - (p[..., :3].max(2) - p[..., :3].min(2))) / 22, 0, 1) * np.clip((b - g * .86) / (g * .07 + 1), 0, 1) * np.clip((r - g * .99) / 6, 0, 1) * np.clip((light - 60) / 40, 0, 1)
    if not whole: plain *= np.clip((30 - nd.distance_transform_edt(np.pad(a > 128, 1))[1:-1, 1:-1]) / 8, 0, 1)
    k = nd.gaussian_filter(plain, 1)[..., None]; warm = np.clip(light[..., None] * LINEN * (1.05 if whole else 1), 0, 255)
    return Image.fromarray(np.dstack([p[..., :3] * (1 - k) + warm * k, a]).round().clip(0, 255).astype(np.uint8))

def trimmed(image, inset):
    """Without its rim, for the waterfall that has to sit inside the landscape."""
    p = np.asarray(image).copy(); depth = nd.distance_transform_edt(np.pad(p[..., 3] > 128, 1))[1:-1, 1:-1]; p[..., 3] = np.clip((depth - inset) / 2, 0, 1) * 255
    ys, xs = np.nonzero(p[..., 3] > 8); return Image.fromarray(p[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

def threads(image, w, h, rng):
    """Noise drawn out along the threads of the embroidery, evenly spread over 0..1."""
    grey = np.asarray(image.convert('L').resize((w * 2, h * 2), Image.LANCZOS)).astype(np.float32); gx, gy = nd.sobel(grey, 1), nd.sobel(grey, 0); s = lambda v: nd.zoom(nd.gaussian_filter(v, 3.4), .5, order=1)[:h, :w]
    along = .5 * np.arctan2(2 * s(gx * gy), s(gx * gx) - s(gy * gy)) + np.pi / 2; dx, dy = np.cos(along), np.sin(along); noise = rng.random((h, w)); y0, x0 = np.mgrid[:h, :w].astype(np.float32); total = noise.copy()
    for way in (1, -1):
        y, x = y0.copy(), x0.copy()
        for _ in range(6): x += way * dx; y += way * dy; total += nd.map_coordinates(noise, [y, x], order=1, mode='nearest')
    return total.ravel().argsort().argsort().reshape(h, w) / (h * w)

def stitched(image, starts, name):
    """The running stitch, and when needle and thread reach every spot."""
    line = kemas.outline(image); w = min(330, max(130, image.width // 3)); h = round(image.height * w / image.width); rng = np.random.default_rng(sum(map(ord, name)))
    small = lambda values, how: np.asarray(Image.fromarray((np.clip(values, 0, 1) * 255).astype(np.uint8)).resize((w, h), how)).astype(np.float32) / 255
    alpha = small(np.asarray(image)[..., 3] / 255, Image.BOX); inside = alpha > .3; strokes = np.clip(small(line, Image.BOX) * 2.2, 0, 1); yy, xx = np.mgrid[:h, :w]
    near = lambda x, y: int(np.argmin(np.where(inside, (xx - x * (w - 1)) ** 2 + (yy - y * (h - 1)) ** 2, 1e9)))
    seeds = [near(*s) for s in starts]; drawn = kemas.arrival(1 / (.12 + strokes) + (1 - inside) * 14, inside, seeds)
    # The filling is one calm sweep outward from the start, broken up by single threads.
    sweep = kemas.arrival(np.ones((h, w)) + (1 - inside) * 6, inside, seeds + [near(*rng.random(2)) for _ in range(2)]); soaked = .5 * sweep + .27 * drawn + .23 * threads(image, w, h, rng); soaked = (soaked - soaked[inside].min()) / np.ptp(soaked[inside])
    # Stitches: the same wave, cut into short equal lengths across its direction.
    a = np.asarray(image)[..., 3] / 255; rim = np.clip(a - nd.minimum_filter(a, 7), 0, 1); strong = np.clip(nd.maximum_filter(rim, 3), 0, 1) * a; inner = np.clip(line * 1.2 - .55, 0, 1)
    step = max(15, image.width / 46); edge = nd.distance_transform_edt(a > .5); gy, gx = np.gradient(nd.gaussian_filter(edge, 2.5)); turn = np.arctan2(gy, gx); Y, X = np.mgrid[:image.height, :image.width]
    dash = np.where(np.abs(np.cos(turn)) > .707, np.sin(Y * 2 * np.pi / step), np.sin(X * 2 * np.pi / step)); thread = np.maximum(strong * np.clip(dash * 2.4 + 1.5, 0, 1), inner * .62)
    time = Image.fromarray((np.dstack([drawn, np.clip(soaked, 0, 1), np.zeros((h, w))]) * 255).round().astype(np.uint8)); return Image.fromarray((np.clip(thread, 0, 1) * 255).astype(np.uint8)), time

def quilted(strip, period, overlap):
    """One repeat of a vertical border, joined along the line where both ends differ least."""
    p = np.asarray(strip.convert('RGB')).astype(np.float32); q = np.asarray(strip.convert('RGB').resize((max(3, strip.width // 4), strip.height // 4), Image.BOX)).astype(np.float32); o = overlap // 4; best = None
    for start in range(0, len(q) - period // 4 - o, 6):
        for m in range(period // 4 - 6, min(period // 4 + 7, len(q) - start - o + 1)):
            gap = ((q[start:start + o] - q[start + m:start + m + o]) ** 2).sum(2); score = np.sort(gap.min(0))[-gap.shape[1] // 3:].mean()
            if best is None or score < best[0]: best = (score, start * 4, m * 4)
    _, start, m = best; gap = ((p[start:start + overlap] - p[start + m:start + m + overlap]) ** 2).sum(2); cost = nd.uniform_filter(gap, 5); path = cost.copy(); H, W = path.shape
    for x in range(1, W): path[:, x] += np.minimum(np.minimum(np.pad(path[1:, x - 1], (0, 1), constant_values=np.inf), np.pad(path[:-1, x - 1], (1, 0), constant_values=np.inf)), path[:, x - 1])
    y = int(np.argmin(path[:, -1])); seam = np.zeros(W, int); seam[-1] = y
    for x in range(W - 1, 0, -1): lo = max(0, y - 1); y = lo + int(np.argmin(path[lo:y + 2, x - 1])); seam[x - 1] = y
    k = np.clip((np.arange(H)[:, None] - seam[None]) / 5 + .5, 0, 1)[..., None]; t = p[start:start + m].copy(); t[:overlap] = p[start + m:start + m + overlap] * (1 - k) + t[:overlap] * k
    return Image.fromarray(t.clip(0, 255).round().astype(np.uint8))

def level(image, sigma):
    """Takes uneven light out of a cloth, so that a repeat does not show."""
    p = np.asarray(image.convert('RGB')).astype(np.float32); small = np.asarray(image.convert('RGB').resize((max(4, image.width // 16), max(4, image.height // 16)), Image.BOX)).astype(np.float32)
    soft = np.dstack([np.asarray(Image.fromarray(nd.gaussian_filter(small[..., i], sigma / 16)).resize(image.size, Image.BICUBIC)) for i in range(3)]); return Image.fromarray((p - soft + p.mean((0, 1))).clip(0, 255).round().astype(np.uint8))

def repeat(image, low, high):
    """The shift between low and high at which a cloth looks like itself again, across and down."""
    g = np.asarray(image.convert('L').resize((image.width // 2, image.height // 2), Image.BOX)).astype(np.float32); g -= g.mean(); out = []
    for v in (g, g.T): out.append(2 * max(range(low // 2, high // 2), key=lambda d: (v[:, :-d] * v[:, d:]).mean()))
    return out

def tile(image, across, down, blend=70):
    p = np.asarray(image.convert('RGB')).astype(np.float32); k = np.linspace(0, 1, blend); t = p[:down + blend, :across + blend].copy()
    t[:blend] = t[:blend] * k[:, None, None] + t[down:down + blend] * (1 - k[:, None, None]); t = t[:down]; t[:, :blend] = t[:, :blend] * k[None, :, None] + t[:, across:across + blend] * (1 - k[None, :, None]); return Image.fromarray(t[:, :across].clip(0, 255).round().astype(np.uint8))

PHOTOS = {'potret': ['rengganis', 'gilang', 'teras', 'bilik'], 'momen': ['kebun', 'payung', 'bokor', 'kabut']}

if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4]); only = set(sys.argv[4:]); out = project / 'public/assets/priangan'; (out / 'foto').mkdir(parents=True, exist_ok=True); pieces.mkdir(parents=True, exist_ok=True)
    for name in SHEETS:
        if not list(pieces.glob(f'{name}-*.png')): potong.cut(sheets, name, pieces)
    want = lambda name: not only or name in only; piece = lambda name: Image.open(pieces / f'{name}.png')
    def draw(name, image, starts, quality=74):
        image.save(out / f'{name}.webp', quality=quality, alpha_quality=80, method=6); line, time = stitched(image, starts, name)
        line.resize((round(image.width * .7), round(image.height * .7)), Image.LANCZOS).save(out / f'{name}-garis.webp', quality=34, method=6); time.save(out / f'{name}-waktu.webp', quality=64, method=6)
    for name, (source, width, starts) in DRAWN.items():
        if not want(name): continue
        image = piece(source) if source.startswith('kujang') else neutral(piece(source))
        if name == 'curug': image = trimmed(image, 24)
        draw(name, kemas.resized(image, width), starts)
    for name, (i, left, starts) in LAND.items():
        if not want(name): continue
        image = piece(f'lanskap-{i}'); draw(name, image.crop((left, 0, left + WINDOW, image.height - 3)), starts, 66)
    for name, (source, width) in PLAIN.items():
        if not want(name): continue
        image = kemas.resized(piece(source) if source.startswith('kujang') else neutral(piece(source)), width)
        if name in FLIP: image = image.transpose(Image.FLIP_LEFT_RIGHT)
        image.save(out / f'{name}.webp', quality=78, alpha_quality=80, method=6)
    for name, source in STRIPS.items():
        if not want(name): continue
        image = piece(source); image = kemas.resized(neutral(image.crop((4, 0, image.width - 4, image.height)), name == 'renda'), 1400)
        image.save(out / f'{name}.webp', quality=68, alpha_quality=72, method=6)
    if want('latar'):
        for name in ('pembuka', 'malam'): kemas.resized(Image.open(sheets / f'latar-{name}.jpg').convert('RGB'), 1000).save(out / f'latar-{name}.webp', quality=62, method=6)
    if want('kain'):
        cloth = Image.open(sheets / 'kain-penutup.jpg').convert('RGB'); border = quilted(level(cloth.crop((520, 200, 1346, 2560)), 260), 1112, 240); kemas.resized(border, 470).save(out / 'kain-tepi.webp', quality=72, method=6)
        # The plain cloth takes the exact colour that the border has where it begins.
        plain = np.asarray(level(cloth.crop((120, 900, 720, 1500)), 60)).astype(np.float32); plain += np.asarray(border).astype(np.float32)[:, 60:200].mean((0, 1)) - plain.mean((0, 1)); plain = Image.fromarray(plain.clip(0, 255).round().astype(np.uint8)); tile(plain, 500, 500).resize((320, 320), Image.LANCZOS).save(out / 'kain-polos.webp', quality=60, method=6)
        cord = cloth.crop((1342, 1000, 1370, 1700)); kemas.resized(quilted(level(cord, 200), 360, 60), 14).save(out / 'tali.webp', quality=80, method=6)
        for name, low, high, size, soft in (('kain-gading', 480, 700, .5, .55), ('kain-hijau', 480, 720, .62, 1), ('kain-rereng', 700, 1500, .6, 1)):
            image = level(Image.open(sheets / f'{name}.jpg'), 180); across, down = repeat(image, low, high); print(name, across, down); t = np.asarray(tile(image, across, down)).astype(np.float32); t = t.mean((0, 1)) + (t - t.mean((0, 1))) * soft
            Image.fromarray(t.clip(0, 255).round().astype(np.uint8)).resize((round(across * size), round(down * size)), Image.LANCZOS).save(out / f'{name}.webp', quality=66, method=6)
    if want('foto'):
        for sheet, names in PHOTOS.items():
            image = Image.open(sheets / f'foto-{sheet}.jpg').convert('RGB')
            for i, name in enumerate(names): x, y = (55, 861)[i % 2], (55, 1277)[i // 2]; image.crop((x, y, x + 748, y + 1164)).crop((0, 21, 748, 1143)).resize((800, 1200), Image.LANCZOS).save(out / 'foto' / f'{name}.webp', quality=78, method=6)
    names = [*DRAWN, *LAND, *PLAIN, *STRIPS]; atlas = {name: [*Image.open(out / f'{name}.webp').size, int(name in DRAWN or name in LAND)] for name in names if (out / f'{name}.webp').exists()}
    if len(atlas) == len(names): (project / 'src/priangan-atlas.js').write_text('// Written by tools/priangan/gambar.py: width, height, and 1 when the piece is stitched on screen.\nexport const ATLAS = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in atlas.items()) + ',\n};\n')
    print(sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024, 'KB')
