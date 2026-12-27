# Walasuji

Undangan adat Bugis-Makassar dari sutra tipis berlapis. Mesinnya sama dengan Truntum, Priangan, Suntiang, dan Palang Pintu: halaman digulir ke bawah, dan setiap bagian menyusun dirinya sendiri. Namanya dari walasuji, gerbang anyaman bambu di depan rumah yang sedang punya hajat.

Empat adat sebelumnya digambar, dijahit, ditenun, dan digergaji di tempat. Di Walasuji komponennya naik lembut ke tempatnya, dan hanya kain yang digerakkan angin. Warnanya magenta dan koral di atas hijau laut muda, dengan kuning kunyit dan benang emas.

## Ciri khas

**Tirai dan pinisi.** Sampulnya gerbang walasuji di tepi pantai. Tirainya lipa' sabbe, dan nama kedua mempelai ada di kain yang tergantung di depannya. Saat tamu mengetuk *Buka undangan*: angin lewat membawa bunga, kain nama terangkat, tirai tertiup ke samping, dan tamu berjalan masuk ke arah pinisi. Lamanya 3,4 detik.

**Naik lembut.** Setiap komponen naik sedikit sambil menjadi jelas, dengan warna aslinya dan tanpa berubah bentuk. Yang menggantung turun dari atas. Bagian yang bergerak terus hanya yang memang tertiup angin: tirai, layar, dan bendera.

**Bendera nama tamu.** Di bawah formulir kehadiran ada pinisi dengan bendera panjang di tiangnya, bertuliskan *Kami tunggu*. Begitu tamu menulis nama dan memilih *Ya*, bendera diturunkan lalu naik lagi membawa namanya. Kalau tamu tidak bisa datang, benderanya tetap *Kami tunggu*.

## Perjalanan tamu

| Bagian | Yang muncul |
| --- | --- |
| Sampul | Gerbang walasuji, tirai lipa' sabbe, kain nama, sepasang payung, dan bunga di kakinya. Jarum emas menjahit nama kedua mempelai |
| Pembuka | *Salamakki' battu mae*. Karst Rammang-Rammang, nipah, ombak, dan pinisi yang mengembangkan tujuh layarnya satu per satu; dua kupu-kupu Bantimurung hinggap di bunga |
| Mempelai | Bingkai beratap timpa' laja. Potret pertama memakai saloko yang bergetar halus, potret kedua memakai songkok recca. Nama lengkap ditulis juga dalam aksara Lontara |
| Cerita | Lontar gulung ikut di atas layar. Kedua gulungannya berputar ke tahun babak yang sedang dibaca |
| Galeri | Satu foto besar yang berganti sendiri dengan sapuan halus |
| Hitung mundur | Empat bendera di balok walasuji membawa angkanya. Bendera detik tertiup setiap detik |
| Akad | Dua payung terbuka di atas hantaran walasuji, dengan gandrang dan puik-puik |
| Resepsi | Lima kipas pakarena terbuka bergantian, lalu tudung bosara terangkat dan kuenya terlihat |
| Kehadiran | Lentera sutra, formulir, dan bendera di tiang pinisi |
| Hadiah | Tumpukan sarung dan peti kayu; kartu rekening di atas lipa' sabbe |
| Ucapan | Nampan mappacci. Setiap ucapan menaruh satu lembar daun mengelilingi pacci, sampai 36 daun |
| Penutup | *Kurru sumange'*. Pinisi berlayar menjauh ke matahari terbenam |

Acara ketiga dan seterusnya bergantian memakai alat musik (gong, gandrang, kecapi), payung, dan kipas. Bagian yang tidak punya isi tidak ditampilkan.

## Aksara Lontara

Nama lengkap mempelai dan judul babak cerita dialihkan otomatis oleh `src/lontara.js`. Lontara menulis suku kata, jadi konsonan penutup tidak ditulis: *Bangkung* menjadi *ba-ngku*. Huruf yang tidak ada di Lontara diganti yang terdekat, misalnya *f* menjadi *pa*. Kalau keluarga punya ejaan sendiri, tulisannya bisa berbeda; aksaranya hanya hiasan dan tidak dibacakan pembaca layar.

## Hal yang bisa berbeda di setiap keluarga

Bugis dan Makassar punya sebutan dan busana yang sedikit berbeda, begitu juga antar daerah. Kalau keluarga memakai bentuk lain, ganti gambarnya di `public/assets/walasuji/`. *Salamakki' battu mae* berbahasa Makassar; keluarga Bugis bisa memakai *Salama' engkata pole*. Kata-katanya ada di `src/walasuji.js`.

## Foto yang cocok

Semua foto tegak 2:3, minimal 800 × 1200: foto utama pasangan, potret mempelai, dan galeri. Foto babak cerita 4:3 mendatar, minimal 1200 × 900. Keterangannya tertulis di admin, di atas setiap tempat unggah.

## Cara kerja

- `src/walasuji.js` menyusun komponen, menyimpan kata-katanya, dan menggerakkan tirai, bendera, serta lontar; `src/walasuji.css` berisi huruf, warna, kain, dan gerak yang hanya dimiliki desain ini; `src/walasuji-contoh.js` berisi isi demo.
- `src/naik.js` memunculkan komponen: naik paling jauh 44 piksel (54 untuk pemandangan yang lebih lebar dari layar) sambil menjadi jelas. Ia hanya memakai `transform` dan `opacity`, jadi ringan di HP. Bunga, daun, dan payung punya gerak sendiri di `src/walasuji.css`, dengan tempo yang sama.
- `src/sutra.js` menggerakkan tirai dan bendera (`kibar`). Kain digambar sebagai irisan tipis di kanvas; setiap irisan mengikuti satu gelombang, lalu satu gradasi memberi terang dan gelap menurut kemiringannya.
- Ketujuh layar pinisi dipotong dari kapalnya. Letaknya di `LAYAR`, dalam perseratus ukuran kapal.
- Tirai dan bendera hanya digambar selama terlihat.
- *Reduced motion* menampilkan semuanya langsung di tempatnya: layar sudah terkembang, tudung bosara sudah terbuka, tirai dan bendera diam, dan foto tidak berganti sendiri.
