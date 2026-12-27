import { ATLAS } from './suntiang-atlas.js';
import { alatDari } from './gulir.js';

// Suntiang: a Minangkabau wedding woven like a songket of Pandai Sikek, under the golden headdress it is named after.
// This file only arranges the pieces and holds the words; how they enter, scroll and change lives in src/gulir.js.
const FOLDER = '/assets/suntiang/', { k, hias, bunga, burung } = alatDari(FOLDER, ATLAS);
// A strip laid twice, mirrored in the middle, so that a beam or a border can be thin and still reach both edges.
const pita = (name, at, more = {}) => [12, 88].map((x, i) => k(name, { x, w: 76.4, cermin: i === 1, masuk: 'bentang', ...at, ...more })).join('');
const kaki = (name, b = 0) => hias(`gl-kaki st-kaki-${name}`, pita(name, { b }));
const palang = b => pita('ukiran', { b });

/**
 * The suntiang itself, put together flower by flower the way it is worn: small bungo sarunai below, bungo gadang above
 * them, and the kambang goyang that tremble along the top. Measures are hundredths of the page width around its centre.
 */
const CINCIN = [['goyang', 45.5, 56, 21, 78, 8.6], ['kipas', 44, 54.5, 15, 80, 11.8], ['gadang', 38.5, 48.8, 13, 82, 13.2], ['ketek', 33.8, 44, 17, 84, 8.4]];
const tajuk = ({ b, x = 50, skala = 1, setelah, lengkap = false }) => {
  const flower = (name, dx, dy, w, turn, wait, more = '') => `<i class="st-kembang st-${name}" style="--dx:${dx.toFixed(1)};--dy:${dy.toFixed(1)};--w:${w};--a:${turn.toFixed(1)}deg;--d:${Math.round(wait)}ms${more}"></i>`;
  const rings = CINCIN.map(([name, rx, ry, many, span, w], ring) => Array.from({ length: many }, (_, i) => { const turn = -span + 2 * span * i / (many - 1), t = turn * Math.PI / 180; return flower(name, rx * Math.sin(t), -ry * Math.cos(t), w, turn, (3 - ring) * 430 + Math.abs(turn) * 9.5); }).join('')).join('');
  const sides = !lengkap ? '' : [-1, 1].map(side => [[35.2, 8.4], [40.8, 9.6], [46.2, 8]].map(([dx, w], i) => flower('jurai', side * dx, -6 + i % 2, w, 0, 1900 + i * 130)).join('') + flower('rama', side * 40.8, -4, 19, side * 8, 1780)).join('');
  return `<span class="st-tajuk" data-masuk="tajuk" data-lama="3000"${setelah ? ` data-setelah="${setelah}"` : ''} style="--x:${x};--b:${b};--skala:${skala}"><span>${rings}${sides}</span></span>`;
};

const BINGKAI = {
  // The two of them, in a carved frame with the horns of a rumah gadang.
  berdua: photo => hias('gl-bingkai gl-bingkai-persegi', k('persegi', { b: 5, w: 88, isi: photo, lama: 2700 }), k('hamparan', { x: 50, b: -3, w: 90, lama: 2300, setelah: '.k-persegi' }), burung({ x: 27, b: 112.6, w: 15, dari: 1, setelah: '.k-persegi' }), burung({ x: 73, b: 112.6, w: 15, dari: -1, setelah: '.k-persegi' })),
  // Her frame wears the suntiang, his the saluak.
  pertama: photo => hias('gl-bingkai gl-bingkai-oval st-bertajuk', tajuk({ b: 43, setelah: '.k-oval', skala: .95, lengkap: true }), k('oval', { b: 4, w: 58.6, isi: photo, lama: 2400 }), `<span class="st-tajuk st-puncak" data-masuk="tajuk" data-setelah=".st-tajuk" style="--x:50;--b:43;--skala:.95"><span>${[-1, 1].map(side => `<i class="st-kembang st-merak${side > 0 ? ' st-balik' : ''}" style="--dx:${side * 9.6};--dy:-43.4;--w:15.8;--a:0deg;--d:0ms"></i>`).join('')}<i class="st-kembang st-gadang" style="--dx:0;--dy:-41;--w:13.6;--a:0deg;--d:260ms"></i></span></span>`,
    k('sudut', { x: 17, b: -6, w: 36, lama: 1900, setelah: '.k-oval' }), k('sudut', { x: 83, b: -6, w: 36, cermin: true, lama: 1900, setelah: '.k-oval' }), bunga('cempaka', 50, { b: 1 }, 12, { setelah: '.k-sudut' }), bunga('mawar', 43, { b: -5 }, 15, { setelah: '.k-sudut' }), bunga('mawar-gading', 57, { b: -5 }, 15, { setelah: '.k-sudut' }), bunga('melati', 50, { b: -6 }, 9, { setelah: '.k-sudut' })),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval st-saluak', k('oval', { b: 4, w: 72, isi: photo, lama: 2400 }), k('sudut', { x: 78, b: -5, w: 46, cermin: true, setelah: '.k-oval' }), k('sudut', { x: 17, b: -5, w: 35, lama: 1900, setelah: '.k-oval' }), k('saluak', { x: 50, t: -.5, w: 43, lama: 2200, setelah: '.k-oval' }), bunga('kenanga', 47, { b: -4 }, 14, { putar: 12, setelah: '.k-sudut' }), bunga('mawar', 38, { b: -5 }, 15, { setelah: '.k-sudut' }), bunga('melati', 31, { b: -5 }, 9, { setelah: '.k-sudut' }), bunga('melati', 53, { b: -5 }, 8, { setelah: '.k-sudut' })),
};

const BABAK = [['mawar', 'cempaka', 'kembang-emas'], ['mawar-gading', 'kenanga', 'mawar'], ['kembang-emas', 'mawar', 'cempaka']];

const ACARA = [
  // Akad: the carano stands ready under yellow umbrellas, and the cloth that covers it is drawn aside.
  () => hias('gl-pentas st-carano', k('marawa', { x: 8, b: 1.5, w: 23, gerak: 'kibar', setelah: '.k-kembang' }), k('marawa', { x: 92, b: 1.5, w: 23, cermin: true, gerak: 'kibar', setelah: '.k-kembang' }), k('payuang', { x: 27, b: 7, w: 50, gerak: 'ayun', setelah: '.k-kembang' }), k('payuang', { x: 73, b: 7, w: 50, gerak: 'ayun', cermin: true, setelah: '.k-kembang' }), k('carano', { x: 50, b: 6, w: 38, setelah: '.k-kembang' }), k('dalamak', { x: 50, b: 27, w: 47, masuk: 'singkap', lama: 3600, setelah: '.k-carano' }), pita('kembang', { b: -1 })),
  // Resepsi: three dancers of the tari piring greet the guests, a plate on every hand.
  () => hias('gl-pentas st-piring', k('penari-kiri', { x: 21.5, b: 4.5, w: 41, gerak: 'tari', setelah: '.k-kembang' }), k('penari-kanan', { x: 81, b: 4.5, w: 36, gerak: 'tari', setelah: '.k-kembang' }), k('penari-tengah', { x: 51.5, b: 3, w: 42, gerak: 'tari', setelah: '.k-kembang' }), pita('kembang', { b: -1 })),
];

// Four talempong stand in their rack, each above its own number. The mallet strikes the one whose number changed.
const LETAK = { days: 18.4, hours: 39.5, minutes: 60.5, seconds: 81.6 };
const TALEMPONG = hias('st-talempong', k('rak', { x: 50, b: 0, w: 104, lama: 2300 }), ...Object.entries(LETAK).map(([ikut, x]) => k('talempong', { x, b: 11.2, w: 19.4, lama: 1500, ikut, setelah: '.k-rak' })), k('rak-depan', { x: 50, b: 0, w: 104, masuk: 'diam', setelah: '.k-talempong' }), k('pemukul', { x: LETAK.seconds + 10.8, b: 23, w: 31, masuk: 'geser', cls: 'st-pemukul', setelah: '.k-rak-depan' }));
function pukul(el, body) {
  const stick = el.parentElement.querySelector('.k-pemukul'), unit = getComputedStyle(el).width, step = parseFloat(unit) / 19.4, far = (LETAK[el.dataset.ikut] - LETAK.seconds) * step, away = far ? 330 : 0;
  if (stick?.classList.contains('jadi')) stick.querySelector('.k-gerak').animate([...(away ? [{ transform: 'none' }] : []), { transform: `translateX(${far}px) rotate(9deg)` }, { transform: `translateX(${far}px) rotate(11deg)` }, { transform: `translateX(${far}px) rotate(-1.2deg)` }, { transform: `translateX(${far}px) rotate(5deg)` }, { transform: 'none' }], { duration: 420 + away * 2, easing: 'ease-in-out' });
  body.animate([{ transform: 'none' }, { transform: 'translateY(4.5%) scale(1.02,.96)' }, { transform: 'translateY(-1.6%)' }, { transform: 'none' }], { duration: 340, delay: 230 + away, easing: 'ease-out' });
  body.classList.remove('st-bunyi'); void body.offsetWidth; body.style.setProperty('--tunda', `${240 + away}ms`); body.classList.add('st-bunyi');
}

const turak = '<svg class="gl-canting st-turak" viewBox="0 0 80 30" aria-hidden="true"><path d="M1 15C14 3 27 1 40 1s26 2 39 14C66 27 53 29 40 29S14 27 1 15Z" fill="#7a3b1c"/><path d="M1 15C14 5 27 3 40 3s26 2 39 12C66 8 53 6.500 40 6.500S14 8 1 15Z" fill="#a9622f"/><rect x="21" y="9.500" width="38" height="11" rx="5.500" fill="#3f1a0e"/><path d="M24 15h32" stroke="#f0c665" stroke-width="7" stroke-linecap="round"/><path d="M27 11.700v6.600M31 11.500v7M35 11.500v7M39 11.500v7M43 11.500v7M47 11.500v7M51 11.500v7" stroke="#b9832b" stroke-width="1"/></svg>';

const anakItiak = [['itiak-1', 'itiak-2', 25], ['itiak-2', 'itiak-1', 23], ['anak-itiak', '', 13], ['anak-itiak', '', 12.4], ['itiak-1', 'itiak-2', 24], ['anak-itiak', '', 12.8]];

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari itu',
    hadir: ['Bisa datang?', 'Di makan bajamba, semua duduk melingkari satu dulang. Kabari kami, supaya tempatmu siap.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Setiap ucapan menenun satu motif emas di songket ini.'], penutup: 'Tarimo kasih',
  },
  latar: Object.fromEntries(['hitung', 'acara', 'penutup'].map(key => [key, `<img src="${FOLDER}latar-malam.webp" alt="" loading="lazy"/>`])),
  kain: { kolom: 6, baris: 4, bunga: '<i></i>' },
  pukul,
  hiasan: {
    // The pelaminan: a rumah gadang between two curtains, the suntiang opening behind its roof, a songket in front with the names.
    sampul: () => `<div class="st-pelaminan" aria-hidden="true"><div class="st-langit"></div>${hias('st-panggung', tajuk({ b: 15, skala: .93, setelah: '.k-rumah' }), k('rumah', { x: 50, b: 6, w: 66, lama: 2700, segera: true }))}<div class="st-tabir st-tabir-kiri"></div><div class="st-tabir st-tabir-kanan"></div>${hias('st-lidah', k('lidah', { x: 50, t: -1, w: 132, masuk: 'jatuh', gerak: 'gantung', segera: true }))}</div><div class="st-songket" aria-hidden="true">${hias('st-ambang', pita('tenun', { t: 7 }, { segera: true }), pita('kembang', { t: 0 }, { segera: true }))}<i class="st-sisi"></i></div>${turak}`,
    salam: '<p class="st-salam" data-masuk="naik" lang="min">Salamaik datang</p>',
    pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${FOLDER}latar-pagi.webp" alt=""/>${k('matahari', { x: 76, b: 79, w: 36, lapis: -13, lama: 2300 })}${k('awan', { x: 16, b: 112, w: 52, masuk: 'geser', gerak: 'hanyut', lapis: 9 })}${k('awan-kecil', { x: 92, b: 99, w: 38, masuk: 'geser', gerak: 'hanyut', lapis: 6, cermin: true })}${k('gunung', { b: 61, w: 170, lapis: 5, lama: 2300 })}${k('ngarai', { b: 42, w: 170, lapis: 3, lama: 2300 })}${k('hutan', { b: 27, w: 176, lapis: 2, lama: 2200 })}<i class="gl-kabut"></i>${k('sawah', { b: -6, w: 170, lapis: 0, lama: 2200 })}${k('rumah', { b: 17, w: 88, lama: 2800, setelah: '.k-sawah' })}${k('rangkiang', { x: 10, b: 8, w: 24, lama: 2200, setelah: '.k-sawah' })}${k('rangkiang', { x: 90, b: 8, w: 24, lama: 2200, cermin: true, setelah: '.k-sawah' })}${k('sudut', { x: 22, b: -5, w: 56, saat: .04, lapis: -11 })}${k('sudut', { x: 78, b: -5, w: 56, cermin: true, saat: .08, lapis: -11 })}${burung({ x: 36.5, b: 54.6, w: 12, dari: 1, saat: .14, setelah: '.k-rumah' })}${burung({ x: 63.5, b: 54.6, w: 12, dari: -1, saat: .2, setelah: '.k-rumah' })}${bunga('puding', 41, { b: 0 }, 17, { saat: .26, setelah: '.k-sudut', putar: -62, lapis: -13 })}${bunga('puding', 59, { b: 0 }, 17, { saat: .29, setelah: '.k-sudut', putar: 62, cermin: true, lapis: -13 })}${bunga('mawar-gading', 50, { b: -1 }, 17, { saat: .32, setelah: '.k-sudut', lapis: -14 })}${bunga('kembang-emas', 39, { b: -4 }, 11, { saat: .35, setelah: '.k-sudut', lapis: -14 })}${bunga('melati', 61, { b: -4 }, 11, { saat: .37, setelah: '.k-sudut', lapis: -14, cermin: true })}</div>`,
    ayat: '<span class="gl-ayat-bunga st-ayat" aria-hidden="true"></span>',
    atap: hias('gl-atap st-atap', k('lidah', { t: 5.6, w: 132, masuk: 'jatuh', gerak: 'gantung' }), pita('ukiran', { t: 0 })),
    bingkai: (name, photo) => BINGKAI[name](photo),
    ranting: i => { const [a, b, c] = BABAK[i % BABAK.length], side = i % 2, X = x => side ? 100 - x : x; return `${i ? `<div class="gl-cecek${side ? '' : ' gl-cecek-balik'}" aria-hidden="true" data-masuk="turun"><svg viewBox="0 0 100 26"><path d="M24 -2C24 14 78 8 78 28"/></svg></div>` : ''}${hias('gl-ranting', bunga('sirih', X(81), { t: 13 }, 13, { putar: side ? -118 : 118 }), bunga('puding', X(95), { t: 14 }, 20, { cermin: !side, putar: side ? 62 : -62 }), bunga('pakis', X(94), { t: -4 }, 8, { cermin: !side, putar: side ? -22 : 22 }), bunga(a, X(87), { t: 3 }, 21), bunga(b, X(93), { t: 18 }, 15), bunga(c, X(82.5), { t: 19 }, 11.5), bunga('melati', X(88), { t: 28 }, 9))}`; },
    layar: hias('gl-tirai-janur', k('lidah', { t: 5, w: 132, masuk: 'jatuh', gerak: 'gantung' }), pita('ukiran', { t: -1.4 }), pita('ukiran', { b: -4.4 })),
    angka: TALEMPONG,
    acara: i => ACARA[i % ACARA.length](),
    hadir: hias('gl-meja st-bajamba', k('cerek', { x: 11.5, b: 6.4, w: 22, setelah: '.k-ukiran' }), k('dulang', { x: 46, b: 6.4, w: 54, lama: 2200, setelah: '.k-ukiran' }), k('tudung', { x: 46, b: 20.5, w: 53, masuk: 'singkap', lama: 3600, setelah: '.k-dulang' }), palang(0)),
    hadiah: hias('gl-meja', k('songket', { x: 30, b: 6.6, w: 46, setelah: '.k-ukiran' }), k('kampia', { x: 81, b: 6.6, w: 34, setelah: '.k-ukiran' }), k('peti', { x: 31, b: 29, w: 34, setelah: '.k-songket' }), bunga('cempaka', 59, { b: 6 }, 14, { setelah: '.k-kampia', putar: 8 }), bunga('mawar', 56, { b: 5.6 }, 10, { putar: -10, setelah: '.k-kampia' }), palang(0)),
    kainAtas: hias('st-gulungan', pita('ukiran', { t: 0 })),
    penutup: hias('gl-pentas st-patang', k('rangkiang', { x: 88, b: 8, w: 25, cermin: true, setelah: '.k-kembang' }), k('rumah', { x: 42, b: 7, w: 84, lama: 2700, setelah: '.k-kembang', cls: 'k-menyala' }), `<span class="st-itiak" data-masuk="pulang" data-setelah=".k-kembang"><span>${anakItiak.map(([a, b, w]) => `<i style="--w:${w}"><img src="${FOLDER}${a}.webp" alt="" loading="lazy"/>${b ? `<img src="${FOLDER}${b}.webp" alt="" loading="lazy"/>` : ''}</i>`).join('')}</span></span>`, pita('kembang', { b: -1 })),
    kaki: { mempelai: kaki('tenun'), cerita: kaki('tenun'), galeri: kaki('ukiran'), acara: kaki('kembang'), hadiah: kaki('tenun'), ucapan: kaki('ukiran') },
  },
};
