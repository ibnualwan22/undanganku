# Pesta Istana

Undangan ini adalah sebuah kerajaan kecil yang sedang berpesta. Cara mainnya sama dengan [Kampung Hajatan](kampung-design.md): tamu memilih tokoh, berjalan di peta pixel, dan membuka isi undangan di setiap tempat. Yang berbeda adalah dunianya: batu gading, atap biru, emas, dan karpet merah.

## Isi undangan di peta

| Tempat | Yang menyambut | Isi undangan |
| --- | --- | --- |
| Buku tamu | Juru tulis istana | Konfirmasi kehadiran, jumlah orang, ucapan |
| Maklumat | Peniup terompet | Hitung mundur, semua acara, simpan ke kalender |
| Buku dongeng | | Cerita cinta |
| Dinding lukisan | | Foto undangan; enam foto pertama tampil di bingkai emasnya |
| Singgasana | Putri dan pangeran | Potret, nama lengkap, keluarga, kata pengantar |
| Masjid istana | Penghulu istana | Acara pertama (akad) dan ayat |
| Pohon harapan | | Semua ucapan yang disetujui |
| Peti harta | | Rekening dan QR |
| Kereta kencana | | Peta Google |

Sisanya untuk suasana: paviliun musik (harpa, biola, gambus), jamuan agung, kue pengantin, air mancur, rumah roti, gerobak teh, anak-anak, kucing, angsa di parit, dan naga kecil.

## Yang hanya ada di sini

- **Gerbang kastel** tertutup di sampul. Saat tamu masuk, terompet berbunyi, terali emasnya terangkat, dan baru tamu berjalan melewatinya.
- **Naga kecil** terbang di atas taman. Pada malam hari ia mendekat dan menerangi jalan tamu. Ketuk naganya untuk menyapa.
- **Air mancur** mengalir, dan tamu bisa melempar koin.
- **Putri di singgasana** bisa berhijab atau tidak. Pengantin memilihnya di admin: **Pasangan & teks → Putri di singgasana**. Bawaannya berhijab. Mempelai pertama selalu tampil sebagai putri dan mempelai kedua sebagai pangeran.
- **Tamu** menjadi bangsawan, putri, atau ksatria: enam tokoh, masing-masing enam warna.

Aturan tamu yang tampil, waktu siang/sore/malam, **Baca tanpa bermain**, dan "kurangi gerakan" sama persis dengan Kampung Hajatan. Dengan "kurangi gerakan", gerbang langsung terbuka dan naganya hinggap diam.

## Huruf

Nama pasangan dan judul papan memakai Jacquard 24 (huruf naskah kerajaan). Nama lengkap, tanggal, alamat, dan semua teks lain memakai Jersey supaya mudah dibaca. Nama panggilan yang panjang mengecil sendiri di sampul; di papan gerbang nama yang terlalu panjang menjadi inisial.

## Cara kerja

Mesinnya ada di `src/peta-*.js` dan `src/peta.css`, dijelaskan di [Kampung Hajatan](kampung-design.md#cara-kerja). Yang khusus Istana:

- `src/istana.js` mengumpulkan warna, musik, lampu, dan tulisan di papan.
- `src/istana-peta.js` mengatur letak semua benda, tempat duduk, dan jalan. **Ubah berkas ini untuk menata ulang.** Tes memeriksa bahwa semua tempat masih bisa dicapai.
- `src/istana-khas.js` menggerakkan gerbang, air, naga, kunang-kunang, dan koin.
- `src/istana-isi.js` berisi kalimat para tokoh dan kata-kata di tombol; `src/istana-contoh.js` berisi tamu contoh untuk demo dan pratinjau draft.
- `src/istana.css` berisi warna, huruf, dan hiasan papan.
- `src/istana-atlas.js` dihasilkan oleh `tools/istana/potong.py`; jangan diubah dengan tangan.
- Pilihan putri disimpan sebagai `brideFigure` (`hijab` atau `hair`) di data undangan. Undangan lama tanpa kolom ini dianggap `hijab`.
