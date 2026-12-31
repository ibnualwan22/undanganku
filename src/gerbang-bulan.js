import { siapkan, tumbuhkan } from './angin.js';
import { pasangFilm } from './film.js';
import { ATLAS, POHON } from './gerbang-bulan-atlas.js';
import { buatFilm, SELESAI, TANPA_FOTO } from './gerbang-bulan-film.js';
import { alatDari } from './gulir.js';
import { kolam } from './kolam.js';
import { naik } from './naik.js';
import { cropStyle } from './portraits.js';
import { escapeHTML as esc } from './utils.js';

// Gerbang Bulan: a Chinese-Indonesian wedding as one walk through a garden at night. The opening is a film (src/gerbang-bulan-film.js)
// that ends on a lake with the names in its moon. The pages after it are corners of the same garden: a wall with two moon gates for
// the couple, a plum tree for their story, a koi pond for the wishes and a moon bridge at dawn. This file arranges the pieces.
const FOLDER = '/assets/gerbang-bulan/', { k, hias } = alatDari(FOLDER, ATLAS), tinggi = (name, w) => w * ATLAS[name][1] / ATLAS[name][0];
const lambang = (name, w = 20) => k(`lambang-${name}`, { w, cls: 'gm-lambang', lama: 1700 });
// Everything with a map in angin/ grows from its root and then stands in the wind; the rest rises quietly, and a lantern is only lit.
const BERANGIN = { rumpun: 1, sabit: .9, 'sabit-kecil': .9, pita: .8, rangkaian: .9, pembatas: .6, garis: .25, 'teratai-kiri': 1, 'teratai-kanan': 1, 'cerita-pucuk': .55, 'cerita-dahan': .7, 'cerita-ranting': .7 };
let tenang = () => false;
async function gambar(holder, image, lama = 2300) {
  const name = image.getAttribute('src').slice(FOLDER.length, -5);
  if (name.startsWith('lampion')) { image.style.opacity = 1; await new Promise(done => setTimeout(done, 900)); holder.classList.add('jadi'); return; }
  if (BERANGIN[name] && !tenang() && await tumbuhkan(holder, image, name, { lama, kuat: BERANGIN[name], cermin: Boolean(holder.closest('.k-cermin')) })) { holder.classList.add('jadi'); return; }
  await naik(holder, image, lama);
}

// Double happiness, drawn stroke by stroke. A couple can leave it out (`sections.xi`).
const separuh = x => `M${x + 23} 3V21M${x + 9} 21H${x + 37}M${x + 11} 30H${x + 35}V42H${x + 11}ZM${x + 15} 47L${x + 18} 54M${x + 31} 47L${x + 28} 54M${x + 9} 68H${x + 37}V92H${x + 9}Z`;
const XI = `<span class="gm-xi" data-masuk="naik" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M5 11.5H95M3 60H97${separuh(2)}${separuh(52)}"/></svg></span>`;

const lampion = (jenis, x, t, w) => k(`lampion-${jenis}`, { x, t, w, cls: 'gm-lampu', gerak: 'gantung' }), tiang = (x, b, w, cermin = false) => k('lampion-tiang', { x, b, w, cermin, cls: 'gm-lampu gm-tiang' });
const pita = hias('gl-kaki gm-pita', k('pita', { b: -.4, w: 118, lama: 2600 }));
const sudut = (w, b = 0) => hias('gm-sudut', k('rumpun', { x: w / 2 - 4, b, w, lama: 2700 }), k('rumpun', { x: 104 - w * .4, b, w: w * .8, cermin: true, lama: 2700 }));
/** A magpie that flies in from one side, facing the way it goes, and folds its wings where it lands. */
const murai = ({ x, b, t, w = 13, dari = 1, setelah }) => `<span class="k k-burung gm-murai${dari > 0 ? '' : ' k-cermin'}" style="--x:${x};${b !== undefined ? `--b:${b}` : `--t:${t}`};--w:${w};--r:1" data-masuk="terbang"${setelah ? ` data-setelah="${setelah}"` : ''}><span class="k-gerak"><span class="k-isi">${[['naik', ''], ['turun', ''], ['kanan', ' data-hinggap']].map(([pose, on]) => `<img src="${FOLDER}murai-${pose}.webp" alt="" class="burung-${pose}"${on} loading="lazy" decoding="async"/>`).join('')}</span></span></span>`;
const POTRET = photo => i => hias(`gl-bingkai gm-potret gm-potret-${i}`, `<span class="gm-gerbang" data-masuk="kartu">${photo}<img src="${FOLDER}cincin.webp" alt="" loading="lazy" decoding="async"/></span>`, k('sabit', { x: i ? 67 : 33, b: -7, w: 63, cermin: Boolean(i), setelah: '.gm-gerbang', lama: 2600 }));
const bebek = (jenis, cls) => `<span class="gm-bebek ${cls}"><img src="${FOLDER}bebek-${jenis}.webp" alt="" loading="lazy" decoding="async"/><img src="${FOLDER}bebek-${jenis}.webp" alt="" loading="lazy" decoding="async"/></span>`;

// The tree of the story: its crown over the first chapter, a branch for every next one, and one trunk behind which they begin.
const X = 11.5, RUAS = 47, dahan = i => i % 2 ? 'cerita-dahan' : 'cerita-ranting', PUCUK = tinggi('cerita-pucuk', POHON.pucuk), KAIN = POHON.batang * POHON.kain;
const ranting = (i, banyak) => {
  const atas = i ? tinggi(dahan(i), RUAS) : PUCUK, akhir = i === banyak - 1;
  return `${hias('gl-ranting', `<span class="gm-batang" data-masuk="batang" style="--x:${X};--w:${KAIN.toFixed(2)};--atas:${i ? 0 : (PUCUK - .6).toFixed(2)}"><i></i></span>`, i ? k(dahan(i), { x: X + POHON.batang * .2 + RUAS / 2, t: 0, w: RUAS, lama: 1900, setelah: '.gm-batang' }) : k('cerita-pucuk', { x: X - POHON.x + POHON.pucuk / 2, t: 0, w: POHON.pucuk, lama: 2500, setelah: '.gm-batang' }), i ? '' : murai({ x: 26, t: PUCUK * .855 - 12.6, setelah: '.k-cerita-pucuk' }), i === 1 ? murai({ x: 32, t: atas * .8 - 13.4, dari: -1, setelah: '.k-cerita-dahan' }) : '', akhir ? k('rumpun', { x: 13, b: -5, w: 44, setelah: '.gm-batang', lama: 2600 }) : '')}<span class="gm-ruang" style="--ruang:${(atas - (i ? 1.5 : 0)).toFixed(1)}"></span>`;
};

/** The names stand in the moon: long ones get smaller letters until every line lies inside it. */
function muatkan(nama) {
  const kotak = nama?.closest('.gl-sambut'); if (!kotak) return; const jari = document.querySelector('.gl').clientWidth * .395 * .9, isi = [...nama.parentElement.children];
  for (let ukuran = 1; ukuran > .44; ukuran -= .04) { nama.style.setProperty('--muat', ukuran.toFixed(2)); const b = kotak.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2; if (isi.every(el => { const range = document.createRange(); range.selectNodeContents(el); return [...range.getClientRects()].every(r => Math.max(...[r.left, r.right].flatMap(x => [r.top + r.height * .2, r.bottom - r.height * .2].map(y => Math.hypot(x - cx, y - cy)))) < jari); })) return; }
}
let main = null;
function hidup(page, { diam }) {
  tenang = diam; siapkan(FOLDER); main = pasangFilm(page, { kelas: 'gm', buatFilm, selesai: SELESAI, tanpaFoto: TANPA_FOTO, diam });
  const nama = page.querySelector('#gl-sambut'), ukur = () => { if (nama?.offsetWidth) muatkan(nama); }; new ResizeObserver(ukur).observe(page.querySelector('.gm-alam')); void document.fonts.ready.then(ukur);
  const air = page.querySelector('.gm-kolam'), kain = page.querySelector('#gl-kain'); if (!air) return; const rumah = air.parentElement, luas = () => { if (kain.offsetHeight) rumah.style.height = `${kain.getBoundingClientRect().bottom - rumah.parentElement.getBoundingClientRect().top + 26}px`; }; luas(); new ResizeObserver(luas).observe(kain); // the pond ends where the leaves do
  new IntersectionObserver(([e], self) => { if (!e.isIntersecting) return; self.disconnect(); kolam(air, FOLDER, { ikan: ['koi-1', 'koi-2', 'koi-3'], bulan: 'bulan', ruang: [.36, .9], diam: diam() }).catch(() => {}); }, { rootMargin: '60% 0px' }).observe(air);
}

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: data => data.couple.map(p => p.name.length < 14 ? p.name.replaceAll(' ', '\u00a0') : p.name).join(' & '), cerita: 'Cerita kami', galeri: 'Galeri', hitung: 'Menuju hari bahagia',
    hadir: ['Kehadiran', 'Kabari kami, supaya tempat dan jamuannya cukup untuk semua.'], hadiah: 'Angpau',
    ucapan: ['Ucapan dan doa', 'Setiap doa memekarkan satu teratai di kolam ini.'], penutup: 'Terima kasih',
  },
  latar: {},
  kain: { kolom: 4, baris: 3, bunga: i => `<i class="gm-daun gm-daun-${i % 3} gm-mekar-${i * 5 % 3}"></i>` },
  gambar, hidup, tundaIsi: 'film', tundaNama: 500, buka: () => main?.buka(), tutup: () => main?.tutup(),
  hiasan: data => {
    const berdua = data.sections.couplePhoto && data.couplePhoto, xi = data.sections.xi !== false, tanda = i => { const judul = data.events[i].title; return /teh|tea|tee/i.test(judul) ? 'teko' : /akad|nikah|pemberkatan|sakramen|ikrar|holy|matrimoni/i.test(judul) ? 'cincin' : /resepsi|jamuan|pesta|dinner|makan/i.test(judul) ? 'lampion' : /sangjit|lamaran|seserahan/i.test(judul) ? 'angpau' : ['cincin', 'teko', 'lampion', 'gerbang'][i % 4]; };
    return {
      sampul: ({ photo }) => `<div class="gm-sampul" aria-hidden="true">${photo ? `<img class="gm-foto" data-tempat="cover" src="${esc(photo)}" alt="" style="${cropStyle(data.coverCrop)}" decoding="async" fetchpriority="high"/>` : ''}<canvas class="gm-film"></canvas><i class="gm-teduh"></i></div>`,
      pembuka: () => `<div class="gm-alam" aria-hidden="true"><img src="${FOLDER}telaga.webp" alt=""/><img class="gm-bulan" src="${FOLDER}bulan.webp" alt=""/></div>`,
      salam: '<p class="gm-salam" data-masuk="naik">Kami menikah</p>',
      ayat: `${xi ? XI : lambang('gerbang', 24)}${k('rangkaian', { w: 88, cls: 'gm-bawah', lama: 2600 })}`,
      atap: hias('gm-atap', `<img class="gm-genting" src="${FOLDER}atap.webp" alt="" loading="lazy" decoding="async"/>`, lampion('bulat', 12.5, 21.6, 16), lampion('bulat', 87.5, 21.6, 16)),
      bingkai: (name, photo) => name === 'berdua' ? '' : POTRET(photo)(name === 'pertama' ? 0 : 1),
      dan: k('pembatas', { w: 76, cls: 'gm-dahan' }),
      ranting: i => ranting(i, data.story.length),
      layar: hias('gm-bunga-layar', k('sabit', { x: 32, b: -9, w: 50, lama: 2600 }), k('sabit-kecil', { x: 88, t: -13, w: 27, lama: 2300 })),
      hitung: berdua ? `<div class="gm-foto-hitung"><span><img data-tempat="berdua" src="${esc(data.couplePhoto)}" alt="Foto ${esc(data.couple.map(p => p.name).join(' dan '))}" loading="lazy" decoding="async" style="${cropStyle(data.coupleCrop)}"/></span></div>` : hias('gm-tanpa-foto', `<img class="gm-genting" src="${FOLDER}atap.webp" alt="" loading="lazy" decoding="async"/>`, lampion('bulat', 24, 21.6, 20), lampion('istana', 50, 21.6, 19), lampion('bulat', 76, 21.6, 20)),
      acara: i => `<img class="gm-pojok" src="${FOLDER}sudut.webp" alt="" loading="lazy" decoding="async"/><img class="gm-pojok gm-pojok-kanan" src="${FOLDER}sudut.webp" alt="" loading="lazy" decoding="async"/>${lambang(tanda(i), { teko: 23, cincin: 23, lampion: 18, gerbang: 24, angpau: 13 }[tanda(i)])}`, bawahAcara: i => i % 2 ? hias('gm-sudut', k('rumpun', { x: 104 - 25, b: -1, w: 52, cermin: true, lama: 2700 }), k('rumpun', { x: 17, b: -1, w: 42, lama: 2700 })) : sudut(52, -1),
      hadir: lambang('gerbang', 25), bawahHadir: k('pembatas', { w: 82, cls: 'gm-antara', lama: 2200 }),
      hadiah: lambang('angpau', 15),
      atasUcapan: '<div class="gm-air" aria-hidden="true"><canvas class="gm-kolam"></canvas></div>',
      penutup: `${hias('gm-fajar', k('awan-1', { x: 22, t: -9.5, w: 78, gerak: 'hanyut' }), k('awan-1', { x: 84, t: -7, w: 70, cermin: true, gerak: 'hanyut' }), k('awan-2', { x: 50, t: -10, w: 74, gerak: 'hanyut' }))}<div class="gm-jembatan" aria-hidden="true"><img src="${FOLDER}jembatan.webp" alt="" loading="lazy" decoding="async"/>${bebek('jantan', 'gm-kiri')}${bebek('betina', 'gm-kanan')}${hias('gm-tepi', murai({ x: 36.4, b: 84.4, w: 10.5 }), murai({ x: 63.8, b: 84.4, w: 10.5, dari: -1 }), k('teratai-kiri', { x: 13, b: -3, w: 40, lama: 2600 }), k('teratai-kanan', { x: 82, b: -3, w: 45, lama: 2600 }))}</div>`,
      kaki: { mempelai: `<div class="gm-lantai" aria-hidden="true"><img src="${FOLDER}lantai.webp" alt="" loading="lazy" decoding="async"/>${hias('gm-tepi', tiang(9.5, 5, 21, true), tiang(90.5, 5, 21), k('rumpun', { x: 13, b: -2, w: 42, lama: 2700 }), k('rumpun', { x: 87, b: -2, w: 42, cermin: true, lama: 2700 }))}</div>`, cerita: pita, hadiah: pita },
    };
  },
};
