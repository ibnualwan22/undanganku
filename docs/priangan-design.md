# Priangan

Undangan adat Sunda di atas kain bordir. Mesinnya sama dengan Truntum: halaman digulir ke bawah, dan setiap bagian menyusun dirinya sendiri, satu komponen lalu berikutnya. Priangan, dari *parahyangan*, adalah tanah tinggi Jawa Barat: gunung, kebun teh, dan sawah bertingkat.

Truntum memakai batik indigo dan janur. Priangan sengaja berbeda: hijau daun teh, gading, kuning kunyit, merah bata, dan cokelat bambu.

## Ciri khas

**Kujang.** Sampulnya dua lembar kain bordir yang bertemu di tengah. Setiap lembar membawa satu kujang, dan pangkal gagangnya bertemu di rangkaian bunga seperti kancing. Saat undangan dibuka, kedua lembar terbuka ke samping. Kujang kecil dari kuningan muncul lagi di kedua sisi tanda "&" dan di bingkai mempelai pria. Kujang tegak dan condong keluar, tidak bersilang, supaya terbaca sebagai pusaka dan bukan senjata.

**Setiap komponen seperti sedang dibordir.** Jarum membuat tusuk jelujur di sepanjang garis, lalu benang mengisi bidangnya mengikuti arah serat pada gambar. Di sampul, jarum yang sama menjahit nama kedua mempelai.

## Perjalanan tamu

| Bagian | Yang muncul |
| --- | --- |
| Sampul | Dua lembar kain, tali rotan di tengah, sepasang kujang di atas bunga, lalu nama |
| Pembuka | *Wilujeng sumping* dalam aksara Sunda. Gunung beratap datar seperti Tangkuban Parahu, curug, hutan bambu, kebun teh, sawah, dan imah julang ngapak yang dihinggapi dua japati |
| Mempelai | Pemidangan bordir. Potret pertama diberi siger, potret kedua diberi bendo |
| Cerita | Kartu di atas batik rereng Garut, disambung benang jelujur |
| Galeri | Satu foto besar yang berganti sendiri, di bawah renda yang tergantung di galah bambu |
| Hitung mundur | Empat angklung, satu untuk setiap angka. Angklung bergoyang saat angkanya berganti |
| Akad | Payung geulis terbuka dan berputar pelan |
| Resepsi | Ki Lengser berjalan masuk, diikuti pagar ayu dan pembawa payung |
| Kehadiran, hadiah | Kendi, telur, dan harupat dari upacara nincak endog; kotak seserahan dan kain terlipat |
| Ucapan | Bokor sawer. Setiap doa menjatuhkan koin, permen, sirih, beras kuning, atau kunyit ke kain |
| Penutup | Sepasang merak ngibing, lalu japati dilepas ke langit |

Acara ketiga dan seterusnya bergantian memakai payung dan Ki Lengser. Bagian yang tidak punya isi tidak ditampilkan.

## Foto yang cocok

Sama dengan Truntum: potret, foto utama, dan galeri 2:3 tegak minimal 800 × 1200; foto babak cerita 4:3 mendatar minimal 1200 × 900. Keterangannya tertulis di admin, di atas setiap tempat unggah.

## Cara kerja

- `src/priangan.js` menyusun komponen dan menyimpan kata-katanya; `src/priangan.css` berisi huruf, warna, kain, dan gerak yang hanya dimiliki desain ini; `src/priangan-contoh.js` berisi isi demo.
- `src/gulir.js` dan `src/batik.js` dipakai bersama Truntum. `--serap` menentukan selebar apa tepi warna yang sedang mengisi: lebar untuk lilin batik, tipis untuk benang.
- Pilihan `ikut` pada komponen membuatnya bergerak setiap kali angka hitung mundur yang disebut berganti. Hanya angklung detik yang bergerak setiap detik, dan berhenti saat tidak terlihat.
- Nama panjang di sampul dan penutup mengecil mengikuti perkiraan lebarnya (`lebar` di `src/gulir.js`), di kedua desain adat.
- Tepi luar rangkaian bunga di sudut berbentuk lurus. Di adegan pembuka, letaknya dihitung dari tepi halaman supaya tetap menempel di layar pendek.
- *Reduced motion* menampilkan semuanya langsung di tempatnya; angklung, payung, dan saweran diam.
