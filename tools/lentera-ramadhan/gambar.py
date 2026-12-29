"""Cuts and packs the Lentera Ramadhan sheets: python gambar.py <folder of sheets> <folder for the pieces> <project> [names]

The cutting starts from tools/truntum and tools/walasuji. What is different here: the hanging brass lantern on the
curved lamp post is separated so it can sway freely on its hook, the bedug mallet is also prepared as a vertical stick
for the hanging kentongan, and every gilded piece gets `-emas`, a mask of only its gold so light can sweep across it."""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd

TOOLS = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(TOOLS / 'walasuji'), str(TOOLS / 'truntum')]
import potong
from gambar import clean, even, seamless
from kemas import resized

SHEETS = 'gerbang lentera masjid alam langit senja-air penjaga bedug untai hadiah hiasan-kepala bunga bingkai pembatas'.split()

# name: (piece, max_width)
PIECES = {
    'gerbang': ('gerbang-0', 520),
    'tiang-lentera': ('lentera-0', 440), 'fanus': ('lentera-1', 300), 'lentera-bulat': ('lentera-2', 280),
    'pelita-kanan': ('lentera-3', 320), 'pelita-kiri': ('lentera-4', 320),
    'menara-tinggi': ('masjid-0', 240), 'menara-sedang': ('masjid-1', 210), 'masjid': ('masjid-2', 520),
    'riwaq': ('masjid-3', 380), 'gapura-kecil': ('masjid-4', 240),
    'hilal': ('langit-0', 380), 'matahari': ('langit-1', 380), 'bintang': ('langit-2', 360),
    'masjid-kolam': ('senja-air-0', 560), 'masjid-laut': ('senja-air-1', 560), 'dhow': ('senja-air-2', 420),
    'payung-hijau': ('penjaga-0', 380), 'bukhur': ('penjaga-1', 260), 'payung-krem': ('penjaga-2', 380),
    'pohon-zaitun': ('penjaga-3', 240), 'pohon-jeruk': ('penjaga-4', 240), 'tangga': ('penjaga-5', 620),
    'papan': ('bedug-0', 560), 'kentongan': ('bedug-1', 220), 'gambus': ('bedug-2', 320),
    'bedug': ('bedug-3', 520), 'pemukul': ('bedug-4', 280), 'rebana': ('bedug-5', 340),
    'medalion': ('untai-0', 480), 'lentera-bintang': ('untai-1', 280), 'lentera-tetes': ('untai-2', 210),
    'lampu-kitab': ('untai-4', 400),
    'quran': ('hadiah-0', 420), 'peti': ('hadiah-1', 420), 'tutup': ('hadiah-2', 400),
    'kain-lipat': ('hadiah-3', 400), 'dallah': ('hadiah-4', 420), 'cincin': ('hadiah-5', 360),
    'mahkota': ('hiasan-kepala-0', 560), 'songkok': ('hiasan-kepala-1', 460),
    'pawai-1': ('hiasan-kepala-2', 320), 'pawai-2': ('hiasan-kepala-3', 320), 'pawai-3': ('hiasan-kepala-4', 320),
    'sudut': ('bunga-4', 460), 'untai': ('bunga-6', 620),
    'persegi': ('bingkai-0', 640), 'oval': ('bingkai-1', 640),
}

# Landscape strips: full trimmed width, crisp for wide viewports.
LAND = {
    'bukit': ('alam-0', 7, 956), 'desa': ('alam-1', 7, 956),
    'taman': ('alam-2', 7, 956), 'semak': ('alam-3', 7, 956),
    'ombak': ('senja-air-3', 7, 956),
}

PLAIN = {
    'awan': ('langit-3', 460), 'awan-kecil': ('langit-4', 340),
    'burung-naik': ('langit-5', 280), 'burung-datar': ('langit-6', 320),
    'burung-turun': ('langit-7', 300), 'burung-kanan': ('langit-8', 240),
    'zaitun': ('bunga-0', 300), 'tangkai-melati': ('bunga-1', 210), 'ketupat': ('bunga-2', 220),
    'mawar': ('bunga-3', 210), 'melati': ('bunga-5', 220), 'pelita-air': ('bunga-7', 240),
}

STRIPS = {'zelij': 'pembatas-0', 'rumbai': 'pembatas-1', 'ukir': 'pembatas-2', 'kembang': 'pembatas-3'}

PHOTOS = {
    'potret': ['nadia', 'rayhan', 'serambi', 'gerbang-foto'],
    'momen': ['lentera-foto', 'kolam-foto', 'cincin-foto', 'senja-foto'],
}

GOLD = (
    'gerbang masjid hilal bintang fanus lentera-bulat medalion mahkota songkok '
    'persegi oval bedug papan tutup cincin payung-hijau payung-krem bukhur quran dallah'
).split()

SPLIT = 302  # Straight right cut edge of gerbang-0 so left and mirrored-right halves meet cleanly
LENTERA_GANTUNG = [(134, 152), (254, 152), (254, 470), (134, 470)]
ROUND = 4


def fit(image, max_w):
    return image if image.width <= max_w else resized(image, max_w)


def inside(points, size, soft=.6):
    big = Image.new('L', (size[0] * ROUND, size[1] * ROUND))
    ImageDraw.Draw(big).polygon([(x * ROUND, y * ROUND) for x, y in points], fill=255)
    return nd.gaussian_filter(np.asarray(big.resize(size, Image.BOX)).astype(np.float32) / 255, soft)


def layer(p, mask):
    out = p.astype(np.float32).copy()
    out[..., 3] *= mask
    return Image.fromarray(out.round().clip(0, 255).astype(np.uint8))


def tight(image, pad=2):
    x0, y0, x1, y1 = image.getchannel('A').point(lambda v: 255 * (v > 16)).getbbox()
    return max(0, x0 - pad), max(0, y0 - pad), min(image.width, x1 + pad), min(image.height, y1 + pad)


def place(box, size):
    return [round(v, 2) for v in (
        box[0] / size[0] * 100, box[1] / size[1] * 100,
        (box[2] - box[0]) / size[0] * 100, (box[3] - box[1]) / size[1] * 100,
    )]


def lamp_post(image):
    """Separates the hanging lantern from the curved lamp post right at its chain link."""
    p = np.asarray(image)
    m = inside(LENTERA_GANTUNG, image.size, .5)
    body = p.astype(np.float32).copy()
    body[..., 3] *= 1 - m
    return Image.fromarray(body.round().clip(0, 255).astype(np.uint8)), {'lentera-gantung': layer(p, m)}


def gold(image, low_light=0):
    """Only the antique gold of a drawing: warm, luminous, never green foliage or dark cedar."""
    p = np.asarray(image.convert('RGBA')).astype(np.float32) / 255
    r, g, b, a = p[..., 0], p[..., 1], p[..., 2], p[..., 3]
    high, low = p[..., :3].max(-1), p[..., :3].min(-1)
    strong = (high - low) / np.maximum(high, .01)
    turn = (g - b) / np.maximum(high - low, .01)
    m = (
        np.clip((strong - .30 + low_light) / .16, 0, 1)
        * np.clip((turn - .46) / .14, 0, 1)
        * np.clip((high - .48 + low_light) / .22, 0, 1)
        * (r >= g) * a
    )
    m = nd.gaussian_filter(m, .8)
    shape = np.zeros((*m.shape, 4), np.uint8)
    shape[..., :3] = 255
    shape[..., 3] = (np.clip(m * 1.15, 0, 1) * 255).round()
    return Image.fromarray(shape)


def tile(image, period, spans, size):
    n = round(period * spans)
    m = round(period * .35)
    x0 = max(20, (image.width - n - m) // 2)
    y0 = max(20, (image.height - n - m) // 2)
    crop = image.crop((x0, y0, x0 + n + m, y0 + n + m))
    return seamless(seamless(crop, m), m, 1).resize((size, size), Image.LANCZOS)


def tail(strip):
    """The geometric emerald-and-gold story ribbon, waving down in one seamless vertical period."""
    p = np.asarray(strip.convert('RGBA')).astype(np.float32)
    # Trim top/bottom empty border so the ribbon fills its height cleanly
    a = p[..., 3]
    ys = np.nonzero(a.max(axis=1) > 128)[0]
    p = p[ys[0]:ys[-1] + 1]
    h, _ = p.shape[:2]
    beat = 94
    turns = 5
    long = beat * turns
    overlap = 32
    p = p[:, 24:24 + long + overlap]
    k = np.linspace(0, 1, overlap)[None, :, None]
    p[:, :overlap] = p[:, :overlap] * k + p[:, -overlap:] * (1 - k)
    p = p[:, :long]

    wide, tall = 900, 1500
    swing = 230
    Y, X = np.mgrid[:tall, :wide].astype(np.float32)
    u = Y / tall * 2 * np.pi
    mid = wide / 2 + np.sin(u) * swing
    slope = np.cos(u) * swing * 2 * np.pi / tall
    thin = np.sqrt(1 + slope ** 2)
    # Scale ribbon width nicely for phone readability
    half = h * 1.45 * (.66 + .34 * np.abs(np.cos(u)))
    off = (X - mid) / thin / half
    step = np.sqrt(1 + (np.cos(np.linspace(0, 2 * np.pi, tall)) * swing * 2 * np.pi / tall) ** 2)
    run = np.concatenate([[0], np.cumsum(step)[:-1]]) / step.sum() * long
    along = (run[Y.astype(int)] + off * half * slope / thin) % long
    rows = (off * .5 + .5) * (h - 1)
    band = [nd.map_coordinates(p[..., i], [rows, along], order=1, mode='grid-wrap' if i < 3 else 'constant', cval=0) for i in range(4)]
    out = np.dstack(band)
    out[..., 3] *= np.clip((1 - np.abs(off)) * 36, 0, 1)
    light = 1 + .18 * np.sin(u + .7) - .10 * np.abs(off)
    out[..., :3] *= light[..., None]
    return Image.fromarray(out.round().clip(0, 255).astype(np.uint8))


if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4])
    only = set(sys.argv[4:])
    out = project / 'public/assets/lentera-ramadhan'
    (out / 'foto').mkdir(parents=True, exist_ok=True)
    pieces.mkdir(parents=True, exist_ok=True)

    for name in SHEETS:
        if not list(pieces.glob(f'{name}-[0-9]*.png')):
            potong.cut(sheets, name, pieces)

    want = lambda name: not only or name in only
    raw = lambda source: Image.open(pieces / f'{source}.png').convert('RGBA')
    piece = lambda source: clean(raw(source))
    plain = lambda image, name, quality=80: image.save(out / f'{name}.webp', quality=quality, alpha_quality=86, method=6)

    for name, (source, width) in PIECES.items():
        if not want(name):
            continue
        image = raw(source)
        if name == 'gerbang':
            image = image.crop((0, 0, SPLIT, image.height))
        parts = {}
        image = clean(image).crop((3, 3, image.width + 3, image.height + 3))
        if name == 'gerbang':
            p = np.asarray(image).copy()
            p[:, -4:] = p[:, -7:-3]
            image = Image.fromarray(p)
        if name == 'tiang-lentera':
            image, parts = lamp_post(image)
        small = fit(image, width)
        plain(small, name, 79)
        scale = small.width / image.width
        for part, drawing in parts.items():
            box = tight(drawing)
            cut = drawing.crop(box)
            print('part', part, place(box, image.size))
            plain(cut.resize((max(1, round(cut.width * scale)), max(1, round(cut.height * scale))), Image.LANCZOS), part, 84)
        if name in GOLD:
            g = gold(small, .08 * (name in ('gerbang', 'masjid')))
            resized(g, max(48, round(small.width * .6))).save(out / f'{name}-emas.webp', quality=24, alpha_quality=60, method=6)

    # Vertical wooden mallet for the hanging kentongan in Kehadiran
    if want('stik'):
        mallet = piece('bedug-4').rotate(90, expand=True)
        box = tight(mallet)
        plain(fit(mallet.crop(box), 100), 'stik', 82)

    for name, (source, left, window) in LAND.items():
        if want(name):
            image = piece(source)
            plain(image.crop((left + 3, 3, min(image.width - 3, left + window + 3), image.height - 6)), name, 76)

    for name, (source, width) in PLAIN.items():
        if want(name):
            plain(fit(piece(source), width), name, 80)

    for name, source in STRIPS.items():
        if want(name):
            image = piece(source)
            ys = np.nonzero(np.asarray(image)[..., 3].max(axis=1) > 128)[0]
            plain(image.crop((3, max(0, ys[0] - 1), image.width - 3, min(image.height, ys[-1] + 2))), name, 78)

    if want('ekor'):
        plain(resized(tail(raw('untai-3')), 560), 'ekor', 78)

    if want('latar'):
        for name, quality in (('pagi', 72), ('senja', 72), ('malam', 74)):
            image = fit(Image.open(sheets / f'{name}.jpg').convert('RGB'), 1000)
            if name == 'malam':
                night = np.asarray(image, np.float32) / 255
                image = Image.fromarray((np.clip(night ** .92 * np.array([1.02, 1.04, 1.06]), 0, 1) * 255).astype(np.uint8))
            image.save(out / f'latar-{name}.webp', quality=quality, method=6)

    if want('kain'):
        image = Image.open(sheets / 'kain.jpg').convert('RGB')
        # Keep the subtle vertical arabesque side borders while tiling cleanly vertically
        crop = even(image.crop((0, 180, image.width, 840)), 110)
        seamless(crop, 120, 0).save(out / 'kain.webp', quality=68, method=6)

    if want('brokat'):
        tile(even(Image.open(sheets / 'brokat.jpg').convert('RGB'), 300), 256, 3, 760).save(out / 'brokat.webp', quality=72, method=6)

    if want('foto'):
        # 2x2 grid on 683x1024 with clean white borders at cols (0..20, 332..350, 662..682) and rows (0..20, 502..521, 1003..1023)
        for name, names in PHOTOS.items():
            image = Image.open(sheets / f'{name}.jpg').convert('RGB')
            sx, sy = image.width / 683, image.height / 1024
            for i, photo in enumerate(names):
                x = (24, 354)[i % 2]
                y = (24, 524)[i // 2]
                crop = image.crop((round(x * sx), round(y * sy), round((x + 304) * sx), round((y + 474) * sy)))
                crop.resize((800, 1248), Image.LANCZOS).crop((0, 24, 800, 1224)).save(out / 'foto' / f'{photo}.webp', quality=80, method=6)

    names = [*PIECES, 'stik', *LAND, *PLAIN, *STRIPS]
    atlas = {name: [*Image.open(out / f'{name}.webp').size, int(name in GOLD)] for name in names if (out / f'{name}.webp').exists()}
    if len(atlas) == len(names):
        (project / 'src/lentera-ramadhan-atlas.js').write_text(
            '// Written by tools/lentera-ramadhan/gambar.py: width, height, and 1 when the piece has gold filigree that catches the light.\n'
            'export const ATLAS = {\n'
            + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in atlas.items())
            + ',\n};\n'
        )
    print(sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024, 'KB', len(atlas), '/', len(names), [n for n in names if n not in atlas][:9])
