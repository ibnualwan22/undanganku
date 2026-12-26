# Karpet Sadu dan Tirai Maroon

Dua desain 3D bertema Arab dengan warna merah. Disetujui pengguna dari gambar pratinjau: karpet yang melewati tempat berbeda sampai malam, dan ruang bertirai beludru. Setiap pindah slide, kamera berjalan menuju tempat berikutnya.

## Perjalanan tamu

| Slide | Karpet Sadu | Tirai Maroon |
| --- | --- | --- |
| Sampul | Karpet tergulung di halaman, sapaan أهلًا وسهلًا | Tirai beludru, nama disulam benang emas |
| Pembuka | Gerbang kota dengan nama pasangan | Tirai terbuka, pelaminan dan lilin |
| Mempelai | Potret di dinding halaman berkolam | Potret di bingkai kuningan |
| Akad | Halaman masjid; jamnya tertenun di karpet | Ruang terang dengan rehal dan kitab |
| Hitung mundur, resepsi | Lorong lengkung, lalu tangga saat senja | Lorong lilin, lalu meja jamuan |
| Cerita, galeri | Tangga berlampu dan dinding foto | Lapisan tirai dan dinding foto |
| RSVP | Majelis di teras | Buku tamu |
| Ucapan | Satu ucapan menyalakan satu jendela | Satu ucapan menyalakan satu lilin |
| Penutup | Kota malam dan bulan sabit | Tirai menutup dengan sulaman شكرًا |

Di Karpet Sadu, jam di setiap tempat mengikuti jadwal acara (`src/day-hours.js`). Waktu tidak pernah mundur, dan bagian akhir selalu malam. Resepsi pukul 18.30 berarti tamu benar-benar tiba saat langit gelap.

## Mengisi undangan

- **Pasangan & teks → Nama panggilan dalam huruf Arab**: isi untuk kedua mempelai. Hanya huruf Arab yang diterima, maksimal 40 karakter. Jika salah satu kosong, adegan memakai nama Latin. Aplikasi tidak menebak ejaan, jadi minta keluarga memeriksanya.
- **Foto & dekorasi**: potret setiap mempelai, tampil dengan warna asli di dalam bingkai. Tanpa foto, bingkai menampilkan nama.
- Enam foto galeri pertama tergantung di dinding. Foto berikutnya muncul sebagai gambar kecil di slide galeri terakhir.
- Bagian yang dinonaktifkan tidak punya slide, dan kamera melewatinya.
- Foto sampul dan dekorasi bunga tidak dipakai di kedua desain ini.

## Cara kerja

- `src/immersive.js` menulis teks sebagai HTML biasa: satu `<section>` untuk satu tempat. Adegan 3D hanya latar, sehingga pembaca layar, formulir, dan salin nomor rekening tetap normal.
- `src/slide-walk.js` membaca guliran dan mengatur perpindahan slide; dipakai juga oleh [Taman Melati](taman-design.md) dan [Hanami](hanami-design.md). `src/scene-engine.js` menggerakkan kamera. Slide diam selama dibaca, dan jarak antar-slide adalah perjalanannya. Satu geseran jari atau satu dorongan roda mouse adalah satu slide: momentum bawaan browser tidak dipakai, karena jentikan keras bisa melewati beberapa slide. Halaman mengikuti jari, dan setelah jari dilepas kamera langsung berjalan ke slide yang dituju dalam satu gerakan. Slide yang lebih tinggi dari layar digulir sampai ujung dulu. Kecepatan jalan dan putaran dibatasi (`Walk.pace`), lalu diredam seperti gimbal (`Steady`), tanpa ayunan langkah. Lompatan jauh dari menu memakai potongan gelap singkat, lalu kamera berjalan masuk.
- Seluruh bangunan, karpet, tirai, dan lampu dibuat dari kode; tidak ada model 3D yang diunduh. Bayangan halus dan cahaya lampu dihitung lebih dulu dan disimpan di `public/assets/scenes/*-light.webp`.
- Three.js disimpan lokal di `public/assets/vendor/`, hanya dimuat oleh dua desain ini.
- Saat gerakan tersendat, resolusi adegan turun lebih dulu; kalau masih berat, gambar dikunci di 30 per detik supaya tetap rata. Preferensi *reduced motion* memindahkan kamera tanpa berjalan. Perangkat tanpa WebGL menampilkan gambar diam dengan isi lengkap.

`nameArabic` disimpan di JSON undangan yang sudah ada, tanpa migrasi database. Mengganti desain memindahkan potongan foto ke tengah hanya jika potongan itu belum pernah diatur.

## Alamat bantu saat mengembangkan

- `?scene=low`: resolusi rendah.
- `?scene=manual`: adegan berhenti; gerakkan lewat `invitationStage.step(detik, waktu)` di konsol.

Mengubah bentuk bangunan memerlukan hitung ulang cahaya. Caranya ada di `tools/scene/README.md`.
