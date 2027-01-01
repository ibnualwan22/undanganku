// The demo of Gerbang Bulan: a studio session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/gerbang-bulan/foto/${name}.webp`, alt, caption });
export const contoh = {
  couple: [
    { name: 'Meilani', fullName: 'Meilani Putri Wijaya', family: 'Putri pertama\nBapak Hendra Wijaya & Ibu Lina Kusuma' },
    { name: 'Evan', fullName: 'Evan Pratama Hartono', family: 'Putra kedua\nBapak Budi Hartono & Ibu Sari Dewi' },
  ],
  introduction: 'Dengan memohon rida Allah, kami mengundang Bapak, Ibu, dan Saudara sekalian ke hari pernikahan kami.',
  closingText: 'Terima kasih atas doa dan kehadiran Anda.',
  location: 'Semarang', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', date: '2027-08-21T09:00:00+07:00',
  events: [
    { title: 'Akad Nikah', subtitle: 'IKRAR SUCI', start: '2027-08-21T09:00:00+07:00', end: '2027-08-21T10:00:00+07:00', venue: 'Masjid Agung Baiturrahman', address: 'Jl. Pandanaran No. 126, Semarang', mapQuery: 'Masjid Baiturrahman Semarang' },
    { title: 'Resepsi', subtitle: 'SYUKURAN', start: '2027-08-21T11:00:00+07:00', end: '2027-08-21T14:00:00+07:00', venue: 'Gedung Taman Teratai', address: 'Jl. Gajahmada No. 8, Semarang', mapQuery: 'Gedung Semarang' },
  ],
  coverPhoto: '/assets/gerbang-bulan/foto/sampul.webp',
  couplePhoto: '/assets/gerbang-bulan/foto/tawa.webp',
  gallery: [
    F('galeri-berdua', 'Meilani dan Evan berdiri berdampingan, Meilani memakai qipao merah marun bersulam emas', 'Kainnya dipilih bersama Mama.'), F('galeri-tawa', 'Meilani dan Evan tertawa bersama', 'Fotografernya baru saja salah sebut nama.'),
    F('duduk', 'Meilani dan Evan duduk berdampingan menikmati teh di meja kayu', 'Teh melati, kesukaan kami berdua.'), F('teh', 'Tangan Meilani memegang cangkir teh bergambar bunga peoni', 'Cangkir peninggalan Nenek.'),
  ],
  story: [
    { year: '2021', title: 'Bertemu', text: 'Satu kelompok di kegiatan kampus, lalu sering pulang searah.' },
    { year: '2026', title: 'Lamaran', text: 'Dua keluarga duduk bersama, minum teh, dan menyepakati niat baik ini.', photo: '/assets/gerbang-bulan/foto/cerita-duduk.webp' },
    { year: '2027', title: 'Menikah', text: 'Kami memulai perjalanan baru, dengan doa Anda.', photo: '/assets/gerbang-bulan/foto/cerita-teh.webp' },
  ],
  sampleWishes: [
    ['Bu Ratna', 'Semoga sakinah, mawaddah, warahmah. Sampai bertemu di hari bahagianya.'], ['Dimas dan Rani', 'Selamat ya! Senang sekali melihat kalian sampai di hari ini.'], ['Om Liong', 'Rukun terus, saling menjaga. Doa kami menyertai.'],
    ['Aulia', 'Mei, akhirnya! Aku datang paling pagi.'], ['Ustaz Hamid', 'Barakallahu lakuma wa baraka alaikuma, wa jama’a bainakuma fi khair.'], ['Kak Kevin', 'Evan, jangan lupa hafalan akadnya.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/gerbang-bulan/foto/mei.webp', x: 50, y: 34, zoom: 1.25 }, { src: '/assets/gerbang-bulan/foto/evan.webp', x: 50, y: 30, zoom: 1.25 }];
