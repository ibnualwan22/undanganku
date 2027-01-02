import { bankLogo } from './banks.js';
import { batik, prepare } from './batik.js';
import { cropStyle, normalizePortrait, portraitStyle } from './portraits.js';
import { escapeHTML as esc, formatDate, formatTime } from './utils.js';

// The adat designs: one page that scrolls down, where every piece of every section comes in on its own.
// This file knows the sections, the order in which pieces enter, and the photo that changes by itself.
// A design brings its own arrangement (`hiasan`), words (`kata`) and pieces (`atlas`); see src/truntum.js.
const DESIGNS = { truntum: () => import('./truntum.js'), priangan: () => import('./priangan.js'), suntiang: () => import('./suntiang.js'), 'palang-pintu': () => import('./palang-pintu.js'), walasuji: () => import('./walasuji.js'), 'rwa-bhineda': () => import('./rwa-bhineda.js'), 'ragi-hotang': () => import('./ragi-hotang.js'), lamiang: () => import('./lamiang.js'), 'gunungan-biru': () => import('./gunungan-biru.js'), 'lentera-ramadhan': () => import('./lentera-ramadhan.js'), 'gerbang-bulan': () => import('./gerbang-bulan.js'), 'kaligrafi-arab': () => import('./kaligrafi-arab.js'), 'amplop-renda': () => import('./amplop-renda.js'), 'malam-henna': () => import('./malam-henna.js') };
const FONTS = { truntum: ['charmonman-bold', 'overlock-regular'], priangan: ['elsie-swash-black', 'proza-libre-regular'], suntiang: ['kurale', 'rosario-regular'], 'palang-pintu': ['milonga', 'rambla-regular'], walasuji: ['fondamento', 'gudea-regular'], 'rwa-bhineda': ['yatra-one', 'mukta-regular'], 'ragi-hotang': ['amarante', 'istokweb-regular'], lamiang: ['spirax', 'hind-regular'], 'gunungan-biru': ['im-fell-great-primer-italic', 'rosario-regular'], 'lentera-ramadhan': ['aref-ruqaa-bold', 'aksara-sans-regular'], 'gerbang-bulan': ['viaoda-libre', 'alegreya-sans-regular'], 'kaligrafi-arab': ['aksara-khat-tebal', 'aksara-khat'], 'amplop-renda': ['renda-naskh', 'changa-arab-tebal', 'instrument-serif'], 'malam-henna': ['renda-naskh', 'aref-ruqaa-arabic-bold', 'instrument-serif'] };
let design = null;
export let dressWish = null;

export async function loadStyle(templateId) {
  const sheets = ['/src/gulir.css', `/src/${templateId}.css`].map(href => new Promise(done => { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = href; link.onload = link.onerror = done; document.head.append(link); }));
  FONTS[templateId]?.forEach(name => { const link = document.createElement('link'); Object.assign(link, { rel: 'preload', as: 'font', type: 'font/woff2', href: `/assets/fonts/${name}.woff2`, crossOrigin: 'anonymous' }); document.head.append(link); });
  [design] = await Promise.all([DESIGNS[templateId]().then(module => module.desain), ...sheets]);
  dressWish = design.dressWish || null;
}

/** Which sections an invitation has, in order. */
export function bagianDari(data) {
  const s = data.sections;
  return ['pembuka', 'mempelai', ...(s.story && data.story.length ? ['cerita'] : []), ...(s.gallery && data.gallery.length ? ['galeri'] : []), ...(s.countdown || s.calendar ? ['hitung'] : []), 'acara', ...(s.rsvp || s.wishes ? ['hadir'] : []), ...(s.gifts && data.accounts.length ? ['hadiah'] : []), ...(s.wishes ? ['ucapan'] : []), ...(s.closing ? ['penutup'] : [])];
}

/**
 * The tools a design arranges its pieces with. One piece of the drawing: `x` is its centre and `w` its width in hundredths of the page width; `b` or `t`
 * measures from the bottom or the top in the same unit. `masuk` is how it enters, `gerak` how it lives on,
 * and `setelah` names the piece it rests on or hangs from: that one always comes first.
 */
// How wide a name is, counted in ordinary letters: m and w take more room, i and l less. A long name gets smaller letters instead of leaving its place.
const lebar = text => [...text].reduce((sum, letter) => sum + (/[mw]/i.test(letter) ? 1.6 : /[iljt' .,]/.test(letter) ? .6 : 1), 0).toFixed(1);
// A long name of several words may take two lines on a cover that has the room; --kata is the widest line of its best split.
const duaBaris = name => { const words = name.trim().split(/\s+/); return Math.min(...words.map((_, i) => Math.max(...[words.slice(0, i + 1), words.slice(i + 1)].map(part => +lebar(part.join(' ')))))); };
const namaSampul = name => `<span class="gl-nama-baris"${/\S\s+\S/.test(name.trim()) && lebar(name) > 10 ? ' data-dua' : ''} style="--huruf:${lebar(name)};--kata:${duaBaris(name)}">${esc(name)}</span>`;

export function alatDari(folder, atlas) {
  const k = (name, { x = 50, b, t, w = 20, masuk = 'batik', gerak = '', saat, setelah, lama, cermin = false, putar = 0, lapis = 0, cls = '', segera = false, ikut, isi = '' } = {}) => {
    const [width, height] = atlas[name];
    const style = [`--x:${x}`, `--w:${w}`, `--r:${width}/${height}`, b !== undefined && `--b:${b}`, t !== undefined && `--t:${t}`, putar && `--putar:${putar}deg`, lapis && `--lapis:${lapis}`].filter(Boolean).join(';');
    return `<span class="k k-${name}${b === undefined && t === undefined ? ' k-alir' : ''}${cermin ? ' k-cermin' : ''}${cls ? ` ${cls}` : ''}" style="${style}" data-masuk="${masuk}"${gerak ? ` data-gerak="${gerak}"` : ''}${saat !== undefined ? ` data-saat="${saat}"` : ''}${lama ? ` data-lama="${lama}"` : ''}${setelah ? ` data-setelah="${setelah}"` : ''}${ikut ? ` data-ikut="${ikut}"` : ''}><span class="k-gerak"><span class="k-isi">${isi}<img src="${folder}${name}.webp" alt="" width="${width}" height="${height}"${segera ? '' : ' loading="lazy"'} decoding="async"/></span></span></span>`;
  };
  return {
    k,
    hias: (cls, ...isi) => `<div class="gl-hias ${cls}" aria-hidden="true">${isi.join('')}</div>`,
    bunga: (name, x, at, w, more = {}) => k(name, { x, w, masuk: 'mekar', gerak: 'ayun', ...at, ...more }),
    // A bird that flies in along a curve, folds its wings and perches. `dari` is the side it comes from, and `jenis` is
    // another animal of the design: it needs the same pictures, but may fly with its folded wings as the second pose.
    burung: ({ x, b, t, w = 15, dari = 1, saat, setelah, menoleh = false, jenis = 'burung' }) => `<span class="k k-burung${dari > 0 ? '' : ' k-cermin'}" style="--x:${x};${b !== undefined ? `--b:${b}` : `--t:${t}`};--w:${w};--r:1" data-masuk="terbang"${saat !== undefined ? ` data-saat="${saat}"` : ''}${setelah ? ` data-setelah="${setelah}"` : ''}><span class="k-gerak"><span class="k-isi">${[['naik', ''], ['turun', ''], [menoleh ? 'kiri' : 'kanan', ' data-hinggap']].map(([pose, on]) => `<img src="${folder}${jenis}-${pose === 'turun' && jenis !== 'burung' ? 'kanan' : pose}.webp" alt="" class="burung-${pose}"${on} loading="lazy" decoding="async"/>`).join('')}</span></span></span>`,
  };
}

export function markup(args) {
  if (design.markup) return design.markup(args);
  const { data, icon, guest, demo } = args;
  // An arrangement that depends on the invitation itself is a function of it.
  const { kata, latar } = design, hiasan = typeof design.hiasan === 'function' ? design.hiasan(data) : design.hiasan, keys = bagianDari(data), zone = data.timeZone, s = data.sections;
  const ui = kata.ui || {}, fmtDate = design.tanggal || formatDate, fmtTime = design.waktu || formatTime, tzLabel = design.zonaWaktu ? design.zonaWaktu(data.timeZoneLabel) : data.timeZoneLabel;
  const dirAttr = design.arah ? ` dir="${esc(design.arah)}"${design.bahasa ? ` lang="${esc(design.bahasa)}"` : ''}` : '';
  const [lblTanggal, lblWaktu, lblTempat] = ui.fakta || ['Tanggal', 'Waktu', 'Tempat'];
  const paragraph = value => esc(value).replace(/\n/g, '<br>'), judul = (id, text) => `<h2 id="${id}" data-masuk="tulis">${esc(text)}</h2>`, baris = (html, tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-masuk="naik">${html}</${tag}>`;
  const bagian = (key, body, { id = '', label = '', cls = '' } = {}) => `<section class="gl-bagian gl-${key}${cls ? ` ${cls}` : ''}" data-bagian="${key}"${id ? ` id="${id}"` : ''}${label ? ` aria-labelledby="${label}"` : ''}>${body}</section>`;
  const frame = (name, place, src, alt, style = '', crop = '') => src ? hiasan.bingkai(name, `<span class="gl-foto"${style ? ` style="${style}"` : ''}><img data-tempat="${place}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"${crop ? ` style="${crop}"` : ''}/></span>`) : '';
  // Words such as “pasangan-pasangan” stay on one line.
  const utuh = html => html.replace(/[^\s<>]+-[^\s<>]+/g, '<span class="gl-utuh">$&</span>');
  const [, words, source] = (data.quote || '').match(/^([^]*\S)\s*\(([^()]*)\)\s*$/) || [0, data.quote || '', ''];
  const parts = {
    pembuka: () => bagian('pembuka', `<div class="gl-panggung">${hiasan.pembuka()}<div class="gl-sambut"><div>${hiasan.salam || ''}${judul('gl-sambut', typeof kata.sambut === 'function' ? kata.sambut(data) : kata.sambut)}${baris(`${esc(fmtDate(data.date, zone))}${data.location ? `<br>${esc(data.location)}` : ''}`, 'p', 'gl-tanggal')}</div></div>${data.quote ? `<div class="gl-ayat" data-saat=".52"><div>${hiasan.ayat || ''}<blockquote>${utuh(paragraph(words))}</blockquote>${source ? `<cite>${esc(source)}</cite>` : ''}</div></div>` : ''}<p class="gl-petunjuk" aria-hidden="true">${icon('down')}${esc(ui.geser ?? 'Geser ke atas')}</p></div>`, { label: 'gl-sambut', cls: data.quote ? '' : 'gl-tanpa-ayat' }),
    mempelai: () => bagian('mempelai', `${hiasan.atap || ''}<div class="gl-isi">${data.introduction ? baris(paragraph(data.introduction), 'p', 'gl-pengantar') : ''}${s.couplePhoto && data.couplePhoto ? frame('berdua', 'berdua', data.couplePhoto, `Foto ${data.couple.map(p => p.name).join(' dan ')}`, '', cropStyle(data.coupleCrop)) : ''}${data.couple.map((p, i) => `<div class="gl-orang gl-orang-${i}">${frame(i ? 'kedua' : 'pertama', `potret-${i}`, p.portrait?.src, `Potret ${p.name}`, portraitStyle(normalizePortrait(p.portrait, i, true)))}<h2 data-masuk="tulis"${p.fullName.length > 24 ? ` style="--muat:${Math.max(.6, 24 / p.fullName.length).toFixed(2)}"` : ''}>${esc(p.fullName)}</h2>${hiasan.bawahNama?.(p, i) || ''}${baris(paragraph(p.family))}</div>${i ? '' : `${hiasan.dan || ''}<p class="gl-dan" data-masuk="tulis" aria-hidden="true">${ui.dan ? esc(ui.dan) : '&amp;'}</p>`}`).join('')}</div>${hiasan.kaki?.mempelai || ''}`, { id: 'mempelai' }),
    cerita: () => bagian('cerita', `<div class="gl-isi">${judul('gl-cerita', kata.cerita)}${hiasan.atasCerita?.(data.story) || ''}<ol class="gl-babak">${data.story.map((item, i) => `<li>${hiasan.ranting(i)}<article class="gl-kartu" data-masuk="kartu">${item.photo ? `<span class="gl-foto-babak"><img data-tempat="cerita-${i}" style="${cropStyle(item)}" src="${esc(item.photo)}" alt="" loading="lazy" decoding="async"/></span>` : ''}${item.year ? `<span class="gl-tahun">${esc(design.tahun ? design.tahun(item.year) : item.year)}</span>` : ''}<h3>${esc(item.title)}</h3><p>${paragraph(item.text)}</p></article></li>`).join('')}</ol></div>${hiasan.kaki?.cerita || ''}`, { label: 'gl-cerita' }),
    galeri: () => { const many = data.gallery.length > 1; return bagian('galeri', `<div class="gl-isi">${judul('gl-galeri', kata.galeri)}</div><div class="gl-layar" id="gl-layar" role="group" aria-roledescription="korsel" aria-label="Foto kami">${hiasan.layar || ''}<div class="gl-slide-wadah">${data.gallery.map((g, i) => `<button type="button" class="gl-slide" data-gallery="${i}" aria-label="Perbesar foto ${i + 1}: ${esc(g.alt)}"${i ? ' inert' : ' data-aktif'}><img data-tempat="galeri-${i}" style="${cropStyle(g)}" src="${esc(g.src)}" alt="${esc(g.alt)}"${i > 1 ? ' loading="lazy"' : ''} decoding="async"/></button>`).join('')}</div>${many ? `<button type="button" class="gl-jeda" aria-pressed="false" aria-label="Hentikan pergantian foto">${icon('pause')}</button>` : ''}</div><div class="gl-isi">${many ? `<div class="gl-kecil" aria-label="Pilih foto">${data.gallery.map((g, i) => `<button type="button" data-ke="${i}" aria-label="Tampilkan foto ${i + 1}"${i ? '' : ' aria-current="true"'}><img data-tempat="galeri-${i}" style="${cropStyle(g)}" src="${esc(g.src)}" alt="" loading="lazy" decoding="async"/><i></i></button>`).join('')}</div>` : ''}<p class="gl-keterangan" aria-live="off">${esc(data.gallery[0].caption)}</p>${demo ? `<p class="gl-catatan">${esc(ui.catatanFoto ?? 'Foto contoh, nanti diganti dengan foto kalian.')}</p>` : ''}</div>${hiasan.kaki?.galeri || ''}`, { id: 'galeri', label: 'gl-galeri' }); },
    hitung: () => bagian('hitung', `${hiasan.hitung || ''}<div class="gl-isi">${judul('gl-hitung', kata.hitung)}${s.countdown ? `${hiasan.angka || ''}<div class="countdown gl-angka" role="timer" aria-label="Hitung mundur menuju pernikahan">${(ui.unitHitung || [['days', 'hari'], ['hours', 'jam'], ['minutes', 'menit'], ['seconds', 'detik']]).map(([u, l]) => `<div data-masuk="naik"><span data-count="${u}">00</span><small>${esc(l)}</small></div>`).join('')}</div><p id="countdown-ended" class="countdown-ended" hidden>${esc(ui.tibaHitung ?? 'Hari bahagia telah tiba. Terima kasih atas doa dan kasih sayangmu.')}</p>` : ''}${baris(`${esc(fmtDate(data.date, zone))}`, 'p', 'gl-tanggal')}${s.calendar ? `<p data-masuk="naik"><button type="button" class="gl-tombol" id="save-calendar">${icon('calendar')}${esc(ui.simpanKalender ?? 'Simpan ke kalender')}</button></p>` : ''}</div>`, { label: 'gl-hitung' }),
    acara: () => bagian('acara', data.events.map((e, i) => { const place = encodeURIComponent(e.mapQuery || `${e.venue} ${e.address}`); return `<div class="gl-satu-acara">${hiasan.acara(i)}<div class="gl-isi"><h2 id="gl-acara-${i}" data-masuk="tulis">${esc(e.title)}</h2><dl class="gl-fakta"><div data-masuk="naik"><dt>${esc(lblTanggal)}</dt><dd>${esc(fmtDate(e.start, zone))}</dd></div><div data-masuk="naik"><dt>${esc(lblWaktu)}</dt><dd>${esc(fmtTime(e.start, zone))}–${esc(fmtTime(e.end, zone))} ${esc(tzLabel)}</dd></div><div data-masuk="naik"><dt>${esc(lblTempat)}</dt><dd><b>${esc(e.venue)}</b>${e.address ? `<br>${esc(e.address)}` : ''}</dd></div></dl><p data-masuk="naik"><a class="gl-tombol" href="https://www.google.com/maps/search/?api=1&query=${place}" target="_blank" rel="noopener noreferrer">${icon('pin')}${esc(ui.bukaPeta ?? 'Buka peta')}</a></p>${s.map && e.mapEmbed ? `<details class="gl-peta"><summary>${esc(ui.lihatPeta ?? 'Lihat peta di sini')}</summary><iframe src="${esc(e.mapEmbed)}" title="Peta ${esc(e.title)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></details>` : ''}${demo && !i ? `<p class="gl-catatan">${esc(ui.catatanAcara ?? 'Tanggal dan tempat ini hanya contoh.')}</p>` : ''}</div>${hiasan.bawahAcara?.(i) || ''}</div>`; }).join('') + (hiasan.kaki?.acara || ''), { id: 'acara', label: 'gl-acara-0' }),
    hadir: () => bagian('hadir', `<div class="gl-isi">${hiasan.hadir || ''}${judul('rsvp-title', kata.hadir[0])}${baris(esc(kata.hadir[1]))}<form id="rsvp-form" class="gl-kertas" data-masuk="kartu"><h3 class="gl-senyap">${esc(ui.konfirmasi ?? 'Konfirmasi kehadiran')}</h3><div class="demo-notice"><p>${esc(ui.catatanForm ?? 'Formulir contoh. Data hanya tersimpan di browser ini dan tidak dikirim ke pasangan.')}</p></div>
      <div class="field"><label for="name">${esc(ui.namaLengkap ?? 'Nama lengkap')}</label><input id="name" name="name" autocomplete="name" maxlength="100" required value="${guest === data.defaultGuest ? '' : esc(guest)}"/></div>
      <div class="field"><label for="attendance">${esc(ui.tanyaHadir ?? 'Apakah kamu bisa datang?')}</label><select id="attendance" name="attendance" required><option value="" disabled selected>${esc(ui.pilihHadir ?? 'Pilih jawaban')}</option><option value="yes">${esc(ui.yaHadir ?? 'Ya, saya datang')}</option><option value="no">${esc(ui.tidakHadir ?? 'Maaf, saya belum bisa datang')}</option><option value="maybe">${esc(ui.mungkinHadir ?? 'Saya belum bisa memastikan')}</option></select></div>
      <div class="field" id="guest-count-field" hidden><label for="guest-count">${esc(ui.jumlahTamu ?? 'Jumlah yang datang, termasuk kamu')}</label><select id="guest-count" name="guests" disabled>${[1, 2, 3, 4, 5].map(n => `<option value="${n}">${esc(ui.orang ? ui.orang(n) : `${n} orang`)}</option>`).join('')}</select></div>
      <div class="field"><label for="message">${esc(ui.labelPesan ?? 'Ucapan dan doa')} <small>${esc(ui.opsionalPesan ?? '(boleh dikosongkan)')}</small></label><textarea id="message" name="message" rows="3" maxlength="1000"></textarea>${hiasan.bantuUcapan || ''}</div>
      <button class="gl-tombol" type="submit"><span>${esc(ui.simpanContoh ?? 'Simpan Konfirmasi Contoh')}</span></button><p class="form-feedback" id="form-feedback" role="status" aria-live="polite" tabindex="-1"></p></form></div>${hiasan.bawahHadir || ''}${keys.includes('hadiah') ? '' : hiasan.kaki?.hadiah || ''}`, { id: 'rsvp', label: 'rsvp-title' }),
    hadiah: () => bagian('hadiah', `<div class="gl-isi">${hiasan.hadiah || ''}${judul('gift-title', kata.hadiah)}${data.giftIntro ? baris(paragraph(data.giftIntro)) : ''}<div class="gl-rekening">${data.accounts.map(a => `<article class="gl-kertas" data-masuk="kartu">${bankLogo(a.bank)}<h3${bankLogo(a.bank) ? ' class="gl-senyap"' : ''}>${esc(a.bank)}</h3><p class="gl-nomor">${esc(a.number)}</p><p>${esc(ui.atasNama ?? 'a.n.')} ${esc(a.holder)}</p>${a.qr ? `<img class="gl-qr" src="${esc(a.qr)}" alt="QR rekening ${esc(a.holder)}" loading="lazy" width="165" height="165"/>` : ''}<button type="button" class="gl-tombol" data-copy-account="${esc(a.number)}">${icon('copy')}${esc(ui.salinNomor ?? 'Salin nomor')}</button></article>`).join('')}</div></div>${hiasan.kaki?.hadiah || ''}`, { id: 'hadiah', label: 'gift-title' }),
    ucapan: () => bagian('ucapan', `${hiasan.atasUcapan || ''}<div class="gl-isi">${judul('gl-ucapan', kata.ucapan[0])}${baris(esc(kata.ucapan[1]))}${hiasan.kainAtas || ''}<div class="gl-kain" id="gl-kain" aria-hidden="true"></div><div class="wishes-section gl-daftar"><div id="wishes-list" tabindex="0" role="region" aria-label="Daftar ucapan"></div><p class="subtle-note">${esc(ui.catatanUcapan ?? 'Ucapan contoh hanya terlihat di browser ini.')}</p><button type="button" class="gl-tautan clear-demo" id="clear-demo" hidden>${esc(ui.hapusContoh ?? 'Hapus data contoh di browser ini')}</button></div></div>${hiasan.kaki?.ucapan || ''}`, { label: 'gl-ucapan' }),
    penutup: () => bagian('penutup', `<div class="gl-isi">${judul('gl-penutup', kata.penutup)}${data.closingText ? baris(paragraph(data.closingText)) : ''}${design.namaPenutup ? design.namaPenutup(data, lebar) : `<p class="gl-nama" style="--huruf:${Math.max(...data.couple.flatMap(p => p.name.split(/\s+/)).map(lebar))}" data-masuk="naik">${data.couple.map(p => esc(p.name)).join(' <i>&amp;</i> ')}</p>`}${baris(`<a class="gl-tautan" href="#cover">${esc(ui.ulangi ?? 'Ulangi dari awal')}</a>`)}</div>${hiasan.penutup || ''}`, { label: 'gl-penutup' }),
  };
  // Sections that share one evening share one sky, which stays put while they pass.
  const grouped = []; for (const key of keys) { const sky = latar[key] || '', last = grouped.at(-1); if (last && last.sky === sky && sky.startsWith('<')) last.keys.push(key); else grouped.push({ sky, keys: [key] }); }
  const body = grouped.map(({ sky, keys: inside }) => sky.startsWith('<') ? `<div class="gl-langit"><div class="gl-langit-latar" aria-hidden="true">${sky}</div>${inside.map(key => parts[key]()).join('')}</div>` : parts[inside[0]]()).join('');
  return `<main class="gl"${dirAttr}><section class="gl-sampul cover" id="cover" aria-labelledby="cover-title">${hiasan.sampul({ photo: data.coverPhoto })}<div class="cover-content"><p class="gl-kecil-atas">${esc(ui.kecilAtas ?? 'Undangan pernikahan')}</p><h1 id="cover-title">${design.judulSampul ? design.judulSampul(data, namaSampul) : `${namaSampul(data.couple[0].name)}<span class="gl-nama-dan">&amp;</span>${namaSampul(data.couple[1].name)}`}</h1><p class="gl-tamu">${esc(ui.kepada ?? 'Kepada')}<strong id="guest-name">${esc(guest)}</strong></p><button type="button" class="gl-tombol" id="open-invitation"><span>${esc(kata.buka)}</span></button></div></section>
    <div id="invitation-content" hidden>${body}</div></main>`;
}

const GAP = 130; // the least time between two pieces that come into view together
export function start(args) {
  if (design.start) return design.start(args);
  const { data, template, reduced, quiet = false } = args;
  const page = document.querySelector('.gl'), cover = page.querySelector('.gl-sampul'), content = document.querySelector('#invitation-content'), stage = page.querySelector('.gl-panggung'), opening = page.querySelector('.gl-pembuka');
  const sections = [...content.querySelectorAll('.gl-bagian')], links = [...document.querySelectorAll('.mobile-nav a')], still = () => reduced.matches || quiet;
  let opened = false, closed = false, wishes = 0, shownWishes = 0; document.body.dataset.gulir = '';
  document.documentElement.classList.add('gulir');

  // ---- pieces coming in, one after another. A design may bring its own way of drawing them (`gambar`), which needs no companions.
  const draw = design.gambar || batik, ready = design.gambar ? null : prepare;
  let last = 0; const waiting = new WeakSet(), entered = new WeakSet();
  const rest = ms => new Promise(done => setTimeout(done, ms)), slot = (now = performance.now()) => { const at = Math.max(now, last + GAP); last = at; return at - now; };
  // Nothing floats: a piece waits for the one it rests on. `queue` has already sent that one ahead.
  const under = el => el.dataset.setelah && el.parentElement.querySelector(el.dataset.setelah);
  const support = async el => {
    const base = under(el); if (!base || base.classList.contains('jadi')) { if (base) await rest(slot()); return; }
    const drawn = base.dataset.masuk === 'batik' ? 'jadi' : 'data-ada', there = () => base.classList.contains('jadi') || base.hasAttribute(drawn);
    if (!there()) await new Promise(done => new MutationObserver((_, self) => { if (there()) { self.disconnect(); done(); } }).observe(base, { attributeFilter: ['class', 'data-ada'] }));
    await rest(drawn === 'jadi' ? 0 : 620); await rest(slot());
  };
  const enter = async el => {
    if (entered.has(el)) return; entered.add(el); const way = el.dataset.masuk; if (!still()) await support(el); el.dataset.ada = '';
    if (still()) { el.classList.add('jadi'); return; }
    if (way === 'batik') { const holder = el.querySelector('.k-isi'); void draw(holder, holder.querySelector(':scope > img'), Number(el.dataset.lama) || undefined).then(() => el.classList.add('jadi')); }
    else setTimeout(() => el.classList.add('jadi'), Number(el.dataset.lama) || (way === 'terbang' ? 2600 : 1700));
  };
  const queue = (el, now = performance.now()) => {
    if (waiting.has(el)) return; waiting.add(el);
    if (el.getBoundingClientRect().bottom < -40 && !el.closest('.gl-panggung')) { el.classList.add('langsung'); el.dataset.ada = ''; entered.add(el); el.classList.add('jadi'); return; }
    const base = !still() && under(el); if (base) { watch.unobserve(base); queue(base, now); void enter(el); return; }
    setTimeout(() => enter(el), still() ? 0 : slot(now));
  };
  const watch = new IntersectionObserver(list => list.filter(e => e.isIntersecting).sort((a, b) => a.target.compareDocumentPosition(b.target) & 4 ? -1 : 1).forEach(e => { watch.unobserve(e.target); queue(e.target); }), { rootMargin: '0px 0px -11% 0px', threshold: .18 });
  // Outlines and timings are fetched one screen ahead, so a piece never waits for the network in view.
  const near = new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; near.unobserve(e.target); const image = e.target.querySelector('.k-isi > img'); image.loading = 'eager'; if (ready && e.target.dataset.masuk === 'batik') ready(image.src).catch(() => {}); }), { rootMargin: '90% 0px' });
  const alive = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('tampak', e.isIntersecting)), { rootMargin: '15% 0px' });
  const pieces = scope => [...scope.querySelectorAll('[data-masuk]')], timed = opening ? [...opening.querySelectorAll('[data-saat]')].map(el => ({ el, at: Number(el.dataset.saat) })) : [];

  // ---- the scroll itself: only transforms and opacity follow it
  let frame = 0, current = ''; const spoken = Boolean(data.quote);
  const follow = () => {
    frame = 0; const height = innerHeight;
    if (opening && opened) {
      const box = opening.getBoundingClientRect(), p = Math.max(0, Math.min(1, -box.top / Math.max(1, box.height - height)));
      if (box.bottom > -50) { stage.style.setProperty('--p', p.toFixed(4)); for (const item of timed) if (p >= item.at && !item.done) { item.done = true; if (item.el.dataset.masuk) queue(item.el); } const veil = spoken ? Math.max(0, Math.min(1, (p - .5) / .16)) : 0; stage.style.setProperty('--tirai', veil.toFixed(3)); stage.toggleAttribute('data-ayat', spoken && p > .5); stage.toggleAttribute('data-bergerak', p > .015); }
    }
    if (opened && innerHeight + scrollY > document.documentElement.scrollHeight - 60) pieces(sections.at(-1)).forEach(el => { if (!waiting.has(el)) { watch.unobserve(el); queue(el); } });
    let now = sections[0]; for (const el of sections) if (el.getBoundingClientRect().top < height * .45) now = el;
    if (now && now.dataset.bagian !== current) { current = now.dataset.bagian; const id = { mempelai: 'mempelai', cerita: 'mempelai', galeri: 'galeri', hitung: 'acara', acara: 'acara', hadir: 'rsvp', ucapan: 'rsvp' }[current]; links.forEach(a => { const on = a.hash === `#${id}`; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); }); document.body.dataset.bagian = current; document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(now).getPropertyValue('--dasar').trim() || '#f5eedb'); }
  };
  const scroll = () => { frame ||= requestAnimationFrame(follow); };
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll);

  // ---- one big photo that changes by itself
  const screen = page.querySelector('.gl-layar'), slides = [...page.querySelectorAll('.gl-slide')]; let slide = 0, timer = 0, playing = !still(), inView = false, held = false;
  const HOLD = 4600, thumbs = [...page.querySelectorAll('.gl-kecil button')], caption = page.querySelector('.gl-keterangan'), pause = page.querySelector('.gl-jeda');
  function plan() { clearTimeout(timer); const run = playing && inView && !held && slides.length > 1 && !document.hidden && !document.body.classList.contains('dialog-open'); screen?.toggleAttribute('data-jalan', run); if (run) timer = setTimeout(() => turn(slide + 1), HOLD); }
  async function turn(to, by = 1) {
    to = (to + slides.length) % slides.length; if (to === slide) { plan(); return; } const from = slides[slide], next = slides[to], image = next.querySelector('img'); image.loading = 'eager';
    try { await Promise.race([image.decode(), new Promise(done => setTimeout(done, 2500))]); } catch {}
    slides.forEach(el => { el.removeAttribute('data-keluar'); el.toggleAttribute('data-aktif', el === next); el.inert = el !== next; }); from.setAttribute('data-keluar', ''); screen.style.setProperty('--arah', by); slide = to;
    thumbs.forEach((el, i) => i === to ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current')); const row = thumbs[to]?.parentElement; if (row) row.scrollTo({ left: thumbs[to].offsetLeft - (row.clientWidth - thumbs[to].offsetWidth) / 2, behavior: still() ? 'instant' : 'smooth' });
    if (caption) { caption.style.opacity = 0; setTimeout(() => { caption.textContent = data.gallery[to].caption; caption.style.opacity = 1; }, 260); } const after = slides[(to + 1) % slides.length].querySelector('img'); after.loading = 'eager'; plan();
  }
  if (screen) {
    const showPlaying = () => { pause?.setAttribute('aria-pressed', String(!playing)); pause?.setAttribute('aria-label', playing ? 'Hentikan pergantian foto' : 'Jalankan pergantian foto'); };
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; plan(); }, { threshold: .35 }).observe(screen); showPlaying();
    pause?.addEventListener('click', () => { playing = !playing; showPlaying(); plan(); });
    thumbs.forEach(el => el.addEventListener('click', () => turn(Number(el.dataset.ke), Number(el.dataset.ke) < slide ? -1 : 1)));
    let from = null, moved = false; const wrap = screen.querySelector('.gl-slide-wadah');
    wrap.addEventListener('pointerdown', event => { from = { x: event.clientX, y: event.clientY }; moved = false; held = true; plan(); });
    const release = event => { if (!from) return; const x = event.clientX - from.x, y = event.clientY - from.y; from = null; held = false; if (event.type === 'pointerup' && Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.3) { moved = true; turn(slide + (x < 0 ? 1 : -1), x < 0 ? 1 : -1); } else plan(); };
    addEventListener('pointerup', release); addEventListener('pointercancel', release); wrap.addEventListener('dragstart', event => event.preventDefault());
    // A swipe turns the photo; it must not also open it.
    wrap.addEventListener('click', event => { if (moved) { event.stopPropagation(); event.preventDefault(); moved = false; } }, true);
    document.addEventListener('visibilitychange', plan); document.querySelector('#gallery-dialog')?.addEventListener('close', () => setTimeout(plan)); slides.forEach(el => el.addEventListener('click', () => setTimeout(plan)));
  }

  // ---- pieces that move along with a number of the countdown
  for (const el of page.querySelectorAll('[data-ikut]')) {
    const number = page.querySelector(`[data-count="${el.dataset.ikut}"]`), body = el.querySelector('.k-isi'); let before = number?.textContent;
    if (number) new MutationObserver(() => { if (number.textContent === before) return; before = number.textContent; if (still() || !el.classList.contains('jadi') || !el.closest('.tampak')) return; if (design.pukul) design.pukul(el, body); else body.animate([0, 3.2, -2.8, 2.2, -1.6, .8, 0].map(turn => ({ transform: `rotate(${turn}deg)` })), { duration: 620, easing: 'ease-out' }); }).observe(number, { childList: true, characterData: true, subtree: true });
  }

  // ---- every wish adds one flower to the cloth
  const cloth = page.querySelector('#gl-kain'); let clothSeen = false;
  const bloom = () => { if (!cloth) return; const { kolom, baris, bunga, batas = kolom * 9 } = design.kain, many = Math.min(batas, Math.max(kolom * baris, Math.ceil((wishes + 1) / kolom) * kolom)); while (cloth.children.length < many) cloth.insertAdjacentHTML('beforeend', typeof bunga === 'function' ? bunga(cloth.children.length) : bunga); if (!clothSeen) return; const lit = Math.min(many, wishes); [...cloth.children].forEach((el, i) => { const on = i < lit; if (on && !el.hasAttribute('data-mekar')) el.style.setProperty('--tunda', `${still() ? 0 : Math.max(0, i - shownWishes) * 170}ms`); el.toggleAttribute('data-mekar', on); }); shownWishes = lit; };
  if (cloth) new IntersectionObserver(([e], self) => { if (e.isIntersecting) { clothSeen = true; bloom(); self.disconnect(); } }, { threshold: .3 }).observe(cloth);

  // ---- the cover draws itself, the canting writes the names
  const lines = [...cover.querySelectorAll('.gl-nama-baris, .gl-nama-dan')], canting = cover.querySelector('.gl-canting');
  const write = async () => {
    const box = cover.getBoundingClientRect(); let at = 0;
    for (const el of lines) {
      const range = document.createRange(); range.selectNodeContents(el); const rect = range.getBoundingClientRect(), time = Math.max(380, rect.width * 5.2), y = rect.top - box.top + rect.height * .7;
      el.style.setProperty('--lama', `${time}ms`); el.style.setProperty('--tunda', `${at}ms`); el.dataset.ada = '';
      if (canting) { const step = Array.from({ length: 13 }, (_, i) => ({ transform: `translate(${(rect.left - box.left + rect.width * i / 12).toFixed(1)}px,${(y - Math.abs(Math.sin(i * 1.7)) * rect.height * .34).toFixed(1)}px)`, opacity: 1 })); if (!at) canting.style.transform = step[0].transform; canting.animate(step, { duration: time, delay: at, fill: 'forwards', easing: 'linear' }); }
      at += time + 90;
    }
    canting?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: at, fill: 'forwards' });
    return at;
  };
  const drawCover = async () => {
    await Promise.race([document.fonts.ready, new Promise(done => setTimeout(done, 2500))]);
    const parts = pieces(cover); if (still()) { parts.forEach(el => { waiting.add(el); enter(el); }); cover.dataset.siap = ''; lines.forEach(el => { el.dataset.ada = ''; }); return; }
    parts.forEach(el => queue(el)); await new Promise(done => setTimeout(done, design.tundaNama || 900)); const time = await write(); setTimeout(() => { cover.dataset.siap = ''; }, Math.min(time * .55, 1500));
  };
  void drawCover(); cover.classList.add('tampak'); design.hidup?.(page, { diam: still, data });

  const reveal = () => {
    // Without motion there is nothing to wait for: everything is simply there.
    if (still()) pieces(content).forEach(el => { waiting.add(el); enter(el); });
    opening && pieces(opening).filter(el => !el.dataset.saat).forEach(el => queue(el));
    sections.forEach(section => { alive.observe(section); if (section !== opening && !still()) pieces(section).forEach(el => watch.observe(el)); }); page.querySelectorAll('#invitation-content [data-masuk]:has(.k-isi > img)').forEach(el => near.observe(el)); follow();
  };
  // How long the cover takes to open; the first pieces behind it start a little before it is gone, or when the design says so.
  // A design whose opening is a film returns a promise from `buka` and sets `tundaIsi` to 'film': the guest may also skip it.
  const OPENING = design.lamaBuka || 1500;
  const leave = async () => { closed = true; cover.inert = true; cover.dataset.buka = ''; const film = still() ? null : design.buka?.(cover); await (film?.then ? film : new Promise(done => setTimeout(done, still() ? 0 : OPENING))); if (closed) cover.dataset.tutup = ''; };
  return {
    async open(target) {
      const first = !opened, el = target === '#invitation-content' ? opening : document.querySelector(target);
      if (target === '#cover') { closed = false; cover.inert = false; content.hidden = true; for (const key of ['buka', 'tutup']) delete cover.dataset[key]; design.tutup?.(cover); window.scrollTo(0, 0); cover.querySelector('#open-invitation').focus({ preventScroll: true }); document.body.classList.remove('invitation-open'); document.querySelector('.mobile-nav').hidden = true; return; }
      opened = true; page.dataset.open = ''; content.hidden = false; document.body.classList.add('invitation-open'); document.querySelector('.mobile-nav').hidden = false; const wasOnCover = !closed;
      if (wasOnCover) { window.scrollTo(0, 0); const left = leave(); if (first) { if (design.tundaIsi === 'film' && !still()) void left.then(reveal); else setTimeout(reveal, still() ? 0 : design.tundaIsi ?? OPENING - 1080); } }
      if (el && el !== opening) requestAnimationFrame(() => el.scrollIntoView({ behavior: still() || wasOnCover ? 'instant' : 'smooth' })); else if (el && !wasOnCover) window.scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' });
      const heading = el?.querySelector('h2'); if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    },
    wishes(count) { wishes = count; bloom(); },
  };
}
