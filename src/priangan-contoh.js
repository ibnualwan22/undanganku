// The demo of Priangan: a wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/priangan/foto/${name}.webp`, alt, caption });
export const contoh = {
  couple: [
    { name: 'Rengganis', fullName: 'Rengganis Nurfadilah', family: 'Putri kedua\nBapak Asep Suherman & Ibu Lilis Nurhayati' },
    { name: 'Gilang', fullName: 'Gilang Permana', family: 'Putra pertama\nBapak Dadang Permana & Ibu Euis Komariah' },
  ],
  gallery: [
    F('kebun', 'Rengganis dan Gilang berjalan bergandengan di kebun teh sambil tertawa', 'Kebun teh di belakang rumah Nenek.'), F('payung', 'Keduanya berteduh di bawah satu payung geulis dan saling memandang', 'Payung ini dibeli di Tasik, dipakai pertama kali hari itu.'),
    F('bokor', 'Tangan keduanya memegang bokor berisi beras kuning dan melati', 'Isi saweran, dicampur sendiri sejak pagi.'), F('teras', 'Keduanya duduk berdampingan di bangku bambu', 'Duduk sebentar sebelum keluarga datang.'), F('kabut', 'Keduanya memandang kebun teh yang berkabut dari teras', 'Kabutnya turun tepat waktu.'),
  ],
  couplePhoto: '/assets/priangan/foto/bilik.webp',
  story: [
    { year: '2021', title: 'Salah naik angkot', text: 'Kami sama-sama salah naik angkot di Lembang. Turun di tempat yang sama, lalu jalan kaki pulang bersama.' },
    { year: '2024', title: 'Payung dari Tasik', text: 'Gilang membawa payung geulis yang kebesaran. Muat berdua, dan sejak itu selalu dibawa.', photo: '/assets/priangan/foto/payung.webp' },
    { year: '2026', title: 'Neundeun omong', text: 'Dua keluarga bertemu dan menitipkan niat. Kopinya sudah dingin, obrolannya belum selesai.', photo: '/assets/priangan/foto/teras.webp' },
  ],
  sampleWishes: [
    ['Bi Eti', 'Sing runtut raut sauyunan. Bibi datang dari Garut.'], ['Mang Ujang', 'Wilujeng, nya. Mamang bagian angklung.'], ['Hana & Bayu', 'Selamat, kalian! Kami duduk paling depan.'], ['Teh Rina', 'Akhirnya payungnya terpakai juga.'], ['Fauzan', 'Lancar sampai hari H.'], ['Bu Nenden', 'Barakallahu lakuma. Doa dari Tasikmalaya.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/priangan/foto/rengganis.webp', x: 50, y: 34, zoom: 1.4 }, { src: '/assets/priangan/foto/gilang.webp', x: 50, y: 32, zoom: 1.4 }];
