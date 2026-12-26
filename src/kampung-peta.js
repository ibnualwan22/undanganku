// The village itself: where everything stands, where one can walk, and how the ground is painted.
// All measures are map pixels. An object stands on its feet: (x, y) is the middle of its bottom edge.
import { TEMPAT, TANAH } from './kampung-atlas.js';

export const DUNIA = { w: 1440, h: 1880, lebih: 260 }; // `lebih` is painted below the edge, for when the view moves up behind a board
export const AWAL = { x: 720, y: 1762 };
export const GERBANG = { x: 720, y: 1560 };

// What a guest bumps into, per kind of object: [left, top, right, bottom] seen from its feet.
const KAKI = {
  pelaminan: [[-222, -120, 222, -38]], masjid: [[-200, -96, 200, -14], [-124, -30, 124, -2]], joglo: [[-104, -44, 104, -4]], dapur: [[-74, -40, 78, -2]],
  gapura: [[-128, -16, -48, 0], [48, -16, 128, 0]], janur: [[-36, -10, -12, 0]], umbul: [[-6, -6, 6, 0]], papan: [[-68, -14, 68, 0]], 'papan-bunga': [[-60, -16, 60, 0]], galeri: [[-76, -18, 76, 0]], penunjuk: [[-26, -18, 26, 0]],
  'meja-tamu': [[-70, -44, 70, 0]], 'meja-kado': [[-66, -42, 66, 0]], prasmanan: [[-88, -40, 88, 0]], seserahan: [[-70, -36, 70, 0]], panggung: [[-126, -92, 126, -16], [-46, -20, 46, 0]],
  'gubuk-bakso': [[-80, -56, 80, -6]], 'gubuk-dawet': [[-80, -56, 80, -4]], pohon: [[-92, -66, 92, 0]], kelapa: [[-14, -12, 18, 0]], pisang: [[-30, -14, 30, 0]], bambu: [[-44, -18, 44, 0]], mangga: [[-24, -16, 24, 0]],
  semak: [[-20, -12, 20, 0]], pagar: [[-46, -8, 46, 0]], lampu: [[-8, -8, 8, 0]], becak: [[-42, -24, 40, 0]], motor: [[-32, -16, 32, 0]], sumur: [[-34, -32, 34, 0]], tenda: [[-164, -8, -150, 0], [150, -8, 164, 0]], meja: [[-40, -34, 40, 26]],
};
// How wide the soft shadow on the ground is, for things whose feet are smaller than they are.
const TAJUK = { pohon: [112, 30], kelapa: [48, 12], pisang: [44, 12], bambu: [58, 14], mangga: [66, 16], semak: [24, 7], lampu: [12, 5], umbul: [16, 5], janur: [18, 6], ayam: [11, 4], kucing: [11, 4], bebek: [0, 0], kursi: [14, 5], 'kursi-pita': [14, 5] };
const GESER = { janur: -24 }; // the foot is not under the middle of the picture

const benda = [], tempatDuduk = [];
const taruh = (nama, x, y, lain) => { benda.push({ nama, x, y, ...lain }); };

// The heart of the feast
taruh('pelaminan', 720, 560); taruh('masjid', 262, 592); taruh('joglo', 1186, 574);
taruh('papan-bunga', 528, 668, { isi: 'selamat' }); taruh('papan-bunga', 912, 668, { isi: 'tamu' }); taruh('seserahan', 1078, 668);
taruh('umbul', 648, 716, { balik: true }); taruh('umbul', 814, 716);
// Food in a row, the kitchen behind it
taruh('prasmanan', 408, 806); taruh('gubuk-bakso', 1010, 826); taruh('gubuk-dawet', 1204, 836); taruh('dapur', 1352, 762); taruh('sumur', 1392, 900);
// Stands around the yard
taruh('galeri', 132, 880); taruh('papan', 128, 1130, { isi: 'cerita' }); taruh('pohon', 232, 1392); taruh('panggung', 1254, 1352);
// The entrance
taruh('meja-tamu', 586, 1462); taruh('meja-kado', 856, 1462); taruh('papan', 906, 1318, { isi: 'acara' });
taruh('gapura', 720, 1636); taruh('janur', 488, 1612, { balik: true }); taruh('janur', 952, 1612); taruh('penunjuk', 1024, 1668);
taruh('becak', 520, 1786); taruh('motor', 992, 1794); taruh('motor', 1070, 1784); taruh('motor', 1148, 1796, { balik: true });
for (const y of [842, 1130, 1408]) { taruh('lampu', 640, y); taruh('lampu', 800, y); }

// Tables: two under each tent, the rest under the open sky
function meja(x, y) {
  taruh('kursi', x - 23, y - 24); taruh('kursi', x + 23, y - 24); taruh('meja', x, y); taruh('kursi-pita', x - 24, y + 24); taruh('kursi-pita', x + 24, y + 24);
  tempatDuduk.push({ x: x - 23, y: y - 22, arah: 'depan' }, { x: x + 23, y: y - 22, arah: 'depan' }, { x: x - 24, y: y + 21, arah: 'belakang' }, { x: x + 24, y: y + 21, arah: 'belakang' });
}
for (const x of [430, 1010]) { taruh('tenda', x, 1096); taruh('tenda-belakang', x, 1096, { lantai: 1020 }); meja(x - 72, 1066); meja(x + 72, 1066); }
meja(400, 1252); meja(552, 1252); meja(1010, 1246);

// Green around it: a wood behind the houses, palms at the sides, rice fields by the road
const kebun = [['bambu', 40, 210], ['kelapa', 130, 250], ['mangga', 250, 180], ['pisang', 420, 250], ['kelapa', 470, 330], ['bambu', 560, 190], ['mangga', 900, 190], ['kelapa', 980, 340], ['bambu', 1040, 250], ['pisang', 1120, 330], ['mangga', 1230, 240], ['kelapa', 1330, 300], ['bambu', 1410, 260], ['bambu', 700, 130], ['mangga', 820, 120], ['kelapa', 340, 170], ['pisang', 1390, 420],
  ['kelapa', 28, 480], ['pisang', 30, 640], ['kelapa', 22, 1010], ['bambu', 34, 1270], ['kelapa', 1416, 620], ['pisang', 1408, 1050], ['mangga', 1390, 1190], ['kelapa', 1428, 1400], ['pisang', 60, 1440],
  ['mangga', 60, 1868], ['kelapa', 236, 1874], ['pisang', 380, 1872], ['bambu', 640, 1892], ['mangga', 880, 1890], ['kelapa', 1240, 1872], ['bambu', 1390, 1880]];
kebun.forEach(([nama, x, y], i) => taruh(nama, x, y, { balik: i % 3 === 1 }));
for (const [x, y] of [[500, 600], [946, 604], [1066, 596], [1306, 594], [52, 760], [226, 742], [600, 1330], [806, 1200], [452, 1470], [1010, 1470], [1100, 1500], [340, 1500], [1330, 1010], [780, 1650], [656, 1650], [300, 1700], [1290, 1720], [60, 1700], [560, 1946], [470, 2032], [890, 1974], [1010, 2060], [1240, 1952], [240, 1990]]) taruh('semak', x, y, { balik: x % 4 > 1 });
for (const x of [48, 142, 236, 330]) taruh('pagar', x, 1512); for (const x of [1106, 1200, 1294, 1388]) taruh('pagar', x, 1512);

for (const b of benda) { const [, , w, h] = TEMPAT[b.nama]; b.w = w; b.h = h; b.urut = b.lantai ?? b.y; }
benda.sort((a, b) => a.urut - b.urut);
export const BENDA = benda, DUDUK = tempatDuduk;

// People with a task, who stay where they are
export const PETUGAS = [
  { id: 'pria', gambar: 'mempelai-pria', x: 693, y: 458, urut: 561, poi: 'mempelai' }, { id: 'wanita', gambar: 'mempelai-wanita', x: 747, y: 458, urut: 561.1, poi: 'mempelai' },
  { id: 'kiai', gambar: 'kiai', x: 262, y: 632, poi: 'akad' }, { id: 'terima-bapak', gambar: 'terima-bapak', x: 552, y: 1414, poi: 'rsvp' }, { id: 'terima-ibu', gambar: 'terima-ibu', x: 612, y: 1414, poi: 'rsvp' },
  { id: 'rewang', gambar: 'rewang', x: 1330, y: 794, poi: 'dapur' }, { id: 'bakso', gambar: 'bakso', x: 988, y: 800, poi: 'bakso' }, { id: 'dawet', gambar: 'dawet', x: 1204, y: 808, poi: 'dawet' },
  { id: 'vokal', gambar: 'vokal', x: 1254, y: 1336, urut: 1353, poi: 'musik', irama: 2 }, { id: 'rebana-1', gambar: 'rebana-1', x: 1190, y: 1312, urut: 1352.5, poi: 'musik', irama: 0 }, { id: 'rebana-2', gambar: 'rebana-2', x: 1318, y: 1312, urut: 1352.6, poi: 'musik', irama: 1 }, { id: 'rebana-3', gambar: 'rebana-3', x: 1254, y: 1290, urut: 1352.4, poi: 'musik', irama: 3 },
];
export const ANAK = [{ id: 'bocah', gambar: 'bocah', x: 760, y: 1000 }, { id: 'gadis', gambar: 'gadis', x: 700, y: 1040 }];
export const SATWA = [{ gambar: 'ayam', x: 1300, y: 960, r: 60 }, { gambar: 'ayam', x: 1350, y: 1000, r: 40 }, { gambar: 'kucing', x: 1096, y: 872, r: 0 }, { gambar: 'bebek', x: 200, y: 1592, r: 70, air: true }, { gambar: 'bebek', x: 262, y: 1616, r: 60, air: true }, { gambar: 'bebek', x: 1240, y: 1600, r: 80, air: true }];

// Places with a story. `berdiri` is where the guest stops, `label` where the sign floats, `ketuk` what can be tapped.
export const TITIK = {
  mempelai: { nama: 'Pelaminan', berdiri: [720, 584], label: [720, 352], ketuk: [500, 300, 940, 570] },
  akad: { nama: 'Masjid', berdiri: [300, 648], label: [262, 526], ketuk: [60, 210, 470, 636] },
  acara: { nama: 'Papan acara', berdiri: [906, 1344], label: [906, 1132], ketuk: [818, 1140, 994, 1322] },
  rsvp: { nama: 'Buku tamu', berdiri: [598, 1486], label: [582, 1318], ketuk: [512, 1330, 660, 1466] },
  kado: { nama: 'Meja kado', berdiri: [856, 1486], label: [856, 1342], ketuk: [786, 1350, 926, 1466] },
  ucapan: { nama: 'Pohon ucapan', berdiri: [262, 1416], label: [232, 1130], ketuk: [104, 1144, 362, 1394] },
  galeri: { nama: 'Galeri foto', berdiri: [150, 904], label: [132, 690], ketuk: [40, 700, 228, 884] },
  cerita: { nama: 'Papan cerita', berdiri: [150, 1154], label: [128, 942], ketuk: [40, 952, 216, 1132] },
  lokasi: { nama: 'Peta lokasi', berdiri: [584, 1782], label: [520, 1690], ketuk: [472, 1700, 570, 1790] },
  musik: { nama: 'Panggung rebana', berdiri: [1254, 1374], label: [1254, 1136], ketuk: [1126, 1146, 1382, 1356] },
  bakso: { nama: 'Bakso', berdiri: [1010, 850], label: [1010, 664], ketuk: [922, 674, 1098, 830] }, dawet: { nama: 'Es dawet', berdiri: [1204, 860], label: [1204, 682], ketuk: [1116, 692, 1292, 840] },
  prasmanan: { nama: 'Prasmanan', berdiri: [408, 830], label: [408, 716], ketuk: [320, 726, 496, 810] }, dapur: { nama: 'Dapur', berdiri: [1330, 820], label: [1352, 600], ketuk: [1270, 612, 1432, 800] },
  seserahan: { nama: 'Seserahan', berdiri: [1078, 692], label: [1078, 586], ketuk: [1006, 596, 1150, 672] },
};

// Where guests like to stand when they are not at a table
export const SINGGAH = [[660, 600, 'belakang'], [780, 600, 'belakang'], [348, 836, 'belakang'], [412, 838, 'belakang'], [466, 836, 'belakang'], [960, 858, 'belakang'], [1054, 858, 'belakang'], [1160, 868, 'belakang'], [1250, 868, 'belakang'], [92, 912, 'belakang'], [186, 912, 'belakang'], [100, 1160, 'belakang'], [180, 1160, 'belakang'], [310, 1430, 'belakang'], [180, 1430, 'belakang'], [1180, 1392, 'belakang'], [1320, 1390, 'belakang'], [1254, 1410, 'belakang'], [690, 930, 'kanan'], [748, 930, 'kiri'], [600, 960, 'kanan'], [844, 962, 'kiri'], [680, 1290, 'kanan'], [748, 1290, 'kiri'], [330, 940, 'depan'], [540, 900, 'depan'], [1130, 1180, 'depan'], [860, 900, 'depan'], [560, 1500, 'belakang'], [250, 700, 'belakang'], [330, 690, 'kiri'], [1090, 720, 'belakang']].map(([x, y, arah]) => ({ x, y, arah }));

// ---- walking ----
export const SEL = 8;
const KOLOM = Math.ceil(DUNIA.w / SEL), BARIS = Math.ceil(DUNIA.h / SEL);
const tembok = [...benda.flatMap(b => (KAKI[b.nama] || []).map(([a, t, c, d]) => b.balik ? [b.x - c, b.y + t, b.x - a, b.y + d] : [b.x + a, b.y + t, b.x + c, b.y + d])),
  [-50, -50, DUNIA.w + 50, 470], [0, 1500, 392, 1674], [1052, 1500, 1500, 1690], [-50, 0, 14, 1900], [1426, 0, 1500, 1900], [0, 1826, DUNIA.w, 1900], [1024, 480, 1440, 560]];
export const terhalang = (x, y, rx = 9, ry = 4) => tembok.some(([a, t, c, d]) => x + rx > a && x - rx < c && y + 1 > t && y - ry < d);
const sel = new Uint8Array(KOLOM * BARIS);
for (let j = 0; j < BARIS; j++) for (let i = 0; i < KOLOM; i++) sel[j * KOLOM + i] = terhalang(i * SEL + 4, j * SEL + 4, 11, 6) ? 1 : 0;

function selBebas(x, y) {
  let i = Math.min(KOLOM - 1, Math.max(0, x / SEL | 0)), j = Math.min(BARIS - 1, Math.max(0, y / SEL | 0));
  if (!sel[j * KOLOM + i]) return j * KOLOM + i;
  for (let r = 1; r < 26; r++) { let best = -1, near = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= KOLOM || v >= BARIS || sel[v * KOLOM + u]) continue; const d = a * a + b * b; if (d < near) { near = d; best = v * KOLOM + u; } } if (best >= 0) return best; }
  return -1;
}

const biaya = new Float32Array(KOLOM * BARIS), dari = new Int32Array(KOLOM * BARIS), tanda = new Int32Array(KOLOM * BARIS); let putaran = 0;
/** The shortest way between two points, as a list of corners. Empty when there is none. */
export function jalan(x0, y0, x1, y1) {
  const a = selBebas(x0, y0), b = selBebas(x1, y1); if (a < 0 || b < 0) return []; putaran++;
  const tu = b % KOLOM, tv = b / KOLOM | 0, kira = c => { const dx = Math.abs(c % KOLOM - tu), dy = Math.abs((c / KOLOM | 0) - tv); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
  const heap = [[kira(a), a]], push = e => { let i = heap.push(e) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top[1]; };
  biaya[a] = 0; dari[a] = -1; tanda[a] = putaran; let ada = false;
  while (heap.length) {
    const c = pop(); if (c === b) { ada = true; break; } const u = c % KOLOM, v = c / KOLOM | 0;
    for (let k = 0; k < 8; k++) {
      const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], p = u + dx, q = v + dy, n = q * KOLOM + p; if (p < 0 || q < 0 || p >= KOLOM || q >= BARIS || sel[n]) continue;
      if (k > 3 && (sel[v * KOLOM + p] || sel[q * KOLOM + u])) continue;
      const g = biaya[c] + (k > 3 ? 1.414 : 1); if (tanda[n] === putaran && biaya[n] <= g) continue; tanda[n] = putaran; biaya[n] = g; dari[n] = c; push([g + kira(n), n]);
    }
  }
  if (!ada) return [];
  const raw = []; for (let c = b; c >= 0; c = dari[c]) raw.push([c % KOLOM * SEL + 4, (c / KOLOM | 0) * SEL + 4]); raw.reverse();
  // Pull the string tight, so nobody walks in stairs
  const lurus = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5); for (let i = 1; i < n; i++) if (terhalang(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, 10, 5)) return false; return true; };
  const out = []; let i = 0; while (i < raw.length - 1) { let j = Math.min(raw.length - 1, i + 40); while (j > i + 1 && !lurus(raw[i], raw[j])) j--; out.push(raw[j]); i = j; }
  if (!sel[(y1 / SEL | 0) * KOLOM + (x1 / SEL | 0)] && out.length) out[out.length - 1] = [x1, y1];
  return out;
}

// ---- the ground ----
function acak(seed) { return () => { seed = Math.imul(seed ^ seed >>> 15, 1 | seed); seed ^= seed + Math.imul(seed ^ seed >>> 7, 61 | seed); return ((seed ^ seed >>> 14) >>> 0) / 4294967296; }; }
function riak(w, h, cell, seed) { // smooth noise between -1 and 1
  const r = acak(seed), gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = Float32Array.from({ length: gw * gh }, () => r() * 2 - 1), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const v = y / cell, j = v | 0, b = v - j, fy = b * b * (3 - 2 * b); for (let x = 0; x < w; x++) { const u = x / cell, i = u | 0, a = u - i, fx = a * a * (3 - 2 * a), k = j * gw + i; out[y * w + x] = (g[k] * (1 - fx) + g[k + 1] * fx) * (1 - fy) + (g[k + gw] * (1 - fx) + g[k + gw + 1] * fx) * fy; } }
  return out;
}

const LAPIS = [
  { ubin: 'tanah', goyang: 9, tepi: [62, 84, 34], gambar: d => { d.roundRect(214, 700, 1034, 700, 110); d.rect(232, 590, 116, 160); d.rect(70, 846, 190, 86); d.rect(70, 1100, 190, 86); d.rect(1110, 560, 120, 200); d.rect(1180, 770, 220, 130); d.rect(0, 1690, 1440, 122); d.roundRect(100, 1330, 330, 120, 50); d.rect(460, 1390, 520, 130); } },
  { ubin: 'bata', goyang: 1.5, tepi: [96, 52, 40], gambar: d => { d.roundRect(444, 500, 552, 236, 26); } },
  { ubin: 'batu', goyang: 5, tepi: [70, 74, 46], gambar: d => { d.rect(664, 730, 112, 1000); } },
  { ubin: 'sawah', goyang: 4, tepi: [92, 66, 38], tebal: 7, gambar: d => { d.rect(-20, 1524, 200, 146); d.rect(198, 1524, 186, 146); d.rect(1062, 1524, 184, 158); d.rect(1264, 1524, 200, 158); } },
];

/** Paints the whole ground once; the game only ever copies from it. */
export function lukisTanah(atlas) {
  const w = DUNIA.w, h = DUNIA.h + DUNIA.lebih, kanvas = document.createElement('canvas'); kanvas.width = w; kanvas.height = h; const ctx = kanvas.getContext('2d');
  const potong = nama => { const [x, y, a, b] = TANAH[nama], c = document.createElement('canvas'); c.width = a; c.height = b; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(atlas, -x, -y); return { w: a, h: b, c, px: new Uint32Array(k.getImageData(0, 0, a, b).data.buffer) }; };
  const ubin = Object.fromEntries(Object.keys(TANAH).map(n => [n, potong(n)])), gambar = ctx.createImageData(w, h), px = new Uint32Array(gambar.data.buffer);
  const n1 = riak(w, h, 13, 5), n2 = riak(w, h, 5, 9), n3 = riak(w, h, 13, 77), n4 = riak(w, h, 46, 21), warna = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
  // Grass: two shifts of the same meadow, joined along a wandering line, so the flowers never line up
  const g = ubin.rumput; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = n4[y * w + x] > .08 ? 1 : 0; px[y * w + x] = g.px[(y + s * 131) % g.h * g.w + (x + s * 83) % g.w]; }
  const bentuk = document.createElement('canvas'); bentuk.width = w; bentuk.height = h; const d = bentuk.getContext('2d', { willReadFrequently: true });
  for (const l of LAPIS) {
    d.clearRect(0, 0, w, h); d.beginPath(); l.gambar(d); d.fill(); const src = new Uint32Array(d.getImageData(0, 0, w, h).data.buffer), ada = new Uint8Array(w * h), t = ubin[l.ubin], tepi = warna(l.tepi), tebal = l.tebal || 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, u = Math.min(w - 1, Math.max(0, Math.round(x + n1[i] * l.goyang + n2[i] * l.goyang * .35))), v = Math.min(h - 1, Math.max(0, Math.round(y + n3[i] * l.goyang + n2[i] * l.goyang * .35))); ada[i] = src[v * w + u] >>> 24 > 127 ? 1 : 0; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (ada[i]) { px[i] = t.px[y % t.h * t.w + x % t.w]; continue; }
      if ((x >= tebal && ada[i - tebal]) || (x < w - tebal && ada[i + tebal]) || (y >= tebal && ada[i - tebal * w]) || (y < h - tebal && ada[i + tebal * w])) px[i] = tebal > 2 ? ubin.tanah.px[(y + 40) % ubin.tanah.h * ubin.tanah.w + x % ubin.tanah.w] : tepi;
    }
    if (tebal > 2) for (let i = w; i < w * h - w; i++) if (ada[i] && !ada[i - w]) { px[i] = tepi; px[i - w] = tepi; } // the bank throws a line of shade on the water
  }
  ctx.putImageData(gambar, 0, 0);
  // Red runner from the wedding seat into the yard
  const k = ubin.karpet; ctx.fillStyle = 'rgba(40,16,24,.35)'; ctx.fillRect(657, 556, 133, 214); for (let y = 556; y < 764; y += k.h) ctx.drawImage(k.c, 0, 0, k.w, Math.min(k.h, 764 - y), 655, y, k.w, Math.min(k.h, 764 - y)); ctx.fillStyle = '#d9a441'; for (let x = 656; x < 785; x += 4) ctx.fillRect(x, 764, 2, 5);
  // Tufts of grass over the edges of the yard
  const r = acak(31), hijau = ['#4f6d25', '#6c8c30', '#86a53d', '#3f5a20'];
  for (let n = 0; n < 2600; n++) { const x = 4 + r() * (w - 8) | 0, y = 6 + r() * (h - 8) | 0, i = y * w + x, a = px[i], b = px[i - 5 * w]; if (a === b) continue; const tepi = warna(LAPIS[0].tepi); if (a !== tepi && b !== tepi) continue; for (let q = -3; q <= 3; q++) { const t = 2 + r() * 4 | 0; ctx.fillStyle = hijau[r() * 4 | 0]; ctx.fillRect(x + q, y - t, 1, t); } }
  // Shade on the ground, falling to the lower right like the light in the pictures
  for (const b of benda) {
    if (b.nama === 'tenda-belakang') continue; const alas = TAJUK[b.nama];
    if (alas) { ctx.fillStyle = 'rgba(38,26,40,.26)'; oval(ctx, b.x + (GESER[b.nama] || 0) * (b.balik ? -1 : 1) + alas[0] * .14, b.y - alas[1] * .3, alas[0], alas[1]); continue; }
    if (b.nama === 'tenda') { ctx.fillStyle = 'rgba(38,26,40,.17)'; teduh(ctx, b.x - 148, b.y - 74, 316, 76, 12); continue; }
    if (b.nama === 'meja') { ctx.fillStyle = 'rgba(38,26,40,.26)'; oval(ctx, b.x + 4, b.y - 4, 40, 10); continue; }
    for (const [a, t, c, e] of KAKI[b.nama] || []) { ctx.fillStyle = 'rgba(38,26,40,.3)'; teduh(ctx, b.x + (b.balik ? -c : a) + 1, b.y + t + 6, c - a + 10, e - t + 1, 9); }
  }
  return kanvas;
}

const teduh = (ctx, x, y, w, h, r) => { x = Math.round(x); y = Math.round(y); r = Math.min(r, h / 2); for (let j = 0; j < h; j++) { const d = Math.max(0, r - Math.min(j + .5, h - j - .5)), s = Math.round((r - Math.sqrt(Math.max(0, r * r - d * d))) * 1.6); ctx.fillRect(x + s, y + j, w - 2 * s, 1); } }; // a shadow with worn corners

export function oval(ctx, x, y, rx, ry) { // an ellipse in whole pixels
  x = Math.round(x); y = Math.round(y); for (let j = -ry; j < ry; j++) { const s = Math.round(rx * Math.sqrt(1 - ((j + .5) / ry) ** 2)); if (s > 0) ctx.fillRect(x - s, y + j, s * 2, 1); }
}
