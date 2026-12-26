# Alat Kelir

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini.

- **Memotong gambar:** `cut.py` membaca lima belas gambar (`1.jpg` sampai `15.jpg`, urutan dan prompt-nya ada di `docs/assets.md`), lalu menulis `public/assets/kelir/*.webp` dan `src/kelir-atlas.js`. Panggung, awan, bunga, dan satwa dipotong oleh `panggung.py`; tanaman kertas dan kertas bertepi awan digambar oleh `kertas.py`. Keduanya dipanggil dari sini. Bagian yang sama dengan desain lukisan lain ada di `tools/cutout.py`. Butuh sekitar setengah menit.

  ```sh
  pip install numpy pillow scipy scikit-image shapely
  python tools/kelir/cut.py FOLDER_GAMBAR .
  ```

- **Membuat font Kelir:** bentuk huruf ada di `bentuk.py` (garis untuk pena lebar dan pena halus), `huruf.py` menebalkannya menjadi font.

  ```sh
  pip install fonttools brotli shapely
  python tools/kelir/huruf.py tools/kelir/bentuk.py public/assets/fonts/kelir.woff2
  ```

- **Memperbarui gambar katalog:** jalankan aplikasi, lalu `node tools/kelir/art.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.
