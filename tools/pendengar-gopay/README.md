# Pendengar pembayaran GoPay

Program kecil untuk VPS. Setiap 15 detik ia membaca pembayaran yang masuk ke akun GoPay Merchant milikmu sendiri, lalu memberi tahu situs. Situs mencocokkan nominalnya dengan pesanan yang sedang menunggu.

```
pembeli → QRIS-mu → GoBiz ← GoMerch (hanya di dalam VPS) ← pendengar → situs
```

**Status: uji coba.** GoMerch memakai jalur dashboard GoBiz yang tidak resmi. Jalur itu bisa berhenti kapan saja, dan aturan GoBiz bisa saja tidak mengizinkannya. Kalau berhenti, situs memberi tahu pembeli bahwa pembayaran dicek manual, dan kamu menandainya lunas di menu Pesanan. Untuk jangka panjang, pindah ke Midtrans.

## Yang dibutuhkan

- VPS Ubuntu 22.04 atau Debian 12 ke atas, dengan akses `sudo` dan ruang kosong sekitar 500 MB.
- Akun GoPay Merchant yang bisa menerima OTP.
- Situs versi terbaru yang sudah terpasang di domainnya.

Tidak ada port yang dibuka. Pendengar hanya menghubungi keluar.

## Memasang

1. Di admin, buka **Pesanan → Pengaturan pembayaran**. Unggah gambar QRIS statis, lalu tekan **Buat kunci**.
2. Ambil foldernya di VPS:

   ```bash
   git clone --depth 1 --filter=blob:none --sparse https://github.com/ibnualwan22/undanganku.git
   ```

   ```bash
   cd undanganku && git sparse-checkout set tools/pendengar-gopay
   ```

3. Pasang:

   ```bash
   sudo bash tools/pendengar-gopay/pasang.sh
   ```

4. Sambungkan ke situs. Masukkan alamat situs dan kunci dari langkah 1:

   ```bash
   sudo aksara-gopay atur
   ```

5. Masuk ke GoBiz. Masukkan email atau nomor HP, lalu kode OTP-nya:

   ```bash
   sudo aksara-gopay masuk
   ```

6. Periksa. Perintah ini menampilkan jumlah pembayaran 25 jam terakhir tanpa mengirimnya ke situs:

   ```bash
   sudo aksara-gopay cek
   ```

7. Nyalakan:

   ```bash
   sudo aksara-gopay nyala
   ```

8. Di admin, tekan **Buat pembayaran uji** dan bayar sekitar Rp1.000. Kalau halamannya berubah sendiri, nyalakan **Terima pembayaran di web**.

Kunci, OTP, dan token hanya diketik di VPS. Jangan kirim lewat chat atau simpan di repo.

## Sehari-hari

| Perintah | Gunanya |
| --- | --- |
| `sudo aksara-gopay log` | 40 baris catatan terakhir |
| `sudo aksara-gopay cek` | Memeriksa sambungan ke GoBiz dan ke situs |
| `sudo aksara-gopay masuk` | Login ulang kalau sesi GoBiz berakhir |
| `sudo aksara-gopay atur` | Mengganti alamat situs atau kunci |
| `sudo aksara-gopay mati` | Menghentikan pendengar |

Untuk memperbarui, jalankan `git pull` di foldernya, lalu `pasang.sh` lagi. Login dan kuncinya tetap.

## Yang disimpan di VPS

- `/opt/aksara-gopay`: program, Node.js sendiri, dan GoMerch pada versi yang dikunci di `pasang.sh`.
- `/var/lib/aksara-gopay`: alamat situs, kunci, token GoBiz, dan daftar pembayaran yang sudah dikirim. Hanya bisa dibaca pengguna `aksara-gopay`.

Yang dikirim ke situs hanya nomor referensi, nominal, dan waktu. Nama pembayar tidak ikut.

## Asal

- `pendengar.mjs` diadaptasi dari `runner.example.js` di [rfxvsl-lab/gopay-listener](https://github.com/rfxvsl-lab/gopay-listener), yang dibagikan bebas pakai oleh pembuatnya. Yang diubah: situs yang mencocokkan pembayaran, harga bebas, pembayaran telat tetap dikenali, dan login yang berakhir dilaporkan ke admin.
- [GoMerch](https://github.com/edorabmadhani/gomerch) (MIT) diunduh saat pemasangan dan tidak disalin ke repo ini.
