# Amplop Renda

Undangan vintage bernuansa Arab, dikembangkan dari undangan Canva milik teman pengguna. Semua gambar dibuat sendiri dari prompt, tidak ada elemen Canva di dalamnya.

## Alur
1. **Sampul:** segel terangkat, tutup amplop berputar tiga dimensi, kartu naik, lalu layar masuk ke kartunya. Urutannya ada di `data-tahap`: `tutup`, `lepas`, `buka`, `naik`, `masuk`.
2. **Ayat:** hutan ukiran dua lapis yang bergeser dengan kecepatan berbeda, mahkota bunga tercetak dari atas, merpati datang dari dua sisi, dan pemutar lagu yang memakai tombol musik halaman.
3. **Nampan perak:** serbet membuka lipatannya, kata Arab naik satu per satu, dua polaroid diletakkan lalu fotonya muncul. Fotonya diambil dari dua foto pertama galeri, atau foto berdua.
4. **Mempelai:** bingkai oval yang miring sedikit mengikuti guliran, nama Arab yang garis tengahnya memanjang, dan pita doa.
5. **Tanggal dan acara:** gedung digambar pena lalu jendelanya menyala, hitung mundur, dan satu blok untuk setiap acara.
6. **Cerita, galeri, konfirmasi, hadiah, ucapan, penutup.** Di penutup amplopnya menutup lagi dan disegel.

## Huruf Arab
- `tools/amplop-renda/huruf.py` membuat Renda Naskh dari Scheherazade New. Garis sambung (tatweel, U+0640) diganti satu garis panjang yang melengkung. Tetap huruf asli, jadi arah, sambungan, salin, dan pembaca layar bekerja seperti biasa.
- `namaArab()` memakai `stretch()` dari `src/arabic.js` untuk memilih tempat garisnya, lalu memecah nama jadi tiga bagian dengan ZWJ supaya bentuk sambungnya tetap. Teks utuhnya ada di `.ar-sr`.
- Judul kotak memakai Changa yang dirampingkan dengan `scaleX`.

## Gerak ringan
Yang bergerak hanya `transform` dan `opacity`, goresan pena (`src/goresan.js`), dan ukiran yang dicetak kotak demi kotak (`src/ukiran.js`). Jangan menambah `filter`, `mask`, atau pembacaan piksel. Tes menjaganya.

## Gambar
`tools/amplop-renda/potong.py` memotong 25 gambar: benda di atas magenta, renda di atas hitam, ukiran di atas putih. Amplop menjadi empat lapisan dengan ukuran yang sama. Taplak dan nampan timah memakai `border-image`, jadi ikut memanjang dengan isi cerita.
