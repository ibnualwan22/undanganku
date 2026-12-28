"""Cuts and packs the Ragi Hotang sheets: python gambar.py <folder of sheets> <folder for the pieces> <project> [names]

Paper needs no companions: every piece is one picture. What is different here: the five drums and the gong hang loose from
their racks so that they can be struck, the front of the tandok is a layer of its own so that a letter can go into it, the
swallows share one canvas so that their wings beat around one body, and the envelope is folded from the sheets themselves."""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd
TOOLS = Path(__file__).resolve().parents[1]; sys.path[:0] = [str(TOOLS / 'walasuji'), str(TOOLS / 'truntum'), str(TOOLS / 'ragi-hotang')]
import kunci
from gambar import even, seamless
from kemas import resized

# name: (piece, width)
PIECES = {
    'rumah': ('rumah-0', 940), 'rumah-samping': ('kampung-0', 640), 'sopo': ('kampung-1', 420), 'dermaga': ('kampung-4', 440),
    'ina-sembah': ('penari-0', 320), 'ina-tari': ('penari-1', 480), 'ama-sembah': ('penari-2', 350), 'ama-tari': ('penari-3', 350),
    'solu-bolon': ('solu-2', 860), 'solu': ('solu-3', 460), 'dayung': ('solu-0', 80), 'matahari': ('langit-0', 340), 'bulan': ('langit-1', 380), 'bintang': ('langit-2', 170), 'bintang-dua': ('langit-10', 150),
    'awan': ('langit-4', 620), 'awan-dua': ('langit-5', 480), 'awan-kecil': ('langit-6', 380), 'pinus': ('pohon-0', 460), 'hariara': ('pohon-1', 520), 'kopi': ('pohon-2', 420),
    'ulos': ('ulos-0', 960), 'sortali': ('sortali-0', 760), 'bulang': ('sortali-1', 820), 'pinggan': ('beras-0', 500), 'tandok': ('beras-1', 520), 'tandok-penuh': ('beras-2', 380),
    'boras': ('beras-3', 64), 'boras-dua': ('beras-7', 64), 'boras-tiga': ('beras-5', 70), 'arsik': ('hidangan-0', 720), 'lappet': ('hidangan-1', 640), 'teko': ('hidangan-2', 400), 'cangkir': ('hidangan-3', 260), 'sirih': ('hidangan-5', 380),
    'taganing': ('taganing-0', 940), 'gordang': ('taganing-1', 400), 'stik': ('taganing-2', 150), 'ogung': ('ogung-0', 760), 'garantung': ('ogung-2', 560), 'sarune': ('ogung-3', 130), 'hasapi': ('ogung-4', 130), 'pemukul': ('ogung-5', 300),
    'boraspati': ('gorga-0', 250), 'boraspati-dua': ('gorga-1', 300), 'siku': ('gorga-2', 420), 'purnama': ('gorga-4', 420), 'kartu': ('kartu-0', 1000), 'papan': ('kartu-1', 1000),
    'untai': ('rangkaian-0', 1100), 'sudut': ('rangkaian-1', 760), 'sepatu': ('satuan-0', 240), 'persegi': ('bingkai-0', 880), 'oval': ('bingkai-1', 760),
}
# The landscape strips: only the part that a phone can show, in the picture's own size.
LAND = {'samosir': ('bukit-0', 440, 1600), 'tebing': ('bukit-1', 560, 1600), 'sawah': ('bukit-2', 480, 1540), 'semak': ('bukit-3', 520, 1540), **{f'air-{i + 1}': (f'air-{i}', 420, 1660) for i in range(4)}}
STRIPS = {'gorga': ('pembatas-0', 3), 'tenun': ('pembatas-1', 5), 'rumbai': ('pembatas-2', 6), 'kembang': ('pembatas-3', 2)}
PHOTOS = {'potret': ['tiur', 'togar', 'halaman', 'tangga'], 'momen': ['bukit', 'solu', 'ulos-lipat', 'dermaga']}
CHALK = np.array([1.02, 1.0, .94], np.float32)

def dark_hair(p, below):
    """The headdresses came with a lock of black hair at each side; on a picture frame there is no head to go with it."""
    rgb, a = p[..., :3].astype(np.float32), p[..., 3]; high, low = rgb.max(-1), rgb.min(-1); black = (high < 74) & (high - low < 24) & (np.arange(p.shape[0])[:, None] > below)
    return nd.binary_dilation(nd.binary_opening(black, iterations=2), iterations=3)
def sortali(image):
    p = np.asarray(image).copy(); hair = dark_hair(p, 395); rgb = p[..., :3].astype(np.float32); gold = (rgb[..., 0] > 88) & (rgb[..., 0] - rgb[..., 2] > 26); a = p[..., 3].astype(np.float32); a[hair & ~gold] = 0
    # The chains are thinner than the camera colour: they all turn the colour of the brass they hang from.
    rows = np.arange(p.shape[0])[:, None]; side = np.abs(np.arange(p.shape[1])[None] / p.shape[1] - .5) * 2; edge = 330 + side ** 2 * 165; chain = np.clip((rows - edge - 6) / 6, 0, 1) * (side > .74); light = rgb @ kunci.LIGHT; brass = np.clip(light[..., None] * np.array([1.34, 1.0, .5], np.float32), 0, 246)
    a[(rows > edge + 4) & (light < 58)] = 0; a[(rows > edge - 2) & (side < .7) & (light < 40)] = 0; p[..., :3] = (rgb * (1 - chain[..., None]) + brass * chain[..., None]).clip(0, 255); return keep(p, nd.gaussian_filter(a, .5), 260)
def bulang(image):
    p = np.asarray(image).copy(); a = p[..., 3].astype(np.float32); x = np.arange(p.shape[1])[None]; y = np.arange(p.shape[0])[:, None]
    lock = dark_hair(p, 610) & (((x > 262) & (x < 372)) | ((x > 985) & (x < 1090))); a[lock] = 0; return keep(p, nd.gaussian_filter(a, .5), 420)
def keep(p, a, least):
    lab, n = nd.label(a > 40); small = nd.sum(a > 40, lab, range(1, n + 1)) < least; a = a.copy(); a[np.concatenate([[False], small])[lab]] = 0; p[..., 3] = a.clip(0, 255); return Image.fromarray(p)

def place(box, size): return [round(v, 2) for v in (box[0] / size[0] * 100, box[1] / size[1] * 100, (box[2] - box[0]) / size[0] * 100, (box[3] - box[1]) / size[1] * 100)]
def loose(image, cut, count):
    """Takes what hangs under the beam out of a rack, from the row `cut` down. Returns the empty rack and every hanging piece with its box."""
    p = np.asarray(image).copy(); below = p[..., 3] > 60; below[:cut] = False; core, n = nd.label(nd.binary_erosion(below, iterations=5)); lab = np.where(below, core[tuple(nd.distance_transform_edt(core == 0, return_distances=False, return_indices=True))], 0); boxes = nd.find_objects(lab); w = p.shape[1]
    inside = [i for i in range(n) if boxes[i][1].stop - boxes[i][1].start > 100 and w * .14 < (boxes[i][1].start + boxes[i][1].stop) / 2 < w * .87 and boxes[i][0].stop < p.shape[0] * .87 and boxes[i][0].start < cut + 130]; parts = []
    if count == 1: groups = [inside]
    else: groups = [[i] for i in sorted(inside, key=lambda i: boxes[i][1].start) if (core == i + 1).sum() > 9000]
    for group in groups:
        mask = nd.binary_dilation(np.isin(lab, [i + 1 for i in group]) if count > 1 else (p[..., 3] > 8) & (np.abs(np.arange(w)[None] / w - .502) < .268) & (np.arange(p.shape[0])[:, None] < p.shape[0] * .86), iterations=2); mask[:cut] = False; ys, xs = np.nonzero(mask); box = (xs.min(), cut, xs.max() + 1, ys.max() + 1)
        q = p.copy(); q[..., 3] = np.where(mask, q[..., 3], 0); parts.append((rounded(Image.fromarray(q).crop(box)), box)); p[..., 3] = np.where(mask, 0, p[..., 3])
    assert len(parts) == count, (len(parts), count); return Image.fromarray(p), parts

def rounded(image):
    """One piece without crumbs, its rim drawn smooth: the wood of the drums was too dark for a clean cut."""
    p = np.asarray(image).copy(); a = p[..., 3] / 255; lab, n = nd.label(a > .2); size = nd.sum(a > .2, lab, range(1, n + 1)); a = a * (lab == 1 + int(np.argmax(size))); wide = nd.distance_transform_edt(a > .5); wide = nd.maximum_filter(wide, 41) > 16
    soft = np.clip((nd.gaussian_filter(a, 3.2) - .5) * 3.2 + .5, 0, 1); a = np.where(wide, np.minimum(soft, 1), a); rgb = p[..., :3].astype(np.float32); near = nd.distance_transform_edt(a > .5) < 9
    pink = near & (rgb[..., 2] > rgb[..., 1] * .92) & (rgb[..., 0] > rgb[..., 1] * 1.25); k = nd.gaussian_filter(pink.astype(np.float32), 1.2)[..., None]; rgb = rgb * (1 - k) + np.clip((rgb @ kunci.LIGHT)[..., None] * np.array([1.42, .9, .62], np.float32), 0, 255) * k
    p[..., :3] = rgb.clip(0, 255); p[..., 3] = (a * 255).clip(0, 255); return Image.fromarray(p)

def swallows(raw):
    """Wings up, level and down on one canvas, with the tip of the beak always in the same place."""
    out = {}
    for name, source in (('naik', 'langit-7'), ('datar', 'langit-8'), ('turun', 'langit-9')):
        image = raw(source); a = np.asarray(image)[..., 3] > 128; tip = np.nonzero(a.any(0))[0][-1]; row = round(np.nonzero(a[:, tip - 2])[0].mean()); sheet = Image.new('RGBA', (560, 580)); sheet.paste(image, (548 - tip, 262 - row)); out[f'burung-{name}'] = resized(sheet, 260)
    return out

def brighter(image):
    """The paper is laid over a colour (multiply), so it is nearly white itself."""
    p = np.asarray(image).astype(np.float32); return Image.fromarray((p + 249 - p.mean((0, 1))).clip(0, 255).astype(np.uint8))

def draped(image):
    """The wide ulos as it lies over two people: it hangs down in the middle, and its folds follow that curve."""
    p = np.asarray(image).astype(np.float32); h, w = p.shape[:2]; sag, W, H = .62, round(w * .9), round(h * 1.62); y, x = np.mgrid[0:H, 0:W].astype(np.float32); u = x / (W - 1) * 2 - 1
    sx = (np.sign(u) * (1 - (1 - np.abs(u)) ** 1.13) * .5 + .5) * (w - 1); high = h * (1 - .16 * (1 - u ** 2)); top = sag * h * (1 - np.abs(u) ** 1.9); v = (y - top) / high
    wave = .018 * np.sin(v * 9 + u * 1.7) ; out = np.stack([nd.map_coordinates(p[..., i] * (p[..., 3] / 255 if i < 3 else 1), [(v + wave) * (h - 1), sx], order=1, mode='constant') for i in range(4)], -1); alpha = out[..., 3:]; out[..., :3] = out[..., :3] / np.maximum(alpha / 255, .02)
    fold = np.sin((v + .05 * u) * 17 + u * u * 2.2) * .13 + np.sin((v - .09 * u) * 31 + 1) * .06; light = 1 + fold * (1 - .3 * np.abs(u)) - .2 * np.clip(v - .72, 0, 1) - .13 * np.abs(u) ** 3; out[..., :3] *= light[..., None]
    return Image.fromarray(np.concatenate([out[..., :3], alpha], -1).clip(0, 255).astype(np.uint8)).crop((0, 0, W, H))

def envelope(sheets, raw):
    """A paper envelope with a woven band, folded from the paper and the ulos strip of the sheets."""
    w, h = 640, 420; paper = Image.open(sheets / 'kertas.jpg').convert('RGB').crop((300, 1000, 300 + w, 1000 + h)); band = raw('pembatas-1').convert('RGB').crop((500, 14, 1500, 202)).resize((round(1000 * 84 / 188), 84), Image.LANCZOS)
    p = np.asarray(paper).astype(np.float32) * np.array([1.0, .975, .915]); y, x = np.mgrid[:h, :w].astype(np.float32); fold = h * .56 * (1 - np.abs(x - w / 2) / (w / 2)) ** .92  # the flap
    p *= (1 - .32 * np.clip(1 - (y - fold) / 13, 0, 1) * (y > fold))[..., None]; p *= np.where(y < fold, 1.018, .985)[..., None]; p[np.abs(y - fold) < 1.4] *= .9
    image = Image.fromarray(p.clip(0, 255).astype(np.uint8)); strip = Image.new('RGB', (w, 84)); [strip.paste(band, (i, 0)) for i in range(0, w, band.width)]; image.paste(strip, (0, h - 122))
    mask = Image.new('L', (w * 4, h * 4)); ImageDraw.Draw(mask).rounded_rectangle((6, 6, w * 4 - 6, h * 4 - 6), 26, fill=255); image.putalpha(mask.resize((w, h), Image.LANCZOS)); return resized(image, 360)

def front_of_tandok(image):
    """Everything from the front rim down: a letter that goes in disappears behind it."""
    p = np.asarray(image).copy(); y, x = np.mgrid[:p.shape[0], :p.shape[1]].astype(np.float32); rim = 100 + 88 * np.sqrt(np.clip(1 - ((x - 290) / 272) ** 2, 0, 1)); p[..., 3] = (p[..., 3] * np.clip((y - rim) / 2 + .5, 0, 1)).astype(np.uint8); return Image.fromarray(p)

if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4]); only = set(sys.argv[4:]); out = project / 'public/assets/ragi-hotang'; (out / 'foto').mkdir(parents=True, exist_ok=True); pieces.mkdir(parents=True, exist_ok=True)
    for name in kunci.SHEETS:
        if not list(pieces.glob(f'{name}-[0-9]*.png')): kunci.cut(sheets, name, pieces)
    want = lambda name: not only or name in only; raw = lambda source: Image.open(pieces / f'{source}.png').convert('RGBA'); plain = lambda image, name, quality=78: image.save(out / f'{name}.webp', quality=quality, alpha_quality=84, method=6)
    for name, (source, width) in PIECES.items():
        if not want(name): continue
        image = raw(source); image = {'sortali': sortali, 'bulang': bulang}.get(name, lambda i: i)(image); parts = []
        if name == 'taganing': image, parts = loose(image, 181, 5)
        if name == 'ogung': image, parts = loose(image, 160, 1)
        for i, (part, box) in enumerate(parts): print('bagian', name, i + 1, place(box, image.size)); plain(resized(part, round(part.width * width / image.width)), f'gendang-{i + 1}' if name == 'taganing' else 'gong', 80)
        plain(resized(image, width), name, {'ulos': 54}.get(name, 79))
        if name == 'tandok': plain(resized(front_of_tandok(image), width), 'tandok-depan')
    for name, (source, left, window) in LAND.items():
        if want(name): image = raw(source); plain(image.crop((left, 0, left + window, image.height - 5)), name, 74)
    for name, (source, trim) in STRIPS.items():
        if not want(name): continue
        image = raw(source); image = image.crop((400, trim, 2100, image.height - (trim if name != 'rumbai' else 0)))
        if name == 'tenun':  # the backdrop shone pink into its white threads
            p = np.asarray(image).astype(np.float32); light = p[..., :3] @ kunci.LIGHT; k = np.clip((light - 118) / 60, 0, 1)[..., None]; p[..., :3] = p[..., :3] * (1 - k) + np.clip(light[..., None] * 1.08 * CHALK, 0, 246) * k; p[..., 3] = 255; image = Image.fromarray(p.clip(0, 255).astype(np.uint8))
        plain(image, name, 76)
    if want('ulos-peluk'): plain(resized(draped(raw('ulos-lebar-0')), 980), 'ulos-peluk', 68)
    if want('burung'): [plain(image, name) for name, image in swallows(raw).items()]
    if want('amplop'): plain(envelope(sheets, raw), 'amplop')
    if want('latar'):
        for name in ('pagi', 'senja', 'malam'):
            image = resized(Image.open(sheets / f'{name}.jpg').convert('RGB'), 1000)
            if name == 'pagi':  # words stand in this sky: the shadows between its layers become fainter there
                p = np.asarray(image).astype(np.float32); flat = np.stack([nd.percentile_filter(p[::4, ::4, i], 78, 25) for i in range(3)], -1); flat = np.asarray(Image.fromarray(flat.clip(0, 255).astype(np.uint8)).resize(image.size, Image.BICUBIC)).astype(np.float32)
                k = (np.clip((flat - p).max(-1) / 30, 0, 1) * .74 * np.clip((.4 - np.arange(p.shape[0]) / p.shape[0]) / .08, 0, 1)[:, None])[..., None]; image = Image.fromarray((p * (1 - k) + flat * k).clip(0, 255).astype(np.uint8))
            image.save(out / f'latar-{name}.webp', quality=72, method=6)
    if want('kertas'): brighter(seamless(seamless(even(Image.open(sheets / 'kertas.jpg').convert('RGB').crop((190, 760, 1260, 1830)), 90), 170), 170, 1).resize((700, 700), Image.LANCZOS)).save(out / 'kertas.webp', quality=70, method=6)
    if want('panel'): seamless(seamless(even(Image.open(sheets / 'panel.jpg').convert('RGB'), 400).crop((20, 20, 1144, 1144)), 100), 100, 1).resize((760, 760), Image.LANCZOS).save(out / 'panel.webp', quality=70, method=6)
    if want('foto'):
        for name, names in PHOTOS.items():
            image = Image.open(sheets / f'{name}.jpg').convert('RGB'); s = image.width / 1333
            for i, photo in enumerate(names): x, y = (36, 686)[i % 2], (36, 1020)[i // 2]; image.crop(tuple(round(v * s) for v in (x, y, x + 611, y + 943))).resize((800, 1235), Image.LANCZOS).crop((0, 17, 800, 1217)).save(out / 'foto' / f'{photo}.webp', quality=80, method=6)
    names = [*PIECES, *LAND, *STRIPS, *(f'gendang-{i}' for i in range(1, 6)), 'gong', 'ulos-peluk', 'tandok-depan', 'burung-naik', 'burung-datar', 'burung-turun', 'amplop']; atlas = {name: [*Image.open(out / f'{name}.webp').size] for name in names if (out / f'{name}.webp').exists()}
    if len(atlas) == len(names): (project / 'src/ragi-hotang-atlas.js').write_text('// Written by tools/ragi-hotang/gambar.py: width and height of every piece.\nexport const ATLAS = {\n' + ',\n'.join(f'  {json.dumps(n)}: {json.dumps(v)}' for n, v in atlas.items()) + ',\n};\n')
    print(sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024, 'KB', len(atlas), '/', len(names), [n for n in names if n not in atlas][:9])
