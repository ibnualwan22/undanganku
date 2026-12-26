# Taman Melati

Desain cat air: pintu gebyok terbuka, tamu berjalan masuk ke taman tropis, dan setiap bunga tumbuh di tempatnya. Arahnya disetujui pengguna setelah melihat rekaman undangan lain yang bunganya bergerak satu per satu. Yang diambil dari rujukan itu hanya gagasannya; gambar, susunan, dan gerakannya dibuat sendiri.

## Perjalanan tamu

| Slide | Yang terjadi |
| --- | --- |
| Sampul | Dinding kapur dengan bayangan daun yang bergerak, gebyok tertutup, nama pasangan di atasnya |
| Buka pintu | Dua daun pintu terbuka, tamu melewati ambang, ronce turun dari atas |
| Pembuka, ayat | Tanaman tumbuh dari akarnya, kertas membuka dari tengah seperti pintu, teks muncul baris demi baris |
| Mempelai | Potret dalam lengkung gebyok; ranting dan sulur memanjat di kedua sisinya |
| Akad, resepsi | Mahkota ukir di atas kertas, ronce di kiri dan kanan |
| Cerita | Setangkai daun dan melati membuka di antara dua babak saat tamu sampai di sana |
| Galeri | Satu foto satu slide, dengan rangkaian bunga berbeda |
| Ucapan | Roncean bertambah satu melati untuk setiap ucapan; kelopak berjatuhan saat ucapan baru masuk |
| Penutup | Kamera mundur keluar lewat gebyok, lalu pintunya menutup |

Di antara dua slide, rumpun tanaman di tepi jalan setapak membesar dan lewat di kiri-kanan, sehingga terasa berjalan, bukan berganti halaman. Tanaman selalu berkelompok (daun tinggi di belakang, semak di depan, pakis mengisi tepi), tidak pernah satu batang sendirian.

Aturan gerak, dari masukan pengguna setelah mencoba di HP:

- **Satu geseran, satu slide**, sekeras apa pun jentikannya. Slide yang lebih tinggi dari layar dibaca sampai ujung dulu.
- **Kamera hanya lurus ke depan.** Kertas tetap di tengah layar dan ikut mendekat; lukisan tidak digeser ke samping. Tempat berikutnya muncul dari balik kabut.
- **Tidak ada yang menggantung di udara.** Ronce di pintu menempel pada kayunya sampai keluar layar, dan ronce lain selalu turun dari tepi atas layar.

## Mengisi undangan

- **Foto & dekorasi**: potret setiap mempelai tampil dalam lengkung dengan warna asli. Tanpa potret, namanya tampil di kertas berbunga.
- Enam foto galeri pertama mendapat slide sendiri. Foto berikutnya menjadi gambar kecil di slide galeri terakhir.
- Ayat atau kutipan punya slide sendiri. Sumber di dalam kurung pada akhir teks, misalnya `(QS. Ar-Rum: 21)`, ditulis terpisah di bawahnya. Kalau kosong, slidenya tidak ada.
- Desain ini tidak memakai nama Arab, foto sampul, atau dekorasi bunga unggahan.

## Cara kerja

- `src/immersive.js` menulis isi sebagai HTML biasa, sama seperti desain 3D. `src/garden.css` memberi gaya yang dipakai bersama [Hanami](hanami-design.md); `src/taman.css` memberi huruf, warna, dan bingkai khusus Taman Melati.
- `src/slide-walk.js` mengatur perpindahan slide. Berkas ini dipakai bersama oleh desain 3D, Taman Melati, dan Hanami.
- `src/taman-sets.js` adalah daftar tanaman setiap slide: gambar, tempat, ukuran, dan waktu munculnya. **Ubah berkas ini untuk menata ulang bunga.**
- `src/taman.js` adalah temanya: gebyok, dinding, dan bentuk kertas. `src/garden.js` menggerakkan semuanya; `src/garden-gl.js` menggambarnya dengan WebGL2, tanpa Three.js. Setiap tanaman adalah kisi kecil yang bisa melengkung, jadi batangnya berayun dan tidak berputar seperti kartu.
- `tumbuh.webp` menyimpan jarak setiap titik dari akar, dihitung menyusuri batang. Karena itu tanaman benar-benar tumbuh dari pangkal ke ujung daun, dan bunga mekar dari tengahnya.
- Lapisan bunga berada di depan teks tetapi tidak menerima sentuhan, sehingga tombol, formulir, dan tautan tetap normal.
- Saat gerakan tersendat, resolusi turun lebih dulu, lalu gambar dikunci di 30 per detik. *Reduced motion* menampilkan taman yang sudah tumbuh, tanpa ayunan. Perangkat tanpa WebGL2 menampilkan lukisan taman sebagai gambar diam dengan isi lengkap.

`?scene=low` dan `?scene=manual` bekerja seperti pada [desain 3D](immersive-design.md). Cara memotong ulang gambar ada di `tools/taman/README.md`.
