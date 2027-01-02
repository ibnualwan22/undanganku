// Demo data for Amplop Renda: an Indonesian invitation with Arabic headings and names.
const F = (name, alt, caption = '') => ({ src: `/assets/amplop-renda/foto/${name}.webp`, alt, caption });
const TEMPAT = { venue: 'Pendopo Kenanga', address: 'Jl. Kenanga No. 12, Lowokwaru\nKota Malang, Jawa Timur', mapQuery: 'Lowokwaru Kota Malang' };
export const contoh = {
  quote: 'ومن آياته أن خلق لكم من أنفسكم أزواجا لتسكنوا إليها وجعل بينكم مودة ورحمة إن في ذلك لآيات لقوم يتفكرون (الروم : ٢١)',
  introduction: 'Dengan memohon rahmat dan rida Allah, kami mengundang Bapak, Ibu, dan Saudara untuk hadir di hari pernikahan kami.',
  couple: [
    { name: 'Fatimah', nameArabic: 'فاطمة', fullName: 'Fatimah Az Zahra', family: 'Putri dari\nBapak H. Hasan Basri\ndan Ibu Hj. Zainab' },
    { name: 'Ali', nameArabic: 'علي', fullName: 'Ali Al Farisi', family: 'Putra dari\nBapak H. Muhammad Yusuf\ndan Ibu Hj. Maryam' },
  ],
  location: 'Kota Malang', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', date: '2027-10-31T08:00:00+07:00',
  events: [
    { title: 'Akad Nikah', subtitle: '', start: '2027-10-31T08:00:00+07:00', end: '2027-10-31T10:00:00+07:00', ...TEMPAT },
    { title: 'Resepsi', subtitle: '', start: '2027-10-31T11:00:00+07:00', end: '2027-10-31T15:00:00+07:00', ...TEMPAT },
  ],
  gallery: [
    F('pengantin', 'Pengantin bergaun putih berdiri di lorong tua, dilihat dari belakang', 'Langkah pelan menuju hari yang ditunggu.'),
    F('buket', 'Tangan kedua mempelai menggenggam buket bunga putih', 'Bunga putih, dan tangan yang tidak lagi sendiri.'),
    F('dekat', 'Kedua mempelai saling menatap dan tersenyum', 'Tatapan yang sama sejak pertama bertemu.'),
    F('beranda', 'Kedua mempelai berdiri di beranda rumah tua', 'Di beranda rumah nenek, sore itu.'),
    F('bunga', 'Buket mawar putih dari dekat', 'Mawar yang dipetik pagi hari.'),
  ],
  couplePhoto: '/assets/amplop-renda/foto/beranda.webp',
  story: [
    { year: '2023', title: 'Pertama Bertemu', text: 'Berawal dari pertemuan sederhana di sebuah majelis. Kami tidak menyangka takdir sedang menuntun langkah.' },
    { year: '2025', title: 'Tumbuh Bersama', text: 'Waktu mengajarkan kami arti sabar dan saling memahami. Dua keluarga pun saling mengenal.' },
    { year: '2027', title: 'Masa Depan Kami', text: 'Dengan penuh syukur, kami memulai babak baru dalam ikatan suci pernikahan.' },
  ],
  giftIntro: 'Doa restu Anda adalah karunia terindah bagi kami. Jika ingin memberi tanda kasih, dapat melalui rekening berikut.',
  sampleWishes: [
  { name: 'Ustaz Salman', message: 'Barakallahu lakuma wa baraka alaikuma wa jama’a bainakuma fi khair.' },
  { name: 'Keluarga Bu Rahma', message: 'Semoga rumah tangganya sakinah, mawaddah, dan rahmah. Kami pasti datang.' },
  { name: 'Hana dan Farhan', message: 'Selamat ya, Fatimah dan Ali. Bahagia selalu sampai surga.' },
  ],
  closingText: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak, Ibu, dan Saudara berkenan hadir dan memberikan doa restu.',
};
export const potretContoh = [{ src: '/assets/amplop-renda/foto/wanita.webp', x: 50, y: 40, zoom: 1 }, { src: '/assets/amplop-renda/foto/pria.webp', x: 50, y: 40, zoom: 1 }];
