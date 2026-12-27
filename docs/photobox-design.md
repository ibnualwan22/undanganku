# Photobox

Studio foto mandiri untuk undangan. Tirai merah bertuliskan nama pasangan menutup layar, hitungan 3-2-1 berjalan, kilat menyala, lalu tirai terbuka dan semua isi undangan jatuh sebagai kertas cetak. Yang diunggulkan adalah galerinya: foto pasangan tampil sebagai lembaran cetak dengan grid yang selalu rapi.

## Perjalanan tamu

| Slide | Yang terjadi |
| --- | --- |
| Sampul | Tirai tertutup dengan nama pasangan tercetak di kainnya, satu strip foto tergantung di klip, dan nama tamu. Sesekali kilat menyala dari dalam |
| Mulai sesi foto | Hitungan 3-2-1 (ketuk layar untuk melewatinya), kilat, bunyi rana, lalu dua belah tirai terbuka |
| Pembuka, kutipan, mempelai | Kertas jatuh dari atas, berayun, lalu diam; fotonya muncul pelan dari putih seperti foto instan |
| Akad, resepsi | Empat bingkai berisi hari, tanggal, bulan, dan jam di tempat yang biasanya diisi foto |
| Hitung mundur | Angka LED seperti penghitung waktu di studio |
| Cerita | Rol film |
| Galeri | Tiga sampai enam lembar cetak 4R; setiap foto bisa dibuka besar dan digeser |
| Kehadiran, ucapan | Tamu memilih satu dari enam bingkai untuk ucapannya; ucapan tertempel di dinding dengan bingkai itu |
| Penutup | Tirai menutup lagi dari dua sisi |

Di antara dua slide, tirai warna berikutnya ditarik dari kanan dan tepinya mendorong kertas sebelumnya keluar layar. Warna dua latar yang bersebelahan tidak pernah sama.

## Panduan jumlah foto

| Paket | Lembar | Tegak 3:4 | Mendatar 3:2 | Persegi 1:1 |
| --- | --- | --- | --- | --- |
| 8 · Mini | 3 | 7 | 1 | – |
| 12 · Ringkas | 4 | 5 | 7 | – |
| **18 · Pas (disarankan)** | 5 | 7 | 11 | – |
| 24 · Lengkap | 6 | 8 | 10 | 6 |
| 30 · Penuh | 6 | 16 | 14 | – |

Ukuran minimal: tegak 900 × 1200, mendatar 1200 × 800, persegi 1000 × 1000 piksel. Foto HP biasa (4:3) juga bisa; tepinya terpotong sedikit. Kotak persegi menerima foto tegak maupun mendatar. Admin menampilkan rasio ini di atas tombol unggah dan di setiap kotak kosong.

Jumlah di luar paket tetap rapi. Setiap jumlah dari 1 sampai 30 punya susunan sendiri tanpa kotak kosong, misalnya 10 foto menjadi satu besar, empat tegak, dan satu lebar dengan empat kecil. Paket hanya menentukan target dan batas atasnya; foto di luar paket disimpan sebagai cadangan dan tidak dikirim ke tamu.

## Mengisi undangan

Di **Foto & dekorasi → Lembar foto**:

1. Pilih paket. Tanpa pilihan, 18 foto disarankan, atau paket yang lebih besar bila fotonya lebih banyak.
2. **Pilih foto sekaligus.** Kotak terisi berurutan. Satu kotak kosong juga bisa diketuk langsung.
3. Foto yang bentuknya tidak cocok dengan kotaknya diberi tanda kuning. **Rapikan otomatis** menukar tempatnya: foto tegak ke kotak tegak, foto mendatar ke kotak mendatar.
4. Ketuk satu foto untuk menggeser potongannya, memperbesar, menulis keterangan, menukar tempat, mengganti, atau menghapusnya.
5. Selama paket belum penuh, **Tampilan sekarang** memperlihatkan susunan yang akan dilihat tamu saat itu juga.

Foto pembuka memakai **Foto utama pasangan**, lalu **Foto sampul**, lalu foto galeri pertama. Desain ini tidak memakai nama Arab atau dekorasi bunga unggahan.

## Cara kerja

- `src/photobox-susunan.js` adalah satu-satunya tabel susunan: kotak setiap lembar, paket, arah foto, dan perapian. Undangan, admin, dan server membaca berkas yang sama. **Ubah berkas ini untuk menambah bentuk lembar.** Satu lembar berukuran 100 × 150 satuan; foto berakhir di garis 128 supaya nama dan tanggal selalu punya tempat yang sama.
- `src/photobox-isi.js` menulis semua slide sebagai HTML biasa. `src/photobox.css` memberi huruf, kertas, bingkai, dan gerak masuknya.
- `src/photobox-tirai.js` menggambar kain dengan satu shader WebGL2: lipatan, latar berikutnya, dua belah tirai, dan nama di atasnya.
- `src/photobox.js` menyatukan guliran, tirai, dan kertas; hitungan dan bunyi rana juga di sini.
- `src/photobox-bingkai.js` berisi warna, urutan latar, bingkai, dan stiker.
- `src/photobox-editor.js` adalah editor lembar foto di admin.
- `src/photo-ratio.js` menyimpan rasio dan ukuran foto yang cocok untuk setiap tempat unggah di semua desain. **Tambahkan desain baru di sini** bila rasionya berbeda dari desain lain sejenisnya.
- `src/photobox-contoh.js` berisi satu sesi foto contoh untuk demo.
- `galleryPlan` (8, 12, 18, 24, atau 30) serta `x`, `y`, dan `zoom` pada setiap foto tersimpan di JSON undangan yang sudah ada, jadi tidak ada migrasi database. Bingkai ucapan memakai kolom `figure` yang sudah ada.
- Foto dari Cloudinary diminta seukuran kotaknya. Foto dua slide berikutnya dimuat lebih dulu supaya kertas tidak jatuh dalam keadaan kosong.
- *Reduced motion* melewati hitungan dan menampilkan kertas di tempatnya. Perangkat tanpa WebGL2 tetap menampilkan semua lembar di atas warna latar biasa.

`?scene=low` dan `?scene=manual` bekerja seperti pada [desain 3D](immersive-design.md).
