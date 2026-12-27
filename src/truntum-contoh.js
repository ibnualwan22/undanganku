// The demo of Truntum: a pre-wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/truntum/foto/${name}.webp`, alt, caption });
export const contoh = {
  gallery: [
    F('jalan', 'Salma dan Faris berjalan di taman joglo sambil tertawa', 'Sore di rumah Eyang, sebelum hujan turun.'), F('tangga', 'Keduanya duduk di tangga pendopo dan saling memandang', 'Tangga tempat kami biasa menunggu teh.'),
    F('melati-tangan', 'Tangan keduanya memegang untaian melati', 'Ronce pertama yang kami buat sendiri.'), F('duduk', 'Keduanya duduk berdampingan di bangku kayu', 'Diminta duduk tegak. Tahan lima menit.'), F('taman', 'Keduanya memandang taman dari antara tiang joglo', 'Dari sini semuanya terlihat pelan.'),
  ],
  couplePhoto: '/assets/truntum/foto/pintu.webp',
  story: [
    { year: '2022', title: 'Satu payung', text: 'Hujan di Pasar Gede, payungnya cuma satu. Kami sama-sama pulang basah, dan sejak itu sering pulang bersama.' },
    { year: '2025', title: 'Belajar meronce', text: 'Ibu mengajari kami meronce melati di teras. Talinya kusut terus, tapi tidak ada yang ingin berhenti.', photo: '/assets/truntum/foto/melati-tangan.webp' },
    { year: '2026', title: 'Lamaran', text: 'Dua keluarga duduk melingkar di pendopo. Jawabannya pendek, dan semua orang ikut lega.', photo: '/assets/truntum/foto/duduk.webp' },
  ],
  sampleWishes: [
    ['Bude Ratih', 'Semoga rukun sampai kakek nenek. Bude datang dari Solo.'], ['Hana & Bayu', 'Selamat, kalian! Kami duduk paling depan.'], ['Pak Joko', 'Barakallahu lakuma. Doa terbaik dari Klaten.'], ['Intan', 'Akhirnya payungnya jadi dua orang beneran.'], ['Rizky', 'Lancar sampai hari H, ya.'], ['Bu Ratna', 'Semoga jadi keluarga yang hangat dan saling menjaga.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/truntum/foto/salma.webp', x: 48, y: 30, zoom: 1.35 }, { src: '/assets/truntum/foto/faris.webp', x: 52, y: 26, zoom: 1.35 }];
