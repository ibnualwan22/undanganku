# Gerbang Bulan

Desain gulir (`gulir`) untuk pernikahan Tionghoa Peranakan. Seluruh undangan adalah satu jalan-jalan di taman pada malam hari: dari gerbang bulan, ke telaga, sampai jembatan saat fajar.

## Warna dan huruf

- Burgundy `#6d1623`, giok `#143c36`, emas `#d9b166`, gading `#f4eedb`.
- Judul dan nama: Viaoda Libre. Isi: Alegreya Sans.

## Pembuka

`src/gerbang-bulan-film.js` menggambar semuanya dari satu jam: `lihat(t)` selalu memberi gambar yang sama untuk `t` yang sama. Tombol **Lewati**, sampul tanpa foto, dan perpindahan ke halaman pertama diurus `src/film.js`, yang juga dipakai Gunungan Biru.

1. Foto sampul mengecil dan ternyata berada di balik gerbang bulan.
2. Dua daun pintu bergambar burung hong menutup. Lampion menyala satu per satu, pohon plum dan peony tumbuh, dan sepasang murai hinggap berhadapan di dahannya.
3. Pintunya terbuka ke telaga malam, lalu kamera berjalan masuk.
4. Bulan terbit dari balik gunung sampai ke tempat nama ditulis. Teratai tumbuh, dan sepasang bebek mandarin saling mendekat.

Lamanya sekitar 12 detik. Telaga itu menjadi halaman pertama dan terus hidup selama terlihat.

Tempat bulan dihitung di dua tempat yang harus sama: `bulanDi()` di film, dan `--bulan` di `src/gerbang-bulan.css`. Nama yang panjang mengecil sampai semua barisnya berada di dalam lingkaran (`muatkan()` di `src/gerbang-bulan.js`).

## Halaman

- **Ayat atau doa** di atas sutra gading, dengan lambang 囍. Pasangan bisa mematikannya di Admin → Bagian; gantinya gambar gerbang.
- **Mempelai** di tembok taman: atap genting, lampion di bawahnya, dan foto di dalam dua gerbang bulan.
- **Cerita** menyusuri satu pohon plum, satu dahan untuk setiap babak.
- **Galeri** satu foto besar dengan sudut cekung.
- **Hitung mundur** di empat bulan kecil, di bawah foto berdua yang melebur ke brokat.
- **Acara** di kartu. Tandanya mengikuti judul acara: cincin untuk akad atau pemberkatan, teko untuk teh pai, lampion untuk resepsi, angpau untuk sangjit atau lamaran.
- **Ucapan** di kolam koi: setiap doa memekarkan satu teratai. Badan koi mengikuti jalan kepalanya (`src/kolam.js`).
- **Penutup**: jembatan yang bersama bayangannya membentuk satu lingkaran, dengan sepasang murai di atasnya.

## Arti

Bulan dan lingkaran berarti utuh dan berkumpul kembali. Burung hong dan peony melambangkan kesetiaan dan kemuliaan, dan keduanya motif batik Lasem. Bebek mandarin melambangkan pasangan setia, murai di dahan plum kabar bahagia, dan teratai rumah tangga yang rukun.

Lampion putih, lampion yang dihanyutkan di air, dan bunga putih polos tidak dipakai, karena dekat dengan suasana duka.

## Foto

| Tempat | Rasio |
| --- | --- |
| Sampul | 9:16, wajah di sekitar tengah foto dan ruang kosong di atas kepala |
| Berdua, potret | 1:1 |
| Galeri | 4:5 |
| Cerita | 4:3 |
