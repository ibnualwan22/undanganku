import { bankLogo } from './banks.js';
import { coupleArabic } from './arabic.js';
import { hoursFor, isNight } from './day-hours.js';
import { cropStyle, normalizePortrait, portraitStyle } from './portraits.js';
import { planOf, susun } from './photobox-susunan.js';
import { escapeHTML as esc, formatDate, formatTime } from './utils.js';

// The walk-through invitations share one page structure. Each slide has a matching stop in the
// scene, so the text stays ordinary, readable HTML while the camera walks behind it.
const titled = ({ guest, couple }) => `<div class="gd-title"><p>Undangan pernikahan</p><h1 id="cover-title">${couple[0]} <br><i>&amp;</i> ${couple[1]}</h1><p class="gd-guest">Untuk <strong id="guest-name">${guest}</strong></p></div>`;
const WORLDS = {
  'karpet-sadu': {
    scene: () => import('./scene-karpet.js'), poster: '/assets/scenes/karpet-poster.webp',
    open: 'Gelar karpetnya', cover: ({ guest, names }) => `<p class="im-greet">Assalamu’alaikum,<strong id="guest-name">${guest}</strong></p><div class="im-cover-foot"><p>Undangan pernikahan</p><h1 id="cover-title"><span>${names}</span></h1>`,
    welcome: 'Pintu kami terbuka untukmu.', count: 'Sebentar lagi', story: 'Perjalanan kami', gallery: 'Dari album kami', rsvp: ['Duduklah bersama kami', 'Kabari kami, supaya tempatmu siap.'], wishes: ['Satu doa, satu jendela', 'Setiap ucapan menyalakan satu jendela di kota ini.'], gifts: 'Tanda kasih', closing: 'Sampai bertemu',
  },
  'tirai-maroon': {
    scene: () => import('./scene-tirai.js'), poster: '/assets/scenes/tirai-poster.webp',
    open: 'Buka tirai', cover: ({ guest, names }) => `<div class="im-cover-foot"><p>Kepada<strong id="guest-name">${guest}</strong></p><h1 id="cover-title" class="im-quiet"><span>Undangan pernikahan ${names}</span></h1>`,
    welcome: '', count: 'Menuju hari itu', story: 'Babak demi babak', gallery: 'Potret', rsvp: ['Buku tamu', 'Tulis namamu, lalu beri tahu kami apakah kamu bisa datang.'], wishes: ['Satu doa, satu lilin', 'Setiap ucapan menyalakan satu lilin di ruangan ini.'], gifts: 'Tanda kasih', closing: 'Terima kasih',
  },
  'taman-melati': {
    garden: () => import('./taman.js'), style: '/src/taman.css', poster: '/assets/taman/taman.webp',
    open: 'Buka pintu', cover: titled,
    welcome: 'Selamat datang di taman kami', count: 'Kuncup mulai mekar', story: 'Yang tumbuh di antara kami', gallery: 'Dari album kami', rsvp: ['Bertemu di taman?', 'Kabari kami, supaya tempatmu siap.'], wishes: ['Satu doa, satu melati', 'Setiap ucapan menambah satu bunga pada roncean ini.'], gifts: 'Tanda kasih', closing: 'Terima kasih',
  },
  hanami: {
    garden: () => import('./hanami.js'), style: '/src/hanami.css', poster: '/assets/hanami/pagi.webp', night: key => /^(galeri|hadir|ucapan|hadiah|penutup)/.test(key),
    open: 'Geser pintu', cover: titled,
    welcome: 'Sakura mekar, kami menunggumu', count: 'Sampai hari mekarnya', story: 'Dari kuncup sampai mekar', gallery: 'Dari album kami', rsvp: ['Singgah dan duduk bersama?', 'Kabari kami, supaya tempatmu siap.'], wishes: ['Satu doa, satu bangau kertas', 'Setiap ucapan menggantung satu bangau di dahan ini.'], gifts: 'Tanda kasih', closing: 'Terima kasih',
  },
  'taman-riyadh': {
    garden: () => import('./riyadh.js'), style: '/src/riyadh.css', poster: '/assets/riyadh/taman.webp',
    open: 'Buka gerbang', cover: titled,
    welcome: 'Ahlan wa sahlan di taman kami', count: 'Menuju hari bahagia', story: 'Kisah yang dirajut bersama', gallery: 'Dari album kami', rsvp: ['Hadir di hari bahagia?', 'Kabari kami, supaya tempatmu siap.'], wishes: ['Satu doa, satu melati', 'Setiap ucapan menambah satu bunga pada untaian ini.'], gifts: 'Tanda kasih', closing: 'Terima kasih',
  },
  'sungai-nil': {
    garden: () => import('./nil.js'), style: '/src/nil.css', poster: '/assets/nil/pagi.webp', rolled: true, night: key => /^(galeri|hadir|ucapan|hadiah|penutup)/.test(key),
    open: 'Naik perahu', cover: titled,
    welcome: 'Selamat datang di tepi Nil', count: 'Menuju hari itu', story: 'Dari hulu ke muara', gallery: 'Dari album kami', rsvp: ['Naik perahu bersama kami?', 'Kabari kami, supaya tempatmu siap.'], wishes: ['Satu doa, satu fanus', 'Setiap ucapan menyalakan satu lampion di tepi sungai ini.'], gifts: 'Tanda kasih', closing: 'Terima kasih',
  },
  kelir: {
    garden: () => import('./kelir.js'), style: '/src/kelir.css', poster: '/assets/kelir/kelir.webp', night: key => !/^(sampul|galeri|hadir|ucapan|hadiah|penutup)/.test(key),
    open: 'Buka kelir', cover: titled,
    welcome: 'Sugeng rawuh', count: 'Menuju hari itu', story: 'Lakon kami', gallery: 'Dari album kami', rsvp: ['Duduk di barisan depan?', 'Kabari kami, supaya tempatmu siap.'], wishes: ['Satu doa, satu daun emas', 'Setiap ucapan menumbuhkan satu daun emas di gunungan ini.'], gifts: 'Tanda kasih', closing: 'Matur nuwun',
  },
  // Its slides are prints of its own (photobox-isi.js), on sheets that follow the number of photos.
  photobox: {
    booth: () => import('./photobox.js'), book: () => import('./photobox-isi.js'), style: '/src/photobox.css', poster: '/assets/photobox/tirai.webp',
    open: 'Mulai sesi foto', welcome: 'Kami menikah!', count: 'Bersiap, sebentar lagi', story: 'Rol film kami', gallery: 'Hasil fotonya', rsvp: ['Ikut berfoto?', 'Kabari kami, supaya tempatmu siap.'], wishes: ['Dinding ucapan', 'Setiap doa ditempel dengan bingkai pilihan tamunya.'], gifts: 'Tanda kasih', closing: 'Sampai jumpa!',
  },
};
const WALL = 6; // photos that fit on the gallery wall
const sheetsOf = data => susun(Math.min(data.gallery.length, planOf(data)));

export function slideKeys(data, templateId) {
  const s = data.sections;
  return ['sampul', 'salam', ...((WORLDS[templateId]?.garden || WORLDS[templateId]?.booth) && data.quote ? ['ayat'] : []), 'mempelai-0', 'mempelai-1', 'acara-0', ...(s.countdown || s.calendar ? ['hitung'] : []), ...data.events.slice(1).map((_, i) => `acara-${i + 1}`), ...(s.story && data.story.length ? ['cerita'] : []), ...(s.gallery ? (WORLDS[templateId]?.booth ? sheetsOf(data) : data.gallery.slice(0, WALL)).map((_, i) => `galeri-${i}`) : []), ...(s.rsvp || s.wishes ? ['hadir'] : []), ...(s.wishes ? ['ucapan'] : []), ...(s.gifts && data.accounts.length ? ['hadiah'] : []), ...(s.closing ? ['penutup'] : [])];
}

let bookParts = null; // the slides of a design that writes its own, and how it shows a wish
export let dressWish = null;
export const loadBook = async templateId => { if (WORLDS[templateId]?.book) ({ bookParts, ucapan: dressWish } = await WORLDS[templateId].book()); };
export async function loadStyle(templateId) {
  const world = WORLDS[templateId];
  await Promise.all([loadBook(templateId), ...['/src/immersive.css', world?.garden && '/src/garden.css', world?.style].filter(Boolean).map(href => new Promise(done => { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = href; link.onload = link.onerror = done; document.head.append(link); }))]);
}

export function markup({ data, template, icon, guest, demo }) {
  const w = WORLDS[template.id], names = data.couple.map(p => esc(p.name)).join(' &amp; '), keys = slideKeys(data, template.id), { garden } = w, hours = hoursFor(keys, data.events, data.timeZone), zone = data.timeZone;
  const slide = (key, body, { id = '', label = '', tall = false, before = '' } = {}) => `<section class="im-slide${tall ? ' im-tall' : ''}" data-stop="${key}"${(w.night ? w.night(key) : template.id === 'karpet-sadu' && isNight(hours[keys.indexOf(key)])) ? ' data-night' : ''}${id ? ` id="${id}"` : ''}${label ? ` aria-labelledby="${label}"` : ''}>${before}<div class="im-panel${garden && key !== 'penutup' ? ' gd-paper' : ''}">${body}</div></section>`, way = html => garden || w.booth ? `<div class="gd-way">${html}</div>` : html;
  // The painted designs show photos inside a window drawn by the theme.
  const framed = (src, { alt, style = '', index, place, crop = '' }) => { const pane = `<span class="gd-pane"${style ? ` style="${style}"` : ''}><img data-tempat="${place}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy"${crop ? ` style="${crop}"` : ''}/></span>`; return index === undefined ? `<div class="gd-photo">${pane}</div>` : `<button type="button" class="gd-photo" data-gallery="${index}" aria-label="Perbesar foto ${index + 1}: ${esc(alt)}">${pane}</button>`; };
  const paragraph = value => esc(value).replace(/\n/g, '<br>');
  const parts = {
    sampul: () => `<section class="im-slide im-cover cover" id="cover" data-stop="sampul" aria-labelledby="cover-title"><div class="cover-content">${w.cover({ guest: esc(guest), names, couple: data.couple.map(p => esc(p.name)) })}<button type="button" class="im-button" id="open-invitation"><span>${w.open}</span></button></div></div></section>`,
    salam: () => slide('salam', `<h2 id="im-welcome">${w.welcome ? esc(w.welcome) : `${esc(data.couple[0].name)} <i>dan</i> ${esc(data.couple[1].name)}`}</h2><p class="im-date">${esc(formatDate(data.date, zone))}${data.location ? `<br>${esc(data.location)}` : ''}</p>${data.introduction ? `<p>${paragraph(data.introduction)}</p>` : ''}${data.quote && !garden ? `<blockquote>${paragraph(data.quote)}</blockquote>` : ''}`, { label: 'im-welcome' }),
    ayat: () => { const [, words, source] = data.quote.match(/^([^]*\S)\s*\(([^()]*)\)\s*$/) || [0, data.quote, '']; return slide('ayat', `<blockquote>${paragraph(words)}</blockquote>${source ? `<cite>${esc(source)}</cite>` : ''}`); },
    mempelai: i => { const p = data.couple[i]; return slide(`mempelai-${i}`, `<h2 id="im-person-${i}">${esc(p.fullName)}</h2><p>${paragraph(p.family)}</p>`, { id: i ? '' : 'mempelai', label: `im-person-${i}`, before: garden && p.portrait?.src ? framed(p.portrait.src, { alt: `Potret ${p.name}`, style: portraitStyle(normalizePortrait(p.portrait, i, true)), place: `potret-${i}` }) : '' }); },
    acara: i => { const e = data.events[i], place = encodeURIComponent(e.mapQuery || `${e.venue} ${e.address}`); return slide(`acara-${i}`, `<h2 id="im-event-${i}">${esc(e.title)}</h2><dl class="im-facts"><div><dt class="im-quiet">Tanggal</dt><dd>${esc(formatDate(e.start, zone))}</dd></div><div><dt class="im-quiet">Waktu</dt><dd>${esc(formatTime(e.start, zone))}–${esc(formatTime(e.end, zone))} ${esc(data.timeZoneLabel)}</dd></div><div><dt class="im-quiet">Tempat</dt><dd><b>${esc(e.venue)}</b>${e.address ? `<br>${esc(e.address)}` : ''}</dd></div></dl><a class="im-button" href="https://www.google.com/maps/search/?api=1&query=${place}" target="_blank" rel="noopener noreferrer">${icon('pin')}Buka peta</a>${data.sections.map && e.mapEmbed ? `<details class="im-map"><summary>Lihat peta di sini</summary><iframe src="${esc(e.mapEmbed)}" title="Peta ${esc(e.title)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></details>` : ''}${demo && !i ? '<p class="im-note">Tanggal dan tempat ini hanya contoh.</p>' : ''}`, { id: i ? '' : 'acara', label: `im-event-${i}` }); },
    hitung: () => slide('hitung', `<h2 id="im-count">${esc(w.count)}</h2>${data.sections.countdown ? `<div class="countdown im-count" role="timer" aria-label="Hitung mundur menuju pernikahan">${[['days', 'hari'], ['hours', 'jam'], ['minutes', 'menit'], ['seconds', 'detik']].map(([u, l]) => `<div><span data-count="${u}">00</span><small>${l}</small></div>`).join('')}</div><p id="countdown-ended" class="countdown-ended" hidden>Hari bahagia telah tiba. Terima kasih atas doa dan kasih sayangmu.</p>` : ''}<button type="button" class="im-button" id="save-calendar">${icon('calendar')}Simpan ke kalender</button>`, { label: 'im-count' }),
    cerita: () => slide('cerita', `<h2 id="im-story">${esc(w.story)}</h2><ol class="im-story">${data.story.map(s => `<li>${s.year ? `<span>${esc(s.year)}</span>` : ''}<h3>${esc(s.title)}</h3><p>${paragraph(s.text)}</p></li>`).join('')}</ol>`, { label: 'im-story', tall: true }),
    galeri: i => { const g = data.gallery[i], last = i === Math.min(WALL, data.gallery.length) - 1, rest = last ? data.gallery.slice(WALL) : []; return slide(`galeri-${i}`, `${i ? '' : `<h2 id="im-gallery">${esc(w.gallery)}</h2>`}${g.caption ? `<p class="im-caption">${esc(g.caption)}</p>` : ''}${garden ? '' : `<button type="button" class="im-button" data-gallery="${i}" aria-label="Perbesar foto ${i + 1}: ${esc(g.alt)}">${icon('expand')}Lihat foto penuh</button>`}${rest.length ? `<div class="im-more" aria-label="Foto lainnya">${rest.map((p, k) => `<button type="button" data-gallery="${k + WALL}" aria-label="Perbesar foto ${k + WALL + 1}: ${esc(p.alt)}"><img data-tempat="galeri-${k + WALL}" src="${esc(p.src)}" alt="" style="${cropStyle(p)}" loading="lazy" width="160" height="200"/></button>`).join('')}</div>` : ''}${demo && !i ? '<p class="im-note">Foto contoh, nanti diganti dengan foto kalian.</p>' : ''}`, { id: i ? '' : 'galeri', label: i ? '' : 'im-gallery', tall: rest.length > 0, before: garden ? framed(g.src, { alt: g.alt, index: i, place: `galeri-${i}`, crop: cropStyle(g) }) : '' }); },
    hadir: () => slide('hadir', `<h2 id="rsvp-title">${esc(w.rsvp[0])}</h2><p>${esc(w.rsvp[1])}</p><form id="rsvp-form"><h3 class="im-quiet">Konfirmasi kehadiran</h3><div class="demo-notice im-note"><p>Formulir contoh. Data hanya tersimpan di browser ini dan tidak dikirim ke pasangan.</p></div>
      <div class="field"><label for="name">Nama lengkap</label><input id="name" name="name" autocomplete="name" maxlength="100" required value="${guest === data.defaultGuest ? '' : esc(guest)}"/></div>
      <div class="field"><label for="attendance">Apakah kamu bisa datang?</label><select id="attendance" name="attendance" required><option value="" disabled selected>Pilih jawaban</option><option value="yes">Ya, saya datang</option><option value="no">Maaf, saya belum bisa datang</option><option value="maybe">Saya belum bisa memastikan</option></select></div>
      <div class="field" id="guest-count-field" hidden><label for="guest-count">Jumlah yang datang, termasuk kamu</label><select id="guest-count" name="guests" disabled>${[1, 2, 3, 4, 5].map(n => `<option value="${n}">${n} orang</option>`).join('')}</select></div>
      <div class="field"><label for="message">Ucapan dan doa <small>(boleh dikosongkan)</small></label><textarea id="message" name="message" rows="3" maxlength="1000"></textarea></div>
      <button class="im-button" type="submit"><span>Simpan Konfirmasi Contoh</span></button><p class="form-feedback" id="form-feedback" role="status" aria-live="polite" tabindex="-1"></p></form>`, { id: 'rsvp', label: 'rsvp-title', tall: true }),
    ucapan: () => slide('ucapan', `<h2 id="im-wishes">${esc(w.wishes[0])}</h2><p>${esc(w.wishes[1])}</p><div class="wishes-section im-wishes"><div id="wishes-list"></div><p class="subtle-note im-note">Ucapan contoh hanya terlihat di browser ini.</p><button type="button" class="im-link clear-demo" id="clear-demo" hidden>Hapus data contoh di browser ini</button></div>`, { label: 'im-wishes' }),
    hadiah: () => slide('hadiah', `<h2 id="gift-title">${esc(w.gifts)}</h2>${data.giftIntro ? `<p>${paragraph(data.giftIntro)}</p>` : ''}<div class="im-accounts">${data.accounts.map(a => `<article>${bankLogo(a.bank)}<div><h3>${esc(a.bank)}</h3><p class="im-number">${esc(a.number)}</p><p>a.n. ${esc(a.holder)}</p></div>${a.qr ? `<img class="im-qr" src="${esc(a.qr)}" alt="QR rekening ${esc(a.holder)}" loading="lazy" width="165" height="165"/>` : ''}<button type="button" class="im-button" data-copy-account="${esc(a.number)}">${icon('copy')}Salin nomor</button></article>`).join('')}</div>`, { id: 'hadiah', label: 'gift-title', tall: data.accounts.length > 1 }),
    penutup: () => slide('penutup', `<h2 id="im-closing">${esc(w.closing)}</h2>${data.closingText ? `<p>${paragraph(data.closingText)}</p>` : ''}<p class="im-date">${names}<br>${esc(formatDate(data.date, zone))}</p><a class="im-link" href="#cover">Ulangi dari awal</a>`, { label: 'im-closing' }),
  };
  if (w.book) Object.assign(parts, bookParts({ data, w, icon, guest, demo, keys }));
  const body = keys.slice(1).map(key => { const [name, i] = key.split('-'); return way(parts[name](Number(i || 0))); }).join('');
  return `<main class="im${garden ? ' im-garden' : ''}"><div class="im-stage" aria-hidden="true"><img src="${w.poster}" alt=""/></div>
    ${way(parts.sampul())}
    <div id="invitation-content" hidden>${body}</div>${garden ? '<div class="im-front" aria-hidden="true"></div>' : ''}</main><button type="button" class="im-next" id="im-next" hidden aria-label="Jalan ke slide berikutnya">${icon('down')}</button>`;
}

export function start({ data, template, reduced, quiet = false }) {
  const page = document.querySelector('.im'), host = page.querySelector('.im-stage'), content = document.querySelector('#invitation-content'), next = document.querySelector('#im-next'), slides = [...page.querySelectorAll('.im-slide')].map(el => ({ key: el.dataset.stop, el, way: el.closest('.gd-way') })), links = [...document.querySelectorAll('.mobile-nav a')];
  let stage = null, opened = false, wishes = 0, current = 0;
  document.body.dataset.immersive = coupleArabic(data.couple) ? 'arabic' : 'latin';
  const { garden: load, booth, rolled } = WORLDS[template.id]; document.body.toggleAttribute('data-garden', !!load);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.body).getPropertyValue('--back').trim());

  const mark = i => { current = i; next.hidden = !opened || i >= slides.length - 1; const key = slides[i].key.replace(/-\d+$/, ''), id = { mempelai: 'mempelai', acara: 'acara', hitung: 'acara', galeri: 'galeri', hadir: 'rsvp', ucapan: 'rsvp' }[key]; links.forEach(a => { const on = a.hash === `#${id}`; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); }); document.body.toggleAttribute('data-night', slides[i].el.hasAttribute('data-night')); };
  // Text steps aside while the camera walks and returns on arrival. A cover that is `rolled` clears itself by rolling up.
  const fade = (value, opening) => { slides.forEach(({ el }, i) => { const far = Math.abs(value - i), shown = i === 0 ? 1 - Math.min(1, rolled ? Math.max(0, opening - .6) * 5 + Math.max(0, far - .3) * 5 : opening * 3 + far * 5) : 1 - Math.min(1, Math.max(0, (far - .05) / .2)), o = shown.toFixed(2); if (el.dataset.o !== o) { el.dataset.o = o; el.style.opacity = o; el.toggleAttribute('data-off', shown < .1); el.inert = shown < .02 && Math.abs(i - value) > 1.2; } }); };

  const garden = load && Promise.all([import('./garden.js'), load()]).then(([{ createGarden }, { theme }]) => { theme.framePapers(page, data); return common => createGarden({ ...common, theme }); });
  const ready = (async () => {
    const common = { host, slides, reduced, onStop: mark, onFrame: fade }; let made;
    if (garden) made = await (await garden)({ ...common, front: page.querySelector('.im-front') });
    else if (booth) made = await (await booth()).createBooth({ ...common, page, data, quiet });
    else { const [{ createStage }, { build }] = await Promise.all([import('./scene-engine.js'), WORLDS[template.id].scene()]); made = await createStage({ ...common, build, data }); } made.world.setWishes(wishes); stage = made; page.dataset.ready = ''; return made;
  })().catch(error => { console.warn('Adegan 3D tidak tersedia, undangan tampil dengan gambar diam.', error); page.dataset.still = ''; const watch = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) mark(slides.findIndex(s => s.el === e.target)); }), { rootMargin: '-50% 0px -49% 0px' }); slides.forEach(({ el }) => watch.observe(el)); return null; });

  const go = async (index, seconds) => { const s = stage || await Promise.race([ready, new Promise(done => setTimeout(done, 6000, null))]); if (s) s.goTo(index, seconds); else slides[index].el.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' }); };
  next.addEventListener('click', () => go(Math.min(slides.length - 1, current + 1)));
  window.addEventListener('keydown', event => { if (!opened || event.target.closest('input,select,textarea,dialog')) return; const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key]; if (by && stage) { event.preventDefault(); setTimeout(() => go(Math.max(0, Math.min(slides.length - 1, current + by)))); } });
  return {
    async open(target) {
      const first = !opened, wanted = target === '#invitation-content' ? 1 : Math.max(0, slides.findIndex(s => `#${s.el.id}` === target));
      if (first) { opened = true; page.dataset.open = ''; const s = stage || await Promise.race([ready, new Promise(done => setTimeout(done, 8000, null))]); content.hidden = false; await s?.open(wanted); mark(current); }
      go(wanted, first && wanted === 1 ? 5 : undefined); const heading = slides[wanted]?.el.querySelector('h2,h1'); if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    },
    wishes(count) { wishes = count; stage?.world.setWishes(count); },
    /** Straight to one slide, for the photo editor. Resolves with the stage once it is there; false when that needs a fresh page. */
    async slide(key) {
      const index = slides.findIndex(s => s.key === key), s = stage || await ready; if (index < 0 || !index && opened) return false;
      if (index && !opened) { opened = true; page.dataset.open = ''; content.hidden = false; document.body.classList.add('invitation-open'); document.querySelector('.mobile-nav').hidden = false; await s?.open(index); }
      if (index) { await go(index); s?.jump(index); } mark(index); return s || true;
    },
  };
}
