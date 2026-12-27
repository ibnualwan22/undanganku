import { ATLAS } from './palang-pintu-atlas.js';
import { alatDari } from './gulir.js';

// Palang Pintu: a Betawi wedding on carved and painted wood. Two jawara guard a barred door, and the guest is only let in
// after a pantun and a round of silat, as at the house of every Betawi bride. This file only arranges the pieces and
// holds the words; how they enter, scroll and change lives in src/gulir.js.
const FOLDER = '/assets/palang-pintu/', { k, hias, bunga, burung } = alatDari(FOLDER, ATLAS);
const pita = (name, at, more = {}) => k(name, { w: 106, masuk: 'bentang', ...at, ...more });
const kaki = (name, b = 0) => hias(`gl-kaki pp-kaki-${name}`, pita(name, { b }));
const gambar = (name, cls = '', style = '') => `<img src="${FOLDER}${name}.webp" alt=""${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''} loading="lazy" decoding="async"/>`;
const balok = b => pita('palang', { b, w: 104 });

// A jawara stands ready; the other two poses wait behind him until the door is opened.
const jawara = (who, at) => k(`jawara-${who}`, { masuk: 'batik', gerak: 'kuda', segera: true, cls: 'pp-jawara', lama: 2500, setelah: '.k-pintu', ...at, isi: `<span class="pp-pose">${['jurus', 'salam'].map(pose => `<img src="${FOLDER}jawara-${who}-${pose}.webp" alt="" class="pp-${pose}" decoding="async"/>`).join('')}</span>` });
// Kembang kelapa: palm ribs wrapped in fringed paper, five in one holder.
const WARNA = ['merah', 'kuning', 'hijau', 'gading', 'muda'];
const rumpun = (x, b, w = 5.4, setelah) => `<span class="pp-rumpun" data-masuk="tancap" data-lama="1900"${setelah ? ` data-setelah="${setelah}"` : ''} style="--x:${x};--b:${b};--w:${w}">${[-30, 30, -16, 16, 0].map((turn, i) => `<i class="pp-lidi pp-${WARNA[(i + Math.round(x)) % 5]}" style="--a:${turn}deg;--d:${i * 110}ms"></i>`).join('')}</span>`;

const BINGKAI = {
  // The two of them on the terrace of a little rumah kebaya, with two brahminy kites on its roof.
  berdua: photo => hias('gl-bingkai gl-bingkai-persegi', k('persegi', { b: 7, w: 124, isi: photo, lama: 2900 }), k('sudut', { x: 17, b: -4, w: 40, lama: 2000, setelah: '.k-persegi' }), k('sudut', { x: 83, b: -4, w: 40, cermin: true, lama: 2000, setelah: '.k-persegi' }), burung({ x: 25, b: 149, w: 18, dari: 1, setelah: '.k-persegi' }), burung({ x: 75, b: 149, w: 18, dari: -1, setelah: '.k-persegi' })),
  // Her frame wears the siangko, his the alpie.
  pertama: photo => hias('gl-bingkai gl-bingkai-oval pp-siangko', k('oval', { b: 5, w: 62, isi: photo, lama: 2500 }), k('siangko', { x: 50, t: 4.5, w: 57, lama: 2600, gerak: 'getar', setelah: '.k-oval' }), k('hamparan', { x: 50, b: -4, w: 62, lama: 2000, setelah: '.k-oval' })),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval pp-alpie', k('oval', { b: 5, w: 66, isi: photo, lama: 2500 }), k('alpie', { x: 47.6, t: 1, w: 50, lama: 2400, setelah: '.k-oval' }), k('sudut', { x: 80, b: -4, w: 44, cermin: true, lama: 2000, setelah: '.k-oval' }), bunga('sepatu', 50, { b: -1 }, 15, { setelah: '.k-sudut' }), bunga('kamboja', 39, { b: -3 }, 11, { setelah: '.k-sudut' }), bunga('melati', 60, { b: -4 }, 10, { setelah: '.k-sudut' })),
};

const BABAK = [['sepatu', 'cempaka', 'kamboja', 'talas'], ['rambutan', 'mawar', 'bugenvil', 'sirih'], ['bugenvil', 'kamboja', 'cempaka', 'talas']];

const ACARA = [
  // Akad: the little mosque from the bridal procession opens its doors, next to the sirih nanas and the rings.
  () => hias('gl-pentas pp-akad', rumpun(9, 34, 5.6, '.k-masjid'), rumpun(91, 34, 5.6, '.k-masjid'), k('masjid', { x: 50, b: 11, w: 64, lama: 2700, setelah: '.k-kembang-pagar', isi: `<span class="pp-pintu-masjid">${gambar('masjid-daun-kiri')}${gambar('masjid-daun-kanan')}</span>` }), k('sirih-nanas', { x: 14, b: 8, w: 27, setelah: '.k-kembang-pagar' }), k('nampan', { x: 86, b: 9, w: 27, setelah: '.k-kembang-pagar' }), pita('kembang-pagar', { b: -2 })),
  // Resepsi: the ondel-ondel dance, and now and then turn once around.
  () => hias('gl-pentas pp-joget', ...[[7, 'merah'], [50, 'kuning'], [93, 'hijau']].map(([x, warna]) => k(`bendera-${warna}`, { x, b: 13, w: 15, masuk: 'tancap', gerak: 'kibar', setelah: '.k-kembang-pagar' })), k('ondel-abang', { x: 27.5, b: 5, w: 45, lama: 2600, gerak: 'joget', setelah: '.k-kembang-pagar' }), k('ondel-none', { x: 72.5, b: 5, w: 45, lama: 2600, gerak: 'joget', setelah: '.k-kembang-pagar' }), pita('kembang-pagar', { b: -2 })),
];

// The tanjidor plays the time: tuba for the days, trombone for the hours, cornet for the minutes, and a drum stroke every second.
const TANJIDOR = hias('pp-tanjidor', k('tuba', { x: 14, b: 8.4, w: 23.5, ikut: 'days', setelah: '.k-palang' }), k('trombon', { x: 38, b: 8.4, w: 12.4, ikut: 'hours', setelah: '.k-palang' }), k('kornet', { x: 60, b: 8.4, w: 15.6, ikut: 'minutes', setelah: '.k-palang' }), k('tambur', { x: 85.5, b: 8.4, w: 27, ikut: 'seconds', setelah: '.k-palang' }), k('pemukul', { x: 97, b: 15, w: 5.4, masuk: 'jatuh', cls: 'pp-pemukul', setelah: '.k-tambur' }), balok(0));
function pukul(el, body) {
  if (el.dataset.ikut === 'seconds') {
    const stick = el.parentElement.querySelector('.k-pemukul');
    if (stick?.classList.contains('jadi')) stick.querySelector('.k-gerak').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(16deg)', offset: .3 }, { transform: 'rotate(-34deg)', offset: .55 }, { transform: 'rotate(0)' }], { duration: 520, easing: 'ease-in-out' });
    body.animate([{ transform: 'none' }, { transform: 'scale(1.03,.985) rotate(-.8deg)' }, { transform: 'scale(.995,1.006)' }, { transform: 'none' }], { duration: 300, delay: 270, easing: 'ease-out' }); return;
  }
  // The brass takes a breath and blows.
  body.animate([{ transform: 'none' }, { transform: 'scale(.96,1.03)' }, { transform: 'scale(1.07,.97) rotate(-3deg)' }, { transform: 'scale(.99,1.01) rotate(1deg)' }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' }); body.classList.remove('pp-bunyi'); void body.offsetWidth; body.classList.add('pp-bunyi');
}

// The crowns of the two ondel-ondel are bare until people write: every wish paints one kembang kelapa, from the middle
// outward, then the row between them.
const SUDUT = [...Array.from({ length: 13 }, (_, i) => [Math.ceil(i / 2) * 15 * (i % 2 ? 1 : -1), .93]), ...Array.from({ length: 12 }, (_, i) => [(Math.floor(i / 2) * 15 + 7.5) * (i % 2 ? 1 : -1), .8])];
const lidi = i => { const [turn, long] = SUDUT[Math.floor(i / 2) % SUDUT.length]; return `<i class="pp-lidi pp-${['merah', 'kuning', 'hijau', 'muda'][(i + Math.floor(i / 4)) % 4]}" style="--x:${i % 2 ? 74 : 26};--a:${turn}deg;--j:${long};--d:${Math.round(Math.abs(turn) * 9)}ms"></i>`; };

const kuas = '<svg class="gl-canting pp-kuas" viewBox="0 0 80 80" aria-hidden="true"><path d="M30 50 70 8c3-3 8 1 5 5L38 57Z" fill="#c9462c"/><path d="M66 12l4-4c3-3 8 1 5 5l-4 4Z" fill="#e9b23c"/><path d="M26 47l15 14-6 6-15-14Z" fill="#d9c08a"/><path d="M20 53l15 14c-5 7-16 10-31 10 7-5 6-17 16-24Z" fill="#6d4425"/><path d="M4 77c5-4 5-9 8-14l8 8c-4 4-9 6-16 6Z" fill="#a5231c"/></svg>';
const api = (warna, x, b, w, d) => `<i class="pp-api pp-api-${warna}" style="--x:${x};--b:${b};--w:${w};--d:${d}s"></i>`;
const percik = Array.from({ length: 26 }, (_, i) => `<i style="--x:${((i * 37) % 100 - 50) / 50};--y:${((i * 53) % 90 + 10) / 100};--d:${(i * 41) % 900}ms;--w:${WARNA[i % 5] === 'gading' ? '#fff3d0' : ['#c4321f', '#e9b23c', '#2f7a58', '', '#dd7f86'][i % 5]}"></i>`).join('');

/** Pantun for guests who do not know what to write. They may change every word. */
export const PANTUN = [
  'Naik opelet ke Tanah Abang,\nmampir dulu beli kedondong.\nRukun terus, jangan bimbang,\nsampe dipanggil nyai ame engkong.',
  'Pergi ke Condet membeli salak,\nsalaknya manis, dibawa pulang.\nSemoga rumahnya rame sama anak,\nrejekinya cukup, nggak pernah kurang.',
  'Minum bir pletok di pinggir kali,\nangetnya pas, jahenya terasa.\nSemoga nikahnya cukup sekali,\nsayangnya nambah sepanjang masa.',
  'Nonton lenong di malem Sabtu,\npulangnya beli es selendang mayang.\nDua keluarga jadi satu,\nsemoga makin sayang-menyayang.',
  'Ondel-ondel lewat depan rumah,\ntanjidornya rame di belakang.\nMoga hidup kalian berkah,\nrejekinya dateng, utangnya ilang.',
  'Main ke Monas di hari Minggu,\nnaik bajaj lewat Cikini.\nDoa kami nyusul satu-satu,\nsemoga bahagia mulai hari ini.',
  'Roti buaya dibawa berdua,\nditaro rapi di ruang tamu.\nSetia terus sampe tua,\nkalo berantem, baikan dulu.',
];
/** The button under the message box: puts a pantun there, and swaps it for another one without touching what the guest wrote. */
function hidup(page) {
  const button = page.querySelector('.pp-bikin'), box = page.querySelector('#message'); if (!button || !box) return; let next = Math.floor(Math.random() * PANTUN.length), last = '';
  button.addEventListener('click', () => {
    const fresh = PANTUN[next++ % PANTUN.length], own = box.value, text = last && own.includes(last) ? own.replace(last, fresh) : `${own.trim() ? `${own.trimEnd()}\n\n` : ''}${fresh}`;
    if (text.length > box.maxLength) return; box.value = text; last = fresh; box.rows = Math.min(9, Math.max(4, text.split('\n').length + 1)); box.dispatchEvent(new Event('input', { bubbles: true })); button.textContent = 'Ganti pantunnya';
  });
}

export const desain = {
  kata: {
    buka: 'Buka pintu', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari itu',
    hadir: ['Bisa datang?', 'Ke Condet cari salak yang manis,\nsalaknya dibungkus daun pisang.\nNasi uduknya jangan sampai habis,\nkabarin dulu kalau mau datang.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Setiap ucapan mewarnai satu kembang kelapa di mahkota ondel-ondel.'], penutup: 'Terime kasih',
  },
  latar: Object.fromEntries(['hitung', 'acara', 'penutup'].map(key => [key, `<img src="${FOLDER}latar-malam.webp" alt="" loading="lazy"/>`])),
  kain: { kolom: 50, baris: 1, batas: 50, bunga: lidi },
  lamaBuka: 4500, pukul, hidup,
  hiasan: {
    // The house front: a barred door under the gigi balang, two jawara before it, and the names on a signboard.
    sampul: () => `<div class="pp-rumah"><div class="pp-tembok" aria-hidden="true"></div><div class="pp-dalam" aria-hidden="true">${gambar('ondel-abang')}${gambar('ondel-none')}</div><div class="pp-daun" aria-hidden="true">${gambar('daun-kiri')}${gambar('daun-kanan')}</div>${hias('pp-depan', k('pintu', { x: 50, b: 0, w: 49, lama: 2600, segera: true }), k('kusen', { x: 50, b: 0, w: 49, masuk: 'diam', segera: true, cls: 'pp-kusen' }))}<div class="pp-lantai" aria-hidden="true"></div>${hias('pp-depan pp-muka', k('petasan', { x: 11, b: 47, w: 8.4, masuk: 'jatuh', gerak: 'gantung', cls: 'pp-petasan', segera: true }), k('petasan', { x: 89, b: 47, w: 8.4, masuk: 'jatuh', gerak: 'gantung', cls: 'pp-petasan', segera: true }), k('palang', { x: 50, b: 53, w: 67, masuk: 'pasang', segera: true, setelah: '.k-jawara-tua' }), jawara('muda', { x: 21, b: -10, w: 39 }), jawara('tua', { x: 79, b: -10, w: 39.6 }))}<div class="pp-pantun"><p class="pp-muda">Beli pepaya di Pasar Minggu,<br>pulangnya mampir ke Rawa Belong.</p><p class="pp-tua">Dari kemaren udah ditunggu,<br>masuk dulu, jangan di depan, dong!</p></div><div class="pp-undak" aria-hidden="true"></div>${hias('pp-atas', k('papan', { x: 50, t: -4.4, w: 93, lama: 2500, segera: true }), ...[-73.8, 50, 173.8].map(x => k('gigi', { x, t: -1, w: 124, masuk: 'bentang', segera: true })))}<div class="pp-percik" aria-hidden="true">${percik}</div></div>${kuas}`,
    salam: '<p class="pp-salam" data-masuk="naik" lang="bew">Selamet dateng</p>',
    pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${FOLDER}latar-pagi.webp" alt=""/>${k('matahari', { x: 21, b: 96, w: 32, lapis: -13, lama: 2300, gerak: 'putar' })}${k('awan', { x: 80, b: 116, w: 48, masuk: 'geser', gerak: 'hanyut', lapis: 9, cermin: true })}${k('awan-kecil', { x: 8, b: 121, w: 34, masuk: 'geser', gerak: 'hanyut', lapis: 6 })}${k('jakarta', { b: 60, w: 150, lapis: 5, lama: 2500 })}${k('genteng', { b: 45, w: 150, lapis: 3.5, lama: 2400 })}${k('kebon', { b: 26, w: 150, lapis: 2, lama: 2400 })}<i class="gl-kabut"></i>${k('kali', { b: -5, w: 150, lapis: 0, lama: 2300 })}${k('rumah', { b: 14, w: 88, lama: 3000, setelah: '.k-kali' })}${k('layangan', { x: 87, b: 84, w: 21, saat: .02, masuk: 'layang', gerak: 'layang', setelah: '.k-kebon', lapis: -4 })}${k('sudut', { x: 21, b: -5, w: 54, saat: .05, lapis: -11 })}${k('sudut', { x: 79, b: -5, w: 54, cermin: true, saat: .09, lapis: -11 })}${burung({ x: 37, b: 67, w: 14, dari: 1, saat: .14, setelah: '.k-rumah' })}${burung({ x: 63, b: 67, w: 14, dari: -1, saat: .2, setelah: '.k-rumah' })}${bunga('talas', 41, { b: 1 }, 15, { saat: .26, setelah: '.k-sudut', putar: -58, lapis: -13 })}${bunga('talas', 59, { b: 1 }, 15, { saat: .29, setelah: '.k-sudut', putar: 58, cermin: true, lapis: -13 })}${bunga('sepatu', 50, { b: -1 }, 18, { saat: .32, setelah: '.k-sudut', lapis: -14 })}${bunga('kamboja', 39, { b: -4 }, 11, { saat: .35, setelah: '.k-sudut', lapis: -14 })}${bunga('cempaka', 61, { b: -4 }, 12, { saat: .37, setelah: '.k-sudut', lapis: -14, cermin: true })}</div>`,
    ayat: '<span class="gl-ayat-bunga pp-ayat" aria-hidden="true"></span>',
    atap: hias('gl-atap pp-atap', pita('gigi', { t: 0 })),
    bingkai: (name, photo) => BINGKAI[name](photo),
    dan: hias('pp-buaya', k('buaya-laki', { x: 21, b: 0, w: 39, lama: 2300, gerak: 'temu' }), k('buaya-bini', { x: 80, b: 0, w: 35, lama: 2300, gerak: 'temu', cls: 'pp-kiri' })),
    ranting: i => { const [a, b, c, d] = BABAK[i % BABAK.length], side = i % 2, X = x => side ? 100 - x : x; return `${i ? `<div class="gl-cecek${side ? '' : ' gl-cecek-balik'}" aria-hidden="true" data-masuk="turun"><svg viewBox="0 0 100 26"><path d="M24 -2C24 14 78 8 78 28"/></svg></div>` : ''}${hias('gl-ranting', bunga(d, X(80.5), { t: 12 }, 14, { putar: side ? 112 : -112 }), bunga('palem', X(95), { t: 15 }, 18, { cermin: !side, putar: side ? -30 : 30 }), bunga('talas', X(95), { t: -4 }, 13, { cermin: !side, putar: side ? -24 : 24 }), bunga(a, X(88), { t: 3 }, 20), bunga(b, X(93.5), { t: 18 }, 15), bunga(c, X(82.5), { t: 19 }, 13), bunga('melati', X(88), { t: 28 }, 10))}`; },
    layar: hias('gl-tirai-janur', pita('gigi', { t: -1 })),
    angka: TANJIDOR,
    acara: i => ACARA[i % ACARA.length](),
    hadir: hias('gl-meja pp-dapur', pita('gigi', { t: 0 }), k('anglo', { x: 27, b: 20.4, w: 31, setelah: '.k-langkan' }), `<span class="pp-wajan" data-masuk="naik" data-setelah=".k-anglo">${gambar('wajan')}${gambar('wajan-balik')}</span>`, k('nasi-uduk', { x: 88, b: 20.4, w: 27, setelah: '.k-langkan' }), k('bir-pletok', { x: 69, b: 20.4, w: 13.4, setelah: '.k-langkan' }), k('kipas', { x: 9, b: 20.4, w: 16, gerak: 'kipas', setelah: '.k-anglo' }), k('kerak-telor', { x: 53, b: 20.4, w: 24, setelah: '.k-langkan' }), pita('langkan', { b: 0 })),
    bantuUcapan: '<button type="button" class="gl-tautan pp-bikin" aria-controls="message">Bikinin pantun</button>',
    hadiah: hias('gl-meja pp-hantaran', k('sie', { x: 26, b: 9.4, w: 46, setelah: '.k-palang' }), k('batik', { x: 26, b: 40, w: 38, setelah: '.k-sie' }), k('jung', { x: 75, b: 9.4, w: 47, setelah: '.k-palang' }), bunga('sepatu', 53, { b: 8 }, 13, { setelah: '.k-sie' }), bunga('melati', 47, { b: 7.5 }, 9, { setelah: '.k-sie' }), balok(0)),
    kainAtas: hias('pp-kepala', k('kepala-abang', { x: 26, b: 0, w: 41 }), k('kepala-none', { x: 74, b: 0, w: 40 })),
    penutup: hias('gl-pentas pp-pulang', `<span class="pp-langit">${api('kuning', 22, 98, 42, 0)}${api('merah', 79, 104, 46, 1.7)}${api('hijau', 50, 116, 38, 3.3)}${api('merah', 38, 84, 22, 2.5)}${api('kuning', 66, 86, 24, .9)}${api('hijau', 12, 118, 24, 4.2)}</span>`, k('rumah', { x: 50, b: 14, w: 94, lama: 2800, setelah: '.k-kembang-pagar', cls: 'k-menyala' }), `<span class="pp-opelet" data-masuk="lewat" data-setelah=".k-kembang-pagar"><span><i>${gambar('opelet')}${gambar('roda', 'pp-roda')}${gambar('roda', 'pp-roda pp-roda-depan')}</i></span></span>`, pita('kembang-pagar', { b: -2 })),
    kaki: { mempelai: kaki('langkan'), cerita: kaki('kembang-pagar'), galeri: kaki('ubin'), acara: '', hadiah: kaki('ubin'), ucapan: kaki('langkan') },
  },
};
