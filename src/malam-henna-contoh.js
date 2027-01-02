// Demo data for Malam Henna: an Arab-style invitation with a henna night before the wedding.
const F = (name, alt, caption = '') => ({ src: `/assets/malam-henna/foto/${name}.webp`, alt, caption });
const TEMPAT = { venue: 'Pendopo Kenanga', address: 'Jl. Kenanga No. 12, Lowokwaru\nKota Malang, Jawa Timur', mapQuery: 'Lowokwaru Kota Malang' };
export const contoh = {
  quote: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً (الروم : ٢١)',
  introduction: 'Dengan memohon rahmat dan rida Allah, kami mengundang Bapak, Ibu, dan Saudara untuk hadir di hari bahagia kami.',
  couple: [
    { name: 'Fatimah', nameArabic: 'فاطمة', fullName: 'Fatimah Az Zahra', family: 'Putri dari\nBapak H. Hasan Basri\ndan Ibu Hj. Zainab' },
    { name: 'Ali', nameArabic: 'علي', fullName: 'Ali Al Farisi', family: 'Putra dari\nBapak H. Muhammad Yusuf\ndan Ibu Hj. Maryam' },
  ],
  location: 'Kota Malang', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', date: '2027-10-31T08:00:00+07:00',
  events: [
    { title: 'Malam Henna', subtitle: '', start: '2027-10-30T19:30:00+07:00', end: '2027-10-30T22:00:00+07:00', ...TEMPAT },
    { title: 'Akad Nikah', subtitle: '', start: '2027-10-31T08:00:00+07:00', end: '2027-10-31T10:00:00+07:00', ...TEMPAT },
    { title: 'Resepsi', subtitle: '', start: '2027-10-31T11:00:00+07:00', end: '2027-10-31T15:00:00+07:00', ...TEMPAT },
  ],
  gallery: [
    F('berdua', 'Kedua mempelai berdiri di bawah gapura kayu berukir', 'Satu pintu, dua hati, satu tujuan.'),
    F('henna', 'Tangan pengantin sedang dilukis henna', 'Malam ketika doa digambar di telapak tangan.'),
    F('dekat', 'Kedua mempelai saling menatap dan tersenyum', 'Tatapan yang sama sejak pertama bertemu.'),
    F('tangan', 'Dua tangan berhenna dengan gelang emas', 'Tangan yang siap menggenggam selamanya.'),
  ],
  couplePhoto: '/assets/malam-henna/foto/berdua.webp',
  story: [
    { year: '2023', title: 'Pertama Bertemu', text: 'Berawal dari pertemuan sederhana di sebuah majelis. Kami tidak menyangka takdir sedang menuntun langkah.' },
    { year: '2025', title: 'Tumbuh Bersama', text: 'Waktu mengajarkan kami arti sabar dan saling memahami. Dua keluarga pun saling mengenal.' },
    { year: '2027', title: 'Menuju Akad', text: 'Dengan penuh syukur, kami memulai babak baru dalam ikatan suci pernikahan.' },
  ],
  giftIntro: 'Doa restu Anda adalah karunia terindah bagi kami. Jika ingin memberi tanda kasih, dapat melalui rekening berikut.',
  sampleWishes: [
    { name: 'Ustazah Aminah', message: 'Barakallahu lakuma wa baraka alaikuma wa jama’a bainakuma fi khair.' },
    { name: 'Keluarga Bu Rahma', message: 'Semoga rumah tangganya sakinah, mawaddah, dan rahmah. Kami pasti datang.' },
    { name: 'Hana dan Farhan', message: 'Selamat ya, Fatimah dan Ali. Bahagia selalu sampai surga.' },
  ],
  closingText: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak, Ibu, dan Saudara berkenan hadir dan memberikan doa restu.',
};
export const potretContoh = [{ src: '/assets/malam-henna/foto/wanita.webp', x: 50, y: 40, zoom: 1 }, { src: '/assets/malam-henna/foto/pria.webp', x: 50, y: 40, zoom: 1 }];
