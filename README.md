# Aksara Invitation

Admin untuk mengelola banyak undangan dengan pilihan desain **Floral Reverie**, **Sunset Bloom**, **Monochrome Vows**, **Champagne Vows**, **Karpet Sadu**, **Tirai Maroon**, **Taman Melati**, dan **Hanami**. Gambar, dekorasi, QR rekening, dan musik diunggah dari halaman admin. Data undangan disimpan pada server, bukan hanya browser.

## Mulai menggunakan

Memerlukan Node.js 22+. Jalankan `npm ci` untuk memasang driver PostgreSQL.

1. Salin `.env.example` menjadi `.env` jika file tersebut belum ada.
2. Jalankan `npm run dev`.
3. Buka **http://localhost:4173/admin**.
4. Pada penggunaan lokal pertama, buat username dan password admin (minimal 12 karakter).
5. Buka undangan contoh dari daftar atau **Buat undangan** untuk pasangan baru.

Halaman `/` adalah halaman pemasaran Aksara Invitation dengan katalog desain dan konsultasi WhatsApp. Contoh template tersedia di `/demo/ID-DESAIN`. Bagian atasnya memutar delapan desain adat dengan warna dan huruf masing-masing (`tones` di `src/home.js`), dan katalognya bisa disaring menurut kelompok. Harga, desain unggulan, dan tautan anggota diatur dari admin. Undangan sebenarnya menggunakan `/u/nama-tautan` setelah diterbitkan. Data contoh bawaan perlu diganti sebelum digunakan untuk acara sungguhan.

## Akses pelanggan

Halaman publik: `/`. Masuk: `/masuk` (alias `/akun`), dipakai pembeli, anggota, dan pengelola. Admin: `/admin`. Nomor konsultasi: **6281227225453**. Katalog memakai daftar yang sama dengan pemilih desain di admin (`src/templates.js`); desain berstatus `planned` tidak dapat dipesan atau dipreview.

Pembeli mendapat akses dengan dua cara.

**Akun yang dibuat pembeli sendiri** (`server/customers.mjs`), dipakai untuk semua pesanan di web:

- Pembeli membuat akun di `/pesan/ID-DESAIN` sebelum membayar: nama, nomor WhatsApp, username, dan password (minimal 8 karakter). Pembeli lama cukup masuk. Satu akun bisa punya beberapa undangan.
- Begitu lunas, undangannya muncul di menu **Undanganku**. Pengelola dan anggota tidak perlu mengirim username atau password.
- Nama mempelai dan tautan diisi pembeli sendiri, dan **dikunci setelah undangannya pertama kali terbit**. Desainnya selalu dikunci. Kunci berlaku di tampilan dan di API. Undangan tidak bisa terbit selama namanya belum diisi.
- Lupa password: buka undangannya, lalu **Akses pembeli → Buat password baru**. Anggota hanya bisa melakukannya kalau semua pesanan pembeli itu dijualnya sendiri; selain itu pengelola yang mengerjakan.
- **Nonaktifkan akun** langsung mengakhiri sesi pembeli. Undangan yang sudah terbit tetap bisa dibuka tamu.
- Akun tanpa pesanan dan undangan dihapus setelah 30 hari, saat ada akun baru yang dibuat.

**Akses per undangan**, untuk undangan yang dibuat pengelola atau anggota di admin, termasuk yang dijual lewat WhatsApp:

- Saat undangan dibuat, sistem membuat username dan password khusus. Dialog **Akses pembeli siap** menampilkannya **sekali**. Lengkapi nama mempelai, desain, dan tautan sebelum mengirimnya.
- Untuk undangan lama, buka undangannya, lalu **Akses pembeli → Buat akses pembeli**. Password baru dan penonaktifan langsung membatalkan sesi yang lama.
- Pelanggan langsung masuk ke satu undangan itu. Nama kedua mempelai, desain, dan tautan utamanya dikunci.

Untuk keduanya: password hanya disimpan sebagai hash scrypt dan tidak pernah dikirim oleh API. `/api/editor/*` membatasi pelanggan pada undangannya sendiri, dan foto serta musik terikat pada pemiliknya. Tabel `customers` dan kolom `customer_id` di `invitations` ditambahkan otomatis saat aplikasi terhubung ke PostgreSQL; data yang sudah ada tidak diubah. Sesi pelanggan berlaku tujuh hari.

### Masuk dengan Google

Mati sampai kedua variabel di bawah diisi. Setelah diisi, tombolnya muncul sendiri di `/pesan/...` dan `/masuk`.

1. Buka [Google Cloud Console](https://console.cloud.google.com/), buat atau pilih proyek, lalu buka **Google Auth platform**.
2. **Branding:** isi nama aplikasi, email dukungan, alamat halaman depan, dan halaman privasi `https://DOMAIN/privasi`.
3. **Audience:** pilih **External**, lalu **Publish app**. Situs ini hanya meminta nama, email, dan profil.
4. **Clients → Create client → Web application.** Di **Authorized redirect URIs**, isi `https://DOMAIN/api/google/kembali`, sama persis dengan `APP_ORIGIN` ditambah `/api/google/kembali`.
5. Di Vercel, isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` untuk Production, lalu deploy ulang. Jangan menyimpan secret di repositori.

- Akun dikenali dari nomor akun Google (`sub`), bukan dari email. Akun yang dibuat dengan password tidak digabung otomatis dengan akun Google.
- Google menolak dibuka di dalam aplikasi seperti Instagram dan TikTok. Di sana tombolnya diganti dengan saran membuka Chrome atau Safari, dan username serta password tetap bisa dipakai.
- Pengelola dan anggota tetap masuk dengan username dan password.

## Katalog, kode promo, dan undangan custom

Semuanya diatur di admin, menu **Katalog**.

- **Kategori:** dibuat, diganti namanya, diurutkan, dan dihapus sendiri. Setiap desain masuk ke satu kategori. Kategori yang dihapus tidak menghapus desainnya; desainnya pindah ke kategori lain. Desain baru yang ditambahkan ke kode otomatis masuk ke kategori bawaannya (`group` di `src/templates.js`) dan belum punya harga.
- **Harga per desain:** diisi di baris masing-masing. **Satu harga untuk semua** mengisi seluruh desain di satu kategori sekaligus, lalu tetap bisa diubah satu per satu. Tidak ada yang berubah di katalog sampai **Simpan katalog** ditekan. Desain tanpa harga menampilkan "Tanya harga".
- **Tampil:** desain yang dimatikan hilang dari katalog dan tidak bisa dipesan, tetapi undangan yang sudah memakainya tetap jalan. Hanya pengelola yang bisa membuat undangan dengan desain itu, misalnya desain yang dibuat khusus untuk satu pasangan.
- **Undangan custom:** kartu tersendiri di katalog. Kalau harganya kosong, tombolnya **Konsultasi lewat WhatsApp**. Kalau diisi, pembeli menulis keinginannya, membayar, lalu masuk ke halaman status.
- **Pengerjaan custom:** pembeli hanya melihat status, perkiraan selesai, dan kabar yang ditulis di tab **Pengerjaan**. API menolak permintaan lainnya. Undangannya terbuka setelah pengelola **menerbitkannya pertama kali**; anggota tidak bisa menerbitkannya. Untuk pesanan lewat WhatsApp, buat sesinya di **Undangan → Buat undangan → Custom**. Isinya memakai salah satu desain di `src/templates.js`; desain yang benar-benar baru ditambahkan dulu ke kode.
- **Kode promo:** potongan rupiah atau persen (1 sampai 90), dengan atau tanpa tanggal berakhir (menurut WIB, sampai pukul 23.59). Satu kode untuk satu pesanan. Harga setelah dipotong paling rendah Rp1.000. Kode baru berlaku di katalog anggota kalau pilihannya dinyalakan, karena bagian anggota dihitung dari harga yang dibayar pembeli. Tautan `/pesan/ID-DESAIN?kode=KODE` langsung memasang kodenya.
- Kode diperiksa di server saat pesanan dibuat. Pesanan menyimpan salinan potongannya, jadi mengubah atau menghapus kode tidak mengubah pesanan yang sudah ada.

Aturannya ada di `server/shop.mjs` dan `server/custom.mjs`. Saat pertama kali terhubung, aplikasi menambah tabel `promos` dan kolom `custom` di `invitations`. Harga dua tingkat dari versi sebelumnya (Klasik dan Istimewa) otomatis menjadi harga awal setiap desain.

## Harga, anggota, dan bagi hasil

Ada tiga jenis akun. **Pengelola** melihat semuanya. **Anggota** membuat dan mengisi undangan pembelinya sendiri. **Pembeli** hanya membuka undangannya sendiri.

- **Harga coret:** setiap kartu katalog menampilkan harga sekarang dan harga normal yang dicoret. Selisihnya awalnya Rp100.000.
- **Coretan sampai tanggal:** setelah tanggal itu lewat, harga normal yang berlaku dan coretannya hilang. Tanpa tanggal, coretannya tampil terus. Tanggal dihitung menurut WIB.
- **Sorotan:** paling banyak enam desain baru atau musiman, tampil di halaman depan tepat di bawah bagian adat. Judul, kalimat, label, urutan, dan tanggal selesainya diatur di admin.
- **Anggota:** pengelola membuat akunnya dan bisa menonaktifkannya. Password hanya ditampilkan sekali. Kalau dinonaktifkan, sesi anggota langsung berakhir dan tautan katalognya menampilkan katalog biasa; undangan pembelinya tetap jalan.
- **Tautan katalog anggota:** `/dari/KODE`. Tampilannya sama dengan halaman depan, dengan harga dan nomor WhatsApp anggota itu.
- **Harga anggota:** anggota mengatur harganya sendiri per desain, atau sekaligus per kategori. Harga pengelola adalah batas terendah, diperiksa di server. Kalau pengelola menaikkan harga, harga anggota yang di bawahnya ikut naik.
- **Potongan:** awalnya 10%, dihitung dari harga jual anggota saat undangannya **pertama kali** terbit. Untuk penjualan di web, dihitung dari harga yang dibayar, sesudah kode promo. Angkanya tetap walaupun harga berubah kemudian. Anggota langsung melihat simulasinya setelah masuk.
- **Bagi hasil:** penjualan yang dibayar di web tercatat sebagai uang yang harus ditransfer pengelola ke anggota, ke rekening yang diisi anggota sendiri. Penjualan lewat WhatsApp anggota tercatat sebagai potongan yang disetor anggota. Aplikasi hanya mencatat; transfernya dilakukan sendiri.

Perhitungannya ada di `src/harga.js`, dipakai server, admin, dan halaman depan. Saat pertama kali terhubung, aplikasi menambah tabel `members`, `settings`, `orders`, dan `payment` serta kolom `owner_id` dan `fee` di `invitations` secara otomatis (`server/postgres-store.mjs`). Data yang sudah ada tidak diubah, dan versi lama aplikasi mengabaikan tambahan ini. Tidak ada variabel lingkungan baru.

## Pembayaran di web (uji coba)

Awalnya mati, dan tombol Pesan membuka WhatsApp. Setelah dinyalakan di **Pesanan → Pengaturan pembayaran**, alurnya begini:

1. Pembeli memilih desain di `/pesan/ID-DESAIN` (dari tautan anggota: `?dari=KODE`), lalu membuat akun atau masuk. Tanpa akun, pesanan tidak bisa dibuat.
2. Situs membuat QRIS sesuai harga, ditambah 1 sampai 500 rupiah. Tidak ada dua pesanan yang menunggu nominal yang sama, dan nominal itu tetap dicadangkan sehari setelah waktunya habis.
3. Pendengar di VPS melaporkan pembayaran masuk ke `POST /api/pendengar`. Pesanan yang nominalnya sama menjadi lunas, dan halaman `/bayar/...` berubah sendiri.
4. Undangannya langsung muncul di akun pembeli untuk diisi, juga di daftar penjualnya. Undangan custom menampilkan status pengerjaan dulu. Bagian anggota tercatat di **Bagi hasil**.

Pemasangan di VPS: [tools/pendengar-gopay](tools/pendengar-gopay/README.md). Kalau pendengar diam, pengelola menandai pesanan lunas sendiri.

- Kunci pendengar ditampilkan sekali. Yang disimpan hanya sidik SHA-256-nya.
- Satu nomor referensi hanya berlaku untuk satu pesanan. Satu akun paling banyak punya tiga pesanan yang menunggu. Pesanan yang tidak dibayar terhapus setelah dua hari saat ada pesanan baru.
- Untuk pindah ke Midtrans, ganti pembuatan QR di `buyerView()` dan panggil `pay()` dari webhook Midtrans. Pesanan, draft, dan bagi hasil tidak berubah.

## Pilihan desain

Klik **Buat undangan → Pilih desain → Gunakan desain**. Tombol **Preview** membuka contoh lengkap sebelum membuat draft. Pilihan saat ini:

- **Floral Reverie:** ivory dan sage dengan bunga cat air.
- **Sunset Bloom:** terracotta, jingga, dan kuning lembut; bunga taman, sampul lengkung, serta galeri berbingkai.
- **Monochrome Vows:** potret separuh wajah, foto otomatis hitam putih, dan animasi pergantian bagian.
- **Champagne Vows:** potret separuh wajah hitam putih di atas ivory, teks charcoal, dan aksen champagne gold. Peta tetap berwarna; animasi mengikuti preferensi reduced motion perangkat.
- **Karpet Sadu:** adegan 3D; karpet tenun digelar menyusuri kota merah, dari pagi sampai malam. Kamera berjalan di setiap slide.
- **Tirai Maroon:** adegan 3D; tirai beludru terbuka satu per satu menuju ruang akad, jamuan, dan lilin ucapan.
- **Taman Melati:** taman cat air; pintu gebyok terbuka, tanaman tumbuh satu per satu, dan setiap ucapan menambah satu melati.
- **Hanami:** sakura dan rumah teh Jepang; pintu kertas bergeser, pagi berganti malam berlampion, dan setiap ucapan menambah satu bangau kertas.
- **Sungai Nil:** perahu di Sungai Nil; papirus terurai, nama pasangan ditulis dalam hieroglif, dan setiap ucapan menyalakan satu fanus.
- **Kelir:** pagelaran wayang di panggung kayu berukir; gunungan berputar dan Garuda melintas saat dibuka, Rama dan Shinta menggerakkan tangannya, kereta kencana berjalan di atas awan, dan setiap ucapan menumbuhkan satu daun emas.
- **Kampung Hajatan:** undangan yang dijelajahi seperti gim pixel; tamu memilih tokoh, berjalan di kampung Jawa, membuka isi undangan di setiap tempat, dan yang akan hadir ikut muncul di peta bersama nama serta ucapannya.
- **Pesta Istana:** dongeng kerajaan dengan mesin yang sama; gerbang kastel terangkat, tamu menghadap putri dan pangeran di singgasana, dan naga kecil terbang menemani. Putrinya bisa berhijab atau tidak, dipilih di **Pasangan & teks → Putri di singgasana**.
- **Photobox:** studio foto mandiri; tirai terbuka setelah hitungan 3-2-1, foto pasangan tampil sebagai lembar cetak dengan paket 8, 12, 18, 24, atau 30 foto, dan setiap ucapan memakai bingkai pilihan tamunya.
- **Truntum:** pernikahan adat Jawa di atas kain batik tulis; undangan digulir ke bawah dan setiap komponen tergambar garisnya dulu, lalu warnanya meresap. Galerinya satu foto besar yang berganti sendiri, dan setiap ucapan menambah satu bunga di kain.
- **Priangan:** pernikahan adat Sunda di atas kain bordir; dua lembar kain dikancing sepasang kujang di sampul, dan setiap komponen dijahit garisnya dulu, lalu terisi benang. Angklung bergoyang mengikuti hitung mundur, Ki Lengser menjemput tamu di bagian resepsi, dan setiap ucapan menjatuhkan satu saweran.
- **Suntiang:** pernikahan adat Minang di atas songket; tabir pelaminan tersingkap, kembang suntiang mekar satu per satu di belakang rumah gadang, dan benang emas bolak-balik menenun setiap komponen. Talempong dipukul mengikuti hitung mundur, tudung carano disingkap di bagian akad, dan setiap ucapan menambah satu motif emas di songket.
- **Palang Pintu:** pernikahan adat Betawi dari kayu ukir yang dicat tangan; dua jawara menjaga pintu yang dipalang, berbalas pantun dan beradu jurus, lalu pintunya terbuka. Setiap komponen digergaji lalu dicat warna demi warna. Tanjidor berbunyi mengikuti hitung mundur, kerak telor dibalik di atas bara, tamu bisa meminta pantun untuk ucapannya, dan setiap ucapan mewarnai satu kembang kelapa di mahkota ondel-ondel.
- **Walasuji:** pernikahan adat Bugis-Makassar dari sutra tipis berlapis; angin meniup tirai gerbang walasuji, lalu pinisi mengembangkan tujuh layarnya satu per satu. Setiap komponen naik lembut ke tempatnya, satu per satu. Nama lengkap mempelai juga ditulis dalam aksara Lontara, kisahnya ada di lontar gulung yang berputar, dan nama tamu yang hadir dikibarkan di tiang kapal.
- **Rwa Bhineda:** pernikahan adat Bali sebagai lukisan di atas kain. Tengah malam, leak dan barong mengintip dari balik candi bentar; saat dibuka, kedua belahannya bergeser dan pagi di kaki Gunung Agung terlihat. Atap meru turun satu per satu, rahang barong mengatup setiap detik, penari legong melirik, dan kulkul dipukul untuk tamu yang hadir. Nama lengkap mempelai juga ditulis dalam aksara Bali. Leak bisa dimatikan dari admin.
- **Ragi Hotang:** pernikahan adat Batak Toba sebagai buku pop-up dari kertas di tepi Danau Toba. Ulos yang menutup layar terangkat, lalu bukit, pohon, dan rumah bolon berdiri satu per satu. Solu berlayar dari babak ke babak dengan muatan yang bertambah, satu gendang taganing dipukul setiap detik, dan beras ditaburkan untuk tamu yang hadir. Nama lengkap mempelai juga ditulis dalam aksara Batak.
- **Lamiang:** pernikahan adat Dayak Ngaju yang seluruhnya dirangkai dari manik. Tiga benang di gapura putus, lalu setiap gambar terisi butir demi butir. Dua untaian dari foto mempelai bertemu di satu lamiang merah, menyusuri sungai di bagian cerita, dan menjadi kalung di penutup. Tamu yang hadir menambahkan satu manik di tali keluarga. Urutan upacara adatnya bisa diubah atau disembunyikan di admin.
- **Gunungan Biru:** porselen biru dan emas. Foto sampul masuk ke dalam gunungan, sepasang merak menutup pintunya, lalu pintunya terbuka ke air terjun yang mengalir. Halaman sesudahnya tenang, dengan anggrek yang bergoyang kena angin.
- **Gerbang Bulan:** pernikahan Tionghoa Peranakan di taman malam. Foto sampul masuk ke gerbang bulan, sepasang burung hong menutup pintunya, lampion menyala, lalu pintunya terbuka ke telaga dan bulan terbit membawa nama mempelai. Setiap doa memekarkan satu teratai di kolam koi.
- **Satu Kain** (khusus klien, tidak ada di katalog): undangan acara, bukan pernikahan, dibuat untuk muwadda'ah Anfa'. Setitik cahaya berkelana di sampul sampai menjadi bunga, kawanan burung melintasi bulan, kain bermotif tergelar sampai ke bintang, lalu kainnya penuh dan kembang api mekar. Hanya admin yang bisa memakainya, di **Pilih desain → Khusus klien**.
- **Garden Celebration** dan **Lilac Romance:** tercatat sebagai **Dalam rencana**, belum dapat dipilih.

Preview Sunset Bloom tersedia di `/demo/sunset-bloom`; Champagne Vows di `/demo/champagne-vows`; Karpet Sadu di `/demo/karpet-sadu`; Tirai Maroon di `/demo/tirai-maroon`; Taman Melati di `/demo/taman-melati`; Hanami di `/demo/hanami`; Sungai Nil di `/demo/sungai-nil`; Kelir di `/demo/kelir`; Kampung Hajatan di `/demo/kampung`; Pesta Istana di `/demo/istana`; Photobox di `/demo/photobox`; Truntum di `/demo/truntum`; Priangan di `/demo/priangan`; Suntiang di `/demo/suntiang`; Palang Pintu di `/demo/palang-pintu`; Walasuji di `/demo/walasuji`; Rwa Bhineda di `/demo/rwa-bhineda`; Ragi Hotang di `/demo/ragi-hotang`; Lamiang di `/demo/lamiang`; Gunungan Biru di `/demo/gunungan-biru`; Gerbang Bulan di `/demo/gerbang-bulan`. Cara mengisi nama Arab dan cara kerja kedua desain 3D ada di `docs/immersive-design.md`; Taman Melati di `docs/taman-design.md`; Hanami di `docs/hanami-design.md`; Sungai Nil di `docs/nil-design.md`; Kelir di `docs/kelir-design.md`; Kampung Hajatan di `docs/kampung-design.md`; Pesta Istana di `docs/istana-design.md`; Photobox di `docs/photobox-design.md`; Truntum, dan cara menambah adat lain, di `docs/truntum-design.md`. Semua template menggunakan struktur isi yang sama, termasuk opsi komponen, foto, musik, peta, rekening, dan tautan tamu. Pada editor admin **Pasangan & teks → Desain undangan**, desain bisa diganti tanpa mengisi ulang konten. Dekorasi bawaan mengikuti template; dekorasi unggahan sendiri atau dekorasi yang sengaja dikosongkan dipertahankan. **Simpan draft** memperbarui preview, lalu **Perbarui terbitan** untuk menerapkan desain bagi tamu.

`templateId` disimpan di JSON draft/publikasi yang sudah ada, sehingga tidak membutuhkan migrasi kolom PostgreSQL. Undangan lama tanpa `templateId` memakai Floral Reverie. Desain yang masih direncanakan atau tidak dikenal ditolak saat membuat atau menyimpan undangan.

## Alur editor

- **Pasangan & teks:** identitas, keluarga, sapaan tamu, tanggal utama, zona waktu, kota, kata pembuka, dan penutup.
- **Acara & peta:** beberapa acara, waktu, tempat, alamat, tombol lokasi, dan peta embed.
- **Foto:** foto dipasang langsung di undangan aslinya. Layar HP di editor membuka desain yang dipilih, berhenti di bingkai yang sedang diisi, dan fotonya digeser atau diperbesar di sana dengan jari atau mouse. Karena halamannya sama dengan yang dibuka tamu, hasilnya juga sama. Rasio dan ukuran yang cocok tertulis di setiap tempat, dan editor memberi tahu kalau bentuk fotonya tidak pas. Galeri menampung hingga 30 foto. Pada desain Photobox, galeri berubah menjadi editor lembar foto: pilih paket, isi kotak bernomor, geser potongan, dan rapikan otomatis. Desain adat (Truntum, Priangan, Suntiang, Palang Pintu, Walasuji, Rwa Bhineda, Ragi Hotang, dan Lamiang) juga menampilkan satu foto di setiap babak cerita; tulis ceritanya dulu di **Cerita cinta**, lalu tempatnya muncul di **Foto**.
- **Musik:** upload MP3/WAV/OGG, nama lagu, dan volume awal. Musik dicoba menyala otomatis, lalu dimulai pada interaksi pertama jika browser memblokir autoplay. Tamu dapat jeda/putar melalui tombol melayang; musik yang dijeda tidak menyala kembali hanya karena mengetuk halaman. Preview di dalam editor tidak memutar musik otomatis.
- **Cerita cinta:** tambah, edit, dan hapus momen perjalanan pasangan.
- **Rekening:** pilih BCA, BRI, BNI, Mandiri, BSI, BTN, CIMB Niaga, atau Permata Bank dari dropdown. Logo bank terpilih muncul di editor dan undangan dalam warna asli, termasuk pada Monochrome Vows. Pilihan **Bank lainnya** mempertahankan dukungan bank di luar daftar dan rekening lama. Nomor rekening tetap berupa teks (nol awal dipertahankan), dengan nama pemilik serta upload QR opsional. Tamu dapat menyalin nomornya.

Nama bank tetap disimpan sebagai string dalam JSON undangan; pembaruan rekening ini tidak memerlukan migrasi database. Logo disimpan lokal di `public/assets/banks/`; sumber masing-masing aset tercatat dalam `SOURCES.md` di folder tersebut. Foto pasangan tetap dapat menjadi hitam putih tanpa menerapkan filter pada logo bank atau QR rekening.
- **Bagian yang tampil:** aktif/nonaktif bagian undangan tanpa menghapus isinya. Data bagian yang dinonaktifkan tidak disertakan dalam respons API publik.
- **RSVP & ucapan:** respons tersimpan di server. Ucapan baru tampil publik setelah admin menyetujuinya; jumlah tamu dan status kehadiran tidak ditampilkan bersama ucapan publik.

**Simpan draft** menyimpan pekerjaan dan memperbarui preview. **Terbitkan / Perbarui terbitan** mengganti versi yang dapat dibuka tamu. Menyimpan draft tidak mengubah versi terbit. Slug tidak dapat diubah setelah pernah diterbitkan, agar tautan lama tetap berlaku. **Batalkan publikasi** menutup akses tamu, sementara data tetap tersedia di admin.

Preview pada `/preview/ID` memerlukan login dan tidak mengirim RSVP. Editor desktop memiliki preview ponsel; pada layar kecil tersedia tombol membuka draft tersimpan di tab baru.

## Cloudinary melalui .env

Isi variabel berikut langsung di `.env`, lalu restart server:

```dotenv
MEDIA_STORAGE=auto
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_FOLDER=undangan-onlineku
```

- Jika ketiga kredensial terisi, admin meminta signature dari server, mengirim file langsung ke Cloudinary, lalu server memverifikasi metadata sebelum menyimpan URL. Secret tidak dikirim ke frontend; file besar tidak melewati Vercel Function.
- Jika seluruh kredensial kosong dalam mode `auto`, file disimpan lokal di `data/uploads/`; status ini terlihat di admin.
- Jika kredensial hanya terisi sebagian, upload ditolak dengan pesan konfigurasi yang perlu dilengkapi.
- `MEDIA_STORAGE=cloudinary` mewajibkan konfigurasi Cloudinary. `MEDIA_STORAGE=local` memilih penyimpanan lokal secara eksplisit.
- Gambar: JPG, PNG, WebP hingga 10 MB. Audio: MP3, WAV, OGG hingga 20 MB. Upload memeriksa jenis file dari isi file.
- Menghapus gambar dari editor hanya menghapus penggunaannya pada draft. File asli dipertahankan agar versi terbit yang masih menggunakannya tidak rusak.
- Mengaktifkan Cloudinary tidak memindahkan file lokal lama secara otomatis.

Implementasi mengikuti [Cloudinary Upload API](https://cloudinary.com/documentation/image_upload_api_reference) dan [upload langsung dari browser](https://cloudinary.com/documentation/client_side_uploading). Pengujian otomatis memakai respons Cloudinary tiruan. Upload audio WAV 5,76 MB juga telah diuji ke Cloudinary nyata, dikonfirmasi melalui Admin API, dan aset uji dihapus sesudahnya.

## PostgreSQL

PostgreSQL menyimpan akun admin, akses pelanggan per undangan, isi undangan, draft/versi terbit, rekening, RSVP, metadata media, dan sesi login. File gambar/musik tetap di Cloudinary; tabel media hanya memuat URL serta metadata.

Isi `DATABASE_URL` pada `.env` (lokal) atau Environment Variables Vercel. Gunakan connection string dan pengaturan SSL dari penyedia PostgreSQL. Untuk Vercel, gunakan koneksi dengan pooling yang disediakan penyedia. Kredensial tidak perlu ditulis dalam kode.

```dotenv
DATABASE_URL=postgresql://user:password@host:5432/database
MEDIA_STORAGE=cloudinary
```

Setelah mengisi koneksi:

```sh
npm run db:check
```

Perintah ini memeriksa koneksi dan menyiapkan skema `undangan`. Jika ada data JSON lama, **hentikan server yang menulis JSON**, cadangkan folder `data/`, lalu jalankan:

```sh
npm run db:migrate-json
# Atau sumber lain:
npm run db:migrate-json -- /path/backup/store.json
```

Migrasi hanya berjalan ke database aplikasi yang kosong. Hash password, slug, draft, versi terbit, rekening, respons, dan URL media dipertahankan. File JSON sumber tidak dihapus. Migrasi kedua ditolak agar tidak menimpa data. File upload lokal lama tidak dipindahkan ke Cloudinary; unggah ulang dari admin sebelum pindah ke hosting tanpa disk persisten.

Ketika `DATABASE_URL` terisi, aplikasi memakai PostgreSQL dan tidak beralih diam-diam ke JSON jika koneksi gagal. Jika kosong, mode lokal tetap memakai JSON. Vercel mewajibkan PostgreSQL. Pada database kosong tanpa data JSON lama, contoh undangan dibuat saat startup.

Tabel: `admins`, `invitations` (draft/terbit memakai JSONB), `responses`, `assets`, `sessions`, `members`, `customers`, `settings`, `orders`, dan `payment`. Perubahan memakai transaksi; penulisan diserialkan melalui advisory lock agar perubahan bersamaan tidak saling menimpa. Adapter saat ini membaca snapshot data aplikasi sebelum perubahan dan hanya menulis baris yang berubah. Untuk volume besar, lapisan repository perlu query per undangan dan pagination. Pola transaksi mengikuti [node-postgres](https://node-postgres.com/features/transactions).

## Upload musik di Vercel

[Vercel membatasi body request Function hingga 4,5 MB](https://vercel.com/docs/functions/limitations#request-body-size). Jalur lama mengirim seluruh file melalui Function dan dapat menghasilkan HTTP 413/non-JSON. Jalur Cloudinary saat ini hanya mengirim metadata kecil ke endpoint `/api/admin/uploads/sign` dan `/api/admin/uploads/complete`; file dikirim langsung dari browser ke Cloudinary.

Di Vercel isi `DATABASE_URL`, `APP_ORIGIN=https://domain-anda`, `MEDIA_STORAGE=cloudinary`, dan ketiga kredensial Cloudinary. Untuk akun pertama, isi juga `ADMIN_USERNAME` dan `ADMIN_PASSWORD`. Setelah memperbarui kode atau environment, redeploy. Konfigurasi `vercel.json` mempertahankan route API, menyertakan migrasi SQL, dan mengizinkan koneksi browser ke Cloudinary. Jangan memakai `/tmp` Vercel untuk menyimpan data undangan atau file permanen.

Jika upload masih gagal, catat HTTP status yang ditampilkan admin. HTTP 401 meminta login ulang; 403 perlu memeriksa origin/sesi; penolakan Cloudinary menampilkan pesan layanan. Setelah berhasil, simpan draft dan perbarui terbitan supaya musik muncul kepada tamu.

## Embed Google Maps

Buka lokasi di Google Maps pada komputer, pilih **Bagikan → Sematkan peta → Salin HTML**, lalu tempel pada kolom **Embed Google Maps** di acara yang sesuai. Tombol **Lihat peta** menampilkan preview. Aktifkan **Peta lokasi** di **Bagian yang tampil**, simpan, lalu perbarui terbitan.

Server hanya menyimpan URL HTTPS embed Google Maps yang diizinkan; kode HTML atau atribut tambahan tidak dijalankan. Tautan pendek `maps.app.goo.gl` dan tautan lokasi biasa tidak dapat menggantikan kode embed. Instruksi sumber: [Google Maps Help](https://support.google.com/maps/answer/11471036).

## Nama tamu

Di admin, buka undangannya, lalu **Link tamu**. Tempel satu nama per baris (bisa dari satu kolom Excel), lalu pilih **Buat Tautan**. Undangan harus sudah diterbitkan. Gunakan **Salin** untuk satu tautan atau **Salin Semua** untuk daftar nama beserta tautannya.

Generator mengabaikan baris kosong dan nama duplikat, serta mendukung maksimal 1.000 penerima per proses dan 100 karakter per nama. Daftar hanya disimpan sementara dalam memori editor, tidak dikirim ke database atau disimpan di penyimpanan browser. Salin hasil sebelum meninggalkan editor atau memuat ulang halaman. Tautan yang sudah disalin tetap bisa dibuka berulang kali selama undangan aktif.

Tambahkan parameter `to` pada tautan terbit, misalnya:

```text
http://localhost:4173/u/nadine-arga?to=Bapak%20Budi%20%26%20Ibu%20Sari
```

Nama digunakan sebagai sapaan, bukan verifikasi identitas. Nama dan ucapan di-escape sebelum ditampilkan.

## Penyimpanan dan hosting

- `.env` dan folder `data/` tidak masuk Git dan tidak dilayani sebagai file web.
- Pada mode JSON, `data/store.json` menyimpan akun (hash scrypt), undangan, metadata media, dan RSVP. Penulisan dilakukan secara atomik; `store.json.bak` adalah satu versi cadangan terakhir. Pada mode PostgreSQL, gunakan backup database dari penyedia atau `pg_dump`.
- `data/uploads/` berisi file lokal. Folder `data/` harus berada pada **disk persisten** dan dicadangkan oleh pengelola hosting. Satu cadangan terakhir tidak menggantikan backup berkala di tempat terpisah.
- Mode JSON hanya untuk **satu proses Node.js dengan satu direktori data**. PostgreSQL memakai transaksi bersama dan sesi login persisten sehingga dapat digunakan beberapa instance Function. Pembatasan frekuensi request masih per instance; untuk trafik besar perlu pembatasan bersama di gateway atau database.
- Sesi admin menggunakan cookie HttpOnly/SameSite dan kedaluwarsa setelah 12 jam. Pada mode PostgreSQL, token sesi disimpan sebagai hash dan logout berlaku antar-instance. Pada mode JSON, restart server meminta login ulang.
- Default server hanya mendengarkan `127.0.0.1`. Untuk hosting gunakan HTTPS/reverse proxy, isi `APP_ORIGIN=https://domain-anda`, dan atur `HOST` sesuai lingkungan.
- Buat akun sebelum dipublikasikan, atau isi `ADMIN_USERNAME` dan `ADMIN_PASSWORD` sebelum startup pertama. Setup browser dinonaktifkan ketika `APP_ORIGIN` diisi. Password dari env hanya membuat akun awal, tidak menimpa akun yang sudah ada.
- `APP_ORIGIN` harus sama persis dengan origin situs, tanpa garis miring di akhir. Koneksi API mutasi memeriksa origin dan sesi admin memerlukan CSRF token.

## Perintah dan validasi

```sh
npm run check
npm test
npm run build
npm run preview
```

`build` menyiapkan frontend dalam `dist/`. Admin dan undangan terbit tetap memerlukan backend Node.js; aplikasi ini tidak dapat diunggah sebagai situs statis saja. `npm run preview` melayani `dist/` bersama backend. Dev dan preview memakai port yang sama secara default; hentikan salah satunya atau atur `PORT` berbeda.

Tes mencakup input, zona waktu, kalender, validasi peta/media, login dan CSRF, upload lokal, signature Cloudinary, draft/publikasi, konflik revisi, persistensi, serta RSVP dan moderasi. Untuk pengujian browser terpisah:

```sh
DATABASE_URL= APP_ORIGIN= VERCEL= MEDIA_STORAGE=local CLOUDINARY_CLOUD_NAME= CLOUDINARY_API_KEY= CLOUDINARY_API_SECRET= ADMIN_USERNAME=admin ADMIN_PASSWORD=local-browser-test-password PORT=4180 DATA_DIR=./test-results/admin-browser-data npm run dev
# Jalankan Chromium terpisah dengan --remote-debugging-port=9222.
node tests/browser.mjs
node tests/pembayaran-browser.mjs # akun, pesan, bayar, isi, terbit, pendengar, dan transfer anggota; perlu data uji yang masih kosong
node tests/kantor-browser.mjs     # harga, sorotan, anggota, setoran, editor foto, dan halaman depan; perlu data uji yang masih kosong
node tests/templates-browser.mjs
node tests/monochrome-browser.mjs
node tests/champagne-browser.mjs
node tests/peta-browser.mjs kampung
node tests/peta-browser.mjs istana
node tests/photobox-browser.mjs
node tests/gulir-browser.mjs       # desain adat; bisa dipisah: tambahkan tamu atau admin, dan truntum, priangan, suntiang, palang-pintu, walasuji, rwa-bhineda, ragi-hotang, atau lamiang
node tests/satu-kain-browser.mjs   # undangan acara Satu Kain; bisa dipisah: tambahkan tamu atau admin
node tests/gunungan-biru-browser.mjs # Gunungan Biru: film pembuka, angin, foto sampul; bisa dipisah: tambahkan tamu atau admin
node tests/gerbang-bulan-browser.mjs # Gerbang Bulan: film pembuka, nama di bulan, kolam doa, lambang; bisa dipisah: tambahkan tamu atau admin
node tests/immersive-browser.mjs   # desain 3D, Taman Melati, dan Hanami; bisa diuji satu: tambahkan karpet-sadu
```

Jangan menjalankan tes browser pada data utama. Kosongkan koneksi PostgreSQL/Cloudinary seperti perintah di atas agar `.env` produksi tidak dipakai. Tes template mencakup pemilihan desain, kegagalan pembuatan, pergantian desain tanpa kehilangan isi, preview, publikasi, tautan tamu, RSVP, rekening, serta tampilan HP. Tes Champagne juga memeriksa lebar 320–1280 px, warna logo, pilihan bank/custom, penyimpanan dan publikasi rekening, serta teks yang dikirim ke API clipboard tiruan (clipboard sistem headless tidak tersedia). Pemeriksaan warna peta menggunakan iframe lokal agar tidak tergantung layanan Google; tes ini tidak memverifikasi ketersediaan peta Google. Screenshot pemeriksaan berada di `test-results/` dan diabaikan Git.

Pengujian PostgreSQL nyata menggunakan `TEST_DATABASE_URL` terpisah:

```sh
TEST_DATABASE_URL=postgresql://test_user:password@localhost:5432/postgres npm test
```

Akun pengujian memerlukan izin membuat database. Tes membuat database bernama acak, menguji migrasi, rollback, perubahan bersamaan, serta sesi lintas instance, lalu menghapus database uji. Tanpa variabel tersebut, pengujian PostgreSQL dilewati. Jangan menggunakan koneksi produksi untuk pengujian.

## Struktur

```text
admin.html, src/admin.js, src/admin.css   Antarmuka admin
src/main.js, src/style.css               Tampilan dan interaksi undangan bersama
src/sunset-bloom.css                     Desain khusus Sunset Bloom
src/monochrome.js, src/monochrome.css     Desain dan animasi Monochrome Vows
src/immersive.js, src/immersive.css       Halaman Karpet Sadu, Tirai Maroon, dan semua desain lukisan
src/slide-walk.js                         Perpindahan slide yang dipakai semuanya
src/garden.js, src/garden-gl.js, src/garden.css  Mesin desain lukisan (Taman Melati, Hanami, Sungai Nil, dan lainnya)
src/taman*.js, src/taman.css              Taman Melati: tanaman, pintu, dan gaya
src/hanami*.js, src/hanami.css            Hanami: tanaman, rumah teh, dan gaya
src/nil*.js, src/nil.css                  Sungai Nil: perahu, papirus, nama hieroglif, dan gaya
src/kelir*.js, src/kelir.css              Kelir: wayang, gunungan, awan, dan gaya
src/peta-*.js, src/peta.css               Mesin undangan yang bisa dijelajahi (Kampung Hajatan dan Pesta Istana)
src/kampung*.js                           Kampung Hajatan: letak benda, tokoh, percakapan, dan musik
src/istana*.js, src/istana.css            Pesta Istana: letak benda, tokoh, percakapan, musik, dan gaya
src/photobox*.js, src/photobox.css        Photobox: tirai, lembar foto, susunan, dan editor di admin
src/gulir.js, src/gulir.css, src/batik.js Mesin desain adat: halaman gulir, komponen yang muncul satu per satu, galeri berjalan
src/truntum*.js, src/truntum.css          Truntum (adat Jawa): susunan, kata, warna, dan contoh
src/priangan*.js, src/priangan.css        Priangan (adat Sunda): susunan, kata, warna, dan contoh
src/suntiang*.js, src/suntiang.css        Suntiang (adat Minang): susunan, kata, warna, dan contoh
src/palang-pintu*.js, src/palang-pintu.css  Palang Pintu (adat Betawi): susunan, kata, pantun, warna, dan contoh
src/walasuji*.js, src/walasuji.css      Walasuji (adat Bugis-Makassar): susunan, kata, warna, dan contoh
src/rwa-bhineda*.js, src/rwa-bhineda.css  Rwa Bhineda (adat Bali): susunan, kata, warna, dan contoh
src/ragi-hotang*.js, src/ragi-hotang.css  Ragi Hotang (adat Batak Toba): susunan, kata, umpasa, warna, dan contoh
src/lamiang*.js, src/lamiang.css          Lamiang (adat Dayak Ngaju): susunan, kata, urutan adat, warna, dan contoh
src/satu-kain*.js, src/satu-kain.css      Satu Kain (undangan acara): susunan, gerak, warna, dan contoh
src/helat.js                              Kata-kata undangan acara, dan penulisan malam hari berikutnya
src/manik.js                              Gerak manik Lamiang: komponen yang diuntai, benang gapura, dan untaian sepanjang halaman
src/film.js                               Film pembuka Gunungan Biru dan Gerbang Bulan: jam, tombol lewati, dan perpindahan ke halaman pertama
src/angin.js                              Angin untuk tanaman kedua desain itu, dari peta di folder angin/
src/gerbang-bulan*.js, src/gerbang-bulan.css  Gerbang Bulan: film, susunan, kata, warna, dan contoh
src/kolam.js                              Kolam koi Gerbang Bulan
src/naik.js                             Gerak muncul Walasuji dan Rwa Bhineda: komponen naik lembut ke tempatnya
src/sutra.js, src/lontara.js            Tirai dan bendera yang tertiup angin, dan alih aksara Lontara
src/aksara-bali.js                        Alih aksara Bali untuk nama mempelai
src/aksara-batak.js                       Alih aksara Batak Toba untuk nama mempelai
src/bride-choice.js                       Pilihan putri berhijab atau tidak di admin
src/scene-*.js, src/arabic.js             Adegan 3D, kamera, dan huruf Arab
src/admin-katalog.js        Halaman katalog, kode promo, dan harga anggota
src/admin-kantor.js, src/admin-ikon.js    Halaman sorotan, anggota, dan beranda anggota
src/admin-pesanan.js        Halaman pesanan, pengaturan pembayaran, dan bagi hasil
pesan.html, src/pesan.js    Halaman pesan dan bayar untuk pembeli
src/qris.js                 Membaca QRIS statis dan mengisinya dengan nominal
server/customers.mjs        Akun pembeli: daftar, masuk, ganti password; server/google.mjs untuk masuk dengan Google
src/admin-pembeli.js        Undanganku dan Akun untuk pembeli; src/akun.js untuk tombol Google
privasi.html                Data yang disimpan, ditautkan dari halaman daftar
server/shop.mjs             Kategori, harga per desain, sorotan, dan kode promo
server/custom.mjs           Undangan custom: status untuk pembeli, catatan untuk pengelola
server/orders.mjs           Pesanan, kode unik, pencocokan pembayaran; server/orders-api.mjs untuk rutenya
tools/pendengar-gopay/      Pendengar pembayaran untuk VPS
src/harga.js                              Harga, harga coret, kode promo, dan potongan; dipakai server dan browser
src/foto-tempat.js                        Daftar tempat foto di setiap desain
src/foto-editor.js, src/foto-langsung.js  Editor foto di admin, dan bagiannya yang berjalan di dalam undangan
src/portraits.js                          Normalisasi potret dan posisi foto dalam bingkai
src/load-invitation.js                   Pemilihan demo, preview, atau undangan terbit
src/invitation.js                        Data contoh
src/templates.js, src/template-picker.js Registry dan pemilihan desain di admin
server/                                 API, sesi, validasi, upload, dan penyimpanan
scripts/                                Server, build frontend, pemeriksaan sintaks
tests/                                  Tes unit, integrasi, dan browser
public/assets/                          Dekorasi, foto contoh, font lokal
docs/admin-design.md                    Keputusan implementasi admin
docs/immersive-design.md                Keputusan desain 3D
docs/taman-design.md                    Keputusan desain Taman Melati
docs/hanami-design.md                   Keputusan desain Hanami
docs/nil-design.md                      Keputusan desain Sungai Nil
docs/kelir-design.md                    Keputusan desain Kelir
docs/kampung-design.md                  Keputusan desain Kampung Hajatan
docs/istana-design.md                   Keputusan desain Pesta Istana
docs/photobox-design.md                 Keputusan desain Photobox dan panduan jumlah foto
docs/truntum-design.md                  Keputusan desain Truntum dan cara menambah adat lain
docs/priangan-design.md                 Keputusan desain Priangan
docs/suntiang-design.md                 Keputusan desain Suntiang
docs/palang-pintu-design.md             Keputusan desain Palang Pintu
docs/walasuji-design.md                 Keputusan desain Walasuji
docs/rwa-bhineda-design.md              Keputusan desain Rwa Bhineda, termasuk pilihan leak
docs/ragi-hotang-design.md              Keputusan desain Ragi Hotang, dan umpasa yang perlu diperiksa
docs/lamiang-design.md                  Keputusan desain Lamiang, dan hal yang perlu diperiksa orang Dayak Ngaju
docs/gerbang-bulan-design.md             Keputusan desain Gerbang Bulan: film, halaman, arti simbol, dan rasio foto
docs/satu-kain-design.md                Keputusan desain Satu Kain, dan hal yang perlu dipastikan dengan klien
tools/scene/                            Alat pengembang adegan 3D
tools/taman/                            Alat pemotong gambar Taman Melati
tools/hanami/, tools/cutout.py          Alat pemotong gambar Hanami dan bagian bersama
tools/nil/                              Alat pemotong gambar dan font Sungai Nil
tools/kelir/                            Alat pemotong gambar, tanaman kertas, dan font Kelir
tools/kampung/, tools/istana/           Alat pemotong gambar pixel Kampung Hajatan dan Pesta Istana
tools/truntum/                          Alat pemotong gambar dan pembuat garis canting Truntum
tools/priangan/                         Alat pemotong gambar dan pembuat jahitan Priangan
tools/suntiang/                         Alat pemotong gambar dan pembuat tenunan Suntiang
tools/palang-pintu/                     Alat pemotong gambar dan pembuat ukiran Palang Pintu
tools/walasuji/                         Alat pemotong gambar Walasuji
tools/rwa-bhineda/                      Alat pemotong gambar Rwa Bhineda
tools/ragi-hotang/                      Alat pemotong gambar Ragi Hotang
tools/lamiang/                          Alat pemotong gambar Lamiang
tools/gerbang-bulan/                    Alat pemotong gambar Gerbang Bulan
tools/satu-kain/                        Alat pemotong gambar Satu Kain
docs/assets.md                          Sumber aset dan prompt ilustrasi
```

Belum termasuk katalog/order publik, pembayaran, editor desain bebas, atau impor daftar tamu ke database. Penambahan desain baru memerlukan implementasi tampilan, aset, dan pendaftaran pada `src/templates.js`. Supaya tampil di beranda, desain baru juga perlu `group`, `letters`, dan `short` di berkas itu, `@font-face` hurufnya di `src/home.css`, dan sampul dari `node tools/katalog/gambar.cjs` (server harus sedang berjalan). Template berstatus `planned` tidak tampil di beranda; ubah menjadi `ready` setelah desain siap dan diuji.

## Pengujian upgrade Aksara

`npm test` mencakup pembuatan akses, isolasi undangan, penguncian nama/desain/tautan, kepemilikan media, publikasi, reset, dan pencabutan sesi. Jalankan `TEST_DATABASE_URL=... node --test tests/postgres.test.mjs` pada PostgreSQL pengujian untuk memverifikasi migrasi serta sesi lintas instance.

`node tests/aksara-browser.mjs` menggunakan server terisolasi port 4180 dan Chromium CDP port 9222, seperti pengujian browser lainnya. Pengujian memeriksa katalog ukuran 320–1440px, ketiga preview, dialog akses admin, login pelanggan, kolom terkunci, upload foto, penyimpanan, publikasi, dan preview pribadi. Akun uji: `admin` / `local-browser-test-password`; jangan jalankan terhadap data produksi.
