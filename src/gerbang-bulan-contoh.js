// The demo of Gerbang Bulan: a studio session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/gerbang-bulan/foto/${name}.webp`, alt, caption });
export const contoh = {
  couple: [
    { name: 'Meilan', fullName: 'Meilan Azzahra Tanoto', family: 'Putri pertama\nBapak Hendra Tanoto & Ibu Lestari' },
    { name: 'Yusuf', fullName: 'Yusuf Adi Wijaya', family: 'Putra kedua\nBapak Budi Wijaya & Ibu Siti Aminah' },
  ],
  introduction: 'Dengan memohon rida Allah, kami mengundang Bapak, Ibu, dan Saudara sekalian ke hari pernikahan kami.',
  closingText: 'Terima kasih atas doa dan kehadiran Anda.',
  location: 'Lasem', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', date: '2027-09-18T08:00:00+07:00',
  events: [
    { title: 'Akad Nikah', subtitle: 'IKRAR SUCI', start: '2027-09-18T08:00:00+07:00', end: '2027-09-18T09:30:00+07:00', venue: 'Masjid Al-Hikmah', address: 'Jl. Peony No. 12, Lasem', mapQuery: 'Masjid Lasem' },
    { title: 'Teh Pai', subtitle: 'UPACARA MINUM TEH', start: '2027-09-18T10:30:00+07:00', end: '2027-09-18T12:00:00+07:00', venue: 'Rumah Keluarga Tanoto', address: 'Jl. Kembang Plum No. 8, Lasem', mapQuery: 'Lasem Rembang' },
    { title: 'Resepsi', subtitle: 'SYUKURAN', start: '2027-09-18T18:00:00+07:00', end: '2027-09-18T21:00:00+07:00', venue: 'Taman Telaga Teratai', address: 'Jl. Telaga No. 3, Lasem', mapQuery: 'Lasem Rembang' },
  ],
  coverPhoto: '/assets/gerbang-bulan/foto/sampul.webp',
  couplePhoto: '/assets/gerbang-bulan/foto/tawa.webp',
  gallery: [
    F('teh', 'Meilan dan Yusuf duduk berdampingan di meja teh sambil memegang cangkir', 'Kencan pertama kami juga begini: teh hangat dan banyak cerita.'), F('galeri-tawa', 'Meilan dan Yusuf tertawa bersama', 'Tidak ada yang ingat apa leluconnya.'),
    F('cangkir', 'Tangan Meilan memegang cangkir porselen bergambar peony', 'Cangkir peninggalan Oma.'), F('galeri-berdua', 'Meilan dan Yusuf berdiri berdampingan dengan busana burgundy', 'Bordirnya selesai tepat tiga bulan.'),
  ],
  story: [
    { year: '2021', title: 'Bertemu', text: 'Kami duduk semeja di kedai teh yang penuh, lalu pulang membawa nomor satu sama lain.' },
    { year: '2026', title: 'Sangjit', text: 'Dua keluarga bertukar seserahan dan menyepakati niat baik ini.', photo: '/assets/gerbang-bulan/foto/cerita-teh.webp' },
    { year: '2027', title: 'Menikah', text: 'Kami memulai perjalanan baru, dengan doa Anda.', photo: '/assets/gerbang-bulan/foto/cerita-cangkir.webp' },
  ],
  sampleWishes: [
    ['Bu Ratna', 'Semoga sakinah, mawaddah, warahmah. Sampai bertemu di hari bahagianya.'], ['Koh Andre', 'Selamat, Meilan dan Yusuf! Semoga langgeng dan selalu rukun.'], ['Oma Lian', 'Oma doakan kalian sehat, bahagia, dan banyak rezeki.'],
    ['Aulia', 'Meilan, akhirnya! Aku datang paling pagi.'], ['Ustaz Hamid', 'Barakallahu lakuma wa baraka alaikuma, wa jama’a bainakuma fi khair.'], ['Kak Bagus', 'Yusuf, jangan lupa hafalan akadnya.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/gerbang-bulan/foto/perempuan.webp', x: 50, y: 40, zoom: 1 }, { src: '/assets/gerbang-bulan/foto/lelaki.webp', x: 50, y: 40, zoom: 1 }];
