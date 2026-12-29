# Kampung Hajatan

Undangan ini adalah sebuah kampung Jawa yang sedang punya hajat. Tamu berjalan di peta pixel, dan isi undangan ada di tempat yang sesuai fungsinya. Gayanya mengikuti gim petualangan lama: tokoh chibi, kotak percakapan, dan papan kayu.

## Isi undangan di peta

| Tempat | Yang menyambut | Isi undangan |
| --- | --- | --- |
| Buku tamu | Penerima tamu | Konfirmasi kehadiran, jumlah orang, ucapan |
| Papan acara | | Hitung mundur, semua acara, simpan ke kalender |
| Pelaminan | Kedua mempelai | Potret, nama lengkap, keluarga, kata pengantar |
| Masjid | Pak Kiai | Acara pertama (akad) dan ayat |
| Stan galeri | | Foto undangan; enam foto pertama tampil di bingkai stannya |
| Papan cerita | | Cerita cinta |
| Pohon ucapan | | Semua ucapan yang disetujui |
| Meja kado | | Rekening dan QR |
| Becak di parkiran | | Peta Google |

Sisanya untuk suasana: panggung rebana (musik), bakso, es dawet, prasmanan, dapur rewang, seserahan, anak-anak, ayam, kucing, dan bebek. Bagian yang dimatikan di **Bagian yang tampil** tidak punya penanda di peta.

## Perjalanan tamu

1. **Sampul:** nama pasangan di atas gapura, nama tamu dari tautan pribadi, lalu **Masuk ke kampung**.
2. **Pilih tokoh:** enam tokoh, masing-masing enam warna. Tamu yang kembali langsung masuk dengan tokoh yang sama.
3. **Berjalan:** ketuk tempat tujuan, geser layar sebagai tongkat, atau tombol panah/WASD di komputer. Tombol di bawah selalu menunjukkan tempat berikutnya, jadi tamu yang tidak biasa bermain cukup menekan satu tombol.
4. **Selesai:** setelah semua tempat didatangi, kembang api menyala dan pesan penutup terbuka.

**Baca tanpa bermain** di sampul dan tombol daftar di kanan atas membuka semua isi sebagai teks biasa.

## Tamu yang hadir

- Tamu muncul di peta kalau ketiganya terpenuhi: menjawab **Hadir**, mencentang "Tampilkan aku di kampung ini", dan disetujui di **RSVP & ucapan** pada admin. Yang dibagikan hanya nama, tokoh, jumlah orang, dan ucapannya.
- Paling banyak 36 tamu tampil bersamaan; server mengirim 60 terbaru. Nama yang sama hanya tampil sekali, memakai jawaban terakhir.
- Mereka duduk, berdiri, atau berjalan sendiri. Setiap beberapa detik satu atau dua ucapan muncul sebagai balon. Ketuk tamunya untuk membaca ucapannya.
- Tamu lain muncul saat halaman dibuka, bukan langsung pada detik yang sama.
- Kalau datang lebih dari satu orang, rombongannya berjalan di belakang tokoh tamu.
- Di demo dan pratinjau draft, tamunya contoh (`src/kampung-contoh.js`).

## Tampilan

- Kamera mengikuti dengan halus tanpa guncangan. Satu pixel gambar selalu berupa kotak utuh di layar.
- Siang, sore, dan malam mengikuti jam di HP tamu, dan bisa diganti dengan tombol di kanan atas. Pada malam hari lampu taman, tenda, dan pelaminan menyala.
- Benda tinggi yang menutupi tokoh tamu berlubang di sekitar tokohnya, tidak menghilang.
- Pengaturan "kurangi gerakan" mematikan ayunan, kelopak, kembang api, dan jalan-jalan para tamu.

## Cara kerja

Mesinnya dipakai bersama dengan [Pesta Istana](istana-design.md):

- `src/peta-awal.js` menyambungkan data undangan dan server, lalu memuat dunia sesuai desainnya; `src/peta-halaman.js` mengurus sampul, tombol, percakapan, papan, dan formulir; `src/peta-isi.js` membentuk isi setiap papan.
- `src/peta-gim.js` menggambar peta dan menggerakkan tokoh. Tidak memakai pustaka luar. `src/peta-alat.js` mencari jalan dan melukis tanah, `src/peta-tokoh.js` mengganti warna baju, `src/peta-suara.js` membunyikan musik.
- `src/peta.css` adalah gaya bersama.

Yang khusus Kampung:

- `src/kampung.js` mengumpulkan warna, musik, lampu, hiasan, dan tulisan di papan.
- `src/kampung-peta.js` mengatur letak semua benda, tempat duduk, dan jalan. **Ubah berkas ini untuk menata ulang.** Tes memeriksa bahwa semua tempat masih bisa dicapai.
- `src/kampung-isi.js` berisi kalimat para tokoh dan kata-kata di tombol.
- `src/kampung-atlas.js` dihasilkan oleh `tools/kampung/potong.py`; jangan diubah dengan tangan.
- Jawaban RSVP menyimpan `figure` (tokoh dan warna). Kolomnya ditambahkan di PostgreSQL saat aplikasi pertama kali terhubung, tanpa menaikkan nomor migrasi, supaya versi aplikasi yang lebih lama tetap bisa memakai database yang sama.
- `GET /api/invitations/:slug/guests` mengembalikan tamu yang boleh tampil.
