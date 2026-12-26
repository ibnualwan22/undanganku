// Guests of the demo village. A real invitation shows only its own guests.
const T = (nama, ucapan, jenis, warna, jumlah = 1) => ({ id: `contoh-${nama}`, nama, ucapan, jenis, warna, jumlah });
export const tamuContoh = [
  T('Pakde Karto', 'Mugi dados keluarga sakinah, mawaddah, warahmah nggih, Nduk.', 'beskap', 0, 2), T('Bude Sri', 'Alhamdulillah, akhirnya hari yang ditunggu datang juga.', 'gamis', 0, 2), T('Rizky', 'Selamat, Bro! Aku datang paling awal, baksonya sisain ya.', 'kacamata', 0),
  T('Dewi Lestari', 'Bahagia sekali lihat kalian. Sampai ketemu di pelaminan!', 'sanggul', 0, 2), T('Mas Bayu', 'Barakallahu lakuma. Rombongan kantor siap hadir.', 'peci', 0, 4), T('Nisa', 'Cantik banget undangannya, orangnya apalagi.', 'kebaya', 0),
  T('Keluarga Wijaya', 'Doa terbaik dari kami sekeluarga di Solo.', 'beskap', 2, 5), T('Hana', 'Semoga rumah kalian selalu ramai tawa.', 'kebaya', 1), T('Pak Lurah', 'Selamat menempuh hidup baru. Rukun terus sampai sepuh.', 'beskap', 4, 2),
  T('Fajar', 'Dari teman sebangku sampai teman hidup. Selamat, kalian!', 'kacamata', 1), T('Bu Ratna', 'Muridku dulu, sekarang sudah jadi pengantin. Ibu terharu.', 'gamis', 2), T('Intan', 'Aku pesan es dawet dua gelas, ya.', 'sanggul', 2),
  T('Ustadz Hanif', 'Barakallahu laka wa baraka alaika wa jama\'a bainakuma fii khair.', 'peci', 3), T('Laras', 'Semoga lancar sampai hari H, aamiin.', 'kebaya', 3), T('Dimas', 'Otw dari Semarang naik motor!', 'kacamata', 3),
  T('Mbak Wulan', 'Akhirnya sah sebentar lagi!', 'gamis', 3, 2), T('Agus', 'Ikut senang, Mas. Nanti kita foto bareng di gapura.', 'peci', 1), T('Tari', 'Kebayanya sudah siap dari bulan lalu.', 'sanggul', 1),
  T('Pak Joko', 'Mugi lancar sedayanipun.', 'beskap', 1, 2), T('Aisyah', 'Semoga jadi pasangan dunia akhirat.', 'kebaya', 5), T('Yoga', 'Panggungnya boleh nyumbang lagu, nggak?', 'kacamata', 2), T('Bulik Endah', 'Bulik bawa jajan pasar, ya.', 'gamis', 5, 3),
  T('Reza', '', 'peci', 4), T('Maya', 'Terharu baca cerita kalian di papan.', 'sanggul', 3), T('Eyang Putri', 'Eyang mendoakan dari rumah dan hadir di hari H.', 'gamis', 4), T('Ilham', 'Selamat, sahabat!', 'kacamata', 5),
];
