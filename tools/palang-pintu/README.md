# Alat Palang Pintu

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini. Pemotongnya `tools/truntum/potong.py`, yang mengenali latar biru sendiri; pembuat ubinnya dari `tools/priangan/gambar.py`, dan pembersih warna emas dari `tools/suntiang/gambar.py`.

```sh
pip install numpy pillow scipy
python tools/palang-pintu/gambar.py FOLDER_LEMBAR FOLDER_POTONGAN .
```

- **`gambar.py`** memotong lembar berlatar biru, lalu menulis `public/assets/palang-pintu/*.webp` dan `src/palang-pintu-atlas.js`. Komponen di `CARVED` dan `LAND` juga mendapat `-garis.webp` (garis gergaji) dan `-waktu.webp` (urutan gergaji dan catnya). `clean` membuang pinggiran ungu serta bayangan di bawah hantaran, dan menyamakan kain di bahu jawara muda. Tambahkan nama komponen, `latar`, `papan-kayu`, `tegel`, atau `foto` di belakang perintah untuk mengerjakan sebagian. Jangan menjalankan dua proses sekaligus, karena keduanya menulis atlas yang sama.
- **`katalog.cjs`** memotret sampul untuk katalog. Jalankan aplikasi dulu, lalu `node tools/palang-pintu/katalog.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.

Prompt setiap lembar ada di `docs/assets.md`. Nama berkas lembarnya: `rumah`, `ondel`, `alam`, `langit`, `elang`, `pintu`, `jawara`, `salam`, `petasan`, `tanjidor`, `masjid`, `kerak`, `hantaran`, `kepala`, `mahkota`, `rangkaian`, `bunga`, `bingkai`, `garis`, `latar-sampul`, `latar-pagi`, `latar-malam`, `tegel`, `potret`, dan `momen`, semuanya `.jpg`.
