"""Packs Kaligrafi Arab cut pieces, textures, demo photos, and catalog cover into public/assets/kaligrafi-arab/
and writes src/kaligrafi-arab-atlas.js.

Usage:
  python tools/kaligrafi-arab/gambar.py <folder of sheets> <folder of pieces> <project root>

Run potong.py first.
"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

# name: (width, seed start points in normalized (x, y) 0..1)
DRAWN = {
    'sudut-kiri': (720, [(0.42, 0.96)]),
    'hero-tengah': (480, [(0.48, 0.98)]),
    'sudut-kanan': (680, [(0.46, 0.98)]),
    'ranting-atas': (760, [(0.96, 0.28)]),
    'dahan-doa': (840, [(0.03, 0.62)]),
    'ranting-bawah': (480, [(0.58, 0.98)]),
    'pembatas': (680, [(0.50, 0.50)]),
    'setangkai': (280, [(0.12, 0.96)]),
    'bingkai-mihrab': (720, [(0.12, 0.96), (0.88, 0.96)]),
    'bingkai-kubah': (680, [(0.12, 0.96), (0.88, 0.96)]),
    'sabit-bunga': (560, [(0.42, 0.90)]),
    'cerita-pucuk': (490, [(0.81, 0.98)]),
    'cerita-dahan': (490, [(0.81, 0.50)]),
    'cerita-ruas': (490, [(0.81, 0.50)]),
    'cerita-akar': (490, [(0.81, 0.05)]),
    'ikon-cincin': (300, [(0.50, 0.50)]),
    'kompas': (300, [(0.50, 0.50)]),
    'ikon-rumah': (280, [(0.50, 0.95)]),
    'ikon-pin': (240, [(0.50, 0.95)]),
    'bintang-arab': (300, [(0.50, 0.50)]),
    'amplop': (420, [(0.50, 0.92)]),
    'sunduq': (420, [(0.50, 0.92)]),
    'pena': (320, [(0.08, 0.95)]),
    'botol-tinta': (280, [(0.50, 0.95)]),
    'mabkhara': (340, [(0.50, 0.96)]),
    'dallah': (420, [(0.62, 0.96)]),
    'kuncup-1': (240, [(0.58, 0.96)]),
    'kuncup-2': (240, [(0.46, 0.96)]),
    'kuncup-3': (340, [(0.22, 0.96)]),
    'magnolia': (420, [(0.32, 0.96)]),
    'peoni': (300, [(0.50, 0.50)]),
    'bunga-lima': (240, [(0.50, 0.50)]),
    'bunga-bintang': (240, [(0.50, 0.50)]),
    'daun-tiga': (260, [(0.12, 0.94)]),
    'daun': (220, [(0.18, 0.94)]),
}

PLAIN = {
    'segel-cincin': 360,
    'segel-bintang': 280,
}

# Pieces extracted directly from pitch-black (#000000) wire-line sheets are already pure hollow gold lines!
ALREADY_WIRE = {'sudut-kiri', 'hero-tengah', 'sudut-kanan', 'ranting-atas', 'ranting-bawah', 'setangkai', 'dahan-doa', 'magnolia', 'kuncup-3'}
PURE_WIRE = {'pembatas'}
SHEER_WIRE = {
    'sabit-bunga',
    'cerita-pucuk', 'cerita-dahan', 'cerita-ruas', 'cerita-akar', 'cerita-batang',
    'kuncup-1', 'kuncup-2', 'peoni', 'bunga-lima', 'bunga-bintang', 'daun-tiga', 'daun',
}


def wire_gold(image: Image.Image, line: np.ndarray, veil: float = 0.08) -> Image.Image:
    """Convert charcoal-filled gold botanical artwork into airy transparent champagne-gold wire-line art."""
    p = np.asarray(image.convert('RGBA')).astype(np.float32)
    r, g, b, a = p[..., 0], p[..., 1], p[..., 2], p[..., 3] / 255.0
    gold = np.clip(((r * 0.54 + g * 0.46) - b * 0.58 - 22.0) / 92.0, 0.0, 1.0)
    luma = np.clip((r * 0.35 + g * 0.50 + b * 0.15 - 42.0) / 128.0, 0.0, 1.0)
    stroke = np.clip(np.maximum(np.maximum(gold, luma) * 1.25, line * 0.85), 0.0, 1.0) * a
    stroke = np.power(stroke, 0.82)
    out_a = np.clip(stroke + a * veil * (1.0 - stroke), 0.0, 1.0)
    w_s = np.clip(stroke / np.maximum(out_a, 1e-4), 0.0, 1.0)
    gold_r = 208.0 + 38.0 * stroke
    gold_g = 182.0 + 36.0 * stroke
    gold_b = 128.0 + 34.0 * stroke
    out_r = gold_r * w_s + 22.0 * (1.0 - w_s)
    out_g = gold_g * w_s + 20.0 * (1.0 - w_s)
    out_b = gold_b * w_s + 18.0 * (1.0 - w_s)
    rgba = np.dstack([out_r, out_g, out_b, out_a * 255.0]).round().clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def enhance_marble(image: Image.Image) -> Image.Image:
    """Boost delicate warm Kintsugi gold veins on the matte black obsidian marble."""
    p = np.asarray(image.convert('RGB')).astype(np.float32)
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    warm = np.clip(((r * 0.55 + g * 0.45) - b - 9.0) / 48.0, 0.0, 1.0)
    p[..., 0] = np.clip(r + warm * 78.0, 0.0, 255.0)
    p[..., 1] = np.clip(g + warm * 64.0, 0.0, 255.0)
    p[..., 2] = np.clip(b + warm * 30.0, 0.0, 255.0)
    return Image.fromarray(p.round().clip(0, 255).astype(np.uint8), 'RGB')


def resized(image, width):
    if image.width <= width:
        return image
    return image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)


def resolve_extras(sheets: Path):
    """Locate cover smoke, marble, pearl, ink mask, and the two 2x2 photo contact sheets."""
    named = {}
    for key in ('latar-sampul', 'marmer', 'mutiara', 'tinta-mask', 'potret', 'momen'):
        m = list(sheets.glob(f'{key}.*'))
        if m:
            named[key] = m[0]
    if len(named) == 6:
        return named
    raw = sorted(sheets.glob('media_*.jpg'))
    if len(raw) >= 12:
        mapped = {
            'latar-sampul': raw[7],
            'marmer': raw[7],
            'mutiara': raw[8],
            'tinta-mask': raw[9],
            'potret': raw[10],
            'momen': raw[11],
        }
        # If the 3 newer portrait 9:16 textures (smoke, gold-dust marble, silver-white floral relief) are present at the end, prefer them!
        portraits_new = []
        for p in raw[12:]:
            w, h = Image.open(p).size
            if h > w * 1.5:
                portraits_new.append(p)
        if len(portraits_new) >= 3:
            mapped['latar-sampul'] = portraits_new[-3]
            mapped['marmer'] = portraits_new[-2]
            mapped['mutiara'] = portraits_new[-1]
        return mapped
    raise FileNotFoundError(f'Expected named extra sheets or media_*.jpg files in {sheets}')


def outline(image):
    """Extract crisp gold calligraphy strokes + outer rim for batik.js line-by-line drawing."""
    p = np.asarray(image).astype(np.float32)
    r, g, b, a = p[..., 0], p[..., 1], p[..., 2], p[..., 3] / 255.0
    light = (r * 0.30 + g * 0.59 + b * 0.11) * a + 128.0 * (1.0 - a)
    fine = np.abs(nd.gaussian_filter(light, 0.6) - nd.gaussian_filter(light, 3.0)) * nd.minimum_filter(a, 2)
    rim = np.clip(nd.maximum_filter(a, 3) - nd.minimum_filter(a, 3), 0.0, 1.0) * a
    # Warm champagne-gold lines shine brightly against the charcoal interior fill.
    gold = np.clip(((r * 0.55 + g * 0.45) - b * 0.68 - 32.0) / 90.0, 0.0, 1.0) * a
    base = np.maximum(np.clip((fine - 8.0) / 24.0, 0.0, 1.0) ** 0.8, rim * 0.95)
    return np.clip(np.maximum(base, gold * 0.96), 0.0, 1.0)


def arrival(cost, inside, seeds):
    """When a wave starting at seeds reaches each spot, blended evenly over 0..1."""
    h, w = cost.shape
    index = np.arange(h * w).reshape(h, w)
    rows, cols, weights = [], [], []
    for dy, dx, far in ((0, 1, 1.0), (1, 0, 1.0), (1, 1, 1.414), (1, -1, 1.414)):
        a = (slice(0, h - dy), slice(max(0, -dx), w - max(0, dx)))
        b = (slice(dy, h), slice(max(0, dx), w - max(0, -dx)))
        rows.append(index[a].ravel())
        cols.append(index[b].ravel())
        weights.append((far * (cost[a] + cost[b]) / 2.0).ravel())
    graph = coo_matrix((np.concatenate(weights), (np.concatenate(rows), np.concatenate(cols))), shape=(h * w, h * w)).tocsr()
    time = dijkstra(graph, directed=False, indices=seeds, min_only=True).reshape(h, w)
    known = np.sort(time[inside])
    if len(known) == 0 or known[-1] <= 0:
        return np.zeros((h, w), np.float32)
    even = np.searchsorted(known, time) / len(known)
    straight = np.clip(time / known[-1], 0.0, 1.0)
    return np.clip(0.55 * even + 0.45 * straight, 0.0, 1.0)


def times(image, line, starts, name):
    """Build batik.js timing map: red=gold pen outline arrival, green=charcoal-gold wash fill."""
    w = min(200, max(110, image.width // 3))
    h = max(40, round(image.height * w / image.width))
    rng = np.random.default_rng(sum(map(ord, name)))
    small = lambda values: np.asarray(
        Image.fromarray((np.clip(values, 0.0, 1.0) * 255).astype(np.uint8)).resize((w, h), Image.BOX)
    ).astype(np.float32) / 255.0
    alpha = small(np.asarray(image)[..., 3] / 255.0)
    inside = alpha > 0.22
    if not inside.any():
        inside = alpha > 0.05
    strokes = np.clip(small(line) * 2.2, 0.0, 1.0)
    yy, xx = np.mgrid[0:h, 0:w]
    near = lambda x, y: int(np.argmin(np.where(inside, (xx - x * (w - 1)) ** 2 + (yy - y * (h - 1)) ** 2, 1e9)))
    seeds = [near(*s) for s in starts]
    # Gold fountain pen runs swiftly along gold strokes and vines first.
    drawn = arrival(1.0 / (0.12 + strokes) + (1.0 - inside) * 14.0, inside, seeds)
    # Ink wash follows along behind the drawn outline with natural paper grain.
    spots = seeds + [near(*rng.random(2)) for _ in range(5)]
    grain = nd.gaussian_filter(rng.random((h, w)), 2.2)
    grain = (grain - grain.mean()) / max(grain.std(), 1e-5)
    soaked = arrival((1.0 + 5.5 * strokes ** 1.4) * np.clip(1.0 + 0.25 * grain, 0.4, 2.0) + (1.0 - inside) * 6.0, inside, spots)
    soaked = np.clip(0.55 * soaked + 0.45 * drawn, 0.0, 1.0)
    span = np.ptp(soaked[inside])
    if span > 1e-5:
        soaked = (soaked - soaked[inside].min()) / span
    return Image.fromarray(np.dstack([drawn, np.clip(soaked, 0.0, 1.0), np.zeros((h, w))]).__mul__(255.0).round().clip(0, 255).astype(np.uint8))


def slice_story_tree(tree_im: Image.Image):
    """Slice RTL story tree (trunk on the right side) into aligned crown, branches, root, and repeating trunk."""
    arr = np.asarray(tree_im.convert('RGBA')).astype(np.float32)
    # Full sheet is 1125 x 2000, tree spans x=433..1063, y=108..1912.
    # Crop horizontally to x=415..1085 (width 670) so right-side trunk sits around x0=542 (~80.9% from left).
    x_off = 415
    crop_w = 670
    sub = arr[:, x_off:x_off + crop_w].copy()
    X0 = 542.0  # target trunk center x inside crop_w (80.9% from left)
    W0 = 32.0   # target trunk width at seam

    def find_trunk(y):
        band = sub[max(0, y - 4):min(sub.shape[0], y + 5), :, 3].mean(0) > 100
        lab, n = nd.label(band)
        runs = [(s.start, s.stop) for s, in nd.find_objects(lab) if s.stop - s.start >= 16 and 440 < s.start < 620]
        if not runs:
            return X0, W0
        # The trunk is the leftmost run in that band; leaves sprout to its right.
        best = min(runs, key=lambda r: r[0])
        return (best[0] + best[1]) / 2.0, float(best[1] - best[0])

    def cut_len(t, b, fix=(True, True)):
        ends = [find_trunk(y) if ok else None for y, ok in zip((t, b - 1), fix)]
        ends = [end or next(filter(None, ends)) for end in ends]
        h = b - t
        u = np.linspace(0.0, 1.0, h)
        c = ends[0][0] * (1.0 - u) + ends[1][0] * u
        # Gentle horizontal shift to align trunk centers at seam boundaries without distorting blossoms.
        xs = np.arange(crop_w, dtype=np.float32)[None, :] - X0 + c[:, None]
        ys = np.broadcast_to(np.arange(t, b, dtype=np.float32)[:, None], xs.shape)
        pm = sub.copy()
        pm[..., :3] *= pm[..., 3:] / 255.0
        out = np.stack([nd.map_coordinates(pm[..., i], [ys, xs], order=1, cval=0.0) for i in range(4)], -1)
        out[..., :3] /= np.maximum(out[..., 3:], 1.0) / 255.0
        # Remove tiny orphan leaf tips clipped from neighbouring slices along the seam.
        solid = out[..., 3] > 20
        lab, n = nd.label(nd.binary_dilation(solid, iterations=3))
        if n > 1:
            sizes = nd.sum(solid, lab, range(1, n + 1))
            main_id = int(np.argmax(sizes)) + 1
            out[..., 3] = np.where(lab == main_id, out[..., 3], 0.0)
        return Image.fromarray(out.round().clip(0, 255).astype(np.uint8))

    parts = {
        'cerita-pucuk': cut_len(95, 795, (False, True)),
        'cerita-dahan': cut_len(795, 1255, (True, True)),
        'cerita-ruas': cut_len(1255, 1705, (True, True)),
        'cerita-akar': cut_len(1705, 1925, (True, False)),
    }

    # Build a seamlessly repeating vertical golden trunk tile from the clean lower stem (y=1745..1875).
    rows = np.arange(1745, 1875)
    found = np.array([find_trunk(int(y)) for y in rows], np.float32)
    mid = nd.gaussian_filter1d(found[:, 0], 8, mode='nearest')
    thick = nd.gaussian_filter1d(found[:, 1], 8, mode='nearest')
    xs = (np.arange(crop_w, dtype=np.float32)[None, :] - X0) * (thick / W0)[:, None] + mid[:, None]
    ys = np.broadcast_to(rows.astype(np.float32)[:, None], xs.shape)
    pm = sub.copy()
    pm[..., :3] *= pm[..., 3:] / 255.0
    bark = np.stack([nd.map_coordinates(pm[..., i], [ys, xs], order=1, cval=0.0) for i in range(4)], -1)
    bark[..., :3] /= np.maximum(bark[..., 3:], 1.0) / 255.0
    # Mask softly around the trunk width so stray leaves never bleed into the repeating stem.
    bark[..., 3] *= np.clip((W0 * 0.62 - np.abs(np.arange(crop_w) - X0)) / 3.0, 0.0, 1.0)[None, :]
    bark = np.concatenate([bark, bark[::-1]], axis=0)
    parts['cerita-batang'] = Image.fromarray(bark.round().clip(0, 255).astype(np.uint8))
    return parts


def split_contact_sheet(path: Path):
    """Split a 2x2 contact sheet with white margins/gaps into 4 cleanly trimmed RGB images."""
    im = Image.open(path).convert('RGB')
    gray = np.asarray(im.convert('L'))
    h, w = gray.shape
    # Find middle white row & col gaps
    mid_rows = [y for y in range(h // 3, 2 * h // 3) if gray[y].mean() > 240]
    mid_cols = [x for x in range(w // 3, 2 * w // 3) if gray[:, x].mean() > 240]
    y_split_a, y_split_b = (min(mid_rows), max(mid_rows) + 1) if mid_rows else (h // 2, h // 2)
    x_split_a, x_split_b = (min(mid_cols), max(mid_cols) + 1) if mid_cols else (w // 2, w // 2)

    quads = [
        (0, 0, x_split_a, y_split_a),
        (x_split_b, 0, w, y_split_a),
        (0, y_split_b, x_split_a, h),
        (x_split_b, y_split_b, w, h),
    ]
    out = []
    for x0, y0, x1, y1 in quads:
        cell = gray[y0:y1, x0:x1]
        non_white_y = np.where(cell.mean(1) < 240)[0]
        non_white_x = np.where(cell.mean(0) < 240)[0]
        # Shave 4px inward to eliminate any JPEG white-edge bleed
        cy0 = y0 + int(non_white_y[0]) + 4
        cy1 = y0 + int(non_white_y[-1]) - 3
        cx0 = x0 + int(non_white_x[0]) + 4
        cx1 = x0 + int(non_white_x[-1]) - 3
        out.append(im.crop((cx0, cy0, cx1, cy1)))
    return out


def crop_ratio(im: Image.Image, target_w: int, target_h: int, top=0.35):
    r = target_w / target_h
    if im.width / im.height < r:
        cw, ch = im.width, im.width / r
    else:
        cw, ch = im.height * r, im.height
    l = (im.width - cw) * 0.5
    t = (im.height - ch) * top
    return im.crop((round(l), round(t), round(l + cw), round(t + ch))).resize((target_w, target_h), Image.LANCZOS)


def _cubic_poly(segments, steps=44):
    pts = []
    for p0, p1, p2, p3 in segments:
        for i in range(steps):
            t = i / steps
            u = 1.0 - t
            x = u**3 * p0[0] + 3 * u**2 * t * p1[0] + 3 * u * t**2 * p2[0] + t**3 * p3[0]
            y = u**3 * p0[1] + 3 * u**2 * t * p1[1] + 3 * u * t**2 * p2[1] + t**3 * p3[1]
            pts.append((x, y))
    return pts


def _render_gold_monogram(box_w=460, box_h=380):
    """Render 4x supersampled metallic champagne-gold ع ر calligraphic monogram."""
    ss = 3
    W, H = box_w * ss, box_h * ss
    mask = Image.new('L', (W, H), 0)
    md = ImageDraw.Draw(mask)
    ain = [
        ((322, 114), (334, 76), (304, 52), (276, 58)),
        ((276, 58), (250, 64), (246, 98), (268, 124)),
        ((268, 124), (232, 152), (218, 200), (238, 232)),
        ((238, 232), (260, 262), (328, 242), (368, 172)),
        ((368, 172), (326, 224), (268, 236), (252, 210)),
        ((252, 210), (236, 184), (264, 144), (334, 124)),
        ((334, 124), (344, 118), (350, 110), (352, 102)),
        ((352, 102), (330, 114), (290, 116), (274, 98)),
        ((274, 98), (264, 84), (282, 72), (302, 78)),
        ((302, 78), (316, 82), (322, 96), (322, 114)),
    ]
    ra = [
        ((242, 144), (242, 118), (218, 108), (196, 126)),
        ((196, 126), (172, 146), (154, 204), (136, 248)),
        ((136, 248), (124, 274), (104, 276), (94, 248)),
        ((94, 248), (89, 232), (87, 216), (86, 204)),
        ((86, 204), (83, 228), (86, 262), (100, 284)),
        ((100, 284), (116, 304), (144, 296), (160, 260)),
        ((160, 260), (180, 214), (194, 162), (216, 144)),
        ((216, 144), (226, 136), (236, 138), (242, 144)),
    ]
    for segs in (ain, ra):
        pts = [(x * ss, y * ss) for x, y in _cubic_poly(segs)]
        md.polygon(pts, fill=255)
    mask = mask.resize((box_w, box_h), Image.LANCZOS)
    yy, xx = np.mgrid[0:box_h, 0:box_w].astype(np.float32)
    t = np.clip((xx / box_w * 0.65 + yy / box_h * 0.35 - 0.12) / 0.76, 0.0, 1.0)
    # Champagne gold metallic gradient stops
    shine = 1.0 - np.abs(t - 0.52) * 1.65
    shine = np.clip(shine, 0.0, 1.0) ** 1.4
    r = 158.0 + 96.0 * shine
    g = 132.0 + 108.0 * shine
    b = 82.0 + 126.0 * shine
    a = np.asarray(mask, np.float32)
    sh = np.asarray(mask.filter(ImageFilter.GaussianBlur(7)), np.float32) * 0.55
    out = Image.new('RGBA', (box_w, box_h), (0, 0, 0, 0))
    sh_im = Image.fromarray(np.dstack([np.zeros_like(sh), np.zeros_like(sh), np.zeros_like(sh), sh]).clip(0, 255).astype(np.uint8), 'RGBA')
    out.alpha_composite(sh_im, (0, 5))
    fg = Image.fromarray(np.dstack([r, g, b, a]).clip(0, 255).astype(np.uint8), 'RGBA')
    out.alpha_composite(fg, (0, 0))
    return out


def compose_cover(out_dir: Path, project: Path, packed: dict):
    """Compose the luxury catalog & poster cover (900x1200 sampul.webp & 600x800 katalog/kaligrafi-arab.webp)."""
    W, H = 900, 1200
    smoke = packed['latar-sampul'].convert('RGBA')
    canvas = crop_ratio(smoke, W, H, top=0.5).convert('RGBA')

    def paste_at(im, cx, cy, target_w, alpha=1.0):
        piece = im.resize((target_w, round(im.height * target_w / im.width)), Image.LANCZOS)
        if alpha < 1.0:
            a = piece.getchannel('A').point(lambda v: round(v * alpha))
            piece.putalpha(a)
        canvas.alpha_composite(piece, (round(cx - piece.width / 2), round(cy - piece.height / 2)))

    # Minimalist luxury cover matching the reference video: smoky black silk, intertwined ع ر monogram, wire-gold magnolias
    paste_at(packed['ranting-atas'], W * 0.75, H * 0.13, 470, alpha=0.95)
    paste_at(packed['sudut-kiri'], W * 0.19, H * 0.80, 470, alpha=0.96)
    paste_at(packed['hero-tengah'], W * 0.49, H * 0.85, 285, alpha=0.92)
    paste_at(packed['sudut-kanan'], W * 0.82, H * 0.83, 445, alpha=0.96)
    paste_at(_render_gold_monogram(460, 380), W * 0.50, H * 0.39, 430, alpha=1.0)

    draw = ImageDraw.Draw(canvas)
    cormorant_reg = project / 'public/assets/fonts/cormorant-regular.ttf'
    try:
        font_sub = ImageFont.truetype(str(cormorant_reg), 28)
        draw.text((W * 0.5, H * 0.53), 'AISYAH  &  RIFQI', fill=(216, 191, 140, 232), font=font_sub, anchor='mm')
    except Exception:
        pass

    rgb = canvas.convert('RGB')
    rgb.save(out_dir / 'sampul.webp', quality=82, method=6)
    kat_dir = project / 'public/assets/katalog'
    kat_dir.mkdir(parents=True, exist_ok=True)
    rgb.resize((600, 800), Image.LANCZOS).save(kat_dir / 'kaligrafi-arab.webp', quality=80, method=6)


if __name__ == '__main__':
    sheets, pieces, project = map(Path, sys.argv[1:4])
    out = project / 'public/assets/kaligrafi-arab'
    (out / 'foto').mkdir(parents=True, exist_ok=True)
    extras = resolve_extras(sheets)

    # Prepare story tree pieces from pohon-cerita.png
    tree_parts = slice_story_tree(Image.open(pieces / 'pohon-cerita.png'))

    atlas = {}
    packed = {}
    jobs = []

    def add_webp(rel_path: str, im: Image.Image, quality=80, alpha_quality=84):
        jobs.append((rel_path, im, quality, alpha_quality))

    # 1. Drawn pieces with -garis.webp and -waktu.webp companions for src/batik.js
    for name, (width, starts) in DRAWN.items():
        raw = tree_parts[name] if name in tree_parts else Image.open(pieces / f'{name}.png').convert('RGBA')
        im = resized(raw, width)
        if name in ALREADY_WIRE:
            packed_im = im
            line = np.asarray(im.getchannel('A'), np.float32) / 255.0
        else:
            line = outline(im)
            if name in PURE_WIRE:
                packed_im = wire_gold(im, line, veil=0.0)
            elif name in SHEER_WIRE:
                packed_im = wire_gold(im, line, veil=0.08)
            else:
                packed_im = im
        atlas[name] = [*packed_im.size, 1]
        packed[name] = packed_im
        add_webp(name, packed_im, quality=84 if name in ALREADY_WIRE else 80, alpha_quality=90 if name in ALREADY_WIRE else 86)
        line_scale = 1.0 if name in ALREADY_WIRE else 0.75
        line_im = Image.fromarray((line * 255.0).round().clip(0, 255).astype(np.uint8)).resize(
            (max(1, round(im.width * line_scale)), max(1, round(im.height * line_scale))), Image.LANCZOS
        )
        add_webp(f'{name}-garis', line_im, quality=62 if name in ALREADY_WIRE else 46, alpha_quality=84)
        add_webp(f'{name}-waktu', times(packed_im, line, starts, name), quality=82, alpha_quality=80)

    # 2. Plain pieces (wax seals & repeating story trunk)
    for name, width in PLAIN.items():
        im = resized(Image.open(pieces / f'{name}.png').convert('RGBA'), width)
        atlas[name] = [*im.size, 0]
        packed[name] = im
        add_webp(name, im, quality=82, alpha_quality=84)

    trunk_raw = resized(tree_parts['cerita-batang'], 490)
    trunk_im = wire_gold(trunk_raw, outline(trunk_raw), veil=0.08)
    atlas['cerita-batang'] = [*trunk_im.size, 0]
    add_webp('cerita-batang', trunk_im, quality=82, alpha_quality=86)

    # 3. Full-bleed textures & ink-bleed heightmap
    latar_sampul = Image.open(extras['latar-sampul']).convert('RGB').resize((1080, 1920), Image.LANCZOS)
    packed['latar-sampul'] = latar_sampul
    add_webp('latar-sampul', latar_sampul, quality=84)

    marmer = Image.open(extras['marmer']).convert('RGB').resize((1080, 1920), Image.LANCZOS)
    packed['marmer'] = marmer
    add_webp('marmer', marmer, quality=84)

    mutiara = Image.open(extras['mutiara']).convert('RGB').resize((1080, 1920), Image.LANCZOS)
    add_webp('mutiara', mutiara, quality=84)

    tinta_mask = Image.open(extras['tinta-mask']).convert('L').resize((720, 1280), Image.LANCZOS)
    add_webp('tinta-mask', tinta_mask, quality=80)

    # 4. Demo photos split cleanly from 2x2 contact sheets
    potrets = split_contact_sheet(extras['potret'])
    for name, im in zip(('aisyah', 'rifqi', 'berdua', 'duduk'), potrets):
        add_webp(f'foto/{name}', crop_ratio(im, 800, 1200, top=0.25), quality=82)

    momens = split_contact_sheet(extras['momen'])
    for name, im in zip(('serambi', 'amplop-foto', 'pintu', 'senja'), momens):
        add_webp(f'foto/{name}', crop_ratio(im, 800, 1200, top=0.35), quality=82)
    add_webp('foto/cerita-serambi', crop_ratio(momens[0], 1200, 900, top=0.28), quality=82)
    add_webp('foto/cerita-amplop', crop_ratio(momens[1], 1200, 900, top=0.45), quality=82)

    def write_job(job):
        rel, im, q, aq = job
        im.save(out / f'{rel}.webp', quality=q, alpha_quality=aq, method=6)

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(write_job, jobs))

    # 5. Catalog cover & poster
    compose_cover(out, project, packed)

    # 6. Write atlas JS
    lines = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in atlas.items())
    (project / 'src/kaligrafi-arab-atlas.js').write_text(
        '// Written by tools/kaligrafi-arab/gambar.py: width, height, and 1 when the piece is drawn by batik.js.\n'
        f'export const ATLAS = {{\n{lines},\n}};\n',
        encoding='utf-8',
    )
    total_kb = sum(f.stat().st_size for f in out.rglob('*.webp')) // 1024
    print(f'Packed {len(atlas)} atlas pieces + textures + 10 demo photos + sampul/katalog ({total_kb} KB total).')
