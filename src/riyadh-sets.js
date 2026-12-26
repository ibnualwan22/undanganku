// What grows where in Taman Riyadh: Damascus roses, pomegranate blossoms, olive branches, date palms
// and hanging Arabian brass lanterns around each arched paper or photo.
const stem = (s, x, y, w, o = {}) => ({ kind: 'stem', s, x, y, w, for: 1.5, sway: 1, depth: .15, ...o });
const bloom = (s, x, y, w, o = {}) => ({ kind: 'bloom', s, x, y, w, for: .95, sway: .5, depth: .3, shade: true, ...o });
const hang = (s, x, y, w, o = {}) => ({ kind: 'hang', s, x, y, w, for: 1.5, sway: 1, depth: .35, ...o });
const ground = (s, x, y, w, o = {}) => ({ kind: 'ground', s, x, y, w, for: 1.7, sway: .5, depth: .45, ...o });
const fly = (s, x, y, w, o = {}) => ({ kind: 'fly', s, x, y, w, for: 2.4, sway: 0, depth: .5, ...o });

// A floral corner bouquet spreading from one corner (`dx`, `dy` = 1 or -1).
function bouquet(x, y, u, dx, dy, [big, second, small], at = .5) {
  const p = (a, b) => [x + a * dx * u, y + b * dy * u], lean = angle => dx * dy > 0 ? angle : -angle, f = dx, up = dy < 0;
  const [r1, r2, r3] = up ? [f * .28, f * .95, f * -.25] : [f * 2.55, f * 1.95, f * 3.3];
  return [
    stem('zaitun', ...p(6, 6), 62 * u, { turn: r1, at, flip: f, depth: .1 }),
    stem('ranting', ...p(10, 2), 58 * u, { turn: r2, at: at + .15, flip: f, depth: .12 }),
    stem('emas', ...p(-4, 10), 50 * u, { turn: r3, at: at + .25, flip: -f, depth: .08 }),
    bloom(second, ...p(46, 34), 66 * u, { at: at + .75, spin: lean(.4), depth: .24 }),
    bloom(small, ...p(70, 4), 40 * u, { at: at + .95, spin: lean(-.3), depth: .28 }),
    bloom(big, ...p(8, 14), 94 * u, { at: at + .5, spin: lean(-.2) }),
    bloom('melati', ...p(4, 66), 38 * u, { at: at + 1.1, depth: .34 }),
    bloom('kuncup-merah', ...p(40, -20), 20 * u, { at: at + 1.2, spin: r2, depth: .2 }),
  ];
}

export const GATE_RATIO = 1.3489;
// Framing of the Andalusian courtyard painting at each slide: centre x, centre y and zoom.
export const VIEWS = {
  salam: [.5, .5, 1], ayat: [.58, .36, 1.3], 'mempelai-0': [.32, .44, 1.48], 'mempelai-1': [.72, .46, 1.48],
  'acara-0': [.58, .58, 1.6], hitung: [.4, .72, 1.7], 'acara-1': [.66, .64, 1.52], cerita: [.35, .74, 1.46],
  'galeri-0': [.66, .58, 1.7], 'galeri-1': [.32, .56, 1.72], 'galeri-2': [.56, .42, 1.55],
  hadir: [.48, .62, 1.8], ucapan: [.54, .32, 1.32], hadiah: [.42, .78, 1.48], penutup: [.5, .5, 1],
};
export const viewOf = key => VIEWS[key] || VIEWS[key.replace(/\d+$/, n => n % (key.startsWith('acara') ? 2 : 3))] || VIEWS.salam;

export function plant(key, { w, h, floor, paper, photo, wide, chapters }) {
  const u = wide ? 1.18 : Math.min(1.12, Math.max(.8, w / 390)), mid = w / 2, L = wide ? mid - 330 * u : 0, R = wide ? mid + 330 * u : w, [name, count] = key.split('-'), n = Number(count || 0);
  const P = paper, F = photo || { ...paper, h: paper.h + 24 * u }, top = -28 * u;
  const butterflies = (a, b) => [fly('kupu-krem', a[0], a[1], 46 * u, { at: 1.1 }), fly('kupu-merah', b[0], b[1], 42 * u, { at: 1.6, way: -1 })];
  switch (name) {
    case 'salam': return [
      stem('kurma', L + 34 * u, floor + 30, 96 * u, { turn: -.28, at: .1, depth: .1 }),
      stem('tin', R - 18 * u, floor + 34, 96 * u, { turn: .22, flip: -1, at: .2, depth: .1 }),
      ground('palem', L + 26 * u, floor + 26, 210 * u, { at: 0 }),
      ground('pohon-jeruk', R - 52 * u, floor + 14, 162 * u, { at: .35 }),
      ground('semak', L + 144 * u, floor + 36, 186 * u, { at: .6, depth: .6 }),
      ground('semak', R + 6 * u, floor + 40, 168 * u, { at: .75, depth: .65, flip: -1 }),
      hang('lentera-panjang', P.x + 12 * u, top, 46 * u, { at: .45 }),
      hang('lentera', P.x + P.w - 44 * u, top, 52 * u, { at: .65 }),
      bloom('mawar-krem', P.x + 16 * u, P.y + P.h - 6, 76 * u, { at: 1.5, spin: -.25 }),
      bloom('melati', P.x + 62 * u, P.y + P.h + 6, 40 * u, { at: 1.75, spin: .3 }),
      bloom('delima', P.x + P.w - 20 * u, P.y + P.h + 18 * u, 64 * u, { at: 1.65, spin: .35 }),
      bloom('bunga-jeruk', P.x + P.w - 64 * u, P.y + P.h + 4, 42 * u, { at: 1.9 }),
      ...butterflies([mid - 60 * u, P.y + P.h + 92 * u], [mid + 84 * u, P.y + P.h + 56 * u]),
    ];
    case 'ayat': return [
      ...bouquet(P.x + 2, P.y + 34 * u, u, 1, -1, ['mawar-merah', 'melati-miring', 'bunga-jeruk'], .3).map(i => i.s === 'emas' ? { ...i, turn: -.85 } : i),
      ...bouquet(P.x + P.w - 2, P.y + P.h - 18 * u, u, -1, 1, ['mawar-krem', 'delima', 'melati-samping'], .6),
      stem('sulur', P.x + P.w - 6 * u, P.y + 86 * u, 50 * u, { turn: .12, at: .8, flip: -1 }),
      fly('kupu-krem', P.x + P.w - 46 * u, P.y + 16 * u, 42 * u, { at: 1.4 }),
    ];
    case 'mempelai': {
      const a = n % 2 === 0, side = a ? 1 : -1, x0 = a ? F.x : F.x + F.w, x1 = a ? F.x + F.w : F.x;
      const kinds = a ? ['mawar-krem', 'mawar-merah', 'melati'] : ['mawar-merah-b', 'delima', 'melati-miring'];
      return [
        ...(photo ? [stem('zaitun', x0 + 26 * side * u, F.y + F.h, 62 * u, { turn: 1.46 * side, flip: side, at: .5 })] : []),
        stem('ranting', x0 + 8 * side * u, F.y + F.h * .86, 72 * u, { turn: -.12 * side, at: .1, flip: side, for: 1.9 }),
        stem('sulur', x1 - 4 * side * u, F.y + F.h * .98, 60 * u, { turn: .1 * side, at: .35, flip: side, for: 2 }),
        hang('lentera-pendek', x1 - 18 * side * u, top, 44 * u, { at: .45 }),
        stem('emas', x0 + 14 * side * u, F.y + F.h - 2, 58 * u, { turn: -1.0 * side, flip: -side, at: .4 }),
        bloom(kinds[1], x0 + 62 * side * u, F.y + F.h - 2 * u, 70 * u, { at: 1.1, spin: .3 * side, depth: .25 }),
        bloom(kinds[0], x0 + 14 * side * u, F.y + F.h - 26 * u, 94 * u, { at: .9, spin: -.18 * side }),
        bloom(kinds[2], x0 + 26 * side * u, F.y + F.h + 22 * u, 42 * u, { at: 1.35, depth: .36 }),
        bloom('kuncup-krem', x0 + 96 * side * u, F.y + F.h + 10 * u, 28 * u, { at: 1.5, spin: .9 * side, depth: .2 }),
        bloom('bunga-jeruk', x1 - 14 * side * u, F.y + F.h * .985, 44 * u, { at: 1.4, spin: .2 }),
        bloom('melati', x1 - 2 * side * u, F.y + F.h * .9, 44 * u, { at: 1.6, spin: .4 * side }),
        fly(a ? 'kupu-merah' : 'kupu-krem', x1 - 40 * side * u, F.y + 26 * u, 42 * u, { at: 1.5, way: side }),
      ];
    }
    case 'acara': return [
      hang(n % 2 ? 'lentera' : 'lentera-panjang', P.x + 8 * u, top, 46 * u, { at: .35 }),
      hang('lentera-pendek', P.x + 50 * u, top - 16, 38 * u, { at: .55 }),
      hang(n % 2 ? 'lentera' : 'lentera-panjang', P.x + P.w - 42 * u, top, 46 * u, { at: .45 }),
      hang('lentera-pendek', P.x + P.w - 84 * u, top - 16, 38 * u, { at: .65 }),
      ...(n % 2 ? [
        ground('pohon-jeruk', R - 38 * u, floor + 14, 148 * u, { at: .3 }),
        ground('semak', L + 40 * u, floor + 34, 178 * u, { at: .5 }),
        bloom('mawar-merah', P.x + 16 * u, P.y + P.h - 6, 78 * u, { at: 1.2, spin: -.2 }),
        bloom('melati', P.x + 58 * u, P.y + P.h + 4, 42 * u, { at: 1.45 }),
      ] : [
        ground('semak', L + 34 * u, floor + 36, 186 * u, { at: .3 }),
        ground('semak', R - 34 * u, floor + 36, 186 * u, { at: .45, flip: -1 }),
        bloom('mawar-krem', P.x + P.w - 18 * u, P.y + P.h - 8, 82 * u, { at: 1.2, spin: .3 }),
        bloom('bunga-jeruk', P.x + P.w - 66 * u, P.y + P.h + 6, 48 * u, { at: 1.4, spin: .6, depth: .24 }),
        bloom('delima', P.x + 18 * u, P.y + P.h - 2, 66 * u, { at: 1.3, spin: -.3 }),
        bloom('melati-miring', P.x + 60 * u, P.y + P.h + 6, 42 * u, { at: 1.5 }),
      ]),
    ];
    case 'hitung': return [
      stem('kurma', L + 60 * u, floor + 26, 110 * u, { turn: .04, at: .1 }),
      stem('tin', L + 22 * u, floor + 26, 98 * u, { turn: -.12, at: .2 }),
      stem('emas', L + 104 * u, floor + 34, 68 * u, { turn: .34, at: .35 }),
      stem('kurma', R - 34 * u, floor + 30, 114 * u, { turn: .1, flip: -1, at: .15 }),
      stem('tin', R - 82 * u, floor + 34, 88 * u, { turn: -.1, flip: -1, at: .28 }),
      stem('emas', R - 122 * u, floor + 34, 66 * u, { turn: -.36, flip: -1, at: .4 }),
      ground('semak', L + 54 * u, floor + 16, 196 * u, { at: .5, depth: .6 }),
      ground('semak', R - 48 * u, floor + 18, 204 * u, { at: .62, depth: .6, flip: -1 }),
      bloom('mawar-krem', P.x + P.w - 14 * u, P.y + 20 * u, 80 * u, { at: 1, spin: .3 }),
      bloom('melati', P.x + P.w - 56 * u, P.y + 6 * u, 40 * u, { at: 1.25 }),
      bloom('kuncup-merah', P.x + P.w - 6 * u, P.y + 60 * u, 28 * u, { at: 1.4, spin: 1.9, depth: .2 }),
      ...butterflies([P.x + 34 * u, P.y - 16 * u], [mid + 70 * u, P.y + P.h + 44 * u]),
    ];
    case 'cerita': return [
      ...bouquet(P.x + P.w - 4, P.y + 26 * u, u, -1, -1, ['mawar-merah', 'melati', 'delima'], .2),
      bloom('mawar-krem', P.x + 12 * u, P.y + 18 * u, 62 * u, { at: .9, spin: -.3 }),
      bloom('melati-miring', P.x + 46 * u, P.y + 4 * u, 34 * u, { at: 1.1 }),
      // Between two chapters an olive & jasmine sprig opens to both sides once reached.
      ...chapters.flatMap(({ x, y }, i) => [[-1, 'zaitun'], [1, 'zaitun']].map(([d, s]) => stem(s, x + d * 5 * u, y, 25 * u, { turn: d * 1.5, flip: d, at: .1, for: 1.1, depth: 0, seen: true })).concat(bloom(['melati', 'melati-miring', 'bunga-jeruk'][i % 3], x, y, 32 * u, { at: .5, depth: 0, seen: true }))),
    ];
    case 'galeri': {
      const right = n % 2 === 0, side = right ? -1 : 1, x0 = right ? F.x + F.w : F.x, x1 = right ? F.x : F.x + F.w, foot = F.y + F.h;
      const k = [['mawar-krem', 'delima', 'melati'], ['mawar-merah', 'mawar-krem-b', 'melati-miring'], ['bunga-jeruk', 'mawar-merah-b', 'melati']][n % 3];
      return [
        stem(n % 3 === 1 ? 'sulur' : 'ranting', x0 - 2 * side * u, foot - 26 * u, 74 * u, { turn: -.1 * side, flip: side, at: .2, for: 1.9 }),
        stem('zaitun', x0 + 20 * side * u, foot - 12 * u, 62 * u, { turn: 1.36 * side, flip: side, at: .4 }),
        stem('emas', x0 + 6 * side * u, foot - 10 * u, 50 * u, { turn: -.62 * side, flip: -side, at: .5 }),
        bloom(k[2], x0 + 104 * side * u, foot - 10 * u, 40 * u, { at: 1.25, depth: .22 }),
        bloom(k[1], x0 + 64 * side * u, foot - 10 * u, 68 * u, { at: 1, spin: .4 * side, depth: .25 }),
        bloom(k[0], x0 + 10 * side * u, foot - 24 * u, 94 * u, { at: .75, spin: -.2 * side }),
        bloom('kuncup', x0 - 6 * side * u, foot - 84 * u, 18 * u, { at: 1.4, spin: -.3 * side, depth: .2 }),
        hang(['lentera', 'lentera-panjang', 'lentera'][n % 3], x1 + 2 * side * u, top, 44 * u, { at: .3 }),
        fly(['kupu-krem', 'kupu-cokelat', 'kupu-merah'][n % 3], x1 - 34 * side * u, F.y + F.h * .12, 40 * u, { at: 1.4, way: side }),
      ];
    }
    case 'hadir': return [
      ...bouquet(P.x + 2, P.y + 30 * u, u, 1, -1, ['mawar-krem', 'melati', 'melati-samping'], .2).map(i => i.s === 'emas' ? { ...i, turn: -.8 } : i),
      bloom('delima', P.x + P.w - 12 * u, P.y + 20 * u, 58 * u, { at: .9, spin: .4 }),
      bloom('melati', P.x + P.w - 46 * u, P.y + 6 * u, 34 * u, { at: 1.1 }),
    ];
    case 'ucapan': return [
      { kind: 'garland', x: P.x - 6, y: P.y - 36 * u, w: P.w + 12, sag: 78 * u, u, at: 1, for: 1.5 },
      hang('lentera', P.x - 4, Math.min(top, P.y - 210 * u), 48 * u, { at: .1 }),
      hang('lentera', P.x + P.w + 4, Math.min(top, P.y - 210 * u), 48 * u, { at: .2 }),
      ground('semak', L + 10 * u, floor + 44, 168 * u, { at: .4 }),
      ground('semak', R - 10 * u, floor + 44, 168 * u, { at: .55, flip: -1 }),
      fly('kupu-krem', mid + 90 * u, P.y - 60 * u, 40 * u, { at: 1.3 }),
    ];
    case 'hadiah': return [
      ...bouquet(P.x + P.w - 2, P.y + 28 * u, u, -1, -1, ['mawar-merah', 'delima', 'melati'], .2),
      ground('semak', L + 30 * u, floor + 46, 186 * u, { at: .4 }),
      ground('pohon-jeruk', R - 26 * u, floor + 22, 134 * u, { at: .3 }),
      bloom('mawar-krem-b', P.x + 14 * u, P.y + P.h - 6, 70 * u, { at: 1.1, spin: -.3 }),
      bloom('melati', P.x + 52 * u, P.y + P.h + 4, 38 * u, { at: 1.3 }),
    ];
    default: return [];
  }
}

// Plants along the stone walkway between two slides, in overlapping groups on both sides.
const GROUPS = [
  [['kurma', 84, -10, 148, .2], ['tin', -30, -4, 120, -.1], ['palem', 52, -6, 286], ['palem', 216, -2, 320, 0, -1], ['emas', -66, 8, 78, -.22, -1], ['semak', -4, 26, 206], ['semak', 176, 34, 284, 0, -1]],
  [['tin', 102, -14, 138, .22], ['ranting', -26, -4, 92, -.1, -1], ['palem', 188, -8, 310, 0, -1], ['pohon-jeruk', 44, 0, 224], ['emas', -60, 10, 78, -.24, -1], ['zaitun', 124, 10, 104, .38], ['semak', 16, 32, 224], ['semak', 214, 36, 276, 0, -1]],
  [['zaitun', -34, -6, 88, -.12, -1], ['kurma', 124, -10, 164, .26], ['kurma', 6, -2, 130, -.06, -1], ['tin', 66, 0, 130, .1], ['ranting', 208, -6, 110, .3], ['emas', -64, 10, 80, -.26, -1], ['semak', 6, 28, 218], ['semak', 180, 34, 284, 0, -1]],
  [['ranting', 70, -8, 110, .14], ['zaitun', 2, -4, 98, -.06, -1], ['sulur', 134, -6, 98, .24], ['palem', 210, -6, 304], ['emas', -62, 8, 80, -.2, -1], ['zaitun', 96, 10, 100, .38], ['semak', 0, 28, 230, 0, -1], ['semak', 194, 36, 276]],
];
export const passing = gap => Array.from({ length: 9 }, (_, i) => { const n = 8 - i, side = (n + gap) % 2 ? 1 : -1; return { p: .3 + n * .06, side: side * (.6 + (n * 5 + gap * 3) % 4 * .03), pieces: GROUPS[(n + gap * 3 + (n >> 1)) % GROUPS.length] }; });

// The gate of the cover and the closing: carved Moorish archway, brass lanterns, and potted orange tree + rose bushes.
export function gatePlants({ w, gate, u, wide }) {
  const { x, y, w: gw, h: gh } = gate, base = y + gh, L = x - gw / 2, R = x + gw / 2;
  return [
    hang('lentera-pendek', L + gw * .11, y + gh * .14, gw * .13, { at: .2, depth: .1 }),
    hang('lentera-pendek', R - gw * .11, y + gh * .14, gw * .13, { at: .3, depth: .1 }),
    ground('pohon-jeruk', wide ? R + gw * .26 : Math.min(w - 38 * u, R - gw * .01), base + 22 * u, gw * .42, { at: .1, depth: .5 }),
    ground('semak', wide ? L - gw * .22 : Math.max(26 * u, L + gw * .05), base + 26 * u, gw * .5, { at: 0, depth: .5 }),
    ground('semak', wide ? R + gw * .6 : w + 6 * u, base + 42 * u, gw * .42, { at: .25, depth: .8, flip: -1 }),
    ...(wide ? [ground('palem', L - gw * .7, base + 22 * u, gw * .64, { at: .15, depth: .6 })] : []),
  ];
}

// Morning sun through palm and olive leaves outside the frame: soft shadows drifting over the sandstone wall.
export const shadows = (w, u) => [
  stem('kurma', -26 * u, -44 * u, 148 * u, { turn: 2.25 }),
  stem('zaitun', w * .3, -68 * u, 128 * u, { turn: 2.9, flip: -1 }),
  stem('ranting', w + 44 * u, 30 * u, 146 * u, { turn: -2 }),
  stem('tin', w + 28 * u, 188 * u, 134 * u, { turn: -1.75, flip: -1 }),
];
