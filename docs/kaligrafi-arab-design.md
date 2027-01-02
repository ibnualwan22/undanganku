# Kaligrafi Arab

Desain undangan digital berbahasa Arab penuh (`RTL`) yang dirancang mengikuti alur visual video referensi `contoh-undangan-arab.mp4` secara utuh, ditambah bagian interaktif khas Aksara Invitation (profil mempelai & foto opsional, cerita cinta pohon magnolia RTL, galeri, RSVP + pilih doa cepat, amplop/rekening, dan dahan doa bersegel lilin emas).

## Alur Adegan (1:1 Mengikuti Video Referensi + Bagian Web Aksara)

1. **Sampul Monogram (`#cover`)**: Latar hitam beludru dengan sapuan asap tipis di sisi kiri, ranting emas tipis berlubang (*wire-line gold*) di sudut kanan-atas & kiri-bawah yang tergambar via `src/batik.js`, monogram 2 huruf Arab metalik saling bertaut di tengah (otomatis dari `arabicMonogram`, misal `ع ر`), tombol horizontal *brushed gunmetal* **Open Invitation** berkilau, dan panah ganda putih `⌃` (bisa diketuk atau di-*swipe* ke atas).
2. **Hero Marmer, Tetesan Tinta & Kaligrafi (`.ka-hero`)**: Dibuka dengan marmer hitam berurat emas (*obsidian Kintsugi*), lalu 6 tetesan tinta sumi basah (*multi-drop wet watercolor splatter* via `tinta-mask.webp`) merembes secara bertahap. Bersamaan dengan itu, nama Arab mempelai (`عائشة`, `&`, `رفقي`) tertulis kanan-ke-kiri diikuti nama Latin & tanggal, sementara bunga magnolia garis emas tipis tergambar di seluruh tepi bawah.
3. **Kubah Perak Mutiara — Undangan Arab RTL (`.ka-dome`)**: Mengalir mulus di bawah bunga emas hero bersama partikel debu cahaya (*bokeh*). Lengkungan asimetris perak mutiara membawa bunga tunggal tipis `setangkai` dan susunan lengkap teks Arab RTL (Basmalah, nama keluarga, kalimat undangan, nama mempelai sebaris, tempat, alamat, dan hari/tanggal angka Arab Timur).
4. **Gelombang Beludru Hitam — `Save THE Date` (`.ka-savedate`, `#acara`)**: Gelombang hitam asimetris naik menimpa kubah perak (dengan bunga garis emas mengintip samar di bahu kanan), membawa kaligrafi `Save THE Date`, ikon cincin emas, `WEDDING CEREMONY`, bar tanggal `APRIL | 25TH | 2027`, jadwal 2 kolom (`عقد الزواج` & `استقبال`), ikon rumah & `ADDRESS`, hitung mundur minimalis, serta sapuan cahaya sutra miring.
5. **Peta Jalan Hitam-Emas Berkompas + QR Percikan Tinta (`.ka-map-scene`)**: Peta vektor jalan emas layar penuh di atas latar hitam ber-watermark bunga magnolia, kompas emas `N/E/S/W` di kiri-atas, animasi *panning* menuju `Lokasi Acara`, dan QR Code Google Maps dinamis (`qrcode.js`) yang muncul dengan efek percikan tinta putih basah di kanan-bawah.
6. **Bagian Interaktif Aksara (`#mempelai`, `.ka-story`, `#galeri`, `#rsvp`, `#hadiah`, `.ka-wishes`)**: Potret mempelai opsional dalam bingkai kubah emas polos dengan magnolia garis (hilang bersih bila tanpa foto), pohon cerita cinta magnolia RTL di sisi kanan, galeri geser otomatis, formulir RSVP & pilih cepat 5 doa Arab berharakat (`DOA_ARAB`), kartu rekening LTR, serta **Dahan Doa** yang memekarkan bunga emas (dapat diketuk untuk menyorot ucapan) dan mengecap segel lilin emas 3D (`segel-bintang.webp`) di setiap kartu ucapan.
7. **Penutup — Ledakan Tinta Putih Diagonal & QS. Ar-Rum: 21 (`.ka-finale`)**: Kertas mutiara berelief bunga timbul merembes diagonal dari kiri-bawah menyisakan langit tinta hitam di kanan-atas untuk monogram `ع ر`, menampilkan ayat QS. Ar-Rum: 21 berharakat penuh berwarna emas antik, dan segel lilin cincin 3D (`segel-cincin.webp`) di kiri-bawah.


## Revisi mengikuti video (Januari 2027)

- **Huruf Arab:** Aksara Khat, dibuat `tools/kaligrafi-arab/huruf.py` dari Scheherazade New Bold (nama dan judul) dan Lateef Medium (teks), direbahkan 13 derajat ke kiri seperti huruf tegak tsuluts di video. Titik dan harakat ikut bergeser lewat jangkar GPOS. Berkasnya memakai nama baru karena lisensi OFL melarang nama asli dipakai pada versi yang diubah.
- **Huruf Latin:** Cinzel untuk kapital, Pinyon Script untuk `Save the Date` dan judul bagian, Almendra untuk `Open Invitation` dan `Lokasi Acara`.
- **Nama hero** ditulis kanan ke kiri sebesar layar mengizinkan. `fit()` mengecilkannya (`--muat`) hanya kalau nama melebihi 80% lebar halaman. Ornamen waw kecil berdiri di kanan nama kedua.
- **Bunga tidak terpotong:** bunga hero berada di satu lapisan yang melewati batas bawah hero, sehingga tangkainya masuk ke balik kubah. Bunga di belakang bukit hitam hanya tertutup oleh bukit itu. Jangan beri `overflow: hidden` pada `.ka-hero`, `.ka-dome`, atau `.ka-savedate`.
- **Kertas perak** harus lebih panjang daripada tinggi bukit hitam (`.ka-dome-shell` padding bawah dan `.ka-savedate` margin atas berpasangan), supaya lereng kanannya tidak berakhir datar.
- **Peta:** jalan dan gedung ada di `JALAN` dan `GEDUNG`, pada lembar 940 x 2120. Kamera berhenti di titik 560, 1180.
- **Ikon** cincin dan rumah digambar garis demi garis dengan SVG.
- **Cerita** memakai satu tangkai tipis di kanan dengan satu ranting atau bunga untuk setiap babak.
- Gambar lama yang tidak dipakai (pohon cerita, pena, amplop, mihrab, bunga `-garis`/`-waktu`, dan lainnya) masih ada di `public/assets/kaligrafi-arab/`.

## Gambar baru dan gerak ringan (Januari 2027)

- **Bunga** berasal dari gambar garis emas di atas latar hitam. `tools/kaligrafi-arab/goresan.py` menipiskan garisnya menjadi goresan pena dan menulis `src/kaligrafi-arab-goresan.js`. `src/goresan.js` menggambarnya di kanvas: setiap frame hanya menambah potongan goresan baru, tidak pernah membaca atau mengulang piksel. Tebal garis diatur `tebal` dalam piksel CSS, jadi sama di semua bunga.
- **Tinta, cat putih, dan kertas** adalah gambar biasa yang hanya diubah `transform` dan `opacity`, jadi dikerjakan kartu grafis. Urutan tetes ada di `TINTA`.
- **Nama** ditulis dengan jendela (`.ka-tulis`) yang bergeser berlawanan arah dengan hurufnya.
- **Jangan menambah** `filter`, `mask` yang bergerak, `box-shadow` besar, `getImageData`, atau `:has()` pada bagian yang bergerak. Tes menjaganya. Gerak yang berulang hanya berjalan saat bagiannya terlihat (`data-hidup`).
- Nama properti `--t` sudah dipakai `src/gulir.css` sebagai angka. Pakai nama lain untuk waktu (`--mulai`).
- Segel bergambar dua cincin dari pengguna tidak dipakai karena bentuknya mirip logo merek terkenal.
- **Sampul** lebih penuh daripada video karena tamu berhenti di sini: nama dan tanggal di bawah monogram, magnolia di kanan bawah, ranting di sepanjang tepi atas, sapuan kuas, asap yang bergeser pelan, dan debu emas.
