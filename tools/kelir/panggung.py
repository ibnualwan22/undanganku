"""The five later pictures of Kelir: the carved stage around the screen, mega mendung clouds, the sea of clouds,
flowers, and the animals. Whatever moves is taken apart here: wings, wheels, and pillars that can be any height.
"""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from cutout import part, shrink

still = lambda a: np.zeros(a.shape, np.float32)


def inside(shape, points, soft=1.):
    m = Image.new('L', shape[::-1]); ImageDraw.Draw(m).polygon([tuple(p) for p in points], fill=255); return nd.gaussian_filter(np.asarray(m, np.float32) / 255, soft)


def lifted(f, a, dark=.4, reach=10, pad=22):
    """A piece of paper with the soft shadow it throws on whatever lies behind."""
    f, a = np.pad(f, ((pad, pad), (pad, pad), (0, 0))), np.pad(a, pad); s = nd.shift(nd.gaussian_filter(a, reach * .8), (reach * .9, reach * .3), order=1) * dark; whole = a + s * (1 - a)
    return (f * a[..., None] + np.array([46, 28, 14], np.float32) * (s * (1 - a))[..., None]) / np.maximum(whole, .003)[..., None], whole


def clouds(sheet):
    out = {}
    for name, box, w in (('awan-lebar', (112, 408, 1164, 542), 740), ('awan-nyala', (1224, 335, 714, 717), 400), ('awan-ganda', (1251, 1214, 708, 429), 500), ('awan-bulat', (131, 1245, 441, 405), 300), ('awan-ekor', (638, 1348, 868, 355), 600)):
        f, a = shrink(*part(sheet, box), w); f, a = lifted(f, a); out[name] = (f, a, still(a), (.5, .5))
    return out


def sea(sheet):
    """Three long banks of clouds, with a shadow that falls upwards on the bank behind."""
    out = {}
    for name, box in (('laut-terang', (98, 114, 2380, 333)), ('laut-emas', (98, 588, 2380, 299)), ('laut-gelap', (98, 1018, 2380, 321))):
        x, y, w, h = box; f, a = shrink(sheet[0][y - 4:y + h - 5, x + 6:x + w - 6], sheet[1][y - 4:y + h - 5, x + 6:x + w - 6], 1840); pad = 26; f, a = np.pad(f, ((pad, 0), (0, 0), (0, 0))), np.pad(a, ((pad, 0), (0, 0)))
        s = nd.gaussian_filter(a, 11, mode='nearest') * .5; whole = a + s * (1 - a); f = (f * a[..., None] + np.array([46, 28, 14], np.float32) * (s * (1 - a))[..., None]) / np.maximum(whole, .003)[..., None]; out[name] = (f, whole, still(whole), (.5, 1))
    return out


def stage(sheet):
    """The left half of the frame, drawn twice; the shaft of the pillar as one tile that repeats."""
    f, a = sheet; mid, top, cut, foot = 725, 512, 1272, 1685; half = slice(60, mid + 3); k = .9
    # The shaft gets wider downwards. Here every row is as wide as the first, so tiles fit on each other.
    rows = []
    for y in range(cut, foot):
        xs = np.nonzero(a[y, 130:270] > .5)[0] + 130; l, r = xs[0] - 1.5, xs[-1] + 1.5; at = np.linspace(l, r, 80); rows.append(np.stack([np.interp(at, np.arange(130, 270), f[y, 130:270, i]) for i in range(3)] + [np.interp(at, np.arange(130, 270), a[y, 130:270])], -1))
    shaft = np.array(rows, np.float32); plain = shaft[:, 8:-8, :3].mean(-1); plain = plain - nd.gaussian_filter(plain, 30)
    score = {p: float((plain[:-p] * plain[p:]).mean()) for p in range(50, 200)}; period = max(score, key=score.get); times = (foot - cut) // period; tile = shaft[:period * times].copy()
    for i in range(10): t = (1 - i / 10) * .5; tile[i], tile[-1 - i] = tile[i] * (1 - t) + shaft[period * times + i] * t if period * times + i < len(shaft) else tile[i], tile[-1 - i]
    edge = lambda y: (np.nonzero(a[y, 130:270] > .5)[0] + 130)[[0, -1]]; (l0, r0), (l1, r1) = edge(cut), edge(foot); wide = mid - 60
    # As shares of the width of one half: where the shaft is, how wide above and below, one tile's height, how the pattern ends.
    facts = {'atas': [round(((l0 + r0) / 2 - 60) / wide, 4), round((r0 - l0 + 3) / wide, 4)], 'bawah': [round(((l1 + r1) / 2 - 60) / wide, 4), round((r1 - l1 + 3) / wide, 4)], 'petak': round(period * times / wide, 4), 'sisa': round(((foot - cut) % period) / (period * times), 4), 'langkah': times}
    one = lambda y0, y1: shrink(f[y0:y1, half], a[y0:y1, half], (mid + 3 - 60) * k); up, low = one(top, cut + 1), one(foot - 1, 2062); post = shrink(tile[..., :3], np.clip(tile[..., 3], 0, 1), 72); seam = wide / (wide + 3)
    return {'gapura': (*up, still(up[1]), (seam, 0)), 'alas': (*low, still(low[1]), (seam, 1)), 'tiang': (*post, still(post[1]), (.5, 0))}, facts


def flowers(sheet):
    f, a = sheet; spot = np.zeros(a.shape, bool); spot[1235:1330, 285:365] = True; odd = spot & (np.maximum(f[..., 1], f[..., 2]) > f[..., 0] * .98); f[odd] = f[odd].mean(-1, keepdims=True) * np.array([1.12, .95, .62])  # one leaf came out green-blue
    out = {}
    for name, box, w, pivot in (('rimbun-a', (82, 149, 953, 1169), 520, (.42, .97)), ('rimbun-b', (1082, 160, 889, 1146), 480, (.62, .97)), ('teratai', (110, 1404, 1180, 512), 560, (.5, .94))): g, b = shrink(*part(sheet, box), w); out[name] = (g, b, still(b), pivot)
    return out


def animals(sheet):
    f, a = sheet; out, where = {}, {}
    def piece(name, box, w, pivot, mask=None):
        x, y, bw, bh = box; g, b = part((f, a if mask is None else a * mask), box); s = w / g.shape[1]; g, b = shrink(g, b, w)
        out[name] = (g, b, still(b), ((pivot[0] - x + 6) * s / b.shape[1], (pivot[1] - y + 6) * s / b.shape[0])); return s
    piece('kijang', (168, 104, 714, 874), 360, (470, 966)); piece('merak', (138, 1070, 629, 868), 330, (290, 1712))
    # Birds: the wings beat, so each is a piece of its own around its shoulder; the body keeps a little of the root.
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    for name, box, w, off, near, far, joint, joint2, root in (
        ('garuda', (1165, 106, 737, 1038), 440, (1150, 90), [(-4, 84), (60, 100), (190, 206), (262, 240), (330, 262), (366, 312), (386, 372), (436, 410), (466, 436), (456, 468), (428, 486), (398, 528), (320, 534), (222, 506), (120, 420), (-6, 260)], [(262, 60), (392, 0), (436, 150), (486, 260), (486, 320), (462, 392), (436, 392), (392, 376), (372, 318), (334, 262), (262, 238)], (424, 450), (438, 372), 62),
        ('burung', (803, 879, 382, 374), 190, (790, 860), [(50, 84), (66, 40), (150, 112), (232, 158), (266, 214), (254, 256), (204, 278), (140, 246), (54, 130)], [(198, 116), (214, 56), (288, 12), (294, 150), (274, 210), (236, 160)], (244, 236), (266, 196), 20)):
        move = lambda p: [(x + off[0], y + off[1]) for x, y in p]; n, m = inside(a.shape, move(near), .8), inside(a.shape, move(far), .8); (jx, jy), (kx, ky) = move([joint, joint2]); hold = np.clip((root - np.hypot(xx - jx, yy - jy)) / 10, 0, 1); hold2 = np.clip((root * .5 - np.hypot(xx - kx, yy - ky)) / 8, 0, 1)
        only = np.zeros(a.shape, np.float32); x, y, bw, bh = box; only[y - 6:y + bh + 6, x - 6:x + bw + 6] = 1; both = nd.binary_closing(np.pad((n + m > .2)[y - 6:y + bh + 6, x - 6:x + bw + 6], 20), iterations=12)[20:-20, 20:-20]; gone = np.zeros(a.shape, np.float32); gone[y - 6:y + bh + 6, x - 6:x + bw + 6] = nd.gaussian_filter(both.astype(np.float32), .8); body = only * (1 - gone * (1 - np.maximum(hold, hold2))); s = piece(name, box, w, (x + bw * .56, y + bh * .46), body); size = out[name][1].shape
        for wing, mask, (px, py) in (('dekat', n, (jx, jy)), ('jauh', m * (1 - n), (kx, ky))):
            ys, xs = np.nonzero(mask * a * only > .1); bx = (int(xs.min()), int(ys.min()), int(np.ptp(xs)), int(np.ptp(ys))); piece(f'{name}-{wing}', bx, (bx[2] + 12) * s, (px, py), mask * only); where[f'{name}-{wing}'] = [round((px - x + 6) * s / size[1], 4), round((py - y + 6) * s / size[0], 4), round((bx[2] + 12) * s / size[1], 4)]
    # The carriage without its wheels, and the wheels whole again from their lower halves, where nothing lies behind them.
    box = (815, 1304, 1129, 640); w = 700; s = w / (box[2] + 12); g, b = f.copy(), a.copy(); beam = np.array([84, 58, 34], np.float32)
    for name, (cx, cy, r) in (('belakang', (942, 1813.5, 128)), ('depan', (1297, 1843, 99.5))):
        r2 = int(np.ceil(r)) + 3; yi, xi = np.mgrid[-r2:r2 + 1, -r2:r2 + 1].astype(np.float32); take = lambda z: nd.map_coordinates(z, [cy + np.where(yi >= 0, yi, -yi), cx + np.where(yi >= 0, xi, -xi)], order=1)
        disc = np.clip(r + .8 - np.hypot(xi, yi), 0, 1); wf, wa = np.stack([take(f[..., i]) for i in range(3)], -1), take(a) * disc; wf, wa = shrink(wf, wa, (2 * r2 + 1) * s); out[f'roda-{name}'] = (wf, wa, still(wa), (.5, .5)); where[f'roda-{name}'] = [round((cx - box[0] + 6) / (box[2] + 12), 4), round((cy - box[1] + 6) / (box[3] + 12), 4), round((2 * r2 + 1) / (box[2] + 12), 4)]
        hole = np.clip(r - 3 - np.hypot(xx - cx, yy - cy), 0, 1); b *= 1 - hole
        bar = hole * np.clip(26 - abs(yy - (cy - r * .34)), 0, 1) * (np.clip(xx - (cx - r * .8), 0, 1)); g = g * (1 - bar[..., None]) + beam * (1 + .5 * np.clip((cy - r * .34 - 12 - yy) / 14, 0, 1))[..., None] * bar[..., None]; b = np.maximum(b, bar)
    x, y, bw, bh = box; g, b = shrink(g[y - 6:y + bh + 6, x - 6:x + bw + 6], b[y - 6:y + bh + 6, x - 6:x + bw + 6], w); out['kereta'] = (g, b, still(b), (.5, (1941 - y + 6) / (bh + 12)))
    return out, where
