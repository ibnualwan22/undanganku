// The painted designs: a garden behind a door. The page keeps ordinary HTML for every text and photo;
// this file grows the plants around them, opens the door and walks between slides. What is painted,
// where it stands and how the door moves belongs to the theme (taman.js, hanami.js, nil.js, kelir.js).
import { Steady, clamp, createGuide, mix, smooth } from './slide-walk.js';
import { createBackdrop, createPainter } from './garden-gl.js';

const WALK = 2.35, FORWARD = .55, APPROACH = .18; // seconds of walking between two slides
const out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, turnOf = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

export async function createGarden({ theme, host, front, slides, reduced, onStop, onFrame }) {
  const { places, gate: building, petals: loose } = theme, placeOf = key => theme.placeOf?.(key) || 0;
  const canvases = [document.createElement('canvas'), document.createElement('canvas')]; const [scene, painter] = await Promise.all([createBackdrop(canvases[0], theme), createPainter(canvases[1], theme)]);
  host.append(canvases[0]); front.append(canvases[1]);
  const keys = slides.map(s => s.key), last = slides.length - 1, stage = createGuide({ host, slides, reduced, timeOf: value => clamp(value, 0, last) * WALK, valueAt: time => time / WALK, even: true, onStop: stop => onStop?.(stop, keys[stop]) });
  const steady = new Steady(2, 14), sets = keys.map(key => ({ key, items: [], t: 0, open: 0, on: false })), gates = {}, petals = [], { look } = stage; let W = 0, H = 0, tall = 0, floor = 0, floorAt = 0, opening = 0, wishes = 0, shown = 0, gust = 0, closing = 0, lamps = 0, night = 0, blown = false, mist = places[0].mist, empty = false, sharpen = false, clock = 0, tip = 1, hour = [0, 0, 0];

  // Where the paper of a slide is while the slide rests, measured from the top of the slide.
  const resting = (slide, el) => { if (!el) return null; let x = 0, y = 0; for (let at = el; at && at !== slide; at = at.offsetParent) { x += at.offsetLeft; y += at.offsetTop; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  function gateFor(slide, text) {
    const wide = W / H >= 1, cover = slide.key === 'sampul'; if (building.draw) return { place: placeOf(slide.key), cover, ...building.fit({ W, H, wide, cover, sheet: resting(slide.el, text) }) }; const words = [...text.children].map(el => resting(slide.el, el)), { foot, h: gh, ...more } = building.fit({ W, H, wide, cover, words, text: words.at(-1).y + words.at(-1).h - words[0].y }), gw = gh / building.ratio, { door } = building, x = W / 2, y = H - foot - gh;
    return { x, y, w: gw, h: gh, door: [x - gw / 2 + door.x * gw, y + door.y * gh, door.w * gw, door.h * gh], place: placeOf(slide.key), ...more };
  }
  function layout() {
    W = host.clientWidth; tall = host.clientHeight; H = slides[0].el.offsetHeight || innerHeight; if (!W || !tall) return; floorAt = Math.max(H, Math.min(innerHeight, tall)); if (!floor) floor = floorAt; const wide = W / H >= 1;
    for (const canvas of canvases) { const k = canvas === canvases[0] ? Math.min(stage.ratio, 1.25) : Math.min(stage.ratio, 1.75), w = Math.round(W * k), h = Math.round(tall * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; empty = true; } }
    slides.forEach((slide, i) => {
      slide.el.style.setProperty('--h', `${slide.el.offsetHeight}px`);
      const set = sets[i], cover = slide.key === 'sampul'; if (!cover && !slide.el.offsetHeight) return;
      if (cover || slide.key === 'penutup') { const gate = gates[slide.key] = gateFor(slide, slide.el.querySelector(cover ? '.gd-title' : '.im-panel')); const u = wide ? 1.18 : Math.min(1.12, Math.max(.8, W / 390)); set.items = theme.gatePlants({ w: W, gate, wide, u, cover }); set.shade = theme.shadows(W, u, gate); set.foot = gate.foot || 0; if (!building.draw) slide.el.style.setProperty('--top', `${Math.round(gate.y + gate.h * building.title)}px`); if (cover) slide.el.style.setProperty('--door', `${Math.round(gate.button ?? gate.y + gate.h * building.button)}px`); return; }
      const before = set.items, paper = resting(slide.el, slide.el.querySelector('.im-panel')); set.foot = paper.y + paper.h; set.items = theme.plant(slide.key, { w: W, h: H, floor: H, wide, paper, photo: resting(slide.el, slide.el.querySelector('.gd-photo')), chapters: [...slide.el.querySelectorAll('.im-story li+li')].map(li => { const r = resting(slide.el, li); return { x: r.x + r.w / 2, y: r.y + 8 }; }) });
      // These belong to the garden; everything else belongs to the paper.
      set.items.forEach((item, n) => { item.t = before[n]?.t || 0; item.loose ??= ['hang', 'ground', 'fly', 'lantern', 'koi'].includes(item.kind) || item.y > H - 60 && !stage.marks?.[i]?.long; });
    });
    stage.measure();
  }

  const still = () => reduced.matches, wind = (time, phase) => .62 * Math.sin(time * .74 + phase) + .38 * Math.sin(time * 1.31 + phase * 1.7);
  function piece(item, set, camera, time, offset) {
    const { kind, s, depth = 0, at = 0 } = item; if (item.seen) item.t = set.t < .1 ? 0 : (item.t || 0) + (reduced.matches ? 99 : item.y + offset < H * .8 && (!theme.waits || set.open > 1.1) ? camera.real : 0); const since = item.seen ? item.t : theme.waits && !item.loose && !camera.gate ? set.open + .3 : set.t, t = clamp((since - at) / item.for), { f, eye } = camera, alpha = f > 0 && !item.loose ? kind === 'crown' ? 1 - clamp((f - .05) / .2) : 1 - smooth(.06, .32, f) : camera.alpha; if (t <= 0 || alpha <= 0) return;
    // Walking on: what stands close to the guest slides past first, out of focus.
    // One camera for everything: what is nearer grows faster, from the same vanishing point. Flowers on
    // the paper keep its pace, and whatever hangs on the gate stays on the gate.
    const near = camera.gate ? camera.gate * (kind === 'hang' ? 1 : 1 + depth * camera.push * 1.6) : Math.exp(f * (item.loose ? f > 0 ? 1.7 + depth * 3.2 : .5 + depth * .8 : FORWARD + depth * .5)), w = item.w * near; let px = eye[0] + (item.x - eye[0]) * near - look.yaw * depth * 190, py = eye[1] + (item.y + offset - eye[1]) * near + look.pitch * depth * 190;
    // What grows in from the edge of the screen never shows where it was cut.
    if (item.edge === 'left') px = Math.min(px, item.x); else if (item.edge === 'right') px = Math.max(px, item.x); else if (item.edge === 'top') py = Math.min(py, item.y);
    const phase = item.x * .021 + item.y * .013 + (item.w % 7), blow = reduced.matches ? 0 : wind(time, phase * .5) * .5 + gust, common = { alpha, own: item.own ?? theme.own?.[kind] ?? 0, fog: f < 0 ? clamp(-f * 1.5, 0, .75) : 0, tint: mist, flip: item.flip || 1, blur: camera.gate ? camera.blur : f > .1 ? Math.min(2.6, (f - .1) * 9 * (1 + depth)) : 0 };
    if (theme.draw?.[kind]) { theme.draw[kind](item, { ...kit(time), t, set, camera, near, x: px, y: py, w, blow, common }); return; }
    if (kind === 'stem') { const g = reduced.matches ? 1 : 1 - (1 - t) ** 2; painter.add(s, { x: px, y: py, w: w * (.86 + .14 * g), turn: item.turn || 0, bend: blow * .07 * item.sway + (1 - g) * .22 * (item.flip || 1), flutter: .012, grow: g, ...common }); return; }
    if (kind === 'ground') { const g = 1 - (1 - t) ** 2; painter.add(s, { x: px, y: py, w: w * (.9 + .1 * out(t)), bend: blow * .035 * item.sway, flutter: .007, grow: g, ...common }); if (item.lamp) stone(px, py, w, alpha, t, time, item); return; }
    if (kind === 'bloom') {
      const size = w * Math.max(0, back(t)), turn = (item.spin || 0) - (1 - out(t)) * 1.1 + blow * .05, sway = blow * 2.4 * item.sway, pivot = [.5, .5], grow = Math.min(1, t * 1.7);
      if (item.shade && t > .3) painter.add(s, { x: px + sway + 2.5, y: py + 5, w: size * 1.01, turn, pivot, grow, ...common, alpha: alpha * .26 * smooth(.3, 1, t), flat: 1, fog: 0, tint: [.13, .16, .09], blur: 2.4 }); painter.add(s, { x: px + sway, y: py, w: size, turn, pivot, grow, ...common }); return;
    }
    if (kind === 'hang') { // dropped from above, then swinging to rest; one that hangs from the edge of the screen never shows its end
      const from = camera.gate || item.y >= 0 ? py : Math.min(py, item.y), tied = camera.gate && set.key === 'penutup', fall = tied ? 1 : out(clamp(t * 1.6)), swing = tied ? 0 : Math.exp(-3.2 * t) * Math.cos(t * 9.5) * .13 * (t > .05 ? 1 : 0), len = item.short || 1, ratio = painter.parts[s].ratio * len, uv = painter.parts[s].uv; const cut = len < 1 ? [uv[0], uv[3] - (uv[3] - uv[1]) * len, uv[2], uv[3]] : uv;
      painter.add(s, { x: px, y: from - (1 - fall) * w * ratio * 1.05, w, h: w * ratio, uv: cut, turn: swing + blow * .02, bend: -swing * .6 - blow * .03 * item.sway, ...common }); return;
    }
    if (kind === 'lantern') { lantern(item, t, px, py, w, near, camera, time, common); return; }
    if (kind === 'fan') { painter.add(s, { x: px, y: py + (1 - out(t)) * 30, w: w * (.7 + .3 * out(t)), turn: (item.turn || 0) + (1 - out(t)) * -.35 + blow * .02, ...common, grow: turnOf(t) }); return; }
    if (kind === 'umbrella') { const g = back(t), turn = (item.spin || 0) - (1 - out(t)) * 3.4 + (still() ? 0 : time * .05); painter.add(s, { x: px + 4, y: py + 12, w: w * g * 1.02, turn, ...common, alpha: alpha * .22 * smooth(.2, 1, t), flat: 1, fog: 0, tint: [.2, .1, .1], blur: 3 }); painter.add(s, { x: px, y: py, w: w * Math.max(0, g), turn, ...common, alpha: alpha * Math.min(1, t * 5) }); return; }
    if (kind === 'koi') { koi(item, t, px, py, w, time, common); return; }
    if (kind === 'cranes') { cranes(item, t, px, py, near, time, blow, { ...common, alpha: alpha * (1 - smooth(10, 90, camera.read)) }); return; } // out of the way of a long list being read
    if (kind === 'crown') { const g = out(t); painter.add(s, { x: px, y: py + (1 - g) * 26, w, ...common, alpha: alpha * smooth(0, .5, t) }); return; }
    if (kind === 'fly') butterfly(item, t, px, py, w, time, common); else if (kind === 'garland') garland(item, t, px, py, near, time, blow, common);
  }
  function butterfly(item, t, x, y, w, time, common) {
    const way = item.way || 1, k = reduced.matches ? 0 : time * .42 + item.x, come = 1 - out(t), px = x + (Math.sin(k) * 26 + Math.sin(k * 2.3 + 1) * 9) * (w / 42) - come * way * W * .55, py = y + (Math.sin(k * 1.4 + 2) * 15 + Math.cos(k * 2.9) * 5) * (w / 42) - come * 130, beat = reduced.matches ? .35 : .18 + 1.02 * Math.abs(Math.sin(time * (5.6 + come * 4) + item.y)) * (.55 + .45 * Math.sin(k * 1.9)), turn = way * .5 + Math.cos(k) * .45 + come * way * .5;
    const { uv, ratio } = painter.parts[item.s], mid = (uv[0] + uv[2]) / 2, h = w * ratio, wing = { x: px, y: py, w: w / 2, h, ...common, flip: 1, turn };
    painter.add(item.s, { ...wing, uv: [uv[0], uv[1], mid, uv[3]], pivot: [1, .5], spin: beat }); painter.add(item.s, { ...wing, uv: [mid, uv[1], uv[2], uv[3]], pivot: [0, .5], spin: -beat });
    const body = (uv[2] - uv[0]) * .035; painter.add(item.s, { ...wing, w: w * .07, uv: [mid - body, uv[1], mid + body, uv[3]], pivot: [.5, .5], spin: 0 });
  }
  // Light added around a lamp: a wide, soft one and a small, hot one.
  const shine = (x, y, w, alpha, power, warm = [1, .62, .26]) => { if (power <= .01) return; painter.add('cahaya', { x, y, w, flat: 2, tint: warm.map(c => c * .5 * power), alpha }); };
  const flicker = (time, seed) => still() ? 1 : .93 + .05 * Math.sin(time * 5.1 + seed) + .04 * Math.sin(time * 8.7 + seed * 2.3);
  function stone(x, y, w, alpha, t, time, { lamp }) { const on = night * smooth(lamp, lamp + .3, t) * flicker(time, x); shine(x, y - w * 1.13, w * 2.5, alpha, on * .5); shine(x, y - w * 1.13, w * .62, alpha, on * 1.9, [1, .74, .36]); }
  // A paper lantern on its cord. The cord runs up out of the picture, or to the eaves it is tied to.
  function lantern(item, t, x, y, w, near, camera, time, common) {
    const tied = item.cord !== undefined, long = tied ? item.cord * near : y + 60, fall = tied ? 1 : out(clamp(t * 1.5)), swing = still() ? 0 : (tied ? 0 : Math.exp(-3 * t) * Math.sin(t * 9) * .1) + (wind(time * .8, item.x * .02) * .5 + gust) * .035, ax = x, ay = y - long, drop = (1 - fall) * (y + w * 2), at = v => [ax - Math.sin(swing) * v, ay + Math.cos(swing) * v - drop], [lx, ly] = at(long), power = night * smooth(item.lit || 0, (item.lit || 0) + .4, t * item.for) * flicker(time, item.x), { ratio } = painter.parts[item.s];
    painter.add('polos', { x: ax, y: ay - drop, w: 1.5 * Math.max(1, near), h: long + 2, pivot: [.5, 0], turn: swing, ...common, flat: 1, fog: 0, tint: [.23, .17, .15] }); painter.add(item.s, { x: lx, y: ly, w, turn: swing, ...common, own: Math.max(common.own, power), light: power * .12 });
    const [cx, cy] = at(long + w * ratio * .46); shine(cx, cy, w * 3.1, common.alpha, power * .62); shine(cx, cy, w * 1.15, common.alpha, power * (item.s.endsWith('merah') ? .75 : .5), [1, .6, .24]);
  }
  // Koi seen through the water: they glide round a slow loop and flatten with the surface.
  function koi(item, t, x, y, w, time, common) {
    const go = still() ? item.phase : item.phase + time * item.speed, at = v => [x + Math.cos(v) * item.rx + Math.sin(v * 2.1 + item.phase) * item.rx * .12, y + Math.sin(v) * item.ry + Math.sin(v * 1.7) * item.ry * .2], way = Math.sign(item.speed) || 1, [px, py] = at(go), [qx, qy] = at(go + .02 * way), turn = Math.atan2(qx - px, -(qy - py) * 1.9), flat = Math.abs(Math.sin(turn)), { ratio } = painter.parts[item.s], body = { w: w * mix(1, .6, flat), h: w * ratio * mix(.62, 1, flat), turn, bend: still() ? .1 : Math.sin(time * 3.4 + item.phase * 3) * .2, flutter: .02, pivot: [.5, .35] }, show = common.alpha * smooth(0, 1, t);
    painter.add(item.s, { ...body, x: px + 3, y: py + 9, ...common, alpha: show * .2, flat: 1, fog: 0, tint: [.2, .16, .2], blur: 3 }); painter.add(item.s, { ...body, x: px, y: py, ...common, alpha: show * .92, fog: Math.max(common.fog, .2) });
  }
  // One paper crane for every wish. A new one flies up from the paper to its place on a string.
  function cranes(item, t, x, y, near, time, blow, common) {
    const u = item.u * near, strings = item.strings.length, each = 30 * u, reach = out(clamp(t * 1.3)), total = item.strings.reduce((sum, [, n]) => sum + n, 0), count = Math.min(total, item.first + shown), kinds = ['bangau-a', 'bangau-b', 'bangau-c'];
    // Every string gets its first crane before any string gets a second.
    const slots = []; for (let row = 0; slots.length < total; row++) item.strings.forEach(([v, n, top = 0], i) => { if (row < n) slots.push([i, n - 1 - row, v, top]); });
    const sway = i => still() ? 0 : (wind(time * .7, i * 1.7) * .5 + gust * .8) * .05, point = (i, v, top, long) => { const a = sway(i); return [x + v * item.w * near + Math.sin(-a) * long, y + top * near + Math.cos(a) * long]; };
    item.strings.forEach(([v, n, top = 0], i) => { const long = (18 * u + n * each) * reach, [ax, ay] = point(i, v, top, 0); painter.add('polos', { x: ax, y: ay, w: 1.1 * u, h: long, pivot: [.5, 0], turn: sway(i), ...common, flat: 1, fog: 0, own: .5, tint: night > .5 ? [.86, .74, .66] : [.45, .3, .3] }); });
    for (let k = 0; k < Math.ceil(count); k++) {
      const [i, row, v, top] = slots[k], g = k < item.first ? smooth(.3 + k * .04, .62 + k * .04, t) : clamp(count - k), [ax, ay] = point(i, v, top, 20 * u + (row + .5) * each), fly = 1 - out(g), from = [W / 2, y + item.drop * near], arc = Math.sin(fly * Math.PI) * 50 * u; if (g <= 0) continue; const own = k < item.first;
      painter.add(kinds[(i + row * 2) % 3], { x: own ? ax : mix(ax, from[0], fly) + arc * (v > .5 ? 1 : -1), y: own ? ay : mix(ay, from[1], fly), w: 41 * u * (own ? back(g) : 1 + fly * .5), pivot: [.5, .46], turn: sway(i) + fly * .5, spin: still() ? .2 : Math.sin(time * .55 + i * 2 + row) * .55 + fly * 5, ...common, own: .6, flip: (i + row) % 2 ? 1 : -1 });
    }
  }
  // The string is tied at both ends first; then one jasmine for every wish, threaded from the middle outwards.
  const ROOM = 41, FIRST = 5; // the couple threaded the first few themselves
  function garland(item, t, x, y, near, time, blow, common) {
    const w = item.w * near, sag = item.sag * near, u = item.u * near, reach = out(t), at = v => { const c = v * 2 - 1; return [x + v * w + blow * 3 * (1 - c * c), y + sag * (1 - c * c) + Math.sin(time * 1.1 + v * 6) * 1.2 * (1 - c * c) * (reduced.matches ? 0 : 1)]; };
    for (let i = 0; i < 40; i++) { const v = i / 40; if (Math.min(v + .0125, .9875 - v) > reach * .5) continue; const [ax, ay] = at(v), [bx, by] = at(v + .025), d = Math.hypot(bx - ax, by - ay); painter.add('polos', { x: ax, y: ay, w: d + 1, h: 1.6 * u, pivot: [0, .5], turn: Math.atan2(by - ay, bx - ax), ...common, flat: 1, fog: 0, tint: [.36, .43, .25] }); }
    const count = Math.min(ROOM, FIRST + shown), bloomed = smooth(.45, 1, t); if (!bloomed) return;
    for (let i = Math.ceil(count) - 1; i >= 0; i--) { const g = clamp(count - i), slot = Math.ceil(i / 2) * (i % 2 ? 1 : -1), v = .5 + slot / (ROOM + 1), [ax, ay] = at(v); const open = i % 3 !== 1, s = open ? i % 2 ? 'melati' : 'melati-miring' : 'kuncup', size = (open ? 25 : 11) * u * back(out(g)) * bloomed; painter.add(s, { x: ax, y: ay + (open ? 0 : 3 * u), w: size, pivot: [.5, open ? .5 : .9], turn: open ? i * 1.3 + (1 - g) * 2 : PI + slot * .02, ...common }); }
  }
  const { PI } = Math;
  // What a theme needs to draw its own pieces (`theme.draw`), its own gate (`gate.draw`) or something in front of it all.
  const kit = time => ({ painter, piece, shine, flicker, wind, still, look, time, W, H, tall, floor, night, gust, shown, lamps });
  // Loose petals: a few in the open garden, a handful when someone answers.
  const petal = (i, more) => petals.length < 60 && petals.push({ s: loose.parts[i % loose.parts.length], x: Math.random() * W, y: -30 - Math.random() * H * .5, w: loose.size[0] + Math.random() * loose.size[1], v: 42 + Math.random() * 34, a: Math.random() * 6, r: .7 + Math.random() * 1.3, c: loose.tint(i), born: 1, ...more });
  function shower(amount) { for (let i = 0; i < amount; i++) petal(i + (Math.random() * 9 | 0)); }
  // Out of the opening door, past the guest.
  function burst({ door: [x, y, w, h] }) { for (let i = 0; i < 34; i++) { const px = x + w * Math.random(), py = y + h * (.15 + .7 * Math.random()); petal(i, { x: px, y: py, born: 0, out: [(px - x - w / 2) * (3 + Math.random() * 3), (py - y - h * .6) * 3 - 60 * Math.random()], w: 5 + Math.random() * 5, grow: 2 + Math.random() * 1.4 }); } }
  function petalsFall(dt, time, speed) {
    const rush = (loose.rush || 0) * clamp(speed, -.9, .9);
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i]; p.y += (p.v + (p.y - H * .44) * rush) * dt; p.x += (Math.sin(time * p.r + p.a) * 24 + gust * 160 + (loose.drift || 0) + (p.x - W / 2) * rush) * dt; if (rush) p.w = Math.min(34, p.w * (1 + rush * .5 * dt)); p.born = Math.min(1, p.born + dt * 3);
      if (p.out) { const slow = Math.exp(-dt * 1.1); p.x += p.out[0] * dt; p.y += p.out[1] * dt; p.out[0] *= slow; p.out[1] *= slow; if (p.w < 16) p.w *= 1 + p.grow * dt * .6; }
      if (p.y > tall + 30 || p.x < -60 || p.x > W + 60) { petals.splice(i, 1); continue; } painter.add(p.s, { x: p.x, y: p.y, w: p.w, turn: p.a + time * p.r * .6, spin: Math.sin(time * p.r * 1.7 + p.a) * 1.25, alpha: p.born * (p.out ? 1 : smooth(-30, 30, p.y)), tint: p.c, fog: loose.fog, own: loose.own });
    }
  }

  const REACH = building.reach || 2.35, scaleAt = push => Math.exp(push * REACH);
  function drawGate(gate, set, push, doors, time) {
    if (building.draw) { building.draw({ ...kit(time), gate, set, push, doors, read: set === sets[0] ? 0 : reading(last) }); return; }
    const [dx, dy, dw, dh] = gate.door, scale = scaleAt(push), eye = [dx + dw / 2, dy + dh * .52]; if (scale > building.past) return; painter.eye.splice(0, 2, ...eye);
    const go = (x, y) => [eye[0] + (x - eye[0]) * scale - look.yaw * 26, eye[1] + (y - eye[1]) * scale + look.pitch * 26], blur = Math.min(2.2, push * 3), shift = [look.yaw * 26, look.pitch * 26], dark = places[gate.place].night ? 1 : 0;
    painter.eye[0] -= shift[0]; painter.eye[1] += shift[1]; painter.wall({ door: gate.door, scale, floor: gate.y + gate.h * building.floor, light: smooth(.05, .8, doors), alpha: 1, time: still() ? 0 : time, night: dark, sun: gate.sun });
    const shades = strength => { if (push < .5 && strength > .01) for (const { s, x, y, w, turn, flip } of set.shade) { const [px, py] = go(x, y), sway = still() ? 0 : wind(time * .8, x * .01); painter.add(s, { x: px, y: py, w: w * scale, turn: turn + sway * .03, bend: sway * .06, flip: flip || 1, flat: 1, own: 1, tint: building.shadow, blur: 3.4, alpha: building.dim * strength * (1 - smooth(.2, .5, push)) }); } };
    if (building.slides) { // paper doors: they run aside behind the wall of the house, with a branch moving on the paper
      const run = turnOf(clamp(doors)) * dw * .47, lit = dark * smooth(.75, 0, doors); for (const side of [-1, 1]) { const [px, py] = go(dx + dw / 2 + side * (dw * .247 + run), dy + dh); painter.add(building.leaf, { x: px, y: py, w: dw * .506 * scale, h: dh * scale, flip: side, own: lit, light: dark * .06 * lit, blur }); }
      shades(1 - smooth(0, .3, doors));
    } else {
      shades(1); const swing = turnOf(clamp(doors)) * 1.36; for (const [name, x, side] of [['pintu-kiri', dx, 1], ['pintu-kanan', dx + dw, -1]]) { const [px, py] = go(x, dy + dh); painter.add(name, { x: px, y: py, w: dw / 2 * scale, h: dh * scale, spin: swing * side, light: -.42 * Math.sin(swing), blur }); }
    }
    const [gx, gy] = go(gate.x, gate.y + gate.h); painter.add(building.frame, { x: gx, y: gy, w: gate.w * scale, h: gate.h * scale, pivot: [.5, 1], blur });
    if (dark) for (const [x, y, w, power, warm] of building.glow) { const [px, py] = go(gate.x + (x - .5) * gate.w, gate.y + y * gate.h); shine(px, py, w * gate.w * scale, 1, power * smooth(.9, .1, doors) * flicker(time, x * 9), warm); }
    const camera = { f: 0, gate: scale, push, blur, alpha: 1, eye }; for (const item of set.items) piece(item, set, camera, time, 0);
  }

  const reading = k => { const m = stage.marks[k]; return clamp(scrollY - m.from, 0, m.to - m.from); };
  stage.step = (dt, time, real = dt) => {
    if (!stage.marks) return; // inside a hidden preview the page has no size yet
    // A new size empties the canvases, so it waits until the guest stands still and is drawn over at once.
    if (sharpen && !stage.moving) { sharpen = false; layout(); } empty = false; clock = time;
    real = clamp(real, .001, 1); stage.advance(dt, real); const still = reduced.matches;
    if (stage.opened) opening = Math.min(1, opening + Math.min(real, .5) / (still ? .01 : 2.7));
    const [value, bottom] = (stage.snap ? steady.set([stage.value, floorAt]) : steady.follow([stage.value, floorAt], real)); floor = bottom; stage.held = value; stage.snap = false;
    const moving = stage.moving = Math.abs(steady.speed[0]) > .0008 || stage.looking, i = Math.round(value); gust += (clamp(steady.speed[0] * -.55, -.6, .6) - gust) * (1 - Math.exp(-dt * 3.5));
    shown += clamp(wishes - shown, -1, Math.min(1, real * 1.6) * (sets.find(s => s.key === 'ucapan')?.t > 1.2 ? 1 : 0)); if (still) shown = wishes;
    onFrame?.(value, opening);
    // The hour: the light of this place, turning into the light of the next one on the way there.
    { const k = Math.min(last, Math.floor(value)), m = smooth(.3, .66, value - k); hour = [placeOf(keys[k]), placeOf(keys[Math.min(last, k + 1)]), m]; const from = places[hour[0]], to = places[hour[1]], blend = (x, y) => x.map((v, c) => mix(v, y[c], m)); mist = blend(from.mist, to.mist); night = mix(from.night || 0, to.night || 0, m); painter.shade.splice(0, 3, ...blend(from.shade, to.shade)); lamps = still ? night : clamp(lamps + (night > .6 ? real / 4.5 : -real)); }

    // The painting. Inside the garden the guest only ever moves straight ahead: this place comes closer
    // while the next one appears behind it. Nothing slides sideways.
    const a = Math.min(last, Math.floor(value)), b = Math.min(last, a + 1), f = value - a, c = Math.max(W / scene.size[0], tall / scene.size[1]), gate = gates.sampul, closingGate = gates.penutup, pushIn = smooth(.16, 1, value), pushOut = smooth(.12, .98, last - value), common = { time: still ? 0 : time, warm: theme.warm ? value / last : 0, lamp: lamps }, veil = .05 + smooth(.35, .85, value) * .05, pull = look.yaw * .05, lift = look.pitch * .05, wave = Math.sin(f * PI); if (theme.front) common.go = [value, steady.speed[0], tip];
    // Each view is approached along one line: its framing is settled for the widest view it will need, so
    // the edge of the painting never pushes the picture aside on the way.
    const place = (key, near) => {
      const [x, y, z] = theme.viewOf(key, W >= H), aim = H * .44 / tall - .5, part = size => [W / (scene.size[0] * c * size), tall / (scene.size[1] * c * size)], least = Math.max(-APPROACH, Math.log(1.012 / z)), [w0, h0] = part(z * Math.exp(least)), [vw, vh] = part(z * Math.exp(Math.max(near, least)));
      const px = clamp(x, w0 / 2, 1 - w0 / 2), py = clamp(y + aim * part(z)[1], (.5 + aim) * h0, 1 - (.5 - aim) * h0); return [clamp(px - pull, vw / 2, 1 - vw / 2), clamp(py - aim * vh + lift, vh / 2, 1 - vh / 2), vw, vh];
    };
    const outside = building.draw ? null : gate && value < 1 ? [gate, pushIn, 1] : closingGate && value > last - 1 ? [closingGate, pushOut, last - 1] : null;
    if (outside) { // through the open door
      const [door, push, within] = outside, at = placeOf(keys[within]), [ax, ay, aw] = place(keys[within], 0), start = W / (scene.size[0] * c * aw), far = building.far?.[at], see = (zoom, x, y) => { const vw = W / (scene.size[0] * c * zoom), vh = tall / (scene.size[1] * c * zoom); return [x(vw), y(vh), vw, vh]; }; let view;
      if (far) { // the whole place, small, inside the doorway; it reaches its full size before the doorway fills the screen
        const [dx, dy, dw, dh] = door.door, e = 1 - smooth(0, Math.min(Math.log(W / dw), Math.log(tall / dh)) / REACH * .84, push), [bx, by, bz] = far;
        view = see(Math.exp(mix(Math.log(start), Math.log(bz * Math.max(.8, door.h / (tall * .5))), e)), vw => mix(ax, bx, e) + (.5 - mix(.5, (dx + dw / 2) / W, e)) * vw, vh => mix(ay, by, e) + (.5 - mix(.5, (dy + dh * .56) / tall, e)) * vh);
      } else {
        const e = smooth(0, 1, Math.abs(value - within)), back = Math.max(1.012, start * .86), hold = (v, size) => clamp(v, size / 2, 1 - size / 2), [, , bw, bh] = see(back, Number, Number);
        view = see(Math.exp(mix(Math.log(start), Math.log(back), e)), vw => hold(mix(ax + pull, hold(.46, bw), e) - pull, vw), vh => hold(mix(ay - lift, hold(.52, bh), e) + lift, vh));
      }
      scene.draw({ ...common, place: [at], mist: veil + .12 * wave, blur: wave * .6, view });
    } else {
      const from = placeOf(keys[a]), to = placeOf(keys[b]), turn = from === to ? 0 : smooth(0, .62, f);
      scene.draw({ ...common, place: [from, to], dusk: turn ? places[to].dusk.map(v => mix(1, v, turn)) : undefined, mist: veil + (turn ? .12 : theme.haze ?? .52) * wave, blur: wave * 1.45, view: place(keys[a], .32 * f), next: place(keys[b], APPROACH * (f - 1)), blend: smooth(.24, .76, f) });
    }

    painter.begin(W, tall); painter.eye.splice(0, 2, W / 2, H * .44);
    sets.forEach((set, k) => {
      const d = value - k, near = Math.abs(d); set.on = stage.opened ? near < (set.on ? .62 : .46) : k === 0; if (!set.on) { set.t = set.open = 0; return; } set.t = still ? 99 : set.t + real;
      // What is fixed to the paper waits for the paper.
      if (still) set.open = 99; else if (set.open || slides[k].el.hasAttribute('data-here')) set.open += real; if (k === 0 || set.key === 'penutup') return;
      const camera = { real, read: reading(k), f: d, alpha: d > 0 ? 1 - smooth(.16, .46, d) : smooth(-.46, -.24, d), eye: [W / 2, H * .44] };
      for (const item of set.items) piece(item, set, camera, time, item.loose ? floor - H : -reading(k));
    });
    // On a wide screen the painting shows no ground, so there the roots stay below the edge.
    if (!outside && f > .08 && f < .98 && !still) { const u = H / 844 * (W >= H ? 1.45 : 1.22), M = Math.min(W, H); for (const { p, side, pieces, roof } of theme.passing(a, placeOf(keys[a]), placeOf(keys[b]))) {
      const near = Math.exp((f - p) * 3.6), alpha = smooth(.26, .52, near) * smooth(.1, .24, f) * (1 - smooth(2.2, 3.6, near)), out = Math.sign(side); if (alpha <= .005 || near > (roof ? 3 : 3.6)) continue;
      // Branches overhead always reach in from outside the picture.
      const x = roof ? W / 2 + out * Math.max(W * .52, W * .5 + (near - .5) * M * .5) : W / 2 + side * M * near - pull * near * 3000, [lane, slope] = theme.lane?.(W >= H) || (W >= H ? [.86, .2] : [.5, .46]), y = roof ? H * (.25 - .31 * near) : H * (lane + slope * near), blow = wind(time, p * 40) * .02 + gust * .05, common = { alpha, tint: mist, fog: clamp(1 - near) * .62, blur: clamp((near - 1.2) * 1.4, 0, 1.2) };
      for (const [s, dx, dy, w, lean = 0, flip = 1] of pieces) { const px = x + dx * out * u * near, py = y + dy * u * near; painter.add(s, { x: px, y: py, w: w * u * near, turn: lean * out, bend: blow * (lean ? 1.5 : .7), flip: flip * out, ...common, own: roof ? theme.own?.stem : 0 }); theme.passed?.(s, { ...kit(time), x: px, y: py, w: w * u * near, alpha, common }); if (s === 'lentera-batu') stone(px, py, w * u * near, alpha, 1, time, { lamp: 0 }); }
    } }
    if (gate && value < 1) { drawGate(gate, sets[0], pushIn, still ? Number(stage.opened) : smooth(0, .82, opening), time); if (loose.burst && !blown && opening > .16 && !still) { blown = true; burst(gate); } }
    if (closingGate && value > last - 1) { const here = last - value < .1; closing = still ? 1 : clamp(closing + (here ? real / 2.8 : -real * 2)); drawGate(closingGate, sets[last], pushOut, 1 - closing, time); }
    if (theme.front) tip = theme.front({ ...kit(time), real, value, f, hour, places: keys.map(placeOf), opening, speed: steady.speed[0], foot: Math.abs(value - i) < .12 && (stage.opened ? i : !i) ? sets[i].foot - (i ? reading(i) : 0) : 0 });
    const { most, rate } = theme.rain(keys[i], sets[i].t); if (!still && petals.length < most && Math.random() < dt * rate) petal(petals.length + (Math.random() * 9 | 0), i || !loose.drift ? {} : { x: Math.random() * W * 1.2 });
    petalsFall(still ? 9 : dt, time, steady.speed[0]); painter.eye.splice(0, 2, W / 2, H * .44); painter.draw(still ? 0 : time);
    // Papers unfold as the guest arrives, and come closer with everything else as the guest walks on.
    slides.forEach(({ el }, k) => {
      const d = value - k, near = Math.abs(d), here = k ? near < (el.hasAttribute('data-here') ? .3 : still ? .5 : .13) : true, scale = !still && k && near < .32 && near > .0004 && keys[k] !== 'penutup' ? Math.exp(d * FORWARD).toFixed(4) : '';
      if (here !== el.hasAttribute('data-here')) el.toggleAttribute('data-here', here); if (near < 1.1 !== el.hasAttribute('data-near')) el.toggleAttribute('data-near', near < 1.1);
      if (el.dataset.scale !== scale) { el.dataset.scale = scale; el.style.transformOrigin = `50% ${Math.round(H * .44 + reading(k))}px`; el.style.transform = scale && `scale(${scale})`; }
    });
    if (stage.pace(moving, moving || opening > 0 && opening < 1 || sets[i]?.t < 3 || petals.length > loose.calm, real)) sharpen = true;
  };
  for (const [canvas, owner] of [[canvases[0], scene], [canvases[1], painter]]) { canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); stage.lost = true; host.dataset.lost = ''; }); canvas.addEventListener('webglcontextrestored', () => { owner.setup(); if (canvases.every((c, n) => ![scene, painter][n].gl.isContextLost())) { stage.lost = false; delete host.dataset.lost; } }); }
  const refit = () => { if (stage.moving && host.clientWidth === W && host.clientHeight === tall) { sharpen = true; return; } layout(); if (empty) stage.step(.001, clock, .001); }, watcher = new ResizeObserver(refit); slides.forEach(({ el }) => watcher.observe(el)); addEventListener('resize', refit); layout(); document.fonts?.ready.then(refit);
  const { open, jump } = stage; stage.open = () => { layout(); open(); }; stage.jump = (value, opened = 1) => { jump(value); opening = opened; sets.forEach((s, k) => { s.on = k === value; s.t = s.open = s.on ? 9 : 0; }); shown = wishes; };
  Object.assign(stage, { painter, scene, layout, sets, world: { setWishes(count) { if (count > wishes && stage.opened) shower(14); wishes = count; } } });
  stage.run(stage.step); stage.step(.016, 0); return stage;
}
