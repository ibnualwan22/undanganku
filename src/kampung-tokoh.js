// The guests: six people, each in several colours. The colours are laid over the drawn cloth, so folds and batik stay.
import { TOKOH, WAJAH } from './kampung-atlas.js';

// Per person: how it is called and its colours [first garment, second garment]; the first entry is the picture as it was drawn.
export const JENIS = {
  peci: { nama: 'Mas Berpeci', warna: [null, ['#a8404c'], ['#5b8f86'], ['#6f8f5a'], ['#7a5488'], ['#d8a850']] },
  kebaya: { nama: 'Mbak Berkebaya', warna: [null, ['#ecd08a', '#5e8f84'], ['#eee8dc', '#a8485c'], ['#a9bcd8', '#e0c488'], ['#8a5470', '#e8b4b0'], ['#86a886', '#f0e0bc']] },
  beskap: { nama: 'Pakde Berbeskap', warna: [null, ['#5b8f86', '#d8a850'], ['#96404e', '#d9c08a'], ['#d6bd86', '#7a5488'], ['#efe4c8', '#5f7d2e'], ['#7560a0', '#d8a850']] },
  gamis: { nama: 'Bude Bergamis', warna: [null, ['#ecd08a', '#5b8f86'], ['#e8e6de', '#a04a5a'], ['#a9bcd8', '#d9c08a'], ['#8a5470', '#e0b0ac'], ['#7fa080', '#efe2c4']] },
  kacamata: { nama: 'Mas Berkacamata', warna: [null, ['#3f7f86'], ['#5f7d3a'], ['#6a5590'], ['#b0683a'], ['#3f5878']] },
  sanggul: { nama: 'Mbak Bersanggul', warna: [null, ['#e6a0a4'], ['#e8c878'], ['#b8a2d8'], ['#d0705c'], ['#9cc4d4']] },
};
export const URUT = Object.keys(JENIS);

const angka = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

function celup(px, mask, terang, pasangan) {
  const warna = pasangan.map(h => h && angka(h));
  for (let i = 0; i < px.length; i += 4) {
    const m = Math.round(mask[i] / 100), c = m && warna[m - 1]; if (!c || !px[i + 3]) continue;
    const l = (px[i] + px[i + 1] + px[i + 2]) / 3 / terang[m - 1];
    for (let k = 0; k < 3; k++) px[i + k] = l <= 1 ? c[k] * l : c[k] + (255 - c[k]) * Math.min(1, (l - 1) * 1.1);
  }
}

/** Gives a drawer of coloured pictures: `badan` for the nine walking frames, `wajah` for the portrait in a conversation. */
export function lemari({ tokoh, tokohTopeng, wajah, wajahTopeng }) {
  const simpan = new Map();
  const ambil = (gambar, topeng, x, y, w, h, jenis, nomor) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(gambar, -x, -y);
    const pasangan = JENIS[jenis]?.warna[nomor]; if (!pasangan) return c;
    const px = k.getImageData(0, 0, w, h), t = document.createElement('canvas'); t.width = w; t.height = h; const q = t.getContext('2d', { willReadFrequently: true }); q.drawImage(topeng, -x, -y);
    celup(px.data, q.getImageData(0, 0, w, h).data, TOKOH.terang[jenis], pasangan); k.putImageData(px, 0, 0); return c;
  };
  const sekali = (kunci, buat) => { if (!simpan.has(kunci)) simpan.set(kunci, buat()); return simpan.get(kunci); };
  return {
    badan: (jenis, nomor = 0) => sekali(`b${jenis}${nomor}`, () => ambil(tokoh, tokohTopeng, 0, TOKOH.baris.indexOf(jenis) * TOKOH.h, TOKOH.w * 9, TOKOH.h, jenis, nomor)),
    wajah: (nama, nomor = 0) => sekali(`w${nama}${nomor}`, () => ambil(wajah, wajahTopeng, WAJAH.urut.indexOf(nama) * WAJAH.z, 0, WAJAH.z, WAJAH.z, nama, nomor)),
  };
}

// Which of the nine frames shows this moment of a walk: stand, step, stand, other step
const LANGKAH = [1, 0, 2, 0];
export function bingkai(arah, fase, bergerak) { const baris = arah === 'depan' ? 0 : arah === 'belakang' ? 2 : 1; return baris * 3 + (bergerak ? LANGKAH[Math.floor(fase) % 4] : 0); }

export function sidik(teks) { let h = 2166136261; for (const c of String(teks)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/** The name on a tag: the first word, or a title with the first word. */
export const pendek = n => { const k = n.trim().split(/\s+/), depan = /^(pak|bu|bapak|ibu|mas|mbak|h\.|hj\.|dr\.|kel\.|keluarga|om|tante|pakde|bude)$/i.test(k[0]) && k[1] ? `${k[0]} ${k[1]}` : k[0]; return depan.length > 18 ? depan.slice(0, 17) + '…' : depan; };
