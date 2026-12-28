# Ragi Hotang

Undangan adat Batak Toba yang berdiri seperti buku pop-up di tepi Danau Toba. Mesinnya sama dengan Truntum, Priangan, Suntiang, Palang Pintu, Walasuji, dan Rwa Bhineda: halaman digulir ke bawah, dan setiap bagian menyusun dirinya sendiri. Ragi hotang adalah motif ulos yang biasa disampirkan ke kedua pengantin. *Hotang* berarti rotan, lambang ikatan yang kuat.

Semua gambarnya potongan kertas berlapis: rumah bolon, bukit, air, bahkan gendang. Yang bukan kertas hanya ulosnya, karena ulos adalah inti acaranya. Warnanya tiga warna gorga (merah bata, hitam jelaga, putih kapur), lalu biru danau, hijau pinus, dan jerami.

## Ciri khas

**Ulos yang terangkat.** Sampulnya selembar ulos yang menutup layar, dengan kartu nama bergorga di atasnya. Saat tamu mengetuk *Buka undangan*, ulosnya terangkat dari kedua sudut bawah dan membawa kartunya. Di baliknya bukit, danau, pohon, dan rumah bolon berdiri satu per satu. Lamanya 2,05 detik. Ulosnya digambar di kanvas supaya lipatannya mengikuti gerak kain.

**Kertas yang berdiri.** Setiap komponen terlipat rebah, lalu berdiri di tempatnya, seperti halaman buku pop-up. Yang menggantung dilipat dari atas. Tidak ada yang bergoyang dan tidak ada warna tambahan.

**Taganing.** Pada hitung mundur, satu dari lima gendang dipukul setiap detik. Di pengujung menit kelimanya dipukul beruntun.

**Boras sipir ni tondi.** Papan di atas formulir kehadiran bertuliskan *Kami tunggu*. Kalau tamu menulis nama dan memilih *Ya*, namanya tertulis di papan begitu papan itu terlihat lagi, beras ditaburkan, dan *Horas!* muncul tiga kali. Kalau tamu tidak bisa datang, tulisannya tetap *Kami tunggu*.

## Perjalanan tamu

| Bagian | Yang muncul |
| --- | --- |
| Sampul | Ulos ragi hotang, kartu nama bergorga, nama tamu, dan rangkaian kembang sepatu |
| Pembuka | *Horas!* dengan aksara Batak. Rumah bolon, sopo, Samosir, air terjun, dan solu bolon yang melintas; burung layang-layang lewat |
| Mempelai | Foto berdua di rumah bolon, lalu ulos naik menyelimuti pinggirnya tanpa menutup wajah. Potret pertama memakai sortali, potret kedua memakai bulang-bulang. Nama lengkap ditulis juga dalam aksara Batak |
| Cerita | Solu berlayar dari babak ke babak. Setiap babak airnya makin dalam dan muatannya bertambah satu, sampai enam; perahu besar menunggu di akhir |
| Galeri | Satu foto besar yang berganti sendiri |
| Hitung mundur | Malam di danau, taganing dipukul setiap detik |
| Pemberkatan | Ogung dipukul |
| Pesta adat | Empat penari tortor di depan rumah bolon, naik turun bersama |
| Kehadiran | Papan nama, beras, dan formulir; di bawahnya hidangan pesta |
| Hadiah | Amplop turun ke dalam tandok, seperti *tumpak* |
| Ucapan | Malam di danau. Setiap doa menyalakan satu bintang, sampai 35 bintang |
| Penutup | Malam berganti senja. *Mauliate*, lalu *Horas!* tiga kali |

Acara ketiga memakai alat musik lain; acara berikutnya mengulang dari yang pertama. Bagian yang tidak punya isi tidak ditampilkan.

Tamu bisa mengetuk *Tambahkan umpasa* di bawah kotak ucapan. Umpasanya ditambahkan di bawah tulisan tamu beserta artinya, dan ketukan berikutnya menggantinya.

## Yang sengaja tidak dipakai

Sigale-gale, tunggal panaluan, tugu, sarkofagus, tengkorak kerbau, dan ulos sibolang tidak dipakai, karena berhubungan dengan kematian, upacara datu, atau juga dipakai saat berduka. Hiasan payudara (*adop-adop*) pada gorga juga tidak dipakai. Hidangannya ikan mas arsik, lappet, dan sirih, tanpa daging, supaya cocok untuk keluarga Kristen maupun muslim.

## Aksara Batak

Nama lengkap mempelai dialihkan otomatis oleh `src/aksara-batak.js` memakai Noto Sans Batak. Konsonan penutup suku kata mendapat *pangolat*, dan *ng* di akhir suku kata menjadi *hamisaran*. *K* dan *h* memakai huruf yang sama, seperti kebiasaan Toba. Huruf yang tidak ada diganti yang terdekat, misalnya *f* menjadi *pa*. Kalau keluarga punya ejaan sendiri, tulisannya bisa berbeda; aksaranya hanya hiasan dan tidak dibacakan pembaca layar.

## Hal yang perlu diperiksa keluarga

- **Umpasa dan ejaan aksara perlu diperiksa penutur Batak Toba** sebelum desain ini dijual. Empat umpasa ada di `src/ragi-hotang.js` (`UMPASA`) dan satu pepatah ada di demo:
  - *Bintang na rumiris*, *Sahat-sahat ni solu*, dan *Dangka ni arirang* ditemukan di beberapa sumber, tetapi ejaannya berbeda-beda.
  - *Rimbur ni pakkat*: baris pertama dan artinya ada di sumber; baris sisanya belum.
  - *Ijuk pangihot ni hodong, ulos pangihot ni holong* ditemukan dengan beberapa ejaan.
- Salam *Horas* dan *Mauliate* selalu tampil.
- Demo memakai Pemberkatan dan Pesta Adat. Keluarga muslim mengganti judul acaranya menjadi Akad di admin.
- Bentuk sortali, bulang-bulang, dan ulos yang dipakai berbeda antar keluarga dan daerah. Gambarnya ada di `public/assets/ragi-hotang/`.

## Foto yang cocok

Foto utama pasangan tegak 3:4, minimal 900 × 1200. Potret mempelai dan galeri tegak 2:3, minimal 800 × 1200. Foto babak cerita 4:3 mendatar, minimal 1200 × 900. Keterangannya tertulis di admin, di atas setiap tempat unggah. Pada foto utama, bagian bawahnya tertutup ulos, jadi wajah sebaiknya di separuh atas.

## Cara kerja

- `src/ragi-hotang.js` menyusun komponen, menyimpan kata-katanya, dan menggerakkan ulos, papan nama, umpasa, serta pukulan taganing; `src/ragi-hotang.css` berisi huruf, warna, dan gerak yang hanya dimiliki desain ini; `src/ragi-hotang-contoh.js` berisi isi demo.
- `berdiri` di `src/ragi-hotang.js` memunculkan komponennya, sebagai ganti `naik.js`.
- Bukit, air, dan semak adalah `pita`: gambar selebar layar yang ditempel berlapis dan bergeser berbeda saat digulir.
- Kelima gendang, ogung, dan bagian depan tandok dipotong terpisah dari gambarnya, supaya bisa dipukul dan amplopnya bisa masuk ke dalam.
- `latar-malam` dan `latar-senja` punya susunan lapisan yang sama, jadi malam bisa berganti menjadi senja di penutup.
- Nama yang panjang dan terdiri dari beberapa kata ditulis dua baris di kartu sampul (`data-dua` di `src/gulir.js`).
- *Reduced motion* menampilkan semuanya langsung di tempatnya, dan foto tidak berganti sendiri.

## Sumber

Ulos dan mangulosi: [Acintya ISI Surakarta](https://jurnal.isi-ska.ac.id/index.php/acintya/article/download/5117/3792/16164), [Good News From Indonesia](https://www.goodnewsfromindonesia.id/2023/11/04/tradisi-mangulosi-pada-pernikahan-batak-toba), [detikEdu](https://www.detik.com/edu/detikpedia/d-5817187/mengenal-ulos-kain-tenun-khas-suku-batak-yang-penuh-makna). Beras dan *Horas* tiga kali: [JOM Unri](https://jom.unri.ac.id/index.php/JOMFSIP/article/download/33139/31867). Tumpak di tandok: [Nusantara UM Tapsel](https://jurnal.um-tapsel.ac.id/index.php/nusantara/article/download/20324/11831). Taganing: [Jurnal Seni Musik Unnes](https://journal.unnes.ac.id/sju/jsm/article/view/9291/5956). Gorga dan boraspati: [Gorga](https://en.wikipedia.org/wiki/Gorga_(art)), [Boraspati ni Tano](https://en.wikipedia.org/wiki/Boraspati_ni_Tano). Solu: [Wikipedia](https://en.wikipedia.org/wiki/Solu). Sigale-gale: [Wikipedia](https://en.wikipedia.org/wiki/Sigalegale). Umpasa: [Pestabatak](https://pestabatak.com/kumpulan-umpama-umpasa-adat-batak-toba/), [Horas Batak](http://horassbatak.blogspot.com/2015/05/umpasa-umpama-dan-falsafah-batak.html), [TobaTabo](https://www.tobatabo.com/news/batak/4140+7-umpasa-yang-umum-disampaikan-kepada-pengantin-batak-toba.html), [Unimed](https://jurnal.unimed.ac.id/2012/index.php/sasindo/article/download/7651/6469).
