import { ATLAS } from './lamiang-atlas.js';
import { langkah } from './lamiang-adat.js';
import { alatDari } from './gulir.js';
import { MANIK, benang, butir, lembar, lintasan, panjang, rangkai, untaian } from './manik.js';
import { escapeHTML as esc } from './utils.js';

// Lamiang: a Dayak Ngaju wedding in beadwork. Every drawing is strung bead by bead. Three threads close the gate on the cover and
// are cut one after another; from the two portraits run two threads, a red lamiang joins them, and that one thread leads
// down the river, past every section, to the closing words, where it becomes a necklace.
const FOLDER = '/assets/lamiang/', { k, hias } = alatDari(FOLDER, ATLAS);
const src = name => `${FOLDER}${name}.webp`;
const pita = (name, at, more = {}) => k(name, { w: 130, ...at, ...more });
/** A part of a drawing that moves by itself. Its place is given in hundredths of the whole drawing. */
const bagian = (name, [x, y, w, h], cls = '') => `<img src="${src(name)}" alt="" class="${cls}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" decoding="async"/>`;
const dalam = (html, cls = '') => `<span class="lm-dalam ${cls}">${html}</span>`;
/** A figure with two poses. The second one stands on the same spot and is not part of the drawing that is strung. */
const tokoh = (name, other, at) => { const [w, h] = ATLAS[name], [ow, oh] = ATLAS[other]; return k(name, { ...at, cls: `lm-tokoh ${at.cls || ''}`, isi: `<span class="lm-pose"><img src="${src(other)}" alt="" style="left:${(50 - ow / w * 50).toFixed(1)}%;top:${(100 - oh / h * 100).toFixed(1)}%;width:${(ow / w * 100).toFixed(1)}%;height:${(oh / h * 100).toFixed(1)}%" decoding="async"/></span>` }); };

// The hornbill: four drawings of the wings, one that perches and one that bows. All have the eye in the same place.
const SAYAP = ['naik', 'datar', 'turun', 'luncur'], KAKI = [72, 81];
const tingang = ({ x, b, w = 20, kiri = false, saat, setelah, cls = '' }) => `<span class="k lm-tingang${kiri ? ' k-cermin' : ''} ${cls}" style="--x:${(x + (kiri ? 1 : -1) * (KAKI[0] - 50) / 100 * w).toFixed(2)};--b:${(b - (100 - KAKI[1]) / 100 * w * 454 / 420).toFixed(2)};--w:${w};--r:420/454" data-masuk="terbang" data-lama="3300"${saat !== undefined ? ` data-saat="${saat}"` : ''}${setelah ? ` data-setelah="${setelah}"` : ''}><span class="k-gerak"><span class="k-isi">${[...SAYAP, 'hormat', 'hinggap'].map(pose => `<img src="${src(`tingang-${pose}`)}" alt="" data-pose="${pose}" decoding="async"/>`).join('')}</span></span></span>`;

const RAK = [21.22, 19.75, 57.98, 50.18];
const garantung = at => k('garantung', { isi: dalam(`${bagian('gong', RAK, 'lm-gong')}<canvas class="lm-cincin" style="left:${RAK[0]}%;top:${RAK[1]}%;width:${RAK[2]}%;height:${RAK[3]}%"></canvas>`, 'lm-gantungan') + dalam('<i></i><i></i>', 'lm-gema'), ...at });

const tanah = (b = -3, w = 152) => pita('hutan-4', { b, w, cls: 'lm-tanah' });
const BINGKAI = {
  berdua: photo => hias('gl-bingkai gl-bingkai-persegi', k('persegi', { b: 0, w: 97, isi: photo, lama: 2100 })),
  pertama: photo => hias('gl-bingkai gl-bingkai-oval lm-mahkota', k('oval', { b: 1, w: 74, isi: photo }), k('mahkota', { x: 50, b: 77, w: 29, setelah: '.k-oval' })),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval lm-mahkota', k('oval', { b: 1, w: 74, isi: photo }), k('ikat', { x: 50, b: 85, w: 33, setelah: '.k-oval' })),
};
// Manasai: women and men in turn, in one ring in front of the longhouse. Their places are worked out by `manasai`.
const PENARI = 6;
const lingkaran = Array.from({ length: PENARI }, (_, i) => tokoh(i % 2 ? 'penari-3' : 'penari-1', i % 2 ? 'penari-4' : 'penari-2', { ...tempat(i, 0), setelah: '.lm-halaman', cls: 'lm-penari' })).join('');
function tempat(i, turn) { const a = ((i + .5) / PENARI + turn) * Math.PI * 2, near = Math.cos(a); return { x: 50 + Math.sin(a) * 36, b: 30 - near * 10, w: 25 }; }

const ACARA = [
  // The adat ceremony: the tree of life between the jar and the gongs.
  () => hias('gl-pentas lm-upacara', k('pohon', { x: 3, b: 14, w: 42, setelah: '.lm-tanah' }), k('palem', { x: 95, b: 14, w: 42, setelah: '.lm-tanah', cermin: true }), k('garing', { x: 50, b: 12, w: 70, setelah: '.lm-tanah', lama: 2200 }), k('balanga', { x: 17, b: 9, w: 27, setelah: '.lm-tanah' }), k('gong-rebah', { x: 83, b: 9, w: 34, setelah: '.lm-tanah' }), tanah(-6)),
  () => hias('gl-pentas lm-manasai', k('pohon', { x: 4, b: 44, w: 40, setelah: '.lm-halaman' }), k('palem', { x: 97, b: 44, w: 40, setelah: '.lm-halaman', cermin: true }), k('betang', { x: 50, b: 40, w: 98, lama: 2000, setelah: '.lm-halaman' }), pita('halaman', { b: -6, w: 206, cls: 'lm-halaman' }), lingkaran, tanah(-17)),
  // A third party: the music that goes with it.
  () => hias('gl-pentas lm-musik', k('lanting', { x: 50, b: 20, w: 74, setelah: '.lm-tanah' }), k('gandang', { x: 20, b: 10, w: 21, setelah: '.lm-tanah' }), k('kecapi', { x: 78, b: 9, w: 14, putar: 8, setelah: '.lm-tanah' }), k('suling', { x: 60, b: 10, w: 5.4, putar: -7, setelah: '.lm-tanah' }), k('gong-rebah', { x: 41, b: 8, w: 32, setelah: '.lm-tanah' }), tanah(-6)),
];

// Every wish lights one firefly over the bank of the river, in rows that wander a little.
const KUNANG = Array.from({ length: 30 }, (_, i) => { const row = Math.floor(i / 5), at = i % 5; return [11 + at * 19.4 + (row % 2 ? 4 : -3) + ((i * .618) % 1 - .5) * 8, 8 + row * 16.6 + ((i * .37) % 1 - .5) * 8, 7.6 + ((i * .754) % 1) * 3.6]; });
const kunang = i => { const [x, y, w] = KUNANG[i % KUNANG.length]; return `<i class="lm-kunang lm-kunang-${i % 3 + 1}" style="--x:${x.toFixed(1)};--y:${y.toFixed(1)};--w:${w.toFixed(1)};--d:${-(i * 1.7 % 7).toFixed(1)}s;--miring:${(i * 47) % 80 - 40}deg"></i>`; };

// ---- what moves
const tidur = ms => new Promise(done => setTimeout(done, ms));
/** Runs `step(now)` for every frame while `el` is on the screen. */
function selama(el, step) { let on = false, frame = 0; const loop = now => { frame = 0; if (!on || !el.isConnected) return; step(now); frame = requestAnimationFrame(loop); }; new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !frame) frame = requestAnimationFrame(loop); }, { rootMargin: '10% 0px' }).observe(el); }
const mulai = (el, name, then) => { const there = () => name === 'jadi' ? el.classList.contains('jadi') : el.hasAttribute(name); if (there()) { then(); return; } new MutationObserver((_, self) => { if (there()) { self.disconnect(); then(); } }).observe(el, { attributeFilter: ['class', name] }); };

function pose(el, name) { for (const image of el.querySelectorAll('[data-pose]')) image.style.opacity = image.dataset.pose === name ? 1 : 0; }
/** A hornbill comes in from the side it looks away from, glides, brakes with its wings up and perches. Now and then it bows. */
function burung(el, diam) {
  mulai(el, 'data-ada', () => {
    if (diam()) { pose(el, 'hinggap'); return; } const body = el.querySelector('.k-gerak'), T = 3000, at = (x, y, turn, size) => ({ transform: `translate(${x}%,${y}%) rotate(${turn}deg) scale(${size})` });
    body.animate([{ ...at(-430, -120, -4, .8), easing: 'cubic-bezier(.3,.3,.6,1)' }, { ...at(-190, -205, 6, .9), offset: .45, easing: 'cubic-bezier(.4,0,.7,1)' }, { ...at(-34, -58, 8, .98), offset: .82, easing: 'cubic-bezier(.2,.4,.4,1)' }, { ...at(-7, -26, -12, 1), offset: .93 }, at(0, 0, 0, 1)], { duration: T, fill: 'backwards' });
    let start = 0; const beat = now => { start ||= now; const t = (now - start) / T; if (t >= 1) { pose(el, 'hinggap'); void rukuk(); return; } pose(el, t > .9 ? 'naik' : t > .5 && t < .82 ? 'luncur' : ['naik', 'datar', 'turun', 'datar'][Math.floor((now - start) / 95) % 4]); requestAnimationFrame(beat); }; requestAnimationFrame(beat);
  });
  async function rukuk() { const late = el.classList.contains('k-cermin') ? 1500 : 0; await tidur(1400 + late); while (el.isConnected) { if (el.closest('.tampak')) { pose(el, 'hormat'); await tidur(760); pose(el, 'hinggap'); await tidur(380); pose(el, 'hormat'); await tidur(620); pose(el, 'hinggap'); } await tidur(5200); } }
}

/** The cover: three threads between the posts, and two pairs of fighters who break them. */
let gerbang = null;
const JURUS = [[.42, 0], [.6, 1], [.5, 0]];
function sampul(cover, diam) {
  const canvas = cover.querySelector('.lm-benang'), gate = cover.querySelector('.k-gapura'), people = [...cover.querySelectorAll('.lm-pesilat')]; if (!canvas || !gate) return null;
  const { merah: M, kuning: K, putih: P, hitam: T, garis, titik, bunga } = MANIK, flowers = [MANIK['kembang-merah'], MANIK['kembang-putih'], MANIK['kembang-kuning']];
  // Short rows of small beads with a flower in between; the patterned bead lies next to the flower.
  const row = n => i => { const at = i % 11; return !at ? [flowers[(i / 11 + n) % 3], 2] : at === 1 || at === 10 ? [[garis, titik, bunga][n], 1.25] : [[T, P, K, M, M, K, P, T][at - 2], 1]; };
  const threads = benang(canvas, () => { const g = { left: gate.offsetLeft - gate.offsetWidth / 2, wide: gate.offsetWidth, tall: gate.offsetHeight, top: gate.offsetTop + gate.offsetParent.offsetTop }; return [[.226, .026], [.572, .026], [.822, .032]].map(([y, sag], n) => ({ x0: g.left + g.wide * .188, x1: g.left + g.wide * .811, y: g.top + g.tall * y, sag: g.tall * sag, size: g.wide * .0215, beads: row(n) })); });
  const jurus = (el, on) => { el.toggleAttribute('data-jurus', on); if (diam()) return; const side = el.classList.contains('k-kanan') ? -1 : 1; el.querySelector('.k-gerak').animate([{ transform: 'none' }, { transform: `translateX(${side * (on ? 9 : -3)}%)`, offset: .4 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.6,.3,1)' }); };
  let turn = 0; if (people.length) setInterval(() => { if (diam() || document.hidden || !('siap' in cover.dataset) || 'buka' in cover.dataset) return; const el = people[turn % people.length]; jurus(el, !el.hasAttribute('data-jurus')); turn += 1; }, 1700);
  mulai(gate, 'jadi', () => { canvas.dataset.ada = ''; });
  return {
    async putus() { people.forEach(el => el.removeAttribute('data-jurus')); for (const [i, [where, who]] of JURUS.entries()) { if (people[who]) jurus(people[who], true); await tidur(i ? 150 : 110); threads.putus(i, where, 6); await tidur(270); if (people[who]) jurus(people[who], false); } },
    pasang: () => { threads.pasang(); people.forEach(el => el.removeAttribute('data-jurus')); },
  };
}

/** Where an element lies inside `root`, without the way it still has to come in: a card that is about to rise is measured where it will be. */
function kotak(el, root) { const w = el.offsetWidth, h = el.offsetHeight; let l = el.classList.contains('k') ? -w / 2 : 0, t = 0; for (let e = el; e && e !== root; e = e.offsetParent) { l += e.offsetLeft; t += e.offsetTop; } return { l, t, r: l + w, b: t + h, w, h }; }

/** The river between the chapters, seen from above: it bends around every card. Returns its course, in pixels of the section. */
function alur(section) {
  const wide = section.offsetWidth, u = wide / 100, cards = [...section.querySelectorAll('.gl-kartu')].map(el => kotak(el, section)); if (!cards.length || !wide) return [];
  const way = [[-9 * u, cards[0].t - 23 * u, 1, .12]]; cards.forEach(({ t, b, h }, i) => { const x = (i % 2 ? 13 : 87) * u, inset = Math.min(16 * u, h * .3); way.push([x, t + inset, 0, 1], [x, b - inset, 0, 1]); });
  const last = cards.length % 2 ? -1 : 1; way.push([last < 0 ? -9 * u : 109 * u, cards.at(-1).b + 27 * u, last, .12]); return lintasan(way);
}
function sungai(section, line) {
  const canvas = section.querySelector('.lm-sungai'), water = new Image(); water.src = src('arus');
  const draw = async () => {
    const [sheet] = await Promise.all([lembar(), water.decode()]); const course = line(); if (!course.length) return; const w = section.offsetWidth, h = section.offsetHeight, u = w / 100, scale = Math.min(2, devicePixelRatio || 1, Math.sqrt(13e6 / (w * h))), wide = 15.5 * u, bead = 1.75 * u; canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); const pen = canvas.getContext('2d'); pen.scale(scale, scale);
    const path = off => { pen.beginPath(); course.forEach(([x, y]) => pen.lineTo(x, y + off)); }; pen.lineJoin = 'round'; for (const [more, tone] of [[13, '#0a1a1022'], [8, '#0a1a1033'], [4, '#0a1a1059']]) { path(4); pen.lineWidth = wide + more; pen.strokeStyle = tone; pen.stroke(); }
    const tall = water.naturalHeight, k = tall / wide, many = water.naturalWidth, sudut = i => { const a = course[Math.max(0, i - 1)], b = course[Math.min(course.length - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    course.forEach(([x, y, s], i) => { const next = course[i + 1]; if (!next) return; const step = (next[2] - s) * 2.1 + .6, from = (s * k) % many, take = Math.min(step * k, many - from), t = sudut(i); pen.setTransform(scale * Math.cos(t), scale * Math.sin(t), -scale * Math.sin(t), scale * Math.cos(t), scale * x, scale * y); pen.drawImage(water, from, 0, take, tall, 0, -wide / 2, step, wide); });
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    for (const side of [-1, 1]) { let far = 0, before = null; course.forEach(([x, y], i) => { const t = sudut(i), px = x - Math.sin(t) * side * wide / 2, py = y + Math.cos(t) * side * wide / 2; if (before) far += Math.hypot(px - before[0], py - before[1]); before = [px, py]; if (far >= bead * .94 || !i) { far = 0; butir(pen, sheet, MANIK.kuning, px, py, t, bead); } }); }
    canvas.dataset.ada = '';
  };
  // A canvas this large is only kept on the page while the reader is near it.
  new IntersectionObserver(([e]) => { canvas.hidden = !e.isIntersecting; }, { rootMargin: '60% 0px' }).observe(section);
  let wait = 0; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => void draw().catch(() => {}), 80); }).observe(section);
}

/** Where the thread runs. It keeps to the margin, passes behind every scene, and crosses the page where a new scene begins. */
function rute(page, box, course) {
  const root = box.parentElement, wide = root.offsetWidth, high = root.offsetHeight, u = wide / 100, v = innerHeight, m = Math.min(14, 3.6 * u), size = Math.max(9.5, Math.min(12.5, 2.75 * u)), out = [];
  const at = el => kotak(el, root), side = s => s < 0 ? m : wide - m, one = name => page.querySelector(name);
  const joint = at(one('.lm-temu')), mid = wide / 2;
  page.querySelectorAll('.gl-orang').forEach((person, i) => {
    const s = i ? 1 : -1, frame = person.querySelector('.k-oval'), o = frame ? at(frame) : null, y0 = o ? o.t + o.h * .5 : at(person).t, x0 = o ? (s < 0 ? o.l + o.w * .025 : o.r - o.w * .025) : side(s);
    out.push({ points: [[x0, y0, 0, 1], [side(s), y0 + 44 * u, 0, 1], [side(s), Math.max(y0 + 60 * u, joint.t - 25 * u), 0, 1], [mid + s * size * .1, joint.t + size * .4, -s * .25, 1]], size, from: y0, to: joint.t });
  });
  const sections = Object.fromEntries([...page.querySelectorAll('#invitation-content .gl-bagian')].map(el => [el.dataset.bagian, el])); let s = -1, end = [mid, joint.b - size * .4, 0, 1], from = joint.b, points = [end];
  const close = (to, more = {}) => { if (points.length > 1) out.push({ points, size, from, to, ...more }); };
  if (sections.cerita && course.length) {
    const top = at(sections.cerita).t, line = course.map(([x, y, run]) => [x, y + top, run]), a = line.findIndex(p => p[0] > 27 * u), many = sections.cerita.querySelectorAll('.gl-kartu').length; s = many % 2 ? -1 : 1; let z = line.length - 1; while (z > a && (s < 0 ? line[z][0] < 24 * u : line[z][0] > 76 * u)) z--;
    const enter = line[a], leave = line[z], angle = i => { const p = line[i - 1], q = line[i + 1]; return [(q[0] - p[0]) / (q[2] - p[2]), (q[1] - p[1]) / (q[2] - p[2])]; }; points.push([m, top + 10 * u, 0, 1], [enter[0], enter[1], ...angle(a)]); close(enter[1] + v * .1);
    const river = line.slice(a, z + 1).map(([x, y, run]) => [x, y, run - enter[2]]); out.push({ line: river, size, from: enter[1] + v * .18, to: leave[1] + v * .18, sungai: true }); from = leave[1] + v * .18; points = [[leave[0], leave[1], ...angle(z)], [side(s), leave[1] + 16 * u, 0, 1]];
  }
  const cross = (key, down) => { const box = at(key); points.push([side(s), box.t + 3 * u, 0, 1]); s = -s; points.push([side(s), box.t + down, 0, 1]); };
  // Where the guests string their own beads, the thread stays behind the post.
  if (sections.galeri) points.push([side(s), at(sections.galeri).b - 20 * u, 0, 1]);
  if (sections.hitung) cross(sections.hitung, 72 * u);
  page.querySelectorAll('.gl-satu-acara').forEach((el, i) => { if (!i) cross(el, 66 * u); }); for (const key of ['hadiah', 'ucapan']) if (sections[key]) cross(sections[key], 52 * u);
  const last = sections.penutup, knot = last && one('.lm-kalung');
  if (!knot) { const foot = high - 30 * u; points.push([side(s), foot, 0, 1]); close(foot); return { out, size }; }
  const a = at(knot), words = at(last.querySelector('.gl-isi')), pearl = at(one('.lm-liontin')); points.push([side(s), Math.max(points.at(-1)[1] + 4 * u, a.t - 40 * u), 0, 1], [mid, a.t + size * .4, 0, 1]); close(a.t);
  for (const w of [-1, 1]) out.push({ points: [[mid + w * size * .1, a.b - size * .4, w * .35, 1], [side(w), a.b + 34 * u, 0, 1], [side(w), Math.max(a.b + 50 * u, words.b - 16 * u), 0, 1], [mid + w * size * .1, pearl.t + size * .4, -w * .35, 1]], size, from: a.b, to: pearl.t }); return { out, size };
}

/** A guest who comes gets a bead with a pattern, strung next to the ones of the family, and their name on the board. */
function papan(page, diam) {
  const board = page.querySelector('.lm-tulisan'), form = page.querySelector('#rsvp-form'), scene = board?.closest('.gl-hias'), canvas = scene?.querySelector('.lm-tali'); if (!board || !form || !canvas) return;
  const OPEN = 'Kami tunggu', pen = canvas.getContext('2d'), { merah: M, kuning: K, putih: P, hitam: T, titik, garis, bunga } = MANIK; let now = OPEN, sheet = null, seen = false, family = [], guests = 0, run = 0, slide = 1, line = [], size = 9, rows = [];
  const fit = text => { board.textContent = text; board.style.setProperty('--panjang', Math.max(11, text.length)); }; fit(OPEN);
  const big = 2.15, wanted = () => { const name = form.elements.name.value.trim().replace(/\s+/g, ' ').slice(0, 32); return form.elements.attendance.value === 'yes' && name ? name : OPEN; };
  const lay = () => {
    const w = canvas.offsetWidth, h = canvas.offsetHeight; if (!w) return; const scale = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); pen.setTransform(scale, 0, 0, scale, 0, 0); size = w * .026; const sag = h * .62, y0 = h * .1;
    line = Array.from({ length: 401 }, (_, i) => { const t = i / 400; return [w * t, y0 + sag * 4 * t * (1 - t), 0]; }); line.forEach((p, i) => { if (i) p[2] = line[i - 1][2] + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]); });
    // The family's beads fill the right half; what a guest adds lies to the left of them.
    family = []; let used = 0, i = 0; const pattern = [M, M, K, T, P, T, K, M, M, K, garis, K], half = line.at(-1)[2] * .47; while (used < half) { const kind = pattern[i++ % 12], times = kind === garis ? 1.5 : 1, long = panjang(kind, size * times); family.push([kind, times, line.at(-1)[2] - used - long / 2]); used += long * .98; } rows = [line.at(-1)[2] - used]; draw();
  };
  const place = s => { let j = 1; while (j < 400 && line[j][2] < s) j++; const a = line[j - 1], b = line[j], f = (s - a[2]) / (b[2] - a[2] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const draw = () => {
    if (!sheet || !line.length) return; pen.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight); pen.beginPath(); line.forEach(([x, y]) => pen.lineTo(x, y)); pen.strokeStyle = '#d9b25a'; pen.lineWidth = Math.max(1.2, size * .15); pen.stroke();
    for (const [kind, times, s] of family) { const [x, y, turn] = place(s); butir(pen, sheet, kind, x, y, turn, size * times); }
    let edge = rows[0]; for (let i = 0; i < guests; i++) { const kind = [bunga, titik, garis][i % 3], long = panjang(kind, size * big), rest = edge - long / 2, s = i === guests - 1 && slide < 1 ? rest * slide : rest, [x, y, turn] = place(Math.max(long / 2, s)); butir(pen, sheet, kind, x, y, turn, size * big); edge -= long * .98; }
  };
  const string = () => { cancelAnimationFrame(run); if (diam()) { slide = 1; draw(); return; } let since = 0; slide = 0; const step = time => { since ||= time; const t = Math.min(1, (time - since) / 1500); slide = t < .92 ? (t / .92) ** 1.7 : 1; draw(); if (t < 1) run = requestAnimationFrame(step); }; run = requestAnimationFrame(step); };
  const write = () => { if (wanted() === now) return; const before = now; now = wanted(); if (now === OPEN) guests = Math.max(0, guests - 1); else if (before === OPEN) guests += 1; else { guests = Math.max(1, guests); } scene.toggleAttribute('data-ganti', !diam()); setTimeout(() => { fit(now); scene.removeAttribute('data-ganti'); }, diam() ? 0 : now === OPEN ? 300 : 1350); if (now === OPEN) draw(); else string(); };
  new ResizeObserver(lay).observe(canvas); void lembar().then(s => { sheet = s; lay(); }).catch(() => {}); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) write(); }, { threshold: .5 }).observe(scene); form.addEventListener('change', () => { if (seen) write(); });
}

/** The ring dances: a step, a rest, a step, and with every second step the arms change. The near side moves to the right. */
function manasai(scene, diam) {
  const people = [...scene.querySelectorAll('.lm-penari')], BEAT = 860; if (!people.length) return; let start = 0, before = -1;
  const put = time => {
    const beat = Math.floor(time / BEAT), f = time / BEAT - beat, go = f < .62 ? (1 - Math.cos(f / .62 * Math.PI)) / 2 : 1, turn = (beat + go) / 46, s = scene.offsetWidth / 100;
    people.forEach((el, i) => { const a = tempat(i, 0), b = tempat(i, turn), near = (30 - b.b) / 10, hop = Math.sin(Math.min(1, f / .62) * Math.PI) * .9; el.style.translate = `${((b.x - a.x) * s).toFixed(2)}px ${((a.b - b.b - hop) * s).toFixed(2)}px`; el.style.scale = (.86 + near * .14).toFixed(3); el.style.zIndex = Math.round(20 + near * 10); });
    if (beat !== before) { before = beat; const up = Math.floor(beat / 2) % 2 > 0; people.forEach(el => el.toggleAttribute('data-jurus', up)); }
  };
  put(0); if (diam()) return; let ready = 0; people.forEach(el => mulai(el, 'jadi', () => { ready += 1; })); selama(scene, now => { if (ready < people.length || diam()) return; start ||= now; put(now - start); });
}

/** Sixty beads around the rim of the gong; the lamiang moves on by one for every second. */
let detik = null;
function cincin(canvas, page) {
  const pen = canvas.getContext('2d'), number = page.querySelector('[data-count=seconds]'), { merah: M, kuning: K, putih: P, hitam: T } = MANIK; let sheet = null, at = 0;
  const draw = () => {
    const w = canvas.offsetWidth, h = canvas.offsetHeight; if (!sheet || !w) return; const scale = Math.min(2, devicePixelRatio || 1); if (canvas.width !== Math.round(w * scale)) { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); }
    pen.setTransform(scale, 0, 0, scale, 0, 0); pen.clearRect(0, 0, w, h); const r = w * .5 - w * .035, x0 = w / 2, y0 = h - w / 2, size = 2 * Math.PI * r / 60; for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30 - Math.PI / 2, five = !(i % 5); butir(pen, sheet, five ? K : [T, M, P, M][i % 5 - 1], x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, a + Math.PI / 2, size * (five ? 1.16 : 1.02)); }
    const a = at * Math.PI / 30 - Math.PI / 2; butir(pen, sheet, MANIK.lamiang, x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, a + Math.PI / 2, size * 1.62);
  };
  const now = () => (60 - Number(number?.textContent || 0)) % 60; at = now(); void lembar().then(s => { sheet = s; draw(); }).catch(() => {}); new ResizeObserver(draw).observe(canvas);
  return () => { const to = now(), from = to ? to - 1 : -1; let since = 0; const step = time => { since ||= time; const t = Math.min(1, (time - since) / 420); at = from + (1 - (1 - t) ** 3); draw(); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
}
function pukul(el) {
  const gong = el.querySelector('.lm-gantungan'), mallet = el.closest('.gl-hias').querySelector('.lm-pemukul .k-gerak'), waves = el.querySelectorAll('.lm-gema i');
  mallet?.animate([{ transform: 'none' }, { transform: 'translate(9%,-6%) rotate(9deg)', offset: .3, easing: 'cubic-bezier(.6,0,1,.7)' }, { transform: 'translate(-17%,3%) rotate(-5deg)', offset: .48, easing: 'cubic-bezier(0,.5,.4,1)' }, { transform: 'none' }], { duration: 820 });
  gong.animate([{ transform: 'none' }, { transform: 'rotate(1.5deg)', offset: .16 }, { transform: 'rotate(-1.1deg)', offset: .42 }, { transform: 'rotate(.5deg)', offset: .7 }, { transform: 'none' }], { duration: 780, delay: 380, easing: 'ease-in-out' });
  waves.forEach((wave, i) => wave.animate([{ opacity: .8, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 760, delay: 390 + i * 150, easing: 'ease-out' })); setTimeout(() => detik?.(), 380);
}

const PERAHU = `<canvas class="lm-sungai" aria-hidden="true"></canvas><span class="lm-perahu" aria-hidden="true"><span><img src="${src('tingang-hinggap')}" alt="" class="lm-penumpang" loading="lazy"/><img src="${src('dayung')}" alt="" class="lm-dayung" loading="lazy"/><img src="${src('jukung')}" alt="" loading="lazy"/></span></span>`;
function hidup(page, { diam }) {
  gerbang = sampul(page.querySelector('.gl-sampul'), diam); page.querySelectorAll('.lm-tingang').forEach(el => burung(el, diam)); page.querySelectorAll('.lm-manasai').forEach(el => manasai(el, diam)); papan(page, diam);
  const ring = page.querySelector('.lm-cincin'); detik = ring ? cincin(ring, page) : null;
  const content = page.querySelector('#invitation-content'), story = page.querySelector('.gl-cerita'), box = document.createElement('div'); box.className = 'lm-untai'; box.setAttribute('aria-hidden', 'true'); content.prepend(box);
  let course = [], river = null, front = 0, place = null, frame = 0; if (story) { story.insertAdjacentHTML('afterbegin', PERAHU); sungai(story, () => alur(story)); }
  const thread = untaian(box, () => { course = story ? alur(story) : []; const { out } = rute(page, box, course); river = out.find(leg => leg.sungai) || null; return out; }, diam);
  const boat = page.querySelector('.lm-perahu'), knots = [...page.querySelectorAll('.lm-simpul')];
  // The boat draws the thread behind it down the river. It follows the reader a little late, as something that floats does.
  const sail = () => {
    frame = 0; if (!boat || !river) return; const want = Math.max(0, Math.min(1, (front - river.from) / (river.to - river.from))), before = place; place = place === null || diam() ? want : place + (want - place) * .14; if (Math.abs(want - place) < .0004) place = want;
    const line = river.line, s = place * line.at(-1)[2]; let j = 1; while (j < line.length - 1 && line[j][2] < s) j++; const [x, y] = line[j], [px, py] = line[Math.max(0, j - 6)], [nx, ny] = line[Math.min(line.length - 1, j + 6)], top = story.offsetTop, dx = nx - px, steep = Math.atan2(ny - py, Math.abs(dx) || .01);
    boat.style.transform = `translate(${x.toFixed(1)}px,${(y - top).toFixed(1)}px) rotate(${(Math.sign(dx || 1) * Math.min(.16, steep * .16)).toFixed(3)}rad)`; if (Math.abs(dx) > 5) boat.dataset.arah = dx > 0 ? 'kanan' : 'kiri'; boat.toggleAttribute('data-ada', want > 0 || front > river.from - innerHeight * .3);
    if (place !== want || place !== before) frame = requestAnimationFrame(sail);
  };
  const follow = () => { if (content.hidden) return; const r = box.getBoundingClientRect(); front = innerHeight * .74 - r.top; thread.move(front); for (const knot of knots) if (!knot.hasAttribute('data-ada') && knot.getBoundingClientRect().top < innerHeight * .74) knot.dataset.ada = ''; frame ||= requestAnimationFrame(sail); };
  let wait = 0; addEventListener('scroll', () => { wait ||= requestAnimationFrame(() => { wait = 0; follow(); }); }, { passive: true }); new ResizeObserver(() => setTimeout(follow, 140)).observe(box);
}

const langit = name => `<img src="${src(`latar-${name}`)}" alt="" loading="lazy"/>`;
// The night of the wishes turns into the red morning of the closing words, behind the same layers.
const MALAM_KE_FAJAR = `<span class="lm-langit">${langit('senja')}${langit('malam')}</span>`;
const simpul = (cls, extra = '') => `<span class="lm-simpul ${cls}" aria-hidden="true"><i></i>${extra}</span>`;

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari itu',
    hadir: ['Bisa datang?', 'Kalau bisa, satu manik kami untai untukmu.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Setiap doa menyalakan satu kunang-kunang di tepi sungai.'], penutup: 'Terima kasih',
  },
  latar: { hitung: langit('malam'), acara: langit('pagi'), ucapan: MALAM_KE_FAJAR, penutup: MALAM_KE_FAJAR },
  kain: { kolom: 5, baris: 2, batas: KUNANG.length, bunga: kunang },
  gambar: rangkai, lamaBuka: 2900, tundaIsi: 1250, tundaNama: 1500, pukul, hidup,
  buka: () => void gerbang?.putus(), tutup: () => gerbang?.pasang(),
  hiasan: data => {
    const rites = data.sections.rites === false ? [] : langkah(data.rites);
    return {
      // Lawang sakepeng: three threads close the gate, and the fighters of the two families wait beside it.
      sampul: () => `<div class="lm-kain-hitam" aria-hidden="true"></div><div class="gl-hias lm-gerbang" aria-hidden="true">${pita('hutan-4', { b: 4, w: 152, segera: true, cls: 'lm-belakang' })}${k('gapura', { x: 50, b: 8, w: 118, segera: true, lama: 2600 })}</div><canvas class="lm-benang" aria-hidden="true"></canvas><div class="gl-hias lm-gerbang lm-depan" aria-hidden="true">${pita('pita-wajik', { b: -4, segera: true, cls: 'lm-lantai' })}${tokoh('pesilat-1', 'pesilat-2', { x: 13, b: 6, w: 28, segera: true, setelah: '.lm-lantai', cls: 'lm-pesilat k-kiri' })}${tokoh('pesilat-3', 'pesilat-4', { x: 87, b: 6, w: 25.7, segera: true, setelah: '.lm-lantai', cls: 'lm-pesilat k-kanan' })}</div>`,
      salam: '<p class="lm-salam" data-masuk="naik"><span lang="nij">Tabe salamat lingu nalatai</span><small>Selamat bertemu, semoga dalam keadaan bahagia</small></p>',
      pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${src('latar-pagi')}" alt=""/>${k('matahari', { x: 80, b: 105, w: 27, lapis: -10, cls: 'lm-matahari' })}${k('awan', { x: 17, b: 124, w: 40, gerak: 'hanyut', lapis: 8 })}${k('awan-kecil', { x: 88, b: 131, w: 26, gerak: 'hanyut', lapis: 7, cermin: true })}${pita('hutan-1', { b: 76, w: 158, lapis: 6 })}${pita('hutan-2', { b: 57, w: 152, lapis: 4.5 })}${pita('hutan-3', { b: 42, w: 150, lapis: 2 })}${k('betang', { x: 50, b: 49, w: 100, lapis: 1, lama: 2200, saat: .02 })}${tingang({ x: 33, b: 89.4, w: 27, saat: .1, cls: 'lm-di-atap' })}${tingang({ x: 67, b: 89.4, w: 27, kiri: true, saat: .13, cls: 'lm-di-atap' })}${pita('air-1', { b: 31, w: 160, lapis: 0, gerak: 'arus' })}${k('jukung-kecil', { x: 60, b: 48, w: 30, lapis: -.4, saat: .05, cls: 'lm-lintas' })}${pita('air-2', { b: 17, w: 164, lapis: -1.4, gerak: 'arus', cermin: true })}${k('lanting', { x: 82, b: 32, w: 42, lapis: -1.8, saat: .07, gerak: 'apung' })}${k('jukung', { x: 33, b: 34, w: 44, lapis: -2.4, saat: .17, gerak: 'apung' })}${pita('air-3', { b: 2, w: 170, lapis: -3.4, gerak: 'arus' })}${k('pohon', { x: 0, b: 14, w: 50, lapis: -5, saat: .05 })}${k('palem', { x: 100, b: 8, w: 40, lapis: -5.4, saat: .09, cermin: true })}${pita('hutan-4', { b: -3, w: 154, lapis: -8 })}${k('sudut', { x: 17, b: -6, w: 46, lapis: -12, saat: .2, cls: 'lm-tepi' })}${k('sudut', { x: 83, b: -6, w: 46, cermin: true, lapis: -12, saat: .22, cls: 'lm-tepi' })}</div>`,
      ayat: '<span class="gl-ayat-bunga lm-ayat" aria-hidden="true"></span>',
      atap: hias('gl-atap lm-atap', pita('pita-lonceng', { t: 12.6 }), pita('pita-sulur', { t: -1.2 })),
      bingkai: (name, photo) => BINGKAI[name](photo),
      dan: '',
      atasCerita: () => '',
      // Every bend of the river has its own bank.
      ranting: i => `${hias('gl-ranting', ...[[k('pohon', { x: 87, t: -80.5, w: 22 }), k('semak', { x: 24, t: -14.4, w: 22 })], [k('semak', { x: 72, t: -14.8, w: 23, cermin: true }), k('anggrek', { x: 13, t: -43, w: 12 }), k('anggrek', { x: 25, t: -41, w: 9 })], [k('semak', { x: 26, t: -14.8, w: 23 }), k('kecombrang', { x: 85, t: -45, w: 10.5 }), k('kecombrang', { x: 74, t: -44, w: 8 })], [k('semak', { x: 72, t: -14.8, w: 23, cermin: true }), k('kantong', { x: 11, t: -45, w: 8 }), k('kantong', { x: 21, t: -44, w: 6.6, cermin: true })]][i % 4 || (i ? 2 : 0)])}`,
      layar: hias('gl-tirai-janur lm-layar', pita('pita-lonceng', { t: -1 }), k('siku', { x: 13, b: -.5, w: 27, cls: 'lm-siku' }), k('siku', { x: 87, b: -.5, w: 27, cermin: true, cls: 'lm-siku' })),
      hitung: hias('lm-malam', k('bulan', { x: 82, b: 118, w: 22, cls: 'lm-bulan' }), ...[[11, 126, 8, 1], [30, 137, 5, 0], [56, 133, 6, 1], [7, 104, 4.4, 0]].map(([x, b, w, two]) => k(two ? 'bintang' : 'bintang-dua', { x, b, w, cls: 'lm-kelip' })), garantung({ x: 47, b: 7, w: 78, ikut: 'seconds', lama: 2100, setelah: '.lm-tanah' }), k('pemukul', { x: 89, b: 47, w: 36, cermin: true, setelah: '.k-garantung', cls: 'lm-pemukul' }), tanah(-8)),
      acara: i => ACARA[i % ACARA.length](),
      bawahAcara: i => i || !rites.length ? '' : `<div class="lm-urutan"><h3 data-masuk="naik">Urutan adat</h3><ol>${rites.map(({ name, about }) => `<li data-masuk="naik"><b>${esc(name)}</b>${about ? `<span>${esc(about)}</span>` : ''}</li>`).join('')}</ol></div>`,
      hadir: hias('gl-meja lm-untai-tamu', k('tegak', { x: 11, b: 8, w: 18, setelah: '.k-pita-pakis' }), k('tegak', { x: 89, b: 8, w: 18, setelah: '.k-pita-pakis' }), k('papan', { x: 50, b: 15, w: 84, setelah: '.k-tegak', cls: 'lm-papan' }), '<canvas class="lm-tali"></canvas><b class="lm-tulisan">Kami tunggu</b>', pita('pita-pakis', { b: -3 })),
      bawahHadir: hias('lm-jamuan', k('buah', { x: 80, b: 21, w: 40, setelah: '.k-pita-wajik' }), k('nasi', { x: 20, b: 20, w: 34, setelah: '.k-pita-wajik' }), k('kelapa', { x: 51, b: 22, w: 25, setelah: '.k-pita-wajik' }), k('lepet', { x: 18, b: 7, w: 36, setelah: '.k-pita-wajik' }), k('juhu', { x: 84, b: 8, w: 33, setelah: '.k-pita-wajik' }), k('ikan', { x: 52, b: 6, w: 44, setelah: '.k-pita-wajik' }), pita('pita-wajik', { b: -2 })),
      hadiah: hias('gl-meja lm-guci', k('talawang', { x: 12, b: 11, w: 20, putar: -5, setelah: '.lm-tanah' }), k('gong-rebah', { x: 84, b: 8, w: 40, setelah: '.lm-tanah' }), k('balanga', { x: 48, b: 7, w: 58, setelah: '.lm-tanah', lama: 2000, cls: 'lm-balanga', isi: dalam(`<img src="${src('kartu')}" alt="" class="lm-surat"/>${bagian('balanga-depan', [0, 0, 100, 100])}<img src="${src('tutup')}" alt="" class="lm-tutup"/>`) }), tanah(-7)),
      atasUcapan: hias('lm-bulan-doa', k('bulan', { x: 50, b: 0, w: 28, cls: 'lm-bulan' })),
      penutup: `${simpul('lm-liontin', `<img src="${src('jumbai')}" alt="" loading="lazy"/>`)}${hias('gl-pentas lm-pulang', pita('hutan-2', { b: 47, w: 150, cls: 'lm-senja' }), pita('air-4', { b: 32, w: 160, gerak: 'arus' }), k('jukung', { x: 74, b: 45, w: 38, cls: 'lm-lintas lm-senja' }), k('betang', { x: 42, b: 21, w: 88, lama: 2000 }), tingang({ x: 30, b: 56.4, w: 18, setelah: '.k-betang' }), tingang({ x: 55, b: 56.4, w: 18, kiri: true, setelah: '.k-betang' }), k('palem', { x: 94, b: 13, w: 40, cermin: true, setelah: '.lm-tanah' }), tanah(-3))}`,
      kaki: { mempelai: `<div class="lm-pertemuan"><div data-masuk="naik"><h3>Dua untaian, satu lamiang</h3><p>Lamiang diikatkan di pergelangan tangan kedua pengantin, dengan harapan ikatan mereka dilindungi Tuhan dan bertahan selamanya.</p></div>${simpul('lm-temu')}</div>${hias('lm-lis', pita('pita-pakis', { b: -1 }))}`, cerita: hias('lm-muara', tanah(-5)), galeri: hias('lm-lis', pita('pita-sulur', { b: -1 })), acara: '', hadiah: '', ucapan: simpul('lm-kalung') },
    };
  },
};
