import { jam, siapkan, tumbuhkan } from './angin.js';
import { ATLAS } from './gerbang-bulan-atlas.js';
import { buatFilm, SELESAI, TANPA_FOTO } from './gerbang-bulan-film.js';
import { alatDari } from './gulir.js';
import { naik } from './naik.js';
import { cropStyle } from './portraits.js';
import { escapeHTML as esc } from './utils.js';

// Gerbang Bulan: a Chinese classical garden painted in Gongbi, ivory silk with imperial crimson and gold. The opening is a film
// (src/gerbang-bulan-film.js) through a Moon Gate that ends on a moon-bridge lake with koi and Mandarin ducks; the pages after it
// are calm, and what moves on them is one breeze through the peonies and lanterns (src/angin.js). This file arranges the pieces
// and holds the words; how sections follow each other and pieces come in lives in src/gulir.js.
const FOLDER = '/assets/gerbang-bulan/', { k, hias, burung } = alatDari(FOLDER, ATLAS), tinggi = (name, w) => w * ATLAS[name][1] / ATLAS[name][0];
const lambang = (name, w = 15) => k(`lambang-${name}`, { w, cls: 'gb-lambang', lama: 1700 });
// Everything with a map in angin/ grows from its root and then stands in the wind; the rest rises quietly.
const BERANGIN = new Set(['rumpun', 'sabit', 'sabit-kecil', 'pita', 'rangkaian', 'pembatas', 'garis', 'cerita-pucuk', 'cerita-dahan', 'cerita-ruas', 'lampion-bulat', 'lampion-panjang', 'lampion-istana']);
const KUAT = { pita: .8, 'cerita-pucuk': .7, 'cerita-dahan': .7, 'cerita-ruas': .7, 'lampion-bulat': .75, 'lampion-panjang': .75, 'lampion-istana': .7 };
let tenang = () => false;
async function gambar(holder, image, lama = 2300) {
  // Lanterns appear whole, then sway from their hooks; plants grow from their roots.
  const name = image.getAttribute('src').slice(FOLDER.length, -5), rises = name.startsWith('lampion');
  if (BERANGIN.has(name) && !tenang()) { if (rises) await naik(holder, image, lama); if (await tumbuhkan(holder, image, name, { lama, kuat: KUAT[name] ?? 1, cermin: Boolean(holder.closest('.k-cermin')), langsung: rises })) { holder.classList.add('jadi'); return; } if (rises) return; }
  await naik(holder, image, lama);
}

const pita = hias('gl-kaki gb-pita', k('pita', { b: -.5, w: 104, lama: 2600 }));
const sudut = (w, b = 0) => hias('gb-sudut', k('rumpun', { x: w / 2 + 4, b, w, lama: 2700 }), k('rumpun', { x: 96 - w * .46, b, w: w * .92, cermin: true, lama: 2700 }));
const POTRET = photo => i => hias(`gl-bingkai gb-potret gb-potret-${i}`, `<span class="gb-kapsul" data-masuk="kartu">${photo}</span>`, i ? k('sabit', { x: 65.5, b: -7, w: 56, cermin: true, setelah: '.gb-kapsul', lama: 2600 }) : k('sabit', { x: 34.5, b: -7, w: 56, setelah: '.gb-kapsul', lama: 2600 }));
const lentera = (name, w, tinggiKait = 0) => hias('gb-lentera', k(name, { x: 11, t: tinggiKait, w }), k(name, { x: 89, t: tinggiKait, w, cermin: true }));

// The tree of the story: a plum branch for every chapter, a trunk as long as the chapter needs, and the root under the last one.
const RUAS = 54, X = 27.8, dahan = i => i ? i % 2 ? 'cerita-dahan' : 'cerita-ruas' : 'cerita-pucuk';
const ranting = (i, banyak) => {
  const akhir = i === banyak - 1, atas = tinggi(dahan(i), RUAS), bawah = akhir ? tinggi('cerita-akar', RUAS) : 0;
  return `<span class="gb-ruang" style="--ruang:${(atas + bawah).toFixed(1)}"></span>${hias('gl-ranting', `<span class="gb-batang" data-masuk="batang" style="--atas:${(atas - .5).toFixed(2)};--bawah:${(bawah - .7).toFixed(2)}"><i></i></span>`, k(dahan(i), { x: X, t: 0, w: RUAS, lama: 1900, setelah: '.gb-batang' }), akhir ? k('cerita-akar', { x: X, b: 0, w: RUAS, setelah: '.gb-batang' }) + k('rumpun', { x: 15.5, b: -1.5, w: 30, setelah: '.k-cerita-akar' }) : '')}`;
};

/** The film, and the lake it leaves behind on the first page. */
let film = null, main = null;
function hidup(page, { diam, data }) {
  tenang = diam; const cover = page.querySelector('.gl-sampul'), canvas = cover.querySelector('.gb-film'), foto = cover.querySelector('.gb-foto'), danau = page.querySelector('.gb-alam'), rumah = canvas.parentElement; siapkan(FOLDER);
  const lewati = document.createElement('button'); Object.assign(lewati, { type: 'button', className: 'gb-lewati', textContent: 'Lewati', hidden: true }); page.append(lewati);
  // Long names get smaller letters on the lake.
  const nama = page.querySelector('#gl-sambut'); if (nama) nama.style.setProperty('--muat', Math.min(1, 14 / Math.max(...data.couple.map(p => p.name.length + 2))).toFixed(2));
  const potong = () => { const [x, y] = (foto?.style.objectPosition || '').split(' ').map(parseFloat), zoom = parseFloat(foto?.style.transform.slice(6)); return { x: x >= 0 ? x : 50, y: y >= 0 ? y : 50, zoom: zoom || 1 }; };
  film = buatFilm(canvas, { foto }); let mulai = 0, jalan = 0, akhir = 0, lambat = 0, tampak = true, keadaan = 'sampul', selesai = null;

  if (diam()) { // one still picture for the cover and one for the lake
    const kedua = buatFilm(danau.appendChild(Object.assign(document.createElement('canvas'), { className: 'gb-film gb-ada' }))), lukisan = () => { film.ukur(); if (!foto) { film.lihat(TANPA_FOTO, 9); canvas.classList.add('gb-ada'); } kedua.ukur(); kedua.lihat(SELESAI + 2, 9); };
    Promise.all([film.siap, kedua.siap]).then(() => { lukisan(); addEventListener('resize', lukisan); new ResizeObserver(lukisan).observe(danau); }).catch(() => {}); return;
  }
  function putar(now) {
    jalan = 0; if (keadaan === 'sampul' && foto || keadaan === 'danau' && !tampak) return;
    if (now - akhir > (keadaan === 'main' ? 14 : 31)) { const jarak = now - akhir; akhir = now; const t = (now - mulai) / 1000; if (keadaan === 'main' && t > .4 && jarak < 400) { lambat = jarak > 42 ? lambat + 1 : Math.max(0, lambat - 1); if (lambat > 9) { lambat = -20; film.ringankan(); } } film.lihat(keadaan === 'sampul' ? TANPA_FOTO : t); if (keadaan === 'main' && t >= SELESAI - .5) tiba(); }
    jalan = requestAnimationFrame(putar);
  }
  const terus = () => { jalan ||= requestAnimationFrame(putar); };
  function tiba() { keadaan = 'danau'; danau.append(canvas); lewati.hidden = true; document.documentElement.classList.remove('gb-main'); selesai?.(); selesai = null; }
  film.siap.then(() => { if (!foto) { film.ukur(); film.lihat(TANPA_FOTO); canvas.classList.add('gb-ada'); terus(); } }).catch(() => {});
  new IntersectionObserver(([e]) => { tampak = e.isIntersecting; terus(); }).observe(danau);
  addEventListener('resize', () => { film.ukur(); if (film.ada() && keadaan !== 'main') film.lihat(keadaan === 'danau' ? SELESAI + 30 : TANPA_FOTO, jam()); });
  lewati.addEventListener('click', () => { mulai = Math.min(mulai, performance.now() - (SELESAI - .7) * 1000); });
  main = {
    buka: () => new Promise(done => {
      document.documentElement.classList.add('gb-main'); let sudah = false; const mulaikan = () => { if (sudah) return; sudah = true; selesai = done; film.foto(foto, potong()); film.ukur(); mulai = performance.now() - (foto?.naturalWidth ? 0 : TANPA_FOTO * 1000); keadaan = 'main'; film.lihat((performance.now() - mulai) / 1000); canvas.classList.add('gb-ada'); setTimeout(() => { lewati.hidden = keadaan !== 'main'; }, 900); terus(); };
      // Without its pictures the opening is skipped; the lake then stays a still painting.
      film.siap.then(mulaikan).catch(() => { document.documentElement.classList.remove('gb-main'); done(); });
    }),
    tutup: () => { keadaan = 'sampul'; rumah.append(canvas); if (foto) canvas.classList.remove('gb-ada'); else { film.lihat(TANPA_FOTO); terus(); } },
  };
}

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: data => data.couple.map(p => p.name).join(' & '), cerita: 'Cerita kami', galeri: 'Galeri', hitung: 'Menuju hari bahagia',
    hadir: ['Kehadiran', 'Kabari kami, supaya tempat dan jamuannya cukup untuk semua.'], hadiah: 'Hadiah',
    ucapan: ['Ucapan dan doa', 'Setiap doa memekarkan satu teratai.'], penutup: 'Terima kasih',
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
      ayat: `${lambang('gerbang', 22)}${k('rangkaian', { w: 84, cls: 'gb-bawah', lama: 2600 })}`,
      // Two red lanterns hang over the card, and a pair of magpies, the birds of good news, fly in and perch on its rim.
      atap: hias('gb-atap', k('lampion-bulat', { x: 12, t: 0, w: 17 }), k('lampion-panjang', { x: 88, t: 0, w: 10.5 }), burung({ x: 37, b: -3.2, w: 21 }), burung({ x: 63, b: -3.2, w: 21, dari: -1 })),
      bingkai: (name, photo) => name === 'berdua' ? '' : POTRET(photo)(name === 'pertama' ? 0 : 1),
      dan: k('garis', { w: 62, cls: 'gb-garis' }),
      ranting: i => ranting(i, data.story.length),
      layar: hias('gb-bunga-layar', k('sabit', { x: 31, b: -8, w: 44, lama: 2600 }), k('sabit-kecil', { x: 84.5, t: -19.5, w: 27, lama: 2300 })),
      hitung: berdua ? `<div class="gb-foto-hitung"><span><img data-tempat="berdua" src="${esc(data.couplePhoto)}" alt="Foto ${esc(data.couple.map(p => p.name).join(' dan '))}" loading="lazy" decoding="async" style="${cropStyle(data.coupleCrop)}"/></span>${lentera('lampion-istana', 15)}</div>` : `<div class="gb-tanpa-foto">${lentera('lampion-istana', 13)}</div>`,
      acara: i => `${hias('gb-emas', k('sudut-emas', { x: 17, t: 0, w: 28 }), k('sudut-emas', { x: 83, t: 0, w: 28, cermin: true }))}${lambang(['cincin', 'teh', 'gerbang'][i % 3], [21, 21, 21][i % 3])}`, bawahAcara: () => sudut(43, -1),
      hadir: lambang('lampion', 19), bawahHadir: k('pembatas', { w: 78, cls: 'gb-antara', lama: 2200 }),
      hadiah: lambang('angpao', 12),
      kainAtas: k('sulur', { w: 50, cls: 'gb-sulur' }),
      penutup: `<div class="gb-danau" aria-hidden="true"><img src="${FOLDER}danau.webp" alt="" loading="lazy" decoding="async"/>${berdua ? `<span class="gb-bulan"><img data-tempat="berdua" src="${esc(data.couplePhoto)}" alt="" loading="lazy" decoding="async" style="${cropStyle(data.coupleCrop)}"/></span>` : `<img class="gb-purnama" src="${FOLDER}bulan.webp" alt="" loading="lazy" decoding="async"/>`}<img class="gb-bebek gb-bebek-kiri" src="${FOLDER}bebek-kiri.webp" alt="" loading="lazy" decoding="async"/><img class="gb-bebek gb-bebek-kanan" src="${FOLDER}bebek-kanan.webp" alt="" loading="lazy" decoding="async"/>${sudut(52, -2)}</div>`,
      kaki: { mempelai: pita, galeri: pita, hadiah: pita },
    };
  },
};
