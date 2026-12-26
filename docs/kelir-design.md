# Kelir

Undangan ini adalah pagelaran wayang semalam, dari malam sampai fajar. *Kelir* adalah kain layar tempat bayangan wayang jatuh. Mesinnya sama dengan [Taman Melati](taman-design.md); tokoh, awan, dan urutannya khusus desain ini.

Tokohnya **Rama dan Shinta**, karena keduanya memang pasangan di Ramayana. Arjuna berasal dari cerita lain (Mahabharata).

## Perjalanan tamu

| Slide | Tempat | Yang terjadi |
| --- | --- | --- |
| Sampul | Panggung kayu berukir | Gunungan di atas awan, kijang dan merak di sampingnya, nama pasangan di bawahnya |
| Buka kelir | | Gunungan bergetar, berputar, lalu terangkat; satwa menyingkir, Garuda melintas, dan kamera masuk melewati panggung |
| Pembuka | Pendopo, malam | Rama dan Shinta masuk dari kiri dan kanan, lalu saling memberi salam; dua burung melintas |
| Ayat | Pendopo, malam | Gunungan turun di bawah lampu blencong |
| Mempelai | Pendopo, malam | Potret di bingkai ukir; Shinta mendampingi mempelai wanita, Rama mempelai pria |
| Akad, resepsi | Gunung, tengah malam | Bulan terbit di belakang tokoh; gong dipukul di resepsi |
| Hitung mundur, cerita | Gunung, tengah malam | Kereta kencana masuk dari kiri dan berhenti di depan bulan; cerita di atas kertas bertepi awan |
| Galeri | Sawah, fajar | Foto di bingkai kertas dengan sudut ukiran |
| Kehadiran, hadiah | Sawah, fajar | Rama menunjuk gulungan lontar, Shinta di samping bonang |
| Ucapan | Sawah, fajar | Setiap ucapan menumbuhkan satu daun emas di gunungan |
| Penutup | Panggung kayu berukir | Gunungan ditancapkan kembali (*tancep kayon*), Rama dan Shinta memberi hormat |

Aturan geraknya sama dengan Taman Melati: satu geseran satu slide, pandangan lurus ke depan tanpa guncangan, dan tidak ada yang menggantung di udara. Tokoh, gunungan, kereta, satwa, dan foto selalu berdiri di atas awan. Tanaman selalu berkelompok dan tumbuh dari lautan awan di bawah layar, yang mendekat bersama setiap langkah.

## Tokoh wayang

- Setiap lengan terdiri dari dua bagian yang berputar di bahu dan siku, seperti wayang kulit asli. Tongkat tipisnya (*tuding*) ikut bergerak, kecuali di depan foto.
- Saat jauh dari layar, tokoh dan bayangannya buram; saat menempel, keduanya tajam.
- Tokoh dipilih dari kolom **Keluarga**: yang diawali "Putri" didampingi Shinta, yang diawali "Putra" didampingi Rama. Kalau tidak diawali keduanya, orang pertama didampingi Shinta.

## Panggung, awan, dan satwa

- Panggung digambar dari dua belahan yang dicerminkan. Tiangnya terdiri dari petak ukiran yang diulang, jadi tingginya mengikuti layar dan palang bawahnya selalu berada di bawah tombol, sepanjang apa pun nama pasangannya.
- Sayap Garuda, sayap burung, dan roda kereta adalah potongan terpisah: sayap terlipat di bahunya, roda berputar sejauh kereta berjalan.
- Lautan awan memakai tiga jajaran: cokelat di depan, emas di tengah, gading di belakang. Pada malam hari dua jajaran belakang berubah menjadi kabut sesuai warna tempatnya, supaya tidak menyilaukan.
- Pada HP yang dimiringkan tidak ada ruang di atas teks, jadi gunungan dan satwanya tidak ditampilkan di sampul.

## Mengisi undangan

- **Foto sampul (opsional)**: kalau diisi, foto itu tampil di dalam panggung, menggantikan gunungan dan satwa, lalu memudar ke kain. Kalau kosong, gunungan yang tampil.
- **Foto & dekorasi**: potret setiap mempelai tampil di bingkai lonjong dengan warna asli. Tanpa potret, tokohnya berdiri sendiri di tengah.
- Lima daun emas sudah tumbuh sejak awal, lalu bertambah satu untuk setiap ucapan, paling banyak 39.
- Desain ini tidak memakai nama Arab atau dekorasi bunga unggahan.

## Cara kerja

- `src/kelir.js` adalah temanya: cahaya setiap tempat, gerak tokoh, gunungan, dan lautan awan. Warna kertas setiap tempat ada di `PAPER`, sikap tangan ada di `POSES`.
- `src/kelir-sets.js` mengatur letak, ukuran, dan waktu muncul setiap benda. **Ubah berkas ini untuk menata ulang.**
- `src/kelir-papers.js` dan `src/kelir.css` membentuk teks, kertas bertepi awan, dan bingkai foto. Tinggi panggung di atas teks diatur dengan `--panggung`, ruang awan di bawahnya dengan `--awan`.
- `src/kelir-atlas.js` dihasilkan oleh `tools/kelir/cut.py`; jangan diubah dengan tangan.
- Langit dan tanah di luar gambar latar dilukis oleh kode (`BEYOND`), supaya cakrawala bisa diletakkan rendah dan teks selalu berada di langit yang tenang.
- *Reduced motion* menampilkan semua benda di tempatnya, tanpa gerak. Perangkat tanpa WebGL2 menampilkan kain kelir sebagai gambar diam dengan isi lengkap.

`?scene=low` dan `?scene=manual` bekerja seperti pada [desain 3D](immersive-design.md). Cara memotong ulang gambar ada di `tools/kelir/README.md`.
