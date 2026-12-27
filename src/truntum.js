import { ATLAS } from './truntum-atlas.js';
import { kepingDari } from './gulir.js';

// Truntum: a Javanese wedding drawn as batik. This file only arranges the pieces and holds the words;
// how they enter, scroll and change lives in src/gulir.js, so another adat brings a file like this one.
const FOLDER = '/assets/truntum/', k = kepingDari(FOLDER, ATLAS);
const hias = (cls, ...isi) => `<div class="gl-hias ${cls}" aria-hidden="true">${isi.join('')}</div>`;

/** An oriole that flies in along a curve, folds its wings and perches. `dari` is the side it comes from. */
const burung = ({ x, b, t, w = 15, dari = 1, saat, setelah, menoleh = false }) => `<span class="k k-burung${dari > 0 ? '' : ' k-cermin'}" style="--x:${x};${b !== undefined ? `--b:${b}` : `--t:${t}`};--w:${w};--r:1" data-masuk="terbang"${saat !== undefined ? ` data-saat="${saat}"` : ''}${setelah ? ` data-setelah="${setelah}"` : ''}><span class="k-gerak"><span class="k-isi">${[['naik', ''], ['turun', ''], [menoleh ? 'kiri' : 'kanan', ' data-hinggap']].map(([pose, on]) => `<img src="${FOLDER}burung-${pose}.webp" alt="" class="burung-${pose}"${on} loading="lazy" decoding="async"/>`).join('')}</span></span></span>`;
const bunga = (name, x, at, w, more = {}) => k(name, { x, w, masuk: 'mekar', gerak: 'ayun', ...at, ...more });

const atap = hias('gl-atap', k('janur', { t: 11, w: 146, masuk: 'gores', gerak: 'gantung' }), k('jati', { t: 0, w: 150, masuk: 'gores' }));
const lantai = (b = 0) => k('jati', { b, w: 150, masuk: 'gores' });
const tumpal = hias('gl-kaki', k('tumpal', { b: 0, w: 132, masuk: 'gores' }));
const kebun = hias('gl-kaki', k('bunga', { b: 0, w: 150, masuk: 'gores' }));

const BINGKAI = {
  // The two of them, in the tall carved frame with jasmine draped over it.
  berdua: photo => hias('gl-bingkai gl-bingkai-persegi', k('persegi', { b: 6, w: 88, isi: photo, lama: 2600 }), k('ronce-lengkung', { t: 5, w: 60, masuk: 'jatuh', gerak: 'gantung', setelah: '.k-persegi' }), k('sudut', { x: 25, b: -3, w: 50 }), k('sudut', { x: 75, b: -3, w: 50, cermin: true }), bunga('kenanga', 12, { t: 9 }, 12, { putar: -14, setelah: '.k-persegi' }), bunga('kenanga', 88, { t: 9 }, 12, { putar: 14, setelah: '.k-persegi' }), bunga('magnolia', 50, { b: 0 }, 17, { setelah: '.k-persegi' }), bunga('mawar', 39, { b: -3 }, 12, { putar: -16, setelah: '.k-persegi' }), bunga('mawar', 61, { b: -3 }, 12, { putar: 16, cermin: true, setelah: '.k-persegi' })),
  pertama: photo => hias('gl-bingkai gl-bingkai-oval', k('oval', { b: 4, w: 68, isi: photo, lama: 2400 }), k('sudut', { x: 27, b: -2, w: 48 }), k('medali', { x: 75, t: 19, w: 18 }), k('rumbai', { x: 75, t: 35, w: 8.5, masuk: 'jatuh', gerak: 'gantung', setelah: '.k-medali' }), bunga('ranting-daun', 84, { b: 13 }, 21, { putar: 22, cermin: true, setelah: '.k-oval' }), bunga('mawar-gading', 77, { b: 8 }, 16, { putar: 14, setelah: '.k-oval' }), bunga('magnolia', 65, { b: 1 }, 20, { setelah: '.k-oval' }), bunga('melati', 86, { b: 3 }, 13, { putar: 24, setelah: '.k-oval' }), bunga('kuncup', 53, { b: -3 }, 8.5, { putar: -8, setelah: '.k-oval' }), burung({ x: 46, t: -1.4, w: 16, dari: 1, setelah: '.k-oval' })),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval', k('oval', { b: 4, w: 68, isi: photo, lama: 2400 }), k('sudut', { x: 73, b: -2, w: 48, cermin: true }), k('medali', { x: 25, t: 19, w: 18 }), k('rumbai', { x: 25, t: 35, w: 8.5, masuk: 'jatuh', gerak: 'gantung', setelah: '.k-medali' }), bunga('ranting-kuncup', 16, { b: 13 }, 20, { putar: -30, cermin: true, setelah: '.k-oval' }), bunga('mawar', 23, { b: 8 }, 15, { putar: -14, setelah: '.k-oval' }), bunga('mawar-gading', 35, { b: 1 }, 19, { setelah: '.k-oval' }), bunga('kenanga', 14, { b: 4 }, 13, { setelah: '.k-oval' }), bunga('melati', 47, { b: -3 }, 11, { putar: 8, setelah: '.k-oval' }), burung({ x: 54, t: -1.4, w: 16, dari: -1, menoleh: true, setelah: '.k-oval' })),
};

const BABAK = [
  ['ranting-daun', 'melati', 'kuncup'], ['ranting-kuncup', 'mawar-gading', 'kenanga'], ['pakis', 'magnolia', 'mawar'],
];

const ACARA = [
  // Akad: the pair of coconut-leaf trees either side of the tiered umbrella.
  () => hias('gl-pentas', k('payung', { x: 50, b: 9, w: 33, lama: 2500, setelah: '.k-jati' }), k('mayang', { x: 17, b: 9, w: 27, gerak: 'ayun', setelah: '.k-jati' }), k('mayang', { x: 83, b: 9, w: 27, cermin: true, gerak: 'ayun', setelah: '.k-jati' }), lantai(-1), k('bunga', { b: 0, w: 150, masuk: 'gores' })),
  // Resepsi: the pendopo lamps, let down from the beam and lit.
  () => hias('gl-lampu', k('lampu', { x: 18, t: 11, w: 27, gerak: 'gantung', cls: 'k-menyala' }), k('lampu', { x: 82, t: 11, w: 27, gerak: 'gantung', cls: 'k-menyala' }), k('lampu', { x: 50, t: 11, w: 35, gerak: 'gantung', cls: 'k-menyala' }), k('jati', { t: 0, w: 150, masuk: 'gores' })),
];

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari itu',
    hadir: ['Bisa datang?', 'Kabari kami, supaya tempatmu siap.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Truntum berarti cinta yang bersemi kembali. Setiap doa menambah satu bunga di kain ini.'], penutup: 'Terima kasih',
  },
  latar: { hitung: '<img src="/assets/truntum/latar-malam.webp" alt="" loading="lazy"/>', acara: '<img src="/assets/truntum/latar-malam.webp" alt="" loading="lazy"/>', penutup: '<img src="/assets/truntum/latar-malam.webp" alt="" loading="lazy"/>' },
  kain: { kolom: 6, baris: 4, bunga: '<i></i>' },
  hiasan: {
    sampul: ({ photo }) => `<div class="gl-sampul-latar" aria-hidden="true"><img src="${FOLDER}latar-sampul.webp" alt=""/></div>${hias('gl-gerbang', photo ? '' : '', k('gapura', { b: 0, w: 106, lama: 2600, segera: true }), k('tuwuhan', { x: 9, b: -4, w: 43, segera: true, cls: 'k-kiri' }), k('tuwuhan', { x: 91, b: -4, w: 43, cermin: true, segera: true, cls: 'k-kanan' }), k('untai', { x: 27, b: -3, w: 66, segera: true, cls: 'k-kiri' }), k('untai', { x: 73, b: -3, w: 66, cermin: true, segera: true, cls: 'k-kanan' }))}<img class="gl-canting" src="${FOLDER}canting.webp" alt="" aria-hidden="true"/>`,
    salam: '<p class="gl-aksara" lang="jv-Java" title="Sugeng rawuh" data-masuk="naik"><span aria-hidden="true">ꦱꦸꦒꦼꦁ ꦫꦮꦸꦃ</span><span class="gl-senyap" lang="jv">Sugeng rawuh</span></p>',
    pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${FOLDER}latar-pembuka.webp" alt=""/>${k('bulan', { b: 92, w: 50, lapis: 20, lama: 2400 })}${k('awan-panjang', { x: 14, b: 118, w: 52, masuk: 'geser', gerak: 'hanyut', lapis: 9 })}${k('awan-kecil', { x: 88, b: 106, w: 36, masuk: 'geser', gerak: 'hanyut', lapis: 6, cermin: true })}${k('gunung', { b: 76, w: 128, lapis: 5, lama: 2400 })}${k('pohon', { b: 66, w: 124, lapis: 1 })}<i class="gl-kabut"></i>${k('joglo', { b: 49, w: 84, lapis: -4, lama: 2600 })}${k('sudut', { x: 24, b: -3, w: 62, saat: .04, lapis: -12 })}${k('sudut', { x: 76, b: -3, w: 62, cermin: true, saat: .08, lapis: -12 })}${burung({ x: 41, b: 91.5, w: 11, dari: 1, saat: .14, setelah: '.k-joglo' })}${burung({ x: 60, b: 90.5, w: 11, dari: -1, menoleh: true, saat: .2, setelah: '.k-joglo' })}${bunga('magnolia', 50, { b: 1 }, 17, { saat: .26, setelah: '.k-sudut', lapis: -14 })}${bunga('mawar', 39, { b: -1 }, 12, { saat: .29, setelah: '.k-sudut', putar: -14, lapis: -14 })}${bunga('mawar-gading', 61, { b: -1 }, 12, { saat: .32, setelah: '.k-sudut', putar: 14, lapis: -14 })}${bunga('melati', 50, { b: -5 }, 11, { saat: .35, setelah: '.k-sudut', lapis: -15 })}</div>`,
    ayat: `<img class="gl-ayat-bunga" src="${FOLDER}medali.webp" alt="" loading="lazy"/>`,
    atap,
    bingkai: (name, photo) => BINGKAI[name](photo),
    ranting: i => { const [a, b, c] = BABAK[i % BABAK.length], side = i % 2, X = x => side ? 100 - x : x; return `${i ? `<div class="gl-cecek${side ? '' : ' gl-cecek-balik'}" aria-hidden="true" data-masuk="turun"><svg viewBox="0 0 100 26"><path d="M24 -2C24 14 78 8 78 28"/></svg></div>` : ''}${hias('gl-ranting', bunga(a, X(86), { t: 4 }, 24, { cermin: !side, putar: side ? -8 : 8 }), bunga(b, X(88), { t: 28 }, 15), bunga(c, X(91), { t: 45 }, 10, { putar: side ? -12 : 12 }))}`; },
    layar: hias('gl-tirai-janur', k('janur', { t: 11, w: 146, masuk: 'gores', gerak: 'gantung' }), k('jati', { t: -1, w: 150, masuk: 'gores' }), k('jati', { b: -13, w: 150, masuk: 'gores' })),
    hitung: hias('gl-kain-sindur', k('sindur', { t: 7, w: 101, lama: 2700 }), k('jati', { t: 0, w: 150, masuk: 'gores' }), ...[[20, 24, 'kenanga', 12], [31, 38, 'mawar-gading', 15], [50, 45, 'magnolia', 20], [69, 38, 'mawar-gading', 15], [80, 24, 'kenanga', 12], [40, 45, 'melati', 11], [60, 45, 'melati', 11]].map(([x, t, name, w], i) => bunga(name, x, { t }, w, { putar: (x - 50) * -.5, cermin: i > 2 && x > 50, setelah: '.k-sindur' }))),
    acara: i => ACARA[i % ACARA.length](),
    hadir: hias('gl-meja', k('gentong', { x: 31, b: 12, w: 41, setelah: '.k-jati' }), k('sirih', { x: 73, b: 12, w: 38, setelah: '.k-jati' }), k('gayung', { x: 53, b: 9, w: 24, setelah: '.k-jati' }), bunga('melati', 9, { b: 13 }, 11, { putar: -20, setelah: '.k-jati' }), bunga('kenanga', 92, { b: 12 }, 11, { setelah: '.k-jati' }), lantai(0)),
    hadiah: hias('gl-meja', k('kotak', { x: 38, b: 12, w: 49, setelah: '.k-jati' }), k('gulung', { x: 77, b: 12, w: 33, setelah: '.k-jati' }), bunga('mawar', 59, { b: 12 }, 13, { setelah: '.k-kotak' }), bunga('melati', 8, { b: 13 }, 11, { putar: -20, setelah: '.k-jati' }), lantai(0)),
    atasUcapan: '',
    penutup: hias('gl-pentas gl-loro', k('pria', { x: 29, b: 9, w: 50, lama: 2600, setelah: '.k-jati' }), k('wanita', { x: 73, b: 9, w: 40, lama: 2600, setelah: '.k-jati' }), lantai(-1), k('untai', { x: 25, b: -3, w: 62 }), k('untai', { x: 75, b: -3, w: 62, cermin: true }), bunga('magnolia', 50, { b: 0 }, 16, { setelah: '.k-jati' })),
    kaki: { mempelai: tumpal, cerita: kebun, galeri: tumpal, acara: kebun, hadiah: tumpal, ucapan: tumpal },
  },
};
