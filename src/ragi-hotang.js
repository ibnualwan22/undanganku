import { ATLAS } from './ragi-hotang-atlas.js';
import { aksaraBatak } from './aksara-batak.js';
import { alatDari } from './gulir.js';

// Ragi Hotang: a Toba Batak wedding told as a pop-up book on the shore of Lake Toba. Everything is cut paper that stands up
// from the page; only the ulos is real cloth. It hangs over the cover, is lifted to open the book, and is laid over the couple.
const FOLDER = '/assets/ragi-hotang/', { k, hias } = alatDari(FOLDER, ATLAS);
const src = name => `${FOLDER}${name}.webp`;
const pita = (name, at, more = {}) => k(name, { w: 130, ...at, ...more });
/** A part of a drawing that moves by itself. Its place is given in hundredths of the whole drawing. */
const bagian = (name, [x, y, w, h], cls) => `<img src="${src(name)}" alt="" class="${cls}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" decoding="async"/>`;
const dalam = (html, cls = '') => `<span class="rh-dalam ${cls}">${html}</span>`;
const kawanan = (cls, many) => `<span class="rh-kawanan ${cls}" aria-hidden="true">${Array.from({ length: many }, (_, i) => `<span style="--i:${i}">${['naik', 'datar', 'turun'].map(pose => `<img src="${src(`burung-${pose}`)}" alt="" loading="lazy" decoding="async"/>`).join('')}</span>`).join('')}</span>`;
const uap = '<svg class="rh-uap" viewBox="0 0 40 60" aria-hidden="true"><path d="M15 60c-8-10 7-16 0-27s5-15 0-26"/><path d="M26 60c7-10-7-17 1-28s-6-14 0-24"/></svg>';

// The five drums of the taganing hang from their own beam, so each of them can be struck alone.
const GENDANG = [[13.75, 19.09, 11.99, 44.3], [25.44, 19.09, 13.14, 48.95], [38.81, 19.09, 14.82, 53.9], [53.17, 19.09, 16.2, 58.97], [68.91, 19.09, 17.72, 65.19]];
const taganing = at => k('taganing', { isi: dalam(GENDANG.map((box, i) => bagian(`gendang-${i + 1}`, box, 'rh-gendang')).join('')) + dalam('<i class="rh-getar"></i>' + ['', ' rh-stik-kiri'].map(cls => `<img src="${src('stik')}" alt="" class="rh-stik${cls}" decoding="async"/>`).join(''), 'rh-atas'), ...at });
const ogung = at => k('ogung', { isi: dalam(bagian('gong', [23.45, 20.33, 53.87, 65.95], 'rh-gong')) + dalam('<i></i><i></i>', 'rh-gema'), ...at });
const penari = (name, at) => k(name, { gerak: 'tortor', ...at });

// Every chapter lies one layer of water further out. The boat has moved on by then, and carries one thing more.
const MUATAN = [['dayung', 15, 34, 8, 24], ['tandok-penuh', 26, 60, 21, 0], ['sirih', 50, 59, 18, 0], ['sepatu', 68, 66, 13, 0], ['hasapi', 43, 40, 9, -16], ['pinggan', 40, 62, 20, 0]];
const muatan = many => MUATAN.slice(0, many).map(([name, x, y, w, turn]) => `<img src="${src(name)}" alt="" class="rh-muatan" style="left:${x}%;bottom:${y}%;width:${w}%;rotate:${turn}deg" loading="lazy" decoding="async"/>`).join('');
const dalamnya = i => Math.min(4, i + 1);

const BINGKAI = {
  // The two of them in the front of a rumah bolon. An ulos comes down and is laid over them: mangulosi.
  berdua: photo => `${hias('gl-bingkai gl-bingkai-persegi', k('persegi', { b: 7, w: 100, isi: photo, lama: 2000 }), k('ulos-peluk', { x: 50, b: 16.5, w: 74, masuk: 'selimut', lama: 2400, setelah: '.k-persegi' }), k('sudut', { x: 15, b: -4, w: 34, setelah: '.k-persegi', cls: 'rh-tepi' }), k('sudut', { x: 85, b: -4, w: 34, cermin: true, setelah: '.k-persegi', cls: 'rh-tepi' }))}<p class="rh-pepatah" data-masuk="naik"><span lang="bbc">Ijuk pangihot ni hodong, ulos pangihot ni holong.</span><small>Ijuk mengikat pelepah pada batangnya, ulos mengikat kasih sayang.</small></p>`,
  pertama: photo => hias('gl-bingkai gl-bingkai-oval', k('oval', { b: 2, w: 74, isi: photo }), k('sortali', { x: 50, t: 3.5, w: 66, setelah: '.k-oval', masuk: 'pasang' })),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval rh-bulang', k('oval', { b: 2, w: 74, isi: photo }), k('bulang', { x: 50, t: 0, w: 64, setelah: '.k-oval', masuk: 'pasang' })),
};

const alas = (b = -4) => pita('kembang', { b, w: 140, cls: 'rh-alas' });
const ACARA = [
  // The blessing: the ogung is struck beside the rice, the betel and the tandok.
  () => hias('gl-pentas rh-berkat', k('hariara', { x: 8, b: 8, w: 46, setelah: '.rh-alas' }), k('pinus', { x: 95, b: 8, w: 30, setelah: '.rh-alas' }), ogung({ x: 50, b: 8, w: 66, setelah: '.rh-alas' }), k('pemukul', { x: 34, b: 33, w: 25, setelah: '.k-ogung', cls: 'rh-pemukul' }), k('tandok-penuh', { x: 16, b: 7, w: 25, setelah: '.rh-alas' }), k('sirih', { x: 86, b: 7, w: 24, setelah: '.rh-alas' }), k('pinggan', { x: 50, b: 5, w: 29, setelah: '.rh-alas' }), alas()),
  // The adat feast: four people dance the tortor in front of the house, all bending their knees on the same beat.
  () => hias('gl-pentas rh-pesta', k('rumah-samping', { x: 84, b: 26, w: 62, setelah: '.k-untai' }), k('rumah', { x: 40, b: 22, w: 80, setelah: '.k-untai' }), penari('ama-sembah', { x: 13, b: 7, w: 23, setelah: '.k-untai' }), penari('ina-tari', { x: 37, b: 5, w: 34, setelah: '.k-untai' }), penari('ama-tari', { x: 64, b: 5, w: 24.4, setelah: '.k-untai' }), penari('ina-sembah', { x: 87, b: 7, w: 21.6, setelah: '.k-untai' }), k('untai', { x: 50, b: -6, w: 108 })),
  // A third party: the rest of the gondang.
  () => hias('gl-pentas rh-gondang', k('sopo', { x: 76, b: 10, w: 58, setelah: '.rh-alas' }), k('gordang', { x: 21, b: 7, w: 37, setelah: '.rh-alas' }), k('sarune', { x: 46, b: 9, w: 12.5, putar: 8, setelah: '.rh-alas' }), k('garantung', { x: 70, b: 5, w: 52, setelah: '.rh-alas' }), alas()),
];

// “Bintang na rumiris”: the stars of the wishes stand in long rows across the sky, five in every row.
const BINTANG = Array.from({ length: 35 }, (_, i) => { const row = Math.floor(i / 5), at = i % 5, x = 11 + at * 19.5 + (row % 2 ? 4.5 : -3) + ((i * .618) % 1 - .5) * 6, y = 7 + row * 14 + Math.sin((at + row * .7) * 1.25) * 4.2 + ((i * .37) % 1 - .5) * 3; return [x, y, 6.4 + ((i * .754) % 1) * 6.2]; });
const bintang = i => { const [x, y, w] = BINTANG[i % BINTANG.length]; return `<i class="rh-bintang" style="--x:${x.toFixed(1)};--y:${y.toFixed(1)};--w:${w.toFixed(1)};--d:${-(i * 1.3 % 5).toFixed(1)}s"></i>`; };

/** Verses a guest can add to a wish, each with its meaning. Toba Batak, as written down in the sources named in docs/ragi-hotang-design.md. */
export const UMPASA = [
  'Bintang na rumiris,\nombun na sumorop.\nSai tubu di hamu anak na riris,\nboru pe antong torop.\n(Semoga kalian dikaruniai banyak putra dan putri.)',
  'Sahat-sahat ni solu,\nsahat ma tu bontean.\nSahat ma hamu tu parhorasan,\nsahat tu panggabean.\n(Semoga kalian sampai pada keselamatan dan kesejahteraan, seperti perahu sampai di tepian.)',
  'Dangka ni arirang,\npeak di tonga onan.\nBadan muna na so jadi sirang,\ntondi muna marsigomgoman.\n(Semoga kalian tidak pernah berpisah dan jiwa kalian saling menjaga.)',
  'Rimbur ni pakkat\ntu rimbur ni hotang.\nSai tudia pe hamu mangalangka,\nsai tusi ma hamu dapot pansamotan.\n(Ke mana pun kalian melangkah, semoga di sana ada rezeki.)',
];

/** The button under the message box: adds an umpasa, and swaps it for another one without touching what the guest wrote. */
function umpasa(page) {
  const button = page.querySelector('.rh-umpasa'), box = page.querySelector('#message'); if (!button || !box) return; let next = Math.floor(Math.random() * UMPASA.length), last = '';
  button.addEventListener('click', () => {
    const fresh = UMPASA[next++ % UMPASA.length], own = box.value, text = last && own.includes(last) ? own.replace(last, () => fresh) : `${own.trim() ? `${own.trimEnd()}\n\n` : ''}${fresh}`;
    if (text.length > box.maxLength) return; box.value = text; last = fresh; box.rows = Math.min(10, Math.max(4, text.split('\n').length + 2)); box.dispatchEvent(new Event('input', { bubbles: true })); button.textContent = 'Ganti umpasanya';
  });
}

/** The board says who is coming. For every new name rice is thrown, and everybody calls “Horas!” three times. */
function papan(page, diam) {
  const board = page.querySelector('.rh-tulisan'), form = page.querySelector('#rsvp-form'), scene = board?.closest('.gl-hias'); if (!board || !form) return;
  const OPEN = 'Kami tunggu', call = scene.querySelector('.rh-seru'); let now = OPEN, timer = 0;
  const fit = text => { board.textContent = text; board.style.setProperty('--panjang', Math.max(11, text.length)); }; fit(OPEN);
  const wanted = () => { const name = form.elements.name.value.trim().replace(/\s+/g, ' ').slice(0, 32); return form.elements.attendance.value === 'yes' && name ? name : OPEN; };
  const throwRice = () => {
    const box = scene.getBoundingClientRect(), bowl = scene.querySelector('.k-pinggan').getBoundingClientRect(), x0 = bowl.left - box.left + bowl.width / 2, y0 = bowl.top - box.top + bowl.height * .4;
    for (let i = 0; i < 66; i++) {
      const grain = new Image(), size = box.width * (.02 + (i % 4) * .004), side = ((i * .618) % 1 - .5) * box.width * 1.02, up = box.height * (.42 + ((i * .37) % 1) * .5), time = 1500 + (i % 7) * 120, turn = (i % 2 ? 1 : -1) * (260 + i * 14);
      grain.src = src(['boras', 'boras-dua', 'boras-tiga'][i % 3]); grain.alt = ''; grain.className = 'rh-butir'; grain.style.cssText = `width:${size}px;left:${x0}px;top:${y0}px`; scene.append(grain);
      const step = Array.from({ length: 13 }, (_, n) => { const t = n / 12, rise = Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) * up - Math.max(0, t - .45) ** 2 * box.height * 3.6; return { transform: `translate(${(side * (1 - (1 - t) ** 1.7)).toFixed(1)}px,${(-rise).toFixed(1)}px) rotate(${(turn * t).toFixed(0)}deg)`, opacity: t > .86 ? 0 : 1 }; });
      const wave = grain.animate(step, { duration: time, delay: Math.floor(i / 22) * 420, fill: 'both', easing: 'linear' }); wave.onfinish = wave.oncancel = () => grain.remove();
    }
  };
  const write = () => {
    if (wanted() === now) return; now = wanted(); if (diam()) { fit(now); return; } clearTimeout(timer);
    delete scene.dataset.tabur; void scene.offsetWidth; scene.dataset.tabur = ''; setTimeout(() => fit(now), 420); if (now !== OPEN) { throwRice(); call.dataset.seru = ''; } timer = setTimeout(() => { delete scene.dataset.tabur; delete call.dataset.seru; }, 2600);
  };
  // The answer is given further down, so nothing happens until the guest can see the board again.
  let seen = false; new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) write(); }, { threshold: .5 }).observe(scene); form.addEventListener('change', () => { if (seen) write(); });
}

// ---- the ulos over the cover: real cloth, drawn in narrow columns so that its lower edge can bend
let ulos = null;
function gantung(cover, diam) {
  const canvas = cover.querySelector('.rh-ulos canvas'), holder = canvas?.parentElement, card = [...cover.querySelectorAll('.rh-ikut, .cover-content')]; if (!canvas) return null;
  const pen = canvas.getContext('2d'), cloth = new Image(), fold = document.createElement('canvas'), shade = document.createElement('canvas'); cloth.src = src('ulos'); cloth.decoding = 'async';
  let COLUMN = 5, width = 0, bottom = 0, wide = 0, tall = 0, scale = 1, running = 0, since = 0, time = 1, done = null, shown = diam() ? 0 : 1, from = shown, to = shown;
  const EXTRA = 46, smooth = t => t * t * (3 - 2 * t), clamp = t => Math.max(0, Math.min(1, t));
  const size = () => {
    scale = Math.min(2, devicePixelRatio || 1); width = holder.offsetWidth; bottom = holder.offsetHeight; if (!width || !bottom) return; COLUMN = Math.round(3 * scale) / scale;
    wide = Math.max(width * 1.05, bottom * ATLAS.ulos[0] / ATLAS.ulos[1]); tall = wide * ATLAS.ulos[1] / ATLAS.ulos[0]; canvas.width = Math.round(width * scale); canvas.height = Math.round((bottom + EXTRA) * scale); canvas.style.height = `${bottom + EXTRA}px`;
    fold.width = 256; fold.height = 1; const f = fold.getContext('2d'), row = f.createImageData(256, 1);
    for (let x = 0; x < 256; x++) { const u = x / 256, v = Math.sin(u * 23 + Math.sin(u * 9) * 1.4) * .6 + Math.sin(u * 47 + 1.3) * .28 + Math.sin(u * 11 + .4) * .3; row.data.set(v > 0 ? [255, 226, 196, v * 52] : [16, 4, 6, -v * 150], x * 4); } f.putImageData(row, 0, 0);
    shade.width = 1; shade.height = 32; const s = shade.getContext('2d'), g = s.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#0a121a00'); g.addColorStop(.34, '#0a121a5c'); g.addColorStop(1, '#0a121a00'); s.fillStyle = g; s.fillRect(0, 0, 1, 32);
  };
  // How far the cloth has gone up, in the middle (u = 0) and at the two sides that are pulled first.
  const lift = (p, u) => smooth(clamp(p * 1.34 - .34 * (1 - u * u))) * (bottom + EXTRA);
  const draw = now => {
    const p = from + (to - from) * clamp((now - since) / time), moving = p !== to, still = diam(), t = now / 1000; shown = p; pen.setTransform(scale, 0, 0, scale, 0, 0); pen.clearRect(0, 0, width, bottom + EXTRA);
    if (p < 1 && cloth.naturalWidth) {
      const iw = cloth.naturalWidth, ih = cloth.naturalHeight, left = (width - wide) / 2, top = bottom - tall, fringe = tall * .052;
      for (let x = 0; x < width; x += COLUMN) { const u = (x / width - .5) * 2, wave = still ? 0 : Math.sin(x * .017 + t * .95) * 2.1 + Math.sin(x * .041 - t * 1.35) * 1.1, y = bottom + wave - lift(p, u); if (y > 0) pen.drawImage(shade, x, y - fringe * .7, COLUMN, EXTRA); }
      for (let x = 0; x < width; x += COLUMN) { const u = (x / width - .5) * 2, wave = still ? 0 : Math.sin(x * .017 + t * .95) * 2.1 + Math.sin(x * .041 - t * 1.35) * 1.1, up = lift(p, u); if (bottom + wave - up > 0) pen.drawImage(cloth, (x - left) / wide * iw, 0, Math.min(iw, (COLUMN + .6) / wide * iw), ih, x, top - up, COLUMN + .6, tall + wave); }
      pen.globalCompositeOperation = 'source-atop'; pen.globalAlpha = .42 + .58 * Math.sin(Math.min(1, p * 1.2) * Math.PI) ** .6 * (p > 0 ? 1 : 0); pen.drawImage(fold, 0, 0, width, bottom + EXTRA); pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over';
    }
    const up = lift(p, 0); for (const el of card) el.style.transform = up > .5 ? `translateY(${(-up).toFixed(1)}px)` : '';
    if (!moving && done) { const end = done; done = null; end(); }
  };
  const loop = now => { draw(now); running = shown >= 1 && to === 1 && !done ? 0 : still2() ? 0 : requestAnimationFrame(loop); };
  const still2 = () => diam() && shown === to;
  const run = () => { if (!running) running = requestAnimationFrame(loop); };
  const move = (goal, duration) => new Promise(end => { from = shown; to = goal; since = performance.now(); time = diam() ? 1 : duration; done = end; run(); });
  new ResizeObserver(() => { size(); run(); }).observe(holder); size();
  return { siap: cloth.decode().catch(() => {}), turun: (duration = 1700) => move(0, duration), angkat: (duration = 1900) => move(1, duration) };
}

/** What lives on by itself. */
function hidup(page, { diam }) {
  umpasa(page); papan(page, diam); const cover = page.querySelector('.gl-sampul'); ulos = gantung(cover, diam); void ulos?.siap.then(() => { cover.dataset.kain = ''; return ulos.turun(); });
}

// A short pattern of the five drums, as the taganing carries the melody. One stroke for each second, a roll when a minute has passed.
const POLA = [0, 2, 1, 3, 4, 2, 3, 1, 4, 0, 1, 2]; let pukulan = 0;
function pukul(el) {
  const drums = [...el.querySelectorAll('.rh-gendang')], sticks = [...el.querySelectorAll('.rh-stik')], ring = el.querySelector('.rh-getar'), minute = el.closest('.gl-bagian')?.querySelector('[data-count=seconds]')?.textContent === '59';
  const hit = (which, stick, delay = 0) => {
    const [x, y, w, h] = GENDANG[which], cx = x + w / 2, cy = y + h * (.185 - which * .013), from = Number(stick.dataset.di ?? cx), at = value => `translate(${((value - 50) / 9 * 100).toFixed(1)}%,0)`; stick.dataset.di = cx; const side = stick.classList.contains('rh-stik-kiri') ? -1 : 1;
    const rise = (turn, up) => ` translateY(${up}%) rotate(${turn * side}deg)`; stick.style.top = `${(cy - 16.6).toFixed(1)}%`;
    stick.animate([{ transform: at(from) + rise(16, -20) }, { transform: at(cx) + rise(30, -34), offset: .42, easing: 'cubic-bezier(.6,0,1,.7)' }, { transform: at(cx) + rise(0, 0), offset: .58, easing: 'cubic-bezier(0,.5,.4,1)' }, { transform: at(cx) + rise(16, -20) }], { duration: 760, delay, fill: 'forwards' });
    drums[which].animate([{ transform: 'none' }, { transform: `rotate(${side * 1.1}deg) scaleY(1.014)`, offset: .2 }, { transform: `rotate(${side * -.6}deg)`, offset: .55 }, { transform: 'none' }], { duration: 640, delay: delay + 430, easing: 'ease-out' });
    ring.animate([{ left: `${cx}%`, top: `${cy}%`, width: `${w * .7}%`, opacity: .9 }, { left: `${cx}%`, top: `${cy}%`, width: `${w * 1.75}%`, opacity: 0 }], { duration: 620, delay: delay + 435, easing: 'ease-out' });
  };
  if (minute) { [0, 1, 2, 3, 4].forEach(i => hit(i, sticks[i % 2], i * 125)); return; }
  hit(POLA[pukulan % POLA.length], sticks[pukulan % 2]); pukulan += 1;
}

/** A piece of the pop-up book stands up on its own foot. What hangs from above folds down, and a layer wider than the page slides up. */
async function berdiri(holder, image, duration = 1500) {
  const done = () => { holder.classList.add('jadi'); image.style.opacity = ''; };
  try { if (!image.complete || !image.naturalWidth) await image.decode(); } catch { done(); return; }
  const parts = [...holder.querySelectorAll('.rh-dalam img')]; parts.forEach(part => { part.loading = 'eager'; }); if (parts.length) await Promise.race([Promise.all(parts.map(part => part.decode().catch(() => {}))), new Promise(end => setTimeout(end, 2500))]);
  const piece = holder.closest('.k'), hangs = !piece.style.getPropertyValue('--b') && piece.style.getPropertyValue('--t'), tall = holder.offsetHeight, band = holder.offsetWidth > innerWidth * 1.02; holder.dataset.mulai = ''; image.style.opacity = 1;
  const deep = Math.max(760, tall * 2.6), flat = `perspective(${deep}px) rotateX(${hangs ? -84 : 84}deg)`, up = `perspective(${deep}px) rotateX(0deg)`, ease = 'cubic-bezier(.3,.55,.22,1)'; holder.style.transformOrigin = hangs ? '50% 0' : '50% 100%';
  if (band) holder.animate([{ opacity: 0, transform: `translateY(${hangs ? -60 : 70}%)` }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], { duration, easing: ease, fill: 'backwards' });
  else holder.animate([{ opacity: 0, transform: flat }, { opacity: 1, offset: .16 }, { opacity: 1, transform: up }], { duration, easing: ease, fill: 'backwards' });
  await new Promise(end => setTimeout(end, duration * .6)); done();
}

const langit = name => `<img src="${src(name)}" alt="" loading="lazy"/>`;
// Night over evening: both have the same layers of paper, so one can turn into the other.
const MALAM_KE_SENJA = `<span class="rh-langit"><img src="${src('latar-senja')}" alt="" loading="lazy"/><img src="${src('latar-malam')}" alt="" loading="lazy"/></span>`;
const depan = () => `${pita('semak', { b: -4, w: 150, segera: true, lapis: -7 })}${k('sudut', { x: 15, b: -6, w: 44, segera: true, lapis: -11, cls: 'rh-tepi' })}${k('sudut', { x: 85, b: -6, w: 44, cermin: true, segera: true, lapis: -11, cls: 'rh-tepi' })}`;

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari itu',
    hadir: ['Bisa datang?', 'Kalau bisa, namamu kami tulis di papan ini dan berasnya kami taburkan.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Setiap doa menyalakan satu bintang di atas danau.'], penutup: 'Mauliate',
  },
  latar: { hitung: langit('latar-malam'), acara: langit('latar-pagi'), ucapan: MALAM_KE_SENJA, penutup: MALAM_KE_SENJA },
  kain: { kolom: 5, baris: 2, batas: BINTANG.length, bunga: bintang },
  gambar: berdiri, lamaBuka: 2050, tundaIsi: 160, tundaNama: 1750, pukul, hidup,
  buka: () => void ulos?.angkat(), tutup: () => void ulos?.turun(),
  hiasan: data => {
    const bab = data.story.length;
    return {
      // The ulos hangs from a carved beam. The names are on a paper card pinned to it, and the shore of the lake shows below its fringe.
      sampul: () => `<div class="rh-pagi" aria-hidden="true"><img src="${src('latar-pagi')}" alt=""/></div><div class="gl-hias rh-kaki-sampul" aria-hidden="true">${depan()}</div><div class="rh-ulos" aria-hidden="true"><canvas></canvas></div><div class="rh-balok rh-ikut" aria-hidden="true"></div><div class="rh-lembar rh-ikut" aria-hidden="true">${hias('rh-kartu-nama', k('kartu', { x: 50, t: 0, w: 93, segera: true, masuk: 'pasang' }), k('papan', { x: 50, t: 80.5, w: 82, segera: true, masuk: 'pasang' }), k('sepatu', { x: 50, t: -7, w: 15, segera: true, masuk: 'pasang', setelah: '.k-kartu' }))}</div>`,
      salam: '<p class="rh-salam" data-masuk="naik"><span lang="bbc" aria-hidden="true">ᯂᯬᯒᯘ᯲</span>Horas!</p>',
      // The book opens: the lake and Samosir first, then the shore, the village, and two people who greet the guest.
      pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${src('latar-pagi')}" alt=""/>${k('matahari', { x: 80, b: 104, w: 25, lapis: -10, cls: 'rh-matahari' })}${k('awan', { x: 18, b: 123, w: 44, masuk: 'geser', gerak: 'hanyut', lapis: 8 })}${k('awan-kecil', { x: 72, b: 128, w: 28, masuk: 'geser', gerak: 'hanyut', lapis: 7, cermin: true })}${pita('samosir', { b: 90, w: 168, lapis: 5, cls: 'rh-jauh' })}${pita('tebing', { b: 74, w: 150, lapis: 4, isi: '<i class="rh-sipiso"></i>' })}${pita('air-1', { b: 56, w: 160, lapis: 3, gerak: 'arus' })}${kawanan('rh-kawanan-satu', 4)}${k('solu-bolon', { x: 60, b: 62, w: 40, lapis: 2.4, saat: .02, cls: 'rh-lintas' })}${pita('air-2', { b: 41, w: 170, lapis: 2, gerak: 'arus', cermin: true })}${k('hariara', { x: 6, b: 36, w: 48, lapis: 0, saat: .05 })}${k('rumah-samping', { x: 86, b: 38, w: 52, lapis: .6, saat: .09 })}${pita('sawah', { b: 20, w: 150, lapis: 0 })}${k('pinus', { x: 97, b: 26, w: 29, lapis: -1.5, saat: .13 })}${k('rumah', { x: 45, b: 22, w: 66, lapis: -2, lama: 1900 })}${k('sopo', { x: 86, b: 19, w: 31, lapis: -3, saat: .17 })}${pita('semak', { b: 9, w: 168, lapis: -4, cermin: true })}${k('ina-sembah', { x: 40, b: 11, w: 14.6, lapis: -5, saat: .24, cls: 'rh-tamu' })}${k('ama-sembah', { x: 57, b: 11, w: 15.6, lapis: -5, saat: .28, cls: 'rh-tamu' })}${k('kopi', { x: 14, b: 14, w: 27, lapis: -4.5, saat: .21 })}${depan()}</div>`,
      ayat: '<span class="gl-ayat-bunga rh-ayat" aria-hidden="true"></span>',
      atap: hias('gl-atap rh-atap', pita('rumbai', { t: 12.4 }), pita('gorga', { t: -1.4 })),
      bingkai: (name, photo) => BINGKAI[name](photo),
      bawahNama: person => { const text = aksaraBatak(person.fullName); const letters = text.replace(/[\u1be6-\u1bf3 ]/g, '').length; return text ? `<p class="rh-aksara" style="--muat:${Math.max(.62, Math.min(1, 14.4 / letters)).toFixed(2)}" lang="bbc" aria-hidden="true" data-masuk="tulis">${text.split(' ').map(word => `<span>${word}</span>`).join(' ')}</p>` : ''; },
      dan: hias('rh-sepasang', k('boraspati', { x: 29, b: 0, w: 14 }), k('boraspati-dua', { x: 71, b: 0, w: 17 })),
      atasCerita: () => hias('rh-tepian', k('awan-dua', { x: 14, b: 32, w: 36, masuk: 'geser', gerak: 'hanyut' }), k('awan-kecil', { x: 90, b: 26, w: 28, masuk: 'geser', gerak: 'hanyut', cermin: true }), pita('samosir', { b: 6, w: 150 }), k('dermaga', { x: 13, b: 0, w: 44, setelah: '.k-samosir' })),
      ranting: i => `<div class="rh-dasar rh-dasar-${dalamnya(i)}"></div>${hias('gl-ranting', k('solu', { x: bab > 1 ? 34 + 36 * i / (bab - 1) : 50, t: 12.6, w: 46, gerak: 'apung', isi: dalam(muatan(i + 1)), setelah: '.rh-ombak' }), pita(`air-${dalamnya(i)}`, { t: 20, w: 134, gerak: 'arus', cls: 'rh-ombak', cermin: i > 3 && i % 2 > 0 }))}`,
      layar: hias('gl-tirai-janur rh-layar', pita('rumbai', { t: -.6 }), k('siku', { x: 11.5, b: 1.5, w: 21, cls: 'rh-siku' }), k('siku', { x: 88.5, b: 1.5, w: 21, cermin: true, cls: 'rh-siku' })),
      // Night. The taganing waits by the lake; one of its five drums is struck for every second.
      hitung: hias('rh-taganing', k('bulan', { x: 79, b: 78, w: 24, cls: 'rh-bulan' }), ...[[12, 92, 8, 1], [30, 81, 5.4, 0], [50, 96, 6.4, 1], [58, 80, 4.4, 0]].map(([x, b, w, two]) => k(two ? 'bintang' : 'bintang-dua', { x, b, w, cls: 'rh-kelip' })), taganing({ x: 50, b: 7, w: 97, ikut: 'seconds', lama: 1900, setelah: '.rh-alas' }), alas()),
      acara: i => ACARA[i % ACARA.length](),
      hadir: hias('gl-meja rh-papan', k('papan', { x: 50, t: 13, w: 88, setelah: '.k-gorga', isi: '', cls: 'rh-papan-nama' }), '<b class="rh-tulisan">Kami tunggu</b>', '<span class="rh-seru"><i>Horas!</i><i>Horas!</i><i>Horas!</i></span>', k('tandok-penuh', { x: 82, b: 3, w: 24, setelah: '.rh-alas' }), k('pinggan', { x: 24, b: 3, w: 35, setelah: '.rh-alas' }), alas(-4), pita('gorga', { t: -1.4 })),
      bantuUcapan: '<button type="button" class="gl-tautan rh-umpasa">Tambahkan umpasa</button>',
      bawahHadir: hias('rh-jamuan', k('teko', { x: 14, b: 21, w: 28, setelah: '.k-tenun' }), k('sirih', { x: 85, b: 20, w: 27, setelah: '.k-tenun' }), k('lappet', { x: 53, b: 22, w: 48, setelah: '.k-tenun' }), k('cangkir', { x: 31, b: 13, w: 18, setelah: '.k-tenun', isi: uap }), k('arsik', { x: 64, b: 10, w: 50, setelah: '.k-tenun', isi: uap }), pita('tenun', { b: -1, w: 134 })),
      hadiah: hias('gl-meja rh-tumpak', k('tandok', { x: 50, b: 7, w: 48, setelah: '.rh-alas', cls: 'rh-tandok', isi: dalam(`<img src="${src('amplop')}" alt="" class="rh-amplop"/><img src="${src('amplop')}" alt="" class="rh-amplop rh-amplop-dua"/>${bagian('tandok-depan', [0, 0, 100, 100], 'rh-depan')}`, 'rh-atas') }), k('sudut', { x: 14, b: 2, w: 36, setelah: '.rh-alas', cls: 'rh-tepi' }), k('kopi', { x: 88, b: 5, w: 30, setelah: '.rh-alas' }), alas()),
      atasUcapan: hias('rh-bulan-doa', k('bulan', { x: 50, b: 0, w: 30, cls: 'rh-bulan' })),
      // Dusk on the lake. The two of them give thanks, and the great boat goes home.
      penutup: `<p class="rh-horas" data-masuk="naik" lang="bbc">Horas! Horas! Horas!</p>${hias('gl-pentas rh-pulang', kawanan('rh-kawanan-dua', 3), pita('samosir', { b: 62, w: 150, cls: 'rh-senja' }), pita('air-3', { b: 48, w: 160, gerak: 'arus', cls: 'rh-senja' }), k('solu-bolon', { x: 60, b: 53, w: 44, cls: 'rh-lintas' }), pita('air-4', { b: 35, w: 160, gerak: 'arus', cermin: true }), k('rumah', { x: 22, b: 22, w: 58, setelah: '.k-semak' }), k('pinus', { x: 92, b: 20, w: 32, setelah: '.k-semak' }), pita('semak', { b: 6, w: 150 }), k('ina-sembah', { x: 53, b: 8, w: 20.8, setelah: '.k-untai' }), k('ama-sembah', { x: 74, b: 8, w: 22, setelah: '.k-untai' }), k('untai', { x: 50, b: -7, w: 114 }))}`,
      kaki: { mempelai: '', cerita: `<div class="rh-dasar-akhir rh-dari-${dalamnya(bab - 1)}">${hias('rh-seberang', k('solu-bolon', { x: 50, b: 20, w: 66, gerak: 'apung', setelah: '.k-air-4' }), pita('air-4', { b: -3, w: 150, gerak: 'arus' }))}</div>`, galeri: hias('rh-lis', pita('gorga', { b: -1 })), acara: '', hadiah: '', ucapan: '' },
    };
  },
};
