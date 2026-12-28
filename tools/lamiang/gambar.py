"""Cuts and packs the Lamiang sheets: python gambar.py <folder of sheets> <folder for the pieces> <project> [names]

Everything is beadwork, so every piece is one picture and the page itself lets the beads fall into place. What is made here:
the gate gets taller posts for a phone, the gong hangs loose from its rack so that it can be struck, the front of the jar is a
layer of its own, all poses of the hornbill look out of the same eye, the bride's headdress is strung again with five
upright feathers, and the morning sky is woven from the beads of the evening sky."""
import sys, json, numpy as np
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator as curve
TOOLS = Path(__file__).resolve().parents[1]; sys.path[:0] = [str(TOOLS / 'walasuji'), str(TOOLS / 'truntum'), str(TOOLS / 'lamiang')]
import kunci
from gambar import seamless, even
from kemas import resized

# name: (piece, width)
PIECES = {
    'betang': ('betang-0', 960), 'penari-1': ('penari-0', 330), 'penari-2': ('penari-1', 236), 'penari-3': ('penari-2', 350), 'penari-4': ('penari-3', 252),
    'jukung': ('jukung-0', 640), 'jukung-kecil': ('jukung-1', 460), 'dayung': ('jukung-2', 70), 'lanting': ('jukung-3', 480), 'dermaga': ('jukung-4', 460),
    'pohon': ('pohon-0', 480), 'palem': ('pohon-1', 420), 'semak': ('pohon-2', 420), 'matahari': ('langit-0', 320), 'awan': ('langit-1', 440), 'bulan': ('langit-2', 300), 'awan-dua': ('langit-3', 340), 'awan-kecil': ('langit-6', 260),
    'bintang': ('langit-4', 180), 'bintang-dua': ('langit-7', 130), 'kupu-1': ('langit-8', 170), 'kupu-2': ('langit-10', 190), 'kupu-3': ('langit-13', 170), 'kunang-1': ('langit-9', 170), 'kunang-2': ('langit-11', 124), 'kunang-3': ('langit-12', 164),
    'pesilat-1': ('pesilat-0', 340), 'pesilat-2': ('pesilat-1', 311), 'pesilat-3': ('pesilat-2', 308), 'pesilat-4': ('pesilat-3', 324), 'garing': ('garing-0', 700),
    'garantung': ('garantung-0', 480), 'gong-rebah': ('garantung-1', 460), 'gandang': ('garantung-2', 160), 'kecapi': ('garantung-3', 128), 'pemukul': ('garantung-4', 260), 'suling': ('garantung-5', 48),
    'talawang': ('balanga-0', 180), 'balanga': ('balanga-1', 480), 'tutup': ('balanga-2', 260), 'ikat': ('kepala-1', 460),
    'ikan': ('hidangan-0', 440), 'juhu': ('hidangan-1', 330), 'nasi': ('hidangan-2', 320), 'lepet': ('hidangan-3', 350), 'kelapa': ('hidangan-4', 250), 'buah': ('hidangan-5', 370),
    'lis-tingang': ('sulur-0', 860), 'lis-sulur': ('sulur-1', 720), 'tegak': ('sulur-2', 150), 'siku': ('sulur-3', 400), 'cakra': ('sulur-5', 340), 'kartu': ('kartu-0', 900), 'papan': ('kartu-1', 900),
    'sudut': ('rangkaian-0', 600), 'hamparan': ('rangkaian-1', 1000), 'anggrek': ('satuan-0', 200), 'kantong': ('satuan-1', 130), 'kecombrang': ('satuan-3', 170), 'jumbai': ('satuan-7', 100), 'persegi': ('bingkai-0', 860), 'oval': ('bingkai-1', 780),
}
# The landscape strips: only the part that a phone can show, in the picture's own size.
LAND = {'hutan-1': ('hutan-0', 640, 1500), 'hutan-2': ('hutan-1', 200, 1500), 'hutan-3': ('hutan-2', 420, 1500), 'hutan-4': ('hutan-3', 620, 1500), **{f'air-{i + 1}': (f'sungai-{i}', 420, 1500) for i in range(4)}}
STRIPS = {'pita-sulur': 'pembatas-0', 'pita-wajik': 'pembatas-1', 'pita-lonceng': 'pembatas-2', 'pita-pakis': 'pembatas-3'}
PHOTOS = {'potret': ['nila', 'rangga', 'halaman', 'tangga'], 'momen': ['titian', 'perahu', 'lamiang', 'dermaga']}
# Beads for the threads, which the page draws itself. All lie with their hole along the thread.
BEADS = ['lamiang-2', 'lamiang-3', 'lamiang-4', 'lamiang-5', 'lamiang-6', 'lamiang-7', 'lamiang-8', 'lamiang-9', 'lamiang-0', 'satuan-2', 'satuan-5', 'satuan-6', 'lamiang-12']
# The beads along the edge of a card, from corner to corner: on bark cloth and on black cloth.
RIMS = {'tepi': [2, 3, 3, 6, 2, 6, 3, 3, 2], 'tepi-gelap': [2, 3, 3, 5, 2, 5, 3, 3, 2]}
# Poses of the hornbill, with the eye of each on the sheet.
BIRD = {'hinggap': (0, 565, 289), 'hormat': (1, 1433, 399), 'naik': (2, 2199, 531), 'datar': (3, 614, 1129), 'turun': (4, 1427, 1081), 'luncur': (5, 2201, 1150)}

def taller(image, fields=2):
    """The posts of the gate, made longer by one whole field of their pattern, so that the names have room under the beam."""
    p = np.asarray(image); h, w = p.shape[:2]; rows = p[..., :3].astype(np.float32); solid = np.nonzero(p[960:1000, :, 3].min(0) > 200)[0]; post = np.zeros(w, bool); post[solid.min() - 3:solid.max() + 4] = True; post[solid[solid < w / 2].max() + 4:solid[solid > w / 2].min() - 3] = False
    # Where does the band under the beam come back? The field between the two bands is what is repeated.
    first, left = 425, solid[solid < w / 2]; probe = rows[first:first + 70, left]; step = min(range(480, 660), key=lambda d: np.abs(rows[first + d:first + d + 70, left] - probe).mean())
    lower = p[first:].copy(); lower[:step, ~post] = 0; field = lower[:step]; return Image.fromarray(np.concatenate([p[:first + step], *[field] * (fields - 1), lower]))

def feather(image):
    """The tall middle feather of the groom's cloth, cut out along its own row of yellow beads."""
    b = np.asarray(image); h, w = b.shape[:2]; at = [380, 480, 530, 555, 580, 605, 630, 655, 680, 702]; left = curve(at, [329, 334, 338, 342.7, 347.7, 353, 358.3, 364.3, 371, 378]); right = curve(at, [483.5, 477.3, 472.7, 469, 465.7, 460, 455, 450, 441.7, 433])
    x, y = np.meshgrid(np.arange(w), np.arange(h)); m = np.zeros((h, w)); lab, _ = nd.label(b[:380, :, 3] > 20); m[:380] = lab == lab[200, 405]; row = np.arange(380, 703); m[380:703] = np.clip(x[380:703] - left(row)[:, None] + .5, 0, 1) * np.clip(right(row)[:, None] - x[380:703] + .5, 0, 1)
    f = b.copy(); f[..., 3] = (f[..., 3] * m).astype(np.uint8); return Image.fromarray(f[:704, 300:511])
def headdress(bride, groom):
    """The band of the bride with five feathers that stand close together. The sheet had a half circle of them."""
    a = np.asarray(bride).copy(); h, w = a.shape[:2]; one = feather(groom); edge = curve([0, 275, 300, 350, 400, 450, 537, 625, 675, 725, 770, 800, 807, w], [1200, 1064, 1051, 1040, 1032.5, 1027, 1024, 1027, 1032, 1039, 1049, 1061, 1071, 1200])
    a[..., 3] = (a[..., 3] * np.clip(np.arange(h)[:, None] - edge(np.arange(w))[None] + .5, 0, 1)).astype(np.uint8); a[:1075, :269, 3] = 0; a[:1075, 812:, 3] = 0; sheet = Image.new('RGBA', (w, h))
    def shade(on, alpha, by, soft, strength): c = np.asarray(on).astype(np.float32).copy(); c[..., :3] *= (1 - nd.gaussian_filter(np.roll(alpha, by, (0, 1)), soft) * strength * (1 - alpha))[..., None]; return c
    for turn, size, side in ((20, .94, 92), (10, 1.06, 48), (0, 1.16, 0)):
        for sign in ((-1, 1) if turn else (1,)):
            f = one.resize((round(one.width * size), round(one.height * size)), Image.LANCZOS); q = Image.new('RGBA', (2000, 2000)); q.paste(f, (1000 - round(105 * size), 1000 - f.height)); layer = Image.new('RGBA', sheet.size); layer.paste(q.rotate(-turn * sign, Image.BICUBIC), (537 + side * sign - 1000, 75))
            sheet = Image.fromarray(shade(sheet, np.asarray(layer)[..., 3] / 255, (8, 5), 9, .5).astype(np.uint8)); sheet.alpha_composite(layer)
    c = shade(sheet, a[..., 3] / 255, (-6, 0), 8, .45); c[1090:, :, 3] = 0; sheet = Image.fromarray(c.astype(np.uint8)); sheet.alpha_composite(Image.fromarray(a)); return sheet.crop(sheet.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox())

def gong(image):
    """Takes the gong and its rope off the rack. Returns the empty rack, the gong, and where it hangs."""
    p = np.asarray(image).copy(); h, w = p.shape[:2]; mask = np.zeros((h, w), bool); mask[270:1010, 186:w - 178] = True; lab, n = nd.label(mask & (p[..., 3] > 8)); mask &= lab == 1 + int(np.argmax(nd.sum(lab > 0, lab, range(1, n + 1)))); ys, xs = np.nonzero(mask & (p[..., 3] > 8)); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); q = p.copy(); q[~mask] = 0; p[mask] = 0
    return Image.fromarray(p), Image.fromarray(q).crop(box), box
def front_of_jar(image):
    """Everything from the front rim of the mouth down: a card that comes out rises from behind it."""
    p = np.asarray(image).copy(); y, x = np.mgrid[:p.shape[0], :p.shape[1]].astype(np.float32); rim = 66 + 52 * np.sqrt(np.clip(1 - ((x - p.shape[1] / 2) / 196) ** 2, 0, 1)); p[..., 3] = (p[..., 3] * np.clip((y - rim) / 2 + .5, 0, 1)).astype(np.uint8); return Image.fromarray(p)
def birds(pieces):
    """Every pose on one canvas, with the eye always in the same place: the wings beat around one body."""
    places = json.loads((pieces / 'tingang.json').read_text()); out = {}
    for name, (i, x, y) in BIRD.items(): image = Image.open(pieces / f'tingang-{i}.png').convert('RGBA'); sheet = Image.new('RGBA', (1000, 1080)); sheet.alpha_composite(image, (770 + places[i][0] - x, 440 + places[i][1] - y)); out[f'tingang-{name}'] = resized(sheet, 420)
    return out
def beads(pieces):
    """All beads in one picture, 80 high, side by side; the page needs only their widths."""
    row = [Image.open(pieces / f'{name}.png').convert('RGBA') for name in BEADS]; row = [image.resize((round(image.width * 80 / image.height), 80), Image.LANCZOS) for image in row]; sheet = Image.new('RGBA', (sum(i.width + 4 for i in row), 80)); x, spots = 0, []
    for image in row: sheet.paste(image, (x, 0)); spots.append([x, image.width]); x += image.width + 4
    return sheet, spots

def button(pieces):
    """The long red bead as a button: its two ends keep their shape, only the middle grows."""
    image = Image.open(pieces / 'lamiang-0.png').convert('RGBA'); return image.resize((round(image.width * 120 / image.height), 120), Image.LANCZOS)
def rim(pieces, order, bead=26):
    """One string of beads around a square, to be used as a border: the four corners stay, the sides repeat."""
    side = len(order); size = side * bead; sheet = Image.new('RGBA', (size, size))
    for i, n in enumerate(order):
        a = Image.open(pieces / f'lamiang-{n}.png').convert('RGBA').resize((bead + 1, bead), Image.LANCZOS); up = a.rotate(90, expand=True)
        for y in (0, size - bead): sheet.alpha_composite(a, (min(size - bead - 1, i * bead), y))
        if 0 < i < side - 1: [sheet.alpha_composite(up, (x, i * bead - 1)) for x in (0, size - bead)]
    return sheet
def forest(sheets):
    """Rows of beads in the green of the forest, seen from above. The tile meets its own mirror image."""
    p = np.asarray(morning(sheets).crop((120, 120, 680, 680))).astype(np.float32); v = p.mean(2); z = v - nd.uniform_filter(v, 81); y, x = np.mgrid[:560, :560] / 560; patch = np.sin(x * 6.28 + 1) * np.sin(y * 6.28 + 2) * .05; p = np.array([44, 82, 56])[None, None] * (1 + patch + z / 130)[..., None]
    p = np.concatenate([p, p[::-1]]); p = np.concatenate([p, p[:, ::-1]], 1); return Image.fromarray(p.clip(0, 255).astype(np.uint8)).resize((840, 840), Image.LANCZOS)
def yard(sheets, pieces):
    """The ground in front of the longhouse: the green rows with a string of yellow beads along the upper edge, as on the drawn strips."""
    tile = forest(sheets).resize((560, 560), Image.LANCZOS); sheet = Image.new('RGBA', (1500, 420)); [sheet.paste(tile, (x, 14)) for x in range(0, 1500, 560)]; bead = Image.open(pieces / 'lamiang-3.png').convert('RGBA').resize((21, 20), Image.LANCZOS)
    x = np.arange(1500); top = 16 + 8 * np.sin(x / 1500 * 6.283 * 2) + 4 * np.sin(x / 1500 * 6.283 * 5 + 1); p = np.asarray(sheet).copy(); p[np.arange(420)[:, None] < top[None]] = 0; shade = 1 - .4 * np.exp(-np.clip(np.arange(420)[:, None] - top[None], 0, None) / 14); p[..., :3] = p[..., :3] * shade[..., None]; sheet = Image.fromarray(p)
    for i in range(0, 1500, 20): sheet.alpha_composite(bead, (min(i, 1479), max(0, round(top[min(i + 10, 1499)]) - 10)))
    return sheet
def water(pieces):
    """The rows of the river without its banks, for a river that winds: the page lays it along its course."""
    p = np.asarray(Image.open(pieces / 'sungai-1.png').convert('RGB')); h, w = p.shape[:2]; p = p[round(h * .3):round(h * .9), 200:1700].astype(np.float32); n = 200; t = np.linspace(0, 1, n)[None, :, None]; p[:, :n] = p[:, :n] * t + p[:, -n:] * (1 - t); return Image.fromarray(p[:, :-n].astype(np.uint8))

def inner(sheets, name): s = Image.open(sheets / f'{name}.jpg').convert('RGB'); k = s.width / 1125; return s, k
def evening(sheets): s, k = inner(sheets, 'senja'); return s.crop((round(24 * k), round(24 * k), round(1100 * k), round(1974 * k)))
def morning(sheets):
    """The same rows of beads as the evening sky, in the colours of a misty morning."""
    s, k = inner(sheets, 'senja'); s = np.asarray(s.crop((round(24 * k), round(24 * k), round(1100 * k), round(1318 * k)))).astype(np.float32); v = s.max(2); low = nd.uniform_filter(v, 61); z = np.clip((v - low) / (np.sqrt(nd.uniform_filter((v - low) ** 2, 61)) + 4), -2.6, 2.6); y = np.linspace(0, 1, s.shape[0])
    sky = np.stack([curve([0, .35, .7, .88, 1], c)(y) for c in ([176, 208, 232, 240, 232], [190, 212, 228, 228, 222], [172, 198, 214, 194, 206])], 1)[:, None]; p = sky * (.9 + .06 * z)[..., None]; p += (255 - p) * np.clip(z - 1.6, 0, 1)[..., None] * .22; return Image.fromarray(p.clip(0, 255).astype(np.uint8))
def night(sheets):
    """Without its yellow frame, and without the single rows of beads that crossed the sky like wires."""
    s, k = inner(sheets, 'malam'); p = np.asarray(s.crop((round(34 * k), round(33 * k), round(1091 * k), round(1966 * k)))).astype(np.float32).copy()
    for y in (386, 589, 825, 998, 1126):
        mid = round((y - 33) * k); half, away = 24, 58; rows = np.arange(mid - half, mid + half); t = np.clip((half - np.abs(rows - mid)) / 8, 0, 1)[:, None, None]; p[rows] = p[rows] * (1 - t) + p[rows - away] * t
    return Image.fromarray(p.clip(0, 255).astype(np.uint8))

def work(job):
    kind, args, sheets, pieces, out = job; raw = lambda source: Image.open(pieces / f'{source}.png').convert('RGBA'); plain = lambda image, name, quality=74: image.save(out / f'{name}.webp', quality=quality, alpha_quality=82, method=6); news = {}
    if kind == 'piece':
        name, (source, width) = args; image = raw(source)
        if name == 'garantung': rack, disc, box = gong(image); news['gong'] = [round(v, 2) for v in (box[0] / image.width * 100, box[1] / image.height * 100, (box[2] - box[0]) / image.width * 100, (box[3] - box[1]) / image.height * 100)]; plain(resized(disc, round(disc.width * width / image.width)), 'gong'); image = rack
        if name == 'balanga': plain(resized(front_of_jar(image), width), 'balanga-depan')
        plain(resized(image, width), name)
    if kind == 'land': name, (source, left, window) = args; image = raw(source); plain(image.crop((left, 0, left + window, image.height - 3)), name, 70)
    if kind == 'strip': name, source = args; image = raw(source); plain(image.crop((0, 3, image.width, image.height - 3)).resize((1240, round((image.height - 6) * 1240 / image.width)), Image.LANCZOS), name)
    if kind == 'gapura': plain(resized(taller(raw('gapura-0')), 1000), 'gapura', 70)
    if kind == 'mahkota': plain(resized(headdress(raw('kepala-0'), raw('kepala-1')), 480), 'mahkota')
    if kind == 'tingang': [plain(image, name) for name, image in birds(pieces).items()]
    if kind == 'tombol': plain(button(pieces), 'tombol', 88)
    if kind == 'tepi': [plain(rim(pieces, order), name, 86) for name, order in RIMS.items()]
    if kind == 'rimba': forest(sheets).save(out / 'rimba.webp', quality=60, method=6)
    if kind == 'halaman': plain(yard(sheets, pieces), 'halaman', 66)
    if kind == 'arus': image = water(pieces); image.resize((round(image.width * 160 / image.height), 160), Image.LANCZOS).save(out / 'arus.webp', quality=70, method=6)
    if kind == 'manik': sheet, news['manik'] = beads(pieces); plain(sheet, 'manik', 84)
    if kind == 'latar':
        image = {'pagi': morning, 'senja': evening, 'malam': night}[args](sheets); wide = {'pagi': 1000, 'senja': 1160, 'malam': 1300}[args]; x = (image.width - wide) // 2; image = image.crop((x, 0, x + wide, image.height)); image.resize((900, round(image.height * 900 / wide)), Image.LANCZOS).save(out / f'latar-{args}.webp', quality=58, method=6)
    if kind == 'nyamu': seamless(seamless(even(Image.open(sheets / 'nyamu.jpg').convert('RGB').crop((180, 700, 1280, 1800)), 90), 170), 170, 1).resize((720, 720), Image.LANCZOS).save(out / 'nyamu.webp', quality=66, method=6)
    if kind == 'kain': seamless(seamless(even(night(sheets).crop((160, 90, 1000, 930)), 80), 120), 120, 1).resize((560, 560), Image.LANCZOS).save(out / 'kain.webp', quality=70, method=6)
    if kind == 'panel': Image.open(sheets / 'panel.jpg').convert('RGB').crop((535, 535, 1516, 1516)).resize((600, 600), Image.LANCZOS).save(out / 'panel.webp', quality=66, method=6)
    if kind == 'foto':
        name, names = args; image = Image.open(sheets / f'{name}.jpg').convert('RGB')
        for i, photo in enumerate(names): x, y = (53, 859)[i % 2], (53, 1276)[i // 2]; image.crop((x, y + 14, x + 752, y + 14 + 1128)).resize((800, 1200), Image.LANCZOS).save(out / 'foto' / f'{photo}.webp', quality=80, method=6)
    return news

if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4]); only = set(sys.argv[4:]); out = project / 'public/assets/lamiang'; (out / 'foto').mkdir(parents=True, exist_ok=True); pieces.mkdir(parents=True, exist_ok=True)
    jobs = [('piece', i) for i in PIECES.items()] + [('land', i) for i in LAND.items()] + [('strip', i) for i in STRIPS.items()] + [(k, None) for k in ('gapura', 'mahkota', 'tingang', 'manik', 'nyamu', 'kain', 'panel', 'tombol', 'tepi', 'rimba', 'arus', 'halaman')] + [('latar', n) for n in ('pagi', 'senja', 'malam')] + [('foto', i) for i in PHOTOS.items()]
    if only: jobs = [j for j in jobs if j[0] in only or (j[1][0] if isinstance(j[1], tuple) else j[1]) in only]
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(kunci.cut, *zip(*[(sheets, name, pieces) for name in kunci.SHEETS if not (pieces / f'{name}.json').exists()]))) if any(not (pieces / f'{n}.json').exists() for n in kunci.SHEETS) else None
        news = {k: v for r in pool.map(work, [(k, a, sheets, pieces, out) for k, a in jobs]) for k, v in r.items()}
    print(news); names = [*PIECES, *LAND, *STRIPS, 'gapura', 'mahkota', 'gong', 'balanga-depan', 'halaman', *(f'tingang-{n}' for n in BIRD)]; atlas = {name: [*Image.open(out / f'{name}.webp').size] for name in names if (out / f'{name}.webp').exists()}
    if len(atlas) == len(names): (project / 'src/lamiang-atlas.js').write_text('// Written by tools/lamiang/gambar.py: width and height of every piece.\nexport const ATLAS = {\n' + ',\n'.join(f'  {json.dumps(n)}: {json.dumps(v)}' for n, v in atlas.items()) + ',\n};\n')
    print(sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024, 'KB', len(atlas), '/', len(names), [n for n in names if n not in atlas][:9])
