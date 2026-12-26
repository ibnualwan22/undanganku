# Sungai Nil

Desain bergaya buku sketsa perjalanan di Mesir. Tamu tidak berjalan, tetapi naik perahu: haluannya selalu terlihat di bawah layar, dan setiap geseran memajukannya satu slide. Mesinnya sama dengan [Taman Melati](taman-design.md); gambar, bentuk kertas, dan urutannya khusus desain ini.

Tidak ada gambar dewa, kuil, atau makam bergambar. Dari hieroglif hanya tanda huruf yang dipakai, karena undangan ini bisa memuat ayat Al-Qur'an.

## Perjalanan tamu

| Slide | Tempat | Yang terjadi |
| --- | --- | --- |
| Sampul | Sungai berteratai, pagi | Lembar papirus di rangka kayu berisi nama pasangan, dalam hieroglif dan huruf Latin |
| Naik perahu | | Papirus tergulung ke atas, rumpun menyibak ke samping, perahu maju |
| Pembuka | Pagi | Burung hud-hud datang membawa surat; surat itu jatuh dan terbuka menjadi undangan |
| Ayat | Pagi | Papirus panjang terurai dari tongkatnya |
| Mempelai | Pagi | Potret di dalam cincin nama, teratai mekar di bawahnya |
| Akad, resepsi | Piramida, senja | Layar perahu diturunkan dari tiangnya |
| Hitung mundur | Senja | Angka di ubin biru kehijauan, perahu layar lewat |
| Cerita | Senja | Papirus panjang; setangkai teratai mekar di antara dua babak |
| Galeri | Kairo lama, malam | Jendela kisi kayu terbuka dan memperlihatkan foto |
| Kehadiran, hadiah | Malam | Pelita dan lampion menyala |
| Ucapan | Malam | Setiap ucapan menyalakan satu lampion fanus |
| Penutup | Tangga tepi sungai | Papirus terurai kembali, perahu merapat |

Aturan geraknya sama dengan Taman Melati: satu geseran satu slide, pandangan lurus ke depan tanpa guncangan, tanaman selalu berkelompok, dan tidak ada yang menggantung di udara.

## Nama dalam hieroglif

- Nama panggilan ditulis **menurut bunyi**, bukan diterjemahkan. "Syifa" menjadi sy-i-f-a. Bunyi yang tidak ada padanannya memakai tanda terdekat.
- Setiap nama paling banyak memakai sembilan tanda. Nama panggilan yang terdiri dari beberapa kata hanya ditulis kata pertamanya.
- Nama yang tidak ditulis dengan huruf Latin tidak mendapat hieroglif.
- Untuk mematikannya, buka **Komponen → Nama dalam hieroglif**. Pilihan ini hanya muncul untuk desain Sungai Nil. Tanpa hieroglif, sampul dan penutup memakai pita teratai.

## Mengisi undangan

- **Foto & dekorasi**: potret setiap mempelai tampil di dalam cincin nama dengan warna asli. Tanpa potret, namanya tampil di papirus berbunga.
- Enam lampion fanus sudah menyala sejak awal, lalu bertambah satu untuk setiap ucapan.
- Galeri, ayat, dan bagian yang dinonaktifkan mengikuti aturan yang sama dengan Taman Melati. Desain ini tidak memakai nama Arab, foto sampul, atau dekorasi bunga unggahan.

## Cara kerja

- `src/nil.js` adalah temanya: tiga tempat beserta cahayanya, air, perahu, burung, dan gerak benda.
- `src/nil-sets.js` mengatur letak, ukuran, dan waktu muncul setiap benda. **Ubah berkas ini untuk menata ulang.**
- `src/nil-papers.js` dan `src/nil.css` membentuk papirus, layar, cincin nama, dan jendela kisi. Ruang di dalam kertas diatur dengan `--a`, `--b`, `--c`.
- `src/nil-names.js` mengeja nama dan menyusun tandanya di dalam cincin.
- `src/nil-atlas.js` dihasilkan oleh `tools/nil/cut.py` dan `src/nil-glyphs.js` oleh `tools/nil/fonts.py`; jangan diubah dengan tangan.
- *Reduced motion* menampilkan semua benda yang sudah terbuka, tanpa ayunan. Perangkat tanpa WebGL2 menampilkan sungai pagi sebagai gambar diam dengan isi lengkap.

`?scene=low` dan `?scene=manual` bekerja seperti pada [desain 3D](immersive-design.md). Cara memotong ulang gambar ada di `tools/nil/README.md`.
