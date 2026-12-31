// The demo of Gunungan Biru: a studio session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/gunungan-biru/foto/${name}.webp`, alt, caption });
export const contoh = {
  couple: [
    { name: 'Salma', fullName: 'Salma Azzahra', family: 'Putri pertama\nBapak Ahmad Fauzi & Ibu Nur Aini' },
    { name: 'Faris', fullName: 'Faris Ramadhan', family: 'Putra kedua\nBapak Hasan Basri & Ibu Siti Maryam' },
  ],
  introduction: 'Dengan memohon rida Allah, kami mengundang Bapak, Ibu, dan Saudara sekalian ke hari pernikahan kami.',
  closingText: 'Terima kasih atas doa dan kehadiran Anda.',
  location: 'Yogyakarta', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', date: '2027-06-12T09:00:00+07:00',
  events: [
    { title: 'Akad Nikah', subtitle: 'IKRAR SUCI', start: '2027-06-12T09:00:00+07:00', end: '2027-06-12T10:00:00+07:00', venue: 'Masjid Agung Al-Ikhlas', address: 'Jl. Melati No. 12, Yogyakarta', mapQuery: 'Masjid Yogyakarta' },
    { title: 'Resepsi', subtitle: 'SYUKURAN', start: '2027-06-12T11:00:00+07:00', end: '2027-06-12T14:00:00+07:00', venue: 'Pendopo Tirta Kencana', address: 'Jl. Kenanga No. 8, Yogyakarta', mapQuery: 'Pendopo Yogyakarta' },
  ],
  coverPhoto: '/assets/gunungan-biru/foto/sampul.webp',
  couplePhoto: '/assets/gunungan-biru/foto/tawa.webp',
  gallery: [
    F('duduk', 'Salma dan Faris duduk berdampingan di bangku kayu putih, Salma memegang buket anggrek', 'Bangku ini akhirnya kami bawa pulang.'), F('galeri-tawa', 'Salma dan Faris tertawa bersama', 'Fotografernya baru saja salah sebut nama.'),
    F('buket', 'Tangan Salma memegang buket anggrek biru dan putih', 'Anggrek biru, titipan Ibu.'), F('galeri-berdua', 'Salma dan Faris berdiri berdampingan dengan baju putih dan kain batik biru', 'Kain batiknya satu lembar, dibagi dua.'),
  ],
  story: [
    { year: '2022', title: 'Bertemu', text: 'Satu kelompok di kegiatan kampus, lalu sering pulang searah.' },
    { year: '2026', title: 'Lamaran', text: 'Dua keluarga duduk bersama dan menyepakati niat baik ini.', photo: '/assets/gunungan-biru/foto/cerita-duduk.webp' },
    { year: '2027', title: 'Menikah', text: 'Kami memulai perjalanan baru, dengan doa Anda.', photo: '/assets/gunungan-biru/foto/cerita-buket.webp' },
  ],
  sampleWishes: [
    ['Bu Ratna', 'Semoga sakinah, mawaddah, warahmah. Sampai bertemu di hari bahagianya.'], ['Dimas dan Rani', 'Selamat ya! Senang sekali melihat kalian sampai di hari ini.'], ['Pakde Joko', 'Rukun terus, saling menjaga. Doa kami menyertai.'],
    ['Aulia', 'Salma, akhirnya! Aku datang paling pagi.'], ['Ustaz Hamid', 'Barakallahu lakuma wa baraka alaikuma, wa jama’a bainakuma fi khair.'], ['Kak Bagus', 'Faris, jangan lupa hafalan akadnya.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/gunungan-biru/foto/salma.webp', x: 50, y: 40, zoom: 1.25 }, { src: '/assets/gunungan-biru/foto/faris.webp', x: 50, y: 28, zoom: 1.25 }];
