import { arabicMonogram, isArabic } from './arabic.js';
import { bankLogo } from './banks.js';
import { lukis } from './henna.js';
import { GORESAN } from './malam-henna-goresan.js';
import { namaArab } from './nama-arab.js';
import { cropStyle, normalizePortrait, portraitStyle } from './portraits.js';
import { escapeHTML as esc, formatDate, formatTime } from './utils.js';

// Malam Henna: henna that draws itself on cream paper, blooms into a maroon page, and then a brass tray, arched
// frames, lanterns and a vine that grows with the story. Everything that moves is a stroke added to a canvas or a layer
// that only changes its transform or opacity. Keep it that way: no filters, moving masks or pixel loops.
const src = name => `/assets/malam-henna/${name}.webp`;
const HENNA = '#7a1f22', EMAS = '#d2ab68';
const paragraf = value => esc(value).replace(/\n/g, '<br>');
const lukisan = (name, cls, { warna = HENNA, lama = 2600 } = {}) => `<span class="mh-lukis ${cls}" style="--r:${GORESAN[name][0]}/${GORESAN[name][1]}" data-lukis="${name}" data-warna="${warna}" data-lama="${lama}" aria-hidden="true"><canvas width="1" height="1"></canvas></span>`;
const gbr = (name, cls, more = ' loading="lazy"') => `<img class="${cls}" src="${src(name)}" alt=""${more} decoding="async"/>`;
const nama = person => isArabic(person.nameArabic) ? namaArab(person.nameArabic) : `<span class="ar-nama ar-nama-latin">${esc(person.name)}</span>`;
const inisial = couple => { const { letters, arabic } = arabicMonogram(couple); return `<span class="mh-inisial${arabic ? '' : ' mh-inisial-latin'}"${arabic ? ' dir="rtl" lang="ar"' : ''} aria-hidden="true"><i>${esc(letters[0])}</i><i>${esc(letters[1])}</i></span>`; };
const jam = (e, zone) => e.end ? `${formatTime(e.start, zone)} - ${formatTime(e.end, zone)}` : formatTime(e.start, zone);
const adaHenna = events => events.some(e => /henna|hinna|pacar|bainai/i.test(e.title));
const arab = (text, cls = '', tag = 'p') => `<${tag} class="mh-arab${cls ? ` ${cls}` : ''}" dir="rtl" lang="ar" data-mh>${text}</${tag}>`;
const judul = (id, text) => `<h2 class="mh-judul" id="${id}" data-mh>${esc(text)}</h2>`;

function dressWish(item, i) {
  return `<article class="wish mh-ucap" data-wish-index="${i}">${gbr(`kelopak-${i % 4 + 1}`, 'mh-ucap-kelopak')}<div><h3>${esc(item.name)}</h3><p dir="auto">${esc(item.message)}</p></div></article>`;
}

// What stands on the tray, in the order it is put down: name, class.
const NAMPAN = [['mangkuk', 'mh-mangkuk'], ['corong', 'mh-corong'], ['lilin', 'mh-lilin mh-lilin-1'], ['lilin', 'mh-lilin mh-lilin-2'], ['lilin', 'mh-lilin mh-lilin-3'], ['mawar-1', 'mh-mawar mh-mawar-1'], ['mawar-3', 'mh-mawar mh-mawar-2'], ['kelopak-1', 'mh-kelopak mh-kelopak-1'], ['kelopak-2', 'mh-kelopak mh-kelopak-2'], ['kelopak-3', 'mh-kelopak mh-kelopak-3'], ['kelopak-4', 'mh-kelopak mh-kelopak-4']];

function markup({ data, icon, guest, demo }) {
  const s = data.sections, zone = data.timeZone, couple = data.couple, [satu, dua] = couple, acara = data.events || [], tamu = guest && guest !== data.defaultGuest;
  const [, ayat, sumber] = (data.quote || '').match(/^([^]*\S)\s*\(([^()]*)\)\s*$/) || [0, data.quote || '', ''], ayatArab = isArabic(ayat.replace(/[^\u0621-\u064A ]/g, '').trim() || ' ');
  const arabKah = couple.every(p => isArabic(p.nameArabic)), musik = demo || data.music?.src;
  const maps = e => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.mapQuery || `${e.venue} ${e.address}`)}`;
  const lengkung = (isi, cls = '') => `<div class="mh-lengkung${cls ? ` ${cls}` : ''}">${isi}${gbr('lengkung', 'mh-bingkai')}</div>`;
  const potret = (p, i) => p.portrait?.src ? lengkung(`<span class="mh-isi" style="${portraitStyle(normalizePortrait(p.portrait, i, true))}"><img class="mh-potret" data-tempat="potret-${i}" src="${esc(p.portrait.src)}" alt="Potret ${esc(p.name)}" loading="lazy" decoding="async"/></span>`) : '';
  return `<main class="mh">
    <section class="mh-sampul cover" id="cover" aria-labelledby="cover-title">
      ${lukisan('sudut', 'mh-sudut mh-sudut-a', { lama: 2400 })}${lukisan('sudut', 'mh-sudut mh-sudut-b', { lama: 2400 })}
      <div class="cover-content mh-sampul-isi">
        <div class="mh-bunga">${lukisan('mandala', 'mh-bunga-gambar', { lama: 3600 })}${inisial(couple)}</div>
        <p class="mh-judul-sampul" dir="rtl" lang="ar">${adaHenna(acara) ? 'ليلة الحناء' : 'حفل الزفاف'}</p>
        <h1 id="cover-title"><span class="ar-sr">${esc(satu.name)} dan ${esc(dua.name)}</span>${arabKah ? `<span class="mh-nama-baris${couple.map(p => p.nameArabic.trim()).join('').length > 15 ? ' mh-dua-baris' : ''}" dir="rtl" aria-hidden="true" data-muat>${nama(satu)}<span class="mh-dan">و</span>${nama(dua)}</span>` : ''}</h1>
        <p class="mh-nama-baca" aria-hidden="true"${arabKah ? '' : ' data-besar'}>${esc(satu.name)} &amp; ${esc(dua.name)}</p>
        <p class="mh-sampul-tanggal">${esc(formatDate(data.date, zone))}</p>
        <p class="mh-tamu"${tamu ? '' : ' hidden'}>Kepada Yth. <strong id="guest-name">${esc(guest)}</strong></p>
        <button type="button" class="mh-tombol" id="open-invitation">${icon('mail')}<span>Buka Undangan</span></button>
      </div>
      <i class="mh-tirai" aria-hidden="true"></i>
    </section>
    <div id="invitation-content" hidden>
      <section class="mh-bagian mh-beludru mh-ayat" data-bagian="pembuka" aria-label="Ayat pembuka">
        ${lukisan('mandala', 'mh-separuh mh-atas', { warna: EMAS, lama: 3000 })}
        <p class="mh-basmalah" dir="rtl" lang="ar" data-mh>بسم الله الرحمن الرحيم</p>
        ${s.quote !== false && ayat ? `<blockquote class="${ayatArab ? 'mh-ayat-arab' : 'mh-ayat-latin'}"${ayatArab ? ' dir="rtl" lang="ar"' : ''} data-mh>${paragraf(ayat)}${sumber ? `<cite>${esc(sumber)}</cite>` : ''}</blockquote>` : ''}
        ${musik ? `<div class="mh-lagu" data-mh><button type="button" class="mh-putar" aria-label="Putar lagu"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="mh-main" d="M8 5.500V18.500L19 12Z"/><path class="mh-jeda" d="M7.500 5.500H10.500V18.500H7.500ZM13.500 5.500H16.500V18.500H13.500Z"/></svg></button><p>Ketuk untuk memutar lagu kami</p></div>` : ''}
        ${lukisan('mandala', 'mh-separuh mh-bawah', { warna: EMAS, lama: 3000 })}
      </section>

      <section class="mh-bagian mh-damas mh-undang" data-bagian="undangan" aria-label="Undangan">
        ${arab('نتشرف بدعوتكم', 'mh-arab-besar')}
        <div class="mh-nampan" data-mh>${gbr('nampan', 'mh-nampan-gambar')}${NAMPAN.map(([name, cls], i) => `<span class="mh-benda ${cls}" style="--n:${i}">${gbr(name, '')}${name === 'lilin' ? '<i class="mh-api"></i>' : ''}</span>`).join('')}</div>
        ${data.introduction ? `<p class="mh-pengantar" data-mh>${paragraf(data.introduction)}</p>` : ''}
      </section>

      <section class="mh-bagian mh-kertas mh-mempelai" id="mempelai" data-bagian="mempelai" aria-label="Kedua mempelai">
        <i class="mh-sisi mh-sisi-kiri" aria-hidden="true"></i><i class="mh-sisi mh-sisi-kanan" aria-hidden="true"></i>
        ${couple.map((p, i) => `<article class="mh-orang" data-mh>${potret(p, i)}${isArabic(p.nameArabic) ? nama(p) : ''}<h3>${esc(p.fullName)}</h3>${p.family ? `<p>${paragraf(p.family)}</p>` : ''}</article>`).join(arab('و', 'mh-dan-besar'))}
        ${lukisan('pembatas', 'mh-pembatas', { lama: 2200 })}
      </section>

      <section class="mh-bagian mh-beludru mh-acara" id="acara" data-bagian="acara" aria-label="Tanggal dan acara">
        <div class="mh-lentera mh-lentera-kiri" aria-hidden="true"><i class="mh-rantai"></i><i class="mh-cahaya"></i>${gbr('lentera', '')}</div><div class="mh-lentera mh-lentera-kanan" aria-hidden="true"><i class="mh-rantai"></i><i class="mh-cahaya"></i>${gbr('lentera', '')}</div>
        ${arab('مواعيد الفرح', 'mh-arab-besar')}
        <p class="mh-hari" data-mh>${esc(formatDate(data.date, zone))}</p>
        ${s.countdown ? `<div class="countdown mh-hitung" role="timer" aria-label="Hitung mundur menuju pernikahan" data-mh>${[['days', 'hari'], ['hours', 'jam'], ['minutes', 'menit'], ['seconds', 'detik']].map(([u, l]) => `<div><span data-count="${u}">00</span><small>${l}</small></div>`).join('')}</div><p id="countdown-ended" class="countdown-ended" hidden>Hari bahagia telah tiba.</p>` : ''}
        ${acara.map(e => `<article class="mh-satu-acara" data-mh><h3>${esc(e.title)}</h3><p>${esc(formatDate(e.start, zone))}<br>${esc(jam(e, zone))} ${esc(data.timeZoneLabel)}</p><p><strong>${esc(e.venue)}</strong><br>${paragraf(e.address)}</p><a class="mh-tombol mh-tombol-emas" href="${esc(maps(e))}" target="_blank" rel="noopener noreferrer">${icon('pin')}<span>Google Maps</span></a>${s.map && e.mapEmbed ? `<details class="mh-peta"><summary>Lihat peta di sini</summary><iframe src="${esc(e.mapEmbed)}" title="Peta ${esc(e.title)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></details>` : ''}</article>`).join('')}
        ${s.calendar ? `<p class="mh-kalender" data-mh><button type="button" class="mh-tombol mh-tombol-garis" id="save-calendar">${icon('calendar')}<span>Simpan ke Kalender</span></button></p>` : ''}
      </section>

      ${s.story && data.story.length ? `<section class="mh-bagian mh-kertas mh-cerita" data-bagian="cerita" aria-labelledby="mh-cerita-judul">${arab('قصتنا', 'mh-arab-besar')}${judul('mh-cerita-judul', 'Love Story')}
        <div class="mh-alur"><span class="mh-sulur" aria-hidden="true"><b><i></i></b></span><ol>${data.story.map((b, i) => `<li data-mh>${b.photo ? `<span class="mh-foto-babak"><img data-tempat="cerita-${i}" style="${cropStyle(b)}" src="${esc(b.photo)}" alt="" loading="lazy" decoding="async"/></span>` : ''}<h3>${esc(b.title)}</h3>${b.year ? `<small>${esc(b.year)}</small>` : ''}<p>${paragraf(b.text)}</p></li>`).join('')}</ol></div></section>` : ''}

      ${s.gallery && data.gallery.length ? `<section class="mh-bagian mh-damas mh-galeri" id="galeri" data-bagian="galeri" aria-labelledby="mh-galeri-judul">${judul('mh-galeri-judul', 'Our Moments')}
        <div class="mh-rel" tabindex="0" role="region" aria-label="Foto kami, geser ke samping">${data.gallery.map((g, i) => `<figure>${lengkung(`<button type="button" class="mh-isi" data-gallery="${i}" aria-label="Perbesar foto ${i + 1}: ${esc(g.alt)}"><img data-tempat="galeri-${i}" style="${cropStyle(g)}" src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy" decoding="async"/></button>`)}${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</div>${data.gallery.length > 1 ? '<p class="mh-geser">Geser untuk foto berikutnya</p>' : ''}</section>` : ''}

      ${s.rsvp ? `<section class="mh-bagian mh-kertas mh-hadir" id="rsvp" data-bagian="hadir" aria-labelledby="rsvp-title">${gbr('mawar-2', 'mh-hias mh-hias-kanan')}${judul('rsvp-title', 'Will You Come?')}<p data-mh>Kabari kami, supaya kursi dan hidanganmu siap.</p>
        <form id="rsvp-form" class="mh-surat" data-mh><h3 class="ar-sr">Konfirmasi kehadiran</h3><div class="demo-notice"><p>Contoh saja. Isian tersimpan di browser ini dan tidak dikirim ke pasangan.</p></div>
          <div class="field"><label for="name">Nama lengkap</label><input id="name" name="name" autocomplete="name" maxlength="100" required value="${tamu ? esc(guest) : ''}"/></div>
          <div class="field"><label for="attendance">Apakah kamu bisa datang?</label><select id="attendance" name="attendance" required><option value="" disabled selected>Pilih jawaban</option><option value="yes">Ya, saya datang</option><option value="no">Maaf, belum bisa</option><option value="maybe">Belum pasti</option></select></div>
          <div class="field" id="guest-count-field" hidden><label for="guest-count">Jumlah yang datang, termasuk kamu</label><select id="guest-count" name="guests" disabled>${[1, 2, 3, 4, 5].map(n => `<option value="${n}">${n} orang</option>`).join('')}</select></div>
          <div class="field"><label for="message">Ucapan dan doa <small>(boleh dikosongkan)</small></label><textarea id="message" name="message" rows="3" maxlength="1000"></textarea></div>
          <button class="mh-tombol" type="submit"><span>Kirim Konfirmasi</span></button><p class="form-feedback" id="form-feedback" role="status" aria-live="polite" tabindex="-1"></p></form></section>` : ''}

      ${s.gifts && data.accounts.length ? `<section class="mh-bagian mh-beludru mh-hadiah" id="hadiah" data-bagian="hadiah" aria-labelledby="gift-title">${gbr('mawar-1', 'mh-hias mh-hias-kiri')}${judul('gift-title', 'Wedding Gift')}${data.giftIntro ? `<p data-mh>${paragraf(data.giftIntro)}</p>` : ''}
        <div class="mh-rekening">${data.accounts.map(a => `<article class="mh-surat" data-mh>${bankLogo(a.bank)}<h3${bankLogo(a.bank) ? ' class="ar-sr"' : ''}>${esc(a.bank)}</h3><p class="mh-nomor">${esc(a.number)}</p><p>a.n. ${esc(a.holder)}</p>${a.qr ? `<img class="mh-qr" src="${esc(a.qr)}" alt="QR rekening ${esc(a.holder)}" loading="lazy" width="165" height="165"/>` : ''}<button type="button" class="mh-tombol" data-copy-account="${esc(a.number)}">${icon('copy')}<span>Salin nomor</span></button></article>`).join('')}</div></section>` : ''}

      ${s.wishes ? `<section class="mh-bagian mh-damas mh-ucapan" data-bagian="ucapan" aria-labelledby="mh-ucapan-judul">${judul('mh-ucapan-judul', 'Wishes & Prayers')}
        <div class="wishes-section mh-daftar"><div id="wishes-list" tabindex="0" role="region" aria-label="Daftar ucapan"></div><p class="subtle-note mh-kecil">Ucapan contoh hanya terlihat di browser ini.</p><button type="button" class="mh-tautan clear-demo" id="clear-demo" hidden>Hapus isian contoh di browser ini</button></div></section>` : ''}

      ${s.closing !== false ? `<section class="mh-bagian mh-beludru mh-penutup" data-bagian="penutup" aria-label="Penutup">
        <div class="mh-penutup-foto" data-mh>${lukisan('mandala', 'mh-lingkar', { warna: EMAS, lama: 3200 })}${lengkung(`<span class="mh-isi">${gbr('foto/tangan', 'mh-potret')}</span>`)}</div>
        ${arab('بارك الله لكما', 'mh-arab-besar')}${arab('وبارك عليكما وجمع بينكما في خير', 'mh-doa')}
        <div class="mh-nama-penutup" data-mh>${couple.map(nama).join('<span class="mh-dan" dir="rtl" lang="ar">و</span>')}</div>${data.closingText ? `<p class="mh-penutup-kata" data-mh>${paragraf(data.closingText)}</p>` : ''}
        <a class="mh-tautan" href="#cover">Lihat dari awal</a></section>` : ''}
    </div></main>`;
}

function start({ reduced, quiet = false }) {
  const page = document.querySelector('.mh'), cover = page.querySelector('#cover'), content = document.querySelector('#invitation-content'), links = [...document.querySelectorAll('.mobile-nav a')];
  const still = () => reduced.matches || quiet, rest = ms => new Promise(done => setTimeout(done, still() ? 0 : ms)); let opened = false, round = 0;
  document.body.dataset.gulir = ''; document.documentElement.classList.add('gulir');

  // ---- henna drawings
  const drawn = new Map();
  const draw = async el => {
    if (drawn.has(el)) return; drawn.set(el, null); el.dataset.ada = '';
    const name = el.dataset.lukis, made = await lukis(el.firstElementChild, GORESAN, name, src(name), { warna: el.dataset.warna, lama: +el.dataset.lama, langsung: still() }).catch(() => null);
    drawn.set(el, made?.ulang); el.dataset.jadi = '';
  };
  let wide = innerWidth, again = 0;
  const fit = () => page.querySelectorAll('[data-muat],.mh-orang .ar-nama,.mh-nama-penutup').forEach(el => { el.style.setProperty('--muat', 1); const room = el.parentElement.clientWidth * .9; if (el.scrollWidth > room) el.style.setProperty('--muat', (room / el.scrollWidth).toFixed(3)); });
  addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; clearTimeout(again); again = setTimeout(() => { fit(); drawn.forEach(redo => redo?.()); }, 180); }); void document.fonts.ready.then(fit);

  // ---- parts that come into view
  const seen = new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); if (e.target.dataset.lukis) void draw(e.target); else e.target.dataset.ada = ''; }), { rootMargin: '0px 0px -8% 0px', threshold: .1 });
  const alive = new IntersectionObserver(list => list.forEach(e => e.target.toggleAttribute('data-hidup', e.isIntersecting)));

  // ---- the vine that grows with the story, and the bottom menu
  const vine = content.querySelector('.mh-sulur'), sections = [...content.querySelectorAll('.mh-bagian')]; let frame = 0, current = null;
  const follow = () => {
    frame = 0; const tall = innerHeight; let here = sections[0];
    for (const el of sections) if (el.getBoundingClientRect().top < tall * .45) here = el;
    if (vine) { const box = vine.getBoundingClientRect(); if (box.bottom > -80 && box.top < tall + 80) { const part = still() ? 1 : Math.max(0, Math.min(1, (tall * .8 - box.top) / box.height)), gone = ((1 - part) * 100).toFixed(2); vine.firstElementChild.style.transform = `translateY(-${gone}%)`; vine.firstElementChild.firstElementChild.style.transform = `translateY(${gone}%)`; } }
    const key = here?.dataset.bagian || ''; if (key === current) return; current = document.body.dataset.bagian = key;
    const to = { acara: 'acara', mempelai: 'mempelai', undangan: 'mempelai', cerita: 'mempelai', galeri: 'galeri', hadir: 'rsvp', hadiah: 'rsvp', ucapan: 'rsvp' }[key]; links.forEach(a => { const on = Boolean(to) && a.hash === `#${to}`; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(follow); }, { passive: true });

  // ---- the song: this player works the page's own music button
  const button = document.querySelector('#music-button'), player = page.querySelector('.mh-lagu');
  if (player && button) { const play = player.querySelector('button'), sync = () => { const on = button.getAttribute('aria-pressed') === 'true'; player.toggleAttribute('data-main', on); play.setAttribute('aria-label', on ? 'Jeda lagu' : 'Putar lagu'); }; play.addEventListener('click', () => button.click()); new MutationObserver(sync).observe(button, { attributeFilter: ['aria-pressed'] }); sync(); } else player?.remove();

  const begin = () => {
    const all = [...content.querySelectorAll('[data-mh],[data-lukis]')]; if (still()) all.forEach(el => { if (el.dataset.lukis) void draw(el); else el.dataset.ada = ''; }); else all.forEach(el => seen.observe(el));
    sections.forEach(el => alive.observe(el)); follow();
  };
  setTimeout(() => { cover.dataset.siap = ''; cover.querySelectorAll('[data-lukis]').forEach(el => void draw(el)); }, still() ? 0 : 200);

  return {
    async open(target) {
      if (target === '#cover') {
        round++; cover.inert = false; for (const key of ['tutup', 'buka', 'hilang']) delete cover.dataset[key]; content.hidden = true; scrollTo(0, 0); document.body.classList.remove('invitation-open'); document.querySelector('.mobile-nav').hidden = true; cover.querySelector('#open-invitation').focus({ preventScroll: true }); return;
      }
      const fromCover = !cover.hasAttribute('data-tutup') && !cover.hasAttribute('data-buka'), el = target && target !== '#invitation-content' ? document.querySelector(target) : null, turn = ++round, first = !opened; opened = true;
      if (fromCover) { cover.inert = true; cover.dataset.buka = ''; scrollTo(0, 0); await rest(1250); if (turn !== round) return; }
      content.hidden = false; document.body.classList.add('invitation-open'); document.querySelector('.mobile-nav').hidden = false; fit(); if (first) begin(); else follow();
      if (fromCover) { cover.dataset.tutup = ''; setTimeout(() => { if (turn === round) cover.dataset.hilang = ''; }, still() ? 0 : 800); }
      if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: still() || fromCover ? 'instant' : 'smooth' })); else if (!fromCover) scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' });
    },
    wishes() {},
  };
}

export const desain = { markup, start, dressWish };
