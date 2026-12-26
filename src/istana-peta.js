// The kingdom of Pesta Istana: where everything stands, where one can walk, and how the ground is painted.
// All measures are map pixels. An object stands on its feet: (x, y) is the middle of its bottom edge.
import { TANAH, TEMPAT } from './istana-atlas.js';
import { buatJalan, lukisTanah as lukis, susun } from './peta-alat.js';

export const DUNIA = { w: 1600, h: 1960, lebih: 260 }; // `lebih` is painted below the edge, for when the view moves up behind a board
export const AWAL = { x: 800, y: 1872 };
export const GERBANG = { x: 800, y: 1640, puncak: 1318, masuk: [800, 1420], tunda: 1.7 }; // `tunda`: seconds the portcullis needs to rise before one walks in
export const MANCUR = { x: 800, y: 1130 };

// What a guest bumps into, per kind of object: [left, top, right, bottom] seen from its feet. The carpet on the castle steps stays free.
const KAKI = {
  kastel: [[-283, -190, -52, -78], [52, -190, 283, -78], [-236, -90, -52, -30], [52, -90, 236, -30], [-134, -40, -52, -14], [52, -40, 134, -14], [-60, -190, 60, -98]],
  masjid: [[-232, -110, 232, -16], [-104, -30, 104, -2]], paviliun: [[-128, -96, 128, -26], [-62, -30, 62, 0]], gerbang: [[-160, -22, -50, 0], [50, -22, 160, 0]], lengkung: [[-92, -12, -50, 0], [50, -12, 92, 0]],
  'tenda-lantai': [[-160, -60, 160, -10], [-80, -20, 80, 0]], mancur: [[-98, -70, 98, -4]], pohon: [[-80, -62, 80, 0]], galeri: [[-98, -20, 98, 0]], maklumat: [[-74, -16, 74, 0]], dongeng: [[-58, -34, 58, 0]], peti: [[-68, -48, 68, 0]],
  'meja-tulis': [[-75, -44, 75, 0]], gerobak: [[-60, -34, 60, 0]], rumah: [[-132, -64, 132, -6]], menara: [[-56, -40, 56, 0]], 'papan-bunga': [[-44, -14, 44, 0]], panji: [[-12, -10, 12, 0]], zirah: [[-18, -16, 18, 0]], topiari: [[-14, -12, 14, 0]],
  mawar: [[-26, -14, 26, 0]], pagar: [[-50, -12, 50, 0]], balustrade: [[-47, -10, 47, 0]], lampu: [[-8, -8, 8, 0]], ek: [[-30, -18, 30, 0]], cemara: [[-14, -12, 14, 0]], kereta: [[-150, -30, 154, 0]], meja: [[-40, -34, 40, 26]],
};
// The soft shade on the ground, for things whose feet are smaller than they are.
const TAJUK = { pohon: [118, 30], ek: [80, 18], cemara: [26, 8], mawar: [34, 8], topiari: [18, 6], lampu: [12, 5], panji: [20, 6], zirah: [22, 7], kursi: [14, 5], 'kursi-balik': [14, 5], 'papan-bunga': [40, 7], tembok: false, tenda: false, 'tenda-lantai': { kotak: [-156, -14, 324, 20, 6], gelap: .28 }, meja: { oval: [4, -4, 40, 10] }, jamuan: false, kue: false, kereta: { oval: [0, -4, 152, 11] }, mancur: { oval: [4, -30, 102, 36] }, kastel: { kotak: [-232, -44, 474, 18, 6], gelap: .26 } };

const benda = [], tempatDuduk = [];
const taruh = (nama, x, y, lain) => { benda.push({ nama, x, y, ...lain }); };
const kembar = (nama, jarak, y, lain) => { taruh(nama, 800 - jarak, y, lain); taruh(nama, 800 + jarak, y, { ...lain, balik: true }); }; // the same on both sides of the middle

// The north: castle in the middle, the mosque and the music at its sides. `lantai` is where a thing starts to stand before others.
taruh('kastel', 800, 640, { lantai: 500 }); taruh('masjid', 262, 700); taruh('paviliun', 1338, 700, { lantai: 610 });
kembar('panji', 240, 704); kembar('zirah', 92, 724); taruh('papan-bunga', 606, 884, { isi: 'selamat' }); taruh('papan-bunga', 994, 884, { isi: 'tamu' });
kembar('topiari', 92, 812); kembar('lampu', 92, 896);
// The feast: two tents, the fountain between them
for (const x of [250, 1350]) { taruh('tenda-lantai', x, 1090, { lantai: 1030 }); taruh('tenda', x, 1090); }
taruh('jamuan', 226, 1056); taruh('kue', 1326, 1056); taruh('mancur', MANCUR.x, MANCUR.y);
// Stands in the garden
taruh('galeri', 500, 1376); taruh('pohon', 228, 1506); taruh('maklumat', 972, 1376); taruh('dongeng', 1142, 1404); taruh('rumah', 1440, 1476); taruh('gerobak', 1250, 1512);
taruh('lengkung', 800, 1346); kembar('topiari', 122, 1352); taruh('meja-tulis', 556, 1512); taruh('peti', 1044, 1516);
// Wall, gate and what waits outside
for (const x of [592, 496, 400, 304, 208, 112, 16]) { taruh('tembok', x, 1624); taruh('tembok', 1600 - x, 1624); }
taruh('gerbang', 800, 1640); kembar('menara', 752, 1632); kembar('panji', 214, 1664); kembar('lampu', 76, 1668); kembar('lampu', 76, 1796);
taruh('kereta', 548, 1902);
kembar('lampu', 76, 1256); kembar('lampu', 76, 1560); taruh('lampu', 452, 742); taruh('lampu', 1148, 742); taruh('lampu', 392, 1180); taruh('lampu', 1208, 1180);

function meja(x, y) {
  taruh('kursi', x - 31, y - 22); taruh('kursi', x + 31, y - 22); taruh('meja', x, y); taruh('kursi-balik', x - 31, y + 22); taruh('kursi-balik', x + 31, y + 22);
  tempatDuduk.push({ x: x - 31, y: y - 20, arah: 'depan' }, { x: x + 31, y: y - 20, arah: 'depan' }, { x: x - 31, y: y + 19, arah: 'belakang' }, { x: x + 31, y: y + 19, arah: 'belakang' });
}
meja(496, 936); meja(1104, 936); meja(518, 1096); meja(1082, 1096); meja(326, 1236); meja(1258, 1290);

// Green around it: oaks and cypresses behind the houses and beyond the road, roses and hedges along the walls
const hutan = Array.from({ length: 30 }, (_, i) => [i % 3 === 2 ? 'cemara' : 'ek', 20 + i % 10 * 172 + (i / 10 | 0) * 64 - 40, 96 + (i / 10 | 0) * 62 + i * 37 % 26]); // three rows behind the castle
const kebun = [...hutan, ['cemara', 505, 470], ['cemara', 470, 380], ['cemara', 1100, 480], ['cemara', 1150, 540], ['ek', 1540, 470], ['ek', 30, 420], ['cemara', 1190, 420], ['cemara', 1500, 640], ['cemara', 1556, 690],
  ['cemara', 36, 860], ['cemara', 60, 980], ['cemara', 1562, 860], ['cemara', 1544, 1000], ['cemara', 40, 1290], ['cemara', 1572, 1220], ['cemara', 1548, 1180], ['cemara', 100, 1180],
  ['ek', 60, 2024], ['cemara', 200, 2010], ['ek', 270, 2090], ['cemara', 640, 2100], ['ek', 1030, 2070], ['cemara', 1170, 2000], ['ek', 1330, 2020], ['cemara', 1450, 1990], ['ek', 1570, 2030]];
kebun.forEach(([nama, x, y], i) => taruh(nama, x, y, { balik: i % 3 === 1 }));
for (const [x, y] of [[470, 668], [1130, 668], [548, 724], [1052, 724], [118, 716], [410, 716], [1200, 716], [1476, 716], [72, 1120], [430, 1120], [1172, 1120], [1530, 1120], [610, 1250], [990, 1250], [404, 1398], [610, 1398], [60, 1530], [386, 1534], [452, 1548], [1360, 1548], [1546, 1540], [560, 1648], [470, 1652], [330, 1650], [230, 1654], [1040, 1648], [1130, 1652], [1270, 1650], [1370, 1654], [980, 1812], [240, 1812], [1240, 1940], [900, 1950], [130, 1812], [1420, 1812]]) taruh('mawar', x, y, { balik: x % 4 > 1 });
for (const x of [396, 1204]) taruh('pagar', x, 1654); for (const x of [150, 1450]) taruh('pagar', x, 1654); for (const x of [1060, 1160, 1330, 1500]) taruh('pagar', x, 1802); for (const x of [60, 160]) taruh('pagar', x, 1802);
for (const x of [340, 620, 980, 1260]) taruh('topiari', x, 1690 - 24);

export const BENDA = susun(benda, TEMPAT), DUDUK = tempatDuduk;

// People with a task, who stay where they are. `mempelai: 'wanita'` is dressed by the choice of the couple, see istana.js.
export const PETUGAS = [
  { id: 'pangeran', gambar: 'pangeran', x: 777, y: 537, poi: 'mempelai' }, { id: 'putri', gambar: 'putri-hijab', x: 823, y: 537, poi: 'mempelai' },
  { id: 'terompet-1', gambar: 'terompet', x: 638, y: 716, poi: '' }, { id: 'terompet-2', gambar: 'terompet', x: 962, y: 716, arah: 'kiri', poi: '' }, { id: 'terompet-3', gambar: 'terompet', x: 880, y: 1398, arah: 'kiri', poi: 'acara' },
  { id: 'penghulu', gambar: 'penghulu', x: 262, y: 738, poi: 'akad' }, { id: 'juru-tulis', gambar: 'juru-tulis', x: 556, y: 1464, poi: 'rsvp' }, { id: 'koki', gambar: 'koki', x: 352, y: 1058, poi: 'prasmanan' }, { id: 'dayang', gambar: 'dayang', x: 1398, y: 1060, poi: 'kue' },
  { id: 'harpa', gambar: 'harpa', x: 1262, y: 660, poi: 'musik', irama: 0 }, { id: 'biola', gambar: 'biola', x: 1338, y: 644, poi: 'musik', irama: 2 }, { id: 'gambus', gambar: 'gambus', x: 1414, y: 660, poi: 'musik', irama: 1 },
  { id: 'pengawal-1', gambar: 'pengawal', x: 688, y: 1662, poi: '' }, { id: 'pengawal-2', gambar: 'pengawal', x: 912, y: 1662, arah: 'kiri', poi: '' },
];
export const ANAK = [{ id: 'bocah', gambar: 'bocah', x: 690, y: 1200 }, { id: 'gadis', gambar: 'gadis', x: 910, y: 1200 }];
export const SATWA = [{ gambar: 'kucing', x: 1318, y: 1534, r: 0 }, { gambar: 'angsa', x: 420, y: 1732, r: 110, air: true, sisi: -1 }, { gambar: 'angsa', x: 300, y: 1746, r: 90, air: true, sisi: -1 }, { gambar: 'angsa', x: 1140, y: 1734, r: 120, air: true, sisi: -1 }, { gambar: 'angsa', x: 1330, y: 1744, r: 90, air: true, sisi: -1 }];

// Places with a story. `berdiri` is where the guest stops, `label` where the sign floats, `ketuk` what can be tapped (`luas`: all of it, not only its walls).
export const TITIK = {
  mempelai: { luas: true, nama: 'Singgasana', berdiri: [800, 616], label: [800, 436], ketuk: [560, 290, 1040, 630] },
  akad: { luas: true, nama: 'Masjid istana', berdiri: [304, 756], label: [262, 640], ketuk: [32, 280, 492, 742] },
  acara: { nama: 'Maklumat', berdiri: [972, 1402], label: [972, 1186], ketuk: [882, 1194, 1062, 1380] },
  rsvp: { nama: 'Buku tamu', berdiri: [570, 1536], label: [556, 1372], ketuk: [480, 1380, 632, 1514] },
  kado: { nama: 'Peti harta', berdiri: [1036, 1540], label: [1044, 1384], ketuk: [974, 1390, 1114, 1518] },
  ucapan: { nama: 'Pohon harapan', berdiri: [262, 1530], label: [228, 1236], ketuk: [90, 1244, 366, 1508] },
  galeri: { nama: 'Dinding lukisan', berdiri: [500, 1402], label: [500, 1184], ketuk: [400, 1194, 600, 1380] },
  cerita: { nama: 'Buku dongeng', berdiri: [1142, 1430], label: [1142, 1244], ketuk: [1070, 1252, 1214, 1408] },
  lokasi: { nama: 'Kereta kencana', berdiri: [610, 1918], label: [476, 1738], ketuk: [386, 1750, 710, 1906] },
  musik: { nama: 'Paviliun musik', berdiri: [1338, 726], label: [1338, 500], ketuk: [1210, 360, 1466, 702] },
  prasmanan: { nama: 'Jamuan agung', berdiri: [250, 1116], label: [250, 820], ketuk: [92, 830, 408, 1094] }, kue: { nama: 'Kue pengantin', berdiri: [1350, 1116], label: [1350, 820], ketuk: [1192, 830, 1508, 1094] },
  mancur: { nama: 'Air mancur', berdiri: [800, 1156], label: [800, 922], ketuk: [702, 930, 898, 1134] }, roti: { nama: 'Rumah roti', berdiri: [1400, 1500], label: [1430, 1246], ketuk: [1302, 1250, 1580, 1480] }, teh: { nama: 'Teh sore', berdiri: [1240, 1536], label: [1250, 1352], ketuk: [1184, 1360, 1316, 1514] },
};

// Where guests like to stand when they are not at a table
export const SINGGAH = [[500, 772, 'kanan'], [1100, 772, 'kiri'], [762, 690, 'belakang'], [838, 690, 'belakang'], [212, 768, 'belakang'], [360, 760, 'kiri'], [170, 1118, 'belakang'], [304, 1118, 'belakang'], [1276, 1118, 'belakang'], [1446, 1118, 'belakang'], [1262, 734, 'belakang'], [1410, 734, 'belakang'], [1190, 770, 'depan'], [690, 960, 'kanan'], [912, 962, 'kiri'], [672, 1160, 'kanan'], [930, 1160, 'kiri'], [668, 1060, 'kanan'], [938, 1070, 'kiri'], [440, 1408, 'belakang'], [420, 1490, 'kanan'], [160, 1530, 'belakang'], [330, 1536, 'belakang'], [1090, 1434, 'belakang'],  [1052, 1408, 'belakang'], [1330, 1500, 'belakang'], [1480, 1506, 'belakang'], [762, 1402, 'depan'],  [1010, 1040, 'kiri'], [430, 812, 'depan'], [1176, 836, 'depan'], [648, 1296, 'kiri']].map(([x, y, arah]) => ({ x, y, arah }));

export const { terhalang, jalan } = buatJalan({ DUNIA, BENDA, KAKI, TEMBOK: [[-50, -50, DUNIA.w + 50, 470], [-50, -50, 700, 600], [900, -50, DUNIA.w + 50, 600], [-50, 1548, 654, 1794], [946, 1548, DUNIA.w + 50, 1794], [654, 1674, 732, 1794], [868, 1674, 946, 1794], [-50, 0, 14, 2000], [1586, 0, 1650, 2000], [0, 1934, DUNIA.w, 2100]] });

// ---- the ground ----
const bulat = (d, x, y, r) => { d.moveTo(x + r, y); d.arc(x, y, r, 0, Math.PI * 2); };
const LAPIS = [
  { ubin: 'pasir', goyang: 8, tepi: [66, 92, 34], rumput: true, gambar: d => { d.rect(-20, 1806, 1640, 116); d.rect(730, 1784, 140, 40); d.roundRect(1200, 1450, 380, 90, 40); d.roundRect(110, 1440, 260, 104, 50); } },
  { ubin: 'batu', goyang: 5, tepi: [74, 84, 46], rumput: true, gambar: d => { d.rect(742, 1180, 116, 480); d.roundRect(150, 706, 1300, 72, 30); d.roundRect(120, 1100, 1360, 62, 28); d.roundRect(230, 1412, 1130, 58, 26); d.rect(470, 1380, 60, 40); d.rect(400, 740, 60, 390); d.rect(1140, 740, 60, 390); } },
  { ubin: 'marmer', goyang: 0, tepi: [150, 136, 122], gambar: d => { d.roundRect(538, 606, 524, 304, 24); d.rect(712, 880, 176, 100); bulat(d, 800, 1086, 186); } },
  { ubin: 'air', goyang: 3, tepi: [24, 52, 104], tebal: 8, tebing: 'batu', gambar: d => { d.rect(-20, 1686, 1640, 92); } },
  { ubin: 'batu', goyang: 0, tepi: [92, 82, 70], gambar: d => { d.rect(736, 1660, 128, 132); } },
];
function hias(ctx, ubin) {
  // A ring of royal blue and gold in the marble around the fountain
  for (const [r, tebal, warna] of [[178, 3, '#c9973f'], [172, 6, '#3a5fb4'], [163, 2, '#c9973f']]) { ctx.fillStyle = warna; for (let a = 0; a < 2400; a++) { const t = a / 2400 * Math.PI * 2; ctx.fillRect(Math.round(800 + Math.cos(t) * r), Math.round(1086 + Math.sin(t) * r), tebal > 3 ? 4 : 2, tebal > 3 ? 4 : 2); } }
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; ctx.strokeRect(551, 619, 498, 278); ctx.strokeStyle = '#3a5fb4'; ctx.lineWidth = 4; ctx.strokeRect(556, 624, 488, 268);
  // The red runner from the throne into the square
  const k = ubin.karpet; ctx.fillStyle = 'rgba(40,16,24,.3)'; ctx.fillRect(735, 636, 137, 262); for (let y = 634; y < 890; y += k.h) ctx.drawImage(k.c, 0, 0, k.w, Math.min(k.h, 890 - y), 733, y, k.w, Math.min(k.h, 890 - y)); ctx.fillStyle = '#d9a441'; for (let x = 734; x < 866; x += 4) ctx.fillRect(x, 890, 2, 6);
  // The stone sides of the bridge, with their shade on the water
  for (const x of [726, 862]) { ctx.fillStyle = 'rgba(14,24,64,.4)'; ctx.fillRect(x + 4, 1676, 14, 112); ctx.fillStyle = '#6b5148'; ctx.fillRect(x, 1664, 12, 126); ctx.fillStyle = '#e9dec2'; ctx.fillRect(x + 1, 1665, 10, 114); ctx.fillStyle = '#cbb894'; ctx.fillRect(x + 8, 1665, 3, 114); ctx.fillRect(x + 1, 1779, 10, 10); ctx.fillStyle = '#a8926f'; for (let y = 1677; y < 1779; y += 14) ctx.fillRect(x + 1, y, 10, 1); }
}
export const lukisTanah = atlas => lukis(atlas, { DUNIA, TANAH, BENDA, KAKI, LAPIS, TAJUK, HIAS: hias, RUMPUT: ['#4c7a22', '#6c9a2c', '#8db53d', '#3c651c'] });
