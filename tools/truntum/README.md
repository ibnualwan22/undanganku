# Alat Truntum

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini.

```sh
pip install numpy pillow scipy
python tools/truntum/potong.py FOLDER_GAMBAR FOLDER_POTONGAN
python tools/truntum/kemas.py FOLDER_POTONGAN FOLDER_GAMBAR .
```

- **`potong.py`** membaca empat belas lembar berlatar magenta dan menulis setiap komponennya sebagai PNG. Sisa cahaya magenta di tepi dan di dalam gambar ikut dibersihkan. Nama lembarnya ada di `SHEETS`; prompt setiap lembar ada di `docs/assets.md`.
- **`kemas.py`** menulis `public/assets/truntum/*.webp` dan `src/truntum-atlas.js`, sekitar 15 detik. Komponen di `DRAWN` juga mendapat `-garis.webp` (garis yang digores canting) dan `-waktu.webp` (kapan setiap titik tercapai). Angka di belakangnya menentukan dari mana canting mulai.
- **`katalog.cjs`** memotret sampul untuk katalog. Jalankan aplikasi dulu, lalu `node tools/truntum/katalog.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.
