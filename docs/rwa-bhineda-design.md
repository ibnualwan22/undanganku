# Rwa Bhineda

Undangan adat Bali yang diceritakan sebagai lukisan di atas kain. Mesinnya sama dengan Truntum, Priangan, Suntiang, Palang Pintu, dan Walasuji: halaman digulir ke bawah, dan setiap bagian menyusun dirinya sendiri. Rwa bhineda berarti dua hal yang berbeda dan saling melengkapi: malam dan pagi, leak dan barong, dua belahan candi bentar, dua mempelai. Kain poleng hitam putih adalah lambangnya, jadi motif itu muncul di setiap bagian.

Gambarnya bergaya lukisan Ubud dan Batuan: garis tinta halus, bayangan tinta berlapis, tempera, dan emas prada. Warnanya hitam tinta, merah barong, terakota, kuning oker, hijau lumut, dan krem jepun.

## Ciri khas

**Malam lalu pagi.** Sampulnya tengah malam. Candi bentar tertutup, leak dan barong mengintip dari kedua bahunya, dan bulan purnama ada di antaranya. Saat tamu mengetuk *Buka undangan*: leak dan barong bersembunyi, kedua belahan candi bergeser, dan pagi di kaki Gunung Agung terlihat di baliknya. Lamanya 2,95 detik.

**Emas prada.** Setiap komponen naik lembut ke tempatnya, lalu emasnya menangkap cahaya satu kali. Tidak ada yang bergoyang dan tidak ada warna tambahan.

**Kulkul dan papan nama.** Papan di atas formulir kehadiran bertuliskan *Kami tunggu*. Kalau tamu menulis nama dan memilih *Ya*, kulkul dipukul dan namanya tertulis di papan begitu papan itu terlihat lagi. Kalau tamu tidak bisa datang, tulisannya tetap *Kami tunggu*.

## Perjalanan tamu

| Bagian | Yang muncul |
| --- | --- |
| Sampul | Candi bentar berselimut poleng, leak yang lidahnya bergerak, barong, bola api, dwarapala, sepasang tedung, dan bunga |
| Pembuka | *Om Swastyastu*. Gunung Agung, sawah berundak, kori agung, dan penjor. Atap meru turun satu per satu selama tamu menggulir; kokokan terbang lewat |
| Mempelai | Foto berdua di angkul-angkul dengan dua kokokan di atapnya. Potret pertama memakai gelungan agung, potret kedua memakai udeng. Nama lengkap ditulis juga dalam aksara Bali |
| Cerita | Layangan janggan. Ekornya menjulur di belakang semua babak sampai ke sawah |
| Galeri | Satu foto besar yang berganti sendiri, di bawah lamak janur |
| Hitung mundur | Barong dan leak berhadapan. Rahang barong mengatup setiap detik |
| Upacara | Dua tedung terbuka di atas gebogan, dupa menyala, dan gong dipukul |
| Resepsi | Penari legong yang matanya melirik (*seledet*), dengan dua penari di belakangnya |
| Kehadiran | Kulkul, papan nama, dan formulir; barong berjalan lewat di bawahnya |
| Hadiah | Tutup keben terangkat; kartu rekening di atas kain prada |
| Ucapan | Danau dengan pura Ulun Danu. Setiap doa menghanyutkan sekuntum jepun, sampai 36 bunga |
| Penutup | *Matur suksma*. Senja di Tanah Lot, dilihat dari antara dua belahan candi |

Acara ketiga memakai gangsa dan kendang; acara berikutnya mengulang dari yang pertama. Bagian yang tidak punya isi tidak ditampilkan.

## Leak bisa dimatikan

Tidak semua keluarga ingin leak di undangan pernikahan. Di admin, buka **Bagian yang tampil** lalu matikan **Leak**. Leak, tangannya, dan bola apinya hilang; barong tampil sendiri di sampul dan hitung mundur. Pilihannya disimpan di `sections.leak`.

Leak digambar sebagai topeng Rangda yang megah, tanpa darah. Barong dan Rangda adalah tokoh yang dihormati, jadi keduanya tidak dijadikan lelucon. Pratima, padmasana, dan tempat duduk dewa tidak dipakai sebagai hiasan.

## Aksara Bali

Nama lengkap mempelai dialihkan otomatis oleh `src/aksara-bali.js`. Konsonan mati menggantungkan huruf berikutnya (*gantungan*); *r*, *h*, dan *ng* di akhir suku kata menjadi surang, bisah, dan cecek. Huruf yang tidak ada diganti yang terdekat, misalnya *f* menjadi *pa*. Beberapa nama umum seperti *Gede* dan *Ketut* sudah diatur ejaannya. Kalau keluarga punya ejaan sendiri, tulisannya bisa berbeda; aksaranya hanya hiasan dan tidak dibacakan pembaca layar.

## Hal yang perlu diperiksa keluarga

- Salam pembuka *Om Swastyastu* dan penutup *Om Shanti, Shanti, Shanti, Om* tertulis di `src/rwa-bhineda.js` dan selalu tampil. Keluarga Bali yang tidak beragama Hindu perlu versi lain.
- Kutipan Rgveda X.85.42 di demo adalah terjemahan bebas. Ganti dengan terjemahan yang dipakai keluarga di kolom kutipan.
- Sebutan upacara (*Pawiwahan*, *Memadik*) dan bentuk gelungan berbeda antar daerah. Gambarnya ada di `public/assets/rwa-bhineda/`.

## Foto yang cocok

Semua foto tegak 2:3, minimal 800 × 1200: foto utama pasangan, potret mempelai, dan galeri. Foto babak cerita 4:3 mendatar, minimal 1200 × 900. Keterangannya tertulis di admin, di atas setiap tempat unggah.

## Cara kerja

- `src/rwa-bhineda.js` menyusun komponen, menyimpan kata-katanya, dan menggerakkan rahang barong, papan nama, serta ekor layangan; `src/rwa-bhineda.css` berisi huruf, warna, dan gerak yang hanya dimiliki desain ini; `src/rwa-bhineda-contoh.js` berisi isi demo.
- `hiasan` di desain ini adalah fungsi dari isi undangan, karena susunannya bergantung pada pilihan leak.
- `src/naik.js`, yang dibuat untuk Walasuji, memunculkan komponennya. Desain ini menunggu semua bagian gambar (lidah, rahang, mata) siap dulu, supaya tidak ada bagian yang menyusul.
- Berkas `*-emas.webp` adalah topeng yang hanya memuat emasnya; cahaya prada dilewatkan di atasnya.
- Yang bergerak sendiri dipotong dari gambarnya, dan bekas tempatnya ditutup: lidah leak, rahang barong, kepala dan mata penari legong, empat kaki barong yang berjalan, dan sampian penjor.
- *Reduced motion* menampilkan semuanya langsung di tempatnya, dan foto tidak berganti sendiri.

## Sumber

Rwa bhineda dan poleng: [detikBali](https://www.detik.com/bali/budaya/d-6602342/makna-hari-purnama-bagi-umat-hindu). Barong dan Rangda: [detikBali](https://www.detik.com/bali/budaya/d-6193897/kisah-barong-dan-rangda-di-bali), [NOW! Bali](https://www.nowbali.co.id/the-philosophy-of-the-barong-dance/). Leak: [detikBali](https://www.detik.com/bali/budaya/d-6431649/asal-usul-leak-bali-dan-kisah-mistisnya). Candi bentar: [Tirto](https://tirto.id/candi-bentar-simbolisme-teologis-dan-sekat-kekuasaan-hms2). Kulkul: [Antara Bali](https://bali.antaranews.com/berita/338397/kulkul-pun-ikut-mengundang-rakyat-adat-ke-tps). Payas agung: [NOW! Bali](https://www.nowbali.co.id/gelungan-payas-agung-the-ceremonial-balinese-headdress/). Janggan: [What's New Indonesia](https://whatsnewindonesia.com/bali/feature/education/soaring-splendor-unravelling-facts-about-balis-traditional-janggan-kite).
