# Alat Hanami

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini.

- **Memotong gambar:** `cut.py` membaca sepuluh lukisan (`1.jpg` sampai `10.jpg`, urutan dan prompt-nya ada di `docs/assets.md`), lalu menulis `public/assets/hanami/*.webp` dan `src/hanami-atlas.js`. Bagian yang sama dengan Taman Melati ada di `tools/cutout.py`.

  ```sh
  pip install numpy pillow scipy scikit-image
  python tools/hanami/cut.py FOLDER_LUKISAN .
  ```

- **Memperbarui gambar katalog:** jalankan aplikasi, lalu `node tools/hanami/art.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.
