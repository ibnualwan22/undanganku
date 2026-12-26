# Alat Sungai Nil

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini.

- **Memotong gambar:** `cut.py` membaca sepuluh lukisan (`1.jpg` sampai `10.jpg`, urutan dan prompt-nya ada di `docs/assets.md`), lalu menulis `public/assets/nil/*.webp` dan `src/nil-atlas.js`. Bagian yang sama dengan desain lukisan lain ada di `tools/cutout.py`.

  ```sh
  pip install numpy pillow scipy scikit-image
  python tools/nil/cut.py FOLDER_LUKISAN .
  ```

- **Membuat font dan tanda hieroglif:** `fonts.py` membaca font asli dari Google Fonts, lalu menulis `nil-pahat.woff2`, `quattrocento-*.woff2`, dan `src/nil-glyphs.js`. Nama berkas yang dicari tertulis di awal skrip.

  ```sh
  pip install fonttools brotli
  python tools/nil/fonts.py FOLDER_FONT .
  ```

- **Memperbarui gambar katalog:** jalankan aplikasi, lalu `node tools/nil/art.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.
