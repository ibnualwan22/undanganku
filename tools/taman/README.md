# Alat Taman Melati

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini.

- **Memotong gambar:** `cut.py` membaca sembilan lukisan berlatar biru (`1.jpg` sampai `9.jpg`), membuang latarnya, menghitung peta tumbuh, lalu menulis `public/assets/taman/*.webp` dan `src/taman-atlas.js`. Lukisan aslinya tidak disimpan di repo; urutan dan prompt-nya ada di `docs/assets.md`. Bagian yang sama dengan Hanami ada di `tools/cutout.py`.

  ```sh
  pip install numpy pillow scipy scikit-image
  python tools/taman/cut.py FOLDER_LUKISAN .
  ```

- **Memperbarui gambar katalog:** jalankan aplikasi, lalu `node tools/taman/art.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.
