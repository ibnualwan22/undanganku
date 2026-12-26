// Kelir: a shadow play from nightfall to dawn. The gunungan spins away from a lit screen, Rama and Shinta come on
// with moving arms, and every swipe flies through layered clouds: a village by lamplight, the mountain under a full
// moon, the rice fields at sunrise. This is its theme: light, puppets and clouds. garden.js does the travelling,
// kelir-sets.js says what stands where, kelir-papers.js makes the papers.
import { PIECES, RIG, SHADOWS } from './kelir-atlas.js';
import { framePapers, screens } from './kelir-papers.js';
import { BEYOND, PLANTS, gatePlants, passing, placeOf, plant, shadows, viewOf } from './kelir-sets.js';
import { clamp, mix, smooth } from './slide-walk.js';

const { PI, sin, cos, abs, max, min, exp, sign, floor: down } = Math, out = t => 1 - (1 - t) ** 3, ease = t => t * t * (3 - 2 * t), back = t => 1 + 1.9 * (t - 1) ** 3 + .9 * (t - 1) ** 2;
const hex = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255), blend = (a, b, m) => a.map((v, i) => mix(v, b[i], m)), WARM = [1, .7, .34];
// Paper colours of each place: the bank of clouds from far to near, clouds in the air from far to near, plants, haze.
const PAPER = [
  { bank: ['#b9a48b', '#947b64', '#6b5443'], air: ['#d8c19c', '#8d7762'], leaf: ['#8a725c', '#a58d74'], mist: '#f2e0bd' },
  { bank: ['#86694f', '#654c39', '#433227'], air: ['#6b5341', '#b7946c'], leaf: ['#5d4635', '#94724f'], mist: '#4a3729' },
  { bank: ['#977b5c', '#705741', '#4a382a'], air: ['#7b634a', '#bfa077'], leaf: ['#564130', '#937551'], mist: '#6d563f' },
  { bank: ['#f8e6cb', '#e6c29c', '#bd8f6b'], air: ['#f3dcbf', '#fff6e6'], leaf: ['#b18a69', '#8f6848'], mist: '#f6e2c6' },
].map(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Array.isArray(v) ? v.map(hex) : hex(v)])));
const FACE = .92, dye = c => c.map(v => v / FACE), here = item => PAPER[item.place];

// The blurred shadows have a margin of 12 pixels on every side (cut.py): this is how much wider that makes them.
const room = name => { const w = SHADOWS.parts[`${name}-bayang`][2]; return w / (w - 24); };

// A puppet: the body, then each arm in two pieces around its brass pins, moved by thin rods from below.
const HAND = { bawah: [.105, .74], jempol: [.066, .71], angkat: [.04, -.526], 'shinta-bawah': [-.096, .455] };
const POSES = { // per arm: how far the upper arm and the forearm swing forward
  diam: [[.2, .42], [-.12, .3]], sembah: [[-.45, 2.6], [-.5, 1.75]], jempol: [[-.1, 1.5], [-.14, .5]], angkat: [[.5, .55], [-.1, .4]], dekat: [[.1, 1.16], [-.2, .5]],
};
function wayang(item, kit) {
  const { painter, t, set, x, y, near, common, time, still, wind, gust, W } = kit, who = item.s, rig = RIG[who], w = item.w * near, h = w * rig.size[1] / rig.size[0], native = who === 'rama' ? 1 : -1, flip = item.flip || 1, facing = native * flip, quiet = still(), clock = quiet ? 0 : time;
  // It walks on in steps, first out of focus and far from the screen, and grows sharp as it is pressed against it.
  const come = 1 - out(t), steps = come * 9, path = item.from * come * (W * .5 + item.w) * near, bob = abs(sin(steps * 1.55)) * 7 * near * min(1, come * 3), lean = sin(steps * 1.55) * .05 * min(1, come * 3) + (quiet ? 0 : (wind(clock * .8, item.x * .05) * .009 + gust * .03));
  const beat = (clock + (who === 'rama' ? 0 : 3.4)) % 6.8 / 6.8, say = quiet || t < 1 ? 0 : smooth(.04, .16, beat) * smooth(.52, .36, beat) * (1 + .22 * sin(beat * 60)), walk = min(1, come * 2.6), swing = sin(steps * 1.55) * .34 * walk, [front, rear] = POSES[item.pose] || POSES.diam, [rest, restRear] = POSES.diam, set2 = smooth(.55, 1, t), calm = item.pose === 'sembah' ? .9 : .72;
  const pose = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], arms = { // `b` hangs from the shoulder at the back, `d` from the one in front
    d: pose(rest, front, set2 * (calm + (1 - calm) * say)), b: pose(restRear, rear, set2 * (.8 + .2 * sin(beat * PI * 2) ** 2)) };
  arms.d[0] += swing + say * .1; arms.d[1] += say * .16; arms.b[0] -= swing;
  const px = x + path, py = y - bob, turn = lean + come * .05 * item.from, c = cos(turn), s = sin(turn), [ox, oy] = [painter.parts[who].pivot[0], painter.parts[who].pivot[1]], spots = [];
  const swingBy = (dx, dy, a) => [dx * cos(a) - dy * sin(a), dx * sin(a) + dy * cos(a)];
  for (const side of ['b', 'd']) {
    const [bx, by] = rig.bahu[side], [lx, ly] = swingBy((bx - ox) * w * flip, (by - oy) * h, turn), sx = px + lx, sy = py + ly, a1 = turn - arms[side][0] * facing, [ex, ey] = swingBy(0, rig.siku * w, a1);
    const lower = side === 'd' && item.pose === 'jempol' && who === 'rama' ? 'jempol' : side === 'd' && item.pose === 'angkat' && who === 'shinta' ? 'angkat' : 'bawah', raised = lower === 'angkat', a2 = raised ? turn + (.5 - arms[side][1] * .5) * facing : a1 - arms[side][1] * facing, [hx, hy] = HAND[`${who}-${lower}`] || HAND[lower];
    // Shinta's raised hand was drawn looking back, so it is turned over.
    const turned = raised ? -flip : flip, [rx, ry] = swingBy(hx * w * turned, hy * w, a2); spots.push({ upper: `${who}-atas-${side}`, lower: `${who}-${lower}`, sx, sy, ex: sx + ex, ey: sy + ey, a1, a2, turned, uw: rig.lengan[`atas-${side}`] * w, lw: rig.lengan[lower] * w, hx: sx + ex + rx, hy: sy + ey + ry });
  }
  // The shadow on the screen: wide and faint while the puppet is far from it.
  const far = 1 - smooth(.35, .95, t), grow = 1.02 + far * .22, sx = (9 + far * 34) * near * -item.from, sy = (12 + far * 10) * near, dark = item.dark ?? .34, veil = { flat: 1, own: 1, fog: 0, tint: item.place === 0 ? [.34, .19, .09] : [.1, .055, .025], alpha: common.alpha * dark * smooth(0, .3, t) * (1 - far * .35) };
  const cast = (name, ax, ay, aw, a, f) => { painter.add(`${name}-bayang`, { x: px + (ax - px) * grow + sx, y: py + (ay - py) * grow + sy, w: aw * room(name) * grow, turn: a, flip: f, ...veil }); };
  cast(who, px, py, w, turn, flip); for (const a of spots) { cast(a.upper, a.sx, a.sy, a.uw, a.a1, flip); cast(a.lower, a.ex, a.ey, a.lw, a.a2, a.turned); }
  const look = { ...common, flip, alpha: common.alpha * smooth(.02, .42, t), blur: max(common.blur, far * 1.2), own: max(common.own, .5) }, rod = 1.6 * near;
  if (item.rods !== false) for (const { hx, hy } of spots) { const tx = px + (hx - px) * .84, ty = y + 18 * near, long = Math.hypot(tx - hx, ty - hy); painter.add('polos', { x: hx, y: hy, w: rod, h: long, pivot: [.5, 0], turn: Math.atan2(hx - tx, ty - hy), ...look, flat: 1, own: 1, fog: 0, tint: [.4, .28, .18] }); }
  const limb = a => { painter.add(a.upper, { x: a.sx, y: a.sy, w: a.uw, turn: a.a1, ...look }); painter.add(a.lower, { x: a.ex, y: a.ey, w: a.lw, turn: a.a2, ...look, flip: a.turned }); for (const [ax, ay] of [[a.sx, a.sy], [a.ex, a.ey]]) painter.add('paku', { x: ax, y: ay, w: w * .034, ...look }); };
  // Both arms lie on the body, so that neither hand is ever hidden.
  painter.add(who, { x: px, y: py, w, turn, ...look }); limb(spots[0]); limb(spots[1]);
}

// A cloud of cut paper. `tone` 0 lies far off in the haze, 1 close by.
const airy = (item, amount = item.tone) => dye(blend(here(item).air[0], here(item).air[1], amount));
const drifting = (kit, item, reach = 7) => kit.still() ? 0 : sin(kit.time * (.16 + item.w % 5 * .012) + item.y * .05) * reach * kit.near + kit.gust * 26 * item.depth;

const leaves = []; // where golden leaves sit on the gunungan, as shares of its width and height: middle first
for (const [x, y] of [[.5, .075], [.3, .3], [.19, .44], [.38, .345], [.41, .155], [.24, .37], [.33, .47], [.13, .5], [.35, .205], [.23, .49], [.42, .235], [.29, .41], [.16, .555], [.36, .262], [.43, .41], [.28, .55], [.4, .5], [.35, .59], [.45, .315], [.22, .61]]) leaves.push([x, y, -1], ...(x === .5 ? [] : [[1 - x, y, 1]]));

function drawKayon(kit, { x, y, w, turn = 0, spin = 0, alpha = 1, shadow = .5, reach = 1, blur = 0, light = 0, common = {}, lit = 0, stick = 1 }) {
  const { painter, time, still, flicker, shine } = kit, { ratio } = painter.parts.kayon, h = w * ratio, live = flicker(time, 2), look = { ...common, turn, blur, own: 1 };
  if (shadow > .01) painter.add('kayon-bayang', { x: x + 10 * reach * w / 200, y: y + 15 * reach * w / 200, w: w * room('kayon') * (1 + .06 * reach + (live - 1) * .1), turn, spin, flat: 1, own: 1, tint: [.4, .23, .1], alpha: alpha * shadow });
  if (stick) { const { uv } = painter.parts.gagang, share = .34; painter.add('gagang', { x: x + sin(turn) * h * .035, y: y - cos(turn) * h * .035, w: w * .062, h: w * .062 * painter.parts.gagang.ratio * share, uv: [uv[0], uv[1], uv[2], uv[1] + (uv[3] - uv[1]) * share], ...look, alpha }); }
  painter.add('kayon', { x, y, w, spin, light, ...look, alpha });
  if (!lit) return; const c = cos(turn), s = sin(turn);
  leaves.forEach(([lx, ly, side], i) => { const g = clamp(lit - i); if (!g) return; const fresh = g < 1 ? sin(g * PI) : 0, dx = (lx - .5) * w, dy = (ly - 1) * h, px = x + dx * c - dy * s, py = y + dx * s + dy * c, rise = 1 - out(g), from = [x + side * w * .3, y + h * .3], sway = still() ? 0 : sin(time * 1.3 + i * 2.1) * .07, size = w * .115 * (.35 + .65 * back(g)) * (1 + rise * .8);
    const ax = mix(px, from[0], rise) + sin(rise * PI) * 40 * side, ay = mix(py, from[1], rise); shine(ax, ay, size * 3.2, alpha, (.2 + fresh * .7) * live, WARM); painter.add('daun-emas', { x: ax, y: ay, w: size, turn: side * (.35 + (i % 3) * .3) + sway + rise * 4, spin: rise * 5, flip: side, ...common, own: 1, light: .34 + fresh * .3, alpha: alpha * min(1, g * 3) }); });
}

const draw = {
  wayang,
  ikal(item, kit) { const { painter, t, x, y, w, near, common } = kit, k = out(t); painter.add(item.s, { x: x + item.from * (1 - k) * 170 * near + drifting(kit, item, 9), y, w, ...common, flat: 3, tint: airy(item), alpha: common.alpha * smooth(0, .5, t) }); },
  // The clouds a figure stands in. They close from both sides, the front one last.
  tumpu(item, kit) { const { painter, t, x, y, w, near, common, camera } = kit, k = out(t), part = camera.part || 0; painter.add(item.s, { x: x + (item.from * (1 - k) * 210 + (item.from || .25) * part * 260) * near + drifting(kit, item, 4), y: y + (item.from ? 0 : (1 - k) * 60 * near) + part * 70 * near, w: w * (.9 + .1 * k), ...common, flat: 3, tint: airy(item), alpha: common.alpha * smooth(0, .4, t) * (1 - smooth(.55, 1, part)) }); },
  bulan(item, kit) { const { painter, t, x, y, w, near, common, shine, still, time } = kit, k = out(t), py = y + (1 - k) * 90 * near, glow = common.alpha * smooth(0, .8, t) * (still() ? 1 : .97 + .03 * sin(time * .9)); shine(x, py, w * 2.7, glow, .5, [1, .84, .58]); painter.add('bulan', { x, y: py, w, ...common, own: 1, fog: 0, alpha: common.alpha * smooth(0, .5, t) }); shine(x, py, w * 1.3, glow, .14, [1, .9, .7]); },
  // Lifted up from behind the clouds. The gong is struck once it stands: it swings, and the sound spreads in rings.
  naik(item, kit) {
    const { painter, t, set, x, y, w, near, common, time, still } = kit, k = back(t), py = y + (1 - k) * w * painter.parts[item.s].ratio * .9, look = { ...common, alpha: common.alpha * smooth(0, .35, t), own: .4 };
    if (item.s === 'lontar') { const float = still() ? 0 : sin(time * 1.1) * 3 * near; painter.add('lontar', { x: x + 6 * near, y: py + float + 9 * near, w, turn: -.1, ...look, flat: 1, own: 1, fog: 0, tint: [.12, .07, .03], alpha: look.alpha * .28, blur: 3 }); painter.add('lontar', { x, y: py + float, w, turn: -.1 + (still() ? 0 : sin(time * .8) * .02), ...look }); return; }
    const since = (set.open || 0) - item.at - item.for, struck = item.s === 'gong' && since > 0 && !still() ? since % 9 : 99, hit = struck < 6 ? exp(-struck * .9) : 0;
    painter.add(`${item.s}-bayang`, { x: x + 8 * near, y: py + 11 * near, w: w * room(item.s), ...look, flat: 1, own: 1, fog: 0, tint: [.1, .055, .025], alpha: look.alpha * .34 });
    painter.add(item.s, { x, y: py, w, ...look, light: hit * .16 }); if (hit > .02) for (let i = 0; i < 3; i++) { const g = struck * .62 - i * .3; if (g > 0 && g < 1.6) painter.add('gema', { x, y: py - w * .46, w: w * (.42 + g * 1.5), flat: 2, tint: [.5, .36, .17], alpha: common.alpha * (1 - g / 1.6) ** 2 * .8 }); }
  },
  // The brass lamp of the puppet master, on a chain that runs up out of the picture.
  lampu(item, kit) {
    const { painter, t, x, y, w, near, common, time, still, wind, gust, shine, flicker } = kit, fall = out(clamp(t * 1.4)), swing = still() ? 0 : exp(-3 * t) * sin(t * 9) * .08 + (wind(time * .7, 4) * .5 + gust) * .03, top = y - (1 - fall) * 300 * near, link = w * 42 / 646, tall = painter.parts.rantai.ratio * link, c = cos(swing), s = sin(swing);
    for (let i = 0; i < 3; i++) painter.add('rantai', { x: x + s * (i * tall - 4), y: top - c * (i * tall - 4), w: link, turn: swing, ...common, own: .7 }); painter.add('lampu', { x, y: top, w, turn: swing, ...common, own: .7 });
    const lx = .565 * w, ly = .487 * w, px = x + lx * c - ly * s, py = top + lx * s + ly * c, live = flicker(time, x * .1), tallest = w * .24 * (.9 + .14 * live) * smooth(.5, .9, t); if (tallest < 1) return;
    shine(px, py - tallest * .4, w * 2.6, common.alpha, live * .5, WARM); shine(px, py - tallest * .4, w * .8, common.alpha, live * .7, WARM); const fire = { ...common, flat: 1, fog: 0, own: 1, turn: swing * 2 }; painter.add('api', { x: px, y: py, w: tallest * .6, h: tallest, ...fire, tint: [1, .56, .14], alpha: common.alpha * .95 }); painter.add('api', { x: px, y: py - tallest * .03, w: tallest * .34, h: tallest * .66, ...fire, tint: [1, .92, .62] });
  },
  // The tree of life comes down spinning and is planted. On the slide with wishes it carries one golden leaf for each.
  kayon(item, kit) {
    const { t, x, y, w, near, common, time, still, wind, gust, shown, set, camera, H } = kit, fall = out(clamp(t / .8)), thud = t > .62 && t < 1 ? sin((t - .62) * 60) * exp(-(t - .62) * 12) * .05 : 0, turn = thud + (still() ? 0 : wind(time * .6, 3) * .007 + gust * .02), alpha = common.alpha * smooth(0, .25, t) * (item.leaves ? 1 - smooth(10, 120, camera.read) : 1);
    drawKayon(kit, { x, y: y - (1 - fall) * H * .5 * near, w, turn, spin: (1 - fall) * PI * 3, alpha, shadow: .34, blur: common.blur, common: { fog: common.fog, tint: common.tint }, light: item.leaves ? -.1 : 0, lit: item.leaves ? min(leaves.length, 5 * smooth(1.4, 3.2, set.open || (still() ? 9 : 0)) + shown) : 0 });
  },
};

// Plants in a clump, dyed for the place: those behind hazier than those in front. `y` is where the tallest one ends.
function grove({ painter, time, wind, gust, still }, group, { x, y, side, u, colours: [behind, front], alpha = 1, blur = 0, veil }) {
  group.forEach(([s, dx, dy, w, lean = 0, flip = 1], i) => { const { ratio, pivot } = painter.parts[s], h = w * ratio * u, sway = still() ? 0 : wind(time * .8, dx * .3 + i) * .016 + gust * .05, colour = blend(behind, front, i / max(1, group.length - 1));
    painter.add(s, { x: x + dx * side * u, y: y + dy * u + h * pivot[1], w: w * u, turn: lean * side, bend: sway * (h < 90 ? 1 : 1.8), flip: flip * side, flat: 3, tint: dye(veil ? blend(colour, veil[0], veil[1]) : colour), alpha, blur }); });
}

// The screen itself is painted by the backdrop; here the gunungan in front of it. On opening it trembles, spins and
// is lifted away; at the end it comes down again and stays: the play is over.
function drawScreen(kit) {
  const { piece, still, look, time, W, H, gate, set, push, doors, read, wind, painter } = kit, { cover, x, base, tall } = gate, scale = exp(push * (cover ? 2.1 : -1.3)), alpha = cover ? 1 - smooth(.3, .66, push) : 1 - smooth(.5, .9, push), eye = [W / 2, H * .44]; if (alpha <= 0) return; painter.eye.splice(0, 2, ...eye);
  const at = (px, py) => [eye[0] + (px - eye[0]) * scale - look.yaw * 22, eye[1] + (py - read - eye[1]) * scale + look.pitch * 22], camera = { f: 0, gate: scale, push: 0, part: cover ? ease(clamp((doors - .12) / .8)) : 0, blur: cover ? min(1.6, push * 3) : 0, alpha, eye, real: 0, read: 0 }, items = set.items.filter(i => i.kind !== 'tumpu'), clouds = set.items.filter(i => i.kind === 'tumpu');
  for (const item of items.filter(i => i.kind === 'ikal')) piece(item, set, camera, time, -read);
  if (!screens.photo || !cover) {
    const up = cover ? ease(clamp((doors - .24) / .76)) ** 1.5 : clamp(doors) ** 2.2, shake = cover ? sin(time * 34) * .016 * smooth(0, .1, doors) * smooth(.34, .2, doors) : doors > 0 && doors < .2 ? sin(doors * 46) * .03 * (1 - doors / .2) * smooth(0, .03, doors) : 0, spin = cover ? ease(clamp((doors - .2) / .7)) * PI * 4 : clamp(doors) ** 1.6 * PI * 4, [px, py] = at(x, base), calm = still() ? 0 : wind(time * .6, 3) * .006;
    drawKayon(kit, { x: px, y: py - up * (py + tall * .3 * scale), w: tall / painter.parts.kayon.ratio * scale, turn: shake + calm, spin: still() ? 0 : spin, alpha, shadow: .36, reach: 1.25 + up * 2.4, blur: camera.blur });
  }
  for (const item of [...items.filter(i => i.kind !== 'ikal'), ...clouds]) piece(item, set, camera, time, -read);
}

// The sea of clouds at the guest's feet: rows that come closer with every swipe, with plants and curls between them,
// and the clouds flown through on the way. Rows that stand still keep out of the way of the text above them.
const bank = { high: 0 }, ROWS = ['lembah-a', 'lembah-b', 'lembah-c'], CURLS = ['ikal-b', 'ikal-a', 'ikal-c'], STEP = 1 / 3, chance = n => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - down(v); };
function front(kit) {
  const { painter, still, time, W, H, tall, floor, real, value, f, hour: [from, to, m], places, foot, gust, look, wind } = kit, wide = W >= H, u = wide ? 1.18 : min(1.12, max(.8, W / 390)), eye = [W / 2, H * .46], M = min(W, H * 1.15), go = still() ? 0 : f, full = (wide ? 230 : 204) * u, room = foot ? clamp(floor - foot, 70 * u, full) : full + sin(clamp(go) * PI) * 50 * u;
  painter.eye.splice(0, 2, ...eye); bank.high = still() || !bank.high ? room : bank.high + (room - bank.high) * (1 - exp(-real * (room < bank.high ? 4.2 : 2.4)));
  const paper = PAPER[from], next = PAPER[to], shade = (list, i) => blend(paper[list][i], next[list][i], m), mist = blend(paper.mist, next.mist, m), bankTone = k => { const v = clamp(1 - k) * 2, i = min(1, down(v)); return blend(shade('bank', i), shade('bank', i + 1), v - i); }, leafy = place => PAPER[place].leaf;
  if (go > .02 && go < .985) { // on the way
    const far = from !== to, list = []; // farthest first
    for (let i = 0; i < 15; i++) { const n = down(value) * 31 + i, p = .1 + i * .052, side = i % 2 ? 1 : -1, r = chance(n), q = chance(n + .5); list.push({ p, x: side * (.24 + r * .34), y: (q - .5) * .95 - (i % 3 ? .04 : -.1), w: .52 + chance(n + .3) * .34, s: CURLS[(i + down(value)) % 3], flip: i % 2 ? 1 : -1 }); }
    for (let i = 0; i < 6; i++) list.push({ p: .24 + i * .088, x: (i % 2 ? 1 : -1) * (.46 + chance(value - f + i) * .08), y: .4, grove: i });
    if (far) for (let i = 0; i < 4; i++) list.push({ p: .3 + i * .055, x: [-.12, .14, -.05, .06][i], y: [.12, -.08, -.2, .16][i], w: 1.02, s: CURLS[i % 2], flip: i % 2 ? 1 : -1, veil: true });
    list.sort((a, b) => b.p - a.p);
    for (const item of list) {
      const near = exp((go - item.p) * 4.4), alpha = smooth(.16, .36, near) * (1 - smooth(3.7, 5, near)) * smooth(.02, .16, go) * smooth(.99, .86, go); if (alpha <= .005 || near > 5) continue;
      const px = eye[0] + item.x * M * near + sign(item.x) * max(0, near - 1.5) * M * (item.veil ? .62 : .3) - look.yaw * 60 * near, py = eye[1] + item.y * M * near + look.pitch * 60 * near, close = smooth(.3, 1.5, near), blur = clamp((near - 1.5) * .6, 0, 1.2);
      if (item.grove !== undefined) {
        const place = PLANTS[go < .5 ? from : to].length ? go < .5 ? from : to : from || to, sets = PLANTS[place]; if (sets.length) grove(kit, sets[item.grove % 2], { x: px, y: py - 182 * u * near, side: -sign(item.x), u: u * near * 1.35, colours: leafy(place), alpha, blur, veil: [mist, clamp(.8 - close)] });
        const d = -sign(item.x), soil = { flat: 3, alpha, blur }; painter.add('ikal-a', { x: px + d * 150 * u * near, y: py + 20 * u * near, w: 240 * u * near, flip: d, ...soil, tint: dye(blend(mist, bankTone(.7), close)) }); painter.add('ikal-b', { x: px + d * 20 * u * near, y: py + 28 * u * near, w: 330 * u * near, flip: d, ...soil, tint: dye(blend(mist, bankTone(.45), close)) }); continue;
      }
      painter.add(item.s, { x: px, y: py, w: item.w * M * near, flip: item.flip, flat: 3, tint: dye(blend(mist, blend(shade('air', 0), shade('air', 1), .25 + .6 * chance(item.p * 90)), .25 + .75 * close)), alpha, blur });
    }
  }
  // At rest the last few rows lie in view, `e` 0, 1/3 and 2/3 of a slide away. The next one waits behind the farthest.
  const rows = [], mw = W * (wide ? 1.1 : 1.14), tight = clamp(bank.high / full, .42, 1), gap = (wide ? 40 : 33) * u * tight; for (let n = down((value - .55) / STEP); n * STEP - value < 1; n++) rows.push(n);
  for (const n of rows.reverse()) {
    const e = n * STEP - value, k = exp(max(0, -e) * 3.4), alpha = 1 - smooth(2.4, 5, k); if (alpha <= .004) continue;
    const s = ROWS[((n % 3) + 3) % 3], part = painter.parts[s], turned = down(n / 3) % 2 ? -1 : 1, idx = e > 2 * STEP ? (e - 2 * STEP) * 9 : 2 - e * 3, colour = bankTone(e / (2 * STEP)), dip = part.ratio * .4 * mw, sway = still() ? 0 : sin(time * (.2 + ((n % 3) + 3) % 3 * .05) + n) * 5 * u;
    // `top` is where the row is lowest, in the middle of the screen.
    const top = floor - bank.high + (wide ? 74 : 62) * u * tight + min(2, idx) * gap + max(0, idx - 2) * 200, at = (x, y) => [eye[0] + (x - eye[0]) * k - look.yaw * 40, eye[1] + (y - eye[1]) * k + wind(time * .5, n) * 1.6], [px, py] = at(W / 2 + sway, top + dip), blur = clamp((k - 1.4) * .7, 0, 1.2), kind = ((n % 3) + 3) % 3, stop = clamp(Math.round((n - kind) / 3), 0, places.length - 1), place = places[stop];
    if (kind === 1 && PLANTS[place].length) for (const side of [1, -1]) { const [gx, gy] = at((side > 0 ? 0 : W) + sway * .6, floor - bank.high + (wide ? -96 : 2) * u + (idx > 1 ? (idx - 1) * gap : (1 - idx) * 26 * u) + (1 - tight) * 30 * u); grove(kit, PLANTS[place][(stop + (side > 0 ? 0 : 1)) % 2], { x: gx, y: gy, side, u: u * k * (wide ? 1.7 : 1), colours: leafy(place), alpha, blur, veil: [mist, .3 * smooth(.3, .7, e)] }); }
    const tint = dye(colour); painter.add(s, { x: px, y: py, w: mw * k, flip: turned, flat: 3, tint, alpha, blur }); painter.add('polos', { x: px, y: py - 3, w: mw * k, h: max(0, tall - py + 60), pivot: [.5, 0], flat: 1, own: 1, tint: colour, alpha });
    if (kind !== 1) { const side = (kind ? 1 : -1) * turned, w = (kind ? 150 : 178) * u, [cx, cy] = at((side > 0 ? W + (wide ? -90 : 4) * u : (wide ? 90 : -4) * u) + (still() ? 0 : sin(time * .24 + n * 2) * 8 * u), top - (kind ? 26 : 34) * u * tight); painter.add(kind ? 'ikal-b' : 'ikal-a', { x: cx, y: cy, w: w * k, flip: side, flat: 3, tint: dye(blend(colour, shade('air', 1), .62)), alpha, blur }); }
  }
  return 1;
}

const parts = { ...PIECES, picture: 'pagelaran.webp' }, soft = { ...SHADOWS, picture: 'bayang.webp' };
export const theme = {
  folder: '/assets/kelir/', plants: parts, growth: 'tumbuh.webp', building: soft, beyond: BEYOND,
  places: [
    { picture: 'kelir.webp', mist: [.95, .88, .74], shade: [1, 1, 1], dusk: [1, 1, 1], night: 0 },
    { picture: 'pendopo.webp', mist: [.29, .215, .16], shade: [.97, .92, .85], dusk: [.6, .5, .42], night: 1 },
    { picture: 'gunung.webp', mist: [.43, .34, .25], shade: [.95, .91, .84], dusk: [.9, .88, .84], night: 1 },
    { picture: 'sawah.webp', mist: [.965, .885, .775], shade: [1, .985, .95], dusk: [1.06, 1, .94], night: 0 },
  ],
  // The pictures run on above and below: more sky with stars of cut paper, more ground in the dark. Leaves stir, the
  // lamp in the pavilion flickers, the river and the wet fields glitter, and the screen glows with the lamp behind it.
  paint: `const vec3 SKY[4]=vec3[4](vec3(.8,.67,.5),vec3(.243,.173,.125),vec3(.239,.173,.114),vec3(.953,.859,.765));const vec3 GROUND[4]=vec3[4](vec3(.8,.67,.5),vec3(.3,.2,.12),vec3(.2,.137,.086),vec3(.627,.447,.314));
      float star(vec2 p,float n){vec2 i=floor(p),f=fract(p)-.5;float h=hash(i+n);if(h<.72)return 0.;vec2 d=f-(vec2(hash(i+3.+n),hash(i+7.+n))-.5)*.6;float r=.05+.07*hash(i+n+13.);d=abs(d);return smoothstep(r,0.,d.x+d.y+6.*sqrt(d.x*d.y))*(.6+.4*sin(uTime*(.6+h)+h*40.));}
      vec3 garden(sampler2D art,vec2 p,float place,float still){
        if(place<.5){vec2 s=vec2(gl_FragCoord.x,uScreen.y-gl_FragCoord.y)/uScreen-.5;float k=max(uScreen.x/1080.,uScreen.y/1920.),near=uPlace.x<.5?1.-.3*uMix:1.-.1*(1.-uMix);vec2 q=vec2(.5+s.x*uScreen.x/(1080.*k)*near,.3+(s.y+.18)*uScreen.y/(1920.*k)*near);
          float live=1.+.018*sin(uTime*5.3)*sin(uTime*3.1+1.);return texture(art,1.-abs(1.-abs(q))).rgb*live;}
        float y=p.y*${(1 + BEYOND[0] + BEYOND[1]).toFixed(3)}-${BEYOND[0].toFixed(3)};vec2 q=vec2(p.x,y);int n=int(place+.5);
        float side=abs(p.x-.5),leaf=smoothstep(.17,.32,side)*smoothstep(.26,.36,y)*(1.-smoothstep(.62,.8,y));q+=(vec2(noise(q*vec2(9.,13.)+uTime*.27),noise(q*vec2(9.,13.)+9.-uTime*.23))-.5)*.0042*leaf*still;
        float wet=place<1.5?0.:place<2.5?smoothstep(.735,.76,y)*(1.-smoothstep(.9,.98,y))*(1.-smoothstep(.1,.24,abs(p.x-.5-.1*(y-.8)))):smoothstep(.7,.76,y)*smoothstep(.12,.2,side),w=noise(vec2(p.x*22.+uTime*.2,y*120.-uTime*.5));q.x+=(w-.5)*.006*wet*still;
        vec3 c=texture(art,clamp(q,.002,.998),uBlur).rgb;if(wet>0.)c*=1.+wet*(w-.45)*(place<2.5?.34:.1);
        if(place<1.5){vec2 d=(vec2(p.x,y)-vec2(.5,.69))*vec2(1.,2.1);float glow=exp(-dot(d,d)/.02),live=.94+.06*sin(uTime*4.3)*sin(uTime*2.9+2.);c*=mix(1.,live,glow);c+=vec3(1.,.6,.24)*glow*.07*live;float bright=max(c.r,c.g);if(y<.5)c*=1.+smoothstep(.45,.8,bright)*(noise(p*vec2(60.,220.)+uTime*.8)-.5)*.9;}
        vec3 sky=SKY[n]*(1.+(noise(p*vec2(340.,1250.))-.5)*.05+(noise(p*vec2(5.,14.))-.5)*.05);c=mix(c,sky,smoothstep(.055,-.012,y));
        if(place<2.5)c+=vec3(1.,.82,.5)*(star(p*vec2(5.5,20.),1.)*.8+star(p*vec2(9.,33.),5.)*.4)*smoothstep(.02,-.06,y)*(place<1.5?.85:.42);
        else{vec2 d=(vec2(p.x,y)-vec2(.5,.495))*vec2(1.,1.78);c+=vec3(1.,.72,.36)*exp(-dot(d,d)/.06)*.09*(1.+.05*sin(uTime*.7));}
        return mix(c,GROUND[n],smoothstep(.985,1.06,y));}
      vec3 haze(float place){return place<.5?vec3(.96,.89,.74):place<1.5?vec3(.3,.22,.165):place<2.5?vec3(.42,.33,.245):vec3(.985,.91,.8);}
      vec3 air(vec3 c,vec2 s){float cloth=mix(step(uPlace.x,.5),step(uPlace.y,.5),uMix),m=cloud(vec2(s.x*1.8-uTime*.012,s.y*3.))*smoothstep(.35,.7,s.y)*(1.-cloth);return mix(c,mix(haze(uPlace.x),haze(uPlace.y),uMix),clamp(m*.22+uMist*(1.-cloth*.7),0.,1.));}`,
  wall: 'void main(){o=vec4(0.);}', // the screen has no wall around it
  haze: .4, waits: true,
  gate: {
    fit({ W, H, wide, cover, sheet }) {
      const u = wide ? 1.18 : min(1.12, max(.8, W / 390)), top = (cover ? 58 : 34) * u, base = sheet.y - 56 * u, tall = max(90, min(base - top, 470 * u)), foot = sheet.y + sheet.h, button = foot + (wide ? 44 : min(52 * u, max(36, H * .062)));
      return { x: W / 2, y: base - tall, base, tall, w: tall * .62, h: tall, u, sheet, foot: cover ? button + 30 : foot, button };
    },
    draw: drawScreen,
  },
  draw, front,
  petals: { own: 1, parts: ['daun-emas', 'cahaya', 'cahaya'], size: [5, 6], fog: .35, calm: 9, rush: 1.1, drift: -7, tint: i => [[1, .84, .5], [1, .93, .74], [1, .76, .4]][i % 3] },
  rain: () => ({ most: 7, rate: .9 }),
  framePapers, plant: (key, room) => plant(key, room).map(item => ({ ...item, place: placeOf(key) })), passing, gatePlants: o => gatePlants(o).map(item => ({ ...item, place: 0, dark: .5 })), shadows, viewOf, placeOf,
};
