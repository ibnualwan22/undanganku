# Malam Henna

Undangan bernuansa Arab berwarna maroon, emas tua, dan krem. Semua gambar dibuat sendiri dari prompt.

## Alur
1. **Sampul:** sudut dan mandala henna tergambar sendiri, lalu judul, nama Arab, dan tombol muncul. Judulnya "ليلة الحناء" kalau ada acara henna, selain itu "حفل الزفاف".
2. **Buka:** mandala membesar memenuhi layar, lalu beludru maroon menutupinya dan halaman pertama muncul.
3. **Ayat** di antara dua setengah mandala emas, dengan tombol lagu.
4. **Nampan kuningan:** mangkuk henna, corong, lilin, dan mawar diletakkan satu per satu. Apinya berkedip hanya saat terlihat.
5. **Mempelai** dalam bingkai lengkung, **acara** dengan lentera dan satu kartu lengkung per acara, **cerita** di sepanjang sulur yang tumbuh mengikuti guliran, **galeri**, **konfirmasi**, **hadiah**, **ucapan**, dan **penutup** dengan tangan berhenna.

## Henna yang menggambar sendiri
`tools/malam-henna/potong.py` menyimpan tiap gambar henna sebagai satu warna tinta, dan membuat goresan dari garis tengahnya (`src/malam-henna-goresan.js`). Sebelum menggambar, `src/henna.js` menandai tiap kotak kecil kanvas dengan saat pena pertama kali sampai di sana, lalu tiap frame hanya menyalin kotak yang sudah waktunya dari gambar aslinya. Tiap kotak disalin sekali, jadi ringan di HP, setajam aslinya, dan warnanya bisa diganti (maroon di krem, emas di maroon). Tidak ada pembacaan piksel.

## Gambar
Benda difoto di atas hijau, mawar di atas biru, henna di atas putih. Bingkai lengkung dipakai untuk potret, galeri, dan penutup; bentuk lubangnya dipotong dengan `clip-path` yang angkanya dicetak oleh `potong.py`.

## Aturan gerak
Yang bergerak hanya `transform`, `opacity`, dan goresan di kanvas. Jangan menambah `filter`, `mask`, atau pembacaan piksel. Tes menjaganya.
