// Kampung Hajatan: the invitation as a small Javanese village one can walk through. This file gathers that world for the map engine.
import { BINGKAI, PAPAN_BUNGA, TEMPAT, TOKOH, WAJAH } from './kampung-atlas.js';
import { tamuContoh } from './kampung-contoh.js';
import { kata, sapaan } from './kampung-isi.js';
import * as peta from './kampung-peta.js';
import { JENIS, URUT } from './kampung-tokoh.js';

// Strings of bulbs across the path, higher than any head: [left, height, right, feet of the posts]
const tali = [842, 1130, 1408].map(y => [640, y - 118, 800, y]);
function untaian({ ctx, sx, sy, Z, waktu }, [a, y, b]) {
  for (let x = a; x <= b; x += 2) { const t = (x - a) / (b - a), v = y + Math.round(4 * 9 * t * (1 - t)); ctx.fillStyle = '#4a2f2c'; ctx.fillRect(sx(x), sy(v), 2 * Z, Z); if ((x - a) % 16 === 8) { ctx.fillStyle = '#7a4c2e'; ctx.fillRect(sx(x), sy(v + 1), 2 * Z, Z); ctx.fillStyle = Math.floor(waktu * 1.7 + x) % 9 ? '#ffe08a' : '#fff3c4'; ctx.fillRect(sx(x) - Z, sy(v + 2), 4 * Z, 3 * Z); ctx.fillRect(sx(x), sy(v + 5), 2 * Z, Z); } }
}
// Everything that gives light after dark: [x, y, radius]
const lampu = [...peta.BENDA.filter(b => b.nama === 'lampu').map(b => [b.x, b.y - 98, 74]), ...peta.BENDA.filter(b => b.nama === 'tenda').flatMap(b => [[b.x - 90, b.y - 160, 84], [b.x, b.y - 160, 96], [b.x + 90, b.y - 160, 84]]), [640, 360, 90], [720, 330, 130], [800, 360, 90], [720, 470, 110], [720, 610, 120], [528, 612, 76], [912, 612, 76], [262, 470, 110], [180, 500, 70], [344, 500, 70], [132, 790, 84], [1254, 1250, 120], [1010, 740, 78], [1204, 760, 78], [128, 1040, 60], [906, 1230, 60], [586, 1380, 70], [856, 1390, 70], [720, 1520, 90], [232, 1280, 80], [1186, 510, 60], [1352, 700, 50], ...tali.flatMap(([a, y, b]) => [[a + 50, y + 16, 40], [b - 50, y + 16, 40]])];

// A soft saron melody in pelog with rebana under it
const PELOG = [0, 1.25, 2.7, 5.4, 6.85, 8.1, 9.6];
const LAGU = [4, , 3, , 1, , 0, , 1, 3, 4, , 6, , 4, , 3, , 1, , 0, , -3, , 0, 1, 3, , 1, , , , 4, , 6, , 7, , 6, , 4, 3, 4, , 1, , 3, , 0, , 1, , 3, 1, 0, , -3, , 0, , 0, , , ,];
function lagu(nada, musik) {
  const saron = (n, t, keras) => { const d = ((n % 7) + 7) % 7, f = 311 * 2 ** (Math.floor(n / 7) + PELOG[d] / 12); nada(f, t, 1.5, keras); nada(f * 2.74, t, .5, keras * .22); nada(f * 5.2, t, .16, keras * .1); };
  const rebana = (t, dalam) => { nada(dalam ? 128 : 220, t, dalam ? .22 : .09, dalam ? .32 : .13).frequency.exponentialRampToValueAtTime(dalam ? 74 : 150, t + .12); nada(dalam ? 340 : 1900, t, .04, .035, musik(), 'triangle'); };
  return { tempo: .215, ketuk(langkah, t) { const s = langkah % LAGU.length, n = LAGU[s], b = langkah % 16; if (n !== undefined) saron(n, t, .11); if (s % 16 === 0) saron(n - 7 || -7, t, .09); if ([0, 6, 10].includes(b)) rebana(t, true); else if ([3, 4, 8, 12, 14].includes(b)) rebana(t, false); } };
}

export const dunia = {
  id: 'kampung', gaya: ['/src/peta.css'], atlas: { BINGKAI, TEMPAT, TOKOH, WAJAH }, peta, JENIS, URUT, kata, sapaan, tamuContoh, suara: { lagu },
  mempelai: () => ['mempelai-wanita', 'mempelai-pria'],
  rias: {
    huruf: '"Jersey 10"', muat: ['20px "Jersey 10"', '20px "Jersey 15"'], cahaya: { siang: null, sore: ['#f6bd8c', .55], malam: ['#5d63a8', 1] },
    warna: { rumput: '#4c6a28', tirai: '#3a1c2c', tinta: '#3a1c2c', kertas: '#f8ebcd', lipatan: '#e2c691', saya: '#8e2f3e', tamu: 'rgba(46,22,36,.78)', santai: '#c98a35', sudah: '#5f7d2e', belum: '#c23b3f', judul: '#b0432f' },
  },
  suasana: {
    AYUN: { kelapa: 2.4, pisang: 1.5, bambu: 1.5, janur: 1.5, mangga: 1.5 }, tali, untaian, lampu, kupu: [[500, 590], [950, 594], [452, 1460], [1100, 1490], [230, 734]],
    asap: [() => ({ x: 1386 + Math.random() * 5, y: 614, t: 0, u: 3.2 }), () => ({ x: 966 + Math.random() * 14, y: 742, t: 0, u: 1.8 })],
  },
  // Words on the wooden boards, per kind of thing: [x, y, width, height, lines, colour, largest letter]
  tulis: ({ isi, tamu }) => ({
    gapura: () => [[101, 40, 79, 23, [isi.pasangan], '#fbe3ae']], 'papan-bunga': b => [[...PAPAN_BUNGA, b.isi === 'selamat' ? ['Selamat', 'menempuh', 'hidup baru'] : ['Tamu hadir', String(tamu())], '#8e2430', 5]],
    papan: b => [[46, 71, 83, 43, b.isi === 'acara' ? isi.papanAcara : ['Cerita', 'kami berdua'], '#fbe3ae', 5]], penunjuk: () => [[13, 13, 47, 12, ['Resepsi'], '#5a2f22'], [13, 38, 45, 12, ['Masjid'], '#5a2f22'], [11, 62, 45, 12, ['Parkir'], '#5a2f22']],
  }),
};
