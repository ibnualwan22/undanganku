# Alat Priangan

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini. Pemotongnya meminjam `tools/truntum/potong.py` dan `kemas.py`.

```sh
pip install numpy pillow scipy
python tools/priangan/gambar.py FOLDER_LEMBAR FOLDER_POTONGAN .
```

- **`gambar.py`** memotong lembar berlatar magenta, lalu menulis `public/assets/priangan/*.webp` dan `src/priangan-atlas.js`. Komponen di `DRAWN` juga mendapat `-garis.webp` (tusuk jelujur) dan `-waktu.webp` (urutan benang mengisi). Semua sekaligus memerlukan lebih dari satu menit; tambahkan nama komponen, `kain`, `latar`, atau `foto` di belakang perintah untuk mengerjakan sebagian.
- **`katalog.cjs`** memotret sampul untuk katalog. Jalankan aplikasi dulu, lalu `node tools/priangan/katalog.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.

Prompt setiap lembar ada di `docs/assets.md`. Nama berkas lembarnya: `imah`, `kujang`, `langit`, `lanskap`, `payung`, `angklung`, `lengser`, `merak`, `japati`, `siger`, `upacara`, `sawer`, `rangkaian`, `satuan`, `bingkai`, `kain-penutup`, `latar-pembuka`, `latar-malam`, `kain-gading`, `kain-hijau`, `kain-rereng`, `pembatas`, `foto-potret`, dan `foto-momen`.
