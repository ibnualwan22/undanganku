# Gerbang Bulan

Desain gulir (`gulir`) bertema taman klasik Tionghoa bergaya lukisan *gongbi* dan *shanshui*: sutra gading, merah marun kekaisaran, hijau giok, dan emas. Pembukanya sebuah film pendek melewati gerbang bulan, lalu halaman sesudahnya tenang dengan peoni, cabang plum, dan lampion yang bergoyang lembut tertiup angin.

## Warna dan huruf

- Merah marun `#6e1420`, sutra gading `#f7f1e6`, emas `#c89b4b`, dan tinta gelap `#2b1a18`.
- Judul dan nama: Shippori Mincho B1. Isi: Rosario.

## Pembuka

`src/gerbang-bulan-film.js` menggambar semuanya dari satu jam: `lihat(t)` selalu menghasilkan gambar yang sama untuk nilai `t` yang sama.

1. Foto sampul mengecil hingga tampak berada di dalam bukaan bundar gerbang bulan (*Moon Gate*) berdinding merah marun dan beratap genting giok.
2. Dua daun pintu kayu berukir sepasang burung hong (*paired phoenixes*) dan peoni bergeser menutup. Pohon plum mekar di kanan-kiri halaman, rumpun peoni tumbuh di sudut batu, kelopak merah muda dan burung murai melintas.
3. Daun pintu terbuka ke danau berjembatan batu lengkung yang bayangannya membentuk lingkaran bulan, lalu kamera berjalan masuk melewati rumpun teratai.
4. Danau itu menjadi halaman pertama: riak air bergerak perlahan, kabut lembah mengalir di kaki bukit giok, tiga ikan koi berenang di bawah permukaan, dan sepasang bebek mandarin mengapung berdampingan.

Durasi pembuka sekitar 11 detik, dengan tombol **Lewati**. Tanpa foto sampul, gerbang bulan yang tertutup menjadi sampulnya dan film dimulai dari sana. Dengan `prefers-reduced-motion`, sampul dan danau tampil sebagai lukisan diam.

`desain.buka` mengembalikan promise dan `tundaIsi: 'film'`, sehingga `src/gulir.js` menunggu film selesai sebelum membuka isi undangan.

## Angin

`src/angin.js` menggerakkan peoni, cabang pohon plum, rangkaian bunga, dan lampion gantung. Setiap kepingan memiliki peta jarak di `angin/`: pangkal atau kait atas tetap diam, batang dan rumbai melentur mengikuti hembusan dari kiri setiap 6,8 detik. Kanvas WebGL hanya aktif selama kepingan terlihat di layar.

## Halaman

- **Ayat** di atas kertas sutra gading dengan lambang gerbang bulan emas dan rangkaian peoni.
- **Mempelai** di kartu sutra berbingkai ganda emas-marun, dinaungi dua lampion merah dan sepasang burung murai yang terbang masuk lalu hinggap di tepinya. Potret berbentuk kapsul yang dipeluk sabit peoni.
- **Cerita** menyusuri satu pohon plum mekar, satu dahan untuk setiap babak.
- **Galeri** satu bingkai besar dengan peoni di dua sudut.
- **Hitung mundur** di bawah foto berdua yang melebur ke kain damask merah marun bersulam awan-peoni, diapit sepasang lampion istana.
- **Acara**: lambang cincin emas untuk akad, teko upacara teh untuk resepsi, dan gerbang bulan untuk acara ketiga, dengan sudut awan emas dan rumpun peoni di kaki kartu.
- **Kehadiran & Hadiah**: lambang sepasang lampion emas dan angpao emas berukir peoni.
- **Ucapan**: setiap doa memekarkan satu kuncup atau bunga teratai.
- **Penutup**: danau paviliun di bawah sinar bulan purnama, foto berdua di dalam bulannya (atau lukisan purnama bila tanpa foto berdua) dan sepasang bebek mandarin di permukaan air.

## Foto

| Tempat | Rasio |
| --- | --- |
| Sampul | 9:16, sisakan ruang kosong di atas kepala |
| Berdua | 1:1, tampil di hitung mundur dan di dalam bulan penutup |
| Potret, galeri | 2:3 |
| Cerita | 4:3 |
