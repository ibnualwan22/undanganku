// What grows where. Each slide has its own small stage set, placed around its paper or photo.
// Sizes are CSS pixels on a 390 px phone; `u` scales them. `at` is when a piece starts, in seconds.
const stem = (s, x, y, w, o = {}) => ({ kind: 'stem', s, x, y, w, for: 1.5, sway: 1, depth: .15, ...o });
const bloom = (s, x, y, w, o = {}) => ({ kind: 'bloom', s, x, y, w, for: .95, sway: .5, depth: .3, shade: true, ...o });
const hang = (s, x, y, w, o = {}) => ({ kind: 'hang', s, x, y, w, for: 1.5, sway: 1, depth: .35, ...o });
const ground = (s, x, y, w, o = {}) => ({ kind: 'ground', s, x, y, w, for: 1.7, sway: .5, depth: .45, ...o });
const fly = (s, x, y, w, o = {}) => ({ kind: 'fly', s, x, y, w, for: 2.4, sway: 0, depth: .5, ...o });

// A bouquet that spreads from one corner. `dx`,`dy` point to where it opens (1 or -1).
function bouquet(x, y, u, dx, dy, [big, second, small], at = .5) {
  const p = (a, b) => [x + a * dx * u, y + b * dy * u], lean = (angle) => dx * dy > 0 ? angle : -angle, f = dx, up = dy < 0;
  const [r1, r2, r3] = up ? [f * .28, f * .95, f * -.25] : [f * 2.55, f * 1.95, f * 3.3];
  return [
    stem('zaitun', ...p(6, 6), 62 * u, { turn: r1, at, flip: f, depth: .1 }), stem('ranting', ...p(10, 2), 58 * u, { turn: r2, at: at + .15, flip: f, depth: .12 }), stem('pakis', ...p(-4, 10), 56 * u, { turn: r3, at: at + .25, flip: -f, depth: .08 }),
    bloom(second, ...p(46, 34), 66 * u, { at: at + .75, spin: lean(.4), depth: .24 }), bloom(small, ...p(70, 4), 40 * u, { at: at + .95, spin: lean(-.3), depth: .28 }),
    bloom(big, ...p(8, 14), 96 * u, { at: at + .5, spin: lean(-.2) }), bloom('melati', ...p(4, 66), 38 * u, { at: at + 1.1, depth: .34 }), bloom('kuncup', ...p(40, -20), 17 * u, { at: at + 1.2, spin: r2, depth: .2 }),
  ];
}

export const GATE_RATIO = 1.2654;
// How the painting is framed at each kind of slide: centre x, centre y and zoom.
export const VIEWS = { salam: [.5, .5, 1], ayat: [.6, .34, 1.32], 'mempelai-0': [.3, .42, 1.5], 'mempelai-1': [.74, .42, 1.5], 'acara-0': [.42, .57, 1.62], hitung: [.42, .72, 1.75], 'acara-1': [.72, .7, 1.55], cerita: [.34, .8, 1.5], 'galeri-0': [.7, .66, 1.75], 'galeri-1': [.3, .6, 1.8], 'galeri-2': [.62, .42, 1.6], hadir: [.42, .62, 2], ucapan: [.56, .3, 1.35], hadiah: [.4, .84, 1.5], penutup: [.5, .5, 1] };
export const viewOf = key => VIEWS[key] || VIEWS[key.replace(/\d+$/, n => n % (key.startsWith('acara') ? 2 : 3))] || VIEWS.salam;

// `chapters`: the gaps between story chapters. `w`,`h`: screen. `floor`: where the ground is. `paper`: the slide's panel. `photo`: its picture, if any.
export function plant(key, { w, h, floor, paper, photo, wide, chapters }) {
  const u = wide ? 1.18 : Math.min(1.12, Math.max(.8, w / 390)), mid = w / 2, L = wide ? mid - 330 * u : 0, R = wide ? mid + 330 * u : w, [name, count] = key.split('-'), n = Number(count || 0);
  const P = paper, F = photo || { ...paper, h: paper.h + 24 * u }, top = -34 * u; // without a photo the flowers sit a little lower, clear of the text
  const butterflies = (a, b) => [fly('kupu-krem', a[0], a[1], 46 * u, { at: 1.1 }), fly('kupu-merah', b[0], b[1], 40 * u, { at: 1.6, way: -1 })];
  switch (name) {
    case 'salam': return [
      stem('monstera', L + 34 * u, floor + 30, 96 * u, { turn: -.3, at: .1, depth: .1 }), stem('daun', R - 16 * u, floor + 34, 92 * u, { turn: .24, flip: -1, at: .2, depth: .1 }),
      ground('pisang', L + 26 * u, floor + 26, 214 * u, { at: 0 }), ground('pohon-kamboja', R - 58 * u, floor + 12, 168 * u, { at: .35 }), ground('semak', L + 150 * u, floor + 34, 190 * u, { at: .6, depth: .6 }), ground('semak', R + 8 * u, floor + 40, 170 * u, { at: .75, depth: .65, flip: -1 }),
      hang('ronce-panjang', P.x + 16 * u, top, 34 * u, { at: .5 }), hang('ronce', P.x + P.w - 16 * u, top, 34 * u, { at: .7 }),
      bloom('anggrek', P.x + 14 * u, P.y + P.h - 8, 74 * u, { at: 1.5, spin: -.25 }), bloom('melati', P.x + 60 * u, P.y + P.h + 6, 42 * u, { at: 1.75, spin: .3 }), bloom('cempaka', P.x + P.w - 20 * u, P.y + P.h + 24 * u, 62 * u, { at: 1.65, spin: .35 }), bloom('melati-miring', P.x + P.w - 62 * u, P.y + P.h + 6, 40 * u, { at: 1.9 }),
      ...butterflies([mid - 60 * u, P.y + P.h + 96 * u], [mid + 84 * u, P.y + P.h + 60 * u]),
    ];
    case 'ayat': return [
      ...bouquet(P.x + 2, P.y + 34 * u, u, 1, -1, ['mawar', 'melati-miring', 'melati'], .3).map(i => i.s === 'pakis' ? { ...i, turn: -.9 } : i),
      ...bouquet(P.x + P.w - 2, P.y + P.h - 18 * u, u, -1, 1, ['kamboja', 'cempaka', 'melati-samping'], .6),
      stem('sulur', P.x + P.w - 6 * u, P.y + 86 * u, 58 * u, { turn: .12, at: .8, flip: -1 }), fly('kupu-krem', P.x + P.w - 46 * u, P.y + 16 * u, 42 * u, { at: 1.4 }),
    ];
    case 'mempelai': {
      const a = n % 2 === 0, side = a ? 1 : -1, x0 = a ? F.x : F.x + F.w, x1 = a ? F.x + F.w : F.x, kinds = a ? ['anggrek', 'mawar', 'melati'] : ['mawar', 'kamboja', 'melati-miring'];
      return [
        ...(photo ? [stem('zaitun', x0 + 26 * side * u, F.y + F.h, 62 * u, { turn: 1.46 * side, flip: side, at: .5 })] : []),
        stem('ranting', x0 + 8 * side * u, F.y + F.h * .86, 74 * u, { turn: -.12 * side, at: .1, flip: side, for: 1.9 }), stem('sulur', x1 - 4 * side * u, F.y + F.h * .98, 78 * u, { turn: .1 * side, at: .35, flip: side, for: 2 }),
        hang('ronce-pendek', x1 - 22 * side * u, top, 28 * u, { at: .4 }), hang('ronce-pendek', x1 + 6 * side * u, top - 34, 28 * u, { at: .6 }),
        stem('pakis', x0 + 14 * side * u, F.y + F.h - 2, 66 * u, { turn: -1.05 * side, flip: -side, at: .4 }),
        bloom(kinds[1], x0 + 62 * side * u, F.y + F.h - 2 * u, 70 * u, { at: 1.1, spin: .3 * side, depth: .25 }), bloom(kinds[0], x0 + 14 * side * u, F.y + F.h - 26 * u, 98 * u, { at: .9, spin: -.18 * side }), bloom(kinds[2], x0 + 26 * side * u, F.y + F.h + 22 * u, 42 * u, { at: 1.35, depth: .36 }), bloom('kuncup-mekar', x0 + 98 * side * u, F.y + F.h + 10 * u, 30 * u, { at: 1.5, spin: .9 * side, depth: .2 }),
        bloom('melati', x1 - 14 * side * u, F.y + F.h * .985, 44 * u, { at: 1.4, spin: .2 }), bloom('cempaka', x1 - 2 * side * u, F.y + F.h * .9, 48 * u, { at: 1.6, spin: .4 * side }),
        fly(a ? 'kupu-merah' : 'kupu-krem', x1 - 40 * side * u, F.y + 26 * u, 42 * u, { at: 1.5, way: side }),
      ];
    }
    case 'acara': return [
      hang(n % 2 ? 'ronce' : 'ronce-panjang', P.x + 6 * u, top, 32 * u, { at: .35 }), hang('ronce-pendek', P.x + 40 * u, top - 10, 28 * u, { at: .55 }), hang(n % 2 ? 'ronce' : 'ronce-panjang', P.x + P.w - 6 * u, top, 32 * u, { at: .45 }), hang('ronce-pendek', P.x + P.w - 40 * u, top - 10, 28 * u, { at: .65 }),
      { kind: 'crown', s: 'mahkota', x: mid, y: P.y + 21 * u, w: Math.min(P.w * .78, 290 * u), at: 1, for: 1.1, depth: .1, sway: 0 },
      ...(n % 2 ? [
        ground('pohon-kamboja', R - 38 * u, floor + 14, 150 * u, { at: .3 }), ground('semak', L + 40 * u, floor + 34, 180 * u, { at: .5 }), bloom('mawar', P.x + 16 * u, P.y + P.h - 6, 78 * u, { at: 1.2, spin: -.2 }), bloom('melati', P.x + 58 * u, P.y + P.h + 4, 42 * u, { at: 1.45 }),
      ] : [
        ground('semak', L + 34 * u, floor + 36, 190 * u, { at: .3 }), ground('semak', R - 34 * u, floor + 36, 190 * u, { at: .45, flip: -1 }), bloom('kamboja', P.x + P.w - 18 * u, P.y + P.h - 8, 84 * u, { at: 1.2, spin: .3 }), bloom('kamboja', P.x + P.w - 66 * u, P.y + P.h + 6, 54 * u, { at: 1.4, spin: 1.1, depth: .24 }), bloom('cempaka', P.x + 18 * u, P.y + P.h - 2, 66 * u, { at: 1.3, spin: -.3 }), bloom('melati-miring', P.x + 60 * u, P.y + P.h + 6, 42 * u, { at: 1.5 }),
      ]),
    ];
    case 'hitung': return [
      stem('monstera', L + 62 * u, floor + 26, 112 * u, { turn: .04, at: .1 }), stem('daun', L + 20 * u, floor + 26, 96 * u, { turn: -.12, at: .2 }), stem('pakis', L + 104 * u, floor + 34, 72 * u, { turn: .34, at: .35 }), stem('monstera', R - 34 * u, floor + 30, 118 * u, { turn: .1, flip: -1, at: .15 }), stem('daun', R - 84 * u, floor + 34, 84 * u, { turn: -.1, flip: -1, at: .28 }), stem('pakis', R - 122 * u, floor + 34, 70 * u, { turn: -.36, flip: -1, at: .4 }),
      ground('semak', L + 56 * u, floor + 14, 200 * u, { at: .5, depth: .6 }), ground('semak', R - 50 * u, floor + 16, 210 * u, { at: .62, depth: .6, flip: -1 }), bloom('anggrek', P.x + P.w - 14 * u, P.y + 20 * u, 82 * u, { at: 1, spin: .3 }), bloom('melati', P.x + P.w - 56 * u, P.y + 6 * u, 42 * u, { at: 1.25 }), bloom('kuncup-miring', P.x + P.w - 6 * u, P.y + 60 * u, 30 * u, { at: 1.4, spin: 1.9, depth: .2 }),
      ...butterflies([P.x + 34 * u, P.y - 16 * u], [mid + 70 * u, P.y + P.h + 44 * u]),
    ];
    case 'cerita': return [
      ...bouquet(P.x + P.w - 4, P.y + 26 * u, u, -1, -1, ['mawar', 'melati', 'cempaka'], .2), bloom('anggrek', P.x + 12 * u, P.y + 18 * u, 62 * u, { at: .9, spin: -.3 }), bloom('melati-miring', P.x + 46 * u, P.y + 4 * u, 34 * u, { at: 1.1 }),
      // Between two chapters a sprig opens to both sides once the guest reaches it.
      ...chapters.flatMap(({ x, y }, i) => [[-1, 'zaitun'], [1, 'zaitun']].map(([d, s]) => stem(s, x + d * 5 * u, y, 25 * u, { turn: d * 1.5, flip: d, at: .1, for: 1.1, depth: 0, seen: true })).concat(bloom(['melati', 'melati-miring', 'melati'][i % 3], x, y, 34 * u, { at: .5, depth: 0, seen: true }))),
    ];
    case 'galeri': {
      const right = n % 2 === 0, side = right ? -1 : 1, x0 = right ? F.x + F.w : F.x, x1 = right ? F.x : F.x + F.w, foot = F.y + F.h, k = [['kamboja', 'cempaka', 'melati'], ['mawar', 'kamboja', 'melati-miring'], ['anggrek', 'cempaka', 'melati']][n % 3];
      return [
        stem(n % 3 === 1 ? 'sulur' : 'ranting', x0 - 2 * side * u, foot - 26 * u, 78 * u, { turn: -.1 * side, flip: side, at: .2, for: 1.9 }), stem('zaitun', x0 + 20 * side * u, foot - 12 * u, 62 * u, { turn: 1.36 * side, flip: side, at: .4 }), stem('pakis', x0 + 6 * side * u, foot - 10 * u, 54 * u, { turn: -.62 * side, flip: -side, at: .5 }),
        bloom(k[2], x0 + 104 * side * u, foot - 10 * u, 40 * u, { at: 1.25, depth: .22 }), bloom(k[1], x0 + 64 * side * u, foot - 10 * u, 68 * u, { at: 1, spin: .4 * side, depth: .25 }), bloom(k[0], x0 + 10 * side * u, foot - 24 * u, 100 * u, { at: .75, spin: -.2 * side }), bloom('kuncup', x0 - 6 * side * u, foot - 84 * u, 18 * u, { at: 1.4, spin: -.3 * side, depth: .2 }),
        hang(['ronce', 'ronce-panjang', 'ronce'][n % 3], x1 + 2 * side * u, top, 30 * u, { at: .3 }), hang('ronce-pendek', x1 - 24 * side * u, top - 20, 26 * u, { at: .5 }),
        fly(['kupu-krem', 'kupu-cokelat', 'kupu-merah'][n % 3], x1 - 34 * side * u, F.y + F.h * .12, 40 * u, { at: 1.4, way: side }),
      ];
    }
    case 'hadir': return [
      ...bouquet(P.x + 2, P.y + 30 * u, u, 1, -1, ['anggrek', 'melati', 'melati-samping'], .2).map(i => i.s === 'pakis' ? { ...i, turn: -.8 } : i), bloom('cempaka', P.x + P.w - 12 * u, P.y + 20 * u, 58 * u, { at: .9, spin: .4 }), bloom('melati', P.x + P.w - 46 * u, P.y + 6 * u, 34 * u, { at: 1.1 }),
    ];
    case 'ucapan': return [
      { kind: 'garland', x: P.x - 6, y: P.y - 36 * u, w: P.w + 12, sag: 78 * u, u, at: 1, for: 1.5 }, hang('ronce', P.x - 4, Math.min(top, P.y - 226 * u), 32 * u, { at: .1 }), hang('ronce', P.x + P.w + 4, Math.min(top, P.y - 226 * u), 32 * u, { at: .2 }),
      ground('semak', L + 10 * u, floor + 44, 170 * u, { at: .4 }), ground('semak', R - 10 * u, floor + 44, 170 * u, { at: .55, flip: -1 }), fly('kupu-krem', mid + 90 * u, P.y - 60 * u, 40 * u, { at: 1.3 }),
    ];
    case 'hadiah': return [
      ...bouquet(P.x + P.w - 2, P.y + 28 * u, u, -1, -1, ['mawar', 'cempaka', 'melati'], .2), ground('semak', L + 30 * u, floor + 46, 190 * u, { at: .4 }), stem('daun', R - 8 * u, floor + 40, 100 * u, { turn: .2, flip: -1, at: .3 }),
      bloom('kamboja', P.x + 14 * u, P.y + P.h - 6, 70 * u, { at: 1.1, spin: -.3 }), bloom('melati', P.x + 52 * u, P.y + P.h + 4, 38 * u, { at: 1.3 }),
    ];
    default: return [];
  }
}

// Plants along the path between two slides, always in groups: tall leaves behind, a shrub in front, small
// ones filling the edges. Each piece: part, how far outward, how far down, width, lean, flip.
const GROUPS = [
  [['monstera', 84, -10, 150, .2], ['daun', -30, -4, 112, -.1], ['pisang', 52, -6, 290], ['pisang', 220, -2, 330, 0, -1], ['pakis', -66, 8, 84, -.22, -1], ['semak', -4, 26, 210], ['semak', 178, 34, 290, 0, -1]],
  [['daun', 104, -14, 136, .22], ['ranting', -26, -4, 92, -.1, -1], ['pisang', 190, -8, 320, 0, -1], ['pohon-kamboja', 44, 0, 240], ['pakis', -60, 10, 84, -.24, -1], ['pakis', 128, 10, 110, .4], ['semak', 16, 32, 230], ['semak', 218, 36, 280, 0, -1]],
  [['zaitun', -34, -6, 88, -.12, -1], ['monstera', 126, -10, 170, .26], ['monstera', 6, -2, 134, -.06, -1], ['daun', 66, 0, 126, .1], ['ranting', 210, -6, 112, .3], ['pakis', -64, 10, 88, -.26, -1], ['semak', 6, 28, 220], ['semak', 184, 34, 290, 0, -1]],
  [['ranting', 70, -8, 112, .14], ['zaitun', 2, -4, 100, -.06, -1], ['sulur', 138, -6, 118, .24], ['pisang', 214, -6, 310], ['pakis', -62, 8, 86, -.2, -1], ['pakis', 96, 10, 104, .38], ['semak', 0, 28, 236, 0, -1], ['semak', 198, 36, 280]],
];
// `p` is when the guest passes a group, `side` how far beside the path. Farthest first, so nearer ones cover them.
export const passing = gap => Array.from({ length: 9 }, (_, i) => { const n = 8 - i, side = (n + gap) % 2 ? 1 : -1; return { p: .3 + n * .06, side: side * (.6 + (n * 5 + gap * 3) % 4 * .03), pieces: GROUPS[(n + gap * 3 + (n >> 1)) % GROUPS.length] }; });

// The gate of the cover and the closing: a carved wall, two doors, and the plants at its foot.
export function gatePlants({ w, gate, u, wide }) {
  const { x, y, w: gw, h: gh } = gate, base = y + gh, L = x - gw / 2, R = x + gw / 2;
  return [
    hang('ronce-panjang', L + gw * .055, y + gh * .235, gw * .075, { at: .2, depth: .1 }), hang('ronce-panjang', R - gw * .055, y + gh * .235, gw * .075, { at: .3, depth: .1 }), hang('ronce', L + gw * .265, y + gh * .4, gw * .062, { at: .4, depth: .08 }), hang('ronce', R - gw * .265, y + gh * .4, gw * .062, { at: .5, depth: .08 }),
    ground('pohon-kamboja', wide ? R + gw * .3 : Math.min(w - 40 * u, R - gw * .02), base + 26 * u, gw * .4, { at: .1, depth: .5 }), ground('semak', wide ? L - gw * .2 : Math.max(26 * u, L + gw * .05), base + 28 * u, gw * .5, { at: 0, depth: .5 }), ground('semak', wide ? R + gw * .62 : w + 6 * u, base + 46 * u, gw * .42, { at: .25, depth: .8, flip: -1 }),
    ...(wide ? [ground('pisang', L - gw * .72, base + 22 * u, gw * .62, { at: .15, depth: .6 })] : []),
  ];
}

// Sun through leaves outside the picture: soft shadows moving over the lime wall.
export const shadows = (w, u) => [stem('pakis', -30 * u, -46 * u, 150 * u, { turn: 2.25 }), stem('zaitun', w * .3, -70 * u, 130 * u, { turn: 2.9, flip: -1 }), stem('ranting', w + 46 * u, 30 * u, 150 * u, { turn: -2 }), stem('daun', w + 30 * u, 190 * u, 130 * u, { turn: -1.75, flip: -1 })];
