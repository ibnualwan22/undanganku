// Words of Kampung Hajatan: the signs, the buttons, and what everybody says.
import { formatDate } from './utils.js';

export const kata = {
  undangan: 'Undangan pernikahan', siap: 'Menyiapkan kampung…', masuk: 'Masuk ke kampung', pilih: 'Pilih tokohmu', mulai: 'Mulai jalan-jalan', terima: 'Matur nuwun', kembali: 'Kembali ke kampung', lagi: 'Jalan-jalan lagi',
  pamit: 'Terima kasih sudah berkeliling. Sampai jumpa di hari bahagia kami.', tampilkan: 'Tampilkan aku di kampung ini kalau hadir, lengkap dengan nama dan ucapanku', gantung: 'Gantungkan ucapanmu', kosong: 'Belum ada ucapan yang tergantung. Jadilah yang pertama.',
  waktu: { siang: 'Siang hari', sore: 'Sore hari', malam: 'Malam hari, lampu menyala' },
  // The places of the invitation, in the order they are met: [name, what is there]
  titik: { rsvp: ['Buku tamu', 'Isi kehadiran dan doa'], acara: ['Papan acara', 'Tanggal, jam, dan tempat'], mempelai: ['Pelaminan', 'Kenalan dengan mempelai'], akad: ['Masjid', ''], galeri: ['Galeri foto', ''], cerita: ['Papan cerita', 'Kisah kami berdua'], ucapan: ['Pohon ucapan', 'Doa dari para tamu'], kado: ['Meja kado', 'Tanda kasih'], lokasi: ['Peta lokasi', 'Naik apa saja, sampai sini'] },
  judul: { mempelai: 'Kedua mempelai', acara: 'Rangkaian acara', lokasi: 'Petunjuk jalan', cerita: 'Cerita kami', galeri: 'Galeri foto', kado: 'Tanda kasih' },
  aksi: { rsvp: 'Buku tamu', acara: 'Baca papan', mempelai: 'Temui mempelai', akad: 'Mampir', galeri: 'Lihat foto', cerita: 'Baca cerita', ucapan: 'Baca ucapan', kado: 'Lihat', lokasi: 'Lihat peta', musik: 'Dengarkan' },
  musik: main => ({ siapa: 'vokal', nama: 'Grup rebana', teks: main ? 'Mau istirahat dulu musiknya?' : 'Monggo, mau dinyanyikan satu lagu?' }),
};

// Short talk before the board opens. `lalu` is the button that opens it.
export function sapaan(id, { data, guest, sudahHadir }) {
  const [w, p] = data.couple.map(c => c.name), hari = formatDate(data.events[0].start, data.timeZone);
  return {
    rsvp: { siapa: 'terima-ibu', nama: 'Penerima tamu', teks: sudahHadir ? 'Matur nuwun, namanya sudah tercatat. Mau diubah?' : `Sugeng rawuh${guest ? `, ${guest}` : ''}! ${data.sections.rsvp ? `Acaranya ${hari}. Bisa hadir?` : 'Silakan tulis ucapannya di sini.'}`, lalu: sudahHadir ? 'Ubah isian' : 'Isi buku tamu' },
    mempelai: { siapa: 'mempelai-wanita', nama: w, teks: `Terima kasih sudah mampir${guest ? `, ${guest}` : ''}. Aku ${w}, dan ini ${p}.`, lalu: 'Kenalan' },
    akad: { siapa: 'kiai', nama: 'Pak Kiai', teks: `Assalamu'alaikum. ${data.events[0].title} dilangsungkan ${hari}. Mohon doanya, nggih.`, lalu: 'Lihat acaranya' },
    bakso: { siapa: 'bakso', nama: 'Pak Bakso', teks: 'Monggo, baksonya masih panas. Kuahnya dimasak sejak subuh.' }, dawet: { siapa: 'dawet', nama: 'Mbak Dawet', teks: 'Es dawetnya pakai gula jawa asli. Seger tenan!' },
    prasmanan: { siapa: 'terima-bapak', nama: 'Panitia', teks: 'Monggo, tumpengnya baru saja dipotong. Ambil secukupnya, nambah juga boleh.' }, dapur: { siapa: 'rewang', nama: 'Bu Rewang', teks: 'Dapur lagi ramai, Le, Nduk. Tetangga pada rewang semua. Begini ini enaknya hidup di kampung.' },
    seserahan: { siapa: 'terima-ibu', nama: 'Penerima tamu', teks: `Ini seserahan dari keluarga ${p} untuk ${w}. Dilihat boleh, dibuka jangan dulu.` },
    bocah: { siapa: 'bocah', nama: 'Bocah', teks: 'Ayo main kejar-kejaran! Eh, jangan lari dekat meja, nanti dimarahi Bude.' }, gadis: { siapa: 'gadis', nama: 'Gadis kecil', teks: 'Pengantinnya cantik, ya. Aku tadi dikasih bunga melati.' },
    ayam: { siapa: '', nama: 'Ayam', teks: 'Petok, petok. (Tenang, ayam ini tidak masuk menu.)' }, kucing: { siapa: '', nama: 'Kucing oren', teks: 'Meong. Menunggu bakso jatuh sejak pagi.' }, bebek: { siapa: '', nama: 'Bebek', teks: 'Wek, wek, wek.' },
  }[id];
}
