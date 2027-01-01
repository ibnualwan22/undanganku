"""Cuts the magenta (#FF00FF) sheets of Kaligrafi Arab into clean transparent PNG pieces.

Usage:
  python tools/kaligrafi-arab/potong.py <folder of sheets> <output folder>

Supports either named sheets (satuan.jpg, sudut.jpg, ranting.jpg, segel.jpg, pusaka.jpg,
pohon-cerita.jpg, bingkai.jpg) or the 12 raw uploaded media_*.jpg files sorted alphabetically.
"""
import sys
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd

SHEETS = ['satuan', 'sudut', 'ranting', 'segel', 'pusaka', 'pohon-cerita', 'bingkai', 'hero-bunga', 'kawat-emas']
BLACK_SHEETS = {'hero-bunga', 'kawat-emas'}
# Sheets with very fine open gold linework where magenta fringe can penetrate the entire stroke.
WHOLE = {
    'segel': np.array([1.20, 1.03, 0.70], np.float32),
    'bingkai': np.array([1.20, 1.03, 0.70], np.float32),
}
GOLD_RIM = np.array([1.14, 1.00, 0.72], np.float32)
PALE_GOLD = np.array([216.0, 194.0, 148.0], np.float32)


def resolve_sources(source: Path):
    """Map logical sheet names to input image paths."""
    found = {}
    for name in SHEETS:
        matches = list(source.glob(f'{name}.*'))
        if matches:
            found[name] = matches[0]
    if len(found) >= 7:
        return found
    raw = sorted(source.glob('media_*.jpg'))
    if len(raw) >= 7:
        mapped = dict(zip(SHEETS[:7], raw[:7]))
        # Detect the two newer pitch-black wire-line gold sheets if present
        black_candidates = []
        for p in raw[7:]:
            im = Image.open(p).convert('RGB')
            arr = np.asarray(im, np.float32)
            if np.median(arr[:12, :12].reshape(-1, 3), 0).max() < 15:
                black_candidates.append((p, im.size))
        for p, (w, h) in black_candidates:
            if w > h:
                mapped['hero-bunga'] = p
            elif w == h:
                mapped['kawat-emas'] = p
        return mapped
    raise FileNotFoundError(f'Expected named sheets or at least 7 media_*.jpg files in {source}')


def off_black(c):
    """Lossless transparent champagne-gold wire-line extraction from a flat pitch-black (#000000) sheet."""
    m = c.max(2)
    fg = m[m > 28.0]
    ref = float(np.percentile(fg, 96)) if len(fg) else 210.0
    a = np.clip((m - 8.0) / max(ref - 8.0, 40.0), 0.0, 1.0)
    a = np.where(a > 0.0, np.power(a, 0.88), 0.0)
    raw = np.clip(c / np.maximum(a[..., None], 0.14), 0.0, 255.0)
    blend = np.clip(a / 0.45, 0.0, 1.0)[..., None]
    f = np.clip(raw * blend + PALE_GOLD * (1.0 - blend), 0.0, 255.0)
    return f, a


def off_magenta(c, key, name):
    m = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]
    full = min(key[0], key[2]) - key[1]
    a = 1.0 - np.clip((m - 16.0) / (full * 0.90 - 16.0), 0.0, 1.0)
    f = np.clip((c - (1.0 - a[..., None]) * key) / np.maximum(a[..., None], 0.08), 0.0, 255.0)
    # Remove residual pink bounce inside the artwork.
    t = np.clip((np.minimum(f[..., 0], f[..., 2]) - f[..., 1]) / 252.0, 0.0, 0.92)[..., None]
    f = np.clip((f - t * key) / (1.0 - t), 0.0, 255.0)
    # Turn residual crimson/pink fringe on thin champagne-gold lines back into warm gold at matching luma.
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    cast = (b > g * 0.82) & (r > g * 1.12) & (r > b * 1.05)
    if name not in WHOLE:
        cast &= nd.distance_transform_edt(a > 0.5) < 6
    share = nd.gaussian_filter(cast.astype(np.float32), 0.8)[..., None]
    light = (f @ np.array([0.30, 0.59, 0.11], np.float32))[..., None]
    tone = WHOLE.get(name, GOLD_RIM)
    f = np.clip(f * (1.0 - share) + light * tone * share, 0.0, 255.0)
    return f, a


def name_pieces(sheet_name, items, h, w):
    """Assign deterministic semantic piece names from component centroids and bounding boxes."""
    if sheet_name == 'satuan':
        assert len(items) == 9, f'satuan expected 9 pieces, got {len(items)}'
        by_y = sorted(items, key=lambda it: it['cy'])
        rows = [sorted(by_y[i:i + 3], key=lambda it: it['cx']) for i in (0, 3, 6)]
        names = [
            'kuncup-1', 'kuncup-2', 'kuncup-3',
            'magnolia', 'peoni', 'bunga-lima',
            'bunga-bintang', 'daun-tiga', 'daun',
        ]
        return list(zip(names, [it for row in rows for it in row]))

    if sheet_name == 'sudut':
        assert len(items) == 2, f'sudut expected 2 pieces, got {len(items)}'
        return list(zip(['sudut-kiri', 'sudut-kanan'], sorted(items, key=lambda it: it['cx'])))

    if sheet_name == 'ranting':
        assert len(items) == 5, f'ranting expected 5 pieces, got {len(items)}'
        rest = list(items)
        top = min(rest, key=lambda it: it['cy'])
        rest.remove(top)
        dahan = max(rest, key=lambda it: it['bw'] if it['cy'] < h * 0.72 else -1)
        rest.remove(dahan)
        low_row = sorted(rest, key=lambda it: it['cx'])
        return [
            ('ranting-atas', top),
            ('dahan-doa', dahan),
            ('ranting-bawah', low_row[0]),
            ('pembatas', low_row[1]),
            ('setangkai', low_row[2]),
        ]

    if sheet_name == 'segel':
        assert len(items) == 7, f'segel expected 7 pieces, got {len(items)}'
        by_y = sorted(items, key=lambda it: it['cy'])
        r0 = sorted(by_y[0:2], key=lambda it: it['cx'])
        r1 = sorted(by_y[2:5], key=lambda it: it['cx'])
        r2 = sorted(by_y[5:7], key=lambda it: it['cx'])
        names = ['segel-cincin', 'segel-bintang', 'ikon-cincin', 'kompas', 'ikon-rumah', 'ikon-pin', 'bintang-arab']
        return list(zip(names, r0 + r1 + r2))

    if sheet_name == 'pusaka':
        assert len(items) == 6, f'pusaka expected 6 pieces, got {len(items)}'
        top = sorted([it for it in items if it['cy'] < h * 0.48], key=lambda it: it['cx'])
        bot = sorted([it for it in items if it['cy'] >= h * 0.48], key=lambda it: it['cx'])
        assert len(top) == 2 and len(bot) == 4, f'pusaka split mismatch: {len(top)}/{len(bot)}'
        return list(zip(['amplop', 'sunduq', 'pena', 'botol-tinta', 'mabkhara', 'dallah'], top + bot))

    if sheet_name == 'pohon-cerita':
        assert len(items) == 1, f'pohon-cerita expected 1 piece, got {len(items)}'
        return [('pohon-cerita', items[0])]

    if sheet_name == 'bingkai':
        assert len(items) == 3, f'bingkai expected 3 pieces, got {len(items)}'
        return list(zip(['bingkai-mihrab', 'bingkai-kubah', 'sabit-bunga'], sorted(items, key=lambda it: it['cx'])))

    if sheet_name == 'hero-bunga':
        assert len(items) == 3, f'hero-bunga expected 3 pieces, got {len(items)}'
        return list(zip(['sudut-kiri', 'hero-tengah', 'sudut-kanan'], sorted(items, key=lambda it: it['cx'])))

    if sheet_name == 'kawat-emas':
        assert len(items) == 6, f'kawat-emas expected 6 pieces, got {len(items)}'
        by_y = sorted(items, key=lambda it: it['cy'])
        rows = [sorted(by_y[i:i + 2], key=lambda it: it['cx']) for i in (0, 2, 4)]
        names = ['ranting-atas', 'ranting-bawah', 'setangkai', 'dahan-doa', 'magnolia', 'kuncup-3']
        return list(zip(names, [it for row in rows for it in row]))

    raise ValueError(f'Unknown sheet: {sheet_name}')


def cut(img_path: Path, name: str, out: Path):
    c = np.asarray(Image.open(img_path).convert('RGB')).astype(np.float32)
    h, w, _ = c.shape
    key = np.median(np.concatenate([c[:8].reshape(-1, 3), c[-8:].reshape(-1, 3)]), 0)
    is_black = name in BLACK_SHEETS or key.max() < 20.0
    f, a = off_black(c) if is_black else off_magenta(c, key, name)
    solid = a > (0.14 if is_black else 0.35)
    dilate_iters = 10 if is_black else 8
    lab, n = nd.label(nd.binary_dilation(solid, iterations=dilate_iters))
    boxes = nd.find_objects(lab)
    area = nd.sum(solid, lab, range(1, n + 1))
    rgba = np.dstack([f, a * 255.0]).round().clip(0, 255).astype(np.uint8)

    items = []
    for i in range(n):
        if area[i] <= 400:
            continue
        ys, xs = boxes[i]
        cy = (ys.start + ys.stop) / 2.0
        cx = (xs.start + xs.stop) / 2.0
        items.append({'idx': i + 1, 'ys': ys, 'xs': xs, 'cy': cy, 'cx': cx, 'bw': xs.stop - xs.start, 'bh': ys.stop - ys.start})

    named = name_pieces(name, items, h, w)
    summary = []
    for piece_name, it in named:
        if name == 'pohon-cerita':
            # Keep full canvas coordinates for pohon-cerita so gambar.py aligns trunk slices cleanly.
            p = rgba.copy()
            p[..., 3] = np.where(lab == it['idx'], p[..., 3], 0)
            Image.fromarray(p).save(out / f'{piece_name}.png')
            summary.append(f'{piece_name}({p.shape[1]}x{p.shape[0]})')
            continue
        y = slice(max(0, it['ys'].start - 3), min(h, it['ys'].stop + 3))
        x = slice(max(0, it['xs'].start - 3), min(w, it['xs'].stop + 3))
        p = rgba[y, x].copy()
        p[..., 3] = np.where(lab[y, x] == it['idx'], p[..., 3], 0)
        # Tighten alpha bbox with 2px margin
        mask_a = p[..., 3] > 18
        if mask_a.any():
            yy, xx = np.where(mask_a)
            y0, y1 = max(0, yy.min() - 2), min(p.shape[0], yy.max() + 3)
            x0, x1 = max(0, xx.min() - 2), min(p.shape[1], xx.max() + 3)
            p = p[y0:y1, x0:x1]
        Image.fromarray(p).save(out / f'{piece_name}.png')
        summary.append(f'{piece_name}({p.shape[1]}x{p.shape[0]})')
    print(f'{name}: ' + ', '.join(summary))


if __name__ == '__main__':
    source, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    sources = resolve_sources(source)
    wanted = sys.argv[3:] or [s for s in SHEETS if s in sources]
    for sheet_name in wanted:
        cut(sources[sheet_name], sheet_name, out)
