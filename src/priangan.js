import { ATLAS } from './priangan-atlas.js';
import { alatDari } from './gulir.js';

// Priangan: a Sundanese wedding embroidered on tea-green cloth and locked by a pair of kujang. This file only
// arranges the pieces and holds the words; how they enter, scroll and change lives in src/gulir.js.
const FOLDER = '/assets/priangan/', { k, hias, bunga, burung } = alatDari(FOLDER, ATLAS);
// A strip laid twice, mirrored in the middle, so that a pole or a border can be thin and still reach both edges.
const pita = (name, at, more = {}) => [12, 88].map((x, i) => k(name, { x, w: 76.4, cermin: i === 1, masuk: 'bentang', ...at, ...more })).join('');
const setangkai = (side, ...list) => list.map(([name, x, at, w, putar = 0, setelah]) => bunga(name, side < 0 ? x : 100 - x, at, w, { putar: side < 0 ? putar : -putar, cermin: side > 0, setelah, segera: true })).join('');

const kaki = name => hias(`gl-kaki pr-kaki-${name}`, pita(name, { b: 0 }));
const palang = b => pita('ikatan', { b });

const BINGKAI = {
  // The two of them, in woven bamboo with a garland of flowers at its foot.
  berdua: photo => hias('gl-bingkai gl-bingkai-persegi', k('persegi', { b: 8, w: 106, isi: photo, lama: 2700 }), k('hamparan', { x: 50, b: -3, w: 88, lama: 2300, setelah: '.k-persegi' }), burung({ x: 20, t: -10.6, w: 17, dari: 1, setelah: '.k-persegi' }), burung({ x: 80, t: -10.2, w: 17, dari: -1, menoleh: true, setelah: '.k-persegi' })),
  // Her frame wears the siger with a strand of jasmine, his the bendo.
  pertama: photo => hias('gl-bingkai gl-bingkai-oval pr-bertajuk', k('oval', { b: 4, w: 72, isi: photo, lama: 2400 }), k('sudut', { x: 25, b: -4, w: 47 }), k('siger', { x: 50, t: 0, w: 40, lama: 2300, setelah: '.k-oval' }), bunga('daun', 86, { b: 9 }, 15, { putar: 28, setelah: '.k-oval' }), bunga('sedap-malam', 78, { b: 11 }, 14, { putar: 24, setelah: '.k-oval' }), bunga('mawar', 74, { b: 3 }, 17, { setelah: '.k-oval' }), bunga('melati', 87, { b: 1 }, 11, { setelah: '.k-oval' }), bunga('melati', 62, { b: -2 }, 10, { putar: 12, setelah: '.k-oval' })),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval pr-bertajuk', k('oval', { b: 4, w: 72, isi: photo, lama: 2400 }), k('sudut', { x: 75, b: -4, w: 47, cermin: true }), k('bendo', { x: 50, t: 9, w: 41, lama: 2200, setelah: '.k-oval' }), bunga('bambu', 15, { b: 10 }, 21, { putar: -24, cermin: true, setelah: '.k-oval' }), bunga('merakan', 22, { b: 6 }, 18, { putar: -20, setelah: '.k-oval' }), bunga('anggrek', 28, { b: 1 }, 17, { putar: -6, setelah: '.k-oval' }), bunga('kembang-teh', 13, { b: 0 }, 12, { putar: -14, setelah: '.k-oval' }), k('bros', { x: 42, b: -3, w: 7, masuk: 'jatuh', putar: 14, setelah: '.k-oval' })),
};

const BABAK = [['merakan', 'melati', 'pucuk-teh'], ['pakis', 'anggrek', 'kembang-teh'], ['sedap-malam', 'mawar', 'melati']];

const ACARA = [
  // Akad: paper umbrellas. One lies open on its rim and turns slowly, two stand beside it in the flowers.
  () => hias('gl-pentas pr-payung', k('payung-tegak', { x: 15, b: 7, w: 50, putar: -7, lama: 2300, setelah: '.k-kembang' }), k('payung-tegak', { x: 85, b: 7, w: 50, putar: 7, cermin: true, lama: 2300, setelah: '.k-kembang' }), k('payung', { x: 50, b: 6, w: 66, masuk: 'buka', gerak: 'putar', lama: 2400, setelah: '.k-kembang' }), pita('kembang', { b: -1 }), k('hamparan', { x: 50, b: -2, w: 78, lama: 2200, setelah: '.k-payung' })),
  // Resepsi: Ki Lengser walks in first, his party behind him, to fetch the guests.
  () => hias('gl-pentas pr-lengser', k('panayung', { x: 20.5, b: 5, w: 38, masuk: 'jalan', gerak: 'ayun', setelah: '.k-kembang', lama: 3400 }), k('pagar-ayu', { x: 50, b: 4.5, w: 25, masuk: 'jalan', gerak: 'ayun', setelah: '.k-kembang', lama: 3400 }), k('lengser', { x: 79, b: 3.5, w: 26, masuk: 'jalan', gerak: 'ayun', setelah: '.k-kembang', lama: 3400 }), pita('kembang', { b: -1 })),
];

// The four angklung hang above their own number; each one shakes when that number changes.
const ANGKLUNG = ['days', 'hours', 'minutes', 'seconds'].map((ikut, i) => k('angklung', { x: 17.6 + i * 21.6, t: 5.2, w: 20.8, lama: 1900, ikut, setelah: '.k-ikatan' }));
const jarum = '<svg class="gl-canting pr-jarum" viewBox="0 0 60 60" aria-hidden="true"><path d="M45.5 14.5C58 4 62 22 50 27S36 42 48 50" fill="none" stroke="#fffaf0" stroke-width="1.3" stroke-linecap="round"/><path d="M2 58 45.2 11.6Q47.6 9.7 48.9 11.100T48 14.800Z" fill="#e9eeec"/><path d="M2 58 48 14.800Q49.5 13.2 48.9 11.100Z" fill="#8f9b98"/><path d="m44.4 15.6 2.3-2.5" stroke="#33473a" stroke-width="1.1" stroke-linecap="round"/></svg>';

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari itu',
    hadir: ['Bisa datang?', 'Kabari kami, supaya tempatmu siap.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Di pernikahan Sunda, sawer adalah taburan doa. Setiap ucapan menjatuhkan satu saweran ke kain ini.'], penutup: 'Hatur nuhun',
  },
  latar: Object.fromEntries(['hitung', 'acara', 'penutup'].map(key => [key, `<img src="${FOLDER}latar-malam.webp" alt="" loading="lazy"/>`])),
  kain: { kolom: 6, baris: 4, bunga: '<i></i>' },
  hiasan: {
    // Two sheets meet in the middle. Each carries one kujang; their hooks touch and keep the cloth closed.
    sampul: () => [-1, 1].map(side => `<div class="pr-lembar pr-lembar-${side < 0 ? 'kiri' : 'kanan'}" aria-hidden="true"><i class="pr-tepi"></i><i class="pr-tali"></i>${hias('pr-kunci', k('kujang', { x: side < 0 ? 40.4 : 59.6, t: 0, w: 19.4, putar: side < 0 ? -9 : 9, cermin: side > 0, lama: 2700, segera: true, cls: 'pr-kilau' }), setangkai(side, ['sedap-malam', 29, { t: 60 }, 9, -48, '.k-kujang'], ['merakan', 32, { t: 63 }, 14, -22, '.k-kujang'], ['anggrek', 40, { t: 70 }, 13.5, -8, '.k-kujang'], ['melati', 30.5, { t: 74 }, 8.5, 0, '.k-kujang'], ['melati', 46.6, { t: 76 }, 7, 0, '.k-kujang']))}</div>`).join('') + jarum,
    salam: '<p class="gl-aksara" title="Wilujeng sumping" data-masuk="naik"><span lang="su-Sund" aria-hidden="true">ᮝᮤᮜᮥᮏᮨᮀ ᮞᮥᮙ᮪ᮕᮤᮀ</span><span class="gl-senyap" lang="su">Wilujeng sumping</span></p>',
    pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${FOLDER}latar-pembuka.webp" alt=""/>${k('matahari', { x: 26, b: 81, w: 38, lapis: -13, lama: 2300 })}${k('awan', { x: 84, b: 114, w: 54, masuk: 'geser', gerak: 'hanyut', lapis: 9 })}${k('awan-kecil', { x: 9, b: 101, w: 34, masuk: 'geser', gerak: 'hanyut', lapis: 6, cermin: true })}${k('gunung', { b: 67, w: 170, lapis: 5, lama: 2400 })}${k('curug', { x: 94, b: 53, w: 34, lapis: 3, lama: 2200 })}${k('hutan', { b: 43, w: 170, lapis: 2, lama: 2200 })}<i class="gl-kabut"></i>${k('teh', { b: 17, w: 170, lapis: 0, lama: 2200 })}${k('sawah', { b: -5, w: 170, lama: 2300 })}${k('imah', { b: 18, w: 80, lama: 2700, setelah: '.k-sawah' })}${k('sudut', { x: 22, b: -5, w: 56, saat: .04, lapis: -11 })}${k('sudut', { x: 78, b: -5, w: 56, cermin: true, saat: .08, lapis: -11 })}${burung({ x: 31, b: 51.4, w: 11, dari: 1, saat: .14, setelah: '.k-imah' })}${burung({ x: 69, b: 51.4, w: 11, dari: -1, menoleh: true, saat: .2, setelah: '.k-imah' })}${bunga('merakan', 42, { b: 0 }, 17, { saat: .26, setelah: '.k-sudut', putar: -14, lapis: -13 })}${bunga('sedap-malam', 58, { b: 0 }, 11, { saat: .29, setelah: '.k-sudut', putar: 14, lapis: -13 })}${bunga('mawar', 50, { b: -2 }, 16, { saat: .32, setelah: '.k-sudut', lapis: -14 })}${bunga('melati', 39, { b: -4 }, 10, { saat: .35, setelah: '.k-sudut', lapis: -14 })}${bunga('melati', 61, { b: -4 }, 10, { saat: .37, setelah: '.k-sudut', lapis: -14, cermin: true })}</div>`,
    ayat: '<span class="gl-ayat-bunga pr-ayat" aria-hidden="true"></span>',
    atap: hias('gl-atap pr-atap', k('ronce', { x: 5.5, t: 2, w: 7.6, masuk: 'jatuh', gerak: 'gantung' }), k('ronce', { x: 94.5, t: 2, w: 7.6, masuk: 'jatuh', gerak: 'gantung', cermin: true }), k('renda', { t: 3.6, w: 132, masuk: 'jatuh', gerak: 'gantung' }), pita('ikatan', { t: 0 })),
    bingkai: (name, photo) => BINGKAI[name](photo),
    ranting: i => { const [a, b, c] = BABAK[i % BABAK.length], side = i % 2, X = x => side ? 100 - x : x; return `${i ? `<div class="gl-cecek${side ? '' : ' gl-cecek-balik'}" aria-hidden="true" data-masuk="turun"><svg viewBox="0 0 100 26"><path d="M24 -2C24 14 78 8 78 28"/></svg></div>` : ''}${hias('gl-ranting', bunga(a, X(86), { t: 2 }, 23, { cermin: !side, putar: side ? -8 : 8 }), bunga(b, X(88), { t: 27 }, 16), bunga(c, X(91), { t: 45 }, 11, { putar: side ? -12 : 12 }))}`; },
    layar: hias('gl-tirai-janur', k('renda', { t: 1.8, w: 132, masuk: 'jatuh', gerak: 'gantung' }), pita('ikatan', { t: -2 }), pita('ikatan', { b: -2.6 })),
    angka: hias('pr-angklung', pita('ikatan', { t: 5.8 }), ...ANGKLUNG),
    acara: i => ACARA[i % ACARA.length](),
    hadir: hias('gl-meja', k('kendi', { x: 24, b: 5, w: 27, setelah: '.k-ikatan' }), k('telur', { x: 56, b: 4.6, w: 36, setelah: '.k-ikatan' }), k('harupat', { x: 84, b: 4.6, w: 22, setelah: '.k-ikatan' }), bunga('melati', 40.5, { b: 4 }, 9, { setelah: '.k-kendi' }), bunga('kembang-teh', 8, { b: 4.4 }, 12, { putar: -14, setelah: '.k-kendi' }), palang(0)),
    hadiah: hias('gl-meja', k('kotak', { x: 34, b: 4.6, w: 45, setelah: '.k-ikatan' }), k('lipatan', { x: 74, b: 4.8, w: 40, setelah: '.k-ikatan' }), bunga('merakan', 54, { b: 4 }, 16, { setelah: '.k-kotak', putar: 8 }), bunga('melati', 10, { b: 4.4 }, 10, { putar: -10, setelah: '.k-kotak' }), bunga('daun', 93, { b: 4.4 }, 10, { putar: 14, setelah: '.k-lipatan' }), palang(0)),
    atasUcapan: '',
    kainAtas: hias('pr-bokor', k('bokor', { x: 50, b: 0, w: 46, lama: 1700, gerak: 'ayun' })),
    penutup: hias('gl-pentas pr-merak', k('sudut', { x: 21, b: 2, w: 48 }), k('sudut', { x: 79, b: 2, w: 48, cermin: true }), k('merak-kipas', { x: 25.5, b: 5, w: 51, lama: 2700, gerak: 'ngibing', setelah: '.k-kembang' }), k('merak-juntai', { x: 77, b: 4.4, w: 50, lama: 2700, gerak: 'ngibing', setelah: '.k-kembang' }), pita('kembang', { b: -1 }), `<span class="pr-japati" data-masuk="lepas" data-setelah=".k-merak-juntai">${[0, 1, 2, 3].map(() => `<i><img src="${FOLDER}burung-naik.webp" alt="" loading="lazy"/><img src="${FOLDER}burung-turun.webp" alt="" loading="lazy"/></i>`).join('')}</span>`),
    kaki: { mempelai: kaki('kembang'), cerita: kaki('sulur'), galeri: kaki('sulur'), acara: kaki('kembang'), hadiah: kaki('sulur'), ucapan: kaki('sulur') },
  },
};
