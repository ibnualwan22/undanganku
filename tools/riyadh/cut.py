"""Cuts the nine painted sheets of Taman Riyadh into one flower atlas, gate and courtyard.

    python3 -m venv /tmp/riyadh && /tmp/riyadh/bin/pip install numpy pillow scipy scikit-image
    /tmp/riyadh/bin/python tools/riyadh/cut.py <folder with 1.jpg … 9.jpg> <project folder>

Writes public/assets/riyadh/{bunga,tumbuh,gerbang,taman}.webp and src/riyadh-atlas.js.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from cutout import WIDTH, cut, key, lay, save, shrink

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
sheets = {n: key(SRC / f'{n}.jpg', leafy=n in (3, 8)) for n in (1, 2, 3, 4, 5, 6, 8, 9)}
PARTS = {
    'mawar-krem': (1, (51, 184, 282, 281), 320, (.5, .5), (.5, .5)),
    'mawar-krem-b': (1, (367, 183, 293, 278), 320, (.5, .5), (.5, .5)),
    'mawar-merah': (1, (691, 187, 283, 275), 320, (.5, .5), (.5, .5)),
    'mawar-merah-b': (1, (52, 576, 286, 268), 310, (.5, .5), (.5, .5)),
    'delima': (1, (367, 569, 293, 282), 310, (.5, .5), (.5, .5)),
    'bunga-jeruk': (1, (690, 568, 281, 278), 290, (.5, .5), (.5, .5)),
    'melati': (2, (102, 160, 225, 224), 220, (.5, .5), (.5, .5)),
    'melati-miring': (2, (393, 166, 239, 213), 220, (.5, .5), (.5, .5)),
    'melati-samping': (2, (699, 171, 218, 209), 220, 'bottom', (.25, .95)),
    'kuncup': (2, (147, 452, 136, 200), 120, 'bottom', (.5, .98)),
    'kuncup-merah': (2, (422, 446, 176, 207), 160, 'bottom', (.5, .98)),
    'kuncup-krem': (2, (716, 443, 175, 210), 160, 'bottom', (.5, .98)),
    'kelopak-a': (2, (108, 716, 153, 148), 110, None, (.5, .5)),
    'kelopak-b': (2, (326, 718, 157, 146), 110, None, (.5, .5)),
    'kelopak-c': (2, (544, 714, 156, 152), 115, None, (.5, .5)),
    'kelopak-d': (2, (752, 716, 166, 150), 115, None, (.5, .5)),
    'zaitun': (3, (26, 272, 159, 509), 210, 'bottom', None),
    'ranting': (3, (185, 290, 188, 492), 220, 'bottom', None),
    'sulur': (3, (373, 277, 105, 505), 170, 'bottom', None),
    'kurma': (3, (478, 275, 172, 509), 230, 'bottom', None),
    'tin': (3, (648, 309, 222, 471), 250, 'bottom', None),
    'emas': (3, (866, 279, 130, 502), 190, 'bottom', None),
    'lentera-pendek': (4, (103, 55, 133, 557), 140, 'top', (.496, .01)),
    'lentera': (4, (284, 54, 196, 742), 180, 'top', (.51, .01)),
    'lentera-panjang': (4, (525, 54, 146, 921), 150, 'top', (.5, .01)),
    'semak': (8, (34, 550, 363, 295), 480, 'bottom', (.5, .97)),
    'palem': (8, (278, 186, 485, 653), 520, 'bottom', (.49, .98)),
    'pohon-jeruk': (8, (690, 412, 297, 436), 390, 'bottom', (.5, .99)),
    'kupu-krem': (9, (52, 407, 288, 212), 240, None, (.5, .5)),
    'kupu-cokelat': (9, (366, 407, 292, 212), 240, None, (.5, .5)),
    'kupu-merah': (9, (685, 407, 287, 211), 240, None, (.5, .5)),
}
atlas, grow, rects, HEIGHT = lay(cut(sheets, PARTS))

# The Arabian archway gate: carved cedar frame with its two swinging doors separated.
closed, _ = sheets[5]; frame, hole = sheets[6]
x, y, w, h = 53, 196, 470, 634
scale = 900 / w
gate_f, gate_a = shrink(frame[y:y + h, x:x + w], hole[y:y + h, x:x + w], 900)
middle = nd.binary_opening((hole < .05) & (sheets[5][1] > .95), iterations=4)
ys, xs = np.nonzero(middle); l, r, t, b = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
doors = closed[t - 6:b + 4, l - 4:r + 4].copy(); shown = middle[t - 6:b + 4, l - 4:r + 4]
for i in range(doors.shape[1]):  # carry wood grain up behind the scalloped horseshoe arch
    ok = np.nonzero(nd.binary_erosion(shown[:, i], iterations=5))[0]
    if len(ok): first = ok[0]; doors[:first, i] = doors[first + (np.arange(first)[::-1] % 48), i]
doors = np.clip(doors, 0, 255); half = doors.shape[1] // 2
leaf = lambda part: shrink(part, np.ones(part.shape[:2], np.float32), part.shape[1] * scale)
left, right = leaf(doors[:, :half]), leaf(doors[:, half:])
GW = max(1420, 916 + left[1].shape[1] + right[1].shape[1] + 16)
GH = gate_a.shape[0]
gate = np.zeros((GH, GW, 4), np.float32); gate[:, :900, :3] = gate_f; gate[:, :900, 3] = gate_a * 255
rects['gerbang'] = [0, 0, 900, GH, .5, round((b - y) / h, 3)]
gx = 910
for name, (f, a), side in (('pintu-kiri', left, 0), ('pintu-kanan', right, 1)):
    h2, w2 = a.shape; gate[4:4 + h2, gx:gx + w2, :3] = f; gate[4:4 + h2, gx:gx + w2, 3] = 255; rects[name] = [gx, 4, w2, h2, side, 1]; gx += w2 + 8
assert gx <= GW
crown = [round(42 * scale), 0, round((w - 84) * scale), round(148 * scale)]
rects['mahkota'] = [*crown, .5, 1]
door = {'x': round(float((l - 4 - x) / w), 4), 'y': round(float((t - 6 - y) / h), 4), 'w': round(doors.shape[1] / w, 4), 'h': round(doors.shape[0] / h, 4)}

folder = OUT / 'public/assets/riyadh'; folder.mkdir(parents=True, exist_ok=True)
save(atlas, folder / 'bunga.webp', quality=74, alpha_quality=85); save(gate, folder / 'gerbang.webp', quality=76, alpha_quality=85)
Image.fromarray(grow.round().astype(np.uint8)).resize((WIDTH // 2, HEIGHT // 2), Image.BOX).save(folder / 'tumbuh.webp', quality=88, method=6)
garden = Image.open(SRC / '7.jpg').convert('RGB'); garden.crop((6, 6, garden.width - 6, garden.height - 6)).resize((1200, 2142), Image.LANCZOS).save(folder / 'taman.webp', quality=74, method=6)
gate_names = ('gerbang', 'pintu-kiri', 'pintu-kanan', 'mahkota')
body = ',\n'.join(f"  '{n}': {json.dumps(r)}" for n, r in rects.items() if n not in gate_names)
wood = ',\n'.join(f"  '{n}': {json.dumps(rects[n])}" for n in gate_names)
(OUT / 'src/riyadh-atlas.js').write_text(f"// Written by tools/riyadh/cut.py. Each part: x, y, width, height, pivot x, pivot y.\nexport const FLOWERS = {{ size: [{WIDTH}, {HEIGHT}], parts: {{\n{body},\n}} }};\nexport const GATE = {{ size: [{GW}, {GH}], door: {json.dumps(door)}, parts: {{\n{wood},\n}} }};\n")
print('atlas', WIDTH, HEIGHT, 'gate', GW, GH, 'ratio', round(h / w, 4), door, {p.name: p.stat().st_size // 1024 for p in folder.iterdir()})
