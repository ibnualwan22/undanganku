import { Kit, random, ogeeOutline } from './scene-kit.js';
// The chambers of Tirai Maroon, one behind the other along -z.
export const TONE = { floor: '#2a0610', wall: '#5a0c1c', deep: '#36060f', step: '#4a0a18', wood: '#4a1a12', cream: '#ecd2bd', page: '#f6e6d2', brass: '#c9a274', linen: '#7d2430' };
export const LEVEL = .68, HEIGHT = 9.4, SIDE = 4.7;
export const DOOR = { w: 3.5, h: 6.5 };
export const GATES = [-16, -37, -52, -65, -83, -96, -113, -126], END = -156;
export const FRAMES = [{ p: [SIDE - .42, LEVEL + .95, -23.4], side: 1 }, { p: [-SIDE + .42, LEVEL + .95, -30.6], side: -1 }];
export const WALLPHOTOS = { x: SIDE - .42, y: LEVEL + .92, z: [-99.2, -101.65, -104.1, -106.55, -109, -111.45] };
// Colour of the wall at the end of each chamber.
export const WALLS = ['#5a0c1c', '#4b0a18', '#a06a60', '#2b060f', '#741426', '#5a0c1c', '#430914', '#560b1b'];
export const RINGS = [[0, LEVEL + 5.6, -68.6, 1.15], [0, LEVEL + 5.9, -73.6, 1.3], [0, LEVEL + 5.6, -78.6, 1.15]];
export const LAYERS = [-85.4, -88, -90.6, -93.2];

export function buildHall() {
  const k = new Kit({ density: 7, width: 1024 }), R = random(21), C = TONE, F = LEVEL, W = SIDE + .3;
  const floor = (z0, z1, y = F, color = C.floor) => k.quad([-W, y, z0], [W * 2, 0, 0], [0, 0, z1 - z0], color, { density: 7 });
  const candle = (x, y, z, h, i = .5) => { k.lamp([x, y + h + .07, z], i, { r: .05 }); k.fixtures.push({ p: [x, y, z], kind: 'candle', h, i }); };
  const holder = (x, z, h, i = 1.1) => { k.cylinder(x, F, z, .2, .05, C.brass, { nu: 14, density: 10 }); k.cylinder(x, F + .05, z, .028, h - .05, C.brass, { nu: 8, density: 5, cap: false }); k.cylinder(x, F + h - .03, z, .11, .04, C.brass, { nu: 12, density: 10 }); candle(x, F + h, z, .34, i); };
  const gate = (z, tone = WALLS[GATES.indexOf(z)]) => { const line = ogeeOutline(DOOR.w, DOOR.h); k.wall({ o: [-W, F, z], U: [1, 0, 0], length: W * 2, h: HEIGHT, th: .55, color: tone, soffit: C.deep, back: C.deep, top: null, ends: false, holes: [{ c: W, w: DOOR.w, h: DOOR.h, line }] }); };

  // 0 · foyer in front of the first curtain
  k.zone = 0; floor(17, -.2, 0); for (const s of [-1, 1]) for (const [x, z, h] of [[2.95, 1.5, .42], [3.25, 1.75, .3], [2.7, 1.9, .24]]) candle(s * x, 0, z, h, .55);
  // 1 · stage with steps and candles
  k.zone = 1; floor(-.2, -9.6, 0);
  for (let i = 0; i < 4; i++) {
    const z = -9.6 - i * 1.12, y = i * F / 4, up = F / 4; k.quad([-W, y, z], [W * 2, 0, 0], [0, up, 0], C.step, { density: 9 }); k.quad([-W, y + up, z], [W * 2, 0, 0], [0, 0, i === 3 ? -(16.6 - 9.6 - 3 * 1.12) : -1.12], C.floor, { density: 9 });
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) candle(s * (1.32 + j * .34 + R() * .12 + i * .05), y + up, z - .22 - R() * .5, .24 + R() * .5, .42);
  }
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) candle(s * (2.05 + j * .36 + R() * .1), F, -14.9 + R() * .5, .4 + R() * .55, .45);
  gate(GATES[0]);
  // 2 · portraits
  k.zone = 2; floor(-16.55, -37); gate(GATES[1]);
  for (const { p, side } of FRAMES) for (const d of [-2.05, 2.05]) holder(p[0] - side * .35, p[2] + d, 1.55, 1.5);
  holder(-3.6, -20, 1.75); holder(3.6, -27.4, 1.75); for (const s of [-1, 1]) holder(s * 3.2, -35.4, 1.6);
  // 3 · akad: a low table, a book on its stand, cushions
  k.zone = 3; floor(-37, -52); gate(GATES[2]);
  k.cylinder(0, F, -45.6, 2.35, .06, C.brass, { nu: 48 }); k.cylinder(0, F + .06, -45.6, 2.25, .03, C.linen, { nu: 48 }); k.cylinder(0, F + .09, -45.6, .74, .42, C.wood, { nu: 8, r2: .62 }); k.cylinder(0, F + .51, -45.6, .98, .07, C.brass, { nu: 8 });
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.cos(a) * 1.55, z = -45.6 + Math.sin(a) * 1.55; k.cylinder(x, F + .09, z, .44, .2, i % 2 ? C.wall : C.cream, { nu: 20, r2: .4 }); }
  for (const s of [-1, 1]) { candle(s * .62, F + .58, -45.55, .3, .7); holder(s * 3.3, -41, 1.7); holder(s * 3.3, -50.2, 1.7); }
  k.lamp([0, F + 4.1, -45.6], 6.5, { r: .3, fixture: 'moon' });
  // 4 · passage lined with candles
  k.zone = 4; floor(-52, -65); gate(GATES[3]);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = -54 - i * 1.55; k.box(s > 0 ? 1.12 : -1.72, F, z - .3, .6, .3 + .12 * (i % 3), .6, C.step, { density: 10 }); const y = F + .3 + .12 * (i % 3); candle(s * 1.36, y, z, .5 + R() * .35, .7); candle(s * 1.55, y, z + .16, .25 + R() * .2, .4); holder(s * 2.2, z - .7, 1.5 + R() * .9, .8); }
  // 5 · banquet
  k.zone = 5; floor(-65, -83); gate(GATES[4]);
  for (const s of [-1, 1]) {
    const x = s > 0 ? 1.4 : -2.4; k.box(x, F, -81, 1, .78, 14, C.wall, { density: 8 }); k.box(x - .06, F + .78, -81.06, 1.12, .05, 14.12, C.cream, { density: 8 });
    for (let i = 0; i < 9; i++) { const z = -67.8 - i * 1.5; candle(s * 1.9, F + .83, z, .42 + R() * .3, .62); candle(s * 2, F + .83, z - .3, .22 + R() * .15, .34); for (const [dx, r] of [[-.24, .15]]) k.cylinder(s * (1.86 + dx), F + .83, z - .72, r, .03, C.brass, { nu: 16, density: 12 }); k.cylinder(s * 1.62, F + .83, z + .42, .05, .2, C.brass, { nu: 10, r2: .075, density: 12 }); }
  }
  for (const [x, y, z, r] of RINGS) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; candle(x + Math.cos(a) * r, y, z + Math.sin(a) * r, .2, .55); }
  // 6 · layered drapes, one after the other
  k.zone = 6; floor(-83, -96); gate(GATES[5]); for (const z of LAYERS) for (const s of [-1, 1]) { candle(s * 1.62, F, z + .85, .5 + R() * .3, .6); candle(s * 1.42, F, z + 1.05, .28 + R() * .1, .4); candle(s * 1.9, F, z + .7, .7 + R() * .2, .5); }
  // 7 · gallery
  k.zone = 7; floor(-96, -113); gate(GATES[6]); for (const z of [-97.95, -100.42, -102.87, -105.32, -107.77, -110.22]) { holder(SIDE - .75, z, 1.25, 1.1); } for (const z of [-99, -104, -109]) holder(-3.7, z, 1.75, 1);
  // 8 · writing table with the guest book
  k.zone = 8; floor(-113, -126); gate(GATES[7]);
  { const x = -.2, z = -120.6; k.box(x - 1.25, F + .74, z - .55, 2.5, .07, 1.1, C.wood, { skip: '' , density: 12 }); for (const [a, b] of [[-1.1, -.42], [1.02, -.42], [-1.1, .34], [1.02, .34]]) k.box(x + a, F, z + b, .08, .74, .08, C.wood); k.box(x - 1.2, F + .56, z - .5, 2.4, .18, 1, C.wall, { density: 8 });
    k.box(x - .52, F + .81, z - .3, 1.04, .05, .68, C.wall, { density: 14 }); k.box(x - .49, F + .86, z - .28, .485, .035, .64, C.page, { density: 18 }); k.box(x + .005, F + .86, z - .28, .485, .035, .64, C.page, { density: 18 });
    k.cylinder(x + .78, F + .81, z - .1, .07, .1, C.brass, { nu: 14, density: 14 }); candle(x - .84, F + .81, z - .14, .36, 1); candle(x - 1.02, F + .81, z + .1, .22, .5); candle(x + .98, F + .81, z - .28, .42, .8); }
  for (const s of [-1, 1]) { holder(s * 3.3, -116, 1.75); holder(s * 3.3, -124.4, 1.75); }
  // 9 · hall of wishes: rising tiers full of candles, then the last curtain
  k.zone = 9; floor(-126, -138);
  for (let i = 0; i < 5; i++) { const z = -138 - i * 1.25, y = F + i * .34; k.quad([-W, y, z], [W * 2, 0, 0], [0, .34, 0], C.step, { density: 9 }); k.quad([-W, y + .34, z], [W * 2, 0, 0], [0, 0, i === 4 ? END - z : -1.25], C.floor, { density: 7 }); }
  k.lamp([0, F + 6.4, -140.5], 3.2, { r: .4 });
  return k.build();
}

// Candles that wait for a wish: nearest to the middle first.
export function wishCandles() {
  const R = random(77), out = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 22; j++) out.push({ p: [-4.2 + 8.4 * (j + .5) / 22 + (R() - .5) * .16, LEVEL + (i + 1) * .34, -138 - i * 1.25 - .28 - R() * .6], h: .2 + R() * .42, i: .5 });
  return out.map((c, i) => [c, Math.abs(c.p[0]) * .5 + Math.floor(i / 22) * .55 + R() * 2.4]).sort((a, b) => a[1] - b[1]).map(([c]) => c);
}
