// The demo of Rwa Bhineda: a wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/rwa-bhineda/foto/${name}.webp`, alt, caption });
const TEMPAT = { venue: 'Griya keluarga Adnyana', address: 'Banjar Nyuh Kuning, Ubud, Gianyar', mapQuery: 'Banjar Nyuh Kuning Ubud Gianyar' };
export const contoh = {
  quote: 'Tinggallah bersama di sini, jangan pernah berpisah. Capailah umur yang panjang, bermain dengan anak dan cucu, bersukacita di rumah kalian sendiri. (Rgveda X.85.42)',
  introduction: 'Atas asung kertha wara nugraha Ida Sang Hyang Widhi Wasa, kami mengundangmu hadir di hari pernikahan kami.',
  couple: [
    { name: 'Ayu', fullName: 'Ni Putu Ayu Lestari', family: 'Putri pertama\nBapak I Wayan Sudarma & Ibu Ni Made Rai' },
    { name: 'Wira', fullName: 'I Made Wira Adnyana', family: 'Putra kedua\nBapak I Nyoman Adnyana & Ibu Ni Ketut Sari' },
  ],
  location: 'Ubud, Bali', timeZone: 'Asia/Makassar', timeZoneLabel: 'WITA', date: '2027-07-11T09:00:00+08:00',
  events: [
    { title: 'Upacara Pawiwahan', subtitle: 'AWAL SEBUAH JANJI', start: '2027-07-11T09:00:00+08:00', end: '2027-07-11T11:00:00+08:00', ...TEMPAT },
    { title: 'Resepsi', subtitle: 'MERAYAKAN KEBERSAMAAN', start: '2027-07-11T16:00:00+08:00', end: '2027-07-11T20:00:00+08:00', ...TEMPAT },
  ],
  gallery: [
    F('penjor-foto', 'Ayu dan Wira berjalan di jalan desa di bawah deretan penjor', 'Penjornya dibuat pemuda banjar, tiga malam.'), F('sawah-foto', 'Keduanya di pematang sawah berundak', 'Sawah kakeknya Wira. Lumpurnya ikut pulang.'),
    F('canang-foto', 'Tangan keduanya memegang canang sari', 'Canang pertama yang kami buat berdua. Agak miring.'), F('bale-foto', 'Keduanya duduk di bale dengan busana payas agung', 'Dua jam dirias, lima menit duduk.'), F('tanah-lot-foto', 'Keduanya dari belakang, memandang pura di tengah laut saat senja', 'Menunggu air surut.'),
  ],
  couplePhoto: '/assets/rwa-bhineda/foto/angkul.webp',
  story: [
    { year: '2018', title: 'Layangan putus', text: 'Layangan Wira jatuh di jemuran rumah Ayu. Ia datang minta maaf, lalu datang lagi keesokan harinya tanpa layangan.' },
    { year: '2021', title: 'Belajar menabuh', text: 'Ayu menari, Wira memegang gangsa. Selama setahun nadanya selalu terlambat setengah ketuk.', photo: '/assets/rwa-bhineda/foto/bale-foto.webp' },
    { year: '2026', title: 'Memadik', text: 'Keluarga Wira datang pada hari baik. Hujan turun waktu mereka sampai, dan nenek Ayu bilang itu pertanda bagus.', photo: '/assets/rwa-bhineda/foto/canang-foto.webp' },
  ],
  sampleWishes: [
    ['Nenek Rai', 'Rahajeng, cucuku. Semoga langgeng dan rukun sampai tua.'], ['Kadek Sinta', 'Akhirnya! Aku siap menari sampai malam.'], ['Dimas & Putri', 'Selamat, kalian. Kami naik kapal dari Banyuwangi hari Jumat.'],
    ['Bli Gede', 'Wira, gangsanya jangan telat lagi, ya.'], ['Ibu Ketut', 'Semoga selalu saling menjaga.'], ['Maria', 'Bahagia terus, Ayu sayang!'], ['Sekaa Teruna Nyuh Kuning', 'Penjornya aman. Selamat menempuh hidup baru.'], ['Pak Agus', 'Doa terbaik untuk kalian berdua.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/rwa-bhineda/foto/ayu.webp', x: 50, y: 30, zoom: 1.2 }, { src: '/assets/rwa-bhineda/foto/wira.webp', x: 50, y: 30, zoom: 1.2 }];
