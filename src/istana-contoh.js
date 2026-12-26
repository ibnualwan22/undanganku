// Guests of the demo kingdom. A real invitation shows only its own guests.
const T = (nama, ucapan, jenis, warna, jumlah = 1) => ({ id: `contoh-${nama}`, nama, ucapan, jenis, warna, jumlah });
export const tamuContoh = [
  T('Om Hendra', 'Semoga istana kecil kalian selalu penuh tawa dan keberkahan.', 'sepuh', 0, 2), T('Tante Mira', 'Akhirnya sang putri dijemput pangerannya. Tante terharu.', 'ibunda', 0, 2), T('Rizky', 'Aku datang paling awal, jamuannya jangan dihabiskan dulu!', 'ksatria', 0),
  T('Dewi Lestari', 'Bahagia selamanya, versi dunia nyata. Selamat, kalian!', 'jelita', 0, 2), T('Bayu', 'Barakallahu lakuma. Rombongan kantor siap memenuhi aula.', 'bangsawan', 0, 4), T('Nisa', 'Undangannya secantik pengantinnya.', 'putri', 0),
  T('Keluarga Wijaya', 'Doa terbaik dari kami sekeluarga di Surabaya.', 'sepuh', 1, 5), T('Hana', 'Semoga setiap hari kalian terasa seperti dongeng.', 'putri', 1), T('Pak Surya', 'Selamat menempuh hidup baru. Rukun sampai rambut memutih.', 'sepuh', 2, 2),
  T('Fajar', 'Dari teman sebangku sampai teman hidup. Selamat!', 'bangsawan', 1), T('Bu Ratna', 'Muridku dulu, sekarang sudah jadi pengantin. Ibu bangga.', 'ibunda', 2), T('Intan', 'Aku mau berfoto dengan naganya, boleh?', 'jelita', 2),
  T('Ustadz Hanif', 'Barakallahu laka wa baraka alaika wa jama\'a bainakuma fii khair.', 'bangsawan', 4), T('Laras', 'Semoga lancar sampai hari H, aamiin.', 'putri', 3), T('Dimas', 'Berangkat dari Bandung naik kuda besi.', 'ksatria', 3),
  T('Mbak Wulan', 'Akhirnya sah sebentar lagi!', 'ibunda', 3, 2), T('Agus', 'Ikut senang. Nanti kita berfoto di gerbang.', 'bangsawan', 2), T('Tari', 'Gaunku sudah siap dari bulan lalu.', 'jelita', 1),
  T('Pak Joko', 'Semoga dilancarkan segala urusannya.', 'sepuh', 4, 2), T('Aisyah', 'Semoga jadi pasangan dunia akhirat.', 'putri', 5), T('Yoga', 'Ksatria mana yang kebagian jaga kue?', 'ksatria', 1), T('Tante Endah', 'Kadonya sudah masuk peti harta, ya.', 'ibunda', 5, 3),
  T('Reza', '', 'ksatria', 2), T('Maya', 'Terharu baca kisah kalian di buku dongeng.', 'jelita', 3), T('Eyang Putri', 'Eyang mendoakan dari rumah dan hadir di hari H.', 'ibunda', 4), T('Ilham', 'Selamat, sahabat!', 'bangsawan', 5),
];
