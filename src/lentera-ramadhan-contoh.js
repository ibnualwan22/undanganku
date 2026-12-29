// The demo of Lentera Ramadhan: a wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/lentera-ramadhan/foto/${name}.webp`, alt, caption });
const TEMPAT = { venue: 'Serambi Masjid Al-Fajar', address: 'Jl. Melati Putih No. 18, Jakarta Selatan', mapQuery: 'Masjid Jakarta Selatan' };

export const contoh = {
  quote: 'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. (QS. Ar-Rum: 21)',
  introduction: 'Dengan memohon rahmat dan ridha Allah Subhanahu wa Ta’ala, kami mengundangmu hadir di hari pernikahan kami.',
  couple: [
    { name: 'Nadia', fullName: 'Nadia Aulia Rahmah', family: 'Putri pertama\nBapak H. Ahmad Fauzi & Ibu Hj. Siti Mariam' },
    { name: 'Rayhan', fullName: 'Rayhan Malik Hakim', family: 'Putra kedua\nBapak H. Yusuf Hakim & Ibu Hj. Aminah Zahra' },
  ],
  location: 'Jakarta Selatan', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', date: '2027-03-14T08:30:00+07:00',
  events: [
    { title: 'Akad Nikah', subtitle: 'IKRAR SUCI', start: '2027-03-14T08:30:00+07:00', end: '2027-03-14T10:30:00+07:00', ...TEMPAT },
    { title: 'Walimatul ‘Ursy', subtitle: 'JAMUAN SYUKUR', start: '2027-03-14T16:30:00+07:00', end: '2027-03-14T20:00:00+07:00', ...TEMPAT },
  ],
  gallery: [
    F('lentera-foto', 'Nadia dan Rayhan berjalan di serambi di bawah deretan lentera kuningan', 'Lenteranya dinyalakan satu per satu menjelang magrib.'),
    F('kolam-foto', 'Keduanya berdiri di tepi kolam halaman masjid yang dikelilingi palem', 'Halaman masih lengang, air kolam memantulkan cahaya pagi.'),
    F('cincin-foto', 'Tangan keduanya di samping nampan kuningan berisi cincin dan melati', 'Nampan kuningan warisan nenek, melatinya dipetik pagi itu.'),
    F('serambi', 'Keduanya duduk di bangku kayu ukir di serambi masjid', 'Sebentar istirahat sebelum keluarga besar datang.'),
    F('senja-foto', 'Keduanya dari belakang, memandang kubah masjid di tepi air saat senja', 'Menunggu azan magrib berkumandang.'),
  ],
  couplePhoto: '/assets/lentera-ramadhan/foto/gerbang-foto.webp',
  story: [
    { year: '2021', title: 'Kajian sore Ramadhan', text: 'Kami pertama kali bertemu di serambi masjid saat membagikan takjil. Rayhan lupa membawa kotak kurma yang sudah ia siapkan dari rumah.' },
    { year: '2024', title: 'Di tepi kolam serambi', text: 'Setelah tiga Ramadhan saling berkabar lewat keluarga, kami sepakat melangkah lebih sungguh-sungguh.', photo: '/assets/lentera-ramadhan/foto/kolam-foto.webp' },
    { year: '2026', title: 'Khithbah', text: 'Keluarga Rayhan datang membawa hantaran di malam purnama. Hujan rintik turun seusai doa, dan rumah terasa begitu teduh.', photo: '/assets/lentera-ramadhan/foto/cincin-foto.webp' },
  ],
  sampleWishes: [
    ['Ustadz Salman', 'Barakallahu lakuma wa baraka ‘alaikuma wa jama’a bainakuma fi khair.'],
    ['Tante Salma', 'MasyaAllah, akhirnya sampai juga di hari yang dinanti. Semoga sakinah selalu.'],
    ['Farhan & Aisyah', 'Selamat Nadia dan Rayhan! InsyaAllah kami hadir sekeluarga.'],
    ['Hana', 'Lenteranya hangat sekali, semoga rumah tangga kalian seteduh bulan Ramadhan.'],
    ['Mas Rizal', 'Rayhan, jangan lupa bawa kurma lagi ya kali ini. Selamat berbahagia!'],
    ['Ibu Halimah', 'Doa terbaik dari Bandung. Semoga selalu saling menjaga dalam kebaikan.'],
    ['Remaja Masjid Al-Fajar', 'Bedug dan serambi sudah kami siapkan. Semoga lancar sampai hari H.'],
    ['Pak Hendra', 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.'],
  ].map(([name, message]) => ({ name, message })),
};

export const potretContoh = [
  { src: '/assets/lentera-ramadhan/foto/nadia.webp', x: 50, y: 28, zoom: 1.18 },
  { src: '/assets/lentera-ramadhan/foto/rayhan.webp', x: 50, y: 28, zoom: 1.18 },
];
