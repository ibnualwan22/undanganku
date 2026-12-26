// What a guest reads at every place: the invitation's own words, in ordinary HTML.
import { findBank } from './banks.js';
import { portraitStyle } from './portraits.js';
import { escapeHTML as esc, formatDate, formatTime } from './utils.js';

export const alamat = src => src?.startsWith('/assets/') ? new URL(`..${src}`, import.meta.url).href : src;
const alinea = t => esc(t || '').replace(/\n+/g, '<br>');
const petaUrl = a => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.mapQuery || `${a.venue}, ${a.address}`)}`;

/** The places this invitation has something to tell at, in the order they are met on a walk. */
export function daftarTitik(data) {
  const s = data.sections;
  return [(s.rsvp || s.wishes) && ['rsvp', s.rsvp ? 'Buku tamu' : 'Tulis ucapan', 'Isi kehadiran dan doa'], ['acara', 'Papan acara', 'Tanggal, jam, dan tempat'], ['mempelai', 'Pelaminan', 'Kenalan dengan mempelai'], ['akad', 'Masjid', data.events[0].title], s.gallery && data.gallery.length && ['galeri', 'Galeri foto', `${data.gallery.length} foto`], s.story && data.story.length && ['cerita', 'Papan cerita', 'Kisah kami berdua'], s.wishes && ['ucapan', 'Pohon ucapan', 'Doa dari para tamu'], s.gifts && data.accounts.length && ['kado', 'Meja kado', 'Tanda kasih'], ['lokasi', 'Peta lokasi', 'Naik apa saja, sampai sini']].filter(Boolean).map(([id, nama, ket]) => ({ id, nama, ket }));
}

const acara = (a, zona, label) => `<article class="kp-acara"><h3>${esc(a.title)}</h3><p class="kp-tanggal">${esc(formatDate(a.start, zona))}</p><p>${esc(formatTime(a.start, zona))} sampai ${esc(formatTime(a.end, zona))} ${esc(label)}</p><p><strong>${esc(a.venue)}</strong><br>${esc(a.address)}</p><a class="kp-tombol" href="${esc(petaUrl(a))}" target="_blank" rel="noopener noreferrer">Buka peta</a></article>`;
const orang = (p, i, gambar) => `<article class="kp-orang">${p.portrait?.src ? `<div class="kp-potret" style="${portraitStyle(p.portrait)}"><img src="${esc(alamat(p.portrait.src))}" alt="Foto ${esc(p.name)}" width="600" height="750"/></div>` : `<canvas class="kp-wajah" data-wajah="${gambar}" width="88" height="88" aria-hidden="true"></canvas>`}<div><h3>${esc(p.fullName)}</h3><p>${alinea(p.family)}</p></div></article>`;

export const PANEL = {
  mempelai: d => ['Kedua mempelai', `<div class="kp-dua">${orang(d.couple[0], 0, 'mempelai-wanita')}${orang(d.couple[1], 1, 'mempelai-pria')}</div>${d.introduction ? `<p class="kp-tengah">${alinea(d.introduction)}</p>` : ''}`],
  akad: d => [d.events[0].title, `${acara(d.events[0], d.timeZone, d.timeZoneLabel)}${d.quote ? `<blockquote class="kp-ayat">${alinea(d.quote)}</blockquote>` : ''}`],
  acara: d => ['Rangkaian acara', `${d.sections.countdown ? `<div class="kp-hitung" role="timer" aria-label="Hitung mundur">${[['days', 'hari'], ['hours', 'jam'], ['minutes', 'menit'], ['seconds', 'detik']].map(([k, n]) => `<div><b data-hitung="${k}">0</b><span>${n}</span></div>`).join('')}</div><p class="kp-tengah" data-tiba hidden>Hari bahagia telah tiba. Terima kasih atas doamu.</p>` : ''}${d.events.map(a => acara(a, d.timeZone, d.timeZoneLabel)).join('')}${d.sections.calendar ? '<button type="button" class="kp-tombol kp-tombol-utama" data-kalender>Simpan ke kalender</button>' : ''}`],
  lokasi: d => ['Petunjuk jalan', `${d.events.map((a, i) => d.events.findIndex(b => b.venue === a.venue && b.address === a.address) !== i ? '' : `<article class="kp-acara"><h3>${esc(a.venue)}</h3><p>${esc(a.address)}</p><p class="kp-kecil">${esc(d.events.filter(b => b.venue === a.venue && b.address === a.address).map(b => b.title).join(' dan '))}</p>${d.sections.map && a.mapEmbed ? `<iframe class="kp-petaluar" src="${esc(a.mapEmbed)}" title="Peta ${esc(a.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>` : ''}<a class="kp-tombol kp-tombol-utama" href="${esc(petaUrl(a))}" target="_blank" rel="noopener noreferrer">Buka di Google Maps</a></article>`).join('')}`],
  cerita: d => ['Cerita kami', `<ol class="kp-cerita">${d.story.map(c => `<li><span>${esc(c.year)}</span><h3>${esc(c.title)}</h3><p>${alinea(c.text)}</p></li>`).join('')}</ol>`],
  galeri: d => ['Galeri foto', `<div class="kp-foto">${d.gallery.map((f, i) => `<button type="button" data-foto="${i}" aria-label="Perbesar foto ${i + 1}${f.alt ? `: ${esc(f.alt)}` : ''}"><img src="${esc(alamat(f.src))}" alt="${esc(f.alt)}" loading="lazy" width="600" height="720"/></button>`).join('')}</div>`],
  kado: d => ['Tanda kasih', `${d.giftIntro ? `<p>${alinea(d.giftIntro)}</p>` : ''}${d.accounts.map(a => { const bank = findBank(a.bank); return `<article class="kp-rekening">${bank ? `<img class="kp-bank" src="${esc(alamat(bank.logo))}" alt="" width="144" height="52"/>` : ''}<h3>${esc(a.bank)}</h3><p class="kp-nomor">${esc(a.number)}</p><p>a.n. ${esc(a.holder)}</p>${a.qr ? `<img class="kp-qr" src="${esc(alamat(a.qr))}" alt="QR rekening ${esc(a.holder)}" loading="lazy" width="220" height="220"/>` : ''}<button type="button" class="kp-tombol" data-salin="${esc(a.number)}">Salin nomor</button></article>`; }).join('')}`],
};

export function formulir(d, { nama, hanyaUcapan, mode, isian }) {
  const s = d.sections, v = isian || {}, pilih = (nilai, teks) => `<label class="kp-pilih"><input type="radio" name="attendance" value="${nilai}" required ${v.attendance === nilai ? 'checked' : ''}/><span>${teks}</span></label>`;
  return `<form class="kp-form" novalidate>${mode === 'demo' ? '<p class="kp-catatan">Ini contoh. Isianmu hanya tersimpan di perangkat ini.</p>' : mode === 'preview' ? '<p class="kp-catatan">Pratinjau draft. Formulir tidak dikirim.</p>' : ''}
    <label class="kp-isian"><span>Nama</span><input name="name" autocomplete="name" maxlength="100" required value="${esc(v.name ?? nama)}"/></label>
    ${s.rsvp && !hanyaUcapan ? `<fieldset class="kp-isian"><legend>Bisa hadir?</legend><div class="kp-tiga">${pilih('yes', 'Hadir')}${pilih('maybe', 'Belum pasti')}${pilih('no', 'Berhalangan')}</div></fieldset>
    <div class="kp-isian" data-jumlah ${v.attendance === 'yes' ? '' : 'hidden'}><span id="kp-jumlah">Datang berapa orang?</span><div class="kp-hitungan" role="group" aria-labelledby="kp-jumlah"><button type="button" data-ubah="-1" aria-label="Kurangi">−</button><output>${v.guests || 1}</output><button type="button" data-ubah="1" aria-label="Tambah">+</button></div></div>` : ''}
    ${s.wishes ? `<label class="kp-isian"><span>Ucapan dan doa${s.rsvp ? ' (boleh dikosongkan)' : ''}</span><textarea name="message" rows="3" maxlength="1000" ${s.rsvp ? '' : 'required'}>${esc(v.message || '')}</textarea></label>` : ''}
    <div class="kp-tampil"><canvas data-aku width="56" height="88" aria-hidden="true"></canvas><div><label><input type="checkbox" name="tampil" ${v.tampil === false ? '' : 'checked'}/><span>Tampilkan aku di kampung ini kalau hadir, lengkap dengan nama dan ucapanku</span></label><button type="button" class="kp-tautan" data-ganti>Ganti tokoh</button></div></div>
    <div class="kp-jebakan" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"/></label></div>
    <p class="kp-galat" role="alert" hidden></p><button type="submit" class="kp-tombol kp-tombol-utama">${mode === 'demo' ? 'Simpan (contoh)' : 'Kirim'}</button></form>`;
}

export const ucapan = (daftar, bolehTulis) => `${bolehTulis ? '<button type="button" class="kp-tombol kp-tombol-utama" data-buka="rsvp">Gantungkan ucapanmu</button>' : ''}${daftar.length ? `<ul class="kp-ucapan">${daftar.map(u => `<li><h3>${esc(u.nama)}</h3><p>${alinea(u.ucapan)}</p></li>`).join('')}</ul>` : '<p class="kp-tengah">Belum ada ucapan yang tergantung. Jadilah yang pertama.</p>'}`;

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
