# Alat adegan 3D

Hanya dipakai saat mengembangkan Karpet Sadu dan Tirai Maroon. Undangan tidak memerlukan folder ini.

```sh
cd tools/scene
npm install
npm run three             # bangun ulang public/assets/vendor/three.min.js
node bake.mjs karpet 24   # hitung ulang cahaya Karpet Sadu
node bake.mjs tirai 24    # hitung ulang cahaya Tirai Maroon
```

- **Tambah fitur Three.js:** daftarkan namanya di `three-entry.js`, lalu jalankan `npm run three`.
- **Ubah bentuk bangunan** (`src/scene-karpet-city.js` atau `src/scene-tirai-hall.js`): jalankan `bake.mjs` untuk desain itu. Peta cahaya lama tidak cocok lagi dengan bentuk baru. Angka terakhir adalah jumlah sinar; makin besar makin halus dan makin lama. Memerlukan FFmpeg.
- **Perbarui poster dan gambar katalog:** jalankan aplikasi, lalu `node tools/scene/poster.cjs http://localhost:4173` dari folder proyek. Memerlukan Playwright dan FFmpeg. Poster sengaja tanpa nama pasangan karena dipakai semua undangan.
