# Alat Satu Kain

Hanya dipakai saat mengembangkan. Undangan tidak memerlukan folder ini. Garis dan urutan munculnya dipinjam dari `tools/truntum/kemas.py`.

```sh
pip install numpy pillow scipy
python tools/satu-kain/potong.py FOLDER_LEMBAR FOLDER_BERSIH pohon burung kuncup rangkaian bingkai kembang-api
python tools/satu-kain/kemas.py FOLDER_BERSIH FOLDER_MOTIF FOLDER_LEMBAR .
python tools/satu-kain/terbang.py FOLDER_BERSIH .
```

- **`potong.py`** membuang latar magenta. Gambarnya datar, jadi setiap titik ditarik ke warna batik terdekat dan tidak ada sisa warna latar di tepinya.
- **`kemas.py`** memotong lembar dan menulis `public/assets/satu-kain/*.webp`, lengkap dengan `-garis` dan `-waktu`. Barisan motif, bulan, jalan kain, dan tepi celup dirangkai di sini dari motif klien. Bagiannya bisa dibuat terpisah: `motif`, `pohon`, `kembang`, `satuan`, `rangkaian`, `bingkai`, `kain`, lalu terakhir `atlas` yang menulis `src/satu-kain-atlas.js`.
- **`terbang.py`** memisahkan sayap burung dari badannya, menutup punggungnya, lalu memutar sayap itu menjadi satu kepakan penuh. Hasilnya lembar `terbang`, `mendarat`, `hinggap-kiri`, dan `hinggap-kanan`, serta ukurannya di `src/satu-kain-kepak.js`.

`FOLDER_MOTIF` berisi potongan dari berkas asli klien: `anfa`, `anfa-terang`, `bintang`, `bunga-l`, `g-bunga`, `g-kufi`, `g-lambang`, dan lainnya. Berkas itu milik Anfa' dan tidak disimpan di repositori ini selain dalam bentuk jadinya.

Prompt setiap lembar ada di `docs/assets.md`.
