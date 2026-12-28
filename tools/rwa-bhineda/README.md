# Alat Rwa Bhineda

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini. Pemotongnya `tools/truntum/potong.py`, yang mengenali latar biru sendiri; beberapa langkahnya dipinjam dari `tools/walasuji/gambar.py` dan `tools/truntum/kemas.py`.

```sh
pip install numpy pillow scipy
python tools/rwa-bhineda/gambar.py FOLDER_LEMBAR FOLDER_POTONGAN .
```

- **`gambar.py`** memotong lembar berlatar biru, lalu menulis `public/assets/rwa-bhineda/*.webp` dan `src/rwa-bhineda-atlas.js`. Bagian yang bergerak sendiri (lidah, rahang, mata, kaki, sampian) dipisahkan dari gambarnya, dan setiap komponen beremas mendapat topeng `-emas`. Tambahkan nama komponen, `ekor`, `latar`, `kain`, `prada`, atau `foto` di belakang perintah untuk mengerjakan sebagian. Jangan menjalankan dua proses sekaligus, karena keduanya menulis atlas yang sama.
- **`katalog.cjs`** memotret sampul untuk katalog. Jalankan aplikasi dulu, lalu `node tools/rwa-bhineda/katalog.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.

Prompt setiap lembar ada di `docs/assets.md`. Nama berkas lembarnya: `barong`, `bingkai`, `candi`, `danau`, `gebogan`, `gelungan`, `gunung`, `kain`, `keben`, `kulkul-a`, `kulkul-b`, `langit`, `layangan`, `leak`, `malam`, `momen`, `pagi`, `pembatas`, `penari`, `penjaga`, `penjor`, `potret`, `prada`, `pura`, `rangkaian`, `satuan`, `senja`, semuanya `.jpg`.
