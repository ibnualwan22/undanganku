// Taman Melati: a painted garden behind a carved gate. The page keeps ordinary HTML for every
// text and photo; this file frames them, grows the plants around them and walks between slides.
import { Steady, clamp, createGuide, mix, smooth } from './slide-walk.js';
import { createBackdrop, createPainter } from './taman-gl.js';
import { GATE } from './taman-atlas.js';
import { GATE_RATIO, gatePlants, passing, plant, shadows, viewOf } from './taman-sets.js';

const MIST = [.95, .935, .865], WALK = 2.35; // seconds of walking between two slides
const out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, turnOf = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

// The outline of the gate's doorway, drawn around any size of paper or photo.
export function arch(w, h, inset = 0, k = Math.min(1, w / 340)) {
  const l = inset, r = w - inset, t = inset, b = h - inset, m = w / 2, c = 15 * k, f = v => Math.round(v * 10) / 10, p = (...v) => v.map(f).join(' ');
  return `M${p(l, b - c)}L${p(l, t + 74 * k)}C${p(l, t + 58 * k, l + 3 * k, t + 51 * k, l + 13 * k, t + 47 * k)}C${p(l + 26 * k, t + 42 * k, l + 31 * k, t + 35 * k, l + 28 * k, t + 25 * k)}C${p(l + 54 * k, t + 30 * k, m - .2 * w, t + 9 * k, m - 18 * k, t + 7 * k)}C${p(m - 8 * k, t + 6 * k, m - 4 * k, t + 3 * k, m, t)}C${p(m + 4 * k, t + 3 * k, m + 8 * k, t + 6 * k, m + 18 * k, t + 7 * k)}C${p(m + .2 * w, t + 9 * k, r - 54 * k, t + 30 * k, r - 28 * k, t + 25 * k)}C${p(r - 31 * k, t + 35 * k, r - 26 * k, t + 42 * k, r - 13 * k, t + 47 * k)}C${p(r - 3 * k, t + 51 * k, r, t + 58 * k, r, t + 74 * k)}L${p(r, b - c)}C${p(r - c * .6, b - c, r - c, b - c * .6, r - c, b)}L${p(l + c, b)}C${p(l + c, b - c * .6, l + c * .6, b - c, l, b - c)}Z`;
}
const SVG = 'http://www.w3.org/2000/svg';
export function framePapers(root) {
  const fit = new ResizeObserver(list => list.forEach(({ target }) => draw(target)));
  const draw = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return; const photo = el.matches('.tm-photo'), svg = el.querySelector(':scope>svg.tm-frame'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const [paper, line, thin] = svg.children; paper.setAttribute('d', arch(w, h)); line.setAttribute('d', arch(w, h, 1)); thin.setAttribute('d', arch(w, h, 7)); if (photo) el.querySelector('.tm-pane').style.clipPath = `path('${arch(w, h, 7)}')`;
  };
  root.querySelectorAll('.tm-paper,.tm-photo').forEach(el => {
    const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('class', 'tm-frame'); svg.setAttribute('aria-hidden', 'true');
    for (const name of ['tm-fill', 'tm-line', 'tm-thin']) { const path = document.createElementNS(SVG, 'path'); path.setAttribute('class', name); path.setAttribute('pathLength', '1'); svg.append(path); }
    el.prepend(svg); draw(el); fit.observe(el);
  });
  root.querySelectorAll('.im-panel').forEach(panel => [...panel.children].filter(el => !el.matches('svg')).forEach((el, i) => el.style.setProperty('--i', i)));
}

export async function createGarden({ host, front, slides, reduced, onStop, onFrame }) {
  const canvases = [document.createElement('canvas'), document.createElement('canvas')]; const [scene, painter] = await Promise.all([createBackdrop(canvases[0]), createPainter(canvases[1])]);
  host.append(canvases[0]); front.append(canvases[1]);
  const keys = slides.map(s => s.key), last = slides.length - 1, stage = createGuide({ host, slides, reduced, timeOf: value => clamp(value, 0, last) * WALK, valueAt: time => time / WALK, onStop: stop => onStop?.(stop, keys[stop]) });
  const steady = new Steady(4, 9), sets = keys.map(key => ({ key, items: [], t: 0, on: false, tie: 0 })), gates = {}, petals = [], { look } = stage; let W = 0, H = 0, tall = 0, floor = 0, floorAt = 0, opening = 0, wishes = 0, shown = 0, gust = 0, closing = 0;

  // Where the paper of a slide is while the slide rests, measured from the top of the screen.
  const resting = (slide, el) => { if (!el) return null; const a = slide.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; };
  function gateFor(slide, text) {
    const wide = W / H >= 1, foot = slide.key === 'sampul' ? H * .085 : 62 + H * .035, words = [...text.children].map(el => el.getBoundingClientRect()), room = H - foot - (words.at(-1).bottom - words[0].top) - (slide.key === 'sampul' ? 100 : 76), gh = Math.min(W * (wide ? .4 : .93) * GATE_RATIO, H * (wide ? .6 : .56), Math.max(190, room)), gw = gh / GATE_RATIO, { door } = GATE, x = W / 2, y = H - foot - gh;
    return { x, y, w: gw, h: gh, door: [x - gw / 2 + door.x * gw, y + door.y * gh, door.w * gw, door.h * gh] };
  }
  function layout() {
    W = host.clientWidth; tall = host.clientHeight; H = slides[0].el.offsetHeight || innerHeight; if (!W || !tall) return; floorAt = Math.max(H, Math.min(innerHeight, tall)); if (!floor) floor = floorAt; const wide = W / H >= 1;
    for (const canvas of canvases) { const k = canvas === canvases[0] ? Math.min(stage.ratio, 1.5) : stage.ratio, w = Math.round(W * k), h = Math.round(tall * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
    slides.forEach((slide, i) => {
      const set = sets[i], cover = slide.key === 'sampul'; if (!cover && !slide.el.offsetHeight) return;
      if (cover || slide.key === 'penutup') { const gate = gates[slide.key] = gateFor(slide, slide.el.querySelector(cover ? '.tm-title' : '.im-panel')); const u = wide ? 1.18 : Math.min(1.12, Math.max(.8, W / 390)); set.items = gatePlants({ w: W, gate, wide, u }); set.shade = shadows(W, u); slide.el.style.setProperty('--top', `${Math.round(gate.y + gate.h * .06)}px`); if (cover) slide.el.style.setProperty('--door', `${Math.round(gate.y + gate.h * .79)}px`); return; }
      const before = set.items; set.items = plant(slide.key, { w: W, h: H, floor: H, wide, paper: resting(slide.el, slide.el.querySelector('.im-panel')), photo: resting(slide.el, slide.el.querySelector('.tm-photo')), chapters: [...slide.el.querySelectorAll('.im-story li+li')].map(li => { const r = resting(slide.el, li); return { x: r.x + r.w / 2, y: r.y + 8 }; }) });
      // These belong to the garden; everything else belongs to the paper.
      set.items.forEach((item, n) => { item.t = before[n]?.t || 0; item.loose = ['hang', 'ground', 'fly'].includes(item.kind) || item.y > H - 60 && !stage.marks?.[i]?.long; });
    });
    stage.measure();
  }

  const still = () => reduced.matches, wind = (time, phase) => .62 * Math.sin(time * .74 + phase) + .38 * Math.sin(time * 1.31 + phase * 1.7);
  function piece(item, set, camera, time, offset) {
    const { kind, s, depth = 0, at = 0 } = item; if (item.seen) item.t = set.t < .1 ? 0 : (item.t || 0) + (reduced.matches ? 99 : item.y + offset < H * .8 ? camera.real : 0); const t = clamp(((item.seen ? item.t : set.t) - at) / item.for), { f, alpha, eye } = camera; if (t <= 0) return;
    // Walking on: what stands close to the guest slides past first, out of focus.
    // Flowers on the paper leave together with it.
    const near = f > 0 ? Math.exp(f * (item.loose ? 1.7 + depth * 3.2 : .2 + depth * 1.6)) : 1 + f * (item.loose ? .42 + depth * .4 : .12), px = eye[0] + (item.x - eye[0]) * near - look.yaw * depth * 190, py = eye[1] + (item.y + offset - eye[1]) * near + look.pitch * depth * 190, w = item.w * near;
    const phase = item.x * .021 + item.y * .013 + (item.w % 7), blow = reduced.matches ? 0 : wind(time, phase * .5) * .5 + gust, common = { alpha, fog: f < 0 ? clamp(-f * 1.5, 0, .75) : 0, tint: MIST, flip: item.flip || 1, blur: f > .1 ? Math.min(2.6, (f - .1) * 9 * (1 + depth)) : 0 };
    if (kind === 'stem') { const g = reduced.matches ? 1 : 1 - (1 - t) ** 2; painter.add(s, { x: px, y: py, w: w * (.86 + .14 * g), turn: item.turn || 0, bend: blow * .07 * item.sway + (1 - g) * .22 * (item.flip || 1), flutter: .012, grow: g, ...common }); return; }
    if (kind === 'ground') { const g = 1 - (1 - t) ** 2; painter.add(s, { x: px, y: py, w: w * (.9 + .1 * out(t)), bend: blow * .035 * item.sway, flutter: .007, grow: g, ...common }); return; }
    if (kind === 'bloom') {
      const size = w * Math.max(0, back(t)), turn = (item.spin || 0) - (1 - out(t)) * 1.1 + blow * .05, sway = blow * 2.4 * item.sway, pivot = [.5, .5], grow = Math.min(1, t * 1.7);
      if (item.shade && t > .3) painter.add(s, { x: px + sway + 2.5, y: py + 5, w: size * 1.01, turn, pivot, grow, ...common, alpha: alpha * .26 * smooth(.3, 1, t), flat: 1, fog: 0, tint: [.13, .16, .09], blur: 2.4 }); painter.add(s, { x: px + sway, y: py, w: size, turn, pivot, grow, ...common }); return;
    }
    if (kind === 'hang') { // dropped from above, then swinging to rest
      const fall = out(clamp(t * 1.6)), swing = Math.exp(-3.2 * t) * Math.cos(t * 9.5) * .13 * (t > .05 ? 1 : 0), len = item.short || 1, ratio = painter.parts[s].ratio * len, uv = painter.parts[s].uv; const cut = len < 1 ? [uv[0], uv[3] - (uv[3] - uv[1]) * len, uv[2], uv[3]] : uv;
      painter.add(s, { x: px, y: py - (1 - fall) * w * ratio * 1.05, w, h: w * ratio, uv: cut, turn: swing + blow * .02, bend: -swing * .6 - blow * .03 * item.sway, ...common }); return;
    }
    if (kind === 'crown') { const g = out(t); painter.add(s, { x: px, y: py + (1 - g) * 26, w, ...common, alpha: alpha * smooth(0, .5, t) }); return; }
    if (kind === 'fly') butterfly(item, t, px, py, w, time, common); else if (kind === 'garland') garland(item, t, px, py, near, time, blow, common);
  }
  function butterfly(item, t, x, y, w, time, common) {
    const way = item.way || 1, k = reduced.matches ? 0 : time * .42 + item.x, come = 1 - out(t), px = x + (Math.sin(k) * 26 + Math.sin(k * 2.3 + 1) * 9) * (w / 42) - come * way * W * .55, py = y + (Math.sin(k * 1.4 + 2) * 15 + Math.cos(k * 2.9) * 5) * (w / 42) - come * 130, beat = reduced.matches ? .35 : .18 + 1.02 * Math.abs(Math.sin(time * (5.6 + come * 4) + item.y)) * (.55 + .45 * Math.sin(k * 1.9)), turn = way * .5 + Math.cos(k) * .45 + come * way * .5;
    const { uv, ratio } = painter.parts[item.s], mid = (uv[0] + uv[2]) / 2, h = w * ratio, wing = { x: px, y: py, w: w / 2, h, ...common, flip: 1, turn };
    painter.add(item.s, { ...wing, uv: [uv[0], uv[1], mid, uv[3]], pivot: [1, .5], spin: beat }); painter.add(item.s, { ...wing, uv: [mid, uv[1], uv[2], uv[3]], pivot: [0, .5], spin: -beat });
    const body = (uv[2] - uv[0]) * .035; painter.add(item.s, { ...wing, w: w * .07, uv: [mid - body, uv[1], mid + body, uv[3]], pivot: [.5, .5], spin: 0 });
  }
  // One jasmine for every wish, threaded from the middle outwards.
  const ROOM = 41, FIRST = 5; // the couple threaded the first few themselves
  function garland(item, t, x, y, near, time, blow, common) {
    const w = item.w * near, sag = item.sag * near, u = item.u * near, reach = out(t), at = v => { const c = v * 2 - 1; return [x + v * w + blow * 3 * (1 - c * c), y + sag * (1 - c * c) + Math.sin(time * 1.1 + v * 6) * 1.2 * (1 - c * c) * (reduced.matches ? 0 : 1)]; };
    for (let i = 0; i < 40; i++) { const v = i / 40; if (Math.abs(v + .0125 - .5) > reach * .5) continue; const [ax, ay] = at(v), [bx, by] = at(v + .025), d = Math.hypot(bx - ax, by - ay); painter.add('polos', { x: ax, y: ay, w: d + 1, h: 1.6 * u, pivot: [0, .5], turn: Math.atan2(by - ay, bx - ax), ...common, flat: 1, fog: 0, tint: [.36, .43, .25] }); }
    const count = Math.min(ROOM, FIRST + shown);
    for (let i = Math.ceil(count) - 1; i >= 0; i--) { const g = clamp(count - i), slot = Math.ceil(i / 2) * (i % 2 ? 1 : -1), v = .5 + slot / (ROOM + 1), [ax, ay] = at(v); if (Math.abs(v - .5) > reach * .5) continue; const open = i % 3 !== 1, s = open ? i % 2 ? 'melati' : 'melati-miring' : 'kuncup', size = (open ? 25 : 11) * u * back(out(g)); painter.add(s, { x: ax, y: ay + (open ? 0 : 3 * u), w: size, pivot: [.5, open ? .5 : .9], turn: open ? i * 1.3 + (1 - g) * 2 : PI + slot * .02, ...common }); }
  }
  const { PI } = Math;
  // Loose petals: a few in the open garden, a handful when someone answers.
  function shower(amount) { for (let i = 0; i < amount && petals.length < 60; i++) petals.push({ s: ['kelopak-a', 'kelopak-b', 'kelopak-c'][i % 3], x: Math.random() * W, y: -30 - Math.random() * H * .5, w: 15 + Math.random() * 10, v: 42 + Math.random() * 34, a: Math.random() * 6, r: .7 + Math.random() * 1.3, c: i % 3 ? [.93, .66, .64] : [.97, .83, .5] }); }
  function petalsFall(dt, time) { for (let i = petals.length - 1; i >= 0; i--) { const p = petals[i]; p.y += p.v * dt; p.x += (Math.sin(time * p.r + p.a) * 24 + gust * 160) * dt; if (p.y > tall + 30) { petals.splice(i, 1); continue; } painter.add(p.s, { x: p.x, y: p.y, w: p.w, turn: p.a + time * p.r * .6, spin: Math.sin(time * p.r * 1.7 + p.a) * 1.25, alpha: smooth(-30, 30, p.y), tint: p.c, fog: .5 }); } }

  const REACH = 2.35, scaleAt = push => Math.exp(push * REACH);
  // The doorway on screen, a little wider than it is, cut off at the screen's edge.
  function doorway({ door: [x, y, w, h] }, push) { const k = scaleAt(push), ex = x + w / 2, ey = y + h * .52; return [Math.max(0, ex - (ex - x) * k - 14), Math.max(0, ey - (ey - y) * k - 14), Math.min(W, ex + (x + w - ex) * k + 14), Math.min(tall, ey + (y + h - ey) * k + 14)]; }
  function drawGate(gate, set, push, doors, alpha, time, items) {
    const [dx, dy, dw, dh] = gate.door, scale = scaleAt(push), eye = [dx + dw / 2, dy + dh * .52]; if (alpha <= 0 || scale > 9.4) return; painter.eye.splice(0, 2, ...eye);
    const go = (x, y) => [eye[0] + (x - eye[0]) * scale - look.yaw * 26, eye[1] + (y - eye[1]) * scale + look.pitch * 26], blur = Math.min(2.2, push * 3), shift = [look.yaw * 26, look.pitch * 26];
    painter.eye[0] -= shift[0]; painter.eye[1] += shift[1]; painter.wall({ door: gate.door, scale, floor: gate.y + gate.h * .992, light: smooth(.05, .8, doors), alpha });
    if (push < .5) for (const { s, x, y, w, turn, flip } of set.shade) { const [px, py] = go(x, y), sway = still() ? 0 : wind(time * .8, x * .01); painter.add(s, { x: px, y: py, w: w * scale, turn: turn + sway * .03, bend: sway * .06, flip: flip || 1, flat: 1, tint: [.3, .24, .14], blur: 3.4, alpha: .13 * alpha * (1 - smooth(.2, .5, push)) }); }
    const swing = turnOf(clamp(doors)) * 1.36; if (alpha > .99 || doors < 1) for (const [name, x, side] of [['pintu-kiri', dx, 1], ['pintu-kanan', dx + dw, -1]]) { const [px, py] = go(x, dy + dh); painter.add(name, { x: px, y: py, w: dw / 2 * scale, h: dh * scale, spin: swing * side, light: -.42 * Math.sin(swing), alpha, blur }); }
    const [gx, gy] = go(gate.x, gate.y + gate.h); painter.add('gebyok', { x: gx, y: gy, w: gate.w * scale, h: gate.h * scale, pivot: [.5, 1], alpha, blur });
    const camera = { f: push * .62, alpha: alpha * (1 - smooth(.75, 1, push)), eye }; if (items) for (const item of set.items) piece(item, set, camera, time, 0);
  }

  stage.step = (dt, time, real = dt) => {
    real = clamp(real, .001, 1); stage.advance(dt, real); const still = reduced.matches;
    if (stage.opened) opening = Math.min(1, opening + Math.min(real, .5) / (still ? .01 : 2.7));
    const [value, bottom] = (stage.snap ? steady.set([stage.value, floorAt, 0, 0]) : steady.follow([stage.value, floorAt, 0, 0], real)); floor = bottom; stage.held = value; stage.snap = false;
    const moving = stage.moving = Math.abs(steady.speed[0]) > .0008 || stage.looking, i = Math.round(value); gust += (clamp(steady.speed[0] * -.55, -.6, .6) - gust) * (1 - Math.exp(-dt * 3.5));
    shown += clamp(wishes - shown, -1, Math.min(1, real * 1.6) * (sets.find(s => s.key === 'ucapan')?.t > 1.2 ? 1 : 0)); if (still) shown = wishes;
    onFrame?.(value, opening);

    // The painting: framed for each slide, seen from further back through the open doors.
    const a = Math.min(last, Math.floor(value)), b = Math.min(last, a + 1), f = value - a, e = smooth(0, 1, f), c = Math.max(W / scene.size[0], tall / scene.size[1]), gate = gates.sampul, closingGate = gates.penutup;
    const through = g => g && [.415, .57, .5 * Math.max(.8, g.h / (tall * .5)), (g.door[0] + g.door[2] / 2) / W, (g.door[1] + g.door[3] * .56) / tall], framed = k => (k === 0 ? through(gate) : keys[k] === 'penutup' ? through(closingGate) : null) || [...viewOf(keys[k]), .5, .5], A = framed(a), B = framed(b), zoom = Math.exp(mix(Math.log(A[2]), Math.log(B[2]), e)) * (1 + .14 * Math.sin(f * PI) * (A[2] > .9 && B[2] > .9 ? 1 : 0));
    // Only what shows has to be covered: the doorway while the guest is outside, the whole screen inside.
    const pushIn = smooth(.16, 1, value), pushOut = smooth(.12, .98, last - value), hole = gate && value < 1 ? doorway(gate, pushIn) : closingGate && keys[last] === 'penutup' && value > last - 1 ? doorway(closingGate, pushOut) : [0, 0, W, tall];
    const size = Math.max(zoom, 1.01 * (hole[2] - hole[0]) / (scene.size[0] * c), 1.01 * (hole[3] - hole[1]) / (scene.size[1] * c)), vw = W / (scene.size[0] * c * size), vh = tall / (scene.size[1] * c * size);
    const settleOn = (middle, view, from, to) => clamp(middle, (.5 - from) * view, 1 - (to - .5) * view), cx = settleOn(mix(A[0], B[0], e) - look.yaw * .05 + (.5 - mix(A[3], B[3], e)) * vw, vw, hole[0] / W, hole[2] / W), cy = settleOn(mix(A[1], B[1], e) + look.pitch * .05 + (.5 - mix(A[4], B[4], e)) * vh, vh, hole[1] / tall, hole[3] / tall);
    scene.draw({ view: [cx, cy, vw, vh], time: still ? 0 : time, mist: .05 + .16 * Math.sin(f * PI) + (keys[i] === 'sampul' ? 0 : .05), warm: value / last, blur: 0 });

    painter.begin(W, tall); painter.eye.splice(0, 2, W / 2, H * .44);
    sets.forEach((set, k) => {
      const d = value - k, near = Math.abs(d); set.on = stage.opened ? near < (set.on ? .62 : .46) : k === 0; if (!set.on) { set.t = set.tie = 0; return; } set.t = still ? 99 : set.t + real; if (k === 0 || set.key === 'penutup') return;
      const m = stage.marks[k], read = clamp(scrollY - m.from, 0, m.to - m.from), eye = [W / 2, H * .44], camera = { real, f: d, alpha: d > 0 ? 1 - smooth(.16, .46, d) : smooth(-.46, -.24, d), eye };
      if (set.tie || slides[k].el.hasAttribute('data-here')) set.tie = Math.min(1, set.tie + real * 1.6); const offset = -read - (scrollY - m.from - read) * smooth(0, 1, set.tie);
      for (const item of set.items) piece(item, set, camera, time, item.loose ? floor - H : offset);
    });
    if (f > .1 && f < .97 && a > 0 && !still && (!closingGate || a < last - 1)) for (const { s, w, p, side, flip, lean } of passing(a, H / 844 * (W >= H ? 1.2 : 1))) {
      const near = Math.exp((f - p) * 3.6); painter.add(s, { x: W / 2 + side * Math.min(W, H) * near - look.yaw * near * 150, y: H * (.5 + .47 * near), w: w * near, turn: lean, bend: wind(time, p * 40) * .02 + gust * .05, flip, alpha: smooth(.32, .6, near) * smooth(.12, .26, f), tint: MIST, fog: clamp(1 - near) * .6, blur: clamp((near - 1.15) * 1.7, 0, 3) });
    }
    if (gate && value < 1) { drawGate(gate, sets[0], pushIn, still ? Number(stage.opened) : smooth(0, .82, opening), 1, time, true); }
    if (closingGate && value > last - 1 && keys[last] === 'penutup') { const here = last - value < .1; closing = still ? 1 : clamp(closing + (here ? real / 2.8 : -real * 2)); drawGate(closingGate, sets[last], pushOut, 1 - closing, 1, time, true); if (here && !still && petals.length < 9 && Math.random() < dt * 1.4) shower(1); }
    if (keys[i] === 'salam' && !still && sets[1].t > 1.5 && petals.length < 7 && Math.random() < dt * 1.1) shower(1);
    petalsFall(still ? 9 : dt, time); painter.eye.splice(0, 2, W / 2, H * .44); painter.draw(still ? 0 : time);
    // Papers unfold as the guest arrives.
    slides.forEach(({ el }, k) => { const near = Math.abs(value - k), here = k ? near < (el.hasAttribute('data-here') ? .3 : still ? .5 : .1) : true; if (here !== el.hasAttribute('data-here')) el.toggleAttribute('data-here', here); });
    if (stage.pace(moving, moving || opening > 0 && opening < 1 || sets[i]?.t < 3 || petals.length > 9, real)) layout();
  };
  for (const [canvas, owner] of [[canvases[0], scene], [canvases[1], painter]]) { canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); stage.lost = true; host.dataset.lost = ''; }); canvas.addEventListener('webglcontextrestored', () => { owner.setup(); if (canvases.every((c, n) => ![scene, painter][n].gl.isContextLost())) { stage.lost = false; delete host.dataset.lost; } }); }
  const watcher = new ResizeObserver(layout); slides.forEach(({ el }) => watcher.observe(el)); addEventListener('resize', layout); layout(); document.fonts?.ready.then(layout);
  const { open, jump } = stage; stage.open = () => { layout(); open(); }; stage.jump = (value, opened = 1) => { jump(value); opening = opened; sets.forEach((s, k) => { s.on = k === value; s.t = s.on ? 9 : 0; }); shown = wishes; };
  Object.assign(stage, { painter, scene, layout, sets, world: { setWishes(count) { if (count > wishes && stage.opened) shower(14); wishes = count; } } });
  stage.run(stage.step); stage.step(.016, 0); return stage;
}
