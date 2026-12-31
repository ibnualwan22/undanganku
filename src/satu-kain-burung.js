// The birds of Satu Kain. A wing beat is a sheet of moments (tools/satu-kain/terbang.py); here a bird follows a line
// through the air. It always looks where it is going, beats its wings to climb, and glides when it dives.
import { KEPAK } from './satu-kain-kepak.js';

const ASET = '/assets/satu-kain/', TAU = Math.PI * 2, rad = degrees => degrees * Math.PI / 180, clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value)), smooth = value => value * value * (3 - 2 * value), mix = (a, b, k) => a + (b - a) * k;
/** How steep the body lies in each sheet, and how large the bird is drawn there. */
const SIKAP = { terbang: rad(28.4), mendarat: rad(45.6) }, DUDUK = .86, LAYANG = .9;

const sheets = new Map();
const sheet = name => { if (!sheets.has(name)) { const image = new Image(); image.src = `${ASET}${name}.webp`; sheets.set(name, image.decode().then(() => image)); } return sheets.get(name); };
export const siapkan = () => Promise.all(Object.keys(KEPAK).map(sheet)).then(all => Object.fromEntries(Object.keys(KEPAK).map((name, i) => [name, all[i]])));

/** A line through the air: where the bird is, how steep it flies, and where its wings are, for every moment of the flight. */
export function lintasan(points, time, { beat = 1.75, brake = 0, from = 0 } = {}) {
  const N = 180, spot = at => { const i = Math.min(points.length - 2, Math.floor(at)), k = at - i, p = [points[i - 1] || points[i].map((v, n) => 2 * v - points[i + 1][n]), points[i], points[i + 1], points[i + 2] || points[i + 1].map((v, n) => 2 * v - points[i][n])]; return [0, 1].map(n => .5 * (2 * p[1][n] + (p[2][n] - p[0][n]) * k + (2 * p[0][n] - 5 * p[1][n] + 4 * p[2][n] - p[3][n]) * k * k + (3 * p[1][n] - p[0][n] - 3 * p[2][n] + p[3][n]) * k ** 3)); };
  const way = Array.from({ length: N + 1 }, (_, i) => spot(i / N * (points.length - 1))), t = [0], climb = [];
  for (let i = 0; i < N; i++) { const [dx, dy] = [way[i + 1][0] - way[i][0], way[i + 1][1] - way[i][1]], up = Math.atan2(-dy, Math.abs(dx)), speed = (1 - .38 * Math.sin(up)) * (1 - brake * clamp((i / N - .55) / .45) ** 1.5); climb.push(up); t.push(t[i] + Math.hypot(dx, dy) / speed); }
  climb.push(climb[N - 1]); const whole = t[N]; for (let i = 0; i <= N; i++) t[i] *= time / whole;
  const wings = [from]; for (let i = 0; i < N; i++) { const dt = t[i + 1] - t[i], up = climb[i], rest = up < -.1 && !brake; let phase = wings[i]; const pace = beat * (1 + .35 * Math.max(0, up)); if (rest) { const left = (LAYANG - phase % 1 + 1) % 1; phase += Math.min(left < .97 ? left : 0, pace * dt); } else phase += pace * dt; wings.push(phase); }
  return { time, at(now) { let low = 0, high = N; while (high - low > 1) { const half = (low + high) >> 1; if (t[half] <= now) low = half; else high = half; } const k = clamp((now - t[low]) / Math.max(1e-6, t[high] - t[low])), next = Math.min(N, low + 1); return { x: mix(way[low][0], way[next][0], k), y: mix(way[low][1], way[next][1], k), up: mix(climb[low], climb[next], k), wing: mix(wings[low], wings[next], k), left: way[next][0] < way[low][0] }; } };
}

/** `size` is how many units one point of the original drawing measures. */
function gambar(pen, image, name, { x, y, wing = 0, frame, size, turn = 0, left = false, squash = 1, alpha = 1 }) {
  const { n, kolom, w, h, x: ax, y: ay, skala } = KEPAK[name], i = frame ?? Math.floor(((wing % 1) + 1) % 1 * n) % n, k = size / skala;
  pen.save(); pen.globalAlpha = alpha; pen.translate(x, y); if (left) pen.scale(-1, 1); pen.rotate(turn); pen.scale(1 / Math.sqrt(squash), squash); pen.drawImage(image, i % kolom * w, Math.floor(i / kolom) * h, w, h, -ax * k, -ay * k, w * k, h * k); pen.restore();
}
const badan = up => rad(9) + up * .8;
const terbang = (pen, art, at, size) => gambar(pen, art.terbang, 'terbang', { ...at, size, turn: SIKAP.terbang - badan(at.up) });

/** Runs `paint(pens, seconds)` as long as the place is on screen. All sizes are in units: the page is 390 wide. */
function panggung(host, canvases, height, paint, still, cue) {
  let width = 0, unit = 1, shown = false, begun = false, clock = 0, before = 0, running = false; const pens = canvases.map(canvas => canvas.getContext('2d'));
  const fit = () => { width = host.clientWidth; if (!width) return; unit = width / 390; const sharp = Math.min(2, devicePixelRatio || 1), tall = height(unit); for (const canvas of canvases) { canvas.width = Math.round(width * sharp); canvas.height = Math.round(tall * unit * sharp); canvas.style.height = `${tall * unit}px`; } pens.forEach(pen => { pen.setTransform(unit * sharp, 0, 0, unit * sharp, 0, 0); pen.imageSmoothingQuality = 'high'; }); };
  const wipe = () => canvases.forEach((canvas, i) => { pens[i].save(); pens[i].setTransform(1, 0, 0, 1, 0, 0); pens[i].clearRect(0, 0, canvas.width, canvas.height); pens[i].restore(); });
  const draw = () => { wipe(); paint(pens, clock, unit); };
  const tick = now => { if (!shown) { running = false; return; } clock += Math.min(.1, (now - before) / 1000); before = now; draw(); requestAnimationFrame(tick); };
  fit(); addEventListener('resize', () => { if (host.clientWidth !== width) { fit(); if (still) draw(); } });
  if (still) { draw(); return; }
  // The flight begins once `cue` is well in view, and rests while nobody can see it.
  const go = () => { if (begun && shown && !running) { running = true; before = performance.now(); requestAnimationFrame(tick); } };
  new IntersectionObserver(([{ isIntersecting }]) => { shown = isIntersecting; go(); }).observe(canvases[0]);
  new IntersectionObserver(([{ isIntersecting }], me) => { if (isIntersecting) { begun = true; me.disconnect(); go(); } }, { rootMargin: '0px 0px -14% 0px' }).observe(cue);
}
const lembar = (host, layer) => { const canvas = document.createElement('canvas'); canvas.className = 'sk-udara'; canvas.setAttribute('aria-hidden', 'true'); canvas.style.zIndex = layer; host.append(canvas); return canvas; };

// ---- a flock around the moon: near birds in front of it, small ones behind it
export const KAWANAN = [
  { mulai: .45, size: .172, lama: 5.6, jalan: [[-62, 96], [40, 150], [150, 170], [255, 146], [345, 96], [462, 40]] },
  { mulai: 0, size: .148, lama: 6, jalan: [[448, 150], [372, 108], [288, 54], [186, 30], [80, 58], [-66, 112]] },
  { mulai: 2.5, size: .1, lama: 6.2, jalan: [[-44, 122], [60, 170], [170, 180], [270, 142], [350, 92], [436, 62]] },
  { mulai: 4.4, size: .078, lama: 7.6, jauh: true, jalan: [[428, 60], [330, 96], [230, 118], [130, 86], [40, 98], [-40, 52]] },
  { mulai: 5.1, size: .066, lama: 7.6, jauh: true, jalan: [[428, 92], [330, 122], [225, 96], [130, 112], [40, 70], [-40, 80]] },
  { mulai: 7.4, size: .168, lama: 5.8, jalan: [[456, 58], [352, 120], [246, 164], [140, 146], [44, 84], [-70, 40]] },
  { mulai: 8.6, size: .118, lama: 5.8, jalan: [[438, 40], [340, 112], [240, 160], [136, 178], [50, 128], [-56, 78]] },
  { mulai: 11.6, size: .09, lama: 6.6, jauh: true, jalan: [[-36, 150], [70, 104], [190, 70], [290, 104], [360, 70], [430, 78]] },
], PUTARAN = 15.6;
export function kawanan(section, art, still) {
  const birds = KAWANAN.map((bird, i) => ({ ...bird, line: lintasan(bird.jalan, bird.lama, { from: i * .37 }) }));
  panggung(section, [lembar(section, 2), lembar(section, 0)], () => 268, ([front, behind], now) => {
    if (still) { terbang(front, art, { x: 66, y: 142, up: .3, wing: .02 }, .172); terbang(front, art, { x: 330, y: 172, up: .1, wing: .9, left: true }, .15); terbang(front, art, { x: 78, y: 52, up: .2, wing: .15 }, .08); return; }
    for (const { mulai, lama, size, jauh, line } of birds) { const t = (now - mulai) % PUTARAN; if (now < mulai || t > lama) continue; terbang(jauh ? behind : front, art, line.at(t), size); }
  }, still, section.querySelector('.sk-bulan'));
}

// ---- the bird that comes to sit on the line, looks around, turns, and leaves the way it came
const UKURAN = .172;
/** Head movements while it sits: from when on, which sheet, which moment. Birds move in quick steps, not slowly. */
const DUDUKNYA = [[0, 'kiri', 0], [.55, 'kiri', 1], [.62, 'kiri', 2], [1.1, 'kiri', 1], [1.17, 'kiri', 0], [1.4, 'kiri', 4], [1.53, 'kiri', 0], [1.7, 'kiri', 3], [2.1, 'kiri', 0], [2.44, 'kanan', 0], [2.85, 'kanan', 2], [3.2, 'kanan', 0], [3.35, 'kanan', 3], [3.47, 'kanan', 0]], LONCAT = 2.3, DUDUK_LAMA = 3.8;
export function pendarat(section, art, still, foot) {
  const canvas = lembar(section, 4); let lines, size = 0;
  const plan = unit => { const f = foot(unit), body = { x: f.x + 7, y: f.y - 21 }; size = f.y + 60;
    lines = { f, datang: lintasan([[-62, f.y - 120], [50, f.y - 168], [150, f.y - 128], [225, f.y - 50], [280, f.y - 34], [body.x, body.y]], 3.2, { beat: 2.1, brake: .8 }), pergi: lintasan([[body.x - 14, body.y], [f.x - 60, f.y - 62], [f.x - 140, f.y - 140], [f.x - 235, f.y - 150], [f.x - 390, f.y - 196]], 2.9, { beat: 2.3, from: .1 }) }; return size; };
  const sit = (pen, frame, name, lift = 0, squash = 1, turn = 0, alpha = 1) => gambar(pen, art[`hinggap-${name}`], `hinggap-${name}`, { x: lines.f.x, y: lines.f.y - lift, frame, size: UKURAN * DUDUK, squash, turn, alpha });
  /** Between flying and sitting the body stands up; the two sheets share their wing beat, so one can take over from the other. */
  const upright = (pen, at, k) => { const lean = mix(badan(at.up), rad(47), k); if (k < .5) gambar(pen, art.terbang, 'terbang', { ...at, size: UKURAN, turn: SIKAP.terbang - lean }); else { const claw = { x: 7, y: -21 }, side = at.left ? -1 : 1; gambar(pen, art.mendarat, 'mendarat', { ...at, x: at.x - claw.x * side, y: at.y - claw.y, size: UKURAN, turn: SIKAP.mendarat - lean }); } };
  panggung(section, [canvas], plan, ([pen], clock) => {
    if (still) { sit(pen, 0, 'kiri'); return; }
    const { datang, pergi } = lines, now = clock % (datang.time + DUDUK_LAMA + pergi.time + 2.2); let t = now;
    if (t < datang.time) { upright(pen, datang.at(t), smooth(clamp((t - datang.time + 1.15) / .8))); return; } t -= datang.time;
    if (t < DUDUK_LAMA) {
      const [, name, frame] = DUDUKNYA.findLast(([from]) => from <= t), hop = clamp((t - LONCAT) / .28), lift = hop > 0 && hop < 1 ? 11 * 4 * hop * (1 - hop) : 0, settle = Math.exp(-5.5 * t) * Math.cos(15 * t), after = t > LONCAT + .28 ? Math.exp(-9 * (t - LONCAT - .28)) * Math.cos(18 * (t - LONCAT - .28)) : 0, crouch = smooth(clamp((t - DUDUK_LAMA + .24) / .2));
      sit(pen, frame, name, lift, 1 - .07 * settle * (t > .02) - .05 * after - .12 * crouch, -.1 * settle); return;
    } t -= DUDUK_LAMA;
    if (t < pergi.time) upright(pen, pergi.at(t), 1 - smooth(clamp(t / .7)));
  }, still, section.querySelector('.sk-lis'));
}
