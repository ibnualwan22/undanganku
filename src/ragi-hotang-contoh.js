// The demo of Ragi Hotang: a wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/ragi-hotang/foto/${name}.webp`, alt, caption });
export const contoh = {
  quote: 'Bintang na rumiris,\nombun na sumorop.\nSai tubu di hamu anak na riris,\nboru pe antong torop. (Umpasa Batak Toba, doa agar dikaruniai banyak putra dan putri)',
  introduction: 'Dengan penuh syukur kepada Tuhan, kami dan keluarga besar mengundangmu ke pemberkatan dan pesta adat pernikahan kami.',
  couple: [
    { name: 'Tiur', fullName: 'Tiur Marintan Hutapea', family: 'Putri kedua\nBapak Mangasi Hutapea & Ibu Rosida br.\u00a0Sinaga' },
    { name: 'Togar', fullName: 'Togar Parulian Sihombing', family: 'Putra pertama\nBapak Haposan Sihombing & Ibu Lamria br.\u00a0Manurung' },
  ],
  location: 'Balige, Tepi Danau Toba', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', date: '2027-07-17T09:00:00+07:00',
  events: [
    { title: 'Pemberkatan', subtitle: 'AWAL SEBUAH JANJI', start: '2027-07-17T09:00:00+07:00', end: '2027-07-17T11:00:00+07:00', venue: 'Gereja di Balige', address: 'Balige, Kabupaten Toba, Sumatera Utara', mapQuery: 'Balige Kabupaten Toba' },
    { title: 'Pesta Adat', subtitle: 'MERAYAKAN KEBERSAMAAN', start: '2027-07-17T12:00:00+07:00', end: '2027-07-17T17:00:00+07:00', venue: 'Wisma Keluarga Hutapea', address: 'Tepi Danau Toba, Balige, Sumatera Utara', mapQuery: 'Balige Kabupaten Toba' },
  ],
  gallery: [
    F('bukit', 'Tiur dan Togar di atas bukit dengan Danau Toba di belakang mereka', 'Naiknya satu jam, turunnya dua jam.'),
    F('halaman', 'Tiur dan Togar di halaman rumah bolon'),
    F('solu', 'Tiur dan Togar duduk di dalam solu di tepi danau', 'Yang mendayung bukan Togar.'),
    F('dermaga', 'Tiur dan Togar berjalan di dermaga kayu'),
    F('ulos-lipat', 'Tangan mereka memegang ulos yang terlipat', 'Ulos dari Oppung.'),
  ],
  couplePhoto: '/assets/ragi-hotang/foto/tangga.webp',
  accounts: [{ bank: 'BRI', number: '0000000000', holder: 'CONTOH REKENING', qr: '' }],
  story: [
    { year: '2019', title: 'Salah naik kapal', text: 'Tiur mau ke Tomok, Togar mau ke Ambarita. Dua-duanya naik kapal yang salah, dan pulang membawa nomor telepon.' },
    { year: '2022', title: 'Belajar mendayung', text: 'Togar anak kota, solunya berputar-putar di tempat. Sejak hari itu Tiur yang memegang dayung.', photo: '/assets/ragi-hotang/foto/solu.webp' },
    { year: '2026', title: 'Martumpol', text: 'Dua keluarga duduk bersama, dan kami berjanji di depan mereka. Oppung menangis, lalu menyuruh semua orang makan.', photo: '/assets/ragi-hotang/foto/ulos-lipat.webp' },
  ],
  sampleWishes: [
    ['Oppung Boru', 'Horas ma di hamu na dua. Sehat-sehat, rukun sampai tua.'], ['Tulang Binsar', 'Sahat-sahat ni solu, sahat ma tu bontean. Selamat, bere!'], ['Dewi', 'Akhirnya! Aku sudah latihan manortor.'],
    ['Bang Jonni', 'Togar, belajar mendayung dulu baru bulan madu.'], ['Rani & Yusuf', 'Kami naik mobil dari Medan Jumat malam. Sampai ketemu di Balige.'], ['Namboru Tetty', 'Semoga selalu saling menjaga.'], ['Teman sekantor Tiur', 'Bahagia selalu untuk kalian berdua!'], ['Pak Guru Silalahi', 'Doa terbaik untuk murid saya.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/ragi-hotang/foto/tiur.webp', x: 50, y: 30, zoom: 1.2 }, { src: '/assets/ragi-hotang/foto/togar.webp', x: 50, y: 30, zoom: 1.2 }];
