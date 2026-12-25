import { Kit, random } from './scene-kit.js';
// The red town of Karpet Sadu. The guest walks towards -z along x = 0.
export const PAINT = { red: '#c9281f', deep: '#a3171b', coral: '#e4573f', pink: '#f08f78', pale: '#f9c9b0', plaster: '#fbdcc8', stripe: '#a81a1d', ground: '#ea6147', teal: '#1f8f86', brass: '#d9a066' };
export const STAIR = { z: -84, steps: 12, rise: .3, run: .8 };
export const UPPER = STAIR.steps * STAIR.rise;
export const RUG = { start: 17.5, end: -146.5, width: 3 };
// Height of the walked surface under the rug.
export function groundAt(z) { return z > STAIR.z ? 0 : Math.min(STAIR.steps, Math.floor((STAIR.z - z) / STAIR.run) + 1) * STAIR.rise; }
export const PALMS = [[-5.4, 9.5, 5.6, 1.1], [5.7, 5.2, 6.4, 1.15], [5.9, -5.6, 4.6, .9], [-5.8, -12.4, 5, 1], [6, -21.2, 5.4, 1], [-6.4, -29, 5.6, 1.05], [6.6, -33.5, 4.8, .95], [6.1, -66, 5.4, 1], [-6, -72.2, 4.9, .95], [5.9, -80.4, 5.2, 1], [-6, -65, 5.8, 1.05], [-5.6, -147, 4.2, .9]];
export const POOLS = [[3.9, -9.8, 2.6, 4.8], [-3.9, -17.6, 2.6, 4.8], [4, -73.2, 2.8, 8], [-4, -73.2, 2.8, 8]];
export const PORTRAITS = [{ p: [6.02, 3.35, -12], side: 1 }, { p: [-6.02, 3.35, -18], side: -1 }];
export const GALLERY = { x: 3.36, y: UPPER + 2.25, z: [-97.2, -99.5, -101.8, -104.1, -106.4, -108.7] };
export const STRINGS = [[-66.5, 6.1, 7.2, 0], [-71, 6.4, 7.2, 0], [-75.5, 6.2, 7.2, 0], [-80, 6.4, 7.2, 0], [-131, UPPER + 4.6, 6.6, UPPER], [-136, UPPER + 4.9, 6.6, UPPER], [-141, UPPER + 4.7, 6.6, UPPER]];

export function buildCity() {
  const k = new Kit({ density: 6.5, width: 1024 }), C = PAINT, R = random(8);
  const right = (z0, z1, x, y = 0) => ({ o: [x, y, z1], U: [0, 0, 1], length: z0 - z1 }), left = (z0, z1, x, y = 0) => ({ o: [-x, y, z0], U: [0, 0, -1], length: z0 - z1 });
  const front = (x0, x1, z, y = 0) => ({ o: [x0, y, z], U: [1, 0, 0], length: x1 - x0 });
  const ground = (x0, x1, z0, z1, y = 0, color = C.ground, density = 5) => k.quad([x0, y, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], color, { density });
  const striped = (width = .62, count = 17) => ({ width, count, colors: [C.stripe, C.plaster] });
  const glass = (o, U, w, h) => k.window(o, U, w, h, R());
  const lantern = (p, i = 1) => k.lamp(p, i, { fixture: 'lantern' });
  const arcade = ({ side, z0, z1, x, depth = 2.6, h = 5.4, n, w = 2.1, ah = 3.9, y = 0, color = C.coral, inner = C.deep, lampI = 1.5 }) => {
    const span = z0 - z1, holes = Array.from({ length: n }, (_, i) => ({ c: span * (i + .5) / n, w, h: ah }));
    k.wall({ ...(side > 0 ? right : left)(z0, z1, x, y), h, th: .5, color, soffit: C.pink, back: inner, top: null, holes, ends: false });
    k.quad([side * (x + depth), y, side > 0 ? z1 : z0], [0, 0, side > 0 ? span : -span], [0, h - .3, 0], inner);
    k.quad([side > 0 ? x + .5 : -x - depth, y + h - .3, z1], [depth - .5, 0, 0], [0, 0, span], inner, { normal: [0, -1, 0] });
    ground(side > 0 ? x : -x - depth, side > 0 ? x + depth : -x, z0, z1, y + .02, C.pink);
    k.box(side > 0 ? x - .14 : -x - depth - .2, y + h, z1, depth + .34, .34, span, C.pale);
    for (let i = 0; i < n; i++) lantern([side * (x + depth * .52), y + 3.15, z0 - span * (i + .5) / n], lampI);
  };

  // open door leaves behind an archway
  const doors = (half, z, y, h) => { for (const s of [-1, 1]) { const x = s * (half + .06) - .05; k.box(x, y, z - 1.75, .1, h, 1.72, C.teal); for (let j = 0; j < 3; j++) k.box(x + (s > 0 ? -.03 : .1), y + .3 + j * (h - .5) / 3, z - 1.6, .03, (h - .5) / 3 - .22, 1.42, C.brass, { density: 3 }); } };

  // 0 · forecourt and city gate
  k.zone = 0;
  ground(-17, 17, 30, 0, 0, C.ground, 4);
  k.wall({ ...front(-3.35, 3.35, 0), h: 9.4, th: 1.8, color: C.red, soffit: C.coral, back: C.red, holes: [{ c: 3.35, w: 3.7, h: 5.7, ring: striped(.72) }], ends: false });
  k.merlons([-3.35, 9.4, 0], [1, 0, 0], 6.7, C.red); k.box(-3.35, 8.7, .02, 6.7, .16, .1, C.pale, { skip: 'k' });
  k.box(-7.6, 0, -3, 4.25, 13.2, 4.4, C.red); k.merlons([-7.6, 13.2, 1.4], [1, 0, 0], 4.25, C.red); k.merlons([-3.35, 13.2, 1.4], [0, 0, -1], 4.4, C.red); k.merlons([-7.6, 13.2, -3], [0, 0, 1], 4.4, C.red);
  for (const [x, y] of [[-6.6, 9.2], [-5.5, 9.2], [-4.4, 9.2], [-5.5, 5.4]]) glass([x - .36, y, 1.4], [1, 0, 0], .72, 1.75);
  k.box(3.35, 0, -3, 3.9, 10.2, 4.1, C.coral, { top: C.pale }); k.box(3.2, 10.2, -3.15, 4.2, .36, 4.4, C.pale); k.dome(5.3, 10.5, -.95, 1.72, C.red);
  for (const [x, y] of [[4.55, 6.8], [6.05, 6.8], [5.3, 3]]) glass([x - .38, y, 1.1], [1, 0, 0], .76, 1.8);
  k.wall({ ...front(-17, -7.6, -.6), h: 6.4, th: 1, color: C.coral, back: null, ends: false }); k.merlons([-17, 6.4, -.6], [1, 0, 0], 9.4, C.coral);
  k.wall({ ...front(7.25, 17, -.6), h: 5.6, th: 1, color: C.pink, back: null, ends: false }); k.merlons([7.25, 5.6, -.6], [1, 0, 0], 9.75, C.pink);
  lantern([-2.75, 4.5, .55], 1.6); lantern([2.75, 4.5, .55], 1.6); lantern([0, 4.5, -2.3], 1.2); doors(1.85, -1.8, 0, 3.7);

  // 1 · courtyard with two portals for the portraits
  k.zone = 1;
  ground(-9.8, 9.8, 0, -24);
  const portal = (side, z) => {
    const x = 6.1, w = 5; k.box(side > 0 ? x : -9.6, 0, z - w / 2, 3.5, 7.6, w, C.red, { top: C.pale });
    k.box(side > 0 ? x - .16 : -9.7, 7.6, z - w / 2 - .16, 3.76, .36, w + .32, C.pale); k.merlons(side > 0 ? [x, 7.96, z - w / 2] : [-x, 7.96, z + w / 2], [0, 0, side], w, C.red);
    lantern([side * (x - .5), 4.9, z - 1.95], 1.5); lantern([side * (x - .5), 4.9, z + 1.95], 1.5);
  };
  portal(1, -12); portal(-1, -18);
  arcade({ side: 1, z0: -1.8, z1: -9.5, x: 7, n: 2 }); arcade({ side: 1, z0: -14.5, z1: -24, x: 7, n: 3, w: 1.95 });
  arcade({ side: -1, z0: -1.8, z1: -15.5, x: 7, n: 4, w: 2.1 }); arcade({ side: -1, z0: -20.5, z1: -24, x: 7, n: 1 });
  const basin = ([x, z, w, l]) => { const t = .32, h = .38; k.box(x - w / 2 - t, 0, z - l / 2 - t, t, h, l + 2 * t, C.pale); k.box(x + w / 2, 0, z - l / 2 - t, t, h, l + 2 * t, C.pale); k.box(x - w / 2, 0, z - l / 2 - t, w, h, t, C.pale, { skip: 'blr' }); k.box(x - w / 2, 0, z + l / 2, w, h, t, C.pale, { skip: 'blr' }); };
  basin(POOLS[0]); basin(POOLS[1]);

  // 2 · mosque square
  k.zone = 2;
  k.wall({ ...front(-10, 10, -24), h: 7, th: 1.3, color: C.pink, soffit: C.coral, back: C.pink, holes: [{ c: 10, w: 3.3, h: 5.1, ring: striped(.6) }, { c: 5.1, w: 1.5, h: 3.6 }, { c: 14.9, w: 1.5, h: 3.6 }], ends: false });
  k.merlons([-10, 7, -24], [1, 0, 0], 20, C.pink); lantern([0, 4.2, -24.65], 1); doors(1.65, -25.3, 0, 3.3);
  ground(-10.5, 10.5, -25.3, -48);
  k.wall({ ...right(-25.3, -48, 8.4), h: 5, th: .5, color: C.coral, back: null, ends: false }); k.wall({ ...left(-25.3, -48, 8.4), h: 5.8, th: .5, color: C.red, back: null, ends: false });
  k.merlons([8.4, 5, -48], [0, 0, 1], 22.7, C.coral); k.merlons([-8.4, 5.8, -25.3], [0, 0, -1], 22.7, C.red);
  for (let i = 0; i < 5; i++) { glass([8.4, 1.4, -30.6 - i * 3.6], [0, 0, 1], .9, 2.1); glass([-8.4, 2, -28.8 - i * 3.6], [0, 0, -1], .9, 2.1); }
  k.wall({ ...front(-7, 7, -48), h: 7.6, th: .9, color: C.coral, soffit: C.pink, back: C.deep, top: C.pale, holes: [{ c: 7, w: 3.5, h: 5.5, ring: striped(.66) }] });
  k.box(-7.15, 7.6, -62, 14.3, .4, 14.15, C.pale); k.merlons([-7, 8, -47.9], [1, 0, 0], 14, C.coral);
  for (const x of [-5.4, -3.7, 3.7, 5.4]) glass([x - .45, 1.7, -48], [1, 0, 0], .9, 2.5);
  k.cylinder(0, 8, -54, 4, 1.7, C.pink, { nu: 36 }); k.dome(0, 9.6, -54, 4, C.red, { nu: 56, nv: 22 });
  for (let i = 0; i < 9; i++) { const t = Math.PI * (.12 + .76 * i / 8); glass([Math.cos(t) * 4.03 - Math.sin(t) * .24, 8.35, -54 + Math.sin(t) * 4.03 + Math.cos(t) * .24 * -1], [Math.sin(t), 0, -Math.cos(t)], .48, 1.05); }
  k.box(6.6, 0, -48.6, 2.4, 11.6, 2.4, C.red); k.box(6.35, 11.6, -48.85, 2.9, .4, 2.9, C.pale); k.merlons([6.35, 12, -45.95], [1, 0, 0], 2.9, C.red, { step: .7, size: .8 }); k.box(7, 12, -48.2, 1.6, 3, 1.6, C.pink); k.box(6.85, 15, -48.35, 1.9, .3, 1.9, C.pale); k.dome(7.8, 15.2, -47.4, .86, C.red, { nu: 28, nv: 12 });
  for (const y of [3, 6, 9]) glass([7.45, y, -46.2], [1, 0, 0], .7, 1.5); glass([7.5, 12.7, -46.6], [1, 0, 0], .6, 1.5);
  lantern([-2.8, 4.3, -47.3], 1.6); lantern([2.8, 4.3, -47.3], 1.6);
  // hall of striped arches behind the portal
  k.zone = 3;
  ground(-6.6, 6.6, -48.9, -62, .02, C.pink);
  for (const [i, z] of [-51.6, -55, -58.4].entries()) { k.wall({ ...front(-6.6, 6.6, z), h: 7.4, th: .55, color: [C.red, C.coral, C.red][i], soffit: C.pink, top: null, ends: false, holes: [{ c: 6.6, w: 3.5, h: 5.7, ring: striped(.74, 19) }, { c: 2, w: 1.9, h: 4.4, ring: striped(.45, 15) }, { c: 11.2, w: 1.9, h: 4.4, ring: striped(.45, 15) }] }); }
  for (const z of [-50.2, -53.3, -56.7, -60.2]) { lantern([0, 4.7, z], 1.5); lantern([-4.6, 3.4, z], 1.1); lantern([4.6, 3.4, z], 1.1); }
  k.wall({ ...right(-48.9, -62, 6.6), h: 7.4, th: .4, color: C.deep, back: null, top: null, ends: false }); k.wall({ ...left(-48.9, -62, 6.6), h: 7.4, th: .4, color: C.deep, back: null, top: null, ends: false });
  k.quad([-6.6, 7.4, -62], [13.2, 0, 0], [0, 0, 13.1], C.deep, { normal: [0, -1, 0], density: 4 });

  // 4 · evening plaza
  k.zone = 4;
  k.wall({ ...front(-10, 10, -62), h: 8, th: .9, color: C.deep, soffit: C.pink, back: C.coral, holes: [{ c: 10, w: 3.5, h: 5.5, ring: striped(.66) }], ends: false });
  ground(-9.8, 9.8, -62.9, -84);
  arcade({ side: 1, z0: -62.9, z1: -84, x: 7.2, n: 6, w: 2.05, h: 5.2 }); arcade({ side: -1, z0: -62.9, z1: -84, x: 7.2, n: 6, w: 2.05, h: 5.2 });
  basin(POOLS[2]); basin(POOLS[3]);
  k.box(7.7, 5.54, -80, 4, 3.4, 9, C.pink, { top: C.pale }); k.box(7.5, 8.94, -80.2, 4.4, .34, 9.4, C.pale); k.dome(9.7, 9.2, -75.5, 1.6, C.red); for (let i = 0; i < 4; i++) glass([7.7, 6.4, -79 + i * 2.1], [0, 0, 1], .8, 1.7);
  k.box(-11.8, 5.54, -72, 4.2, 5, 7, C.red); k.merlons([-7.6, 10.54, -65], [0, 0, -1], 7, C.red); for (let i = 0; i < 3; i++) glass([-7.6, 7, -66 - i * 2.1], [0, 0, -1], .8, 1.9);
  // stairs between two houses
  const top = STAIR.z - STAIR.steps * STAIR.run;
  k.box(-10, 0, top - 1.2, 7.3, 9.6, STAIR.z - top + 1.2, C.coral, { top: C.pale }); k.merlons([-10, 9.6, STAIR.z], [1, 0, 0], 7.3, C.coral); k.merlons([-2.7, 9.6, STAIR.z], [0, 0, -1], STAIR.z - top + 1.2, C.coral);
  k.box(2.7, 0, top - 1.2, 7.3, 7.4, STAIR.z - top + 1.2, C.red); k.box(2.55, 7.4, top - 1.3, 7.6, .36, STAIR.z - top + 1.5, C.pale); k.dome(6.2, 7.7, -88, 2.2, C.pink, { nu: 48 });
  for (const [x, y] of [[-8.4, 5.6], [-6.4, 5.6], [-4.4, 5.6], [-7.4, 2], [-5, 2], [4.4, 3.9], [6.4, 3.9], [8.4, 3.9]]) glass([x - .42, y, STAIR.z], [1, 0, 0], .84, 1.9);
  for (let i = 0; i < STAIR.steps; i++) { const z = STAIR.z - i * STAIR.run, y = i * STAIR.rise; k.quad([-2.7, y, z], [5.4, 0, 0], [0, STAIR.rise, 0], C.coral); k.quad([-2.7, y + STAIR.rise, z], [5.4, 0, 0], [0, 0, -STAIR.run], C.pink); if (i % 2 === 0) for (const s of [-1, 1]) k.lamp([s * 2.28, y + STAIR.rise + .34, z - .4], .42, { r: .1, fixture: 'candle' }); }
  k.wall({ ...front(-2.7, 2.7, top, UPPER), h: 6, th: 1.2, color: C.red, soffit: C.pink, back: C.red, holes: [{ c: 2.7, w: 3.3, h: 4.7, ring: striped(.5) }], ends: false }); k.merlons([-2.7, UPPER + 6, top], [1, 0, 0], 5.4, C.red);
  for (const s of [-1, 1]) lantern([s * 2.35, UPPER + 3.4, top + .5], 1.3);

  // 5 · gallery lane
  k.zone = 5; const y = UPPER, g0 = top - 1.2, g1 = -112;
  ground(-3.9, 3.9, g0, g1, y, C.pink);
  k.wall({ ...right(g0, g1, 3.5, y), h: 5.8, th: .5, color: C.plaster, back: null, top: null, ends: false });
  k.wall({ ...left(g0, g1, 3.5, y), h: 5.8, th: .5, color: C.coral, soffit: C.pink, back: C.coral, top: null, ends: false, holes: Array.from({ length: 5 }, (_, i) => ({ c: (g0 - g1) * (i + .5) / 5, w: 2.2, h: 4.1 })) });
  for (let i = 0; i <= 4; i++) { const z = g0 - (g0 - g1) * i / 4 - (i ? 0 : .02) + (i === 4 ? .5 : 0); if (i && i < 4) k.wall({ ...front(-3.5, 3.5, z, y), h: 5.8, th: .5, color: C.red, soffit: C.pink, top: null, ends: false, holes: [{ c: 3.5, w: 5.2, h: 5.2, ring: striped(.5, 21) }] }); }
  k.quad([-3.5, y + 5.8, g1], [7, 0, 0], [0, 0, g0 - g1], C.deep, { normal: [0, -1, 0], density: 4 }); k.box(-4.2, y + 5.8, g1, 8.4, .36, g0 - g1, C.pale);
  for (const z of [-96.6, -99.5, -102, -104.8, -107.6, -110.4]) lantern([.9, y + 4.3, z], 1.25);

  // 6 · majlis
  k.zone = 6; const m0 = g1, m1 = -127;
  k.wall({ ...front(-6.4, 6.4, m0, y), h: 6.4, th: .6, color: C.red, back: C.red, soffit: C.pink, ends: false, holes: [{ c: 6.4, w: 3.6, h: 4.9, ring: striped(.5) }] });
  ground(-6.4, 6.4, m0 - .6, m1, y, C.coral);
  for (const s of [-1, 1]) {
    k.wall({ ...(s > 0 ? right : left)(m0 - .6, m1, 6, y), h: 6, th: .4, color: C.red, back: null, top: null, ends: false });
    k.box(s > 0 ? 4.55 : -6, y, m1 + 1.2, 1.45, .46, 12, C.deep); k.box(s > 0 ? 5.55 : -6, y + .46, m1 + 1.2, .45, .62, 12, C.stripe);
    for (let i = 0; i < 9; i++) { const c = [C.plaster, C.red, C.coral][i % 3]; k.box(s > 0 ? 5.05 : -5.5, y + .46, m1 + 1.45 + i * 1.32, .45, .56, .92, c, { density: 4 }); }
    for (const z of [-116.6, -122.4]) { k.cylinder(s * 3.35, y, z, .62, .44, C.pale, { nu: 8 }); k.lamp([s * 3.35, y + .78, z], .8, { r: .14, fixture: 'lamp' }); }
  }
  for (const z of [-115.4, -119.6, -123.8]) lantern([0, y + 4.55, z], 1.7);
  k.wall({ ...front(-6.4, 6.4, m1, y), h: 6, th: .7, color: C.coral, soffit: C.pink, back: C.coral, ends: false, holes: [{ c: 6.4, w: 3.5, h: 5, ring: striped(.56) }, { c: 2.1, w: 1.8, h: 3.5, base: .9 }, { c: 10.7, w: 1.8, h: 3.5, base: .9 }] });
  k.quad([-6.4, y + 6, m1], [12.8, 0, 0], [0, 0, m0 - .6 - m1], C.deep, { normal: [0, -1, 0], density: 4 }); k.box(-6.6, y + 6, m1 - .8, 13.2, .36, 15.9, C.pale);

  // 7 · terrace
  k.zone = 7;
  ground(-7.2, 7.2, m1 - .7, -150, y, C.pink);
  for (const s of [-1, 1]) { k.box(s > 0 ? 6.9 : -7.2, y, -150, .3, 1, 22.3, C.coral, { top: C.pale }); k.box(s > 0 ? 4.6 : -6.9, y, -148, 2.3, .44, 7, C.deep, { density: 4 }); }
  k.box(-7.2, y, -150.3, 14.4, 1, .3, C.coral, { top: C.pale }); k.box(-7.2, -8, -150.3, 14.4, 8 + y, .1, C.deep, { density: 1.5 });
  for (const z of [-131, -136, -141, -146]) for (const s of [-1, 1]) k.lamp([s * 6.55, y + 1.42, z], .8, { r: .14, fixture: 'lamp' });
  for (const [z, h, x] of STRINGS) { const n = 7; for (let i = 0; i < n; i++) { const t = (i + .5) / n; k.lamp([-x + 2 * x * t, h - Math.sin(Math.PI * t) * .85, z], .55, { r: .1, fixture: 'bulb' }); } }

  // 9 · the rug itself, only as a receiver of light
  k.zone = 9; const hw = RUG.width / 2, lay = (z0, z1, h) => k.quad([-hw, h + .03, z0], [hw * 2, 0, 0], [0, 0, z1 - z0], C.plaster, { density: 5 });
  for (let z = RUG.start; z > STAIR.z; z -= 10) lay(z, Math.max(STAIR.z + .03, z - 10), 0);
  for (let i = 0; i < STAIR.steps; i++) { const z = STAIR.z - i * STAIR.run + .03, h = i * STAIR.rise + .03; k.quad([-hw, h, z], [hw * 2, 0, 0], [0, STAIR.rise, 0], C.plaster, { density: 5 }); if (i < STAIR.steps - 1) lay(z, z - STAIR.run, h + STAIR.rise - .03); }
  for (let z = top + STAIR.run + .03; z > RUG.end; z -= 10) lay(z, Math.max(RUG.end, z - 10), UPPER);

  // 8 · skyline around the terrace; low light resolution is enough here
  k.zone = 8; k.density = 1.2;
  const tones = [C.red, C.deep, C.coral, C.pink, C.red];
  k.quad([-70, -4, -150], [140, 0, 0], [0, 0, -80], C.coral, { density: .8 });
  for (let i = 0; i < 58; i++) {
    const row = i % 4, x = -46 + (i * 29.7 + R() * 5) % 92, z = -157 - row * 9 - R() * 5, w = 4 + R() * 5, d = 4 + R() * 4, h = 4.5 + R() * 5.5 + row * 1.7, c = tones[Math.floor(R() * 5)];
    
    k.box(x - w / 2, -4, z - d, w, h, d, c, { top: R() > .5 ? C.pale : c }); if (R() > .45) k.merlons([x - w / 2, h - 4, z], [1, 0, 0], w, c, { step: 1.1 }); else if (R() > .5) k.dome(x, h - 4, z - d / 2, Math.min(w, d) * .36, C.red, { nu: 22, nv: 9 });
    const n = Math.max(1, Math.floor(w / 1.7)); for (let a = 0; a < n; a++) for (let b = 0; b < Math.floor(h / 2.6); b++) if (R() > .3) glass([x - w / 2 + w * (a + .5) / n - .34, -4 + h - 2.3 - b * 2.5, z], [1, 0, 0], .68, 1.35);
  }
  for (const [x, z, h] of [[-13, -172, 21], [17, -180, 24]]) { k.box(x - 1, -4, z - 2, 2, h, 2, C.red); k.box(x - 1.3, h - 4, z - 2.3, 2.6, .4, 2.6, C.pale); k.box(x - .65, h - 3.6, z - 1.65, 1.3, 2.4, 1.3, C.pink); k.dome(x, h - 1.3, z - 1, .8, C.red, { nu: 22, nv: 9 }); for (const q of [3, 7, 11, 15]) glass([x - .3, q, z], [1, 0, 0], .6, 1.3); }
  k.cylinder(-5.5, -4, -204, 6, 11, C.pink, { nu: 32 }); k.dome(-5.5, 7, -204, 6, C.red, { nu: 48, nv: 18 });
  return k.build();
}
