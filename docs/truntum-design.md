# Truntum

Undangan adat Jawa di atas kain batik tulis. Halamannya digulir ke bawah seperti biasa, dan setiap bagian menyusun dirinya sendiri: satu komponen muncul, lalu berikutnya. Truntum adalah motif bunga kecil yang berarti cinta yang bersemi kembali.

Kelir memakai wayang kulit cokelat di atas awan. Truntum sengaja berbeda: biru indigo, gading, kuning janur muda, cokelat soga, dan sedikit merah bata.

## Ciri khas

**Setiap komponen seperti sedang dibatik.** Canting menggores garisnya dari satu ujung ke ujung lain, lalu warnanya meresap mengikuti garis itu. Di sampul, canting yang sama menulis nama kedua mempelai.

## Perjalanan tamu

| Bagian | Yang muncul |
| --- | --- |
| Sampul | Gapura janur, tuwuhan di kedua sisi, bunga di kakinya, lalu nama. Saat dibuka, tamu melewati gapura |
| Pembuka | Bulan, gunung, pepohonan, joglo. Selama digulir: bunga dari dua sudut, dua kepodang yang hinggap di atap, lalu kutipan |
| Mempelai | Bingkai ukir, foto, ronce melati, bunga, dan kepodang yang hinggap di puncak bingkai |
| Cerita | Kartu di atas kain sidomukti, disambung garis titik. Setiap babak boleh punya foto |
| Galeri | Satu foto besar yang berganti sendiri setiap 4,6 detik |
| Hitung mundur | Kain sindur terbentang, bunga menempel di lipatannya |
| Akad, resepsi | Kembar mayang dan payung agung; lampu robyong turun dari balok lalu menyala. Acara ketiga dan seterusnya bergantian memakai keduanya |
| Kehadiran, hadiah | Gentong kembang setaman dan sirih; kotak seserahan dan kain tergulung |
| Ucapan | Kain truntum. Setiap doa menambah satu bunga |
| Penutup | Loro Blonyo, lambang rumah tangga yang rukun |

Bagian yang tidak punya isi tidak ditampilkan, dan garis pembatasnya menyesuaikan.

## Galeri

Foto bergerak pelan selama tampil, lalu didorong keluar oleh foto berikutnya. Tamu bisa menggesernya, memilih foto kecil di bawahnya, menghentikannya, atau mengetuknya untuk memperbesar. Pergantian berhenti sendiri saat galeri tidak terlihat, saat foto dibuka besar, dan saat jari menahan foto. Dengan satu foto, tombol dan foto kecilnya hilang.

## Foto yang cocok

| Tempat | Rasio |
| --- | --- |
| Galeri, foto utama pasangan, potret mempelai | 2:3 tegak, minimal 800 × 1200 |
| Foto babak cerita (opsional) | 4:3 mendatar, minimal 1200 × 900 |

Foto sampul tidak dipakai di desain ini. Keterangan yang sama tertulis di admin, di atas setiap tempat unggah.

## Cara kerja

- `src/gulir.js` adalah mesinnya: urutan bagian, antrean komponen, galeri, kain ucapan, dan sampul. Dua komponen yang terlihat bersamaan masuk berselang sedikitnya 130 ms.
- `src/batik.js` menggambar garis dan warna di kanvas kecil. Kanvas dibuang begitu gambarnya selesai, lalu gambar biasa menggantikannya.
- Letak dan bunga dibuat lewat `alatDari(folder, ATLAS)` di `src/gulir.js`, jadi berkas desain hanya berisi susunan dan kata.
- `src/gulir.css` berisi tata letak dan gerak yang dipakai semua adat. Hanya `transform`, `opacity`, dan `clip-path` yang dianimasikan.
- `src/truntum.js` menyusun komponen dan menyimpan kata-katanya; `src/truntum.css` berisi huruf, warna, dan kain; `src/truntum-contoh.js` berisi isi demo.
- `story[].photo` tersimpan di JSON undangan yang sudah ada, jadi tidak ada migrasi database.
- *Reduced motion* menampilkan semuanya langsung di tempatnya dan galeri hanya berganti bila diminta.

## Menambah adat lain

1. Siapkan gambar dengan latar magenta, lalu potong dan kemas seperti di `tools/truntum/README.md`.
2. Buat `src/<id>.js` yang mengekspor `desain` dengan bentuk yang sama seperti `src/truntum.js`, ditambah `src/<id>.css` dan `src/<id>-contoh.js`.
3. Daftarkan di `DESIGNS` dan `FONTS` (`src/gulir.js`), lalu di `src/templates.js` dengan `layout: 'gulir'`, `group: 'adat'`, `letters`, dan `short`. Untuk beranda, tambahkan hurufnya di `src/home.css`, warnanya di `tones` (`src/home.js`), lalu jalankan `node tools/katalog/gambar.cjs`.
4. Tambahkan berkasnya ke `scripts/build.mjs`, tempat fotonya ke `src/foto-tempat.js` kalau berbeda dari desain adat lain, serta namanya ke `ADAT` di `tests/adat.test.mjs` dan `tests/gulir-browser.mjs`.

Priangan, Suntiang, Palang Pintu, Walasuji, Rwa Bhineda, Ragi Hotang, dan Lamiang dibuat dengan langkah ini; lihat `docs/priangan-design.md`, `docs/suntiang-design.md`, `docs/palang-pintu-design.md`, `docs/walasuji-design.md`, `docs/rwa-bhineda-design.md`, `docs/ragi-hotang-design.md`, dan `docs/lamiang-design.md`. Kalau warna adatnya merah atau ungu, pakai latar biru polos; `potong.py` mengenalinya sendiri.

Letak setiap komponen ditulis dalam perseratus lebar halaman: `x` titik tengahnya, `w` lebarnya, dan `b` atau `t` jaraknya dari bawah atau atas. Komponen yang bertumpu pada komponen lain memakai `setelah`, supaya burung tidak hinggap di bingkai yang belum ada.

Yang boleh ditambahkan sebuah desain, semuanya opsional:

| Nama | Gunanya |
| --- | --- |
| `--kayu`, `--pakan` (CSS) | Warna bahan sebelum dicat, dan warna bagian yang sedang dikerjakan |
| `lamaBuka` | Lama sampul terbuka, dalam milidetik (bawaan 1500) |
| `pukul(komponen)` | Gerak komponen yang mengikuti detik di hitung mundur |
| `hidup(halaman, { diam, data })` | Dipanggil sekali setelah halaman siap, untuk bagian yang bergerak sendiri. `diam()` benar saat tamu meminta sedikit gerak |
| `hiasan.dan`, `hiasan.bantuUcapan` | Komponen di belakang tanda "&", dan bantuan di bawah kotak ucapan |
| `kain.batas`, `kain.bunga` | Jumlah terbanyak motif ucapan, dan markup-nya (teks atau fungsi dari urutannya) |
| `gambar` | Cara lain memunculkan komponen, sebagai ganti `batik`. Tidak memerlukan berkas `-garis` dan `-waktu` (Walasuji dan Rwa Bhineda memakai `naik`, Ragi Hotang memakai `berdiri`, Lamiang memakai `rangkai`) |
| `buka(sampul)`, `tutup(sampul)` | Dipanggil saat sampul mulai dibuka, dan saat tamu kembali ke sampul |
| `tundaIsi` | Jeda antara mengetuk *Buka undangan* dan komponen pertama di baliknya, dalam milidetik (bawaan `lamaBuka` dikurangi 1080) |
| `hiasan` sebagai fungsi | Menerima isi undangan dan mengembalikan `hiasan`, kalau susunannya bergantung pada pilihan mempelai (Rwa Bhineda memakainya untuk leak) |
| `tundaNama` | Jeda sebelum nama di sampul mulai ditulis, dalam milidetik (bawaan 900) |
| `hiasan.bawahNama(mempelai)`, `hiasan.atasCerita(babak)`, `hiasan.bawahHadir`, `hiasan.bawahAcara(i)` | Komponen di bawah nama lengkap, di atas kartu cerita, di bawah formulir kehadiran, dan di bawah acara ke-i |
| `burung({ jenis })` | Satwa lain. Gambarnya `<jenis>-naik`, `<jenis>-kanan`, dan `<jenis>-kiri` |
