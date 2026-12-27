# Alat Walasuji

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini. Pemotongnya `tools/truntum/potong.py`, yang mengenali latar biru sendiri; pengemasnya `tools/truntum/kemas.py`.

```sh
pip install numpy pillow scipy
python tools/walasuji/gambar.py FOLDER_LEMBAR FOLDER_POTONGAN .
```

- **`gambar.py`** memotong lembar berlatar biru, lalu menulis `public/assets/walasuji/*.webp` dan `src/walasuji-atlas.js`. Komponen sutra juga mendapat `-lapis.webp`: lembar mana yang membawa setiap titiknya. `off_blue` di berkas ini menjaga warna anggrek dan magenta, yang dekat dengan biru; `ship` memisahkan ketujuh layar pinisi dari lambungnya. Tambahkan nama komponen, `kapal`, `gulungan`, `pasir`, `latar`, `kain`, `lipa`, atau `foto` di belakang perintah untuk mengerjakan sebagian. Jangan menjalankan dua proses sekaligus, karena keduanya menulis atlas yang sama.
- **`katalog.cjs`** memotret sampul untuk katalog. Jalankan aplikasi dulu, lalu `node tools/walasuji/katalog.cjs http://localhost:4173`. Memerlukan Playwright dan FFmpeg.

Prompt setiap lembar ada di `docs/assets.md`. Nama berkas lembarnya: `bendera`, `bingkai`, `bosara`, `gerbang`, `hantaran`, `kain`, `kapal`, `kipas`, `kupu`, `langit`, `lipa`, `lontar`, `mahkota`, `malam`, `mappacci`, `momen`, `musik`, `pagi`, `pemandangan`, `pembatas`, `potret`, `rangkaian`, `satuan`, `senja`, `tirai`, semuanya `.jpg`.
