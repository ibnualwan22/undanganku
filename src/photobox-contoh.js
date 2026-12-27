// The demo of Photobox: one photo session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, y, { x = 50, zoom = 1, caption = '' } = {}) => ({ src: `/assets/photobox/sesi/${name}.webp`, alt, caption, x, y, zoom });
const gallery = [
  F('utama', 'Salma dan Faris tertawa lepas ke arah kamera', 88, { zoom: 1.14, caption: 'Foto pertama, dan kami langsung tertawa.' }),
  F('salma', 'Salma tersenyum di depan latar kuning', 45, { zoom: 1.22, caption: 'Empat kali jepret, tidak ada yang siap.' }), F('faris', 'Faris tertawa di depan latar merah muda', 40, { zoom: 1.22 }), F('kaget', 'Salma dan Faris berwajah kaget', 72, { zoom: 1.18 }), F('damai', 'Salma dan Faris mengangkat dua jari', 60, { zoom: 1.08 }),
  F('tawa', 'Keduanya tertawa sampai mata terpejam', 20, { caption: 'Dua strip: satu untukmu, satu untukku.' }), F('kacamata', 'Keduanya memakai kacamata hitam besar', 20, { caption: 'Kacamatanya pinjam dari tukang foto.' }), F('intip', 'Keduanya mengintip dari sisi kiri dan kanan', 60), F('serius', 'Keduanya berpura-pura serius', 15, { caption: 'Yang ini katanya pose serius.' }),
  F('lambai', 'Keduanya melambaikan tangan', 20), F('cincin', 'Faris memegang kotak cincin di samping Salma', 28), F('tangan', 'Dua tangan dengan cincin nikah', 40), F('tunjuk', 'Keduanya saling menunjuk sambil tertawa', 22),
  F('konfeti', 'Keduanya di tengah hujan konfeti', 42, { caption: 'Konfetinya masih ada di saku jas.' }), F('punggung', 'Berdiri saling memunggungi dengan tangan bersedekap', 78, { zoom: 1.16 }), F('buket', 'Salma memegang buket, Faris menunjuknya', 82, { zoom: 1.18, caption: 'Buket yang ia rangkai sendiri.' }),
  F('bangku', 'Keduanya duduk berdampingan di bangku', 45, { caption: 'Sampai ketemu di hari itu!' }), F('bunga', 'Buket mawar putih di tangan keduanya', 45),
];
const wishes = [
  ['Tante Mira', 'Akhirnya! Tante sudah siapkan kebaya dari bulan lalu.', 'bingkai-garis'], ['Rizky', 'Jangan lupa sediakan photobox sungguhan, ya.', 'bingkai-tomat'], ['Bu Ratna', 'Semoga rukun sampai rambut memutih.', 'bingkai-kotak'],
  ['Hana & Bayu', 'Selamat, kalian! Kami datang paling awal.', 'bingkai-catur'], ['Pak Joko', 'Barakallahu lakuma. Doa terbaik dari Solo.', 'bingkai-bintik'], ['Intan', 'Fotonya bagus-bagus, aku minta satu strip!', 'bingkai-malam'],
];
export const contoh = {
  gallery, galleryPlan: gallery.length, sampleWishes: wishes.map(([name, message, frame]) => ({ name, message, frame })),
  coverPhoto: '/assets/photobox/sesi/lambai.webp', couplePhoto: '/assets/photobox/sesi/hati.webp', quote: 'Di antara begitu banyak foto, yang paling kutunggu adalah yang ada kamu di dalamnya.',
};
export const potretContoh = [{ src: '/assets/photobox/sesi/salma.webp', x: 50, y: 42, zoom: 1.2 }, { src: '/assets/photobox/sesi/faris.webp', x: 50, y: 40, zoom: 1.2 }];
