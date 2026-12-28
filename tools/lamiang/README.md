# Alat Lamiang

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini. Beberapa langkahnya dipinjam dari `tools/walasuji/gambar.py` dan `tools/truntum/kemas.py`.

```sh
pip install numpy pillow scipy
python tools/lamiang/gambar.py FOLDER_LEMBAR FOLDER_POTONGAN .
```

- **`kunci.py`** membuang latar biru. Latarnya biru karena manik hitam, putih, merah, kuning, dan hijau sudah dipakai semua komponennya.
- **`gambar.py`** memotong lembar, lalu menulis `public/assets/lamiang/*.webp` dan `src/lamiang-atlas.js`. Tiang gapura dipanjangkan untuk layar HP, garantung dilepas dari gantungannya, bagian depan balanga dipisahkan, hiasan kepala disusun ulang menjadi lima bulu tegak, dan langit pagi dibuat dari barisan manik langit senja. Tambahkan nama komponen di belakang perintah untuk mengerjakan sebagian. Jangan menjalankan dua proses sekaligus, karena keduanya menulis atlas yang sama.
- **`katalog.cjs`** memotret sampul untuk katalog. Jalankan aplikasi dulu, lalu `node tools/lamiang/katalog.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.

Prompt setiap lembar ada di `docs/assets.md`. Nama berkas lembarnya: `balanga`, `betang`, `bingkai`, `gapura`, `garantung`, `garing`, `hidangan`, `hutan`, `jukung`, `kartu`, `kepala`, `lamiang`, `langit`, `malam`, `momen`, `nyamu`, `panel`, `pembatas`, `penari`, `pesilat`, `pohon`, `potret`, `rangkaian`, `satuan`, `senja`, `sulur`, `sungai`, `tingang`, semuanya `.jpg`. Lembar `pagi` belum ada.
