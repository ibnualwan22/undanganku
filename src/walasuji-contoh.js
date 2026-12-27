// The demo of Walasuji: a wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/walasuji/foto/${name}.webp`, alt, caption });
const TEMPAT = { venue: 'Rumah keluarga Hasanuddin', address: 'Leang-Leang, Bantimurung, Kabupaten Maros', mapQuery: 'Leang-Leang Bantimurung Maros' };
export const contoh = {
  couple: [
    { name: 'Tenri', fullName: 'Tenri Lestari', family: 'Putri pertama\nBapak Hasanuddin & Ibu Hj. Rosmini' },
    { name: 'Fajar', fullName: 'Fajar Daeng Naba', family: 'Putra kedua\nBapak Syamsul & Ibu Nurhayati' },
  ],
  location: 'Maros, Sulawesi Selatan', timeZone: 'Asia/Makassar', timeZoneLabel: 'WITA', date: '2027-06-20T09:00:00+08:00',
  events: [
    { title: 'Akad Nikah', subtitle: 'AWAL SEBUAH JANJI', start: '2027-06-20T09:00:00+08:00', end: '2027-06-20T10:00:00+08:00', ...TEMPAT },
    { title: 'Resepsi', subtitle: 'MERAYAKAN KEBERSAMAAN', start: '2027-06-20T11:00:00+08:00', end: '2027-06-20T14:00:00+08:00', ...TEMPAT },
  ],
  gallery: [
    F('dermaga', 'Tenri dan Fajar berjalan bergandengan di dermaga kayu, sebuah pinisi bersandar di belakang mereka', 'Paotere, jam tujuh pagi. Anginnya sudah kencang.'), F('rammang', 'Keduanya duduk di perahu kayu di sungai yang diapit tebing kapur dan nipah', 'Rammang-Rammang, tempat Tenri sering ikut neneknya.'),
    F('cincin', 'Tangan keduanya di atas lipa sabbe yang terlipat', 'Lipa’ sabbe dari Sengkang, ditenun tantenya Fajar.'), F('beranda', 'Keduanya duduk di bangku kayu di beranda rumah panggung', 'Beranda rumah Puang.'), F('senja', 'Keduanya berdiri di pantai menghadap pinisi saat matahari terbenam', 'Sore terakhir sebelum Fajar berlayar lagi.'),
  ],
  couplePhoto: '/assets/walasuji/foto/tangga.webp',
  story: [
    { year: '2019', title: 'Satu payung di Paotere', text: 'Hujan turun waktu Fajar membongkar muatan. Tenri menunggu paman, dan payungnya cukup untuk berdua.' },
    { year: '2022', title: 'Surat dari Bima', text: 'Tiga minggu tanpa sinyal, Fajar menulis surat. Suratnya tiba dua hari setelah orangnya.', photo: '/assets/walasuji/foto/rammang.webp' },
    { year: '2026', title: 'Mammanu’-manu’', text: 'Keluarga Fajar datang bertanya baik-baik. Jawabannya sudah ditulis Tenri di kertas kecil, disimpan di saku.', photo: '/assets/walasuji/foto/cincin.webp' },
  ],
  sampleWishes: [
    ['Puang Aji Rosdiana', 'Semoga sakinah, mawaddah, warahmah. Barongko untuk tamu sudah Puang siapkan.'], ['Daeng Sikki', 'Selamat, adikku. Layarnya sudah terkembang, jangan surut pulang.'], ['Rizka & Dimas', 'Bahagia terus, kalian. Kami terbang dari Surabaya hari Sabtu.'],
    ['Ibu Hasnah', 'Barakallahu lakuma. Semoga rukun sampai tua.'], ['Farhan', 'Akhirnya payungnya dikembalikan juga.'], ['Kak Uni', 'Tenri, jangan lupa makan. Nanti pingsan di pelaminan.'], ['Nadia', 'Lancar sampai hari H, sayang!'], ['Awak KM Cahaya', 'Kami libur melaut demi kalian.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/walasuji/foto/tenri.webp', x: 50, y: 30, zoom: 1.3 }, { src: '/assets/walasuji/foto/fajar.webp', x: 50, y: 30, zoom: 1.3 }];
