"""Cuts the nine painted sheets of Taman Melati into one flower atlas.

    python3 -m venv /tmp/taman && /tmp/taman/bin/pip install numpy pillow scipy scikit-image
    /tmp/taman/bin/python tools/taman/cut.py <folder with 1.jpg … 9.jpg> <project folder>

Writes public/assets/taman/{bunga,tumbuh,gebyok,taman}.webp and src/taman-atlas.js.
The sheets are listed, with their prompts, in docs/assets.md.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from cutout import WIDTH, cut, key, lay, save, shrink

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
sheets = {n: key(SRC / f'{n}.jpg') for n in (1, 2, 3, 4, 5, 6, 8, 9)}
PARTS = {
    'kamboja': (1, (134, 408, 536, 522), 320, (.5, .52), (.5, .52)), 'anggrek': (1, (1360, 420, 568, 497), 330, (.5, .6), (.5, .6)),
    'cempaka': (1, (747, 1150, 571, 490), 300, 'bottom', (.485, .86)), 'mawar': (1, (1380, 1153, 543, 495), 330, (.49, .36), (.5, .5)),
    'melati': (2, (174, 318, 487, 475), 230, (.5, .5), (.5, .5)), 'melati-miring': (2, (778, 332, 490, 429), 230, (.55, .45), (.5, .5)),
    'melati-samping': (2, (1395, 336, 476, 445), 230, 'bottom', (.2, .98)), 'kuncup': (2, (339, 922, 163, 376), 112, 'bottom', (.6, .98)),
    'kuncup-mekar': (2, (883, 899, 295, 405), 190, 'bottom', (.15, .98)), 'kuncup-miring': (2, (1501, 924, 238, 365), 160, 'bottom', (.1, .98)),
    'kelopak-a': (2, (243, 1467, 233, 234), 110, None, (.5, .5)), 'kelopak-b': (2, (664, 1465, 229, 245), 110, None, (.5, .5)), 'kelopak-c': (2, (1507, 1426, 307, 314), 130, None, (.5, .5)),
    'ranting': (3, (71, 395, 384, 1251), 236, 'bottom', None), 'zaitun': (3, (346, 462, 384, 1185), 236, 'bottom', None), 'sulur': (3, (657, 398, 384, 1254), 250, 'bottom', None),
    'pakis': (3, (1026, 555, 364, 1097), 236, 'bottom', None), 'monstera': (3, (1241, 400, 441, 1253), 270, 'bottom', None), 'daun': (3, (1606, 596, 364, 1061), 230, 'bottom', None),
    'ronce-pendek': (4, (304, 156, 198, 1324), 98, 'top', (.5, .01)), 'ronce': (4, (750, 156, 197, 1694), 98, 'top', (.5, .01)), 'ronce-panjang': (4, (1193, 156, 199, 2005), 98, 'top', (.5, .01)),
    'pisang': (8, (672, 520, 704, 1048), 500, 'bottom', (.46, .93)), 'pohon-kamboja': (8, (1369, 722, 633, 829), 440, 'bottom', (.5, .99)), 'semak': (8, (55, 1016, 655, 529), 540, 'bottom', (.5, .97)),
    'kupu-krem': (9, (654, 189, 740, 507), 240, None, (.5, .5)), 'kupu-cokelat': (9, (644, 773, 760, 504), 240, None, (.5, .5)), 'kupu-merah': (9, (657, 1356, 734, 528), 240, None, (.5, .5)),
}
atlas, grow, rects, HEIGHT = lay(cut(sheets, PARTS))

# The gate: the frame with its door leaves taken out, and the two leaves on their own.
closed, _ = sheets[5]; frame, hole = sheets[6]
x, y, w, h = 78, 470, 1294, 1637
scale = 900 / w
gate_f, gate_a = shrink(frame[y:y + h, x:x + w], hole[y:y + h, x:x + w], 900)
middle = nd.binary_opening((hole < .05) & (sheets[5][1] > .95), iterations=6)
ys, xs = np.nonzero(middle); l, r, t, b = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
doors = closed[t - 10:b + 4, l - 4:r + 4].copy(); shown = middle[t - 10:b + 4, l - 4:r + 4]
low = int(shown.shape[0] * .62)
for i in range(doors.shape[1]):  # wood carried up behind the carved arch
    ok = np.nonzero(nd.binary_erosion(shown[:, i], iterations=9))[0]
    if len(ok): first = ok[0]; doors[:first, i] = doors[first + (np.arange(first)[::-1] % 60), i]
doors = np.clip(doors, 0, 255); half = doors.shape[1] // 2
leaf = lambda part: shrink(part, np.ones(part.shape[:2], np.float32), part.shape[1] * scale)
left, right = leaf(doors[:, :half]), leaf(doors[:, half:])
GW, GH = 1280, gate_a.shape[0]
gate = np.zeros((GH, GW, 4), np.float32); gate[:, :900, :3] = gate_f; gate[:, :900, 3] = gate_a * 255
rects['gebyok'] = [0, 0, 900, GH, .5, round((b - y) / h, 3)]
gx = 910
for name, (f, a), side in (('pintu-kiri', left, 0), ('pintu-kanan', right, 1)):
    h2, w2 = a.shape; gate[4:4 + h2, gx:gx + w2, :3] = f; gate[4:4 + h2, gx:gx + w2, 3] = 255; rects[name] = [gx, 4, w2, h2, side, 1]; gx += w2 + 8
assert gx <= GW
crown = [round(100 * scale) - 14, 0, round((w - 200) * scale), round(352 * scale)]
rects['mahkota'] = [*crown, .5, 1]
door = {'x': round(float((l - 4 - x) / w), 4), 'y': round(float((t - 10 - y) / h), 4), 'w': round(doors.shape[1] / w, 4), 'h': round(doors.shape[0] / h, 4)}

folder = OUT / 'public/assets/taman'; folder.mkdir(parents=True, exist_ok=True)
save(atlas, folder / 'bunga.webp', quality=74, alpha_quality=85); save(gate, folder / 'gebyok.webp', quality=74, alpha_quality=85)
small = Image.fromarray(grow.round().astype(np.uint8)).resize((WIDTH // 2, HEIGHT // 2), Image.BOX); small.save(folder / 'tumbuh.webp', quality=88, method=6)
garden = Image.open(SRC / '7.jpg').convert('RGB'); garden.crop((14, 14, garden.width - 14, garden.height - 20)).resize((1200, 2142), Image.LANCZOS).save(folder / 'taman.webp', quality=72, method=6)
gate_names = ('gebyok', 'pintu-kiri', 'pintu-kanan', 'mahkota')
body = ',\n'.join(f"  '{n}': {json.dumps(r)}" for n, r in rects.items() if n not in gate_names)
wood = ',\n'.join(f"  '{n}': {json.dumps(rects[n])}" for n in gate_names)
(OUT / 'src/taman-atlas.js').write_text(f"// Written by tools/taman/cut.py. Each part: x, y, width, height, pivot x, pivot y.\nexport const FLOWERS = {{ size: [{WIDTH}, {HEIGHT}], parts: {{\n{body},\n}} }};\nexport const GATE = {{ size: [{GW}, {GH}], door: {json.dumps(door)}, parts: {{\n{wood},\n}} }};\n")
print('atlas', WIDTH, HEIGHT, 'gate', GW, GH, door, {p.name: p.stat().st_size // 1024 for p in folder.iterdir()})
