// What stands where in Sungai Nil. Each slide has its own small stage set, placed around its papyrus or photo.
// Sizes are CSS pixels on a 390 px phone; `u` scales them. `at` is when a piece starts, in seconds.
const stem = (s, x, y, w, o = {}) => ({ kind: 'stem', s, x, y, w, for: 1.7, sway: 1, depth: .15, ...o });
const bloom = (s, x, y, w, o = {}) => ({ kind: 'bloom', s, x, y, w, for: .95, sway: .4, depth: .3, shade: true, ...o });
const ground = (s, x, y, w, o = {}) => ({ kind: 'ground', s, x, y, w, for: 1.7, sway: .55, depth: .45, ...o });
const lantern = (s, x, y, w, o = {}) => ({ kind: 'lantern', s, x, y, w, for: 1.6, sway: 1, depth: .4, ...o });
// Lily pads on the water. `on`: what floats along with them: part, right, up, width, start, flip.
const float = (s, x, y, w, on = [], o = {}) => ({ kind: 'apung', s, x, y, w, on, for: 1.3, sway: 0, depth: .6, loose: true, ...o });
const boat = (y, w, o = {}) => ({ kind: 'layar', s: 'perahu', x: 0, y, w, for: 1.4, at: .2, every: 26, way: 1, sway: 0, depth: .2, loose: true, ...o });
const bird = (from, to, w, o = {}) => ({ kind: 'burung', s: 'kuntul', x: from[0], y: from[1], to, w, for: 6.5, every: 17, sway: 0, depth: .3, loose: true, ...o });
// A leaf that reaches in from the edge of the screen; its cut end always stays outside.
const reach = (s, edge, x, y, w, o = {}) => stem(s, x, y, w, { edge, for: 2.1, sway: .6, depth: .3, loose: true, ...o });

// A bunch of papyrus and water lilies on a corner, as painted in the hands of guests. `d`: which way it leans.
function bunch(x, y, u, d, [big, small] = ['teratai', 'teratai-mekar'], at = .7) {
  return [
    stem('papirus-miring', x - 2 * d * u, y + 14 * u, 50 * u, { turn: -.3 * d, flip: d, at, depth: .1 }), stem('papirus', x - 12 * d * u, y + 16 * u, 42 * u, { turn: -.34 * d, flip: d, at: at + .1, depth: .08 }), stem('kuncup', x + 78 * d * u, y + 14 * u, 34 * u, { turn: .62 * d, flip: -d, at: at + .3, depth: .2 }),
    bloom('daun', x + 34 * d * u, y + 16 * u, 104 * u, { at: at + .25, spin: .1 * d, flip: d, depth: .16 }), bloom(small, x + 54 * d * u, y + 4 * u, 60 * u, { at: at + .7, spin: .2 * d, depth: .26 }), bloom(big, x + 6 * d * u, y + 2 * u, 84 * u, { at: at + .5, spin: -.08 * d }),
  ];
}

// Morning among the reeds, sunset by the pyramids, night on the quay of old Cairo.
const TALL = { rumpun: 2.12, lembing: 2.81, 'kurma-muda': 1.05 }; // height for each unit of width
const PLACE = { sampul: 0, salam: 0, ayat: 0, mempelai: 0, acara: 1, hitung: 1, cerita: 1, galeri: 2, hadir: 2, ucapan: 2, hadiah: 2, penutup: 2 };
export const placeOf = key => PLACE[key.split('-')[0]] || 0;
// How the painting is framed at each kind of slide: centre x, the height that comes to rest a little above the
// middle of the screen, and zoom. On a wide screen the river has to stay in sight, so there it hardly moves.
export const VIEWS = { sampul: [.5, .5, 1], salam: [.52, .5, 1.1], ayat: [.46, .54, 1.34], 'mempelai-0': [.36, .52, 1.42], 'mempelai-1': [.68, .54, 1.42], 'acara-0': [.5, .5, 1.02], hitung: [.42, .6, 1.4], 'acara-1': [.62, .56, 1.3], cerita: [.4, .62, 1.7], 'galeri-0': [.5, .5, 1.02], 'galeri-1': [.3, .52, 1.4], 'galeri-2': [.72, .52, 1.4], hadir: [.5, .6, 1.5], ucapan: [.52, .44, 1.16], hadiah: [.4, .56, 1.34], penutup: [.5, .5, 1.02] };
export const viewOf = (key, wide) => { const [x, y, zoom] = VIEWS[key] || VIEWS[key.replace(/\d+$/, n => n % (key.startsWith('acara') ? 2 : 3))] || VIEWS.salam; return wide ? [x, .57 + (y - .52) * .2, 1 + (zoom - 1) * .3] : [x, y, zoom]; };

// `chapters`: the gaps between story chapters. `w`,`h`: screen. `floor`: where the water meets the guest. `paper`: the slide's panel. `photo`: its picture, if any.
export function plant(key, { w, h, floor: ground0, paper, photo, wide, chapters }) {
  const u = wide ? 1.18 : Math.min(1.12, Math.max(.8, w / 390)), mid = w / 2, L = wide ? mid - 430 * u : 0, R = wide ? mid + 430 * u : w, [name, count] = key.split('-'), n = Number(count || 0);
  const floor = ground0 - (wide ? 6 : 50 * u); // the menu covers the foot of a phone's screen
  const P = paper, foot = P.y + P.h, F = photo || P;
  // Both banks: a tall clump behind, a low one in front, and lilies floating between them and the boat.
  // The tall ones never stand higher than the space beside and below the paper allows.
  const room = wide ? 330 * u : Math.min(330 * u, Math.max(170 * u, floor - foot + 60 * u)), aside = wide ? 10 : room < 240 * u ? -10 : 0;
  const bank = (d, tall, low, [a, b] = [170, 150], at = .1) => { const x = d > 0 ? L : R, w = Math.min(a * u, room / (TALL[tall] || 1.2)), l = Math.min(b * u, room / 1.25); return [...(w < a * u * .8 ? [ground(tall, x + (aside + 26) * d * u, floor + 6 * u, w * .8, { at: at + .1, flip: -d, depth: .36 })] : []), ground(tall, x + aside * d * u, floor + 14 * u, w, { at, flip: d, depth: .4 }), ground(low, x + 46 * d * u, floor + 24 * u, l, { at: at + .2, flip: -d, depth: .5 })]; };
  const pads = (d, flower, at = .5, more = 0) => float('daun-tiga', (d > 0 ? L : R) + (66 + more) * d * u, floor + 16 * u, 118 * u, [[flower, -14 * d, 6, 54, .5, d], ['kuncup', 30 * d, 2, 22, .8, -d]], { at, flip: d });
  switch (name) {
    case 'salam': return [
      reach('pelepah', 'left', -16, P.y + 8 * u, 220 * u, { turn: .12, at: .1 }), reach('pelepah', 'left', -14, P.y + 2 * u, 150 * u, { turn: .62, at: .3, depth: .24 }), bird([w + 60, h * .1], [-90, h * .05], 74 * u, { at: 5 }),
      ...bank(1, 'rumpun', 'buluh'), ...bank(-1, 'lembing', 'buluh', [120, 150], .2), pads(1, 'teratai-mekar'), pads(-1, 'teratai-putih', .7),
      ...bunch(P.x + 22 * u, foot - 10 * u, u * .92, 1, undefined, 1.2), bloom('teratai-putih', P.x + P.w - 16 * u, foot - 4 * u, 66 * u, { at: 1.9, spin: .2 }), bloom('daun', P.x + P.w - 50 * u, foot + 12 * u, 72 * u, { at: 1.7, flip: -1, depth: .2 }),
      { kind: 'hudhud', s: 'hudhud', x: P.x + P.w - 58 * u, y: P.y + 9, w: 78 * u, at: 0, for: 1.1, depth: 0, sway: 0, mid, roll: [P.x, P.y, P.w] },
    ];
    case 'ayat': return [
      reach('pelepah', 'right', w + 16, P.y + 14 * u, 210 * u, { turn: -.1, at: .1, flip: -1 }), reach('pelepah', 'right', w + 14, P.y + 2 * u, 138 * u, { turn: -.6, at: .3, flip: -1, depth: .24 }),
      ...bank(1, 'lembing', 'buluh', [124, 160]), ...bank(-1, 'rumpun', 'buluh', [172, 140], .2), pads(-1, 'teratai-mekar', .6), pads(1, 'teratai', .8),
      ...bunch(P.x + P.w - 20 * u, foot - 8 * u, u * .92, -1, ['teratai-putih', 'teratai-mekar'], .9), bloom('teratai', P.x + 12 * u, foot - 6 * u, 62 * u, { at: 1.5, spin: -.2 }), bloom('daun', P.x + 44 * u, foot + 10 * u, 74 * u, { at: 1.35, depth: .2 }),
    ];
    case 'mempelai': {
      const d = n % 2 ? -1 : 1, low = F.y + F.h, x0 = d > 0 ? F.x : F.x + F.w, x1 = d > 0 ? F.x + F.w : F.x;
      return [
        ...bank(d, 'rumpun', n % 2 ? 'oleander' : 'buluh', [176, 150]), ...bank(-d, 'lembing', n % 2 ? 'buluh' : 'oleander', [120, 156], .2), pads(d, 'teratai-putih', .7, 14), bird(d > 0 ? [-60, h * .16] : [w + 60, h * .16], d > 0 ? [w + 90, h * .04] : [-90, h * .04], 66 * u, { at: 3.4 }),
        ...bunch(photo ? x0 - 2 * d * u : x0 + 16 * d * u, low - 14 * u, u, d, n % 2 ? ['teratai-putih', 'teratai'] : ['teratai', 'teratai-mekar'], .5),
        stem('kuncup', x1 + 6 * d * u, low + 10 * u, 28 * u, { turn: .7 * d, flip: -d, at: .8, depth: .1 }), bloom(n % 2 ? 'teratai-mekar' : 'teratai-putih', x1 - 8 * d * u, low - 4 * u, 58 * u, { at: 1.4, spin: .15 * d }),
      ];
    }
    case 'acara': return [
      ...(n % 2 ? [reach('akasia', 'right', w + 12, P.y + 22 * u, 220 * u, { turn: -.04, at: .1, flip: -1 }), reach('akasia', 'right', w + 12, P.y - 2 * u, 150 * u, { turn: -.44, at: .3, flip: -1, depth: .22 })] : [reach('akasia', 'left', -12, P.y + 22 * u, 220 * u, { turn: .04, at: .1 }), reach('akasia', 'left', -12, P.y - 2 * u, 150 * u, { turn: .44, at: .3, depth: .22 })]),
      ...bank(1, n % 2 ? 'lembing' : 'kurma-muda', 'buluh', n % 2 ? [120, 160] : [210, 140]), ...bank(-1, n % 2 ? 'kurma-muda' : 'rumpun', 'oleander', n % 2 ? [206, 140] : [170, 150], .2), pads(1, 'teratai', .6, 10), pads(-1, 'teratai-mekar', .8, 6),
      bloom('daun', (n % 2 ? P.x + P.w - 44 * u : P.x + 44 * u), foot + 8 * u, 78 * u, { at: 1.1, flip: n % 2 ? -1 : 1, depth: .18 }), bloom('teratai', n % 2 ? P.x + P.w - 10 * u : P.x + 10 * u, foot - 8 * u, 78 * u, { at: 1.2, spin: .1 }), bloom('teratai-mekar', n % 2 ? P.x + P.w - 62 * u : P.x + 62 * u, foot + 2 * u, 50 * u, { at: 1.4, depth: .24 }), bloom('teratai-putih', n % 2 ? P.x + 8 * u : P.x + P.w - 8 * u, foot - 4 * u, 52 * u, { at: 1.5, spin: -.2 }),
    ];
    case 'hitung': { // short paper, so the boats have the river to themselves
      const water = wide ? h * .835 : foot + (floor - foot) * .42; return [
        boat(water, 112 * u, { at: .2 }), boat(water + 30 * u, 158 * u, { s: 'perahu', at: 5, way: -1, every: 31, depth: .3 }), bird([-70, h * .1], [w + 90, h * .03], 70 * u, { at: 2.5 }),
        ...bank(1, 'kurma-muda', 'buluh', [220, 160]), ...bank(-1, 'lembing', 'oleander', [130, 170], .2), pads(1, 'teratai-putih', .5, 16), pads(-1, 'teratai', .7, 10),
        ...bunch(P.x + P.w - 16 * u, foot - 6 * u, u * .84, -1, ['teratai', 'teratai-putih'], .7), bloom('teratai-mekar', P.x + 12 * u, foot - 2 * u, 54 * u, { at: 1.4 }), bloom('daun', P.x + 44 * u, foot + 10 * u, 66 * u, { at: 1.3, depth: .2 }),
      ];
    }
    case 'cerita': return [
      reach('akasia', 'left', -12, 112 * u, 190 * u, { turn: .1, at: .1 }), reach('akasia', 'right', w + 12, 126 * u, 170 * u, { turn: -.16, at: .3, flip: -1 }), ...bank(1, 'lembing', 'buluh', [112, 130]), ...bank(-1, 'rumpun', 'buluh', [140, 130], .2),
      // Between two chapters a lily opens once the guest reaches it.
      ...chapters.flatMap(({ x, y }, i) => [-1, 1].map(d => stem('kuncup', x + d * 8 * u, y + 5 * u, 18 * u, { turn: d * 1.24, flip: -d, at: .1, for: 1, depth: 0, seen: true })).concat(bloom(['teratai', 'teratai-putih', 'teratai-mekar'][i % 3], x, y, [42, 42, 44][i % 3] * u, { at: .45, depth: 0, seen: true }))),
    ];
    case 'galeri': {
      const d = n % 2 ? 1 : -1, kinds = ['fanus-merah', 'fanus-kuning', 'fanus-hijau'], low = F.y + F.h, x0 = d < 0 ? F.x + F.w : F.x, x1 = d < 0 ? F.x : F.x + F.w;
      return [
        lantern(kinds[n % 3], x1 + 8 * d * u, Math.max(70 * u, F.y - 10 * u), 58 * u, { at: .3, lit: .7 }), lantern(kinds[(n + 1) % 3], x1 - 52 * d * u, Math.max(20 * u, F.y - 74 * u), 40 * u, { at: .5, lit: 1.1, depth: .3 }),
        ...bank(-d, 'rumpun', 'buluh', [160, 140]), ...bank(d, 'lembing', 'oleander', [116, 150], .2), float('daun-tiga', (d < 0 ? L : R) + 70 * -d * u, floor + 14 * u, 120 * u, [['pelita', -10 * d, 8, 44, .4, d], ['teratai-mekar', 34 * d, 0, 40, .7, -d]], { at: .5, flip: -d }),
        ...bunch(x0 + 4 * d * u, low - 14 * u, u * .94, d, [['teratai', 'teratai-mekar'], ['teratai-putih', 'teratai'], ['teratai', 'teratai-putih']][n % 3], .6),
      ];
    }
    case 'hadir': return [
      lantern('fanus-kuning', L + 40 * u, 96 * u, 46 * u, { at: .2, lit: .7 }), lantern('fanus-hijau', R - 44 * u, 66 * u, 40 * u, { at: .4, lit: 1 }), { kind: 'pelita', s: 'pelita', x: mid - 6 * u, y: P.y + 11, w: 92 * u, at: .3, for: .9, depth: .1, sway: 0 },
      stem('papirus-miring', mid - 58 * u, P.y + 12, 44 * u, { turn: -.42, flip: -1, at: .4 }), stem('papirus-miring', mid + 62 * u, P.y + 12, 44 * u, { turn: .42, at: .5 }), bloom('teratai-mekar', mid - 62 * u, P.y + 6 * u, 54 * u, { at: 1 }), bloom('teratai-mekar', mid + 64 * u, P.y + 6 * u, 54 * u, { at: 1.15, flip: -1 }),
    ];
    case 'ucapan': { // ropes from house to house; their ends are always outside the picture
      const top = wide ? 10 : Math.max(16 * u, P.y - 262 * u), room = P.y - top, size = Math.min(wide ? 1.05 : u, room / (wide ? 210 : 236)), x0 = wide ? mid - 420 * u : -14, x1 = wide ? mid + 420 * u : w + 14;
      return [
        { kind: 'untai', s: 'fanus-merah', x: x0, y: top, w: x1 - x0, u: size, ropes: wide ? [[0, 6, 40, 7], [70, 12, 58, 8]] : [[0, 24, 26, 5], [62, 34, 34, 6], [132, 40, 30, 5]], first: 5, at: .3, for: 1.8, depth: .1, sway: 0, loose: true },
        ...bank(1, 'rumpun', 'buluh', [150, 140]), ...bank(-1, 'lembing', 'oleander', [114, 150], .2), float('daun-tiga', L + 74 * u, floor + 14 * u, 118 * u, [['pelita', -8, 8, 42, .4, 1]], { at: .5 }), pads(-1, 'teratai-putih', .7, 6),
      ];
    }
    case 'hadiah': return [
      lantern('fanus-merah', P.x + 14 * u, Math.max(66 * u, P.y - 118 * u), 54 * u, { at: .3, lit: .6 }), lantern('fanus-kuning', P.x + P.w - 18 * u, Math.max(36 * u, P.y - 128 * u), 44 * u, { at: .5, lit: 1 }),
      ...bank(1, 'lembing', 'buluh', [120, 150]), ...bank(-1, 'rumpun', 'oleander', [160, 150], .2), float('daun-tiga', R - 72 * u, floor + 14 * u, 118 * u, [['pelita', 6, 8, 42, .4, -1]], { at: .5, flip: -1 }), pads(1, 'teratai', .7),
      ...bunch(P.x + 18 * u, foot - 8 * u, u * .84, 1, ['teratai-putih', 'teratai-mekar'], .8), bloom('teratai', P.x + P.w - 12 * u, foot - 4 * u, 58 * u, { at: 1.4, spin: .2 }),
    ];
    default: return [];
  }
}

// Along the river between two slides, always in groups: tall ones behind, low ones in front, lilies at their
// feet. Each piece: part, how far outward, how far down, width, lean, flip.
const GROUPS = [
  [ // morning
    [['kurma', 190, -26, 420], ['rumpun', 60, -4, 240], ['lembing', 170, 4, 170, 0, -1], ['buluh', -10, 14, 220], ['buluh', 214, 24, 300, 0, -1], ['daun-tiga', -70, 26, 210], ['teratai-mekar', -84, 18, 84]],
    [['papirus', 30, -8, 150], ['papirus-miring', 100, -4, 150], ['rumpun', 190, -2, 280, 0, -1], ['buluh', 110, 16, 270], ['daun-tiga', -20, 24, 220, 0, -1], ['teratai', -10, 12, 76], ['kuncup', 54, 16, 44, .2]],
    [['kurma-miring', 200, -22, 380, 0, -1], ['lembing', 26, -4, 170], ['lembing', 120, 0, 190, 0, -1], ['oleander', 200, 14, 330], ['buluh', 60, 22, 230, 0, -1], ['daun', -60, 26, 150], ['teratai-putih', -66, 18, 78]],
  ], [ // sunset
    [['kurma', 200, -26, 430, 0, -1], ['kurma-muda', 80, -8, 300], ['oleander', 210, 10, 320], ['buluh', 0, 14, 210, 0, -1], ['daun-tiga', -72, 26, 200], ['teratai-putih', -86, 16, 78]],
    [['rumpun', 180, -4, 280], ['perahu-lipat', 60, 6, 360, 0, -1], ['buluh', 190, 22, 280, 0, -1], ['lembing', -40, 14, 130], ['daun-tiga', -30, 34, 210], ['teratai-mekar', -46, 26, 84]],
    [['kurma-miring', 180, -20, 400], ['rumpun', 40, -4, 220, 0, -1], ['oleander', 150, 12, 300, 0, -1], ['buluh', 20, 24, 230], ['daun', -70, 28, 150, 0, -1], ['teratai', -78, 18, 78]],
  ], [ // night, with small oil lamps set afloat
    [['rumpun', 160, -4, 270], ['perahu-lipat', 70, 6, 340], ['buluh', 180, 20, 290], ['buluh', -30, 14, 170, 0, -1], ['daun-tiga', -76, 28, 200], ['pelita', -86, 24, 74]],
    [['kurma', 200, -24, 420], ['lembing', 40, -4, 170, 0, -1], ['oleander', 150, 10, 310], ['buluh', 40, 22, 230], ['daun-tiga', -58, 28, 210, 0, -1], ['teratai-mekar', -84, 20, 76], ['pelita', -34, 28, 70, 0, -1]],
    [['kurma-muda', 170, -10, 330, 0, -1], ['rumpun', 20, -2, 210], ['lembing', 110, 6, 180], ['buluh', 160, 24, 290, 0, -1], ['daun', -72, 28, 160], ['pelita', -76, 24, 72]],
  ],
];
// Overhead: fronds from a palm that stands outside the picture.
const BOUGHS = [[['pelepah', -20, 6, 300, 1.5, -1], ['pelepah', 20, -14, 330, 1.1, -1], ['pelepah', 10, 30, 250, 1.95, -1]], [['akasia', 10, 20, 330, 1.35, -1], ['akasia', 20, -20, 300, .9, -1], ['pelepah', 24, 34, 250, 1.9, -1]]];
// `p` is when the guest passes a group, `side` how far beside the boat. Farthest first, so nearer ones cover them.
export const passing = (gap, from = 0, to = from) => Array.from({ length: 11 }, (_, i) => {
  const n = 10 - i, roof = n % 5 === 3, k = roof ? (n - 3) / 5 : n - Math.floor((n + 1) / 5), p = roof ? .44 + k * .2 : .3 + k * .06, side = (roof ? k + gap + 1 : k + gap) % 2 ? 1 : -1, sets = GROUPS[p < .5 ? from : to];
  return { p, roof, side: side * (.64 + (k * 5 + gap * 3) % 4 * .035), pieces: roof ? BOUGHS[(k + gap) % BOUGHS.length] : sets[(k + gap * 2 + (k >> 1)) % sets.length] };
}).sort((a, b) => b.p - a.p);

// The cover and the closing: two poles in the river with a papyrus sheet between them, reeds at their feet.
export function gatePlants({ w, gate, u, wide, cover }) {
  const { x, y, w: gw, h: gh } = gate, base = y + gh, l = x - gw / 2, r = x + gw / 2, a = wide ? 1.25 : 1, aside = wide ? 30 * u : 0, reed = (s, x, y, w, part, o = {}) => ({ kind: 'sibak', s, x, y, w, part, for: 1.6, at: 0, sway: 1, depth: .5, ...o });
  return [
    ...(cover ? [] : [lantern('fanus-merah', l - (wide ? 34 : -34) * u, y + (wide ? 60 : 40) * u, 40 * u, { cord: (wide ? 52 : 32) * u, at: .2, lit: .3, depth: .1 }), lantern('fanus-kuning', r + (wide ? 34 : -34) * u, y + (wide ? 60 : 40) * u, 40 * u, { cord: (wide ? 52 : 32) * u, at: .2, lit: .6, depth: .1 })]),
    reed('rumpun', l - 14 * u - aside, base + 10 * u, 108 * u * a, -1, { depth: .2 }), reed('rumpun', r + 14 * u + aside, base + 12 * u, 102 * u * a, 1, { flip: -1, depth: .24, at: .1 }), reed('rumpun', l + 22 * u - aside, base + 16 * u, 74 * u * a, -1, { flip: -1, depth: .28 }), reed('rumpun', r - 20 * u + aside, base + 18 * u, 70 * u * a, 1, { depth: .3 }), reed('lembing', l - 20 * u - aside * 1.6, base + 20 * u, 84 * u * a, -1, { depth: .34 }), reed('lembing', r + 20 * u + aside * 1.6, base + 20 * u, 78 * u * a, 1, { flip: -1, depth: .33 }), reed('buluh', r + 4 * u + aside, base + 30 * u, 132 * u * a, 1, { depth: .42, flip: -1 }), reed('buluh', l + 4 * u - aside, base + 32 * u, 138 * u * a, -1, { depth: .45 }),
    float('daun-tiga', l + 40 * u, base + 36 * u, 112 * u * a, [['teratai', -10, 12, 56, .3, 1], cover ? ['kuncup', 34, 2, 24, .6, -1] : ['pelita', 34, 6, 40, .5, 1]], { at: .3, depth: .6 }), float('daun-tiga', r - 36 * u, base + 40 * u, 110 * u * a, [['teratai-mekar', 12, 4, 52, .4, -1], ['teratai-putih', -34, 14, 38, .7, 1]], { at: .4, depth: .66, flip: -1 }),
    ...(cover ? [[0, 88, 0], [.35, 66, 60], [.6, 74, 24]].map(([at, size, up]) => ({ kind: 'lepas', s: 'kuntul', x: l + 20 * u, y: base - (90 + up) * u, to: [w + 140, y - (90 + up * 2) * u], w: size * u, at, for: 3.4, sway: 0, depth: 0 })) : []),
  ];
}
export const shadows = () => [];
