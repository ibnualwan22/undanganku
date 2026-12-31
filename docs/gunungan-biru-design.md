# Gunungan Biru

Desain gulir (`gulir`) seperti porselen biru dan putih dengan emas. Pembukanya sebuah film pendek, halaman sesudahnya tenang. Yang bergerak di halaman itu hanya angin di anggrek dan air di danau.

## Warna dan huruf

- Biru kobalt `#16325f`, porselen `#f1f5f9`, emas `#c99c58`. Birunya satu keluarga warna, jadi komponen yang sama bisa dibuatkan versi warna lain.
- Judul dan nama: IM Fell Great Primer miring. Isi: Rosario.

## Pembuka

`src/gunungan-biru-film.js` menggambar semuanya dari satu jam: `lihat(t)` selalu memberi gambar yang sama untuk `t` yang sama.

1. Foto sampul mengecil dan ternyata berada di dalam gunungan porselen.
2. Dua daun pintu bergambar merak menutup. Pohon emas menjadi kanopi, anggrek tumbuh dari akarnya, kupu-kupu dan daun emas melintas.
3. Pintunya terbuka ke air terjun, lalu kamera berjalan masuk.
4. Danau itu menjadi halaman pertama. Airnya terus mengalir selama halaman itu terlihat.

Lamanya sekitar 11 detik, dan tamu bisa menekan **Lewati**. Tanpa foto sampul, gunungan yang tertutup menjadi sampulnya dan filmnya mulai dari sana. Dengan `prefers-reduced-motion`, semuanya langsung berupa gambar diam.

`desain.buka` mengembalikan promise dan `tundaIsi: 'film'`, jadi `src/gulir.js` menunggu filmnya selesai, bukan menunggu hitungan waktu.

## Angin

`src/angin.js` dipakai untuk semua tanaman. Setiap gambar punya peta kecil di `angin/`: pangkal diam, batang melentur, bunga di ujung bergerak paling akhir. Hembusan datang dari kiri setiap 6,8 detik dan mencapai tanaman di kanan sedikit lebih lambat. Gambar yang dicerminkan tetap condong ke arah yang sama.

Kanvas hanya hidup selama tanamannya terlihat. Tanpa WebGL 2, tanamannya tampil sebagai gambar diam.

## Halaman

- **Ayat** di atas kertas porselen, ditutup rangkaian anggrek.
- **Mempelai** di kartu dengan sepasang merak di tepinya. Fotonya kapsul, dipeluk sabit anggrek.
- **Cerita** menyusuri satu pohon emas, satu cabang untuk setiap babak.
- **Galeri** satu foto besar dengan anggrek di dua sudut.
- **Hitung mundur** di bawah foto berdua yang melebur ke biru.
- **Acara**: cincin untuk akad, gong untuk resepsi, gunungan untuk acara ketiga.
- **Ucapan**: setiap doa memekarkan satu anggrek.
- **Penutup**: danau yang sama saat senja, foto berdua di dalam bulannya.

## Foto

| Tempat | Rasio |
| --- | --- |
| Sampul | 9:16, sisakan ruang kosong di atas kepala |
| Berdua | 1:1, tampil di hitung mundur dan penutup |
| Potret, galeri | 2:3 |
| Cerita | 4:3 |
