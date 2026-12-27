// The demo of Palang Pintu: a wedding session of a couple that does not exist. A couple's own invitation shows only their own photos.
const F = (name, alt, caption = '') => ({ src: `/assets/palang-pintu/foto/${name}.webp`, alt, caption });
const TEMPAT = { venue: 'Rumah keluarga H. Rohmat', address: 'Srengseng Sawah, Jagakarsa, Jakarta Selatan', mapQuery: 'Srengseng Sawah Jagakarsa Jakarta Selatan' };
export const contoh = {
  couple: [
    { name: 'Laila', fullName: 'Laila Nurhasanah', family: 'Putri kedua\nBapak H. Rohmat & Ibu Hj. Maysaroh' },
    { name: 'Husni', fullName: 'Husni Mubarok', family: 'Putra pertama\nBapak Marzuki & Ibu Nurlela' },
  ],
  location: 'Srengseng Sawah, Jakarta Selatan',
  events: [
    { title: 'Akad Nikah', subtitle: 'AWAL SEBUAH JANJI', start: '2027-06-20T09:00:00+07:00', end: '2027-06-20T10:00:00+07:00', ...TEMPAT },
    { title: 'Resepsi', subtitle: 'MERAYAKAN KEBERSAMAAN', start: '2027-06-20T11:00:00+07:00', end: '2027-06-20T14:00:00+07:00', ...TEMPAT },
  ],
  gallery: [
    F('kampung', 'Laila dan Husni bergandengan di jalan kampung, sepasang ondel-ondel berjalan di belakang mereka', 'Diikutin ondel-ondel dari gang sebelah.'), F('opelet', 'Keduanya duduk berdampingan di dalam opelet dan saling tersenyum', 'Opelet pinjaman Babeh. Mesinnya masih idup.'),
    F('roti', 'Tangan keduanya memegang roti buaya', 'Roti buaya, tanda setia.'), F('serambi', 'Keduanya duduk di bangku kayu di teras rumah', 'Teras tempat kami pertama ngobrol lama.'), F('teras', 'Keduanya memandang kebun dari teras', 'Sore, abis semua tamu pulang.'),
  ],
  couplePhoto: '/assets/palang-pintu/foto/pintu.webp',
  story: [
    { year: '2020', title: 'Es selendang mayang', text: 'Kami antre di gerobak yang sama di Setu Babakan. Mangkuknya tinggal satu, jadi kami bagi dua.' },
    { year: '2023', title: 'Teras Engkong', text: 'Husni datang mau pinjam tangga. Pulangnya jam sepuluh malam, tangganya ketinggalan.', photo: '/assets/palang-pintu/foto/serambi.webp' },
    { year: '2026', title: 'Bawa roti buaya', text: 'Keluarga Husni datang membawa hantaran. Roti buayanya sebesar bantal, dan Laila langsung ketawa.', photo: '/assets/palang-pintu/foto/roti.webp' },
  ],
  sampleWishes: [
    ['Engkong Naman', 'Burung perkutut di atas dahan,\nterbang sebentar, balik lagi.\nRumah tangga dijalanin pelan-pelan,\nsabarnya ditambah tiap hari.'], ['Encing Mumun', 'Semoga sakinah, mawaddah, warahmah. Encing yang bikin asinannya.'], ['Bang Jali', 'Selamet ye! Petasannya udah gue siapin tiga renceng.'],
    ['Rizka & Dimas', 'Bahagia terus, kalian. Kami datang bareng dari Bekasi.'], ['Bu Tuti', 'Barakallahu lakuma. Semoga rukun sampai tua.'], ['Farhan', 'Akhirnya tangganya dibalikin juga.'], ['Mpok Ipeh', 'Jangan lupa makan, pengantin!'], ['Nadia', 'Lancar sampai hari H, Laila sayang.'],
  ].map(([name, message]) => ({ name, message })),
};
export const potretContoh = [{ src: '/assets/palang-pintu/foto/laila.webp', x: 50, y: 34, zoom: 1.3 }, { src: '/assets/palang-pintu/foto/husni.webp', x: 50, y: 30, zoom: 1.3 }];
