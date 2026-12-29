// The demo of Lamiang: a wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
import { ADAT } from './lamiang-adat.js';
const F = (name, alt, caption = '') => ({ src: `/assets/lamiang/foto/${name}.webp`, alt, caption });
export const contoh = {
  quote: 'Sebutir manik mudah hilang. Diuntai bersama, ia jadi kalung yang diwariskan.',
  introduction: 'Dengan penuh syukur kepada Tuhan, kami dan keluarga besar mengundangmu ke upacara adat dan resepsi pernikahan kami.',
  rites: ADAT,
  couple: [
    { name: 'Nila', fullName: 'Nila Rahmawati Anggen', family: 'Putri pertama\nBapak Suriansyah Anggen & Ibu Norhayati' },
    { name: 'Rangga', fullName: 'Rangga Saputra Toendan', family: 'Putra kedua\nBapak Yusran Toendan & Ibu Lisa Mariana' },
  ],
  location: 'Palangka Raya, tepi Sungai Kahayan', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', date: '2027-08-14T08:30:00+07:00',
  events: [
    { title: 'Upacara Adat', subtitle: 'AWAL SEBUAH JANJI', start: '2027-08-14T08:30:00+07:00', end: '2027-08-14T11:30:00+07:00', venue: 'Rumah Keluarga Anggen', address: 'Tepi Sungai Kahayan, Palangka Raya, Kalimantan Tengah', mapQuery: 'Sungai Kahayan Palangka Raya' },
    { title: 'Resepsi', subtitle: 'MERAYAKAN KEBERSAMAAN', start: '2027-08-14T18:30:00+07:00', end: '2027-08-14T21:30:00+07:00', venue: 'Gedung Pertemuan di Palangka Raya', address: 'Palangka Raya, Kalimantan Tengah', mapQuery: 'Palangka Raya' },
  ],
  gallery: [
    F('titian', 'Nila dan Rangga berjalan di titian kayu di tengah hutan', 'Titiannya licin. Alasan yang bagus untuk berpegangan.'),
    F('halaman', 'Nila dan Rangga di halaman rumah kayu di tepi sungai'),
    F('perahu', 'Nila dan Rangga duduk di dalam perahu', 'Mesinnya mati, kami tidak keberatan.'),
    F('lamiang', 'Tangan Nila dan Rangga dengan gelang lamiang', 'Lamiang dari Nenek, dibagi dua.'),
    F('dermaga', 'Nila dan Rangga berdiri di ujung dermaga menghadap sungai', 'Airnya surut, sandal kami tetap basah.'),
  ],
  couplePhoto: '/assets/lamiang/foto/tangga.webp',
  accounts: [{ bank: 'BRI', number: '0000000000', holder: 'CONTOH REKENING', qr: '' }],
  story: [
    { year: '2020', title: 'Satu perahu', text: 'Kami sama-sama ketinggalan perahu penyeberangan. Perahu berikutnya datang sejam kemudian, dan sejam itu ternyata kurang.' },
    { year: '2023', title: 'Kalung yang putus', text: 'Kalung Nila putus di titian, maniknya jatuh ke mana-mana. Rangga memungut semuanya, lalu belajar menguntainya lagi.', photo: '/assets/lamiang/foto/titian.webp' },
    { year: '2026', title: 'Dua keluarga bicara', text: 'Ibu dan bapak kami duduk melingkar sampai malam. Yang paling lama dibahas ternyata menu makanannya.', photo: '/assets/lamiang/foto/lamiang.webp' },
  ],
  sampleWishes: [
    ['Nenek Anggen', 'Rukun-rukun ya, Cucuku. Lamiangnya dijaga.'], ['Paman Yusuf', 'Selamat, Rangga! Akhirnya ada yang mendayung bersama.'], ['Dewi', 'Aku sudah latihan manasai seminggu penuh.'],
    ['Bang Ardi', 'Perahunya siap, tinggal penumpangnya.'], ['Rani & Yusuf', 'Kami terbang dari Banjarmasin Jumat sore. Sampai ketemu!'], ['Tante Norma', 'Semoga selalu saling menjaga.'], ['Teman sekantor Nila', 'Bahagia selalu untuk kalian berdua!'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/lamiang/foto/nila.webp', x: 50, y: 24, zoom: 1.15 }, { src: '/assets/lamiang/foto/rangga.webp', x: 50, y: 24, zoom: 1.15 }];
