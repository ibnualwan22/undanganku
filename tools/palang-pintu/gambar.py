"""Cuts and packs the Palang Pintu sheets: python gambar.py <folder of sheets> <folder for the pieces> <project> [names]

The cutting comes from tools/truntum. What is different here is the workshop: `-garis` holds the kerf of the saw,
and `-waktu` tells when the bare wood shows (red: along the edge from the foot up, then inward) and when it is
painted (green, with blue as its finer digit): one colour of paint after the other, each in a few brush strokes."""
import sys, json, importlib.util, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd
TOOLS = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(TOOLS / 'truntum'))
import potong
from kemas import resized
def tool(name):
    spec = importlib.util.spec_from_file_location(name, TOOLS / name / 'gambar.py'); module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module); return module
level, warm = tool('priangan').level, tool('suntiang').warm

SHEETS = 'rumah ondel alam langit elang pintu jawara salam petasan tanjidor masjid kerak hantaran kepala mahkota rangkaian bunga bingkai garis'.split()
# name: (piece, width)
CARVED = {
    'rumah': ('rumah-0', 1000), 'ondel-abang': ('ondel-0', 460), 'ondel-none': ('ondel-1', 460), 'matahari': ('langit-0', 440), 'layangan': ('langit-3', 330), 'opelet': ('langit-4', 900),
    'papan': ('pintu-0', 760), 'palang': ('pintu-1', 1100), 'pintu': ('pintu-2', 555), 'petasan': ('petasan-0', 200), 'jawara-muda': ('jawara-0', 440), 'jawara-tua': ('jawara-3', 446),
    'tuba': ('tanjidor-0', 330), 'trombon': ('tanjidor-1', 230), 'kornet': ('tanjidor-2', 230), 'tambur': ('tanjidor-3', 420), 'masjid': ('masjid-0', 631), 'sirih-nanas': ('masjid-1', 400), 'nampan': ('masjid-2', 420),
    'anglo': ('kerak-0', 400), 'kerak-telor': ('kerak-3', 420), 'kipas': ('kerak-4', 260), 'bir-pletok': ('kerak-5', 220), 'nasi-uduk': ('kerak-6', 420),
    'buaya-laki': ('hantaran-0', 640), 'buaya-bini': ('hantaran-1', 560), 'sie': ('hantaran-2', 540), 'jung': ('hantaran-3', 600), 'batik': ('hantaran-4', 560), 'kepala-abang': ('kepala-0', 480), 'kepala-none': ('kepala-1', 470),
    'siangko': ('mahkota-0', 760), 'alpie': ('mahkota-1', 560), 'hamparan': ('rangkaian-0', 1000), 'sudut': ('rangkaian-1', 760), 'oval': ('bingkai-0', 720), 'persegi': ('bingkai-1', 860),
}
# The landscape strips: only the part that a phone can show, in the picture's own size.
LAND = {'jakarta': (0, 410), 'genteng': (1, 300), 'kebon': (2, 360), 'kali': (3, 400)}
WINDOW = 1480
PLAIN = {
    'awan': ('langit-2', 520), 'awan-kecil': ('langit-1', 420), 'pemukul': ('tanjidor-4', 90), 'wajan': ('kerak-1', 480), 'wajan-balik': ('kerak-2', 430),
    **{f'meletup-{name}': (f'petasan-{i}', 420) for name, i in (('kuning', 1), ('merah', 2), ('hijau', 4))}, **{f'bendera-{name}': (f'petasan-{i}', 170) for name, i in (('merah', 3), ('kuning', 5), ('hijau', 6))},
    'burung-kanan': ('elang-0', 330), 'burung-kiri': ('elang-0', 330), 'burung-naik': ('elang-2', 400), 'burung-turun': ('elang-3', 420),
    **{f'jawara-{name}': (piece, width) for name, piece, width in (('muda-jurus', 'jawara-1', 424), ('muda-salam', 'salam-0', 189), ('tua-jurus', 'jawara-4', 424), ('tua-salam', 'jawara-5', 232))},
    **{f'kembang-{name}': (f'kepala-{i + 2}', 84) for i, name in enumerate(['merah', 'kuning', 'hijau', 'gading', 'muda'])},
    **{name: (f'bunga-{i}', 230) for i, name in enumerate(['sepatu', 'mawar', 'melati', 'cempaka', 'bugenvil', 'kamboja', 'sirih', 'talas', 'palem', 'rambutan'])},
}
FLIP = {'burung-naik', 'burung-kiri'}  # the flying poses face the way the engine expects
STRIPS = {'gigi': 'garis-0', 'langkan': 'garis-1', 'ubin': 'garis-2', 'kembang-pagar': 'garis-3'}
REAL = {'tanjidor', 'masjid', 'kerak', 'hantaran', 'mahkota'}  # photographed things without a sawn rim
PHOTOS = {'potret': ['laila', 'husni', 'serambi', 'pintu'], 'momen': ['kampung', 'opelet', 'roti', 'teras']}
# The outline of the sarong over the shoulder of the young jawara as he bows.
SASH = [(418, 392), (440, 386), (530, 424), (532, 500), (522, 580), (502, 680), (474, 770), (440, 852), (398, 926), (330, 1020), (258, 1102), (184, 1162), (102, 1176), (66, 1168), (42, 1132), (38, 1080), (38, 990), (52, 930), (60, 870), (76, 846), (104, 846), (102, 872), (86, 920), (82, 992), (130, 992), (200, 937), (270, 872), (310, 790), (345, 730), (400, 690), (412, 560), (422, 480)]

def clean(image, source):
    """The edge without the lilac line of the backdrop, and no floor shadow under the gifts."""
    sheet = source.rsplit('-', 1)[0]
    if sheet in ('tanjidor', 'mahkota'): return warm(image, sheet)
    p = np.pad(np.asarray(image.convert('RGBA')).astype(np.float32), ((3, 3), (3, 3), (0, 0))); f, a = p[..., :3], p[..., 3] / 255
    if sheet == 'hantaran':
        hi, lo = f.max(-1), f.min(-1); dark, out = (hi < 66) & (hi - lo < 28), a < .5; lab, _ = nd.label(dark | out); shade = np.isin(lab, np.setdiff1d(np.unique(lab[out]), 0)) & ~out
        a = np.where(nd.binary_dilation(shade, iterations=2) & dark, 0, a); a[:3] = a[-3:] = 0; a = np.where(a < .85, 0, a); lab, n = nd.label(a > .5); size = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); a = a * nd.binary_dilation(lab == np.argmax(size) + 1, iterations=1)
    if source == 'salam-0':
        # The same sarong as in his other two poses: brown and green instead of red.
        r, g, b = f[..., 0], f[..., 1], f[..., 2]; sash = Image.new('1', (r.shape[1], r.shape[0])); ImageDraw.Draw(sash).polygon(SASH, fill=1)
        cloth = np.asarray(sash) & ~((g > b * 1.32) & (r > 95)) & ~(g > r * 1.08); k = nd.gaussian_filter(nd.binary_opening(nd.binary_closing(cloth, iterations=3), iterations=2).astype(np.float32), 1.4)[..., None]
        light = (f @ np.array([.3, .59, .11], np.float32))[..., None]; red = nd.gaussian_filter(np.clip((r - g - 34) / 40, 0, 1), .8)[..., None]
        f = f * (1 - k) + k * (light * np.array([1.02, .8, .56]) * (1 - red) + (light * np.array([.95, .98, .6]) + 6) * red)
    inner = nd.distance_transform_edt(a > .9); solid = inner > 3; away, near = nd.distance_transform_edt(~solid, return_indices=True); f = np.where(((away > 0) & (away < 9))[..., None], f[near[0], near[1]], f)
    a = nd.gaussian_filter(np.minimum(a, nd.minimum_filter(a, 3) * .8 + a * .2), .5)
    return Image.fromarray(np.dstack([f, a * 255]).round().clip(0, 255).astype(np.uint8))

def paints(image, w, h, inside):
    """Which pot of paint every spot comes from: the largest and lightest first, the dark lines last."""
    p = np.asarray(image.convert('RGB').resize((w, h), Image.BOX)).astype(np.float32); p = np.dstack([nd.median_filter(p[..., i], 5) for i in range(3)]); light = p @ np.array([.3, .59, .11], np.float32)
    lab = np.dstack([light * .8, (p[..., 0] - light) * 1.5, (p[..., 2] - light) * 1.5]); v = lab[inside]; rng = np.random.default_rng(7); centre = [v[rng.integers(len(v))]]
    for _ in range(4): d = np.min([((v - c) ** 2).sum(1) for c in centre], 0); centre.append(v[np.argmax(d * rng.random(len(v)) ** .2)])
    centre = np.array(centre)
    for _ in range(14): pot = np.argmin(((v[:, None] - centre) ** 2).sum(-1), 1); centre = np.array([v[pot == i].mean(0) if (pot == i).any() else centre[i] for i in range(5)])
    full = np.argmin(((lab[..., None, :] - centre) ** 2).sum(-1), -1); share = np.array([(full[inside] == i).mean() for i in range(5)]); order = np.argsort(-(share + centre[:, 0] / 420)); rank = np.empty(5, int); rank[order] = np.arange(5)
    votes = np.stack([nd.uniform_filter((rank[full] == i).astype(np.float32), 5) for i in range(5)]); return np.argmax(votes, 0), share[order]

def carved(image):
    """The kerf along the edge, and the moments of saw and brush."""
    a = np.asarray(image)[..., 3] / 255; H, W = a.shape; rim = np.clip(nd.maximum_filter(a, 3) - nd.minimum_filter(a, 5), 0, 1) * a
    w = min(260, max(110, W // 3)); h = round(H * w / W); inside = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.BOX)) > 60; Y, X = np.mgrid[:h, :w]
    # Two cuts climb from the foot to the top, one on each side; behind them the wood closes inward.
    depth, near = nd.distance_transform_edt(np.pad(inside, 1), return_indices=True); depth = depth[1:-1, 1:-1]; ey, ex = near[0][1:-1, 1:-1] - 1, near[1][1:-1, 1:-1] - 1; turn = np.abs(np.arctan2(ex - (w - 1) / 2, ey - (h - 1) / 2)) / np.pi
    saw = np.clip(.66 * turn + .34 * np.minimum(depth / max(6, depth.max() * .8), 1), 0, 1); soft = nd.gaussian_filter(inside.astype(np.float32), 3) + 1e-3; saw = nd.gaussian_filter(saw * inside, 3) / soft
    pot, share = paints(image, w, h, inside); size = np.sqrt(np.maximum(share, .02)); size /= size.sum(); start = np.concatenate([[0], np.cumsum(size)[:-1]]) * .82; reach = np.maximum(size * 1.3, .2); reach = np.minimum(reach, 1 - start); brush = np.zeros((h, w), np.float32); rng = np.random.default_rng(W)
    for i in range(5):
        spot = inside & (pot == i)
        if not spot.any(): continue
        ys, xs = np.nonzero(spot); top, high = ys.min(), max(1, np.ptp(ys)); left, wide = xs.min(), max(1, np.ptp(xs)); rows = int(np.clip(round(high / w * 13), 2, 14)); lean = np.sin(X / w * 5 + i * 2) * .22; row = np.clip(((Y - top) / high * rows + lean).astype(int), 0, rows - 1)
        along = np.clip((X - left) / wide, 0, 1); along = np.where(row % 2, 1 - along, along); hair = rng.random(h * 2)[(Y * 2) % (h * 2)] * .1; brush = np.where(pot == i, start[i] + reach[i] * np.clip((row + np.clip(along + hair, 0, 1)) / rows, 0, 1), brush)
    fine = np.clip(brush, 0, 1) * 254; time = np.dstack([saw * 255, np.floor(fine), (fine % 1) * 255]).round().clip(0, 255).astype(np.uint8)
    return Image.fromarray((np.clip(rim, 0, 1) * 255).astype(np.uint8)), Image.fromarray(time)

def door(image, size):
    """The frame without its leaves, and the two leaves, all on the measure of the whole door."""
    p = np.asarray(image).copy(); s = size / 555; box = [round(v * s) for v in (54, 172, 278, 503, 960)]; left, top, mid, right, foot = box
    frame = p.copy(); frame[top:foot + round(16 * s), left:right] = 0; return Image.fromarray(frame), Image.fromarray(p[top:foot, left:mid]), Image.fromarray(p[top:foot, mid:right])

def seamless(image, overlap):
    """Repeats downward: the end fades into the beginning."""
    p = np.asarray(image).astype(np.float32); k = np.linspace(0, 1, overlap)[:, None, None]; k = k * k * (3 - 2 * k); p[:overlap] = p[-overlap:] * (1 - k) + p[:overlap] * k; return Image.fromarray(p[:-overlap].round().clip(0, 255).astype(np.uint8))

if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4]); only = set(sys.argv[4:]); out = project / 'public/assets/palang-pintu'; (out / 'foto').mkdir(parents=True, exist_ok=True); pieces.mkdir(parents=True, exist_ok=True)
    for name in SHEETS:
        if not list(pieces.glob(f'{name}-*.png')): potong.cut(sheets, name, pieces)
    want = lambda name: not only or name in only; piece = lambda source: clean(Image.open(pieces / f'{source}.png'), source); plain = lambda image, name, quality=78: image.save(out / f'{name}.webp', quality=quality, alpha_quality=80, method=6)
    def carve(name, image, quality=76):
        plain(image, name, quality); line, time = carved(image)
        line.resize((round(image.width * .6), round(image.height * .6)), Image.LANCZOS).save(out / f'{name}-garis.webp', quality=30, method=6); time.save(out / f'{name}-waktu.webp', lossless=True, method=6)
    for name, (source, width) in CARVED.items():
        if not want(name): continue
        image = resized(piece(source), width); carve(name, image)
        if name == 'pintu':
            for part, cut in zip(('kusen', 'daun-kiri', 'daun-kanan'), door(image, width)): plain(cut, part)
        if name == 'masjid':
            p = np.asarray(image)[452:648, 257:372].copy(); Y, X = np.mgrid[:196, :115]; arch = np.where(Y < 60, (np.hypot((X - 57) / 57, (Y - 60) / 60) < 1), True); p[..., 3] = nd.gaussian_filter(arch.astype(np.float32), .6) * 255; plain(Image.fromarray(p[:, :58]), 'masjid-daun-kiri'); plain(Image.fromarray(p[:, 58:]), 'masjid-daun-kanan')
        if name == 'opelet':
            whole = piece(source); p = np.asarray(whole).copy(); cy, cx, r = 530, 347, 107; Y, X = np.mgrid[:p.shape[0], :p.shape[1]]; p[..., 3] = np.clip(r - np.hypot(X - cx - 3, Y - cy - 3), 0, 1) * 255; plain(resized(Image.fromarray(p[cy + 3 - r:cy + 3 + r, cx + 3 - r:cx + 3 + r]), 170), 'roda')
    for name, (i, left) in LAND.items():
        if want(name): image = piece(f'alam-{i}'); carve(name, image.crop((left, 0, left + WINDOW, image.height - 6)), 68)
    for name, (source, width) in PLAIN.items():
        if not want(name): continue
        image = resized(piece(source), width); plain(image.transpose(Image.FLIP_LEFT_RIGHT) if name in FLIP else image, name)
    for name, source in STRIPS.items():
        if not want(name): continue
        image = piece(source); image = image.crop((300, 3, 2000, image.height - 3)); plain(image if name != 'kembang-pagar' else image, name, 70)
    if want('latar'):
        for name, width, quality in (('pagi', 1000, 66), ('malam', 1000, 60)): resized(Image.open(sheets / f'latar-{name}.jpg').convert('RGB'), width).save(out / f'latar-{name}.webp', quality=quality, method=6)
    if want('papan-kayu'):
        # The wall of planks, evened out so that it can go on for as long as a section needs. Nearly
        # white, because every section multiplies it by the colour of its own paint.
        wall = np.asarray(seamless(resized(level(Image.open(sheets / 'latar-sampul.jpg').convert('RGB'), 260), 900), 260)).astype(np.float32); wall = Image.fromarray((wall / np.percentile(wall, 70, (0, 1)) * 250).clip(0, 255).round().astype(np.uint8)); wall.save(out / 'dinding.webp', quality=58, method=6)
    if want('tegel'): Image.open(sheets / 'tegel.jpg').convert('RGB').resize((900, 900), Image.LANCZOS).save(out / 'tegel.webp', quality=64, method=6)
    if want('foto'):
        for name, names in PHOTOS.items():
            image = Image.open(sheets / f'{name}.jpg').convert('RGB'); s = image.width / 1333
            for i, photo in enumerate(names): x, y = (57, 695)[i % 2], (70, 1029)[i // 2] + (3 if photo in ('laila', 'husni') else 14); image.crop(tuple(round(v * s) for v in (x, y, x + 581, y + 871))).resize((800, 1200), Image.LANCZOS).save(out / 'foto' / f'{photo}.webp', quality=78, method=6)
    names = [*CARVED, *LAND, 'kusen', 'daun-kiri', 'daun-kanan', 'masjid-daun-kiri', 'masjid-daun-kanan', 'roda', *PLAIN, *STRIPS]; atlas = {name: [*Image.open(out / f'{name}.webp').size, int(name in CARVED or name in LAND)] for name in names if (out / f'{name}.webp').exists()}
    if len(atlas) == len(names): (project / 'src/palang-pintu-atlas.js').write_text('// Written by tools/palang-pintu/gambar.py: width, height, and 1 when the piece is sawn and painted on screen.\nexport const ATLAS = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in atlas.items()) + ',\n};\n')
    print(sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024, 'KB', len(atlas), '/', len(names))
