// Pesta Istana: the invitation as a fairy-tale kingdom one can walk through. This file gathers that world for the map engine.
import { BINGKAI, BUKU, PAPAN_BUNGA, PAPAN_NAMA, PERKAMEN, TEMPAT, TOKOH, WAJAH } from './istana-atlas.js';
import { tamuContoh } from './istana-contoh.js';
import { kata, sapaan } from './istana-isi.js';
import { khas } from './istana-khas.js';
import * as peta from './istana-peta.js';
import { JENIS, URUT } from './istana-tokoh.js';

// Everything that gives light after dark: [x, y, radius]
const lampu = [...peta.BENDA.filter(b => b.nama === 'lampu').map(b => [b.x, b.y - 100, 78]), ...[250, 1350].flatMap(x => [[x - 128, 936, 74], [x - 44, 930, 84], [x + 44, 930, 84], [x + 128, 936, 74], [x, 1050, 90]]),
  [708, 442, 112], [801, 436, 140], [893, 442, 112], [800, 540, 110], [801, 232, 62], [728, 326, 54], [874, 326, 54], [606, 474, 62], [996, 474, 62], [654, 318, 50], [948, 318, 50], [800, 700, 90],
  [183, 560, 66], [261, 540, 90], [339, 560, 66], [110, 588, 56], [412, 588, 56], [262, 446, 100], [262, 700, 90], [1338, 600, 130], [1338, 700, 90], [416, 1278, 60], [584, 1278, 60], [124, 1408, 46], [172, 1414, 50], [267, 1392, 44], [301, 1414, 50], [337, 1408, 46],
  [1250, 1440, 76], [1469, 1402, 62], [1530, 1410, 66], [800, 1580, 96], [640, 1560, 50], [960, 1560, 50], [431, 1806, 52], [549, 1806, 52], [800, 1060, 130], [800, 850, 110], [800, 720, 90], [48, 1500, 50], [1552, 1500, 50], [1142, 1330, 70], [972, 1310, 64], [1044, 1474, 60], [556, 1446, 74]];

// A slow dance in three: harp arpeggios, a violin line, and a drum as soft as footsteps. The chords go round like an old canon.
const AKOR = [[50, 57, 62, 66], [49, 57, 61, 64], [47, 54, 59, 62], [42, 54, 57, 61], [43, 55, 59, 62], [50, 57, 62, 66], [43, 55, 59, 62], [45, 57, 61, 64]];
const LINI = [[78], [76], [74], [73], [71], [69], [71], [73], [74, 78, 81], [79, 78, 76], [78, 74, 78], [76, 73, 69], [71, 74, 79], [78, 74, 69], [71, 74, 78], [76, 73, 76]];
function lagu(nada, musik) {
  const hz = n => 440 * 2 ** ((n - 69) / 12), harpa = (n, t, k) => { nada(hz(n), t, 1.3, k, musik(), 'triangle'); nada(hz(n) * 2, t, .5, k * .3); }, biola = (n, t, lama) => { for (const d of [-1.4, 1.6]) nada(hz(n) + d, t, lama, .045, musik(), 'triangle'); nada(hz(n) * 2, t + .04, lama * .8, .016); };
  return { tempo: .205, ketuk(langkah, t) { const birama = Math.floor(langkah / 6) % 16, s = langkah % 6, akor = AKOR[birama % 8], garis = LINI[birama]; harpa(akor[[0, 1, 2, 3, 2, 1][s]] + (s ? 0 : -0), t, s ? .085 : .13); if (garis.length === 1 ? s === 0 : s % 2 === 0) biola(garis[garis.length === 1 ? 0 : s / 2], t, garis.length === 1 ? 1.7 : .8); if (s === 0) nada(86, t, .24, .14).frequency.exponentialRampToValueAtTime(58, t + .16); } };
}
// Trumpets at the gate, a coin in the water, and the dragon's opinion
const efek = (nada, ke) => {
  const terompet = (f, t, lama, k = .05) => { nada(f, t, lama, k, ke(), 'sawtooth'); nada(f * 1.004, t, lama, k * .7, ke(), 'square'); };
  return {
    masuk: t => { for (const [f, a, l] of [[392, 0, .2], [523, .16, .2], [659, .32, .2], [784, .48, .5], [659, .82, .2], [784, .98, 1.3]]) { terompet(f, t + a, l); terompet(f * .75, t + a, l, .028); } for (let i = 0; i < 9; i++) nada(84 + i % 2 * 22, t + .1 + i * .16, .07, .07, ke(), 'square'); },
    koin: t => { nada(1568, t, .12, .06, ke(), 'square'); nada(2093, t + .07, .3, .06, ke(), 'square'); nada(320, t + .9, .18, .16, ke()).frequency.exponentialRampToValueAtTime(900, t + 1.02); },
    api: t => { nada(150, t, .5, .1, ke(), 'sawtooth').frequency.exponentialRampToValueAtTime(70, t + .42); nada(620, t + .05, .22, .03, ke(), 'square').frequency.exponentialRampToValueAtTime(240, t + .24); },
  };
};

export const dunia = {
  id: 'istana', gaya: ['/src/peta.css', '/src/istana.css'], atlas: { BINGKAI, TEMPAT, TOKOH, WAJAH }, peta, JENIS, URUT, kata, sapaan, tamuContoh, khas, suara: { lagu, efek },
  mempelai: data => [data.brideFigure === 'hair' ? 'putri-rambut' : 'putri-hijab', 'pangeran'],
  dandan: (petugas, data) => petugas.id === 'putri' && data.brideFigure === 'hair' ? { ...petugas, gambar: 'putri-rambut' } : petugas,
  rias: {
    huruf: '"Jersey 10"', muat: ['20px "Jersey 10"', '20px "Jersey 15"', '24px "Jacquard 24"'], cahaya: { siang: null, sore: ['#f7b98e', .32], malam: ['#475490', 1] }, sinar: ['rgba(255,220,140,1)', 'rgba(236,182,92,.62)', 'rgba(150,100,40,0)'],
    warna: { rumput: '#5c8426', tirai: '#16204a', tinta: '#1d2750', kertas: '#fbf3dc', lipatan: '#dcc08a', saya: '#a02c3c', tamu: 'rgba(22,30,70,.8)', santai: '#c8952f', sudah: '#4f7d3a', belum: '#b3303c', judul: '#2b4db0' },
  },
  suasana: {
    AYUN: { ek: 1.6, cemara: 2.2 }, tali: [], untaian() {}, lampu, kupu: [[470, 650], [1130, 650], [610, 1236], [990, 1236], [386, 1520], [1112, 1540], [430, 1106]],
    asap: [() => ({ x: 1504 + Math.random() * 6, y: 1240, t: 0, u: 3.2 })],
  },
  // Words on boards, sign and book, per kind of thing: [x, y, width, height, lines, colour, largest letter]
  tulis: ({ isi, tamu }) => ({
    gerbang: () => [[PAPAN_NAMA[0] + 3, PAPAN_NAMA[1], PAPAN_NAMA[2] - 6, PAPAN_NAMA[3], [isi.pasangan], '#ffe9b8']], maklumat: () => [[...PERKAMEN, isi.papanAcara, '#5a2f22', 5]],
    'papan-bunga': b => [[...PAPAN_BUNGA, b.isi === 'selamat' ? ['Selamat', 'menempuh', 'hidup baru'] : ['Tamu hadir', String(tamu())], '#2b4db0', 6]],
    dongeng: () => [[BUKU[0][0] + 5, 14, 46, 44, ['Pada', 'suatu', 'hari…'], '#7a4a2c', 4], [BUKU[1][0] + 4, 14, 44, 44, [isi.data.couple[0].name, 'dan', isi.data.couple[1].name], '#2b4db0', 4]],
  }),
};
