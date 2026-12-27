import { ATLAS } from './walasuji-atlas.js';
import { alatDari } from './gulir.js';
import { lontara } from './lontara.js';
import { kibar, siapkan, sutra, terbang } from './sutra.js';

// Walasuji: a Bugis-Makassar wedding in layers of thin silk. The gate is the walasuji itself, woven of bamboo; behind its
// curtains lies the sea with a pinisi. Everything here is moved by the same wind: pieces blow in as sheets of silk,
// photos blow away, flags carry the names of the guests. This file only arranges the pieces and holds the words;
// how they enter, scroll and change lives in src/gulir.js, and the cloth itself in src/sutra.js.
const FOLDER = '/assets/walasuji/', { k, hias, bunga, burung } = alatDari(FOLDER, ATLAS);
const pita = (name, at, more = {}) => k(name, { w: 106, masuk: 'bentang', ...at, ...more });
const kaki = (name, b = 0) => hias(`gl-kaki ws-kaki-${name}`, pita(name, { b }));
const gambar = (name, cls = '', style = '') => `<img src="${FOLDER}${name}.webp" alt=""${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''} loading="lazy" decoding="async"/>`;
const kupu = (warna, at) => burung({ jenis: `kupu-${warna}`, w: 14, ...at });
const kipas = (warna, x, b, w, putar = 0, more = {}) => k(`kipas-${warna}`, { x, b, w, putar, masuk: 'kipas', gerak: 'kipas', setelah: '.k-kembang', cls: 'ws-kipas', ...more });
const payung = (warna, x, b, w, more = {}) => k(`payung-${warna}`, { x, b, w, masuk: 'payung', gerak: 'ayun', ...more });

// The seven sails, from the bow to the stern: where each one sits on the bare ship, in hundredths of it.
const LAYAR = [[67.5, 41.52, 28.43, 32.26], [63.33, 41, 24.17, 39.46], [60.65, 42.54, 17.13, 39.2], [40.37, 6.81, 17.69, 32.78], [32.78, 28.79, 24.26, 51.29], [13.33, 15.55, 14.63, 28.66], [2.59, 33.93, 24.91, 43.57]];
const layar = `<span class="ws-layar">${LAYAR.map(([x, y, w, h], i) => `<img src="${FOLDER}layar-${i + 1}.webp" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--i:${i}" decoding="async"/>`).join('')}</span>`;

const BINGKAI = {
  // The two of them under a timpa' laja, the stepped gable of a house on stilts, with two butterflies of Bantimurung on it.
  berdua: photo => hias('gl-bingkai gl-bingkai-persegi', k('persegi', { b: 5, w: 98, isi: photo, lama: 2300 }), k('sudut', { x: 15, b: -4, w: 38, setelah: '.k-persegi' }), k('sudut', { x: 85, b: -4, w: 38, cermin: true, setelah: '.k-persegi' }), kupu('kuning', { x: 25, b: 151, dari: 1, setelah: '.k-persegi' }), kupu('hijau', { x: 75, b: 151, dari: -1, setelah: '.k-persegi' })),
  // Her frame wears the saloko, his the songkok recca.
  pertama: photo => hias('gl-bingkai gl-bingkai-oval ws-saloko', k('oval', { b: 2, w: 64, isi: photo, lama: 2200 }), k('saloko', { x: 50, t: 0, w: 74, lama: 2500, gerak: 'getar', setelah: '.k-oval' })),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval ws-songkok', k('oval', { b: 2, w: 64, isi: photo, lama: 2200 }), k('songkok', { x: 50, t: 4, w: 40, lama: 2100, setelah: '.k-oval' })),
};

const BABAK = [['anggrek', 'cempaka', 'melati', 'palem'], ['sepatu', 'kamboja', 'anggrek', 'pakis'], ['cempaka', 'melati', 'sepatu', 'janur']];

const ACARA = [
  // Akad: two umbrellas open over the hantaran in its walasuji basket, next to the gandrang and the puik-puik.
  () => hias('gl-pentas ws-akad', payung('merah', 24, 17, 47, { setelah: '.k-kembang' }), payung('kuning', 76, 17, 47, { setelah: '.k-kembang' }), k('hantaran', { x: 50, b: 13, w: 46, lama: 2500, setelah: '.k-kembang' }), k('puik', { x: 29, b: 13, w: 8, putar: 7, setelah: '.k-kembang' }), k('gandrang', { x: 16.5, b: 12, w: 30, setelah: '.k-kembang' }), k('cincin', { x: 83.5, b: 11, w: 29, setelah: '.k-kembang' }), pita('kembang', { b: -2 })),
  // Resepsi: the fans of the Pakarena open one by one, and the cover is lifted off the bosara.
  () => hias('gl-pentas ws-pakarena', kipas('krem', 50, 32, 58), kipas('hijau', 19, 24, 50, -15), kipas('koral', 81, 24, 50, 15), kipas('merah', 33, 13, 48, -7), kipas('kuning', 67, 13, 48, 7), k('barongko', { x: 15, b: 11, w: 24, setelah: '.k-kembang' }), k('bosara', { x: 45, b: 11, w: 38, setelah: '.k-kembang' }), k('teh', { x: 72.5, b: 11, w: 10.5, setelah: '.k-kembang' }), k('tudung', { x: 45, b: 22.5, w: 36, setelah: '.k-kembang', cls: 'ws-tudung' }), pita('kembang', { b: -2 })),
  // A third party, such as the visit to the other family: the music that goes with it.
  () => hias('gl-pentas ws-musik', payung('kuning', 50, 26, 54, { setelah: '.k-kembang' }), k('gong', { x: 50, b: 13, w: 34, gerak: 'gantung', setelah: '.k-kembang' }), k('gandrang', { x: 19, b: 12, w: 38, setelah: '.k-kembang' }), k('kecapi', { x: 76, b: 13, w: 46, setelah: '.k-kembang' }), pita('kembang', { b: -2 })),
];

// Four flags on the bamboo beam of the gate carry the countdown; the one of the seconds is hit by the wind every second.
const PANJI = hias('ws-panji', ...[['merah', 'days'], ['koral', 'hours'], ['hijau', 'minutes'], ['plum', 'seconds']].map(([warna, ikut], i) => k(`panji-${warna}`, { x: 13.4 + i * 24.4, t: 8.6, w: 23, ikut, masuk: 'jatuh', setelah: '.k-kisi' })), pita('kisi', { t: 0 }));
function pukul(el, body) {
  const number = document.querySelector(`[data-count="${el.dataset.ikut}"]`)?.parentElement, strong = el.dataset.ikut === 'seconds' ? 1 : 1.8;
  const flap = [0, 13, -7, 4, -1.6, 0].map((turn, i) => ({ transform: `perspective(600px) rotateX(${(turn * strong).toFixed(1)}deg) skewX(${(turn * strong * -.22 * (i % 2 ? 1 : .6)).toFixed(1)}deg)` })), how = { duration: 880, easing: 'ease-out' };
  body.animate(flap, how); number?.animate(flap, how);
}

// Mappacci: thirty-six places on the brass tray, in three rings. Every wish lays one leaf.
const RING = [[15, 38], [12, 28.5], [9, 19.5]], TEMPAT = RING.flatMap(([many, far], ring) => Array.from({ length: many }, (_, i) => [i / many * 360 + ring * 13, far])).sort((a, b) => a[1] - b[1]);
const daun = i => { const [turn, far] = TEMPAT[i % TEMPAT.length], a = turn * Math.PI / 180; return `<i class="ws-daun" style="--x:${(50 + Math.sin(a) * far).toFixed(1)};--y:${(50 - Math.cos(a) * far).toFixed(1)};--a:${Math.round(turn - 90 + (i * 37 % 13) - 6)}deg"></i>`; };

const hembus = Array.from({ length: 22 }, (_, i) => `<i style="--y:${(i * 37) % 100};--d:${(i * 61) % 900}ms;--w:${5 + (i * 7) % 6};background-image:url('${FOLDER}${['melati', 'cempaka', 'anggrek', 'daun', 'kamboja'][i % 5]}.webp')"></i>`).join('');
const jarum = '<svg class="gl-canting ws-jarum" viewBox="0 0 80 80" aria-hidden="true"><path d="M4 77 60 17c6-7 14-9 15-7s-1 9-8 15L7 79Z" fill="#d9ab4c"/><path d="M64 14c3-2 6-3 7-2s0 4-3 7l-4 3-3-3Z" fill="#fff3d6"/><path d="M66 16C50 6 34 8 30 20s14 16 12 28-16 12-26 4" fill="none" stroke="#b3185f" stroke-width="2.4" stroke-linecap="round"/></svg>';

// The lontar scroll: a strip of palm leaf that runs from one roll to the other as the story goes on.
const GULUNGAN = story => `<div class="ws-lontar" aria-hidden="true"><div class="ws-lontar-isi">${gambar('lontar', 'ws-papan')}<span class="ws-pita"><span>${story.map((item, i) => `<b>${item.year ? `<em>${String(item.year).replace(/[<>&"]/g, '').slice(0, 12)}</em>` : ''}${`<i lang="bug">${(lontara(item.title) || lontara('la galigo')).split(' ').slice(0, 3).join(' ')}</i>`}</b>`).join('')}</span></span>${gambar('gulungan', 'ws-roda')}${gambar('gulungan', 'ws-roda ws-roda-kanan')}${gambar('tiang', 'ws-tiang')}${gambar('tiang', 'ws-tiang ws-tiang-kanan')}</div></div>`;

let tirai = [];
/** Everything that keeps moving by itself: the curtains, the pennant of the guests, and the lontar scroll. */
function hidup(page, { diam }) {
  tirai = [...page.querySelectorAll('.ws-tirai span')].map((holder, i) => kibar(holder, holder.querySelector('img'), { cara: 'tirai', sisi: i ? 1 : -1, kuat: 1, diam }));

  // The name of a guest who is coming goes up the mast, and it waits until the guest can see the ship.
  const flag = page.querySelector('.ws-ular'), form = page.querySelector('#rsvp-form');
  if (flag && form) {
    const cloth = kibar(flag, flag.querySelector('img'), { kuat: 1, diam, tulisan: { x: .47, y: .47, lebar: .64, besar: .3, huruf: 'Fondamento', warna: '#8c1450' } }), label = flag.querySelector('b'), OPEN = 'Kami tunggu'; let now = '', timer = 0, seen = false;
    const write = text => { now = text; label.textContent = text; cloth.tulis(text); }; write(OPEN); document.fonts.load('40px Fondamento').then(() => cloth.tulis(now)).catch(() => {});
    const wanted = () => { const name = form.elements.name.value.trim().replace(/\s+/g, ' ').slice(0, 40); return form.elements.attendance.value === 'yes' && name ? name : OPEN; };
    const hoist = () => { if (timer || !seen || wanted() === now) return; if (diam()) { write(wanted()); return; } timer = setTimeout(() => { flag.dataset.turun = ''; timer = setTimeout(() => { write(wanted()); delete flag.dataset.turun; cloth.angin(1400); timer = setTimeout(() => { timer = 0; hoist(); }, 1200); }, 1050); }, 350); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; hoist(); }, { threshold: .9 }).observe(flag.closest('.ws-tambat')?.querySelector('.ws-tiang-bendera') || flag); form.addEventListener('change', hoist);
  }

  // The scroll always comes to rest on the chapter being read.
  const scroll = page.querySelector('.ws-lontar'), chapters = [...page.querySelectorAll('.gl-babak li')];
  if (scroll && chapters.length) {
    let frame = 0; const turn = () => { frame = 0; scroll.style.setProperty('--babak', Math.max(0, chapters.filter(li => li.getBoundingClientRect().top < innerHeight * .6).length - 1)); };
    addEventListener('scroll', () => { frame ||= requestAnimationFrame(turn); }, { passive: true }); turn();
  }
}

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari itu',
    hadir: ['Bisa datang?', 'Kalau bisa, namamu kami kibarkan di tiang pinisi.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Seperti di malam mappacci, setiap doa menaruh selembar daun di atas nampan.'], penutup: 'Kurru sumange’',
  },
  latar: { ...Object.fromEntries(['hitung', 'acara'].map(key => [key, `<img src="${FOLDER}latar-malam.webp" alt="" loading="lazy"/>`])), penutup: `<img src="${FOLDER}latar-senja.webp" alt="" loading="lazy"/>` },
  kain: { kolom: TEMPAT.length, baris: 1, batas: TEMPAT.length, bunga: daun },
  gambar: sutra, siapkan, lamaBuka: 3400, tundaNama: 2250, pukul, hidup,
  // The wind takes the curtains.
  buka: () => tirai.forEach((cloth, i) => { cloth.angin(1500); setTimeout(() => cloth.buka(1350), 420 + i * 130); }),
  tutup: () => tirai.forEach(cloth => cloth.tutup()),
  ganti: (slide, by) => { void terbang(slide.closest('.gl-layar'), slide.querySelector('img'), by); },
  hiasan: {
    // The walasuji stands on the beach. Its curtains are closed, and the names hang before them on a cloth of silk.
    sampul: () => `<div class="ws-depan"><div class="ws-pandang" aria-hidden="true"><img class="gl-tanah" src="${FOLDER}latar-pagi.webp" alt=""/></div>${hias('ws-garis ws-jauh', k('matahari', { x: 80, b: 121, w: 24, segera: true, lama: 2000 }), k('awan', { x: 14, b: 128, w: 44, masuk: 'geser', gerak: 'hanyut', segera: true }), k('karst', { b: 23, w: 150, segera: true, lama: 2000 }), k('kapal', { x: 50, b: 16, w: 41, masuk: 'diam', segera: true, cls: 'ws-menanti' }), k('ombak', { b: -9, w: 150, segera: true, lama: 2000 }))}<div class="ws-tirai" aria-hidden="true"><span>${gambar('sarung-kiri').replace(' loading="lazy"', '')}</span><span>${gambar('sarung-kanan').replace(' loading="lazy"', '')}</span></div>${hias('ws-garis ws-gapura', k('gerbang', { x: 50, b: 0, w: 100, lama: 2300, segera: true }), k('nama', { x: 50, b: 36, w: 67, lama: 1900, segera: true, cls: 'ws-nama' }))}<div class="ws-pasir" aria-hidden="true"></div>${hias('ws-garis ws-muka', k('payung-merah', { x: 3, b: -5, w: 32, masuk: 'payung', gerak: 'ayun', segera: true, setelah: '.k-gerbang', cls: 'k-kiri' }), k('payung-kuning', { x: 97, b: -5, w: 32, masuk: 'payung', gerak: 'ayun', segera: true, setelah: '.k-gerbang', cls: 'k-kanan' }), k('sudut', { x: 10, b: -13, w: 39, segera: true, cls: 'k-kiri' }), k('sudut', { x: 90, b: -13, w: 39, cermin: true, segera: true, cls: 'k-kanan' }))}<div class="ws-hembus" aria-hidden="true">${hembus}</div></div>${jarum}`,
    salam: '<p class="ws-salam" data-masuk="naik" lang="mak">Salamakki’ battu mae</p>',
    pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${FOLDER}latar-pagi.webp" alt=""/>${k('matahari', { x: 80, b: 99, w: 30, lapis: -13, gerak: 'hanyut' })}${k('awan', { x: 14, b: 111, w: 48, masuk: 'geser', gerak: 'hanyut', lapis: 9 })}${k('awan-kecil', { x: 60, b: 124, w: 34, masuk: 'geser', gerak: 'hanyut', lapis: 6, cermin: true })}${k('karst', { b: 66, w: 150, lapis: 5, lama: 2500 })}${k('nipah', { b: 52, w: 150, lapis: 3.5, lama: 2400 })}${k('ombak', { b: 30, w: 150, lapis: 1.5, lama: 2000 })}${k('lambung', { x: 50, b: 28, w: 99, lama: 2100, gerak: 'laut', lapis: 0, isi: layar, cls: 'ws-kapal' })}${k('buih', { b: 13, w: 150, lapis: -2, lama: 2300, gerak: 'arus' })}${k('ombak', { b: -10, w: 150, lapis: -5, lama: 2300, cermin: true, cls: 'ws-ombak-depan' })}${k('sudut', { x: 19, b: -5, w: 56, saat: .05, lapis: -11 })}${k('sudut', { x: 81, b: -5, w: 56, cermin: true, saat: .09, lapis: -11 })}${kupu('kuning', { x: 13, b: 26, w: 15, dari: 1, saat: .14, setelah: '.k-sudut' })}${kupu('putih', { x: 88.5, b: 26, w: 13, dari: -1, saat: .2, setelah: '.k-sudut' })}${bunga('palem', 42, { b: 0 }, 17, { saat: .26, setelah: '.k-sudut', putar: -20, lapis: -13 })}${bunga('palem', 58, { b: 0 }, 17, { saat: .29, setelah: '.k-sudut', putar: 20, cermin: true, lapis: -13 })}${bunga('anggrek', 50, { b: 0 }, 19, { saat: .32, setelah: '.k-sudut', lapis: -14 })}${bunga('kamboja', 39.5, { b: -4 }, 12, { saat: .35, setelah: '.k-sudut', lapis: -14 })}${bunga('cempaka', 61, { b: -4 }, 13, { saat: .37, setelah: '.k-sudut', lapis: -14, cermin: true })}</div>`,
    ayat: '<span class="gl-ayat-bunga ws-ayat" aria-hidden="true"></span>',
    atap: hias('gl-atap ws-atap', pita('manik', { t: 0 })),
    bingkai: (name, photo) => BINGKAI[name](photo),
    bawahNama: person => { const text = lontara(person.fullName); return text ? `<p class="ws-aksara" lang="bug" aria-hidden="true" data-masuk="tulis">${text}</p>` : ''; },
    dan: hias('ws-sepasang', k('kupu-kuning-naik', { x: 24, b: 1, w: 23, masuk: 'kupu', gerak: 'kepak' }), k('kupu-hijau-naik', { x: 76, b: 0, w: 23, masuk: 'kupu', gerak: 'kepak', cls: 'ws-kiri' })),
    atasCerita: GULUNGAN,
    ranting: i => { const [a, b, c, d] = BABAK[i % BABAK.length], side = i % 2, X = x => side ? 100 - x : x; return `${i ? `<div class="gl-cecek${side ? '' : ' gl-cecek-balik'}" aria-hidden="true" data-masuk="turun"><svg viewBox="0 0 100 26"><path d="M24 -2C24 14 78 8 78 28"/></svg></div>` : ''}${hias('gl-ranting', bunga(d, X(81), { t: 9 }, 16, { putar: side ? 60 : -60 }), bunga('pakis', X(95), { t: 17 }, 17, { cermin: !side, putar: side ? -30 : 30 }), bunga('sirih', X(95), { t: -5 }, 13, { cermin: !side, putar: side ? -24 : 24 }), bunga(a, X(88), { t: 3 }, 20), bunga(b, X(94), { t: 18 }, 15), bunga(c, X(82.5), { t: 19 }, 13), bunga('ranting-anggrek', X(88), { t: 27 }, 13))}`; },
    layar: hias('gl-tirai-janur ws-umbul', pita('umbul', { t: -.6, w: 112 })),
    hitung: hias('ws-langit', k('bulan', { x: 86, t: 17, w: 17, lama: 1900 })),
    angka: PANJI,
    acara: i => ACARA[i % ACARA.length](),
    hadir: hias('gl-meja ws-lentera', k('lentera-merah', { x: 12, t: 7, w: 14, masuk: 'jatuh', gerak: 'gantung', setelah: '.k-kisi' }), k('lentera-kuning', { x: 31, t: 8, w: 17, masuk: 'jatuh', gerak: 'gantung', setelah: '.k-kisi' }), k('lentera-kuning', { x: 69, t: 8, w: 17, masuk: 'jatuh', gerak: 'gantung', setelah: '.k-kisi' }), k('lentera-merah', { x: 88, t: 7, w: 14, masuk: 'jatuh', gerak: 'gantung', setelah: '.k-kisi' }), pita('kisi', { t: -2 })),
    bawahHadir: `<div class="ws-pelabuhan" aria-hidden="true">${hias('ws-tambat', k('ombak', { b: 14, w: 150 }), k('kapal', { x: 44, b: 20, w: 86, lama: 2600, gerak: 'laut', setelah: '.k-ombak', isi: `<span class="ws-tiang-bendera"><span class="ws-ular">${gambar('ular-ular').replace(' loading="lazy"', '')}<b></b></span></span>` }), k('buih', { b: 4, w: 150, gerak: 'arus' }), pita('pinggir', { b: 0, cls: 'ws-dermaga' }))}</div>`,
    hadiah: hias('gl-meja ws-seserahan', k('peti', { x: 77, b: 8, w: 40, setelah: '.k-pinggir' }), k('tumpuk', { x: 32, b: 8, w: 54, setelah: '.k-pinggir' }), bunga('anggrek', 57, { b: 6 }, 14, { setelah: '.k-peti' }), bunga('melati', 64, { b: 5 }, 10, { setelah: '.k-peti' }), pita('pinggir', { b: 0 })),
    atasUcapan: hias('ws-pacci', k('daun-pisang', { x: 20, b: 8, w: 11, putar: -10, setelah: '.k-pinggir' }), k('ranting-pacci', { x: 85, b: 8, w: 25, setelah: '.k-pinggir' }), k('bantal', { x: 50, b: 8, w: 62, setelah: '.k-pinggir' }), pita('pinggir', { b: 0 })),
    kainAtas: hias('ws-nampan', k('nampan', { x: 50, b: 0, w: 92, lama: 2500 }), k('pacci', { x: 50, b: 33.5, w: 27, setelah: '.k-nampan' }), k('lilin', { x: 4, b: -3, w: 17, cls: 'ws-lilin', gerak: 'nyala' }), k('lilin', { x: 96, b: -3, w: 17, cls: 'ws-lilin', gerak: 'nyala' })),
    penutup: hias('gl-pentas ws-pulang', `<span class="ws-berlayar" data-masuk="berlayar" data-lama="16000">${gambar('kapal')}</span>`, k('sampan', { x: 82, b: 22, w: 34, gerak: 'laut', lama: 2200 }), k('buih', { b: 6, w: 150, gerak: 'arus', cls: 'ws-senja' }), k('untai', { x: 50, b: -4, w: 104, lama: 2500 }), kupu('putih', { x: 33, b: 37, w: 12, dari: 1, setelah: '.k-untai' })),
    kaki: { mempelai: kaki('pinggir'), cerita: kaki('kembang'), galeri: kaki('manik'), acara: '', hadiah: kaki('pinggir'), ucapan: kaki('kembang') },
  },
};
