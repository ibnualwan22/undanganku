// What stands where in Kelir. Every slide is a small stage above its text: figures behind a bank of clouds.
// Sizes are CSS pixels on a 390 px phone; `u` scales them. `at` is when a piece starts, in seconds.
const puppet = (s, x, y, h, o = {}) => ({ kind: 'wayang', s, x, y, w: h * WIDE[s], from: s === 'rama' ? -1 : 1, for: 2, at: .15, sway: 0, depth: .06, ...o });
const curl = (s, x, y, w, o = {}) => ({ kind: 'ikal', s, x, y, w, for: 1.8, at: 0, sway: 1, depth: .3, tone: .5, loose: true, ...o });
const ground = (x, y, w, o = {}) => ({ kind: 'tumpu', s: 'ikal-b', x, y, w, for: 1.5, at: 0, sway: 1, depth: .1, ...o });
const rise = (s, x, y, w, o = {}) => ({ kind: 'naik', s, x, y, w, for: 1.3, at: .5, sway: 0, depth: .08, ...o });
const kayon = (x, y, w, o = {}) => ({ kind: 'kayon', s: 'kayon', x, y, w, for: 1.9, at: .1, sway: 0, depth: .02, ...o });
const moon = (x, y, w, o = {}) => ({ kind: 'bulan', s: 'bulan', x, y, w, for: 2.4, at: 0, sway: 0, depth: .08, loose: true, ...o });
const lamp = (x, y, w, o = {}) => ({ kind: 'lampu', s: 'lampu', x, y, w, for: 1.5, at: .2, sway: 1, depth: .35, loose: true, ...o });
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
  [],
  [[['kelapa', 20, 0, 108, .04], ['pisang', 70, 26, 92, .03, -1], ['pisang', 2, 34, 104, -.08], ['pakis', 48, 48, 104]], [['pisang', 54, 18, 104, .06], ['kelapa', 8, 4, 112, .03, -1], ['pakis', 82, 50, 92], ['pakis', 24, 44, 112, 0, -1]]],
  [[['bambu', 44, 14, 66, .05], ['bambu', 12, 0, 78, .02, -1], ['pakis', 76, 48, 96], ['pakis', 20, 50, 108, 0, -1]], [['bambu', 22, 2, 76, .04], ['pisang', 64, 30, 88, .06, -1], ['pakis', 10, 46, 108], ['pakis', 92, 54, 84, 0, -1]]],
  [[['kelapa', 14, 0, 112, .04, -1], ['padi', 74, 40, 104], ['padi', 26, 46, 116, 0, -1], ['pakis', 2, 54, 92]], [['kelapa', 32, 6, 104, .05], ['padi', 6, 38, 116], ['pakis', 88, 54, 86, 0, -1], ['padi', 60, 46, 108]]],
];

// `chapters`: the gaps between story chapters. `w`,`h`: screen. `paper`: the slide's text. `photo`: its picture, if any.
export function plant(key, { w, h, floor, paper: P, photo, wide }) {
  const u = wide ? 1.18 : Math.min(1.12, Math.max(.8, w / 390)), mid = w / 2, L = wide ? mid - 430 * u : 0, R = wide ? mid + 430 * u : w, [name, count] = key.split('-'), n = Number(count || 0), F = photo || P, top = wide ? 26 : 34 * u;
  // The stage: everything between the top of the screen and the text. `base`: where feet touch the clouds.
  const pu = u * Math.min(1, Math.max(.62, (P.y - top) / (240 * u))), base = P.y - 62 * pu, room = Math.max(60, base - top), size = max => Math.min(max * u, room), small = room < 170 * u;
  const pillow = (x, y, wide = 1) => [ground(x - 92 * pu * wide, y + 8 * pu, 206 * pu, { s: 'ikal-a', from: -1, tone: .42, at: .05 }), ground(x + 96 * pu * wide, y + 10 * pu, 196 * pu, { s: 'ikal-a', flip: -1, from: 1, tone: .5, at: .12 }), ground(x, y + 16 * pu, 226 * pu, { from: 0, tone: .72, at: .2, depth: .14 })];
  const sky = (...list) => list.map(([s, side, y, w, tone, flip = 1], i) => curl(s, side < 0 ? L + (wide ? 60 : -6) * u : R - (wide ? 60 : -6) * u, y, w * u, { from: side, tone, flip, at: .1 * i, depth: .2 + tone * .3 }));
  switch (name) {
    case 'salam': { const tall = size(300); return [...sky(['ikal-a', 1, top + 40 * u, 210, .3], ['ikal-b', -1, top + 104 * u, 180, .5], ['ikal-c', 1, top + 176 * u, 130, .62]), puppet('rama', mid - 72 * u, base, tall, { pose: 'sembah' }), puppet('shinta', mid + 74 * u, base, tall * .95, { pose: 'sembah', at: .4 }), ...pillow(mid, base)]; }
    case 'ayat': return [...sky(['ikal-b', -1, top + 50 * u, 200, .34, -1], ['ikal-a', 1, top + 130 * u, 190, .5], ['ikal-c', -1, top + 190 * u, 120, .62, -1]), ...(small ? [] : [lamp(R - 74 * u, 74 * u, 104 * u)]), kayon(mid, base, size(300) / 1.68), ...pillow(mid, base)];
    case 'mempelai': {
      const who = cast[n] || 'rama', d = who === 'rama' ? 1 : -1, low = photo ? F.y + F.h - 14 * u : base, tall = photo ? Math.min(F.h * .72, (low - top) * .96) : size(340), x = photo ? d > 0 ? Math.max(F.x + 4 * u, (wide ? -w : 0) + 62 * u) - (wide ? 40 : 0) : Math.min(F.x + F.w - 4 * u, (wide ? w * 2 : w) - 62 * u) + (wide ? 40 : 0) : mid;
      return [...sky(['ikal-a', d, top + 30 * u, 200, .34], ['ikal-b', -d, top + 120 * u, 170, .5], ['ikal-c', d, top + 210 * u, 120, .62]), puppet(who, x, low + 2 * u, tall, { pose: 'dekat', from: -d, at: .5, rods: !photo }), ...pillow(photo ? mid : x, low + 2 * u, 1.05), ...(photo ? [0, 1, 2].map(i => jasmine(L + (22 + i * 24) * u, [70, 24, 110][i] * u, 24 * u, { at: .3 + i * .12, depth: .4 })) : [])];
    }
    case 'acara': {
      const tall = size(n % 2 ? 250 : 270), y = base; if (small) return [moon(mid, y - tall * .5, tall * 1.2), ...sky(['ikal-a', 1, top + 30 * u, 190, .34], ['ikal-b', -1, top + 70 * u, 170, .5]), ...(n % 2 ? [rise('gong', mid, y, tall * .98)] : [puppet('rama', mid - 40 * u, y, tall), puppet('shinta', mid + 40 * u, y, tall * .95, { at: .4 })]), ...pillow(mid, y, .9)];
      return [moon(mid, y - tall * .58, Math.min(230 * u, tall * .9)), ...sky(['ikal-a', 1, top + 36 * u, 200, .3], ['ikal-b', -1, top + 88 * u, 190, .46]), ...(n % 2 ? [rise('gong', mid, y + 2 * u, Math.min(168 * u, tall * .78), { at: .3 }), puppet('rama', mid - 118 * u, y, tall * .86, { pose: 'dekat', at: .5, rods: false }), puppet('shinta', mid + 118 * u, y, tall * .82, { pose: 'dekat', at: .7, rods: false })] : [puppet('rama', mid - 76 * u, y, tall, { pose: 'jempol' }), puppet('shinta', mid + 74 * u, y, tall * .95, { pose: 'sembah', at: .4 })]), ...pillow(mid, y, n % 2 ? 1.25 : 1)];
    }
    case 'hitung': return [moon(mid, Math.max(top + 100 * u, base - size(300) * .62), Math.min(236 * u, room * .8)), ...sky(['ikal-b', -1, top + 60 * u, 200, .4, -1], ['ikal-a', 1, top + 150 * u, 200, .5]), rise('bonang', mid, base, Math.min(210 * u, room * .9)), ...pillow(mid, base)];
    case 'cerita': return [...sky(['ikal-a', 1, 40 * u, 200, .36], ['ikal-b', -1, 74 * u, 180, .5])];
    case 'galeri': { const d = n % 2 ? 1 : -1, low = F.y + F.h; return [...sky(['ikal-a', d, top + 20 * u, 200, .34], ['ikal-b', -d, top + 150 * u, 180, .5]), ground(F.x + (d > 0 ? 6 : F.w - 6) * 1, low - 22 * u, 180 * u, { s: 'ikal-a', flip: d > 0 ? -1 : 1, from: -d, tone: .55, at: .3 }), ground(F.x + (d > 0 ? F.w - 20 * u : 20 * u), low - 16 * u, 170 * u, { s: 'ikal-b', from: d, tone: .75, at: .42, depth: .14 })]; }
    case 'hadir': return [...sky(['ikal-b', -1, top + 40 * u, 180, .4, -1], ['ikal-a', 1, top + 100 * u, 180, .52]), puppet('rama', mid - 70 * u, base + 4 * u, size(220), { pose: 'jempol', rods: false }), rise('lontar', mid + 74 * u, base - 12 * u, 118 * u, { at: .7 }), ...pillow(mid, base + 4 * u, .95)];
    case 'ucapan': return [...sky(['ikal-a', 1, top + 34 * u, 190, .36], ['ikal-b', -1, top + 110 * u, 180, .5]), kayon(mid, base + 2 * u, size(330) / 1.68, { leaves: true }), ...pillow(mid, base + 6 * u)];
    case 'hadiah': return [...sky(['ikal-a', -1, top + 30 * u, 190, .36, -1], ['ikal-b', 1, top + 90 * u, 180, .5]), puppet('shinta', mid + 72 * u, base, size(250), { pose: 'angkat' }), rise('bonang', mid - 58 * u, base + 2 * u, Math.min(150 * u, room * .8)), ...pillow(mid, base)];
    default: return [];
  }
}

// The lit screen on the cover and at the end: clouds around the gunungan, and at the end the couple beside it.
export function gatePlants({ w, gate, u, wide, cover }) {
  const { x, base, tall } = gate, L = wide ? x - 430 * u : 0, R = wide ? x + 430 * u : w, side = Math.min(tall * .62, 236 * u);
  return [
    curl('ikal-a', R - 26 * u, base - tall * .72, 210 * u, { tone: .5, from: 1 }), curl('ikal-b', L + 14 * u, base - tall * .46, 170 * u, { tone: .3, from: -1, flip: -1, at: .15 }),
    ...(cover ? [] : [puppet('rama', x - 128 * u, base + 4 * u, side * 1.04, { pose: 'sembah', at: 1.5, rods: false }), puppet('shinta', x + 130 * u, base + 4 * u, side, { pose: 'sembah', at: 1.7, rods: false })]),
    ground(x - 92 * u, base + 6 * u, 190 * u, { s: 'ikal-a', from: -1, tone: .5, front: true }), ground(x + 96 * u, base + 8 * u, 184 * u, { s: 'ikal-a', flip: -1, from: 1, tone: .62, at: .1, front: true }), ground(x, base + 13 * u, 214 * u, { s: 'ikal-b', from: 0, tone: .85, at: .2, front: true }),
  ];
}
export const shadows = () => [];
// Between two slides the guest flies through clouds (kelir.js); nothing stands beside a road here.
export const passing = () => [];
