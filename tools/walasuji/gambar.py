"""Cuts and packs the Walasuji sheets: python gambar.py <folder of sheets> <folder for the pieces> <project> [names]

The cutting starts from tools/truntum. What is different here is the cloth: every piece is made of three thin sheets
of silk that the wind brings in, one after the other. `-lapis` tells how much of every spot belongs to the first
(red), the second (green) and the third sheet (blue); src/sutra.js lets them flutter and settle."""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd
TOOLS = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(TOOLS / 'truntum'))
import potong
from kemas import resized

SHEETS = 'kapal gerbang pemandangan langit kupu tirai bendera musik bosara mappacci hantaran lontar kipas rangkaian mahkota satuan bingkai pembatas'.split()
COLOURS = ('merah', 'kuning', 'hijau', 'koral', 'krem')
# name: (piece, width)
SILK = {
    'gerbang': ('gerbang-0', 900), 'nama': ('tirai-0', 940), 'matahari': ('langit-0', 420), 'bulan': ('langit-2', 320), 'sampan': ('langit-4', 620), 'lentera-kuning': ('langit-5', 250), 'lentera-merah': ('langit-6', 190),
    'payung-merah': ('bendera-2', 400), 'payung-kuning': ('bendera-7', 400), **{f'panji-{name}': (f'bendera-{i}', 264) for i, name in ((3, 'merah'), (4, 'koral'), (5, 'hijau'), (6, 'plum'))},
    'gong': ('musik-0', 330), 'puik': ('musik-1', 130), 'kecapi': ('musik-2', 720), 'gandrang': ('musik-3', 560), 'tudung': ('bosara-0', 470), 'bosara': ('bosara-3', 480), 'barongko': ('bosara-4', 400), 'teh': ('bosara-2', 170),
    'nampan': ('mappacci-1', 760), 'lilin': ('mappacci-2', 200), 'bantal': ('mappacci-3', 640), 'pacci': ('mappacci-5', 330), 'daun-pisang': ('mappacci-0', 130), 'ranting-pacci': ('mappacci-7', 260),
    'hantaran': ('hantaran-0', 640), 'tumpuk': ('hantaran-1', 640), 'cincin': ('hantaran-3', 420), 'peti': ('hantaran-4', 440), 'lontar': ('lontar-0', 960), 'untai': ('rangkaian-0', 1000), 'sudut': ('rangkaian-1', 780),
    'saloko': ('mahkota-0', 780), 'songkok': ('mahkota-1', 460), 'oval': ('bingkai-1', 720), 'persegi': ('bingkai-0', 800),
}
# The landscape strips: only the part that a phone can show, in the picture's own size.
LAND = {'karst': (0, 420), 'nipah': (1, 380), 'ombak': (2, 60), 'buih': (3, 360)}
WINDOW = 1480
PLAIN = {
    'awan': ('langit-1', 520), 'awan-kecil': ('langit-3', 420), 'sarung-kiri': ('tirai-1', 520), 'sarung-kanan': ('tirai-2', 520), 'ular-ular': ('bendera-1', 900), 'umbul': ('bendera-0', 1400), 'daun': ('mappacci-6', 190), 'pita-lontar': ('lontar-1', 1000),
    **{f'kipas-{name}': (f'kipas-{i}', 560) for i, name in enumerate(COLOURS)},
    **{f'kupu-{kind}-{pose}': (f'kupu-{i + 3 * (pose != "naik")}', 330) for i, kind in enumerate(('kuning', 'hijau', 'putih')) for pose in ('naik', 'turun', 'kanan', 'kiri') if pose != 'turun'},
    **{name: (f'satuan-{i}', 230) for i, name in enumerate(['anggrek', 'sepatu', 'melati', 'cempaka', 'kamboja', 'ranting-anggrek', 'sirih', 'pakis', 'palem', 'janur'])},
}
FLIP = {f'kupu-{kind}-kiri' for kind in ('kuning', 'hijau', 'putih')}
STRIPS = {'kisi': 'pembatas-0', 'manik': 'pembatas-1', 'pinggir': 'pembatas-2', 'kembang': 'pembatas-3'}
PHOTOS = {'potret': ['tenri', 'fajar', 'beranda', 'tangga'], 'momen': ['dermaga', 'rammang', 'cincin', 'senja']}
SAILS = 7
DUNE = (1240, 1310, 1660)  # rows of the morning picture: search from, start at the left, end
ROLL, POST = (278, 264, 226, 240), [(232, 192), (242, 186), (332, 186), (342, 192), (342, 545), (232, 545)]  # the left end of the lontar scroll, in the pixels of its piece

def off_blue(c, key):
    """The backdrop is pure blue. Orchids and magenta silk hold real blue too, so only the rim is freed from it."""
    m = c[..., 2] - np.maximum(c[..., 0], c[..., 1]); full = key[2] - max(key[0], key[1])
    a = 1 - np.clip((m - 14) / (full * .92 - 14), 0, 1); f = np.clip((c - (1 - a[..., None]) * key) / np.maximum(a[..., None], .08), 0, 255)
    rim = nd.distance_transform_edt(a > .97) < 5; high = np.maximum(f[..., 0], f[..., 1])
    f[..., 2] = np.where(rim, np.minimum(f[..., 2], np.maximum(f[..., 1], f[..., 0] * .62)), np.minimum(f[..., 2], high)); return f, a
potong.off_blue = off_blue

def clean(image, ropes=False):
    """No soft shadow around the piece, and a rim in the colour of the cloth beside it. Thin ropes are gold thread."""
    p = np.pad(np.asarray(image.convert('RGBA')).astype(np.float32), ((3, 3), (3, 3), (0, 0))); f, a = p[..., :3], p[..., 3] / 255
    inner = nd.distance_transform_edt(a > .93); away, near = nd.distance_transform_edt(inner <= 2, return_indices=True); f = np.where(((away > 0) & (away < 6))[..., None], f[near[0], near[1]], f)
    if ropes:
        thin = (nd.maximum_filter(np.where(a > .93, inner, 0), 13) <= 4) & (a > .05); k = nd.gaussian_filter(thin.astype(np.float32), .8)[..., None]; light = (f @ np.array([.3, .59, .11], np.float32))[..., None]; f = f * (1 - k) + k * np.clip(light * np.array([1.22, .96, .5]) + 22, 0, 236)
    a = np.clip((a - .34) / .5, 0, 1); return Image.fromarray(np.dstack([f, nd.gaussian_filter(a, .45) * 255]).round().clip(0, 255).astype(np.uint8))

def sheets_of(image):
    """Three sheets of silk: the largest and lightest colour first, the dark lines and gold thread last."""
    w = min(300, max(130, image.width // 3)); h = round(image.height * w / image.width); small = np.asarray(image.resize((w, h), Image.LANCZOS)).astype(np.float32); inside = small[..., 3] > 70; p = small[..., :3]
    light = p @ np.array([.3, .59, .11], np.float32); lab = np.dstack([light * .7, (p[..., 0] - light) * 1.6, (p[..., 2] - light) * 1.6]); v = lab[inside]; rng = np.random.default_rng(3); centre = [v[rng.integers(len(v))]]
    for _ in range(2): d = np.min([((v - c) ** 2).sum(1) for c in centre], 0); centre.append(v[np.argmax(d * rng.random(len(v)) ** .2)])
    centre = np.array(centre)
    for _ in range(16): pot = np.argmin(((v[:, None] - centre) ** 2).sum(-1), 1); centre = np.array([v[pot == i].mean(0) if (pot == i).any() else centre[i] for i in range(3)])
    full = np.argmin(((lab[..., None, :] - centre) ** 2).sum(-1), -1); share = np.array([(full[inside] == i).mean() for i in range(3)]); order = np.argsort(-(share + centre[:, 0] / 300))
    weight = np.stack([nd.gaussian_filter((full == i).astype(np.float32) * inside, .8) for i in order]); weight /= np.maximum(weight.sum(0), 1e-3); weight = np.where(nd.binary_dilation(inside, iterations=2), weight, 0)
    return Image.fromarray((weight.transpose(1, 2, 0) * 255).round().clip(0, 255).astype(np.uint8))

def ship(pieces):
    """The bare pinisi, and its seven sails one by one. Both drawings of the ship lie exactly over each other."""
    whole, bare = (clean(Image.open(pieces / f'kapal-{i}.png'), True) for i in (0, 1)); w, h = max(whole.width, bare.width), max(whole.height, bare.height); a, b = (np.zeros((h, w, 4), np.uint8) for _ in range(2))
    for canvas, image in ((a, whole), (b, bare)): canvas[h - image.height:, :image.width] = np.asarray(image)
    best = min(((np.abs(np.roll(b[..., 3].astype(int), (dy, dx), (0, 1))[::4, ::4] - a[::4, ::4, 3]).mean(), dy, dx) for dy in range(-6, 7) for dx in range(-6, 7))); b = np.roll(b, best[1:], (0, 1))
    cloth = nd.binary_opening((a[..., 3] > 120) & (nd.binary_dilation(b[..., 3] > 90, iterations=1) == 0), iterations=3); cloth[round(h * .82):] = False
    lab, n = nd.label(cloth); size = nd.sum(cloth, lab, range(1, n + 1)); hue = lambda part: np.median(a[..., :3][part].astype(float), 0); parts = [(lab == i + 1) for i in range(n) if size[i] > 1500]; groups = []
    for part in sorted(parts, key=lambda q: -q.sum()):
        tone, xs = hue(part), nd.center_of_mass(part); near = [g for g in groups if np.abs(g['tone'] - tone).sum() < 46 and np.hypot(g['at'][0] - xs[0], g['at'][1] - xs[1]) < h * .42]
        if near: near[0]['mask'] |= part
        else: groups.append({'tone': tone, 'at': xs, 'mask': part.copy()})
    groups = sorted(groups, key=lambda g: -g['mask'].sum())[:SAILS]; owner = np.argmin([nd.distance_transform_edt(~g['mask']) for g in groups], 0); reach = np.min([nd.distance_transform_edt(~g['mask']) for g in groups], 0); out = []
    solid = nd.binary_closing(np.any([g['mask'] for g in groups], 0), iterations=9)
    for i, g in enumerate(groups):
        own = nd.binary_closing(g['mask'], iterations=9) & (owner == i) | (g['mask']) | ((owner == i) & (reach < 5) & (nd.binary_dilation(b[..., 3] > 90, iterations=1) == 0)); layer = a.copy(); layer[..., 3] = np.minimum(a[..., 3], nd.gaussian_filter(own.astype(np.float32), .7) * 255).astype(np.uint8); out.append((g['at'], Image.fromarray(layer)))
    return Image.fromarray(a), Image.fromarray(b), out

def even(image, size):
    """Takes the folds and the uneven light out of a cloth, so that it can go on for as long as a section needs."""
    p = np.asarray(image).astype(np.float32); soft = np.dstack([nd.gaussian_filter(p[..., i], size, mode='nearest') for i in range(3)]); return Image.fromarray((p - soft * .85 + soft.mean((0, 1)) * .85).clip(0, 255).round().astype(np.uint8))

def seamless(image, overlap, axis=0):
    p = np.asarray(image).astype(np.float32); p = p if axis == 0 else p.transpose(1, 0, 2); k = np.linspace(0, 1, overlap)[:, None, None]; k = k * k * (3 - 2 * k); p[:overlap] = p[-overlap:] * (1 - k) + p[:overlap] * k; p = p[:-overlap]; return Image.fromarray((p if axis == 0 else p.transpose(1, 0, 2)).round().clip(0, 255).astype(np.uint8))

if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4]); only = set(sys.argv[4:]); out = project / 'public/assets/walasuji'; (out / 'foto').mkdir(parents=True, exist_ok=True); pieces.mkdir(parents=True, exist_ok=True)
    for name in SHEETS:
        if not list(pieces.glob(f'{name}-*.png')): potong.cut(sheets, name, pieces)
    want = lambda name: not only or name in only; piece = lambda source: clean(Image.open(pieces / f'{source}.png')); plain = lambda image, name, quality=78: image.save(out / f'{name}.webp', quality=quality, alpha_quality=82, method=6)
    def silk(name, image, quality=77): plain(image, name, quality); sheets_of(image).save(out / f'{name}-lapis.webp', quality=62, method=6)
    for name, (source, width) in SILK.items():
        if want(name): silk(name, resized(piece(source), width))
    if want('kapal'):
        whole, bare, sails = ship(pieces); turn = lambda image: resized(image.transpose(Image.FLIP_LEFT_RIGHT), 1080); silk('kapal', turn(whole)); silk('lambung', turn(bare)); places = []
        # In the order in which a crew sets them: from the bow to the stern.
        for i, (at, image) in enumerate(sorted(sails, key=lambda item: item[0][1])):
            image = turn(image); box = image.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox(); plain(image.crop(box), f'layar-{i + 1}'); places.append([round(box[0] / image.width * 100, 2), round(box[1] / image.height * 100, 2), round((box[2] - box[0]) / image.width * 100, 2), round((box[3] - box[1]) / image.height * 100, 2)])
        print('sails', json.dumps(places)); (pieces / 'layar.json').write_text(json.dumps(places))
    if want('gulungan'):
        # One end of the lontar scroll, without the post before it, so that it can turn.
        image = Image.open(pieces / 'lontar-0.png').convert('RGBA'); cx, cy, rx, ry = ROLL; r = ry; p = np.asarray(image.crop((cx - rx, cy - ry, cx + rx, cy + ry)).resize((2 * r, 2 * r), Image.LANCZOS)).astype(np.float32); Y, X = np.mgrid[:2 * r, :2 * r] - r + .5; far = np.hypot(X, Y); ring = far.astype(int)
        hidden = (np.abs(X - 14) < 98) & (Y > -84); open_ = ~hidden; mean = np.stack([nd.sum(p[..., i] * open_, ring, np.arange(ring.max() + 1)) / np.maximum(nd.sum(open_, ring, np.arange(ring.max() + 1)), 1) for i in range(3)], -1); mean[:86] = (74, 48, 34)
        p[..., :3] = np.where(hidden[..., None], p[::-1, ::-1, :3], p[..., :3]); p[..., :3] = np.where(((hidden & hidden[::-1, ::-1]) | (far < 86))[..., None], mean[ring], p[..., :3]); p[..., 3] = np.clip(r - 3 - far, 0, 1) * 255
        plain(resized(Image.fromarray(p.round().clip(0, 255).astype(np.uint8)), 330), 'gulungan')
        post = np.asarray(image).copy(); keep = Image.new('1', image.size); ImageDraw.Draw(keep).polygon(POST, fill=1); post[..., 3] = np.minimum(post[..., 3], np.asarray(keep) * np.uint8(255)); xs, ys = zip(*POST); post = Image.fromarray(post).crop((min(xs), min(ys), max(xs), max(ys))); plain(resized(post, 80), 'tiang')
    if want('pasir'):
        # A dune of silk: the picture of the morning, cut along one of its own gold hems.
        image = Image.open(sheets / 'pagi.jpg').convert('RGB'); p = np.asarray(image).astype(np.float32)[DUNE[0]:DUNE[2]]; warm = p[..., 0] - p[..., 2]; line = warm - nd.gaussian_filter(warm, 9); cost = -line; h, w = line.shape; best, back = cost[:, 0] + np.abs(np.arange(h) - DUNE[1] + DUNE[0]) * 4, []
        for x in range(1, w): step = np.stack([np.concatenate([[1e6], best[:-1]]) + 2, best, np.concatenate([best[1:], [1e6]]) + 2]); pick = step.argmin(0); back.append(pick); best = step.min(0) + cost[:, x]
        y = int(best.argmin()); path = [y]
        for pick in back[::-1]: y += int(pick[y]) - 1; path.append(y)
        path = nd.gaussian_filter1d(np.array(path[::-1], float), 5) - 5; top = int(path.min()); a = np.clip(np.arange(h)[:, None] - path[None] + .5, 0, 1); plain(resized(Image.fromarray(np.dstack([p, a * 255]).round().clip(0, 255).astype(np.uint8)).crop((0, top, w, h)), 1100), 'pasir'); print('dune', path[::200].round())
    for name, (i, left) in LAND.items():
        if want(name): image = piece(f'pemandangan-{i}'); silk(name, image.crop((left, 0, left + WINDOW, image.height - 6)), 70)
    for name, (source, width) in PLAIN.items():
        if want(name): image = resized(piece(source), width); plain(image.transpose(Image.FLIP_LEFT_RIGHT) if name in FLIP else image, name)
    for name, source in STRIPS.items():
        if want(name): image = piece(source); image = image.crop((300, 3, 2000, image.height - 3)); plain(image, name, 72)
    if want('latar'):
        for name, quality in (('pagi', 66), ('senja', 66), ('malam', 70)):
            image = resized(Image.open(sheets / f'{name}.jpg').convert('RGB'), 1000)
            # The night came out almost black: its cloths are lifted towards plum, so that the seams and the sea can be seen.
            if name == 'malam':
                night = np.asarray(image, np.float32) / 255; light = night.mean(2, keepdims=True)
                night = np.clip(light + (night - light) * 1.5, 0, 1) ** .74 * np.array([1.12, .93, 1.22]); image = Image.fromarray((np.clip(night, 0, 1) * 255).astype(np.uint8))
            image.save(out / f'latar-{name}.webp', quality=quality, method=6)
    if want('kain'): seamless(resized(Image.open(sheets / 'kain.jpg').convert('RGB'), 900), 200).save(out / 'kain.webp', quality=62, method=6)
    if want('lipa'):
        # The sarong repeats every 681 threads of its picture; two of those, with the last strip faded into the first.
        n, m = 1362, 120; image = Image.open(sheets / 'lipa.jpg').convert('RGB'); image = even(image, 300).crop((200, 200, 200 + n + m, 200 + n + m)); seamless(seamless(image, m), m, 1).resize((900, 900), Image.LANCZOS).save(out / 'lipa.webp', quality=66, method=6)
    if want('foto'):
        for name, names in PHOTOS.items():
            image = Image.open(sheets / f'{name}.jpg').convert('RGB'); s = image.width / 1333
            for i, photo in enumerate(names): x, y = (39, 689)[i % 2], (40, 1024)[i // 2]; image.crop(tuple(round(v * s) for v in (x, y, x + 604, y + 936))).resize((800, 1240), Image.LANCZOS).crop((0, 20, 800, 1220)).save(out / 'foto' / f'{photo}.webp', quality=78, method=6)
    names = [*SILK, 'kapal', 'lambung', *(f'layar-{i + 1}' for i in range(SAILS)), *LAND, *PLAIN, *STRIPS, 'gulungan', 'tiang', 'pasir']; atlas = {name: [*Image.open(out / f'{name}.webp').size, int(name in SILK or name in LAND or name in ('kapal', 'lambung'))] for name in names if (out / f'{name}.webp').exists()}
    if len(atlas) == len(names): (project / 'src/walasuji-atlas.js').write_text('// Written by tools/walasuji/gambar.py: width, height, and 1 when the piece comes in as sheets of silk.\nexport const ATLAS = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in atlas.items()) + ',\n};\n')
    print(sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024, 'KB', len(atlas), '/', len(names), [n for n in names if n not in atlas][:9])
