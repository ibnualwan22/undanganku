"""Turns the gold line drawings of Kaligrafi Arab into pen strokes, and cuts the ink, paper and seal.

  python tools/kaligrafi-arab/goresan.py <folder with 01.jpg .. 14.jpg> <project>

Every drawing is thinned to its centre line and followed from the stem outwards. The page then only has to add
the next bit of each stroke in a frame, which stays light on a phone, and the lines are sharp at every size.
Writes src/kaligrafi-arab-goresan.js: name -> [width, height, [[line width, start, end, x, y, dx, dy, ...], ...]].
Needs numpy, scipy, pillow and scikit-image."""
import json, sys
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
from skimage.measure import approximate_polygon
from skimage.morphology import skeletonize

SIZE = 1000  # the longer side of a drawing in its own units
# name: (picture, box in parts of the picture, where the pen starts, in parts of the piece)
PIECES = {
    'sudut-kiri': (1, None, (0, .74)), 'sudut-kanan': (2, None, (.85, 1)),
    'daun-1': (3, (0, 0, .3, 1), (.65, 1)), 'daun-2': (3, (.3, 0, .545, 1), (.6, 1)), 'daun-3': (3, (.545, 0, .74, 1), (.15, 1)), 'daun-4': (3, (.74, 0, 1, 1), (.4, 1)),
    'ranting-atas': (4, None, (1, .1)), 'ranting-bawah': (5, None, (.15, 1)), 'setangkai': (6, None, (.5, 1)),
    'ranting-cerita': (8, (0, 0, 1, .5), (1, .45)), 'dahan-doa': (8, (0, .5, 1, 1), (1, .45)),
}
NEXT = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]

def strokes(light, seed):
    mask = nd.binary_closing(light > 62); labels, n = nd.label(mask, np.ones((3, 3))); sizes = nd.sum(mask, labels, range(1, n + 1))
    mask = np.isin(labels, 1 + np.flatnonzero(sizes > 40)); ys, xs = np.nonzero(mask); box = (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1)
    mask = np.pad(mask[box[0]:box[1], box[2]:box[3]], 3); wide = nd.distance_transform_edt(mask); line = skeletonize(mask); h, w = mask.shape; scale = SIZE / max(h, w)
    spots = set(zip(*np.nonzero(line))); beside = {p: [(p[0] + a, p[1] + b) for a, b in NEXT if (p[0] + a, p[1] + b) in spots] for p in spots}
    # A diagonal step next to a straight one is the same step.
    for p, near in beside.items(): beside[p] = [q for q in near if not (q[0] != p[0] and q[1] != p[1] and ((p[0], q[1]) in spots or (q[0], p[1]) in spots))]
    nodes = {p for p in spots if len(beside[p]) != 2}; used, runs = set(), []
    def walk(a, b):
        run = [a, b]; used.add((a, b)); used.add((b, a))
        while run[-1] not in nodes:
            on = [q for q in beside[run[-1]] if q != run[-2] and (run[-1], q) not in used]
            if not on: break
            used.add((run[-1], on[0])); used.add((on[0], run[-1])); run.append(on[0])
        return run
    for a in nodes:
        for b in beside[a]:
            if (a, b) not in used: runs.append(walk(a, b))
    for a in spots:
        for b in beside[a]:
            if (a, b) not in used: runs.append(walk(a, b))
    short = 7 / scale
    runs = [r for r in runs if len(r) > short or (len(beside[r[0]]) > 1 and len(beside[r[-1]]) > 1)]
    # At a crossing the pen goes on along the straightest way.
    ends = {}
    def lead(r, last): k = min(len(r) - 1, 14); a, b = (r[-1 - k], r[-1]) if last else (r[k], r[0]); v = np.subtract(b, a).astype(float); return v / (np.linalg.norm(v) + 1e-6)
    alive = dict(enumerate(runs)); joined = True
    while joined:
        joined = False; ends.clear()
        for i, r in alive.items(): ends.setdefault(r[0], []).append((i, False)); ends.setdefault(r[-1], []).append((i, True))
        taken, pairs = set(), []
        for spot, here in ends.items():
            for m in range(len(here)):
                for n2 in range(m + 1, len(here)):
                    (i, a), (j, b) = here[m], here[n2]
                    if i != j: pairs.append((float(np.dot(lead(alive[i], a), lead(alive[j], b))), i, a, j, b))
        for turn, i, a, j, b in sorted(pairs):
            if turn > -.72 or i in taken or j in taken: continue
            first = alive[i] if a else alive[i][::-1]; second = alive[j][::-1] if b else alive[j]; alive[i] = first + second[1:]; del alive[j]; taken |= {i, j}; joined = True
    start = np.array([seed[1] * h, seed[0] * w]); far = max(np.linalg.norm(start - c) for c in ((0, 0), (0, w), (h, 0), (h, w))); out = []; longest = max(len(r) for r in alive.values())
    for r in alive.values():
        p = np.array(r, float); size = float(np.median([wide[int(y), int(x)] for y, x in r])) * 2 - .6
        if len(r) > 8: p[1:-1] = np.column_stack([np.convolve(p[:, k], [.25, .5, .25], 'valid') for k in (0, 1)])
        if np.linalg.norm(p[-1] - start) < np.linalg.norm(p[0] - start): p = p[::-1]
        out.append([size * scale, np.linalg.norm(p[0] - start) / far, len(r) / longest, approximate_polygon(p, .7 / scale * .9)])
    body = np.median([s[0] for s in out if len(s[3]) > 4]); rows = []
    for size, near, length, p in out:
        begin = near * .56 + (.1 if size < body * .75 else 0); end = min(1, begin + .07 + .36 * length ** .7); q = np.round(p * scale).astype(int); xy = q[:, ::-1]; steps = np.diff(xy, axis=0); flat = [int(v) for v in xy[0]]
        for dx, dy in steps:
            if dx or dy: flat += [int(dx), int(dy)]
        if len(flat) == 2: flat += [1, 0]
        rows.append([round(size, 1), round(begin, 3), round(end, 3), *flat])
    top = max(r[2] for r in rows)
    for r in rows: r[1], r[2] = round(r[1] / top, 3), round(r[2] / top, 3)
    return [round(w * scale), round(h * scale), sorted(rows, key=lambda r: r[1])]

def main(source, project):
    source, project = Path(source), Path(project); load = lambda n: Image.open(source / f'{n:02d}.jpg'); gray = lambda n: np.asarray(load(n).convert('L')).astype(np.float32); made = {}
    for name, (n, box, seed) in PIECES.items():
        light = gray(n); h, w = light.shape
        if box: light = light[int(box[1] * h):int(box[3] * h), int(box[0] * w):int(box[2] * w)]
        made[name] = strokes(light, seed)
    # Picture 7 holds four plants that do not touch: two sprigs, a bud and the large flower.
    light = gray(7); labels, n = nd.label(nd.binary_dilation(light > 62, iterations=13)); roots = [(0, .335, 'bukit-daun', (.5, 1)), (.44, .6, 'bukit-kuncup', (.55, 1)), (.72, .84, 'bukit-mekar', (.6, 1))]; foot = labels[-30:].max(0); w = light.shape[1]
    for a, b, name, seed in roots:
        ids = [i for i in np.unique(foot[int(a * w):int(b * w)]) if i]; made[name] = strokes(np.where(np.isin(labels, ids), light, 0), seed)
    (project / 'src/kaligrafi-arab-goresan.js').write_text('// Made by tools/kaligrafi-arab/goresan.py: pen strokes of every drawing, [width, height, [[line, start, end, x, y, dx, dy, ...]]].\nexport const GORESAN = {\n' + ''.join(f"  '{k}': {json.dumps(v, separators=(',', ':'))},\n" for k, v in made.items()) + '};\n')
    for k, v in made.items(): print(k, v[:2], len(v[2]), 'strokes', sum(len(r) for r in v[2]))
    out = project / 'public/assets/kaligrafi-arab'; save = lambda image, name, q=82, **more: image.save(out / f'{name}.webp', quality=q, method=6, **more)
    tall = lambda n, width=900: load(n).convert('RGB').resize((width, round(width * 16 / 9)), Image.LANCZOS)
    save(tall(9), 'marmer-2', 78); save(tall(10), 'kuas', 76); save(tall(13, 720), 'asap', 70)
    # Three drops of ink, as black and as white with clear paper around them.
    ink = np.clip((238 - gray(11)) / 205, 0, 1); labels, n = nd.label(nd.binary_dilation(ink > .12, iterations=8)); sizes = nd.sum(ink > .12, labels, range(1, n + 1))
    for k, i in enumerate(np.argsort(sizes)[::-1][:3], 1):
        ys, xs = np.nonzero(labels == i + 1); cut = np.where(labels == i + 1, ink, 0)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; side = max(cut.shape); pad = np.zeros((side, side), np.float32); oy, ox = (side - cut.shape[0]) // 2, (side - cut.shape[1]) // 2; pad[oy:oy + cut.shape[0], ox:ox + cut.shape[1]] = cut
        for name, tone in (('hitam', 15), ('putih', 228)):
            if name == 'putih' and k == 3: continue
            a = Image.fromarray((pad ** .85 * 255).astype(np.uint8)); flat = Image.new('L', a.size, tone); save(Image.merge('RGBA', (flat, flat, flat, a)).resize((460, 460), Image.LANCZOS), f'tinta-{name}-{k}', 60, alpha_quality=45)
    # White paint: its black sheet becomes clear, so the page's own night and dust show through.
    p = np.asarray(tall(12)).astype(np.float32); v = p.mean(2); alpha = np.clip((v - 24) / 130, 0, 1); paint = np.clip((v - 15 * (1 - alpha)) / np.maximum(alpha, .05), 0, 255); paint = np.where(alpha > .98, paint, np.maximum(paint, 150)); tone = paint.astype(np.uint8)
    save(Image.fromarray(np.dstack([tone, tone, np.clip(paint - 2, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)])), 'kertas-tinta', 78)
    # The wax seal, without its magenta.
    c = np.asarray(load(14).convert('RGB')).astype(np.float32); pink = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; solid = nd.binary_fill_holes(pink < 90); a = nd.gaussian_filter(nd.binary_erosion(solid, iterations=3).astype(np.float32), 1.4); over = np.clip(c[..., 2] - c[..., 1] * .8, 0, None); c[..., 2] -= over; c[..., 0] = np.minimum(c[..., 0], c[..., 1] * 1.28)
    ys, xs = np.nonzero(solid); seal = Image.fromarray(np.dstack([c, a * 255]).clip(0, 255).astype(np.uint8)).crop((xs.min(), ys.min(), xs.max(), ys.max())); save(seal.resize((360, round(360 * seal.height / seal.width)), Image.LANCZOS), 'segel-magnolia', 88)

if __name__ == '__main__': main(*sys.argv[1:3])
