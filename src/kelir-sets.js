// What stands where in Kelir. Every slide is a small stage above its text: figures behind a bank of clouds.
// Sizes are CSS pixels on a 390 px phone; `u` scales them. `at` is when a piece starts, in seconds.
const puppet = (s, x, y, h, o = {}) => ({ kind: 'wayang', s, x, y, w: h * WIDE[s], from: s === 'rama' ? -1 : 1, for: 2, at: .15, sway: 0, depth: .06, ...o });
const curl = (s, x, y, w, o = {}) => ({ kind: 'ikal', s, x, y, w, for: 1.8, at: 0, sway: 1, depth: .3, tone: .5, loose: true, ...o });
const ground = (x, y, w, o = {}) => ({ kind: 'tumpu', s: 'awan-lebar', x, y, w, for: 1.5, at: 0, sway: 1, depth: .1, ...o });
const rise = (s, x, y, w, o = {}) => ({ kind: 'naik', s, x, y, w, for: 1.3, at: .5, sway: 0, depth: .08, ...o });
const kayon = (x, y, w, o = {}) => ({ kind: 'kayon', s: 'kayon', x, y, w, for: 1.9, at: .1, sway: 0, depth: .02, ...o });
const moon = (x, y, w, o = {}) => ({ kind: 'bulan', s: 'bulan', x, y, w, for: 2.4, at: 0, sway: 0, depth: .08, loose: true, ...o });
const lamp = (x, y, w, o = {}) => ({ kind: 'lampu', s: 'lampu', x, y, w, for: 1.5, at: .2, sway: 1, depth: .35, loose: true, ...o });
const beast = (s, x, y, w, o = {}) => ({ kind: 'satwa', s, x, y, w, for: 1.4, at: .3, sway: 0, depth: .1, ...o });
const birds = (w, y, size, ...list) => list.map(([phase, dy, scale, flip = 1]) => ({ kind: 'terbang', s: 'burung', x: w / 2, y: y + dy, w: size * scale, for: 1.2, at: 0, sway: 0, depth: .3, loose: true, tone: .6, phase, flip }));
const jasmine = (x, y, w, o = {}) => ({ kind: 'hang', s: 'melati', x, y: -y, w, for: 1.6, at: .2, sway: 1, depth: .3, loose: true, ...o });
// Who plays whom: Shinta for the bride, Rama for the groom (kelir-papers.js reads it from the family line).
export const cast = ['shinta', 'rama'];
export const WIDE = { rama: 410 / 1002, shinta: 440 / 902 }; // width of a puppet for its height

// 0 the lit screen, 1 a village by lamplight, 2 the mountain at midnight, 3 the rice fields at dawn.
const PLACE = { sampul: 0, salam: 1, ayat: 1, mempelai: 1, acara: 2, hitung: 2, cerita: 2, galeri: 3, hadir: 3, ucapan: 3, hadiah: 3, penutup: 0 };
export const placeOf = key => PLACE[key.split('-')[0]] ?? 1;
// Above and below every picture the theme paints more sky and more ground (kelir.js), so a horizon can rest anywhere.
export const BEYOND = [.62, .45];
// Framing at each kind of slide: centre x, the height in the picture that rests a little above the middle, zoom.
export const VIEWS = { sampul: [.5, .5, 1], salam: [.5, .33, 1.02], ayat: [.42, .28, 1.16], 'mempelai-0': [.42, .3, 1.14], 'mempelai-1': [.58, .3, 1.14], 'acara-0': [.5, .24, 1.04], hitung: [.5, .4, 1.12], 'acara-1': [.5, .27, 1.16], cerita: [.42, .34, 1.4], 'galeri-0': [.5, .3, 1.04], 'galeri-1': [.38, .3, 1.24], 'galeri-2': [.62, .3, 1.24], hadir: [.5, .34, 1.12], ucapan: [.5, .3, 1.04], hadiah: [.46, .3, 1.18], penutup: [.5, .5, 1] };
export const viewOf = (key, wide) => { const [x, y, zoom] = VIEWS[key] || VIEWS[key.replace(/\d+$/, n => n % (key.startsWith('acara') ? 2 : 3))] || VIEWS.salam, all = 1 + BEYOND[0] + BEYOND[1]; return [x, ((wide ? y + .17 : y) + BEYOND[0]) / all, wide ? 1 + (zoom - 1) * .3 : zoom]; };

// Paper plants for each place, growing out of the clouds: part, how far inward, how far down, width, lean, flip.
// Tall ones behind, low ones in front; the left clump, then the right one.
export const PLANTS = [
  [[['rimbun-a', 50, -96, 172, 0]], [['rimbun-b', 46, -92, 164, 0]]],
  [[['kelapa', 14, 0, 108, .04], ['pisang', 84, 34, 88, .05, -1], ['rimbun-a', 34, 10, 118, 0]], [['pisang', 88, 26, 92, .06], ['kelapa', 14, 4, 112, .03, -1], ['rimbun-b', 32, 12, 114, 0]]],
  [[['bambu', 44, 14, 66, .05], ['bambu', 12, 0, 78, .02, -1], ['pakis', 76, 48, 96], ['pakis', 20, 50, 108, 0, -1]], [['bambu', 22, 2, 76, .04], ['pisang', 64, 30, 88, .06, -1], ['pakis', 10, 46, 108], ['pakis', 92, 54, 84, 0, -1]]],
  [[['kelapa', 14, 0, 112, .04, -1], ['padi', 84, 44, 104], ['rimbun-b', 32, 12, 114, 0]], [['kelapa', 28, 6, 104, .05], ['padi', 88, 46, 108], ['rimbun-a', 34, 10, 118, 0]]],
];

// `chapters`: the gaps between story chapters. `w`,`h`: screen. `paper`: the slide's text. `photo`: its picture, if any.
export function plant(key, { w, h, floor, paper: P, photo, wide }) {
  const u = wide ? 1.18 : Math.min(1.12, Math.max(.8, w / 390)), mid = w / 2, L = wide ? mid - 430 * u : 0, R = wide ? mid + 430 * u : w, [name, count] = key.split('-'), n = Number(count || 0), F = photo || P, top = wide ? 26 : 34 * u;
  // The stage: everything between the top of the screen and the text. `base`: where feet touch the clouds.
  const pu = u * Math.min(1, Math.max(.62, (P.y - top) / (240 * u))), base = P.y - 69 * pu, room = Math.max(60, base - top), size = max => Math.min(max * u, room), small = room < 170 * u;
  const pillow = (x, y, wide = 1) => [ground(x - 98 * pu * wide, y + 14 * pu, 158 * pu, { s: 'awan-ganda', flip: -1, from: -1, tone: .5, at: .05 }), ground(x + 100 * pu * wide, y + 14 * pu, 158 * pu, { s: 'awan-ganda', from: 1, tone: .56, at: .12 }), ground(x, y + 14 * pu, 232 * pu, { from: 0, tone: .9, at: .2, depth: .14 })];
  const sky = (...list) => list.map(([s, side, y, w, tone, flip = -side], i) => curl(s, side < 0 ? L + (wide ? 60 : -6) * u : R - (wide ? 60 : -6) * u, y, w * u, { from: side, tone, flip, at: .1 * i, depth: .2 + tone * .3 }));
  switch (name) {
    case 'salam': { const tall = size(300); return [...birds(w, top + 40 * u, 46 * u, [.1, 0, 1], [.17, 26, .7]), ...sky(['awan-ekor', 1, top + 40 * u, 210, .3], ['awan-lebar', -1, top + 104 * u, 180, .5], ['awan-bulat', 1, top + 176 * u, 74, .62]), puppet('rama', mid - 72 * u, base, tall, { pose: 'sembah' }), puppet('shinta', mid + 74 * u, base, tall * .95, { pose: 'sembah', at: .4 }), ...pillow(mid, base)]; }
    case 'ayat': return [...sky(['awan-lebar', -1, top + 50 * u, 200, .34, -1], ['awan-ekor', 1, top + 130 * u, 190, .5], ['awan-bulat', -1, top + 190 * u, 74, .62, -1]), ...(small ? [] : [lamp(R - 74 * u, 74 * u, 104 * u)]), kayon(mid, base, size(300) / 1.68), ...pillow(mid, base)];
    case 'mempelai': {
      const who = cast[n] || 'rama', d = who === 'rama' ? 1 : -1, low = photo ? F.y + F.h - 14 * u : base, tall = photo ? Math.min(F.h * .72, (low - top) * .96) : size(340), x = photo ? d > 0 ? Math.max(F.x + 4 * u, (wide ? -w : 0) + 62 * u) - (wide ? 40 : 0) : Math.min(F.x + F.w - 4 * u, (wide ? w * 2 : w) - 62 * u) + (wide ? 40 : 0) : mid;
      return [...sky(['awan-ekor', d, top + 30 * u, 200, .34], ['awan-lebar', -d, top + 120 * u, 170, .5], ['awan-bulat', d, top + 210 * u, 74, .62]), puppet(who, x, low + 2 * u, tall, { pose: 'dekat', from: -d, at: .5, rods: !photo }), ...pillow(photo ? mid : x, low + 2 * u, 1.05), ...(photo ? [0, 1, 2].map(i => jasmine(L + (22 + i * 24) * u, [70, 24, 110][i] * u, 24 * u, { at: .3 + i * .12, depth: .4 })) : [])];
    }
    case 'acara': {
      const tall = size(n % 2 ? 250 : 270), y = base; if (small) return [moon(mid, y - tall * .5, tall * 1.2), ...sky(['awan-ekor', 1, top + 30 * u, 190, .34], ['awan-lebar', -1, top + 70 * u, 170, .5]), ...(n % 2 ? [rise('gong', mid, y, tall * .98)] : [puppet('rama', mid - 40 * u, y, tall), puppet('shinta', mid + 40 * u, y, tall * .95, { at: .4 })]), ...pillow(mid, y, .9)];
      return [moon(mid, y - tall * .58, Math.min(230 * u, tall * .9)), ...sky(['awan-ekor', 1, top + 36 * u, 200, .3], ['awan-lebar', -1, top + 88 * u, 190, .46]), ...(n % 2 ? [rise('gong', mid, y + 2 * u, Math.min(168 * u, tall * .78), { at: .3 }), puppet('rama', mid - 118 * u, y, tall * .86, { pose: 'dekat', at: .5, rods: false }), puppet('shinta', mid + 118 * u, y, tall * .82, { pose: 'dekat', at: .7, rods: false })] : [puppet('rama', mid - 76 * u, y, tall, { pose: 'jempol' }), puppet('shinta', mid + 74 * u, y, tall * .95, { pose: 'sembah', at: .4 })]), ...pillow(mid, y, n % 2 ? 1.25 : 1)];
    }
    case 'hitung': return [moon(mid, Math.max(top + 100 * u, base - size(300) * .62), Math.min(236 * u, room * .8)), ...sky(['awan-lebar', -1, top + 60 * u, 200, .4, -1], ['awan-ekor', 1, top + 150 * u, 200, .5]), { kind: 'kereta', s: 'kereta', x: mid, y: base + 4 * u, w: Math.min(292 * u, room * 1.5), for: 3.4, at: .2, sway: 0, depth: .06 }, ...pillow(mid, base + 4 * u, 1.05)];
    case 'cerita': return [...birds(w, 60 * u, 40 * u, [.3, 0, 1, -1], [.38, 18, .76, -1]), ...sky(['awan-ekor', 1, 40 * u, 200, .36], ['awan-lebar', -1, 74 * u, 180, .5])];
    case 'galeri': { const d = n % 2 ? 1 : -1, low = F.y + F.h; return [...sky(['awan-ekor', d, top + 20 * u, 200, .34], ['awan-lebar', -d, top + 150 * u, 180, .5]), ground(F.x + (d > 0 ? 6 : F.w - 6) * 1, low - 22 * u, 180 * u, { s: 'awan-ekor', flip: d > 0 ? -1 : 1, from: -d, tone: .55, at: .3 }), ground(F.x + (d > 0 ? F.w - 20 * u : 20 * u), low - 16 * u, 170 * u, { s: 'awan-lebar', from: d, tone: .75, at: .42, depth: .14 })]; }
    case 'hadir': return [...birds(w, top + 24 * u, 42 * u, [.4, 0, 1], [.47, 22, .74]), ...sky(['awan-lebar', -1, top + 40 * u, 180, .4], ['awan-ekor', 1, top + 100 * u, 180, .52]), puppet('rama', mid - 70 * u, base + 4 * u, size(220), { pose: 'jempol', rods: false }), rise('lontar', mid + 76 * u, base - 28 * u, 118 * u, { at: .7 }), ...pillow(mid, base + 4 * u, .95)];
    case 'ucapan': return [...sky(['awan-ekor', 1, top + 34 * u, 190, .36], ['awan-lebar', -1, top + 110 * u, 180, .5]), kayon(mid, base + 2 * u, size(330) / 1.68, { leaves: true }), ...pillow(mid, base + 6 * u)];
    case 'hadiah': return [...sky(['awan-ekor', -1, top + 30 * u, 190, .36, -1], ['awan-lebar', 1, top + 90 * u, 180, .5]), puppet('shinta', mid + 72 * u, base, size(250), { pose: 'angkat' }), rise('bonang', mid - 58 * u, base + 2 * u, Math.min(150 * u, room * .8)), ...pillow(mid, base)];
    default: return [];
  }
}

// The lit screen on the cover and at the end: clouds around the gunungan, and at the end the couple beside it.
export function gatePlants({ w, gate, u, cover }) {
  const { x, base, tall } = gate, side = Math.min(tall * .84, 236 * u);
  if (gate.bare) return []; // a phone on its side: the words fill the stage
  return [
    ...birds(w, base - tall * .8, 40 * u, [.05, 0, 1], [.12, 24, .72]),
    ...(cover ? [curl('awan-ekor', x + 122 * u, base - tall * .72, 150 * u, { tone: .5, from: 1, flip: -1 }), curl('awan-lebar', x - 128 * u, base - tall * .82, 118 * u, { tone: .4, from: -1, at: .15 }), beast('kijang', x - 104 * u, base + 8 * u, 104 * u, { from: -1 }), beast('merak', x + 92 * u, base + 2 * u, 96 * u, { from: 1, at: .45 })] : [puppet('rama', x - 108 * u, base + 4 * u, side * 1.04, { pose: 'sembah', at: 1.5, rods: false }), puppet('shinta', x + 110 * u, base + 4 * u, side, { pose: 'sembah', at: 1.7, rods: false })]),
    ground(x - 98 * u, base + 14 * u, 150 * u, { s: 'awan-ganda', flip: -1, from: -1, tone: .8 }), ground(x + 100 * u, base + 14 * u, 150 * u, { s: 'awan-ganda', from: 1, tone: .8, at: .1 }), ground(x, base + 14 * u, 224 * u, { from: 0, tone: 1, at: .2 }),
  ];
}
export const shadows = () => [];
// Between two slides the guest flies through clouds (kelir.js); nothing stands beside a road here.
export const passing = () => [];
