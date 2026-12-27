# Suntiang

Undangan adat Minang di atas songket Pandai Sikek. Mesinnya sama dengan Truntum dan Priangan: halaman digulir ke bawah, dan setiap bagian menyusun dirinya sendiri, satu komponen lalu berikutnya. Namanya dari suntiang, hiasan kepala emas yang dipakai anak daro.

Truntum membatik dengan indigo, Priangan membordir dengan hijau teh. Suntiang menenun, dengan merah marun, hitam, emas tua, dan gading.

## Ciri khas

**Suntiang yang mekar.** Suntiang disusun dari kembang satuan, seperti memasangnya di kepala: bungo sarunai di bawah, bungo gadang di atasnya, lalu kambang goyang di puncak, dengan sepasang merak di tengah dan jurai di kedua sisi. Kembangnya mekar satu per satu dari bawah, lalu baris paling atas terus bergetar halus. Suntiang ini muncul di belakang atap rumah gadang pada sampul, dan di atas potret mempelai wanita.

**Setiap komponen ditenun.** Benang lungsi terentang dulu, lalu benang emas lewat dari kiri ke kanan dan kembali lagi, baris demi baris, sampai gambarnya jadi. Judul, nama, dan pergantian foto di galeri memakai pola yang sama: barisnya masuk bergantian dari dua sisi. Di sampul, turak menenun nama kedua mempelai.

**Pelaminan.** Sampulnya pelaminan: lidah-lidah di atas, tabir di kedua sisi, songket di depan. Saat undangan dibuka, tabir tersingkap dan songketnya turun.

## Perjalanan tamu

| Bagian | Yang muncul |
| --- | --- |
| Sampul | Tabir, rumah gadang, suntiang yang mekar, dan songket bertenun nama |
| Pembuka | *Salamaik datang*. Matahari songket, gunung, ngarai, sawah, rumah gadang, sepasang rangkiang, dan dua burung balam |
| Mempelai | Bingkai ukir bergonjong. Potret pertama memakai suntiang, potret kedua memakai saluak |
| Cerita | Kartu berkepala songket, disambung benang marun |
| Galeri | Satu foto besar yang berganti sendiri, di bawah lidah-lidah |
| Hitung mundur | Empat talempong di atas raknya. Pemukul memukul talempong yang angkanya baru berganti |
| Akad | Carano di antara payung kuning dan marawa. Dalamak yang menutupinya disingkap |
| Resepsi | Tiga penari piring |
| Kehadiran | Dulang makan bajamba. Tudungnya diangkat, seolah tempat tamu sudah siap |
| Hadiah | Songket terlipat, peti berukir, dan kampia |
| Ucapan | Songket yang tergantung di balok ukir. Setiap doa menenun satu motif: pucuak rabuang, tampuak manggih, belah ketupat, saluak laka, itiak pulang patang, atau kaluak paku |
| Penutup | *Tarimo kasih*, lalu serombongan itiak pulang di depan rumah gadang |

Acara ketiga dan seterusnya bergantian memakai carano dan penari piring. Bagian yang tidak punya isi tidak ditampilkan.

## Hal yang bisa berbeda di setiap nagari

Urutan warna marawa di sini hitam, merah, kuning dari tiangnya, dan bentuk suntiangnya mengikuti yang umum dipakai sekarang. Kalau keluarga memakai urutan atau bentuk lain, ganti gambarnya di `public/assets/suntiang/`.

## Foto yang cocok

Sama dengan desain adat lain: potret, foto utama, dan galeri 2:3 tegak minimal 800 × 1200; foto babak cerita 4:3 mendatar minimal 1200 × 900. Keterangannya tertulis di admin, di atas setiap tempat unggah.

## Cara kerja

- `src/suntiang.js` menyusun komponen dan menyimpan kata-katanya; `src/suntiang.css` berisi huruf, warna, kain, dan gerak yang hanya dimiliki desain ini; `src/suntiang-contoh.js` berisi isi demo.
- `tajuk()` di `src/suntiang.js` menghitung letak setiap kembang suntiang dari empat busur (`CINCIN`). Semuanya satu komponen bagi mesin, jadi tidak ada antrean 66 kembang.
- Tenunannya memakai `src/batik.js` yang sama. `-waktu.webp` menyimpan urutan benang pakan: hijau angka besarnya, biru pecahannya, supaya benang meluncur mulus. `--pakan` memberi warna pada benang yang sedang dipasang.
- `desain.pukul` menggantikan goyangan bawaan komponen yang memakai `ikut`. Tanpa itu, komponen bergoyang seperti angklung di Priangan.
- *Reduced motion* menampilkan semuanya langsung di tempatnya: dalamak dan tudung sudah tersingkap, itiak berdiri berbaris, dan foto tidak berganti sendiri.
