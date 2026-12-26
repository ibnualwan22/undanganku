# Hanami

Desain sakura bergaya Jepang: pintu kertas rumah teh bergeser ke samping, tamu berjalan dari pagi di jalan sakura, sore di jembatan merah, sampai malam berlampion. Mesinnya sama dengan [Taman Melati](taman-design.md); gambar, bentuk kertas, dan urutannya khusus desain ini.

Tidak ada gerbang torii, kuil, atau pagoda. Bangunan itu tempat ibadah, sedangkan undangan ini bisa memuat ayat Al-Qur'an.

## Perjalanan tamu

| Slide | Tempat | Yang terjadi |
| --- | --- | --- |
| Sampul | Rumah teh | Nama pasangan di depan matahari besar, bayangan ranting di pintu kertas |
| Geser pintu | | Dua daun pintu bergeser ke samping, kelopak tertiup keluar, tamu berjalan masuk |
| Pembuka | Jalan sakura, pagi | Kertas terbuka dari lipatannya, lalu inisial pasangan dicap merah |
| Ayat | Pagi | Gulungan kertas turun dan terbuka |
| Mempelai | Pagi | Potret di jendela kayu bundar, ranting tumbuh di bawahnya |
| Akad, resepsi | Jembatan merah, sore | Tirai noren tersingkap ke atas, ikan koi berenang di kolam |
| Hitung mundur | Sore | Payung kertas berputar terbuka |
| Cerita | Sore | Gulungan panjang; setangkai sakura mekar di antara dua babak |
| Galeri | Rumah teh, malam | Bingkai kayu digambar mengelilingi foto, lampion menyala satu per satu |
| Kehadiran | Malam | Kipas terbuka di atas formulir |
| Ucapan | Malam | Setiap ucapan menggantung satu bangau kertas; kelopak berjatuhan saat ucapan baru masuk |
| Hadiah | Malam | Amplop dengan tali merah putih |
| Penutup | Rumah teh | Kamera mundur keluar, pintu bergeser menutup, cahaya tertinggal di balik kertas |

Aturan geraknya sama dengan Taman Melati: satu geseran satu slide, kamera lurus ke depan, tanaman selalu berkelompok, dan tidak ada yang menggantung di udara. Ranting selalu masuk dari tepi layar; pangkalnya yang terpotong tidak pernah terlihat.

## Mengisi undangan

- **Foto & dekorasi**: potret setiap mempelai tampil di jendela bundar dengan warna asli. Tanpa potret, namanya tampil di kertas berbunga.
- Cap di slide pembuka memakai huruf pertama nama panggilan kedua mempelai.
- Bangau: tujuh sudah tergantung sejak awal, lalu bertambah satu untuk setiap ucapan sampai talinya penuh (38).
- Galeri, ayat, dan bagian yang dinonaktifkan mengikuti aturan yang sama dengan Taman Melati. Desain ini tidak memakai nama Arab, foto sampul, atau dekorasi bunga unggahan.

## Cara kerja

- `src/hanami.js` adalah temanya: tiga tempat beserta cahayanya, langit dan pasir di sekitar rumah, serta bentuk kertas dan bingkai.
- `src/hanami-sets.js` mengatur letak, ukuran, dan waktu muncul setiap benda. **Ubah berkas ini untuk menata ulang.**
- `src/hanami.css` memberi huruf, warna, dan ruang di dalam kertas (`--a`, `--b`, `--c`).
- `src/hanami-atlas.js` dihasilkan oleh `tools/hanami/cut.py`; jangan diubah dengan tangan.
- Dari sore ke malam, tanaman ikut meredup dan lampion menyala bergantian. Bunga dan kertas menyimpan sebagian terangnya supaya tetap terbaca.
- *Reduced motion* menampilkan semua benda yang sudah terbuka, tanpa ayunan. Perangkat tanpa WebGL2 menampilkan jalan sakura sebagai gambar diam dengan isi lengkap.

`?scene=low` dan `?scene=manual` bekerja seperti pada [desain 3D](immersive-design.md). Cara memotong ulang gambar ada di `tools/hanami/README.md`.
