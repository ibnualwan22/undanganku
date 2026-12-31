// Satu Kain: one batik cloth that is finished in one night. The invitation of an event, not of a couple.
// Every picture is drawn like in Truntum (batik.js): the line first, then the dye. Around that the page has its own
// moments: the dye that climbs over the cover, a tree that grows, photos that soak in, a cloth that rolls out towards
// a star, a number that fills with flowers, and fireworks made of motif.
import { ATLAS, JALUR } from './satu-kain-atlas.js';
import { batik, prepare } from './batik.js';
import { cropStyle } from './portraits.js';
import { judulHelat, punyaLogo, waktuHelat } from './helat.js';
import { countdownTo, createCalendar, escapeHTML, getGuest } from './utils.js';
import { createMusic } from './music.js';
import { isPreview, studio } from './load-invitation.js';

const ASET = '/assets/satu-kain/', esc = value => escapeHTML(String(value ?? '').replace(/'/g, '’')), wait = ms => new Promise(done => setTimeout(done, ms)), clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const quick = value => 1 - (1 - value) ** 3, even = value => value * value * (3 - 2 * value);

// ---- the road of the fifth part: the same curve that tools/satu-kain/kemas.py draws. `s` runs from the star (0) to the front (1).
const UJUNG = .085, tengah = s => (390 + 205 * Math.sin(2.55 * Math.PI * s ** .62 + .35) * s ** .72 * (1 - .35 * s)) / 780, LEBAR = 690 / 780, RUPA = 918 / 780;
/** Flowers stand beside the cloth, clear of its edge over their whole height. */
export const TEPI = [.93, .72, .55, .42, .32, .25, .19].flatMap(s => [-1, 1].map(side => {
  const tall = .37 * s, half = tall * .435, edges = Array.from({ length: 24 }, (_, i) => { const at = Math.max(UJUNG, s + .01 - tall / RUPA * i / 23); return tengah(at) + side * LEBAR * at / 2; }), x = side < 0 ? Math.min(...edges) - half * .8 - .008 : Math.max(...edges) + half * .8 + .008;
  return { s, x, tall, side };
})).filter(({ x, tall }) => x > tall * .33 && x < 1 - tall * .33);

// ---- markup
const gambar = (name, cls = '', time = 2400, more = '') => `<span class="sk-gbr ${cls}" data-masuk="batik" data-lama="${time}" style="aspect-ratio:${ATLAS[name].join('/')}" aria-hidden="true"${more}><img data-src="${ASET}${name}.webp" alt="" width="${ATLAS[name][0]}" height="${ATLAS[name][1]}"/></span>`;
const biasa = (name, cls = '') => `<img class="${cls}" data-src="${ASET}${name}.webp" alt="" aria-hidden="true" width="${ATLAS[name][0]}" height="${ATLAS[name][1]}"/>`;
const tepi = kind => `<img class="sk-tepi" data-tepi="${kind}" src="${ASET}celup.webp" alt="" aria-hidden="true" width="1200" height="360"/>`;
const bintang = spots => spots.map(([x, y, size, late]) => `<i class="sk-bintang" style="left:${x}%;top:${y}%;--b:${size};--t:${late}s"></i>`).join('');
const logo = (helat, night) => punyaLogo(helat.nama) ? `<img class="sk-logo" src="${ASET}anfa${night ? '-terang' : ''}.webp" alt="${esc(helat.nama)}" width="760" height="237"/>` : `<strong class="sk-nama" data-muat="2">${esc(helat.nama)}</strong>`;
const kepala = (helat, night = false) => `${helat.atas ? `<p>${esc(helat.atas)}</p>` : ''}${logo(helat, night)}${helat.bawah ? `<p>${esc(helat.bawah)}</p>` : ''}`;
const garis = (name, colour) => `<i style="--g:url(${ASET}${name}.webp);--w:var(--${colour})"></i>`;

export function markup({ data, guest, demo, preview }) {
  const { helat, sections: on } = data, [event] = data.events, waktu = waktuHelat(event.start, data.timeZone), own = punyaLogo(helat.nama), photos = data.gallery, zone = esc(data.timeZoneLabel || 'WIB');
  const maps = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.|maps\.)?google\.[a-z.]+\/)/.test(event.mapQuery || '') ? event.mapQuery : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.mapQuery || `${event.venue} ${event.address}`)}`;
  const rows = [['g-bunga', 'emas'], ['g-lambang', 'emas'], ['g-kufi', 'nila']], line = (a, b) => [0, 1, 2, 3].map(i => garis(...(i % 2 ? b : a))).join(''), grid = own ? [line(rows[0], rows[1]), line(rows[2], rows[2]), line(rows[1], rows[0])] : [line(rows[0], rows[0]), line(['g-bunga', 'nila'], ['g-bunga', 'nila']), line(rows[0], rows[0])];
  return `${preview ? '<div class="sk-pita">Pratinjau draft · tidak terlihat tamu</div>' : demo ? '<div class="sk-pita">Pratinjau Satu Kain · tempat dan foto masih contoh</div>' : ''}
  <section class="sk-sampul" id="cover" aria-labelledby="cover-title"><div class="sk-lembar">
    <div class="sk-lapis sk-terang"><div class="sk-samping"></div><h1 class="sk-kepala" id="cover-title" data-pelan>${kepala(helat)}</h1></div>
    <div class="sk-lapis sk-malam" aria-hidden="true"><div class="sk-samping"></div><div class="sk-kepala">${kepala(helat, true)}</div></div>
    <img class="sk-celup" src="${ASET}celup.webp" alt="" aria-hidden="true" width="1200" height="360"/>
    <span class="sk-gbr sk-mekar" aria-hidden="true"><i class="sk-sinar"></i><img src="${ASET}bunga.webp" alt="" width="1000" height="1000"/><i class="sk-canting"></i></span>
    <div class="sk-tamu"><p>${esc(helat.sapaan)}</p><strong id="guest-name" data-muat="2">${esc(guest)}</strong><button type="button" id="open-invitation">Buka undangan</button></div>
    ${tepi('turun')}
  </div></section>
  <main class="sk" id="invitation-content" hidden>
    <section class="sk-bagian sk-judul" aria-labelledby="judul-acara"><div class="sk-naik">${tepi('atas')}</div>
      <h2 id="judul-acara"><span data-masuk="serap" data-muat="2">${esc(helat.judul[0])}</span></h2>${gambar('deret', 'sk-deret', 3400)}${helat.judul[1] ? `<p class="sk-besar"><span data-masuk="serap" data-muat="2" style="--tunda:2.1s">${esc(helat.judul[1])}</span></p>` : ''}</section>
    <section class="sk-bagian sk-gelap sk-makna">${bintang([[8, 7, 14, 0], [91, 4, 11, 1.4], [6, 34, 9, 2.6], [94, 30, 13, .7], [88, 47, 8, 3.1], [11, 50, 12, 1.9]])}
      <div class="sk-langit">${own ? gambar('bulan', 'sk-bulan', 3000) : `<span class="sk-bulan sk-bulan-bintang" data-masuk="halus">${biasa('bintang')}</span>`}
        ${[['burung-1', 'a'], ['burung-3', 'b'], ['burung-2', 'c']].map(([name, id]) => `<span class="sk-burung" data-burung="${id}">${biasa(name)}</span>`).join('')}</div>
      ${helat.makna ? `<p class="sk-puisi" data-masuk="kata">${kataDemiKata(helat.makna)}</p>` : ''}
      <div class="sk-taman">${gambar('pohon', 'sk-pohon', 6200)}<div class="sk-tanah" aria-hidden="true">${'<i></i>'.repeat(6)}</div></div></section>
    <section class="sk-bagian sk-foto-angkatan" ${photos.length && on.gallery ? 'aria-label="Foto"' : 'data-tanpa-foto'}>${tepi('balik')}
      ${photos.length && on.gallery ? `<div class="sk-pigura" role="group" aria-roledescription="korsel" aria-label="Foto kami"><div class="sk-kaca">${photos.map((photo, i) => `<span class="sk-foto"${i ? '' : ' data-aktif'}><img data-tempat="galeri-${i}" data-src="${esc(photo.src)}" alt="${esc(photo.alt)}" style="${cropStyle(photo)}"/></span>`).join('')}</div>${gambar('bingkai', 'sk-bingkai', 3200)}</div>
      <p class="sk-keterangan" aria-live="polite">${esc(photos[0].caption)}</p>
      ${photos.length > 1 ? `<div class="sk-kecil" data-masuk="halus" role="group" aria-label="Pilih foto">${photos.map((photo, i) => `<button type="button" data-ke="${i}" aria-label="Foto ${i + 1}"${i ? '' : ' aria-current="true"'}><img data-tempat="galeri-${i}" data-src="${esc(photo.src)}" alt="" style="${cropStyle(photo)}"/></button>`).join('')}</div>` : ''}` : ''}
      ${helat.kalimat.filter(Boolean).map(text => `<p class="sk-kalimat" data-masuk="kata">${kataDemiKata(text)}</p>`).join('')}
      ${gambar('rumpun', 'sk-rumpun', 3600)}</section>
    <section class="sk-bagian sk-gelap sk-jejak" id="jejak">${tepi('atas')}<div class="sk-panggung">${bintang([[8, 6, 13, .4], [92, 5, 10, 1.7], [5, 27, 9, 2.4], [95, 30, 12, .9], [13, 47, 11, 2.9], [86, 44, 9, 1.2]])}
      ${helat.jejak ? `<p class="sk-puisi" data-masuk="kata">${kataDemiKata(helat.jejak)}</p>` : ''}
      <div class="sk-jalan"><div class="sk-kain">${biasa('jalan')}</div>${TEPI.map(({ s, x, tall, side }) => `<span class="sk-lampu" data-s="${s}" style="left:${(x * 100).toFixed(2)}%;top:${((s + .01) * 100).toFixed(2)}%;--t:${(tall * 100).toFixed(2)};--m:${side}">${[1, 2, 3, 4].map(n => biasa(`kuncup-${n}`)).join('')}</span>`).join('')}<svg class="sk-gulungan" viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="2" width="198" height="20" rx="10" fill="#f0f1f3" stroke="#150da8" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M8 8.5h184M8 15.5h184" stroke="#ebae07" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>
        <div class="sk-tujuan">${gambar('api-3', 'sk-pancar', 2600, ' data-nanti')}<i class="sk-sinar"></i>${biasa('bintang')}</div></div></div></section>
    <section class="sk-bagian sk-waktu" id="acara" aria-labelledby="waktu-acara">${tepi('balik')}
      <div class="sk-angka" data-masuk="angka" data-angka="${waktu.tanggal}"></div><h2 id="waktu-acara" data-masuk="serap" data-muat="1"><span class="sk-suara">${waktu.tanggal} </span>${waktu.bulan} ${waktu.tahun}</h2>
      <p class="sk-hari" data-masuk="halus">${waktu.hari}, ${waktu.jam} ${zone}${helat.sifat ? `<br>${esc(helat.sifat)}` : ''}</p>
      <p class="sk-tempat" data-masuk="halus">${esc(event.venue)}${event.address ? `<br>${esc(event.address).replace(/\n/g, '<br>')}` : ''}</p>
      ${on.countdown ? `<div class="sk-hitung" role="timer" aria-label="Hitung mundur" data-masuk="halus">${[['days', 'hari'], ['hours', 'jam'], ['minutes', 'menit'], ['seconds', 'detik']].map(([unit, label]) => `<span><b data-count="${unit}">0</b>${label}</span>`).join('')}</div>` : ''}
      <div class="sk-tombol" data-masuk="halus">${on.calendar ? '<button type="button" id="save-calendar">Simpan tanggal</button>' : ''}${on.map ? `<a href="${esc(maps)}" target="_blank" rel="noopener noreferrer">Lihat lokasi</a>` : ''}</div></section>
    <section class="sk-bagian sk-undang"${helat.undang.length ? ' aria-labelledby="undang-acara"' : ''}><div class="sk-pola" aria-hidden="true">${grid.map((cells, i) => `<div data-masuk="pola" style="--tunda:${i * .45}s">${cells}</div>`).join('')}</div>
      <div class="sk-lis" data-masuk="lis" aria-hidden="true"><i></i><span class="sk-hinggap">${biasa('burung-5')}</span></div>
      ${helat.undang.length ? '<h2 class="sk-kecilan" id="undang-acara" data-masuk="halus">Turut mengundang</h2>' : ''}
      ${helat.undang.map(({ nama, ket }) => `<div class="sk-pihak"><h3 data-masuk="serap" data-muat="2">${esc(nama)}</h3>${ket ? `<p data-masuk="halus" style="--tunda:.35s">${utuh(ket)}</p>` : ''}</div>`).join('')}
      ${gambar('sudut', 'sk-sudut', 3800)}</section>
    <section class="sk-bagian sk-gelap sk-penutup"${on.closing ? '' : ' hidden'} aria-label="Penutup">${tepi('atas')}<div class="sk-penuh" aria-hidden="true"></div>
      <div class="sk-medali" data-masuk="medali"><svg viewBox="0 0 330 570" aria-hidden="true"><ellipse cx="165" cy="285" rx="161" ry="281" fill="#041659"/><ellipse cx="165" cy="285" rx="161" ry="281" pathLength="1" stroke="#ebae07"/><ellipse cx="165" cy="285" rx="155" ry="275" pathLength="1" stroke="#cfd6ea"/></svg>
        <div class="sk-kembang" aria-hidden="true">${[1, 3, 2].map(n => biasa(`api-${n}`)).join('')}${biasa('bintang', 'sk-inti')}</div>
        <div class="sk-kepala">${kepala(helat, true)}</div><p class="sk-akhir">${waktu.hari}<br>${waktu.tanggal} ${waktu.bulan} ${waktu.tahun}</p></div></section>
  </main>
  ${data.music.src || demo ? `<button type="button" class="sk-musik" id="music-button" aria-label="Putar musik" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor"/><circle cx="17.5" cy="16" r="2.6" fill="currentColor"/><path class="sk-coret" d="M4 4l17 17" stroke="currentColor" stroke-width="1.6"/></svg></button>` : ''}
  <div class="sk-kabar" id="toast" role="status" aria-live="polite"></div>`;
}
/** Words with a hyphen, such as Non-Purna, stay in one piece. */
const utuh = text => esc(text).replace(/[^\s<>]+-[^\s<>]+/g, '<span class="sk-utuh">$&</span>');
const kataDemiKata = text => String(text ?? '').split(/\s+/).filter(Boolean).map((word, i) => `<span style="--i:${i}">${esc(word)}</span>`).join(' ');

// ---- the number of the day, cut out of a cloth full of flowers
function angka(holder) {
  const svg = `<svg viewBox="0 0 330 300" role="presentation"><defs><pattern id="sk-kain-angka" width="58" height="58" patternUnits="userSpaceOnUse"><rect width="58" height="58" fill="#041659"/><image href="${ASET}bunga-kecil.webp" x="1.5" y="1.5" width="55" height="55"/>${[[0, 0], [58, 0], [0, 58], [58, 58]].map(([x, y]) => `<image href="${ASET}bintang.webp" x="${x - 7}" y="${y - 7}" width="14" height="14"/>`).join('')}</pattern><mask id="sk-isi-angka" maskUnits="userSpaceOnUse" x="-400" y="-600" width="1400" height="1200"><g fill="#fff"></g></mask></defs>${`<text class="sk-angka-garis">${holder.dataset.angka}</text>`.repeat(2)}<g mask="url(#sk-isi-angka)"><text class="sk-angka-isi">${holder.dataset.angka}</text></g></svg>`;
  holder.innerHTML = svg; const root = holder.firstElementChild, box = root.querySelector('.sk-angka-isi').getBBox(), ink = tinta(holder.dataset.angka) || { left: 0, right: box.width, up: 300, down: 0 }, pad = 6;
  const x = -ink.left, w = ink.right + ink.left, h = ink.up + ink.down; root.setAttribute('viewBox', `${x - pad} ${-ink.up - pad} ${w + pad * 2} ${h + pad * 2}`); holder.style.aspectRatio = `${w + pad * 2}/${h + pad * 2}`;
  const cells = []; for (let cx = Math.floor((x - 30) / 58) * 58 + 29; cx < x + w + 58; cx += 58) for (let cy = -Math.ceil(ink.up / 58) * 58 + 29; cy < ink.down + 58; cy += 58) cells.push([cx, cy]);
  root.querySelector('mask g').innerHTML = cells.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="43" style="--d:${(((cx - x) / w * .55 + (-cy) / ink.up * .75) * 1.5 + 1.1).toFixed(2)}s"/>`).join('');
}
function tinta(text) { const pen = document.createElement('canvas').getContext('2d'); pen.font = '430px Suranna'; const m = pen.measureText(text); return m.actualBoundingBoxAscent ? { left: m.actualBoundingBoxLeft, right: m.actualBoundingBoxRight, up: m.actualBoundingBoxAscent, down: m.actualBoundingBoxDescent } : null; }

/** Words that are longer than the design planned for get smaller until they fit in the lines they have. */
function muat(root) {
  for (const el of root.querySelectorAll('[data-muat]')) {
    el.style.fontSize = ''; const box = el.closest('h1,h2,h3,p,.sk-kepala,.sk-tamu') || el, most = Number(el.dataset.muat), look = getComputedStyle(el), edge = getComputedStyle(box), full = parseFloat(look.fontSize); if (!box.clientWidth) continue;
    const room = Math.min(box.clientWidth - parseFloat(edge.paddingLeft) - parseFloat(edge.paddingRight), look.maxWidth.endsWith('px') ? parseFloat(look.maxWidth) : Infinity) + parseFloat(look.paddingLeft) + parseFloat(look.paddingRight);
    for (let size = full, n = 0; n < 24; n++) { const range = document.createRange(); range.selectNodeContents(el); const lines = new Set([...range.getClientRects()].filter(r => r.width > 1).map(r => Math.round(r.bottom / (size * .5)))).size, wide = range.getBoundingClientRect().width; if (lines <= most && wide <= room + 1) break; size *= .94; el.style.fontSize = `${size}px`; }
  }
}

// ---- a photo that soaks into the cloth like dye
let peta; function petaCelup(w = 104, h = 74) {
  if (peta) return peta; const small = document.createElement('canvas'); small.width = 13; small.height = 10; const a = small.getContext('2d'), noise = a.createImageData(13, 10); let seed = 7; for (let i = 0; i < noise.data.length; i += 4) { seed = seed * 16807 % 2147483647; noise.data[i] = seed % 256; noise.data[i + 3] = 255; } a.putImageData(noise, 0, 0);
  const big = document.createElement('canvas'); big.width = w; big.height = h; const b = big.getContext('2d', { willReadFrequently: true }); b.imageSmoothingQuality = 'high'; b.drawImage(small, 0, 0, w, h); const { data } = b.getImageData(0, 0, w, h), when = new Float32Array(w * h); let top = 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { when[i] = Math.hypot((x - w * .42) / w, (y - h * .56) / h) + data[i * 4] / 255 * .34; top = Math.max(top, when[i]); }
  for (let i = 0; i < when.length; i++) when[i] /= top; peta = { when, w, h }; return peta;
}
function rendam(holder, span, time) {
  const img = span.querySelector('img'), { when, w, h } = petaCelup(), scale = Math.min(2, devicePixelRatio || 1), box = holder.getBoundingClientRect(), W = Math.round(box.width * scale), H = Math.round(box.height * scale); if (!W || !img.naturalWidth) return Promise.resolve();
  const stage = document.createElement('canvas'), layer = document.createElement('canvas'), mask = document.createElement('canvas'); for (const c of [stage, layer]) { c.width = W; c.height = H; } mask.width = w; mask.height = h; stage.className = 'sk-rendam'; holder.append(stage);
  const show = stage.getContext('2d'), work = layer.getContext('2d'), masker = mask.getContext('2d'), grain = masker.createImageData(w, h), look = getComputedStyle(img), [px, py] = look.objectPosition.split(' ').map(v => parseFloat(v) / 100), zoom = new DOMMatrix(look.transform).a || 1, fit = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom, iw = img.naturalWidth * fit, ih = img.naturalHeight * fit;
  // The same crop as `object-fit: cover` with a zoom around the chosen point.
  const photo = document.createElement('canvas'); photo.width = W; photo.height = H; const base = fit / zoom, left = (W - img.naturalWidth * base) * px, top = (H - img.naturalHeight * base) * py, ox = W * px, oy = H * py; photo.getContext('2d').drawImage(img, ox + (left - ox) * zoom, oy + (top - oy) * zoom, iw, ih);
  const pass = (front, soft, paint) => { for (let i = 0, j = 3; i < when.length; i++, j += 4) grain.data[j] = clamp((front * (1 + soft) - when[i]) / soft) * 255; masker.putImageData(grain, 0, 0); work.globalCompositeOperation = 'copy'; paint(); work.globalCompositeOperation = 'destination-in'; work.imageSmoothingQuality = 'high'; work.drawImage(mask, 0, 0, W, H); show.drawImage(layer, 0, 0); };
  return new Promise(done => { let from; const tick = now => { from ??= now; const t = clamp((now - from) / time); show.clearRect(0, 0, W, H); pass(even(clamp(t / .72)), .07, () => { work.fillStyle = '#041659'; work.fillRect(0, 0, W, H); }); if (t > .2) pass(even(clamp((t - .2) / .8)), .3, () => work.drawImage(photo, 0, 0)); if (t < 1) requestAnimationFrame(tick); else { done(); requestAnimationFrame(() => stage.remove()); } }; requestAnimationFrame(tick); });
}

// ---- the page in motion
export async function openAcara(data) {
  const app = document.querySelector('#app'), guest = getGuest(location.search, data.defaultGuest), still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (studio) data.gallery = data.gallery.length ? data.gallery : [{ src: '', alt: '', caption: '' }];
  document.title = `${judulHelat(data.helat)} — Undangan`; document.querySelector('meta[name="theme-color"]').content = '#f0f1f3';
  document.querySelectorAll('link[rel="stylesheet"]').forEach(link => { link.disabled = true; }); document.querySelector('.skip-link')?.remove();
  await new Promise(done => { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = '/src/satu-kain.css'; link.onload = link.onerror = done; document.head.append(link); });
  app.innerHTML = markup({ data, guest, demo: data.demo && !isPreview, preview: isPreview && !studio && window.self === window.top });
  document.documentElement.classList.toggle('sk-diam', still); const $ = query => app.querySelector(query), all = query => [...app.querySelectorAll(query)], sampul = $('.sk-sampul'), isi = $('.sk');
  await Promise.race([document.fonts.load('40px Suranna').then(() => document.fonts.ready), wait(2500)]); muat(sampul);
  const ambil = root => { for (const img of root.matches('img[data-src]') ? [root] : root.querySelectorAll('img[data-src]')) { img.src = img.dataset.src; delete img.dataset.src; } };
  const isiPenuh = () => { const box = $('.sk-penuh'), { width, height } = box.getBoundingClientRect(); if (!width) return; const n = 5, cell = width / n, rows = Math.ceil(height / cell / 2) * 2 + 1; let html = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) { const far = Math.hypot((x - 2) / 2.4, (y - (rows - 1) / 2) / (rows / 2)); html += `<i style="--d:${((1.4 - far) * 1.5).toFixed(2)}s;--j:${(far * 1.1).toFixed(2)}s"></i>`; } box.innerHTML = html; box.style.setProperty('--sel', `${cell}px`); };

  // The cover: one petal is drawn, the other three follow, the star lights, and the dye climbs to just below it.
  const setBatas = value => sampul.style.setProperty('--batas', `${value}%`), PASANG = 66; let batas = still ? PASANG : 118; setBatas(batas);
  const celup = (to, time) => new Promise(done => { const start = batas; let from; const tick = now => { from ??= now; const t = clamp((now - from) / time); batas = start + (to - start) * even(t); setBatas(batas); if (t < 1) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });
  let naik; const bunga = $('.sk-mekar'), gambarBunga = bunga.querySelector('img');
  async function lukisSampul() {
    if (still || studio) { bunga.classList.add('jadi'); sampul.classList.add('siap', 'nyala'); return; }
    await Promise.race([Promise.all([prepare(gambarBunga.src), gambarBunga.decode()]), wait(6000)]).catch(() => {}); const time = 5200, tip = $('.sk-canting'); void batik(bunga, gambarBunga, time).then(() => sampul.classList.add('nyala')); sampul.classList.add('mulai'); setTimeout(() => { naik ??= celup(PASANG, 2600); }, 700); setTimeout(() => sampul.classList.add('siap'), 2300);
    let from; const tick = now => { from ??= now; const t = (now - from) / time, at = even(clamp(t / .6)) * 1.05 / .5 * (JALUR.length - 1), i = Math.min(JALUR.length - 2, Math.floor(at)), k = clamp(at - i), [x, y] = [0, 1].map(axis => JALUR[i][axis] + (JALUR[i + 1][axis] - JALUR[i][axis]) * k); tip.style.left = `${x}%`; tip.style.top = `${y}%`; tip.style.opacity = clamp(t * 30) * clamp((JALUR.length - 1 - at) / 3); if (at < JALUR.length - 1) requestAnimationFrame(tick); else tip.remove(); }; requestAnimationFrame(tick);
  }

  // Pictures are fetched a screen and a half ahead and drawn when they come into view.
  const lihat = new IntersectionObserver(entries => { for (const { isIntersecting, target } of entries) if (isIntersecting) { lihat.unobserve(target); void tampil(target); } }, { threshold: .18, rootMargin: '0px 0px -7% 0px' }), dekat = new IntersectionObserver(entries => { for (const { isIntersecting, target } of entries) if (isIntersecting) { dekat.unobserve(target); ambil(target); if (!still && !studio) target.querySelectorAll('.sk-gbr > img').forEach(img => prepare(img.src).catch(() => {})); } }, { rootMargin: '150% 0px' });
  async function tampil(el) { el.classList.add('tampak'); if (el.dataset.masuk !== 'batik') return; const img = el.querySelector('img'); ambil(img); if (still || studio) el.classList.add('jadi'); else await batik(el, img, Number(el.dataset.lama)); }

  // The photos take turns on their own as long as someone is looking.
  let kini = 0, sibuk = false, jamFoto = 0; const kaca = $('.sk-kaca'), foto = all('.sk-foto'), pilih = all('[data-ke]');
  async function keFoto(i, by) { if (sibuk || !foto[i] || (i === kini && by !== 'awal')) return; sibuk = by !== 'studio'; const span = foto[i], img = span.querySelector('img'); ambil(img); pilih.forEach((button, n) => button.toggleAttribute('aria-current', n === i)); $('.sk-keterangan').textContent = data.gallery[i].caption || ''; if (!still && !studio) { await img.decode().catch(() => {}); await rendam(kaca, span, by === 'awal' ? 2600 : 1900); } foto.forEach((item, n) => item.toggleAttribute('data-aktif', n === i)); kini = i; sibuk = false; }
  if (kaca) {
    pilih.forEach((button, i) => button.addEventListener('click', () => { clearInterval(jamFoto); jamFoto = -1; void keFoto(i, studio ? 'studio' : ''); }));
    if (!still && !studio) { foto[0].removeAttribute('data-aktif'); new IntersectionObserver(([{ isIntersecting }], me) => { if (isIntersecting && !kaca.dataset.mulai) { kaca.dataset.mulai = ''; setTimeout(() => keFoto(0, 'awal'), 1300); } if (jamFoto === -1 || foto.length < 2) { if (kaca.dataset.mulai === '' && foto.length < 2) me.disconnect(); return; } clearInterval(jamFoto); jamFoto = isIntersecting ? setInterval(() => keFoto((kini + 1) % foto.length), 5600) : 0; }, { threshold: .45 }).observe(kaca); }
  }

  // The cloth rolls out while the page is scrolled; what it has passed starts to bloom.
  const jejak = $('.sk-jejak'), panggung = $('.sk-panggung'), jalan = $('.sk-jalan'), kain = $('.sk-kain'), gulungan = $('.sk-gulungan'), tujuan = $('.sk-tujuan'), lampu = all('.sk-lampu').map(el => ({ el, s: Number(el.dataset.s) })); let depan = 1, sPada = 2;
  function ukurJejak() {
    // A long story gets smaller letters, so that it never touches the star.
    const cerita = panggung.querySelector('.sk-puisi'); if (cerita) { cerita.style.fontSize = ''; const most = jalan.offsetTop - panggung.clientHeight * .055; for (let size = parseFloat(getComputedStyle(cerita).fontSize); cerita.offsetHeight > most && size > 13;) { size *= .95; cerita.style.fontSize = `${size}px`; } }
    const room = panggung.clientHeight - jalan.offsetTop, wide = Math.max(panggung.clientWidth, room / RUPA); jalan.style.width = `${wide}px`; jalan.style.height = `${wide * RUPA}px`; depan = Math.min(1.02, room / (wide * RUPA) + .015); tujuan.style.left = `${tengah(UJUNG) * 100}%`; tujuan.style.top = `${UJUNG * 100}%`; sPada = 2; }
  function gulir() {
    const box = jejak.getBoundingClientRect(); if (box.bottom < -200 || box.top > innerHeight * 1.5) return; const p = still || studio ? 1 : clamp((innerHeight * .35 - box.top) / (box.height - innerHeight * .75)), s = UJUNG + (depan - UJUNG) * (1 - p) ** 1.5; if (Math.abs(s - sPada) < .0004) return; sPada = s;
    kain.style.clipPath = `inset(${(s * 100).toFixed(2)}% 0 0 0)`; const w = LEBAR * s * 1.05, left = tengah(s) - w / 2; gulungan.style.cssText = `left:${(left * 100).toFixed(2)}%;top:${(s * 100).toFixed(2)}%;width:${(w * 100).toFixed(2)}%;height:${(1.1 + 4.6 * s).toFixed(2)}%;opacity:${clamp((s - UJUNG) / .03)}`;
    for (const { el, s: at } of lampu) if (s < at - .015) el.classList.add('mekar'); else if (s > at + .05) el.classList.remove('mekar');
    const tiba = s < UJUNG + .012; if (tiba && !tujuan.classList.contains('nyala')) { tujuan.classList.add('nyala'); const pancar = tujuan.querySelector('[data-nanti]'); if (!pancar.classList.contains('tampak')) void tampil(pancar); } else if (s > UJUNG + .12) tujuan.classList.remove('nyala');
  }

  // Fireworks: a burst opens from the star, and a wave of gold runs through the cloth around it.
  const penutup = $('.sk-penutup'), api = all('.sk-kembang > img:not(.sk-inti)'); let ramai = 0, giliran = 0;
  const letus = () => { api.forEach(img => img.classList.remove('letus')); const one = api[giliran++ % api.length], wave = $('.sk-penuh'); wave.classList.remove('letus'); void one.offsetWidth; one.classList.add('letus'); wave.classList.add('letus'); };
  const pesta = new IntersectionObserver(([{ isIntersecting }]) => { clearTimeout(ramai); if (!isIntersecting) return; const first = !penutup.classList.contains('penuh'), lagi = () => { letus(); ramai = setTimeout(lagi, 4200); }; penutup.classList.add('penuh'); ramai = setTimeout(lagi, first ? 3000 : 300); }, { threshold: .4 });

  // ---- opening
  const music = pemutar(app, data); let opened = false;
  async function buka(langsung) {
    if (opened) return; opened = true; const tutup = langsung === true || still; if (!tutup) { void music?.mulai(); sampul.classList.add('dibuka'); await naik; await celup(-32, 1700); }
    isi.hidden = false; document.body.classList.add('terbuka'); scrollTo({ top: 0, behavior: 'instant' }); muat(isi); all('[data-angka]').forEach(angka); isiPenuh(); ukurJejak(); const deret = $('.sk-deret'); $('.sk-naik').style.setProperty('--y', `${deret.offsetTop + deret.offsetHeight / 2}px`); $('.sk-judul').classList.add('malam');
    for (const part of isi.children) dekat.observe(part); ambil($('.sk-judul')); for (const el of isi.querySelectorAll('[data-masuk]:not([data-nanti])')) lihat.observe(el); if (still || studio) { ambil(isi); penutup.classList.add('penuh'); isi.querySelectorAll('[data-nanti]').forEach(tampil); } else pesta.observe($('.sk-medali'));
    addEventListener('scroll', gulir, { passive: true }); gulir(); if (tutup) sampul.remove(); else { sampul.classList.add('naik'); await wait(1500); sampul.remove(); } const heading = $('#judul-acara'); heading.tabIndex = -1; heading.focus({ preventScroll: true });
  }
  $('#open-invitation').addEventListener('click', buka); let lebar = innerWidth; addEventListener('resize', () => { if (innerWidth !== lebar) { lebar = innerWidth; muat(app); if (opened) isiPenuh(); } if (opened) { ukurJejak(); gulir(); } });
  $('#save-calendar')?.addEventListener('click', () => { const url = URL.createObjectURL(new Blob([createCalendar(data)], { type: 'text/calendar;charset=utf-8' })), link = document.createElement('a'); link.href = url; link.download = 'undangan.ics'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); kabar('Tanggal tersimpan sebagai berkas kalender.'); });
  const kabar = text => { const box = $('#toast'); box.textContent = text; box.classList.add('tampak'); setTimeout(() => box.classList.remove('tampak'), 4000); };
  if ($('.sk-hitung')) { const hitung = () => { const left = countdownTo(data.events[0].start); all('[data-count]').forEach(el => { el.textContent = left[el.dataset.count]; }); }; hitung(); setInterval(hitung, 1000); }
  void lukisSampul(); if (studio) (await import('./foto-langsung.js')).mulai({ data, buka: () => buka(true) }); return { buka };
}

function pemutar(app, data) {
  const button = app.querySelector('#music-button'); if (!button) return null; const audio = data.music.src ? new Audio(data.music.src) : null; if (audio) { audio.loop = true; audio.volume = data.music.volume; audio.preload = 'metadata'; }
  const show = on => { button.setAttribute('aria-pressed', String(on)); button.setAttribute('aria-label', on ? 'Jeda musik' : 'Putar musik'); }, tune = audio ? { start: () => audio.play(), pause: () => audio.pause() } : createMusic(show); let on = false;
  const mulai = async () => { if (isPreview && window.self !== window.top) return; try { on = true; await tune.start(); show(true); } catch { on = false; show(false); } }, henti = () => { on = false; tune.pause(); show(false); };
  button.addEventListener('click', () => on ? henti() : mulai()); let was = false; document.addEventListener('visibilitychange', () => { if (document.hidden) { was = on; if (on) henti(); } else if (was) void mulai(); }); return { mulai, henti };
}
