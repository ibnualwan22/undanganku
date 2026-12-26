// Words of Pesta Istana: the signs, the buttons, and what everybody says.
import { formatDate } from './utils.js';

export const kata = {
  undangan: 'Undangan pernikahan', siap: 'Menyiapkan istana…', masuk: 'Buka gerbang istana', pilih: 'Pilih tokohmu', mulai: 'Masuk ke istana', terima: 'Terima kasih', kembali: 'Kembali ke istana', lagi: 'Keliling istana lagi',
  pamit: 'Terima kasih sudah datang ke istana kecil kami. Sampai jumpa di hari bahagia.', tampilkan: 'Tampilkan aku di istana ini kalau hadir, lengkap dengan nama dan ucapanku', gantung: 'Gantungkan harapanmu', kosong: 'Belum ada harapan yang tergantung. Jadilah yang pertama.',
  waktu: { siang: 'Siang di istana', sore: 'Senja di istana', malam: 'Malam hari, sang naga menemanimu' },
  // The places of the invitation, in the order they are met: [name, what is there]
  titik: { rsvp: ['Buku tamu', 'Isi kehadiran dan doa'], acara: ['Maklumat', 'Tanggal, jam, dan tempat'], cerita: ['Buku dongeng', 'Kisah kami berdua'], galeri: ['Dinding lukisan', ''], mempelai: ['Singgasana', 'Kenalan dengan mempelai'], akad: ['Masjid istana', ''], ucapan: ['Pohon harapan', 'Doa dari para tamu'], kado: ['Peti harta', 'Tanda kasih'], lokasi: ['Kereta kencana', 'Peta ke tempat acara'] },
  judul: { mempelai: 'Putri dan Pangeran', acara: 'Maklumat kerajaan', lokasi: 'Perjalanan ke istana', cerita: 'Pada suatu hari', galeri: 'Dinding lukisan', kado: 'Peti harta' },
  aksi: { rsvp: 'Buku tamu', acara: 'Dengar maklumat', mempelai: 'Menghadap', akad: 'Mampir', galeri: 'Lihat lukisan', cerita: 'Buka buku', ucapan: 'Baca harapan', kado: 'Buka peti', lokasi: 'Lihat peta', musik: 'Dengarkan', mancur: 'Lempar koin', roti: 'Intip', teh: 'Cicipi', kue: 'Lihat kue' },
  musik: main => ({ siapa: 'harpa', nama: 'Pemusik istana', teks: main ? 'Boleh kami beristirahat sebentar?' : 'Harpa, biola, dan gambus sudah disetel. Berkenan mendengar satu lagu?' }),
};

// Short talk before the board opens. `lalu` is the button that opens it; `efek` something to see instead, with its own button.
export function sapaan(id, { data, guest, sudahHadir }) {
  const [w, p] = data.couple.map(c => c.name), hari = formatDate(data.events[0].start, data.timeZone);
  return {
    rsvp: { siapa: 'juru-tulis', nama: 'Juru tulis istana', teks: sudahHadir ? 'Namamu sudah tertulis di buku istana. Ada yang ingin diubah?' : `Selamat datang di istana${guest ? `, ${guest}` : ''}! ${data.sections.rsvp ? `Pestanya ${hari}. Boleh kutulis namamu sebagai tamu?` : 'Silakan tinggalkan ucapan di buku ini.'}`, lalu: sudahHadir ? 'Ubah isian' : 'Isi buku tamu' },
    acara: { siapa: 'terompet', nama: 'Peniup terompet', teks: `Maklumat, maklumat! ${w} dan ${p} mengundang seluruh negeri pada ${hari}.`, lalu: 'Baca maklumat' },
    mempelai: { siapa: data.brideFigure === 'hair' ? 'putri-rambut' : 'putri-hijab', nama: `Putri ${w}`, teks: `Terima kasih sudah menempuh perjalanan ini${guest ? `, ${guest}` : ''}. Aku ${w}, dan di sampingku ${p}, pangeranku.`, lalu: 'Kenalan' },
    akad: { siapa: 'penghulu', nama: 'Penghulu istana', teks: `Assalamu'alaikum. ${data.events[0].title} dilangsungkan ${hari}. Mohon doakan keduanya.`, lalu: 'Lihat acaranya' },
    prasmanan: { siapa: 'koki', nama: 'Kepala dapur', teks: 'Silakan, silakan! Ayam panggang, roti hangat, dan buah dari kebun istana. Nambah dua kali pun boleh.' }, kue: { siapa: 'dayang', nama: 'Dayang istana', teks: 'Lima tingkat, dihias sejak subuh. Dipotong nanti bersama, jadi jangan dicolek dulu, ya.' },
    mancur: { siapa: 'gadis', nama: 'Gadis penabur bunga', teks: `Konon, koin yang dilempar ke sini membawa doa untuk ${w} dan ${p}. Mau coba?`, efek: 'koin', tombol: 'Lempar koin' },
    roti: { siapa: 'koki', nama: 'Kepala dapur', teks: 'Tungkunya tidak padam sejak kemarin. Rotinya untuk semua tamu, jadi antre yang rapi.' }, teh: { siapa: 'dayang', nama: 'Dayang istana', teks: 'Teh melati, kue cokelat, dan tart stroberi. Istirahat dulu kalau lelah berkeliling.' },
    bocah: { siapa: 'bocah', nama: 'Ksatria kecil', teks: 'Aku menjaga istana dari naga! Eh, ternyata naganya baik. Kami sekarang berteman.' }, gadis: { siapa: 'gadis', nama: 'Gadis penabur bunga', teks: 'Aku yang menabur mawar di jalan sang putri. Ini, setangkai untukmu.' },
    kucing: { siapa: 'kucing', nama: 'Kucing istana', teks: 'Meong. (Dia yakin istana ini miliknya.)' }, angsa: { siapa: 'angsa', nama: 'Angsa', teks: 'Honk. (Anggun sekali, sampai dia bersuara.)' },
    naga: { siapa: 'naga', nama: 'Naga kecil', teks: 'Grrao? (Jinak, dan suka dipuji. Kalau malam, dia terbang menerangi jalanmu.)', efek: 'api', tombol: 'Puji naganya' },
  }[id];
}
