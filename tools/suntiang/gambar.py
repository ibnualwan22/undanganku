"""Cuts and packs the Suntiang sheets: python gambar.py <folder of sheets> <folder for the pieces> <project> [names]

The cutting comes from tools/truntum. What is different here is the loom: `-garis` holds the warp, thin upright
threads inside the shape, and the colour of `-waktu` is one weft after the other from the bottom up, each running back
where the last one came from. Its blue channel is a fine second digit, so that the thread glides."""
import sys, json, importlib.util, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
TOOLS = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(TOOLS / 'truntum'))
import potong
from kemas import resized
spec = importlib.util.spec_from_file_location('kain', TOOLS / 'priangan/gambar.py'); kain = importlib.util.module_from_spec(spec); spec.loader.exec_module(kain); level, repeat, tile = kain.level, kain.repeat, kain.tile

SHEETS = 'rumah alam langit suntiang kembang itiak balam talempong carano tari bajamba motif rangkaian bunga bingkai tabir garis'.split()
# name: (piece, width)
WOVEN = {
    'rumah': ('rumah-0', 1000), 'matahari': ('langit-0', 440), 'rangkiang': ('langit-2', 420), 'saluak': ('suntiang-1', 460),
    'carano': ('carano-0', 460), 'dalamak': ('carano-1', 560), 'payuang': ('carano-2', 560), 'marawa': ('carano-3', 230),
    'penari-kiri': ('tari-0', 500), 'penari-tengah': ('tari-1', 500), 'penari-kanan': ('tari-2', 460),
    'dulang': ('bajamba-0', 560), 'cerek': ('bajamba-2', 330), 'peti': ('bajamba-3', 460), 'kampia': ('bajamba-4', 380), 'songket': ('bajamba-5', 480),
    'talempong': ('talempong-0', 330), 'hamparan': ('rangkaian-0', 1000), 'sudut': ('rangkaian-1', 760), 'oval': ('bingkai-0', 720), 'persegi': ('bingkai-1', 800),
}
# The landscape strips: only the part that a phone can show, in the picture's own size.
LAND = {'gunung': (0, 250), 'ngarai': (1, 510), 'hutan': (2, 560), 'sawah': (3, 510)}
WINDOW = 1480
PLAIN = {
    'awan': ('langit-1', 520), 'awan-kecil': ('langit-3', 420), 'tudung': ('bajamba-1', 480), 'pemukul': ('talempong-1', 260), 'tabir': ('tabir-0', 600),
    **{f'kembang-{name}': (f'kembang-{i}', width) for i, (name, width) in enumerate([('ketek', 150), ('gadang', 210), ('kipas', 190), ('merak', 240), ('goyang', 130), ('rama', 260), ('jurai', 130)])},
    'itiak-1': ('itiak-0', 240), 'itiak-2': ('itiak-1', 219), 'anak-itiak': ('itiak-3', 150),
    'burung-kanan': ('balam-0', 280), 'burung-kiri': ('balam-1', 280), 'burung-naik': ('balam-2', 280), 'burung-turun': ('balam-3', 290),
    **{name: (f'bunga-{i}', 230) for i, name in enumerate(['mawar', 'mawar-gading', 'melati', 'cempaka', 'kenanga', 'kembang-emas', None, 'sirih', 'puding', 'pakis']) if name},
    **{f'motif-{name}': (f'motif-{i}', 210) for i, name in enumerate(['rabuang', 'laka', 'itiak', 'katupek', 'manggih', 'paku'])},
}
STRIPS = {'lidah': 'garis-0', 'ukiran': 'garis-1', 'tenun': 'garis-2', 'kembang': 'garis-3'}
FLIP = {'burung-naik'}  # the engine turns this pose around while the bird flies
GOLD, STRAW = np.array([1.2, .98, .56], np.float32), np.array([1.1, .98, .74], np.float32)
METAL = {'kembang', 'motif', 'carano', 'talempong'}

def warm(image, sheet):
    """The backdrop left a lilac cast on every thread that is thinner than the camera's colour: back to gold or straw."""
    p = np.asarray(image.convert('RGBA')).astype(np.float32); r, g, b, a = (p[..., i] for i in range(4)); light = (p[..., :3] @ np.array([.3, .59, .11], np.float32))[..., None]
    cast = np.clip((b - g * .74) / (g * .1 + 1), 0, 1) * np.clip((g * 1.55 - r) / (g * .2 + 1), 0, 1)
    if sheet not in METAL: cast = cast * np.clip((9 - nd.distance_transform_edt(np.pad(a > 128, 1))[1:-1, 1:-1]) / 4, 0, 1)
    k = nd.gaussian_filter(cast, .7)[..., None]; tint = GOLD if sheet in METAL | {'tabir', 'garis'} else STRAW
    return Image.fromarray(np.dstack([p[..., :3] * (1 - k) + np.clip(light * tint, 0, 255) * k, a]).round().clip(0, 255).astype(np.uint8))

def tidy(image, source):
    """What only one drawing needs: gold for the shaded fringe of the umbrella, no floor under the cloth, no tassel without a cord."""
    p = np.asarray(image).astype(np.float32).copy(); H, W = p.shape[:2]; Y, X = np.mgrid[:H, :W]; hi, lo = p[..., :3].max(2), p[..., :3].min(2)
    if source == 'carano-2':
        light = p[..., :3] @ np.array([.3, .59, .11], np.float32); k = nd.gaussian_filter(((p[..., 2] > p[..., 1] * .7) & (Y > H * .22) & (Y < H * .47) & (abs(X - W / 2) > W * .035)).astype(np.float32), .8)[..., None]
        p[..., :3] = p[..., :3] * (1 - k) + np.clip(light[..., None] * 1.25 * np.array([1.14, .86, .4], np.float32), 0, 255) * k
    if source == 'carano-1':
        p[..., 3] *= 1 - nd.gaussian_filter(((hi < 34) & (p[..., 3] < 205) & (Y > H * .6)).astype(np.float32), .6)
    if source in ('carano-1', 'garis-0'):
        lab, n = nd.label(p[..., 3] > (235 if source == 'garis-0' else 60)); size = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); body = nd.binary_dilation(lab == np.argmax(size) + 1, iterations=3); p[..., 3] *= body
    return Image.fromarray(p.round().clip(0, 255).astype(np.uint8))

def woven(image):
    """The warp, and the moment at which warp and weft reach every spot."""
    a = np.asarray(image)[..., 3] / 255; H, W = a.shape; step = max(6, round(W / 62)); Y, X = np.mgrid[:H, :W]
    upright = np.clip(1.5 - np.abs((X + .5) % step - step / 2), 0, 1) * nd.minimum_filter(a, 3); rim = np.clip(a - nd.minimum_filter(a, 5), 0, 1)
    w = min(240, max(120, W // 3)); h = round(H * w / W); rows = int(np.clip(round(h / w * 28), 10, 36)); inside = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.BOX)) > 50
    yy, xx = np.mgrid[:h, :w]; row = np.minimum(((h - 1 - yy) * rows / h).astype(int), rows - 1); along = np.zeros((h, w), np.float32)
    for i in range(rows):
        band = row == i; cols = np.flatnonzero((inside & band).any(0)); lo, hi = (cols[0], cols[-1]) if len(cols) else (0, w - 1); s = np.clip((xx - lo) / max(1, hi - lo), 0, 1); along[band] = (s if i % 2 == 0 else 1 - s)[band]
    weft = (row + along) / rows; warp = np.clip(.5 * np.abs(xx / (w - 1) - .5) * 2 + .5 * yy / (h - 1), 0, 1); fine = weft * 254; time = np.dstack([warp * 255, np.floor(fine), (fine % 1) * 255]).round().clip(0, 255).astype(np.uint8)
    return Image.fromarray((np.clip(np.maximum(upright * .75, rim), 0, 1) * 255).astype(np.uint8)), Image.fromarray(time)

PHOTOS = {'potret': ['puti', 'rafqi', 'serambi', 'dinding'], 'momen': ['sawah', 'payuang', 'carano', 'lembah']}

if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4]); only = set(sys.argv[4:]); out = project / 'public/assets/suntiang'; (out / 'foto').mkdir(parents=True, exist_ok=True); pieces.mkdir(parents=True, exist_ok=True)
    for name in SHEETS:
        if not list(pieces.glob(f'{name}-*.png')): potong.cut(sheets, name, pieces)
    want = lambda name: not only or name in only; sheet = lambda source: source.rsplit('-', 1)[0]; piece = lambda source: warm(tidy(Image.open(pieces / f'{source}.png'), source), sheet(source))
    def weave(name, image, quality=74):
        image.save(out / f'{name}.webp', quality=quality, alpha_quality=80, method=6); line, time = woven(image)
        line.resize((round(image.width * .6), round(image.height * .6)), Image.LANCZOS).save(out / f'{name}-garis.webp', quality=30, method=6); time.save(out / f'{name}-waktu.webp', lossless=True, method=6)
    for name, (source, width) in WOVEN.items():
        if want(name): weave(name, resized(piece(source), width))
    for name, (i, left) in LAND.items():
        if want(name): image = piece(f'alam-{i}'); weave(name, image.crop((left, 0, left + WINDOW, image.height - 9)), 66)
    for name, (source, width) in PLAIN.items():
        if not want(name): continue
        image = resized(piece(source), width)
        if name in FLIP: image = image.transpose(Image.FLIP_LEFT_RIGHT)
        image.save(out / f'{name}.webp', quality=78, alpha_quality=80, method=6)
    if want('rak'):
        # The rack in two layers: the talempong stand between its back and its carved front.
        rack = resized(piece('talempong-2'), 1280); front = np.asarray(rack).copy(); cut = round(rack.height * .305); front[:cut] = 0; weave('rak', rack); Image.fromarray(front).crop((0, cut, rack.width, rack.height)).save(out / 'rak-depan.webp', quality=74, alpha_quality=80, method=6)
    for name, source in STRIPS.items():
        if not want(name): continue
        image = piece(source); image = image.crop((4, 0, image.width - 4, image.height))
        resized(image, 1500).save(out / f'{name}.webp', quality=68, alpha_quality=72, method=6)
    if want('latar'):
        for name, width, quality in (('pagi', 1000, 62), ('malam', 1000, 56), ('sampul', 860, 42)): resized(Image.open(sheets / f'latar-{name}.jpg').convert('RGB'), width).save(out / f'latar-{name}.webp', quality=quality, method=6)
    if want('kain'):
        for name, low, high, size, soft in (('kain-gading', 300, 430, .5, .6), ('kain-marun', 460, 620, .56, 1)):
            image = level(Image.open(sheets / f'{name}.jpg'), 180); across, down = repeat(image, low, high); print(name, across, down); t = np.asarray(tile(image, across, down, 40)).astype(np.float32); t = t.mean((0, 1)) + (t - t.mean((0, 1))) * soft
            Image.fromarray(t.clip(0, 255).round().astype(np.uint8)).resize((round(across * size), round(down * size)), Image.LANCZOS).save(out / f'{name}.webp', quality=66, method=6)
    if want('foto'):
        for name, names in PHOTOS.items():
            image = Image.open(sheets / f'{name}.jpg').convert('RGB'); s = image.width / 1333
            for i, photo in enumerate(names): x, y = (52, 693)[i % 2], (53, 1027)[i // 2]; box = (x, y + (18 if i == 0 else 8), x + 587, y + 880 + (18 if i == 0 else 8)); image.crop(tuple(round(v * s) for v in box)).resize((800, 1200), Image.LANCZOS).save(out / 'foto' / f'{photo}.webp', quality=78, method=6)
    names = [*WOVEN, *LAND, 'rak', *PLAIN, 'rak-depan', *STRIPS]; atlas = {name: [*Image.open(out / f'{name}.webp').size, int(name in WOVEN or name in LAND or name == 'rak')] for name in names if (out / f'{name}.webp').exists()}
    if len(atlas) == len(names): (project / 'src/suntiang-atlas.js').write_text('// Written by tools/suntiang/gambar.py: width, height, and 1 when the piece is woven on screen.\nexport const ATLAS = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in atlas.items()) + ',\n};\n')
    print(sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024, 'KB')
