import { GORESAN } from './amplop-renda-goresan.js';
import { arabicMonogram, isArabic, stretch } from './arabic.js';
import { bankLogo } from './banks.js';
import { gambar, goresan } from './goresan.js';
import { cropStyle, normalizePortrait, portraitStyle } from './portraits.js';
import { ukir } from './ukiran.js';
import { escapeHTML as esc, formatDate, formatTime } from './utils.js';

// Amplop Renda, after an invitation a friend made in Canva: a lace envelope that really opens, an engraved forest, a
// silver tray with a napkin and polaroids, antique oval frames, a villa drawn with a pen, and a love story on a doily.
// Everything that moves is a pen stroke or a square of engraving added to a canvas, or a layer that only changes its
// transform or opacity. Keep it that way: no filters, moving masks or pixel loops.
const src = name => `/assets/amplop-renda/${name}.webp`;
const UKIRAN = { mahkota: [720, 942], deret: [1200, 180], pohon: [800, 1108], batang: [800, 389] };
const paragraf = value => esc(value).replace(/\n/g, '<br>');
const TATWEEL = '\u0640', ZWJ = '\u200D';

/** A name whose middle stroke grows while the last letters move out to the left. The joiners keep the letters' joined shapes. */
export function namaArab(name) {
  const plain = name.trim(), long = stretch(plain, 1), at = long.indexOf(TATWEEL);
  if (at < 0) return `<span class="ar-nama ar-nama-utuh" dir="rtl" lang="ar">${esc(plain)}</span>`;
  return `<span class="ar-nama" dir="rtl" lang="ar"><span class="ar-sr">${esc(plain.replaceAll(TATWEEL, ''))}</span><span class="ar-nama-isi" aria-hidden="true"><span>${esc(long.slice(0, at))}${ZWJ}</span><span class="ar-tarik">${TATWEEL}</span><span class="ar-ujung">${ZWJ}${esc(long.slice(at + 1))}</span></span></span>`;
}
const nama = person => isArabic(person.nameArabic) ? namaArab(person.nameArabic) : `<span class="ar-nama ar-nama-latin">${esc(person.name)}</span>`;
/** Words that rise out of their own line, one after the other. Arabic letters stay joined because a word is never split. */
const naikKata = (text, from = 0) => text.split(/\s+/).map((word, i) => `<span class="ar-kata"><span style="--n:${i + from}">${esc(word)}</span></span>`).join(' ');
const arab = (text, cls = '', tag = 'p') => `<${tag} class="ar-kufi${cls ? ` ${cls}` : ''}" dir="rtl" lang="ar" data-ar>${text.split('\n').reduce(([html, n], line) => [html + `<span class="ar-baris">${naikKata(line, n)}</span>`, n + line.split(/\s+/).length], ['', 0])[0]}</${tag}>`;
const garis = (name, { cls = '', lama = 1800, warna = '#d9c3aa', tebal = 1.3 } = {}) => `<span class="ar-garis${cls ? ` ${cls}` : ''}" style="--r:${GORESAN[name][0]}/${GORESAN[name][1]}" data-garis="${name}" data-lama="${lama}" data-warna="${warna}" data-tebal="${tebal}" aria-hidden="true"><canvas width="1" height="1"></canvas></span>`;
const ukiran = (name, cls, dari, lama = 2200) => `<span class="ar-ukir ${cls}" style="--r:${UKIRAN[name].join('/')}" data-ukir="${name}" data-dari="${dari}" data-lama="${lama}"><canvas width="1" height="1"></canvas></span>`;
const gbr = (name, cls, more = ' loading="lazy"') => `<img class="${cls}" src="${src(name)}" alt=""${more} decoding="async"/>`;

const inisial = couple => { const { letters, arabic } = arabicMonogram(couple); return arabic ? `<span class="ar-inisial" dir="rtl" lang="ar"><i>${esc(letters[0])}</i><i>${esc(letters[1])}</i></span>` : `<span class="ar-inisial ar-inisial-latin"><i>${esc(letters[0])}</i><i>${esc(letters[1])}</i></span>`; };
const segel = (couple, cls = '') => `<span class="ar-segel${cls ? ` ${cls}` : ''}">${gbr('segel', '', '')}${inisial(couple)}</span>`;
// The envelope, from back to front: inside, open flap, card, pocket, closed flap, seal.
const amplop = (couple, cls, tahap) => `<div class="ar-amplop ${cls}" data-tahap="${tahap}" aria-hidden="true">${gbr('amplop-dalam', 'ar-lapis', '')}${gbr('amplop-tutup-buka', 'ar-lapis ar-tutup-buka', '')}<div class="ar-kartu-amplop"><b dir="rtl" lang="ar">عقد النكاح</b></div>${gbr('amplop-saku', 'ar-lapis', '')}${gbr('amplop-tutup', 'ar-lapis ar-tutup', '')}${segel(couple)}</div>`;

// Windows of the villa, in hundredths of the drawing: they light up once it is finished.
const JENDELA = [[642, 676, 46, 64], [740, 676, 44, 64], [642, 792, 46, 62], [742, 792, 46, 62], [884, 662, 36, 78], [996, 658, 40, 86], [1100, 662, 44, 78], [886, 802, 50, 96], [992, 792, 56, 104], [1098, 800, 48, 96], [1240, 688, 48, 64], [1340, 686, 48, 66], [1244, 802, 48, 62], [1344, 802, 48, 62]].map(([x, y, w, h]) => [(x - 144) / 16.98, (y - 157) / 10.06, w / 16.98, h / 10.06].map(v => v.toFixed(2)));

const bagianTanggal = (value, timeZone) => Object.fromEntries(new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone }).formatToParts(new Date(value)).map(p => [p.type, p.value]));
function tanggalArab(value, timeZone) {
  try { const p = Object.fromEntries(new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone }).formatToParts(new Date(value)).map(x => [x.type, x.value])); return `<span dir="rtl" lang="ar">${esc(p.day)} ${esc(stretch(p.month, 1))} ${esc(p.year)}</span>`; }
  catch { return esc(formatDate(value, timeZone)); }
}
const jam = (e, zone) => e.end ? `${formatTime(e.start, zone)} - ${formatTime(e.end, zone)}` : formatTime(e.start, zone);

function dressWish(item, i) {
  return `<article class="wish ar-ucap" data-wish-index="${i}">${gbr('segel', 'ar-ucap-segel')}<div><h3>${esc(item.name)}</h3><p dir="auto">${esc(item.message)}</p></div></article>`;
}

function markup({ data, icon, guest, demo }) {
  const s = data.sections, zone = data.timeZone, couple = data.couple, [satu, dua] = couple, t = bagianTanggal(data.date, zone), acara = data.events || [], tamu = guest && guest !== data.defaultGuest;
  const [, ayat, sumber] = (data.quote || '').match(/^([^]*\S)\s*\(([^()]*)\)\s*$/) || [0, data.quote || '', ''], ayatArab = isArabic(ayat.replace(/[^\u0621-\u064A ]/g, '').trim() || ' ');
  const polaroid = [...(s.gallery ? data.gallery.slice(0, 2).map((g, i) => ({ place: `galeri-${i}`, src: g.src, style: cropStyle(g) })) : []), ...(s.couplePhoto && data.couplePhoto ? [{ place: 'berdua', src: data.couplePhoto, style: cropStyle(data.coupleCrop) }] : [])].filter(f => f.src).slice(0, 2);
  const foto = (f, cls) => `<figure class="ar-polaroid ${cls}" data-ar><span><img data-tempat="${f.place}" src="${esc(f.src)}" alt="" style="${f.style || ''}" loading="lazy" decoding="async"/></span></figure>`;
  const oval = (p, i, more = '') => p.portrait?.src ? `<div class="ar-oval"${more}><span class="ar-oval-foto" style="${portraitStyle(normalizePortrait(p.portrait, i, true))}"><img data-tempat="potret-${i}" src="${esc(p.portrait.src)}" alt="Potret ${esc(p.name)}" loading="lazy" decoding="async"/></span>${gbr('bingkai', 'ar-oval-bingkai')}</div>` : '';
  const maps = e => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.mapQuery || `${e.venue} ${e.address}`)}`, judul = (id, text, cls = '') => `<h2 class="ar-judul${cls ? ` ${cls}` : ''}"${id ? ` id="${id}"` : ''} data-ar>${esc(text)}</h2>`;
  const arabKah = couple.every(p => isArabic(p.nameArabic)), musik = demo || data.music?.src;
  return `<main class="ar">
    <section class="ar-sampul cover" id="cover" aria-labelledby="cover-title">
      ${gbr('dinding', 'ar-dinding', ' fetchpriority="high"')}
      <div class="cover-content ar-sampul-isi">
        <div class="ar-panggung">${amplop(couple, 'ar-amplop-sampul', 'tutup')}<p class="ar-sampul-atas" dir="rtl" lang="ar">عقد النكاح</p></div>
        <h1 id="cover-title"><span class="ar-sr">${esc(satu.name)} dan ${esc(dua.name)}</span>${arabKah ? `<span class="ar-nama-baris${couple.map(p => p.nameArabic.trim()).join('').length > 15 ? ' ar-dua-baris' : ''}" dir="rtl" aria-hidden="true" data-muat>${nama(satu)}<span class="ar-dan">و</span>${nama(dua)}</span>` : ''}</h1>
        <p class="ar-nama-baca" aria-hidden="true"${arabKah ? '' : ' data-besar'}>${esc(satu.name)} &amp; ${esc(dua.name)}</p>
        <p class="ar-sampul-tanggal">${tanggalArab(data.date, zone)}</p>
        <p class="ar-tamu"${tamu ? '' : ' hidden'}>Kepada Yth. <strong id="guest-name">${esc(guest)}</strong></p>
        <button type="button" class="ar-tombol" id="open-invitation">${icon('mail')}<span>Buka Undangan</span></button>
      </div>
    </section>
    <div id="invitation-content" hidden>
      <section class="ar-bagian ar-ayat" data-bagian="pembuka" aria-label="Ayat pembuka">
        <div class="ar-hutan" aria-hidden="true">${gbr('hutan', 'ar-hutan-jauh', ' data-laju="-.12"')}<div data-laju=".1">${ukiran('pohon', 'ar-pohon', '0,1', 2600)}</div></div>
        <div class="ar-mahkota">${ukiran('mahkota', '', '.5,.12', 2400)}${segel(couple, 'ar-segel-cap')}</div>
        <p class="ar-basmalah" dir="rtl" lang="ar" data-ar><span class="ar-sr">بسم الله الرحمن الرحيم</span><span aria-hidden="true">${stretch('بسم', 1)} الله الرحمن الرحيم</span></p>
        ${s.quote !== false && ayat ? `<blockquote class="${ayatArab ? 'ar-ayat-arab' : 'ar-ayat-latin'}"${ayatArab ? ' dir="rtl" lang="ar"' : ''} data-ar>${paragraf(ayat)}${sumber ? `<cite>${esc(sumber)}</cite>` : ''}</blockquote>` : ''}
        <div class="ar-merpati" data-ar aria-hidden="true">${gbr('merpati-kiri', 'ar-m-kiri')}${gbr('merpati-kanan', 'ar-m-kanan')}</div>
        ${musik ? `<div class="ar-lagu" data-ar><button type="button" class="ar-putar" aria-label="Putar lagu"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ar-main" d="M8 5.500V18.500L19 12Z"/><path class="ar-jeda" d="M7.500 5.500H10.500V18.500H7.500ZM13.500 5.500H16.500V18.500H13.500Z"/></svg></button><span class="ar-gelombang" aria-hidden="true">${Array.from({ length: 25 }, (_, i) => `<i style="--h:${(.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6)) * .75).toFixed(2)};--d:${(-i * .13).toFixed(2)}s"></i>`).join('')}</span><p>Ketuk untuk memutar lagu kami</p></div>` : ''}
        ${ukiran('batang', 'ar-batang', '.1,1', 2200)}
      </section>

      <section class="ar-bagian ar-undang" data-bagian="undangan" aria-label="Undangan">
        ${ukiran('deret', 'ar-deret', '.5,1', 2200)}
        <div class="ar-nampan" data-ar>${gbr('nampan-perak', 'ar-nampan-gambar')}<span class="ar-kilau" aria-hidden="true"><i></i></span>
          <div class="ar-serbet"><i class="ar-serbet-kiri"></i><i class="ar-serbet-kanan"></i>${arab('نتشـــرف بدعوتكـــم\nلحضـــور حفل زفـــافنا')}</div>${polaroid.map((f, i) => foto(f, i ? 'ar-pol-2' : 'ar-pol-1')).join('')}</div>
        ${data.introduction ? `<p class="ar-pengantar" data-ar>${paragraf(data.introduction)}</p>` : ''}
      </section>

      <section class="ar-bagian ar-mempelai" id="mempelai" data-bagian="mempelai" aria-label="Kedua mempelai">
        ${couple.map((p, i) => `<article class="ar-orang${i ? ' ar-orang-kanan' : ''}${p.portrait?.src ? '' : ' ar-tanpa-foto'}" data-ar>${oval(p, i)}<div>${isArabic(p.nameArabic) ? nama(p) : ''}<h3>${esc(p.fullName)}</h3>${p.family ? `<p>${paragraf(p.family)}</p>` : ''}</div></article>`).join('')}
        <div class="ar-doa" dir="rtl" lang="ar" aria-label="بارك الله لهما وبارك عليهما وجمع بينهما في خير" role="img"><p aria-hidden="true">${'بارك الله لهما وبارك عليهما وجمع بينهما في خير '.repeat(3)}</p></div>
      </section>

      <section class="ar-bagian ar-acara" id="acara" data-bagian="acara" aria-label="Tanggal dan acara">
        ${arab('وذلك بمشيئة الله تعالى')}
        <div class="ar-tanggal" data-ar>${(acara.length === 1 ? [{ judul: acara[0].title.replace(/\s+nikah$/i, '') }, null, { waktu: jam(acara[0], zone) }] : [acara[0], null, acara[1]].map(e => e && { judul: e.title.replace(/\s+nikah$/i, ''), waktu: jam(e, zone) })).map((e, i) => i === 1 ? `<div class="ar-hari"><span>${esc(t.month)}</span><b>${esc(t.day)}</b><strong>${esc(t.year)}</strong></div>` : e ? `<div class="ar-kotak">${e.judul ? `<b>${esc(e.judul)}</b>` : ''}${e.waktu ? `<span>${esc(e.waktu)}</span>` : ''}</div>` : '<div></div>').join('')}</div>
        <div class="ar-gedung">${garis('gedung', { lama: 3600, tebal: 1 })}${JENDELA.map(([x, y, w, h], i) => `<i style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--n:${(i * 5) % 14}"></i>`).join('')}</div>
        ${s.countdown ? `<div class="countdown ar-hitung" role="timer" aria-label="Hitung mundur menuju pernikahan" data-ar>${[['days', 'hari'], ['hours', 'jam'], ['minutes', 'menit'], ['seconds', 'detik']].map(([u, l]) => `<div><span data-count="${u}">00</span><small>${l}</small></div>`).join('')}</div><p id="countdown-ended" class="countdown-ended" hidden>Hari bahagia telah tiba.</p>` : ''}
        ${acara.map((e, i) => `<article class="ar-satu-acara">${i ? garis('angsa', { cls: 'ar-angsa', lama: 1700 }) : ''}<div data-ar><h3>${esc(e.title)}</h3><p>${esc(formatDate(e.start, zone))}<br>${esc(jam(e, zone))} ${esc(data.timeZoneLabel)}</p><p><strong>${esc(e.venue)}</strong><br>${paragraf(e.address)}</p><a class="ar-tombol" href="${esc(maps(e))}" target="_blank" rel="noopener noreferrer">${icon('pin')}<span>Google Maps</span></a>${s.map && e.mapEmbed ? `<details class="ar-peta"><summary>Lihat peta di sini</summary><iframe src="${esc(e.mapEmbed)}" title="Peta ${esc(e.title)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></details>` : ''}</div></article>`).join('')}
        ${s.calendar ? `<p class="ar-kalender" data-ar><button type="button" class="ar-tombol ar-tombol-garis" id="save-calendar">${icon('calendar')}<span>Simpan ke Kalender</span></button></p>` : ''}
      </section>

      ${s.story && data.story.length ? `<section class="ar-bagian ar-cerita" data-bagian="cerita" aria-labelledby="ar-cerita-judul"><div class="ar-taplak-alas">
        <div class="ar-nampan-timah" aria-hidden="true"></div>${judul('ar-cerita-judul', 'Love Story', 'ar-miring')}
        <div class="ar-taplak"><ol>${data.story.map((b, i) => `<li data-ar>${b.photo ? `<span class="ar-foto-babak"><img data-tempat="cerita-${i}" style="${cropStyle(b)}" src="${esc(b.photo)}" alt="" loading="lazy" decoding="async"/></span>` : ''}<h3>${esc(b.title)}${b.year ? ` <small>${esc(b.year)}</small>` : ''}</h3><p>${paragraf(b.text)}</p></li>`).join('')}</ol><i class="ar-benang" aria-hidden="true"><b></b></i></div></div></section>` : ''}

      ${s.gallery && data.gallery.length ? `<section class="ar-bagian ar-galeri" id="galeri" data-bagian="galeri" aria-labelledby="ar-galeri-judul">${gbr('kering-2', 'ar-kering ar-kering-galeri')}${judul('ar-galeri-judul', 'Our Moments')}
        <div class="ar-rel" tabindex="0" role="region" aria-label="Foto kami, geser ke samping">${data.gallery.map((g, i) => `<figure class="ar-polaroid ar-polaroid-galeri" style="--a:${[-2.2, 1.6, -1, 2.3, -1.7][i % 5]}deg"><button type="button" data-gallery="${i}" aria-label="Perbesar foto ${i + 1}: ${esc(g.alt)}"><img data-tempat="galeri-${i}" style="${cropStyle(g)}" src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy" decoding="async"/></button>${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</div>${data.gallery.length > 1 ? '<p class="ar-geser">Geser untuk foto berikutnya</p>' : ''}</section>` : ''}

      ${s.rsvp ? `<section class="ar-bagian ar-hadir" id="rsvp" data-bagian="hadir" aria-labelledby="rsvp-title">${garis('surat', { cls: 'ar-surat', warna: '#5b3c28', lama: 1400 })}${judul('rsvp-title', 'Will You Come?')}<p data-ar>Kabari kami, supaya kursi dan hidanganmu siap.</p>
        <form id="rsvp-form" class="ar-kertas" data-ar><h3 class="ar-sr">Konfirmasi kehadiran</h3><div class="demo-notice"><p>Contoh saja. Isian tersimpan di browser ini dan tidak dikirim ke pasangan.</p></div>
          <div class="field"><label for="name">Nama lengkap</label><input id="name" name="name" autocomplete="name" maxlength="100" required value="${tamu ? esc(guest) : ''}"/></div>
          <div class="field"><label for="attendance">Apakah kamu bisa datang?</label><select id="attendance" name="attendance" required><option value="" disabled selected>Pilih jawaban</option><option value="yes">Ya, saya datang</option><option value="no">Maaf, belum bisa</option><option value="maybe">Belum pasti</option></select></div>
          <div class="field" id="guest-count-field" hidden><label for="guest-count">Jumlah yang datang, termasuk kamu</label><select id="guest-count" name="guests" disabled>${[1, 2, 3, 4, 5].map(n => `<option value="${n}">${n} orang</option>`).join('')}</select></div>
          <div class="field"><label for="message">Ucapan dan doa <small>(boleh dikosongkan)</small></label><textarea id="message" name="message" rows="3" maxlength="1000"></textarea></div>
          <button class="ar-tombol" type="submit"><span>Kirim Konfirmasi</span></button><p class="form-feedback" id="form-feedback" role="status" aria-live="polite" tabindex="-1"></p></form></section>` : ''}

      ${s.gifts && data.accounts.length ? `<section class="ar-bagian ar-hadiah" id="hadiah" data-bagian="hadiah" aria-labelledby="gift-title">${gbr('kain', 'ar-kain')}${judul('gift-title', 'Wedding Gift', 'ar-miring')}${garis('kado', { cls: 'ar-kado', warna: '#4a2f20', lama: 1600 })}${data.giftIntro ? `<p class="ar-hadiah-kata" data-ar>${paragraf(data.giftIntro)}</p>` : ''}
        <div class="ar-rekening">${data.accounts.map(a => `<article class="ar-kertas" data-ar>${bankLogo(a.bank)}<h3${bankLogo(a.bank) ? ' class="ar-sr"' : ''}>${esc(a.bank)}</h3><p class="ar-nomor">${esc(a.number)}</p><p>a.n. ${esc(a.holder)}</p>${a.qr ? `<img class="ar-qr" src="${esc(a.qr)}" alt="QR rekening ${esc(a.holder)}" loading="lazy" width="165" height="165"/>` : ''}<button type="button" class="ar-tombol" data-copy-account="${esc(a.number)}">${icon('copy')}<span>Salin nomor</span></button></article>`).join('')}</div></section>` : ''}

      ${s.wishes ? `<section class="ar-bagian ar-ucapan" data-bagian="ucapan" aria-labelledby="ar-ucapan-judul">${gbr('kering-1', 'ar-kering ar-kering-ucap')}${gbr('kering-3', 'ar-kering ar-kering-ucap2')}${judul('ar-ucapan-judul', 'Wishes & Prayers')}
        <div class="wishes-section ar-daftar"><div id="wishes-list" tabindex="0" role="region" aria-label="Daftar ucapan"></div><p class="subtle-note ar-kecil">Ucapan contoh hanya terlihat di browser ini.</p><button type="button" class="ar-tautan clear-demo" id="clear-demo" hidden>Hapus isian contoh di browser ini</button></div></section>` : ''}

      ${s.closing !== false ? `<section class="ar-bagian ar-penutup" data-bagian="penutup" aria-label="Penutup">
        ${couple.some(p => p.portrait?.src) ? `<div class="ar-berdua" data-ar>${couple.map((p, i) => oval(p, i)).join('')}</div>` : ''}<div class="ar-nama-penutup" data-ar>${couple.map(nama).join('')}</div>${data.closingText ? `<p class="ar-penutup-kata" data-ar>${paragraf(data.closingText)}</p>` : ''}
        <div class="ar-panggung ar-panggung-penutup">${amplop(couple, 'ar-amplop-penutup', 'naik')}<p class="ar-sampul-atas" dir="rtl" lang="ar">جزاكم الله خيرا</p></div><a class="ar-tautan" href="#cover">Lihat dari awal</a></section>` : ''}
    </div></main>`;
}

function start({ reduced, quiet = false }) {
  const page = document.querySelector('.ar'), cover = page.querySelector('#cover'), content = document.querySelector('#invitation-content'), links = [...document.querySelectorAll('.mobile-nav a')], envelope = cover.querySelector('.ar-amplop');
  const still = () => reduced.matches || quiet, rest = ms => new Promise(done => setTimeout(done, still() ? 0 : ms)); let opened = false, round = 0;
  document.body.dataset.gulir = ''; document.documentElement.classList.add('gulir');

  // ---- pen drawings and engravings
  const drawn = new Map();
  const draw = async el => {
    if (drawn.has(el)) return; drawn.set(el, null); el.dataset.ada = '';
    if (el.dataset.garis) { const art = goresan(GORESAN, el.firstElementChild, el.dataset.garis, { warna: el.dataset.warna, tebal: +el.dataset.tebal }); drawn.set(el, art.redraw); if (still()) art.whole(); else await gambar(art, +el.dataset.lama); }
    else drawn.set(el, (await ukir(el.firstElementChild, src(el.dataset.ukir), { dari: el.dataset.dari.split(',').map(Number), lama: +el.dataset.lama, langsung: still() }).catch(() => ({}))).ulang);
    el.dataset.jadi = '';
  };
  let wide = innerWidth, again = 0;
  const fit = () => page.querySelectorAll('[data-muat],.ar-orang .ar-nama,.ar-nama-penutup .ar-nama').forEach(el => { el.style.setProperty('--muat', 1); const room = (el.closest('.ar-nama-penutup') ? el.closest('.ar-nama-penutup').clientWidth / 2 : el.parentElement.clientWidth) * (el.dataset.muat === undefined ? .97 : .92); if (el.offsetWidth) el.style.setProperty('--muat', Math.min(1, room / el.offsetWidth).toFixed(3)); });
  addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; clearTimeout(again); again = setTimeout(() => { fit(); drawn.forEach(redo => redo?.()); }, 180); }); void document.fonts.ready.then(fit);

  // ---- parts that come into view
  const seen = new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); if (e.target.dataset.garis || e.target.dataset.ukir) void draw(e.target); else e.target.dataset.ada = ''; }), { rootMargin: '0px 0px -9% 0px', threshold: .12 });
  const alive = new IntersectionObserver(list => list.forEach(e => e.target.toggleAttribute('data-hidup', e.isIntersecting)));

  // ---- layers that move at their own pace while the page scrolls, and the thread of the story
  const layers = [...content.querySelectorAll('[data-laju]')].map(el => ({ el, pace: +el.dataset.laju, home: el.closest('.ar-bagian') })), ovals = [...content.querySelectorAll('.ar-oval')], thread = content.querySelector('.ar-benang'), chapters = [...content.querySelectorAll('.ar-taplak li')], sections = [...content.querySelectorAll('.ar-bagian')]; let frame = 0, current = null;
  const follow = () => {
    frame = 0; const tall = innerHeight, near = box => box.bottom > -80 && box.top < tall + 80; let here = sections[0];
    for (const el of sections) if (el.getBoundingClientRect().top < tall * .45) here = el;
    if (!still()) {
      for (const { el, pace, home } of layers) { const box = home.getBoundingClientRect(); if (near(box)) el.style.transform = `translate3d(0,${(-box.top * pace).toFixed(1)}px,0)`; }
      for (const el of ovals) { const box = el.getBoundingClientRect(); if (near(box)) el.style.setProperty('--miring', ((box.top + box.height / 2 - tall / 2) / tall * 16).toFixed(1)); }
    }
    if (thread) { const box = thread.getBoundingClientRect(); if (near(box)) { const part = still() ? 1 : Math.max(0, Math.min(1, (tall * .68 - box.top) / box.height)); thread.firstElementChild.style.transform = `scaleY(${part.toFixed(3)})`; chapters.forEach(li => li.toggleAttribute('data-nyala', li.offsetTop - thread.offsetTop <= part * box.height + 6)); } }
    const key = here?.dataset.bagian || ''; if (key === current) return; current = document.body.dataset.bagian = key;
    const to = { acara: 'acara', mempelai: 'mempelai', undangan: 'mempelai', cerita: 'mempelai', galeri: 'galeri', hadir: 'rsvp', hadiah: 'rsvp', ucapan: 'rsvp' }[key]; links.forEach(a => { const on = Boolean(to) && a.hash === `#${to}`; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(follow); }, { passive: true });

  // ---- the song: this player works the page's own music button
  const button = document.querySelector('#music-button'), player = page.querySelector('.ar-lagu');
  if (player && button) { const play = player.querySelector('button'), sync = () => { const on = button.getAttribute('aria-pressed') === 'true'; player.toggleAttribute('data-main', on); play.setAttribute('aria-label', on ? 'Jeda lagu' : 'Putar lagu'); }; play.addEventListener('click', () => button.click()); new MutationObserver(sync).observe(button, { attributeFilter: ['aria-pressed'] }); sync(); } else player?.remove();

  const begin = () => {
    const all = [...content.querySelectorAll('[data-ar],[data-garis],[data-ukir]')]; if (still()) all.forEach(el => { if (el.dataset.garis || el.dataset.ukir) void draw(el); else el.dataset.ada = ''; }); else all.forEach(el => seen.observe(el));
    sections.forEach(el => alive.observe(el)); follow();
    const end = content.querySelector('.ar-amplop-penutup'); if (!end) return;
    const shut = async () => { end.dataset.tahap = 'buka'; await rest(1100); end.dataset.tahap = 'tutup'; };
    if (still()) end.dataset.tahap = 'tutup'; else new IntersectionObserver(([e], self) => { if (e.isIntersecting) { self.disconnect(); setTimeout(shut, 500); } }, { threshold: .55 }).observe(end);
  };
  setTimeout(() => { cover.dataset.siap = ''; }, still() ? 0 : 250);

  return {
    async open(target) {
      if (target === '#cover') {
        round++; cover.inert = false; for (const key of ['tutup', 'buka', 'hilang']) delete cover.dataset[key]; envelope.dataset.tahap = 'tutup'; content.hidden = true; scrollTo(0, 0); document.body.classList.remove('invitation-open'); document.querySelector('.mobile-nav').hidden = true; cover.querySelector('#open-invitation').focus({ preventScroll: true }); return;
      }
      const fromCover = !cover.hasAttribute('data-tutup') && !cover.hasAttribute('data-buka'), el = target && target !== '#invitation-content' ? document.querySelector(target) : null, turn = ++round, first = !opened; opened = true;
      if (fromCover) {
        cover.inert = true; cover.dataset.buka = ''; scrollTo(0, 0);
        if (!still()) { envelope.dataset.tahap = 'lepas'; await rest(520); if (turn !== round) return; envelope.dataset.tahap = 'buka'; await rest(980); if (turn !== round) return; envelope.dataset.tahap = 'naik'; await rest(980); if (turn !== round) return; envelope.dataset.tahap = 'masuk'; await rest(620); if (turn !== round) return; }
      }
      content.hidden = false; document.body.classList.add('invitation-open'); document.querySelector('.mobile-nav').hidden = false; fit(); if (first) begin(); else follow();
      if (fromCover) { cover.dataset.tutup = ''; setTimeout(() => { if (turn === round) cover.dataset.hilang = ''; }, still() ? 0 : 750); }
      if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: still() || fromCover ? 'instant' : 'smooth' })); else if (!fromCover) scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' });
    },
    wishes() {},
  };
}

export const desain = { markup, start, dressWish };
