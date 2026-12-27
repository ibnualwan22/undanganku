# Palang Pintu

Undangan adat Betawi dari kayu ukir yang dicat tangan. Mesinnya sama dengan Truntum, Priangan, dan Suntiang: halaman digulir ke bawah, dan setiap bagian menyusun dirinya sendiri. Namanya dari buka palang pintu, saat rombongan pengantin pria harus berbalas pantun dan beradu silat dulu sebelum boleh masuk.

Tiga adat sebelumnya memakai kain. Palang Pintu memakai kayu dan cat rumah: kuning kunyit, hijau telur asin, hijau daun, merah cabe, dan krem.

## Ciri khas

**Pintu yang dipalang.** Sampulnya muka rumah kebaya. Dua jawara menjaga pintu dan bergantian mengucapkan pantun. Saat tamu mengetuk *Buka pintu*: petasan meletup, kedua jawara beradu jurus, saling memberi salam, palang dan papan namanya terangkat, lalu daun pintunya terbuka. Sepasang ondel-ondel sudah menunggu di dalam. Lamanya 4,5 detik.

**Digergaji, lalu dicat.** Setiap komponen muncul sebagai kayu polos yang mengikuti garis gergaji, lalu dicat warna demi warna seperti orang mengecat lisplang.

**Pantun tamu.** Tamu yang bingung menulis apa bisa mengetuk *Bikinin pantun* di bawah kotak ucapan. Pantunnya boleh diganti dan diubah, dan tulisan tamu sendiri tidak tersentuh.

## Perjalanan tamu

| Bagian | Yang muncul |
| --- | --- |
| Sampul | Pintu, palang, dua jawara, petasan, dan papan nama. Kuas menulis nama kedua mempelai |
| Pembuka | *Selamet dateng*. Jakarta di kejauhan, atap kampung, kebun, kali, rumah kebaya, layangan, dan sepasang elang bondol yang hinggap di atap |
| Mempelai | Bingkai teras berlangkan. Potret pertama memakai siangko, potret kedua memakai alpie, dengan sepasang roti buaya di antaranya |
| Cerita | Kartu di atas tegel, disambung garis putus dan ranting buah kampung |
| Galeri | Satu foto besar yang berganti sendiri. Foto berikutnya diturunkan dari atas seperti layar lenong |
| Hitung mundur | Tanjidor: tuba untuk hari, trombon untuk jam, kornet untuk menit, tambur untuk detik |
| Akad | Masjid kecil dan sirih nanas. Pintu masjidnya terbuka dan lampunya menyala |
| Resepsi | Sepasang ondel-ondel menari dan sesekali berputar |
| Kehadiran | Dapur kerak telor. Wajannya dibalik di atas bara, seperti cara penjualnya |
| Hadiah | Peti sie, kain batik, dan perahu jung berisi buah |
| Ucapan | Kepala ondel-ondel dengan mahkota kembang kelapa polos. Setiap ucapan mewarnai satu batang, sampai 50 ucapan |
| Penutup | *Terime kasih*, kembang api, dan opelet pengantin yang lewat di depan rumah |

Acara ketiga dan seterusnya bergantian memakai masjid dan ondel-ondel. Bagian yang tidak punya isi tidak ditampilkan.

## Hal yang bisa berbeda di setiap keluarga

Betawi tengah dan Betawi pinggir memakai busana dan hantaran yang sedikit berbeda. Kalau keluarga memakai bentuk lain, ganti gambarnya di `public/assets/palang-pintu/`. Kata *Selamet dateng* dan *Terime kasih* serta pantunnya ada di `src/palang-pintu.js`.

## Foto yang cocok

Potret dan galeri 2:3 tegak minimal 800 × 1200, seperti desain adat lain. Foto utama pasangan 3:4 tegak minimal 900 × 1200, mengikuti lubang bingkai terasnya. Foto babak cerita 4:3 mendatar minimal 1200 × 900. Keterangannya tertulis di admin, di atas setiap tempat unggah.

## Cara kerja

- `src/palang-pintu.js` menyusun komponen dan menyimpan kata serta pantunnya; `src/palang-pintu.css` berisi huruf, warna, dinding, dan gerak yang hanya dimiliki desain ini; `src/palang-pintu-contoh.js` berisi isi demo.
- Ukirannya memakai `src/batik.js` yang sama. Di `-waktu.webp`, merah menyimpan urutan gergaji dan munculnya kayu; hijau dan biru menyimpan urutan catnya. `--kayu` memberi warna kayu polosnya.
- Semua ukuran di sampul bersandar pada `--lantai`, garis pertemuan dinding dan lantai, jadi jawara, pintu, dan papan nama tetap pas di layar pendek maupun tinggi.
- Pose jawara berganti dengan `step-end`, seperti wayang orang di panggung: satu pose penuh, lalu pose berikutnya. Tidak ada gambar setengah jadi di antaranya.
- Dinding berwarna memakai satu gambar papan yang hampir putih (`dinding.webp`), dikalikan dengan warna cat setiap bagian.
- *Reduced motion* menampilkan semuanya langsung di tempatnya: pintu terbuka tanpa jurus, mahkota sudah terkembang, dan foto tidak berganti sendiri.
