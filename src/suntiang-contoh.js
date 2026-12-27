// The demo of Suntiang: a wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/suntiang/foto/${name}.webp`, alt, caption });
const TEMPAT = { venue: 'Rumah gadang keluarga Puti', address: 'Nagari Pandai Sikek, Tanah Datar, Sumatra Barat', mapQuery: 'Nagari Pandai Sikek Tanah Datar' };
export const contoh = {
  couple: [
    { name: 'Puti', fullName: 'Puti Khairunnisa', family: 'Putri pertama\nBapak Syafrizal & Ibu Yusnimar' },
    { name: 'Rafqi', fullName: 'Rafqi Maulana', family: 'Putra kedua\nBapak Zulkifli & Ibu Erlinda' },
  ],
  location: 'Tanah Datar, Sumatra Barat',
  events: [
    { title: 'Akad Nikah', subtitle: 'AWAL SEBUAH JANJI', start: '2027-06-20T09:00:00+07:00', end: '2027-06-20T10:00:00+07:00', ...TEMPAT },
    { title: 'Resepsi', subtitle: 'MERAYAKAN KEBERSAMAAN', start: '2027-06-20T11:00:00+07:00', end: '2027-06-20T14:00:00+07:00', ...TEMPAT },
  ],
  gallery: [
    F('sawah', 'Puti dan Rafqi berjalan bergandengan di antara padi yang menguning sambil tertawa', 'Sawah di belakang rumah gadang, seminggu sebelum panen.'), F('payuang', 'Keduanya berteduh di bawah satu payung kuning dan saling memandang', 'Payung kuning milik Nenek.'),
    F('carano', 'Tangan keduanya memegang carano kecil berisi sirih dan melati', 'Sirihnya dipetik dari pagar rumah.'), F('serambi', 'Keduanya duduk berdampingan di bangku kayu berukir', 'Suntiangnya berat, jadi kami duduk dulu.'), F('lembah', 'Keduanya memandang lembah yang berkabut dari samping rumah', 'Dari sini kelihatan jalan pulang.'),
  ],
  couplePhoto: '/assets/suntiang/foto/dinding.webp',
  story: [
    { year: '2021', title: 'Bangku travel', text: 'Kursi terakhir jurusan Padang ke Bukittinggi, penumpangnya dua. Kami berbagi bangku depan dan sekantong sanjai.' },
    { year: '2024', title: 'Payung kuning', text: 'Hujan turun saat kami memilih songket di Pandai Sikek. Payungnya dipinjami oleh penenunnya.', photo: '/assets/suntiang/foto/payuang.webp' },
    { year: '2026', title: 'Maminang', text: 'Keluarga Puti datang membawa sirih dan cincin. Kami saling melirik, lalu cepat-cepat menunduk.', photo: '/assets/suntiang/foto/serambi.webp' },
  ],
  sampleWishes: [
    ['Mak Datuak', 'Duduak surang basampik-sampik, duduak basamo balapang-lapang.'], ['Etek Yus', 'Samoga sakinah. Etek datang dari Payakumbuh.'], ['Reno & Dani', 'Selamat, kalian! Rendangnya kami tunggu.'], ['Uni Rani', 'Uni pesan tempat yang dekat dulang.'], ['Fikri', 'Lancar sampai hari H.'], ['Bu Desmawati', 'Barakallahu lakuma. Doa dari Bukittinggi.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/suntiang/foto/puti.webp', x: 50, y: 30, zoom: 1.35 }, { src: '/assets/suntiang/foto/rafqi.webp', x: 50, y: 24, zoom: 1.35 }];
