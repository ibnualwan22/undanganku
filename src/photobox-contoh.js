// Photos of the demo. A couple's own invitation shows only their own.
const TAMAN = '/assets/wedding-garden.jpg', MOMEN = '/assets/wedding-moment.jpg', PESTA = '/assets/wedding-details.jpg', DIA = '/assets/monochrome-bride.webp', IA = '/assets/monochrome-groom.webp';
const F = (src, x, y, zoom, caption = '') => ({ src, x, y, zoom, caption, alt: ({ [TAMAN]: 'Buket bunga di tangan pengantin', [MOMEN]: 'Kursi putih di taman tempat akad', [PESTA]: 'Pengantin dan tamu melepas balon', [DIA]: 'Potret Salma', [IA]: 'Potret Faris' })[src] });
export const fotoContoh = [
  F(PESTA, 60, 60, 1.35, 'Sore itu, semua orang ikut merayakan.'),
  F(DIA, 50, 30, 1.1, 'Empat kali jepret, tidak ada yang siap.'), F(IA, 50, 25, 1.1), F(TAMAN, 66, 60, 1.25), F(MOMEN, 50, 30, 1.15),
  F(TAMAN, 60, 55, 1, 'Dua strip: satu untukmu, satu untukku.'), F(PESTA, 58, 70, 1.5), F(MOMEN, 50, 12, 1), F(PESTA, 46, 8, 1.7), F(MOMEN, 50, 62, 1), F(TAMAN, 72, 78, 1.6), F(PESTA, 12, 92, 1.6), F(PESTA, 86, 52, 2),
  F(TAMAN, 50, 50, 1, 'Buket yang ia rangkai sendiri.'), F(IA, 50, 18, 1.35), F(DIA, 50, 18, 1.35),
  F(PESTA, 50, 60, 1, 'Sampai ketemu di hari itu!'), F(MOMEN, 50, 50, 1),
];
export const ucapanContoh = [
  ['Tante Mira', 'Akhirnya! Tante sudah siapkan kebaya dari bulan lalu.', 'bingkai-garis'], ['Rizky', 'Jangan lupa sediakan photobox sungguhan, ya.', 'bingkai-tomat'], ['Bu Ratna', 'Semoga rukun sampai rambut memutih.', 'bingkai-kotak'],
  ['Hana & Bayu', 'Selamat, kalian! Kami datang paling awal.', 'bingkai-catur'], ['Pak Joko', 'Barakallahu lakuma. Doa terbaik dari Solo.', 'bingkai-bintik'], ['Intan', 'Fotonya bagus-bagus, aku minta satu strip!', 'bingkai-malam'],
].map(([name, message, frame]) => ({ name, message, frame }));
