# Alat Suntiang

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini. Pemotongnya `tools/truntum/potong.py`, yang mengenali latar biru sendiri; pembuat ubin kainnya dari `tools/priangan/gambar.py`.

```sh
pip install numpy pillow scipy
python tools/suntiang/gambar.py FOLDER_LEMBAR FOLDER_POTONGAN .
```

- **`gambar.py`** memotong lembar berlatar biru, lalu menulis `public/assets/suntiang/*.webp` dan `src/suntiang-atlas.js`. Komponen di `WOVEN` dan `LAND` juga mendapat `-garis.webp` (benang lungsi) dan `-waktu.webp` (urutan benang pakan). `warm` mengembalikan warna emas pada benang tipis yang terkena cahaya latar; `tidy` membuang jumbai tanpa tali dan bayangan di bawah dalamak. Tambahkan nama komponen, `rak`, `kain`, `latar`, atau `foto` di belakang perintah untuk mengerjakan sebagian.
- **`katalog.cjs`** memotret sampul untuk katalog. Jalankan aplikasi dulu, lalu `node tools/suntiang/katalog.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.

Prompt setiap lembar ada di `docs/assets.md`. Nama berkas lembarnya: `rumah`, `suntiang`, `alam`, `langit`, `itiak`, `balam`, `kembang`, `talempong`, `carano`, `tari`, `bajamba`, `motif`, `rangkaian`, `bunga`, `bingkai`, `tabir`, `garis`, `latar-sampul`, `latar-pagi`, `latar-malam`, `kain-gading`, `kain-marun`, `potret`, dan `momen`, semuanya `.jpg`.
