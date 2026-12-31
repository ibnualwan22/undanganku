# Satu Kain

Undangan acara, bukan pernikahan. Dibuat untuk muwadda'ah Anfa' (Mutakhorrijin 2026) dan motif, kaligrafi kufi, lambang, serta logonya milik mereka. Seluruh undangan adalah satu kain batik yang diselesaikan dalam satu malam: di sampul kainnya masih putih, di akhir sudah penuh motif.

Desain ini berstatus `khusus` di `src/templates.js`. Ia tidak tampil di halaman depan, tidak bisa dibeli, dan tidak bisa dipilih anggota. Hanya admin yang melihatnya, di **Pilih desain → Khusus klien**. Contohnya di `/demo/satu-kain`.

Kalau nanti boleh dijual, ganti `status` menjadi `ready`, isi `group`, `letters`, dan `short` seperti desain lain, lalu ganti motifnya kalau Anfa' tidak mengizinkan miliknya dipakai orang lain.

## Ciri khas

**Dicanting, lalu dicelup.** Di sampul, satu canting menggambar bunga Anfa' kelopak demi kelopak, warnanya meresap, lalu pewarna biru tua naik dari bawah. Saat tamu mengetuk *Buka undangan*, pewarna itu naik sampai atas dan menjadi malam di halaman berikutnya. Gambar lain memakai mesin yang sama dengan Truntum (`src/batik.js`): garisnya dulu, warnanya menyusul. Tidak ada yang bergoyang atau menggantung.

**Jalan dari kain.** Kain bermotif digelar sampai ke bintang, mengikuti jari tamu. Di kiri dan kanannya kuncup membuka saat gulungan kain melewatinya, dalam empat tahap dari kuncup sampai mekar. Di ujung, bintangnya memancar.

**Angka tanggal.** Tanggal acara ditulis sebesar layar dan terisi motif bunga satu per satu.

**Malam yang ramai.** Di penutup, kainnya penuh sampai ke tepi, medali bertuliskan nama angkatan muncul, dan kembang api batik mekar bergantian.

## Perjalanan tamu

| Bagian | Yang muncul |
| --- | --- |
| Sampul | Logo, bunga yang dicanting, pewarna yang naik, dan nama tamu |
| Judul | *More than crowd, after hours* di antara barisan motif, setengah terang setengah malam |
| Makna | Bulan berlambang burung, sepasang burung, dan pohon yang tumbuh dari batang ke bunga |
| Foto | Bingkai batik. Foto meresap seperti pewarna, lalu berganti sendiri; bisa digeser atau dipilih |
| Jejak | Jalan dari kain menuju bintang |
| Waktu | Angka tanggal, hari, jam, tempat, *Simpan tanggal*, dan *Lihat lokasi* |
| Turut mengundang | Baris motif, burung yang hinggap di garis, dan daftar pengundang |
| Penutup | Kain penuh, medali, dan kembang api |

Tidak ada konfirmasi kehadiran, ucapan, dan hadiah. Itu permintaan klien.

## Kata dan waktu

Kata-katanya disimpan di `helat` (lihat `src/helat.js`), terpisah dari `couple`. Kalau undangan acara dipindah ke desain pernikahan, `helat` tetap tersimpan, tetapi tidak ikut tampil kepada tamu.

Acara yang mulai pukul 18.00 ke atas ditulis dengan malam hari berikutnya, misalnya *Sabtu malam Ahad*. Admin menampilkan kalimat jadinya di bawah isian waktu supaya bisa diperiksa sebelum terbit.

Nama utama yang ditulis `Anfa'` tampil sebagai logo. Nama lain ditulis dengan huruf Suranna, paling banyak dua baris, dan mengecil sampai muat.

## Di admin

Undangan acara memakai editor yang sama, tetapi tabnya **Nama & teks** dan **Waktu & tempat**. Cerita, rekening, dan RSVP tidak ada. Nama tempat contoh harus diganti sebelum undangan bisa terbit.

Semua foto berasio 7:5 dan diatur langsung di bingkainya. Tanpa foto, bingkainya tidak ditampilkan dan kalimat di bawahnya tetap ada.

## Warna dan huruf

Biru tua `#041659`, nila `#150da8`, putih keabuan `#e6e6e6`, kuning emas `#ebae07`, dan biru pucat `#cfd6ea`. Semuanya dari palet dan motif klien; biru pucatnya campuran dari nila dan putihnya. Hurufnya Suranna, dipilih karena bentuknya dekat dengan huruf logo.

Motif emas bersudut empat dari lembar klien tidak dipakai besar-besar karena dari jauh mirip tanda salib. Di angka tanggal dan penutup yang dipakai hanya bunga dan bintangnya.

## Kecepatan

Pohon digambar sedikit lebih kasar selama bergerak (`--tajam` di `src/satu-kain.css`), lalu diganti gambar tajamnya. Dengan *kurangi gerakan* di pengaturan HP, semuanya langsung tampil.

## Yang masih perlu dipastikan dengan klien

- Hari dan jam. Ada dua keterangan: Sabtu malam Ahad 16 Januari pukul 18.30, dan Jum'at malam Sabtu pukul 18.00. Yang dipakai sementara yang pertama.
- Nama tempat, alamat, dan tautan Google Maps.
- Foto angkatan.
- Logo versi terang untuk latar gelap. Warnanya diubah menjadi putih keabuan, bentuknya tidak.
