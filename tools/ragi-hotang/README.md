# Alat Ragi Hotang

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini. Beberapa langkahnya dipinjam dari `tools/walasuji/gambar.py` dan `tools/truntum/kemas.py`.

```sh
pip install numpy pillow scipy
python tools/ragi-hotang/gambar.py FOLDER_LEMBAR FOLDER_POTONGAN .
```

- **`kunci.py`** membuang latar magenta. Latarnya magenta karena danau, gorga, dan pinus sudah memakai biru, merah, dan hijau.
- **`gambar.py`** memotong lembar, lalu menulis `public/assets/ragi-hotang/*.webp` dan `src/ragi-hotang-atlas.js`. Kelima gendang taganing, ogung, bagian depan tandok, dan sayap burung layang-layang dipisahkan supaya bisa bergerak sendiri. Tambahkan nama komponen di belakang perintah untuk mengerjakan sebagian. Jangan menjalankan dua proses sekaligus, karena keduanya menulis atlas yang sama.
- **`katalog.cjs`** memotret sampul untuk katalog. Jalankan aplikasi dulu, lalu `node tools/ragi-hotang/katalog.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.

Prompt setiap lembar ada di `docs/assets.md`. Nama berkas lembarnya: `air`, `beras`, `bingkai`, `bukit`, `gorga`, `hidangan`, `kampung`, `kartu`, `kertas`, `langit`, `malam`, `momen`, `ogung`, `pagi`, `panel`, `pembatas`, `penari`, `pohon`, `potret`, `rangkaian`, `rumah`, `satuan`, `senja`, `solu`, `sortali`, `taganing`, `ulos-lebar`, `ulos`, semuanya `.jpg`.
