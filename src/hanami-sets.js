// What stands where in Hanami. Each slide has its own small stage set, placed around its paper or photo.
// Sizes are CSS pixels on a 390 px phone; `u` scales them. `at` is when a piece starts, in seconds.
const stem = (s, x, y, w, o = {}) => ({ kind: 'stem', s, x, y, w, for: 1.7, sway: 1, depth: .15, ...o });
const bloom = (s, x, y, w, o = {}) => ({ kind: 'bloom', s, x, y, w, for: .95, sway: .5, depth: .3, shade: true, ...o });
const ground = (s, x, y, w, o = {}) => ({ kind: 'ground', s, x, y, w, for: 1.7, sway: .5, depth: .45, ...o });
const lantern = (s, x, y, w, o = {}) => ({ kind: 'lantern', s, x, y, w, for: 1.6, sway: 1, depth: .4, ...o });
const koi = (s, x, y, w, rx, ry, o = {}) => ({ kind: 'koi', s, x, y, w, rx, ry, for: 1.6, sway: 0, depth: .2, speed: .3, phase: 0, ...o });
// A branch that reaches in from the edge of the screen; its cut end always stays outside.
const reach = (s, edge, x, y, w, o = {}) => stem(s, x, y, w, { edge, for: 2.1, sway: .6, depth: .3, loose: true, ...o });
// A stone lantern sways for nobody; `lamp` is when it is lit.
const stone = (x, y, w, o = {}) => ground('lentera-batu', x, y, w, { sway: 0, lamp: .7, ...o });

// Blossom on a corner. `dx`,`dy` point to where the twigs reach (1 or -1).
function spray(x, y, u, dx, dy, [big, second, small], at = .5) {
  const p = (a, b) => [x + a * dx * u, y + b * dy * u], up = dy < 0, r = up ? [-.1, .75, -.95] : [2.2, 1.5, 3];
  return [
    stem('ranting', ...p(14, 6), 84 * u, { turn: r[0] * dx, at, flip: dx, depth: .1 }), stem('ranting', ...p(4, 2), 78 * u, { turn: r[1] * dx, at: at + .15, flip: dx, depth: .12 }), stem('ranting', ...p(2, 12), 64 * u, { turn: r[2] * dx, at: at + .25, flip: dx, depth: .08 }),
    bloom(second, ...p(50, 22), 62 * u, { at: at + .75, spin: .4 * dx, depth: .24 }), bloom(small, ...p(84, 12), 34 * u, { at: at + .95, spin: -.3 * dx, depth: .28 }),
    bloom(big, ...p(10, 14), 88 * u, { at: at + .5, spin: -.2 * dx }), bloom('kecil-a', ...p(6, 66), 36 * u, { at: at + 1.1, depth: .34 }), bloom('kecil-b', ...p(-26, 34), 32 * u, { at: at + 1.2, spin: .7 * dx, depth: .2 }),
  ];
}

// Morning on the path, afternoon at the bridge, night at the tea house.
const PLACE = { sampul: 0, salam: 0, ayat: 0, mempelai: 0, acara: 1, hitung: 1, cerita: 1, galeri: 2, hadir: 2, ucapan: 2, hadiah: 2, penutup: 2 };
export const placeOf = key => PLACE[key.split('-')[0]] || 0;
// How the painting is framed at each kind of slide: centre x, centre y and zoom.
export const VIEWS = { salam: [.5, .56, 1], ayat: [.5, .4, 1.22], 'mempelai-0': [.28, .46, 1.5], 'mempelai-1': [.74, .46, 1.5], 'acara-0': [.5, .56, 1.02], hitung: [.5, .76, 1.5], 'acara-1': [.66, .6, 1.35], cerita: [.46, .82, 1.5], 'galeri-0': [.5, .56, 1.02], 'galeri-1': [.66, .6, 1.5], 'galeri-2': [.27, .66, 1.5], hadir: [.62, .6, 1.8], ucapan: [.6, .24, 1.3], hadiah: [.34, .74, 1.5], penutup: [.5, .5, 1] };
// A wide screen already cuts the tall painting close, so there it comes hardly any nearer.
export const viewOf = (key, wide) => { const [x, y, zoom] = VIEWS[key] || VIEWS[key.replace(/\d+$/, n => n % (key.startsWith('acara') ? 2 : 3))] || VIEWS.salam; return [x, y, wide ? 1 + (zoom - 1) * .3 : zoom]; };

// `chapters`: the gaps between story chapters. `w`,`h`: screen. `floor`: where the ground is. `paper`: the slide's panel. `photo`: its picture, if any.
export function plant(key, { w, h, floor: ground0, paper, photo, wide, chapters }) {
  const u = wide ? 1.18 : Math.min(1.12, Math.max(.8, w / 390)), mid = w / 2, L = wide ? mid - 340 * u : 0, R = wide ? mid + 340 * u : w, b = wide ? 1.5 : 1, [name, count] = key.split('-'), n = Number(count || 0);
  const floor = ground0 - (wide ? 0 : 40 * u); // the menu covers the foot of a phone's screen
  const P = paper, foot = P.y + P.h, F = photo || { ...paper, y: foot + 34 * u, h: 10 * u }; // without a photo the blossom hugs the foot of the paper, clear of the text
  // A weeping branch from above: it may touch the top of the paper, never the words.
  const weep = (x, width, { over = 64 * u, to = P, ...o } = {}) => reach('juntai', 'top', x, Math.min(-18, to.y + over - width * 2.34), width, o), high = y => Math.min(y * u, Math.max(6, P.y - 44 * u));
  // Water below the paper: koi, with irises and stones on the banks.
  const pond = (deep, at = .6) => [koi('koi-a', mid - 40 * u, floor - deep * u, 44 * u, (wide ? 260 : 96) * u, 26 * u, { at, speed: .34 }), koi('koi-b', mid + 50 * u, floor - (deep + 14) * u, 38 * u, (wide ? 210 : 84) * u, 22 * u, { at: at + .3, speed: -.28, phase: 2.2 }), koi('koi-c', mid + 10 * u, floor - (deep - 12) * u, 34 * u, (wide ? 300 : 116) * u, 18 * u, { at: at + .6, speed: .24, phase: 4 })];
  switch (name) {
    case 'salam': return [
      reach('dahan', 'left', -16, high(66), 330 * u * b, { turn: .1, at: .1 }), weep(R - (wide ? -60 : 44) * u, 128 * u, { at: .5, flip: -1 }), bloom('gugus-b', wide ? 40 : 6 * u, high(66) + 8 * u, 92 * u, { at: 1.3, loose: true, depth: .4 }),
      ground('bambu', R - 26 * u, floor + 20, 190 * u, { at: .1 }), ground('batu', R - 52 * u, floor + 26, 200 * u, { at: .35, sway: 0 }), ground('pakis', R - 128 * u, floor + 22, 120 * u, { at: .5, depth: .55 }), ground('iris', L + 104 * u, floor + 20, 108 * u, { at: .4 }), ground('azalea', L + 28 * u, floor + 30, 190 * u, { at: .2, depth: .55 }),
      bloom('gugus-a', P.x + 10 * u, foot - 10 * u, 84 * u, { at: 1.4, spin: -.2 }), bloom('sakura', P.x + 60 * u, foot + 6 * u, 50 * u, { at: 1.6, spin: .5, depth: .25 }), bloom('kecil-a', P.x + 94 * u, foot, 30 * u, { at: 1.8, depth: .36 }), bloom('sakura', P.x + P.w - 12 * u, foot - 6 * u, 62 * u, { at: 1.55, spin: -.4 }), bloom('kecil-b', P.x + P.w - 50 * u, foot + 6 * u, 36 * u, { at: 1.75 }),
    ];
    case 'ayat': return [
      reach('dahan', 'right', w + 14, high(74), 300 * u * b, { turn: -.12, at: .1, flip: -1 }), ground('pinus', L + 22 * u, floor + 22, 210 * u, { at: .15 }), ground('batu', L + 84 * u, floor + 28, 170 * u, { at: .4, sway: 0, depth: .55 }), ground('pakis', R - 16 * u, floor + 22, 170 * u, { at: .3 }), ground('azalea', R - 84 * u, floor + 34, 150 * u, { at: .5, depth: .55 }),
      ...spray(P.x - 6, foot + 6 * u, u * .94, 1, -1, ['gugus-b', 'sakura', 'kecil-a'], .9), bloom('sakura', P.x + P.w - 6 * u, P.y + 16 * u, 58 * u, { at: 1.5, spin: .4 }), bloom('kecil-c', P.x + P.w - 44 * u, P.y + 2 * u, 34 * u, { at: 1.7 }),
    ];
    case 'mempelai': {
      const side = n % 2 ? -1 : 1, x0 = side > 0 ? F.x : F.x + F.w, x1 = side > 0 ? F.x + F.w : F.x, low = F.y + F.h, kinds = n % 2 ? ['gugus-b', 'sakura', 'kecil-b'] : ['gugus-a', 'sakura', 'kecil-a'];
      return [
        weep(x1 + 22 * side * u, 150 * u, { to: photo ? F : P, over: F.h * .55, at: .2, flip: side }), weep(x1 - 34 * side * u, 124 * u, { to: photo ? F : P, over: F.h * .12, at: .4, flip: -side, depth: .22 }),
        ground(n % 2 ? 'azalea' : 'bambu', side > 0 ? L + 14 * u : R - 14 * u, floor + 26, 190 * u, { at: .2 }), ground(n % 2 ? 'iris' : 'azalea', side > 0 ? L + 92 * u : R - 92 * u, floor + 32, 140 * u, { at: .4, depth: .55 }), ground('batu', side > 0 ? R - 30 * u : L + 30 * u, floor + 28, 180 * u, { at: .3, sway: 0 }), ground('pakis', side > 0 ? R - 96 * u : L + 96 * u, floor + 24, 120 * u, { at: .5, depth: .5 }),
        stem('dahan', x0 - 14 * side * u, low - F.h * .05, F.w * 1.02, { turn: .1 * side, at: .25, flip: side, for: 2.1 }), stem('ranting', x0 - 2 * side * u, low - F.h * .16, 92 * u, { turn: -.42 * side, at: .5, flip: side }),
        bloom(kinds[0], x0 + 14 * side * u, low - F.h * .1, 96 * u, { at: 1.1, spin: -.2 * side }), bloom(kinds[1], x0 + 66 * side * u, low - F.h * .02, 60 * u, { at: 1.3, spin: .3 * side, depth: .25 }), bloom(kinds[2], x0 + 104 * side * u, low + 2 * u, 34 * u, { at: 1.5, depth: .36 }), bloom('kecil-d', x0 - 12 * side * u, low - F.h * .28, 34 * u, { at: 1.6, spin: -.5 * side, depth: .2 }),
        bloom('sakura', x1 - 26 * side * u, low - F.h * .1, 46 * u, { at: 1.6, spin: .5 }),
      ];
    }
    case 'acara': return [
      ...pond(64), ground('iris', L + 18 * u, floor + 22, 168 * u, { at: .2, flip: n % 2 ? -1 : 1 }), ground('batu', n % 2 ? L + 70 * u : R - 34 * u, floor + 30, 190 * u, { at: .3, sway: 0 }), ground('azalea', n % 2 ? R - 20 * u : L + 96 * u, floor + 40, 150 * u, { at: .45, depth: .55 }), ground('iris', R - 74 * u, floor + 24, 116 * u, { at: .5, flip: -1 }),
      ...(n % 2 ? [reach('dahan', 'right', w + 14, high(60), 300 * u * b, { turn: -.1, at: .1, flip: -1 }), lantern('lentera-krem', P.x + 10 * u, Math.max(60 * u, P.y - 64 * u), 50 * u, { at: .5, lit: .6 })]
        : [reach('dahan', 'left', -14, high(60), 300 * u * b, { turn: .1, at: .1 }), lantern('lentera-merah', P.x + P.w - 14 * u, Math.max(56 * u, P.y - 70 * u), 60 * u, { at: .5, lit: .6 })]),
      bloom('gugus-a', n % 2 ? P.x + P.w - 8 * u : P.x + 8 * u, foot - 12 * u, 84 * u, { at: 1.2, spin: .3 }), bloom('sakura', n % 2 ? P.x + P.w - 54 * u : P.x + 54 * u, foot + 4 * u, 52 * u, { at: 1.4, spin: 1.1, depth: .24 }), bloom('kecil-a', n % 2 ? P.x + 10 * u : P.x + P.w - 10 * u, foot - 4 * u, 38 * u, { at: 1.5 }), bloom('kecil-b', n % 2 ? P.x + 40 * u : P.x + P.w - 40 * u, foot + 6 * u, 28 * u, { at: 1.65 }),
    ];
    case 'hitung': return [
      ...pond(112, .3), ground('iris', L + 30 * u, floor + 22, 180 * u, { at: .15 }), ground('iris', R - 26 * u, floor + 26, 160 * u, { at: .3, flip: -1 }), ground('batu', L + 6 * u, floor + 36, 190 * u, { at: .4, sway: 0, depth: .55 }), ground('pakis', R - 92 * u, floor + 26, 120 * u, { at: .5, depth: .55 }),
      { kind: 'umbrella', s: 'payung', x: P.x + P.w - 34 * u, y: P.y - 26 * u, w: 196 * u, at: .5, for: 1.5, depth: .22, sway: 0 }, stem('ranting', P.x + P.w - 96 * u, P.y + 22 * u, 84 * u, { turn: -1.15, at: 1, flip: -1 }), bloom('gugus-b', P.x + P.w - 92 * u, P.y + 12 * u, 72 * u, { at: 1.4, spin: .3 }), bloom('sakura', P.x + P.w - 46 * u, P.y + 30 * u, 48 * u, { at: 1.6, depth: .34 }), bloom('kecil-a', P.x + P.w - 134 * u, P.y + 2 * u, 30 * u, { at: 1.75 }),
      weep(L + (wide ? -40 : 30) * u, 128 * u, { at: .2, over: wide ? 200 : 60 * u }), bloom('sakura', P.x + 8 * u, foot - 4 * u, 54 * u, { at: 1.5, spin: -.3 }), bloom('kecil-b', P.x + 44 * u, foot + 6 * u, 32 * u, { at: 1.7 }),
    ];
    case 'cerita': return [
      reach('dahan', 'left', -14, 44 * u, 300 * u * b, { turn: .06, at: .1 }), ...spray(P.x + P.w - 2, P.y + 20 * u, u, -1, -1, ['gugus-a', 'sakura', 'kecil-a'], .4),
      // Between two chapters a twig opens to both sides once the guest reaches it.
      ...chapters.flatMap(({ x, y }, i) => [-1, 1].map(d => stem('ranting', x + d * 4 * u, y + 2 * u, 34 * u, { turn: d * 1.24, flip: d, at: .1, for: 1.1, depth: 0, seen: true })).concat(bloom(['sakura', 'kecil-a', 'gugus-b'][i % 3], x, y, [36, 32, 38][i % 3] * u, { at: .5, depth: 0, seen: true }))),
    ];
    case 'galeri': {
      const side = n % 2 ? 1 : -1, x0 = side < 0 ? F.x + F.w : F.x, x1 = side < 0 ? F.x : F.x + F.w, low = F.y + F.h, k = [['gugus-a', 'sakura', 'kecil-a'], ['gugus-b', 'sakura', 'kecil-b'], ['sakura', 'gugus-b', 'kecil-a']][n % 3];
      return [
        lantern('lentera-merah', x1 + 6 * side * u, Math.max(64 * u, F.y + 16 * u), 62 * u, { at: .3, lit: .7 }), lantern('lentera-krem', x1 - 42 * side * u, Math.max(18 * u, F.y - 52 * u), 38 * u, { at: .5, lit: 1.1, depth: .3 }), ...(n % 3 === 1 ? [] : [weep(x0 - 4 * side * u, 124 * u, { to: F, over: F.h * .5, at: .2, flip: -side })]),
        stone(side < 0 ? L + 34 * u : R - 34 * u, floor - 4 * u, 78 * u, { at: .2 }), ground('azalea', side < 0 ? L + 6 * u : R - 6 * u, floor + 28, 170 * u, { at: .3 }), ground('batu', side < 0 ? R - 18 * u : L + 18 * u, floor + 30, 190 * u, { at: .35, sway: 0 }), ground('pakis', side < 0 ? L + 108 * u : R - 108 * u, floor + 26, 116 * u, { at: .5, depth: .55 }), ground('iris', side < 0 ? R - 84 * u : L + 84 * u, floor + 26, 112 * u, { at: .45 }),
        stem('ranting', x0 - 4 * side * u, low - 22 * u, 104 * u, { turn: -.34 * side, flip: side, at: .3, for: 1.9 }), stem('ranting', x0 + 10 * side * u, low - 8 * u, 92 * u, { turn: 1 * side, flip: side, at: .45 }),
        bloom(k[2], x0 + 104 * side * u, low - 10 * u, 34 * u, { at: 1.3, depth: .22 }), bloom(k[1], x0 + 64 * side * u, low - 8 * u, 58 * u, { at: 1.1, spin: .4 * side, depth: .25 }), bloom(k[0], x0 + 12 * side * u, low - 22 * u, 92 * u, { at: .85, spin: -.2 * side }), bloom('kecil-d', x0 - 8 * side * u, low - 86 * u, 32 * u, { at: 1.5, spin: -.3 * side, depth: .2 }),
      ];
    }
    case 'hadir': return [
      weep(L + (wide ? -50 : 22) * u, 130 * u, { at: .1, over: wide ? 200 : 56 * u }), lantern('lentera-krem', P.x + P.w - 6 * u, Math.max(18 * u, P.y - 74 * u), 44 * u, { at: .3, lit: .8 }), stem('ranting', mid - 74 * u, P.y + 18 * u, 84 * u, { turn: -1.1, flip: -1, at: .6 }), stem('ranting', mid + 74 * u, P.y + 18 * u, 84 * u, { turn: 1.1, at: .7 }),
      { kind: 'fan', s: 'kipas', x: mid, y: P.y + 48 * u, w: 196 * u, at: .3, for: 1.5, depth: .2, sway: 0 }, bloom('gugus-a', mid - 92 * u, P.y + 16 * u, 66 * u, { at: 1.3, spin: -.2 }), bloom('sakura', mid + 92 * u, P.y + 14 * u, 56 * u, { at: 1.45, spin: .3 }), bloom('kecil-a', mid - 58 * u, P.y + 34 * u, 32 * u, { at: 1.6 }), bloom('kecil-b', mid + 58 * u, P.y + 34 * u, 30 * u, { at: 1.7 }),
    ];
    case 'ucapan': { // on a phone the branch carries the strings; on a wide screen they come from above the picture
      const y = wide ? -14 : Math.max(26 * u, P.y - 240 * u), rise = wide ? 0 : u, size = Math.min(wide ? 1.1 : u, (P.y - y - 6) / 204);
      return [
        { kind: 'cranes', s: 'bangau-a', x: wide ? mid - 230 * u : 24 * u, y, w: wide ? 460 * u : w - 48 * u, u: size, first: 7, drop: P.y - y + 60 * u, strings: [[.02, 5, -8 * rise], [.18, 6, -14 * rise], [.34, 5, -20 * rise], [.5, 6, -22 * rise], [.66, 5, -26 * rise], [.82, 6, -34 * rise], [.98, 5, -44 * rise]], at: .7, for: 2.4, depth: .1, sway: 0, loose: true },
        reach('dahan', 'left', -16, y + (wide ? 90 : 6) * u, wide ? 440 * u : w + 40 * u, { turn: .04, at: 0, depth: .1 }), bloom('gugus-b', 10 * u, y + (wide ? 90 : 4) * u, 70 * u, { at: 1.2, loose: true, depth: .12 }),
        stone(L + 30 * u, floor - 2 * u, 76 * u, { at: .2 }), ground('azalea', L + 2 * u, floor + 34, 160 * u, { at: .3 }), ground('azalea', R - 4 * u, floor + 34, 170 * u, { at: .4, flip: -1 }), ground('iris', R - 80 * u, floor + 26, 104 * u, { at: .5 }),
      ];
    }
    case 'hadiah': return [
      lantern('lentera-merah', P.x + 8 * u, Math.max(50 * u, P.y - 104 * u), 62 * u, { at: .3, lit: .6 }), lantern('lentera-krem', P.x + P.w - 12 * u, Math.max(34 * u, P.y - 122 * u), 46 * u, { at: .5, lit: 1 }), stone(R - 34 * u, floor - 4 * u, 80 * u, { at: .2 }), ground('azalea', L + 24 * u, floor + 40, 190 * u, { at: .3 }), ground('pinus', L - 6 * u, floor + 10, 170 * u, { at: .2 }), ground('batu', R - 4 * u, floor + 34, 190 * u, { at: .4, sway: 0 }),
      bloom('gugus-b', P.x + 10 * u, foot - 10 * u, 78 * u, { at: 1.1, spin: -.3 }), bloom('sakura', P.x + 54 * u, foot + 4 * u, 48 * u, { at: 1.3 }), bloom('kecil-a', P.x + P.w - 12 * u, foot - 4 * u, 38 * u, { at: 1.4 }),
    ];
    default: return [];
  }
}

// Along the path between two slides, always in groups: tall ones behind, stones and shrubs in front, small
// ones filling the edges. Each piece: part, how far outward, how far down, width, lean, flip.
const GROUPS = [
  [ // morning
    [['bambu', 70, -10, 300], ['bambu', 236, -4, 340, 0, -1], ['pakis', -58, 12, 170], ['azalea', 40, 26, 250], ['batu', 214, 36, 330], ['pakis', 128, 44, 210, 0, -1]],
    [['pinus', 96, -10, 330], ['azalea', 250, 4, 330, 0, -1], ['iris', -56, 8, 140], ['batu', 24, 26, 240], ['pakis', 158, 38, 260]],
    [['bambu', 170, -8, 330], ['azalea', 12, 12, 230, 0, -1], ['iris', 108, 22, 170], ['pakis', -70, 18, 150], ['azalea', 236, 36, 340]],
  ], [ // the banks of the pond
    [['iris', 10, -6, 200], ['azalea', 150, 0, 310], ['iris', 116, 18, 190, 0, -1], ['batu', 30, 30, 260], ['pakis', 214, 40, 270], ['iris', -62, 14, 130, 0, -1]],
    [['pinus', 128, -10, 330, 0, -1], ['iris', -30, 2, 180], ['azalea', 60, 22, 250], ['batu', 214, 32, 340], ['iris', 124, 40, 190]],
    [['bambu', 176, -8, 320], ['iris', 44, 0, 210, 0, -1], ['pakis', -58, 12, 160], ['batu', 60, 30, 270, 0, -1], ['azalea', 232, 38, 330]],
  ], [ // night, lit by stone lanterns
    [['bambu', 170, -10, 330], ['azalea', 90, 0, 280], ['lentera-batu', 4, 6, 128], ['pakis', -58, 16, 150], ['batu', 70, 30, 250], ['azalea', 238, 38, 330, 0, -1]],
    [['pinus', 130, -10, 340], ['azalea', 10, 6, 220, 0, -1], ['iris', -56, 14, 140], ['batu', 60, 30, 270], ['pakis', 206, 40, 280]],
    [['azalea', 180, -4, 330], ['lentera-batu', 52, 4, 140], ['iris', -22, 14, 170], ['batu', 128, 34, 280, 0, -1], ['pakis', 20, 38, 190], ['azalea', 262, 44, 330]],
  ],
];
// Overhead: a bough from outside the picture, with a weeping branch growing from it.
const BOUGHS = [
  [['juntai', -34, -10, 128, .1, -1], ['dahan', 26, 0, 400, -.08, -1], ['gugus-a', -14, 0, 104]],
  [['dahan', 20, 44, 360, .14, -1], ['dahan', 34, -14, 390, -.1, -1], ['gugus-b', -22, 26, 96], ['sakura', -84, 30, 66]],
];
// `p` is when the guest passes a group, `side` how far beside the path. Farthest first, so nearer ones cover them.
export const passing = (gap, from = 0, to = from) => Array.from({ length: 12 }, (_, i) => {
  const n = 11 - i, roof = n % 4 === 3, k = roof ? n >> 2 : n - (n >> 2), p = roof ? .4 + k * .17 : .3 + k * .06, side = (roof ? k + gap + 1 : k + gap) % 2 ? 1 : -1, sets = GROUPS[p < .5 ? from : to];
  return { p, roof, side: side * (.6 + (k * 5 + gap * 3) % 4 * .03), pieces: roof ? BOUGHS[(k + gap) % BOUGHS.length] : sets[(k + gap * 2 + (k >> 1)) % sets.length] };
}).sort((a, b) => b.p - a.p);

// The tea house of the cover and the closing: lanterns under the eaves, a garden at its foot, a bough above the names.
export function gatePlants({ w, gate, u, wide, cover }) {
  const { x, y, w: gw, h: gh } = gate, base = y + gh, L = x - gw / 2, R = x + gw / 2, l = wide ? L - gw * .1 : 0, r = wide ? R + gw * .1 : w;
  return [
    lantern('lentera-merah', L + gw * .222, y + gh * .4, gw * .1, { cord: gh * .07, at: .3, lit: .3, depth: .12 }), lantern('lentera-merah', R - gw * .222, y + gh * .4, gw * .1, { cord: gh * .07, at: .4, lit: .7, depth: .12 }),
    ...(wide ? [ground('bambu', l - gw * .1, base + 10 * u, gw * .42, { at: .1, depth: .3 }), ground('pinus', r + gw * .12, base + 14 * u, gw * .44, { at: .15, depth: .3 })] : []),
    stone(wide ? r - gw * .02 : w - 34 * u, base + 2 * u, gw * .15, { at: .2, depth: .4 }), ground('iris', wide ? l + gw * .1 : 74 * u, base + 16 * u, gw * .2, { at: .3, depth: .45 }), ground('azalea', wide ? l : 14 * u, base + 26 * u, gw * .36, { at: 0, depth: .5 }), ground('batu', wide ? r + gw * .08 : w + 4 * u, base + 26 * u, gw * .34, { at: .1, depth: .5, sway: 0 }), ground('pakis', wide ? r - gw * .12 : w - 82 * u, base + 20 * u, gw * .22, { at: .35, depth: .55 }),
    ...(cover || wide ? [reach('dahan', 'left', -14, (wide ? 84 : 40) * u, (wide ? cover ? 460 : 330 : 250) * u, { turn: .13, at: .1, depth: .5 }), reach('juntai', 'top', w - (wide ? 150 : 18) * u, -30, (wide ? 150 : 96) * u, { at: .4, flip: -1, depth: .5 })] : []),
  ];
}

// A branch outside, seen as a shadow on the paper doors.
export const shadows = (w, u, { door: [x, y, dw, dh] } = { door: [0, 0, 160, 170] }) => [stem('cabang', x - dw * .1, y + dh * .72, dw * 1.15, { turn: .1 }), stem('juntai', x + dw * .92, y - dh * .3, dw * .42, { flip: -1 })];
