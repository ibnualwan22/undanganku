import { siapkan, tumbuhkan } from './angin.js';
import { pasangFilm } from './film.js';
import { ATLAS } from './gunungan-biru-atlas.js';
import { buatFilm, SELESAI, TANPA_FOTO } from './gunungan-biru-film.js';
import { alatDari } from './gulir.js';
import { naik } from './naik.js';
import { cropStyle } from './portraits.js';
import { escapeHTML as esc } from './utils.js';

// Gunungan Biru: blue-and-white porcelain with gold. The opening is a film (src/gunungan-biru-film.js) that ends on a lake with
// living water; the pages after it are calm, and what moves on them is one breeze through the orchids (src/angin.js). This file
// arranges the pieces and holds the words; how sections follow each other and pieces come in lives in src/gulir.js.
const FOLDER = '/assets/gunungan-biru/', { k, hias } = alatDari(FOLDER, ATLAS), tinggi = (name, w) => w * ATLAS[name][1] / ATLAS[name][0];
const lambang = (name, w = 15) => k(`lambang-${name}`, { w, cls: 'gb-lambang', lama: 1700 });
// Everything with a map in angin/ grows from its root and then stands in the wind; the rest rises quietly.
const BERANGIN = new Set(['rumpun', 'sabit', 'sabit-kecil', 'pita', 'rangkaian', 'pembatas', 'garis', 'cerita-pucuk', 'cerita-dahan', 'cerita-ruas', 'merak-kiri', 'merak-kanan']), KUAT = { garis: .25, pembatas: .6, sabit: .9, pita: .8, 'merak-kiri': .7, 'merak-kanan': .7, 'cerita-pucuk': .7, 'cerita-dahan': .7, 'cerita-ruas': .7 };
let tenang = () => false;
async function gambar(holder, image, lama = 2300) {
  const name = image.getAttribute('src').slice(FOLDER.length, -5), rises = name.startsWith('merak');
  if (BERANGIN.has(name) && !tenang()) { if (rises) await naik(holder, image, lama); if (await tumbuhkan(holder, image, name, { lama, kuat: KUAT[name] ?? 1, cermin: Boolean(holder.closest('.k-cermin')), langsung: rises })) { holder.classList.add('jadi'); return; } if (rises) return; }
  await naik(holder, image, lama);
}

const pita = hias('gl-kaki gb-pita', k('pita', { b: -.5, w: 104, lama: 2600 }));
const sudut = (w, b = 0) => hias('gb-sudut', k('rumpun', { x: w / 2 + 4, b, w, lama: 2700 }), k('rumpun', { x: 96 - w * .46, b, w: w * .92, cermin: true, lama: 2700 }));
const POTRET = photo => i => hias(`gl-bingkai gb-potret gb-potret-${i}`, `<span class="gb-kapsul" data-masuk="kartu">${photo}</span>`, i ? k('sabit', { x: 65.5, b: -7, w: 56, cermin: true, setelah: '.gb-kapsul', lama: 2600 }) : k('sabit', { x: 34.5, b: -7, w: 56, setelah: '.gb-kapsul', lama: 2600 }));

// The tree of the story: a branch for every chapter, a trunk as long as the chapter needs, and the root under the last one.
const RUAS = 50, X = 20.4, dahan = i => i ? i % 2 ? 'cerita-dahan' : 'cerita-ruas' : 'cerita-pucuk';
const ranting = (i, banyak) => { const akhir = i === banyak - 1, atas = tinggi(dahan(i), RUAS), bawah = akhir ? tinggi('cerita-akar', RUAS) : 0; return `<span class="gb-ruang" style="--ruang:${(atas + bawah).toFixed(1)}"></span>${hias('gl-ranting', `<span class="gb-batang" data-masuk="batang" style="--atas:${(atas - .5).toFixed(2)};--bawah:${(bawah - .7).toFixed(2)}"><i></i></span>`, k(dahan(i), { x: X, t: 0, w: RUAS, lama: 1900, setelah: '.gb-batang' }), akhir ? k('cerita-akar', { x: X, b: 0, w: RUAS, setelah: '.gb-batang' }) + k('rumpun', { x: 13.5, b: -1.5, w: 31, setelah: '.k-cerita-akar' }) : '')}`; };

/** The film, and the lake it leaves behind on the first page. */
let main = null;
function hidup(page, { diam, data }) {
  tenang = diam; siapkan(FOLDER);
  // Long names get smaller letters on the lake.
  const nama = page.querySelector('#gl-sambut'); if (nama) nama.style.setProperty('--muat', Math.min(1, 14 / Math.max(...data.couple.map(p => p.name.length + 2))).toFixed(2));
  main = pasangFilm(page, { kelas: 'gb', buatFilm, selesai: SELESAI, tanpaFoto: TANPA_FOTO, diam });
}

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: data => data.couple.map(p => p.name).join(' & '), cerita: 'Cerita kami', galeri: 'Galeri', hitung: 'Menuju hari bahagia',
    hadir: ['Kehadiran', 'Kabari kami, supaya tempat dan jamuannya cukup untuk semua.'], hadiah: 'Hadiah',
    ucapan: ['Ucapan dan doa', 'Setiap doa memekarkan satu anggrek.'], penutup: 'Terima kasih',
  },
  latar: { mempelai: `<img src="${FOLDER}latar.webp" alt="" loading="lazy"/>` },
  kain: { kolom: 6, baris: 2, bunga: i => `<i class="gb-mekar gb-mekar-${i % 5}"></i>` },
  gambar, hidup, tundaIsi: 'film', tundaNama: 500, buka: () => main?.buka(), tutup: () => main?.tutup(),
  hiasan: data => {
    const berdua = data.sections.couplePhoto && data.couplePhoto;
    return {
      sampul: ({ photo }) => `<div class="gb-sampul" aria-hidden="true">${photo ? `<img class="gb-foto" data-tempat="cover" src="${esc(photo)}" alt="" style="${cropStyle(data.coverCrop)}" decoding="async" fetchpriority="high"/>` : ''}<canvas class="gb-film"></canvas><i class="gb-teduh"></i></div>`,
      pembuka: () => `<div class="gb-alam" aria-hidden="true"><img src="${FOLDER}latar.webp" alt=""/></div>`,
      salam: '<p class="gb-salam" data-masuk="naik">Kami menikah</p>',
      ayat: `${lambang('gunungan', 13)}${k('rangkaian', { w: 84, cls: 'gb-bawah', lama: 2600 })}`,
      atap: hias('gb-merak', k('merak-kiri', { x: 28, t: 0, w: 33 }), k('merak-kanan', { x: 72, t: 2.4, w: 35.2 })),
      bingkai: (name, photo) => name === 'berdua' ? '' : POTRET(photo)(name === 'pertama' ? 0 : 1),
      dan: k('garis', { w: 62, cls: 'gb-garis' }),
      ranting: i => ranting(i, data.story.length),
      layar: hias('gb-bunga-layar', k('sabit', { x: 31, b: -8, w: 44, lama: 2600 }), k('sabit-kecil', { x: 84.5, t: -19.5, w: 27, lama: 2300 })),
      hitung: berdua ? `<div class="gb-foto-hitung"><span><img data-tempat="berdua" src="${esc(data.couplePhoto)}" alt="Foto ${esc(data.couple.map(p => p.name).join(' dan '))}" loading="lazy" decoding="async" style="${cropStyle(data.coupleCrop)}"/></span></div>` : '<div class="gb-tanpa-foto"></div>',
      acara: i => lambang(['cincin', 'gong', 'gunungan'][i % 3], [19, 18, 13][i % 3]), bawahAcara: () => sudut(43, -1),
      hadir: lambang('surat', 18), bawahHadir: k('pembatas', { w: 78, cls: 'gb-antara', lama: 2200 }),
      hadiah: lambang('kado', 15),
      kainAtas: k('sulur', { w: 50, cls: 'gb-sulur' }),
      penutup: `<div class="gb-danau" aria-hidden="true"><img src="${FOLDER}danau.webp" alt="" loading="lazy" decoding="async"/>${berdua ? `<span class="gb-bulan"><img data-tempat="berdua" src="${esc(data.couplePhoto)}" alt="" loading="lazy" decoding="async" style="${cropStyle(data.coupleCrop)}"/></span>` : ''}${sudut(52, -2)}</div>`,
      kaki: { mempelai: pita, galeri: pita, hadiah: pita },
    };
  },
};
