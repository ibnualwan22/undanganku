// Pure geometry builder for the 3D invitations. No Three.js and no DOM, so the
// same code runs in the browser and in tools/scene/bake.mjs. Every surface gets a
// rectangle ("chart") in one light atlas; the baked atlas only matches while the
// surfaces and their order stay the same. Re-run the bake after changing a layout.
const Y = [0, 1, 0];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => add(a, b, -1);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function linear(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
}
export function random(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Outline of a pointed horseshoe arch, bottom left → apex → bottom right.
export function archOutline(width, height, { pointed = 0.28, wide = 1.14, steps = 11 } = {}) {
  const a = width / 2, R = a * wide, e = R * pointed, rise = Math.sqrt(R * R + 2 * R * e), centre = height - rise;
  const drop = Math.sqrt(R * R - a * a), left = [[-a, 0], [-a, centre - drop]];
  for (let i = 1; i <= 3; i++) { const y = -drop + drop * i / 3; left.push([-Math.sqrt(R * R - y * y), centre + y]); }
  for (let i = 1; i <= steps; i++) { const end = Math.asin(rise / (R + e)), t = end * i / steps; left.push([-((R + e) * Math.cos(t) - e), centre + (R + e) * Math.sin(t)]); }
  left[left.length - 1][0] = 0;
  return [...left, ...left.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
}

// Ogee outline: a round shoulder that turns up into a point.
export function ogeeOutline(width, height, { steps = 16, shoulder = .62 } = {}) {
  const a = width / 2, s = height * shoulder, k = height - s, bez = t => { const u = 1 - t, p = [[-a, s], [-a, s + k * .62], [-a * .4, s + k * .66], [0, height]]; return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };
  const left = [[-a, 0]]; for (let i = 0; i <= steps; i++) left.push(bez(i / steps)); left[left.length - 1] = [0, height];
  return [...left, ...left.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
}

export class Kit {
  constructor({ density = 7, width = 1024 } = {}) { this.density = density; this.width = width; this.charts = []; this.zone = 0; this.lamps = []; this.windows = []; this.fixtures = []; }

  chart(w, h, density = this.density) {
    const chart = { w, h, density, zone: this.zone, order: this.charts.length, p: [], n: [], c: [], st: [], ix: [] };
    this.charts.push(chart); return chart;
  }
  // Four corners in order around the face; winding follows the wanted normal.
  face(chart, corners, coords, normals, colors) {
    const base = chart.p.length / 3, facing = dot(cross(sub(corners[1], corners[0]), sub(corners[2], corners[0])), normals[0]) + dot(cross(sub(corners[2], corners[0]), sub(corners[3], corners[0])), normals[0]);
    corners.forEach((p, i) => { chart.p.push(...p); chart.n.push(...normals[i]); chart.c.push(...colors[i]); chart.st.push(...coords[i]); });
    const order = facing >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    chart.ix.push(...order.map(i => i + base));
  }
  quad(o, U, V, color, { density, normal } = {}) {
    const n = normal || unit(cross(U, V)), c = linear(color), w = len(U), h = len(V), chart = this.chart(w, h, density);
    this.face(chart, [o, add(o, U), add(add(o, U), V), add(o, V)], [[0, 0], [w, 0], [w, h], [0, h]], [n, n, n, n], [c, c, c, c]);
  }
  // Box from its minimum corner. `skip` lists hidden faces: b t l r f k.
  box(x, y, z, w, h, d, color, { skip = 'b', top = color, density } = {}) {
    const has = k => !skip.includes(k), o = { density };
    if (has('f')) this.quad([x, y, z + d], [w, 0, 0], [0, h, 0], color, o);
    if (has('k')) this.quad([x + w, y, z], [-w, 0, 0], [0, h, 0], color, o);
    if (has('r')) this.quad([x + w, y, z + d], [0, 0, -d], [0, h, 0], color, o);
    if (has('l')) this.quad([x, y, z], [0, 0, d], [0, h, 0], color, o);
    if (has('t')) this.quad([x, y + h, z + d], [w, 0, 0], [0, 0, -d], top, o);
    if (has('b')) this.quad([x, y, z], [w, 0, 0], [0, 0, d], color, o);
  }
  patch({ w, h, nu, nv, at, hint, color, density }) {
    const chart = this.chart(w, h, density), pts = [], c = linear(color), e = 1e-3;
    const normal = (u, v) => { const n = unit(cross(sub(at(u + e, v), at(u - e, v)), sub(at(u, v + e), at(u, v - e)))), k = hint(at(u, v)); return !Number.isFinite(n[0]) || len(n) < 0.5 ? unit(k) : dot(n, k) < 0 ? n.map(a => -a) : n; };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push([at(i / nu, j / nv), normal(Math.min(.9995, Math.max(.0005, i / nu)), Math.min(.998, Math.max(.002, j / nv))), [i / nu * w, j / nv * h]]);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i].map(k => pts[k]); this.face(chart, q.map(k => k[0]), q.map(k => k[2]), q.map(k => k[1]), [c, c, c, c]); }
  }
  cylinder(x, y, z, r, h, color, { r2 = r, nu = 20, density, cap = true } = {}) {
    this.patch({ w: Math.PI * 2 * r, h, nu, nv: 1, density, color, hint: p => [p[0] - x, 0, p[2] - z], at: (u, v) => [x + Math.cos(u * 6.28318531) * (r + (r2 - r) * v), y + h * v, z + Math.sin(u * 6.28318531) * (r + (r2 - r) * v)] });
    if (cap) this.patch({ w: r2 * 2, h: r2, nu, nv: 1, density, color, hint: () => Y, at: (u, v) => [x + Math.cos(u * 6.28318531) * r2 * (1 - v), y + h, z + Math.sin(u * 6.28318531) * r2 * (1 - v)] });
  }
  // Slightly bulbous dome with a small point.
  dome(x, y, z, r, color, { nu = 44, nv = 16, density } = {}) {
    const profile = v => { const a = -0.32 + v * (Math.PI / 2 + 0.32); return [Math.max(0, Math.cos(a) * r * (1 - .05 * v)), Math.sin(a) * r + r * .32 + Math.max(0, v) ** 8 * r * .34]; };
    this.patch({ w: 4 * r, h: 2 * r, nu, nv, density, color, hint: p => [p[0] - x, p[1] - y - r * .3, p[2] - z], at: (u, v) => { const [q, h] = profile(v); return [x + Math.cos(u * 6.28318531) * q, y + h, z + Math.sin(u * 6.28318531) * q]; } });
  }
  // Wall seen from its front (U × up points to the viewer), with arched openings.
  wall({ o, U, length, h, th = .6, color, holes = [], soffit = color, back = color, top = color, ends = true, density, ring }) {
    const N = cross(U, Y), at = (s, t, d = 0) => add(add(add(o, U, s), Y, t), N, -d), c = linear(color);
    const arches = holes.map(hole => ({ ...hole, base: hole.base || 0, line: hole.line || archOutline(hole.w, hole.h, hole) })).sort((a, b) => a.c - b.c);
    const half = (arch, y) => { const line = arch.line, m = (line.length - 1) / 2; y -= arch.base; for (let i = 0; i < m; i++) if (y <= line[i + 1][1] + 1e-6) { const [x0, y0] = line[i], [x1, y1] = line[i + 1]; return -(x0 + (x1 - x0) * (y1 - y0 < 1e-7 ? 1 : Math.max(0, (y - y0) / (y1 - y0)))); } return 0; };
    const levels = [...new Set([0, h, ...arches.flatMap(a => a.line.map(p => +(p[1] + a.base).toFixed(5)))])].sort((a, b) => a - b);
    for (const [depth, normal, shade] of back ? [[0, N, c], [th, N.map(v => -v), linear(back)]] : [[0, N, c]]) {
      const chart = this.chart(length, h, density);
      for (let i = 0; i < levels.length - 1; i++) {
        const y0 = levels[i], y1 = levels[i + 1]; let s0 = 0, s1 = 0;
        const strip = (e0, e1) => { if (e0 - s0 > 1e-4 || e1 - s1 > 1e-4) { const q = [[s0, y0], [e0, y0], [e1, y1], [s1, y1]]; this.face(chart, q.map(([s, t]) => at(s, t, depth)), q, Array(4).fill(normal), Array(4).fill(shade)); } };
        for (const a of arches) { if (y0 < a.base - 1e-4 || y1 > a.base + a.h + 1e-4) continue; const w0 = half(a, y0), w1 = half(a, y1); strip(a.c - w0, a.c - w1); s0 = a.c + w0; s1 = a.c + w1; }
        strip(length, length);
      }
    }
    for (const a of arches) {
      const line = a.line.map(([x, y]) => [a.c + x, a.base + y]), dirs = line.slice(1).map((p, i) => { const l = Math.hypot(p[0] - line[i][0], p[1] - line[i][1]); return [(p[1] - line[i][1]) / l, -(p[0] - line[i][0]) / l, l]; });
      const total = dirs.reduce((sum, d) => sum + d[2], 0), chart = this.chart(total, th, density), sc = linear(soffit); let run = 0;
      const join = (i, own) => { const p = dirs[i - 1], q = dirs[i]; if (!p || !q || p[0] * q[0] + p[1] * q[1] < .8) return dirs[own]; const l = Math.hypot(p[0] + q[0], p[1] + q[1]); return [(p[0] + q[0]) / l, (p[1] + q[1]) / l]; };
      const world = d => add([U[0] * d[0], 0, U[2] * d[0]], Y, d[1]);
      dirs.forEach((d, i) => { const n0 = world(join(i, i)), n1 = world(join(i + 1, i)); this.face(chart, [at(...line[i]), at(...line[i + 1]), at(...line[i + 1], th), at(...line[i], th)], [[run, 0], [run + d[2], 0], [run + d[2], th], [run, th]], [n0, n1, n1, n0], [sc, sc, sc, sc]); run += d[2]; });
      const band = a.ring || ring; if (band) this.voussoirs(line, dirs, band, at, N);
    }
    if (top) this.quad(at(0, h), U.map(v => v * length), N.map(v => -v * th), top, { density, normal: Y });
    if (ends) { this.quad(at(0, 0, th), N.map(v => v * th), [0, h, 0], color, { density, normal: U.map(v => -v) }); this.quad(at(length, 0), N.map(v => -v * th), [0, h, 0], color, { density, normal: U }); }
  }
  // Alternating painted stones around an arch.
  voussoirs(line, dirs, { width, colors, count = 17 }, at, N) {
    const start = 1, end = line.length - 2, stops = [0]; for (let i = start; i < end; i++) stops.push(stops.at(-1) + dirs[i][2]);
    const total = stops.at(-1), sample = l => { let i = 0; while (i < stops.length - 2 && stops[i + 1] < l - 1e-9) i++; const f = (l - stops[i]) / (stops[i + 1] - stops[i]), a = line[start + i], b = line[start + i + 1], m = (stops.length - 1) / 2; let n = dirs[start + i]; if (Math.abs(l - total / 2) < 1e-6) { const p = dirs[start + m - 1], k = 1 / Math.max(.5, p[1] === undefined ? 1 : -p[1]); n = [0, -Math.min(k, 1.6)]; } return [[a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], [-n[0], -n[1]]]; };
    const chart = this.chart(total, width);
    for (let k = 0; k < count; k++) { const c = linear(colors[k % colors.length]); for (let j = 0; j < 4; j++) { const l0 = total * (k + j / 4) / count, l1 = total * (k + (j + 1) / 4) / count, [p0, n0] = sample(l0), [p1, n1] = sample(l1), out = (p, n) => [p[0] + n[0] * width, p[1] + n[1] * width]; this.face(chart, [at(...p0, -.03), at(...p1, -.03), at(...out(p1, n1), -.03), at(...out(p0, n0), -.03)], [[l0, 0], [l1, 0], [l1, width], [l0, width]], Array(4).fill(N), Array(4).fill(c)); } }
  }
  merlons(o, U, length, color, { step = .92, th = .34, size = 1 } = {}) {
    const N = cross(U, Y), count = Math.round(length / step), gap = length / count;
    for (let i = 0; i < count; i++) for (const [w, y, h] of [[.7, 0, .3], [.44, .3, .28], [.18, .58, .26]]) {
      const s = i * gap + gap * (1 - w) / 2, p = add(add(o, U, s), Y, y * size), W = U.map(v => v * gap * w), D = N.map(v => -v * th), H = [0, h * size, 0], q = { density: 2.5 };
      this.quad(p, W, H, color, q); this.quad(add(add(p, W), D), W.map(v => -v), H, color, q); this.quad(add(p, D), N.map(v => v * th), H, color, q); this.quad(add(p, W), D, H, color, q); this.quad(add(p, H), W, D, color, { ...q, normal: Y });
    }
  }
  window(o, U, w, h, tint = 0) { const N = cross(U, Y); this.windows.push({ o: add(o, N, .03), U, w, h, tint }); }
  lamp(p, i = 1, { r = .22, fixture = null } = {}) { this.lamps.push({ p, i, r }); if (fixture) this.fixtures.push({ p, kind: fixture, i }); }

  // Pack charts in shelves, tallest first. Deterministic by construction.
  build() {
    const pad = 2, W = this.width;
    for (const c of this.charts) { c.tw = Math.min(W, Math.max(2, Math.ceil(c.w * c.density)) + 1 + pad * 2); c.th = Math.max(2, Math.ceil(c.h * c.density)) + 1 + pad * 2; if (c.w * c.density + 5 > W) throw new Error('Chart is wider than the atlas'); }
    let x = 0, y = 0, shelf = 0;
    for (const c of [...this.charts].sort((a, b) => b.th - a.th || b.tw - a.tw || a.order - b.order)) { if (x + c.tw > W) { x = 0; y += shelf; shelf = 0; } c.px = x; c.py = y; x += c.tw; shelf = Math.max(shelf, c.th); }
    const H = Math.ceil((y + shelf) / 16) * 16, zones = new Map();
    for (const c of this.charts) {
      if (!zones.has(c.zone)) zones.set(c.zone, { id: c.zone, position: [], normal: [], color: [], uv: [], index: [] });
      const z = zones.get(c.zone), base = z.position.length / 3;
      for (const v of c.p) z.position.push(v); for (const v of c.n) z.normal.push(v); for (const v of c.c) z.color.push(v);
      c.uv = []; for (let i = 0; i < c.st.length; i += 2) c.uv.push((c.px + pad + .5 + c.st[i] / c.w * (c.tw - pad * 2 - 1)) / W, (c.py + pad + .5 + c.st[i + 1] / c.h * (c.th - pad * 2 - 1)) / H);
      for (const v of c.uv) z.uv.push(v); for (const i of c.ix) z.index.push(i + base);
    }
    return { width: W, height: H, zones: [...zones.values()], charts: this.charts, lamps: this.lamps, windows: this.windows, fixtures: this.fixtures };
  }
}
