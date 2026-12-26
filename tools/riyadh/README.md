# Alat Taman Riyadh

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini.

- **Memotong gambar:** `cut.py` membaca sembilan lukisan berlatar biru (`1.jpg` sampai `9.jpg`), membuang latarnya, menghitung peta tumbuh, lalu menulis `public/assets/riyadh/*.webp` dan `src/riyadh-atlas.js`.

  ```sh
  pip install numpy pillow scipy scikit-image
  python tools/riyadh/cut.py FOLDER_LUKISAN .
  ```
