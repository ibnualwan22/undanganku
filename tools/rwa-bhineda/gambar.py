"""Cuts and packs the Rwa Bhineda sheets: python gambar.py <folder of sheets> <folder for the pieces> <project> [names]

The cutting starts from tools/truntum and tools/walasuji. What is different here: the parts that move by themselves are taken
out of the drawings (the tongue of the leak, the jaw of the barong, the head and the eyes of the legong dancer, the legs of
the walking barong, the ornament of the penjor), and what lay behind them is filled in. Every piece with gold leaf also gets
`-emas`, a mask of only its gold, so that the light can run over it."""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd
TOOLS = Path(__file__).resolve().parents[1]; sys.path[:0] = [str(TOOLS / 'walasuji'), str(TOOLS / 'truntum')]
import potong
from gambar import clean, even, seamless
from kemas import resized

SHEETS = 'candi leak barong pura gunung langit danau penjor penjaga layangan gebogan kulkul-a kulkul-b penari keben gelungan rangkaian satuan bingkai pembatas'.split()
# name: (piece, width)
PIECES = {
    'candi': ('candi-0', 560), 'leak': ('leak-0', 620), 'barong': ('barong-0', 680), 'barong-utuh': ('barong-1', 820), 'meru-11': ('pura-0', 400), 'meru-7': ('pura-1', 380), 'meru-3': ('pura-4', 380), 'kori': ('pura-2', 560), 'bale': ('pura-3', 340),
    'matahari': ('langit-0', 420), 'bulan': ('langit-1', 360), 'ulun-danu': ('danau-0', 700), 'tanah-lot': ('danau-1', 860), 'jukung': ('danau-2', 460), 'penjor': ('penjor-0', 620), 'umbul': ('penjor-1', 230),
    'dwarapala': ('penjaga-1', 320), 'tedung-putih': ('penjaga-0', 420), 'tedung-merah': ('penjaga-2', 420), 'tangga': ('penjaga-4', 760),
    'janggan': ('layangan-0', 1000), 'bebean': ('layangan-1', 420), 'pecukan': ('layangan-2', 260), 'gulungan': ('layangan-4', 420), 'gebogan': ('gebogan-0', 330), 'gebogan-dua': ('gebogan-1', 330), 'canang': ('gebogan-2', 300), 'dupa': ('gebogan-4', 130), 'bokor': ('gebogan-5', 300),
    'kulkul': ('kulkul-b-0', 250), 'pemukul': ('kulkul-b-1', 80), 'gangsa': ('kulkul-b-2', 760), 'panggul': ('kulkul-b-3', 160), 'gong': ('kulkul-b-4', 480), 'papan': ('kulkul-a-1', 800), 'kendang': ('kulkul-b-6', 440),
    'legong': ('penari-0', 860), 'legong-tari': ('penari-1', 460), 'baris': ('penari-2', 460), 'keben': ('keben-0', 500), 'tutup': ('keben-1', 500), 'kain-lipat': ('keben-2', 420), 'cincin': ('keben-4', 420),
    'gelungan': ('gelungan-0', 860), 'udeng': ('gelungan-1', 560), 'untai': ('rangkaian-0', 1000), 'sudut': ('rangkaian-1', 780), 'persegi': ('bingkai-0', 860), 'oval': ('bingkai-1', 740),
}
# The landscape strips: only the part that a phone can show, in the picture's own size.
LAND = {'gunung': ('gunung-0', 365, 1600), 'desa': ('gunung-1', 380, 1480), 'sawah': ('gunung-2', 420, 1480), 'semak': ('gunung-3', 900, 1480), 'ombak': ('danau-3', 300, 1480)}
PLAIN = {
    'tangan': ('leak-1', 250), 'api-datar': ('leak-3', 240), 'api-tegak': ('leak-4', 170), 'awan': ('langit-2', 520), 'awan-kecil': ('langit-3', 420),
    'burung-naik': ('langit-4', 330), 'burung-datar': ('langit-5', 330), 'burung-kanan': ('langit-6', 240), 'burung-turun': ('langit-7', 330),
    'jepun': ('satuan-0', 230),
}
STRIPS = {'poleng': 'pembatas-0', 'janur': 'pembatas-1', 'ukir': 'pembatas-2', 'kembang': 'pembatas-3'}
PHOTOS = {'potret': ['ayu', 'wira', 'bale-foto', 'angkul'], 'momen': ['penjor-foto', 'sawah-foto', 'canang-foto', 'tanah-lot-foto']}
GOLD = 'candi kori barong gelungan udeng persegi oval legong tedung-putih tedung-merah gong gangsa papan tutup janggan'.split()

SPLIT = 886  # the straight edge of the split gate; the knot of the cloth sticks out past it
# In the pixels of the cut pieces.
TONGUE = [(500, 684), (560, 678), (612, 684), (611, 760), (612, 860), (609, 960), (608, 1040), (612, 1110), (617, 1165), (612, 1205), (595, 1235), (574, 1251), (553, 1256), (532, 1251), (511, 1235), (497, 1205), (491, 1165), (497, 1110), (502, 1040), (500, 960), (499, 860), (500, 760)]
JAW = [(461, 812), (480, 814), (484, 805), (490, 801), (497, 806), (506, 822), (513, 833), (548, 836), (580, 837), (612, 836), (644, 829), (652, 819), (661, 804), (667, 802), (674, 806), (677, 814), (697, 810), (703, 822), (700, 838), (690, 858), (678, 875), (660, 887), (640, 895), (608, 904), (556, 907), (520, 901), (495, 892), (476, 877), (463, 856), (453, 834), (452, 820)]
FANGS = [[(474, 748), (482, 742), (500, 744), (506, 760), (500, 784), (490, 802), (476, 818), (466, 821), (472, 800), (473, 770)], [(654, 762), (660, 746), (676, 743), (684, 750), (685, 775), (689, 800), (692, 821), (680, 814), (668, 800), (658, 782)], [(505, 748), (655, 748), (652, 773), (506, 773)]]
HEAD = [(285, -1), (285, 330), (350, 334), (350, 492), (454, 494), (468, 489), (480, 497), (500, 510), (527, 520), (556, 512), (578, 500), (592, 490), (606, 494), (650, 492), (760, 492), (760, -1)]
EYES = [[(457.5, 364.5), (463, 359.5), (470, 355), (479, 353.4), (487, 355.5), (494, 360.5), (499, 367), (503, 373), (497, 374), (488, 376), (479, 376.6), (469, 374), (462, 369.5)], [(554, 373), (559, 366), (564, 360), (571, 355), (580, 352.4), (589, 353.8), (596, 358.5), (601, 363), (596, 369), (589, 373.6), (580, 375.8), (570, 375), (561, 374)]]
IRIS = [(480.2, 364.6, 11.6), (579.6, 363.4, 11.6)]
EYEBOX = (436, 338, 622, 390)
LEGS = [([(186, 870), (290, 870), (283, 900), (240, 985), (262, 1030), (262, 1074), (110, 1074), (110, 960), (140, 925)], (244, 872)), ([(326, 870), (410, 870), (424, 985), (500, 1012), (500, 1048), (340, 1048), (330, 960)], (368, 872)), ([(736, 870), (848, 870), (822, 905), (790, 995), (800, 1040), (800, 1074), (640, 1074), (640, 960), (662, 930)], (794, 872)), ([(854, 884), (944, 884), (962, 985), (1045, 995), (1045, 1048), (895, 1048), (870, 985)], (898, 886))]
SAMPIAN = [(1030, 428), (1273, 428), (1273, 1120), (1030, 1120)]
ROUND = 4

def inside(points, size, soft=.8):
    """A shape as a mask with a soft edge."""
    big = Image.new('L', (size[0] * ROUND, size[1] * ROUND)); ImageDraw.Draw(big).polygon([(x * ROUND, y * ROUND) for x, y in points], fill=255)
    return nd.gaussian_filter(np.asarray(big.resize(size, Image.BOX)).astype(np.float32) / 255, soft)
def across(p, mask, grow=4):
    """Fills what a part covered with what lies left and right of it, row by row."""
    hole = nd.binary_dilation(mask > .02, iterations=grow); q = p.astype(np.float32).copy()
    for y in np.nonzero(hole.any(1))[0]:
        xs = np.nonzero(hole[y])[0]; a, b = xs[0] - 1, xs[-1] + 1; left, right = p[y, max(0, a - 3):a + 1].astype(np.float32).mean(0), p[y, b:b + 4].astype(np.float32).mean(0); t = ((xs - a) / (b - a))[:, None]; q[y, xs] = left * (1 - t) + right * t
    return q
def layer(p, mask, box=None):
    out = p.astype(np.float32).copy(); out[..., 3] *= mask; image = Image.fromarray(out.round().clip(0, 255).astype(np.uint8)); return image.crop(box) if box else image
def place(box, size): return [round(v, 2) for v in (box[0] / size[0] * 100, box[1] / size[1] * 100, (box[2] - box[0]) / size[0] * 100, (box[3] - box[1]) / size[1] * 100)]
def tight(image, pad=2): x0, y0, x1, y1 = image.getchannel('A').point(lambda v: 255 * (v > 16)).getbbox(); return max(0, x0 - pad), max(0, y0 - pad), min(image.width, x1 + pad), min(image.height, y1 + pad)

def leak(image):
    p = np.asarray(image); tongue = inside(TONGUE, image.size); back = across(p, tongue); shade = nd.gaussian_filter(tongue, 9)[..., None]; back[..., :3] *= 1 - .42 * np.clip(shade * 1.3, 0, 1)
    k = np.clip((np.arange(image.height) - 700) / 26, 0, 1)[:, None, None]; whole = p.astype(np.float32) * (1 - k) + back * k  # its root stays where it is
    part = layer(p, tongue); return Image.fromarray(whole.round().clip(0, 255).astype(np.uint8)), {'lidah': part}

def barong(image):
    p = np.asarray(image).astype(np.float32); jaw = inside(JAW, image.size); teeth = np.max([inside(points, image.size) for points in FANGS], 0); back = p.copy()
    # Behind the jaw: the dark of the mouth above, and the beard going on below.
    yy, xx = np.mgrid[:image.height, :image.width]; fold = lambda v, n: n - np.abs(v % (2 * n) - n); hair = p[908 + fold(yy, 34), 522 + fold(xx - 522, 114)] * (.8, .8, .8, 1); dark = np.array([34, 18, 16, 255], np.float32)
    k = np.clip((yy - 846) / 16, 0, 1)[..., None]; fill = dark * (1 - k) + hair * k; fill[..., 3] = 255; m = np.clip(nd.maximum_filter(jaw, 11) * (yy > 838) + jaw, 0, 1)[..., None]; back = p * (1 - m) + fill * m
    return Image.fromarray(back.round().clip(0, 255).astype(np.uint8)), {'rahang': layer(p, jaw), 'taring': layer(p, teeth)}

def legong(image):
    """Three layers: the body with its neck going on under the chin, the eyes, and the head with two openings."""
    p = np.asarray(image).astype(np.float32); head = inside(HEAD, image.size, .5); k = np.arange(image.height)[:, None]; x = np.arange(image.width)[None]
    # The neck goes on behind the chin: plain skin, darker towards its sides and up in the shadow of the face.
    tone = np.median(p[532:548, 505:560].reshape(-1, 4), 0)[:3]; side = np.abs(x - 534) / 63; shade = (1 - .24 * np.clip(side, 0, 1) ** 4) * (.76 + .24 * np.clip((k - 486) / 40, 0, 1)); skin = np.dstack([np.repeat(np.repeat(tone[None, None], image.height, 0), image.width, 1) * shade[..., None], np.where((side < 1) & (k > 440), 255, 0)])
    skin[..., :3] *= (1 - .75 * np.clip((side - .965) / .03, 0, 1))[..., None]; m = nd.maximum_filter(head, 5)[..., None]; body = p * (1 - m) + skin * m
    holes = np.max([inside(points, image.size, .35) for points in EYES], 0); face = layer(p, head * (1 - holes))
    white, dots = p.copy(), np.zeros_like(p); X, Y = np.meshgrid(np.arange(image.width), np.arange(image.height))
    for cx, cy, r in IRIS:
        far = np.hypot(X - cx, Y - cy); disc = np.clip(r - far + .5, 0, 1); near = far < r + 3; lid = np.clip((Y - (cy - r * .55)) / 3, 0, 1)[..., None]; ink = np.array([44, 28, 22], np.float32)
        dots[near, :3] = (p[..., :3] * lid + ink * (1 - lid))[near]; dots[near, 3] = disc[near] * 255
        shape = np.clip(1 - (np.abs(X - cx) / 40) ** 2, 0, 1)[..., None]; tone = np.array([233, 222, 205], np.float32) * (.74 + .26 * shape); up = np.clip((Y - (cy - 13)) / 10, .62, 1)[..., None]; near = (np.abs(X - cx) < 34) & (np.abs(Y - cy) < 24); white[near, :3] = (tone * up)[near]; white[near, 3] = 255
    white[..., 3] = np.where((np.abs(Y - 364) < 24) & ((np.abs(X - IRIS[0][0]) < 34) | (np.abs(X - IRIS[1][0]) < 34)), 255, 0)
    return face, {'legong-badan': Image.fromarray(body.round().clip(0, 255).astype(np.uint8)), 'mata': Image.fromarray(white.round().clip(0, 255).astype(np.uint8)).crop(EYEBOX), 'iris': Image.fromarray(dots.round().clip(0, 255).astype(np.uint8)).crop(EYEBOX)}

def walking(image):
    p = np.asarray(image); legs = [inside(points, image.size, .7) for points, _ in LEGS]; low = np.clip((np.arange(image.height) - 878) / 5, 0, 1)[:, None]; low2 = np.clip((np.arange(image.height) - 893) / 5, 0, 1)[:, None]
    body = p.astype(np.float32).copy(); body[..., 3] *= 1 - np.max([m * (low2 if i == 3 else low) for i, m in enumerate(legs)], 0); return Image.fromarray(body.round().clip(0, 255).astype(np.uint8)), {f'kaki-{i + 1}': layer(p, m) for i, m in enumerate(legs)}

def penjor(image):
    p = np.asarray(image); m = inside(SAMPIAN, image.size, .6); body = p.astype(np.float32).copy(); body[..., 3] *= 1 - m; return Image.fromarray(body.round().clip(0, 255).astype(np.uint8)), {'sampian': layer(p, m)}
PARTS = {'leak': leak, 'barong': barong, 'legong': legong, 'barong-utuh': walking, 'penjor': penjor}
WHOLE = {'legong-badan'}  # parts in the size of the whole drawing

def gold(image, low_light=0):
    """Only the gold leaf of a drawing: warm, strong and light, never the brick or the bamboo in the shade."""
    p = np.asarray(image.convert('RGBA')).astype(np.float32) / 255; r, g, b, a = p[..., 0], p[..., 1], p[..., 2], p[..., 3]; high, low = p[..., :3].max(-1), p[..., :3].min(-1); strong = (high - low) / np.maximum(high, .01); turn = (g - b) / np.maximum(high - low, .01)
    m = np.clip((strong - .34 + low_light) / .16, 0, 1) * np.clip((turn - .5) / .12, 0, 1) * np.clip((high - .5 + low_light) / .22, 0, 1) * (r >= g) * a; m = nd.gaussian_filter(m, .8); shape = np.zeros((*m.shape, 4), np.uint8); shape[..., :3] = 255; shape[..., 3] = (np.clip(m * 1.15, 0, 1) * 255).round(); return Image.fromarray(shape)

def tile(image, period, spans, size):
    n = round(period * spans); m = round(period * .2); return seamless(seamless(image.crop((40, 40, 40 + n + m, 40 + n + m)), m), m, 1).resize((size, size), Image.LANCZOS)
def tail(strip):
    """The long tail of the janggan, hanging down in one whole wave, so that it can go on for as long as the story needs."""
    p = np.asarray(strip.convert('RGBA')).astype(np.float32); h, w = p.shape[:2]; beat = 334; turns = 5; long = beat * turns; p = p[:, 60:60 + long + 40]; k = np.linspace(0, 1, 40)[None, :, None]; p[:, :40] = p[:, :40] * k + p[:, -40:] * (1 - k); p = p[:, :long]
    wide, tall = 900, 1500; out = np.zeros((tall, wide, 4), np.float32); swing = 250; Y, X = np.mgrid[:tall, :wide].astype(np.float32); u = Y / tall * 2 * np.pi; mid = wide / 2 + np.sin(u) * swing; slope = np.cos(u) * swing * 2 * np.pi / tall; thin = np.sqrt(1 + slope ** 2)
    # The ribbon turns a little as it swings, so it is wide on the way across and narrow in the bends.
    half = h / 2 * (.62 + .38 * np.abs(np.cos(u))); off = (X - mid) / thin / half; step = np.sqrt(1 + (np.cos(np.linspace(0, 2 * np.pi, tall)) * swing * 2 * np.pi / tall) ** 2); run = np.concatenate([[0], np.cumsum(step)[:-1]]) / step.sum() * long
    along = (run[Y.astype(int)] + off * half * slope / thin) % long; rows = (off * .5 + .5) * (h - 1); band = [nd.map_coordinates(p[..., i], [rows, along], order=1, mode='grid-wrap' if i < 3 else 'constant', cval=0) for i in range(4)]; out = np.dstack(band)
    out[..., 3] *= np.clip((1 - np.abs(off)) * 40, 0, 1); light = 1 + .2 * np.sin(u + .7) - .12 * np.abs(off); out[..., :3] *= light[..., None]; return Image.fromarray(out.round().clip(0, 255).astype(np.uint8))

if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4]); only = set(sys.argv[4:]); out = project / 'public/assets/rwa-bhineda'; (out / 'foto').mkdir(parents=True, exist_ok=True); pieces.mkdir(parents=True, exist_ok=True)
    for name in SHEETS:
        if not list(pieces.glob(f'{name}-[0-9]*.png')): potong.cut(sheets, name, pieces)
    want = lambda name: not only or name in only; raw = lambda source: Image.open(pieces / f'{source}.png').convert('RGBA'); piece = lambda source: clean(raw(source)); plain = lambda image, name, quality=78: image.save(out / f'{name}.webp', quality=quality, alpha_quality=84, method=6)
    for name, (source, width) in PIECES.items():
        if not want(name): continue
        image = raw(source); image = image.crop((0, 0, SPLIT, image.height)) if name == 'candi' else image; parts = {}
        # The rim is freed first. That adds three pixels on every side, which are taken off again so that the measures above stay true.
        image = clean(image).crop((3, 3, image.width + 3, image.height + 3))
        if name == 'candi': p = np.asarray(image).copy(); p[:, -4:] = p[:, -7:-3]; image = Image.fromarray(p)
        if name == 'bulan': p = np.asarray(image).astype(np.float32); p[..., :3] = (p[..., :3] - 128) * 1.05 + 128; p[..., :3] *= (1.05, 1.0, .84); image = Image.fromarray(p.clip(0, 255).astype(np.uint8))
        if name in PARTS: image, parts = PARTS[name](image)
        small = resized(image, width); plain(small, name, 77); scale = width / image.width
        for part, drawing in parts.items():
            if part in WHOLE: plain(resized(drawing, width), part, 77); continue
            box = EYEBOX if part in ('mata', 'iris') else tight(drawing); cut = drawing if part in ('mata', 'iris') else drawing.crop(box); print('part', part, place(box, image.size)); plain(cut.resize((round(cut.width * scale), round(cut.height * scale)), Image.LANCZOS), part, 84)
        if name in GOLD: g = gold(parts.get('legong-badan', small) if name != 'legong' else Image.alpha_composite(parts['legong-badan'], image), .09 * (name in ('candi', 'kori'))); resized(g, round(width * .5)).save(out / f'{name}-emas.webp', quality=20, alpha_quality=58, method=6)
    for name, (source, left, window) in LAND.items():
        if want(name): image = piece(source); plain(image.crop((left, 0, left + window, image.height - 6)), name, 70)
    for name, (source, width) in PLAIN.items():
        if want(name): plain(resized(piece(source), width), name)
    for name, source in STRIPS.items():
        if want(name): image = piece(source); plain(image.crop((300, 3, 2000, image.height - 3)), name, 72)
    if want('ekor'): plain(resized(tail(raw('layangan-3')), 560), 'ekor', 76)
    if want('latar'):
        for name, quality in (('pagi', 66), ('senja', 66), ('malam', 68)):
            image = resized(Image.open(sheets / f'{name}.jpg').convert('RGB'), 1000)
            if name == 'malam': night = np.asarray(image, np.float32) / 255; image = Image.fromarray((np.clip(night ** .86 * np.array([1.06, 1.0, .92]), 0, 1) * 255).astype(np.uint8))
            image.save(out / f'latar-{name}.webp', quality=quality, method=6)
    if want('kain'): image = resized(Image.open(sheets / 'kain.jpg').convert('RGB'), 900); seamless(even(image.crop((0, 520, 900, 1120)), 120), 140).save(out / 'kain.webp', quality=62, method=6)
    if want('prada'): tile(even(Image.open(sheets / 'prada.jpg').convert('RGB'), 420), 511, 2, 760).save(out / 'prada.webp', quality=66, method=6)
    if want('foto'):
        for name, names in PHOTOS.items():
            image = Image.open(sheets / f'{name}.jpg').convert('RGB'); s = image.width / 1333
            for i, photo in enumerate(names): x, y = (41, 688)[i % 2], (42, 1021)[i // 2]; image.crop(tuple(round(v * s) for v in (x, y, x + 603, y + 935))).resize((800, 1240), Image.LANCZOS).crop((0, 20, 800, 1220)).save(out / 'foto' / f'{photo}.webp', quality=78, method=6)
    names = [*PIECES, *LAND, *PLAIN, *STRIPS]; atlas = {name: [*Image.open(out / f'{name}.webp').size, int(name in GOLD)] for name in names if (out / f'{name}.webp').exists()}
    if len(atlas) == len(names): (project / 'src/rwa-bhineda-atlas.js').write_text('// Written by tools/rwa-bhineda/gambar.py: width, height, and 1 when the piece has gold leaf that catches the light.\nexport const ATLAS = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in atlas.items()) + ',\n};\n')
    print(sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024, 'KB', len(atlas), '/', len(names), [n for n in names if n not in atlas][:9])
