// Weaves the Sadu rug as a grid of knots. No Three.js here: it returns palette indexes.
export const WIDE = 132, FIELD = 38, KNOTS = 44;
export const YARN = ['#b4161c', '#5e0a0f', '#1d1112', '#f3e2d0', '#e2662c'];
const R = 0, D = 1, K = 2, W = 3, O = 4;
const wrap = (v, n) => ((v % n) + n) % n;
const teeth = (n, a, b) => (u, y, w) => { const m = wrap(y, n), t = m < n / 2 ? m : n - 1 - m; return u * (n / 2 / w) <= t ? a : b; };
const gem = (n, a, b, c) => (u, y, w) => { const v = Math.abs(u - (w - 1) / 2) / (w / 2) + Math.abs(wrap(y, n) - (n - 1) / 2) / (n / 2); const core = Math.abs(u - (w - 1) / 2) < w * .11 && Math.abs(wrap(y, n) - (n - 1) / 2) < n * .11; return core ? c : v < .62 ? b : v < .95 ? a : b; };
const bars = (n, a, b) => (u, y) => wrap(y, n) < n / 2 ? a : b;

export function weave(rows, panels, seed = 7) {
  const g = new Uint8Array(WIDE * rows), put = (x, y, c) => { if (x >= 0 && x < WIDE && y >= 0 && y < rows) g[y * WIDE + x] = c; };
  let x = 0;
  for (const [w, paint] of [[2, () => K], [7, teeth(14, K, W)], [2, () => K], [2, () => O], [2, () => K], [3, bars(4, W, K)], [2, () => K], [13, gem(18, W, R, K)], [2, () => K], [1, () => W], [2, () => K]]) {
    for (let y = 0; y < rows; y++) for (let u = 0; u < w; u++) { const c = paint(u, y, w); put(x + u, y, c); put(WIDE - 1 - x - u, y, c); }
    x += w;
  }
  const inner = WIDE - FIELD * 2, middle = (inner - 1) / 2, field = (y, h, paint) => { for (let j = 0; j < h; j++) for (let i = 0; i < inner; i++) { const c = paint(i, j, h); if (c >= 0) put(FIELD + i, y + j, c); } };
  const edge = (j, h) => j < 2 || j >= h - 2 ? K : j < 4 || j >= h - 4 ? W : -1;
  const framed = paint => (i, j, h) => { const e = edge(j, h); return e >= 0 ? e : paint(i, j - 4, h - 8); };
  const motifs = [
    [26, framed((i, j, h) => gem(16, W, D, O)(j, i - middle + 7.5, h))],
    [44, (i, j) => { const row = Math.floor((j - 4) / 12), a = wrap(i - (row % 2 ? 7 : 1), 13), b = wrap(j - 4, 12); return j < 4 || j > 39 || a > 6 || b > 3 ? R : b === 0 || b === 3 ? (a > 0 && a < 6 ? W : R) : (a === 0 || a === 6 || a === 1 || a === 5 ? W : O); }],
    [22, framed((i, j) => { const m = wrap(i, 14), t = m < 7 ? m : 13 - m; return j <= t * 2 ? O : j - 3 <= t * 2 ? K : D; })],
    [66, (i, j, h) => { const v = Math.floor(Math.abs(i - middle) / 2) * 2 / 25 + Math.floor(Math.abs(j - h / 2 + .5) / 2) * 2 / 30; return v < .16 ? O : v < .3 ? K : v < .46 ? W : v < .6 ? D : v < .74 ? K : v < .86 ? W : v < .95 ? K : R; }],
    [22, framed((i, j) => wrap(i + j, 14) < 4 ? W : wrap(i + j, 14) < 7 ? K : R)],
    [36, (i, j) => { const m = wrap(i, 14) - 6.5, t = Math.abs(m); return j > 8 && j < 27 && t < (27 - j) / 2.9 ? j < 12 ? W : K : R; }],
    [26, framed((i, j, h) => gem(20, K, R, W)(j, i - middle + 9.5, h))],
    [52, (i, j, h) => { const m = wrap(i, 28), a = Math.abs(m - 13.5), b = Math.floor(Math.abs(j - h / 2 + .5) / 2) * 2; if (b > 22) return R; const edge = 2 + b * .5; return a < edge - 3.4 ? (b > 14 ? O : D) : a < edge - 1.2 ? K : a < edge + 1 ? W : R; }],
  ];
  const blocks = panels.map(p => ({ ...p, from: Math.round(p.at * KNOTS), size: p.lines.reduce((s, l) => s + l.rows, 12) })).sort((a, b) => a.from - b.from);
  for (let y = 0; y < 9; y++) for (let i = 0; i < WIDE; i++) put(i, y, y % 4 < 2 ? K : W);
  let y = 12, n = seed % motifs.length;
  while (y < rows) {
    const next = blocks[0];
    if (next && y >= next.from) { let at = y + next.size - 6; for (const line of next.lines) { stamp(line, at - line.rows / 2); at -= line.rows; } y += next.size; blocks.shift(); n = 0; continue; }
    const [h, paint] = motifs[n++ % motifs.length]; field(y, h, paint); y += h;
  }
  // `line.mask(width, height)` returns the alpha of the word, drawn four times larger.
  function stamp(line, mid) { const h = line.rows * 2, w = inner - 4, a = line.mask(w * 4, h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let sum = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) sum += a[(j * 4 + v) * w * 4 + i * 4 + u]; if (sum > 16 * 255 * .42) put(FIELD + 2 + i, Math.round(mid + h / 2 - j), W); } }
  return g;
}

// Spiral cross-section of the part that is still rolled up: [ahead, up, normalAhead, normalUp, used].
export function rollProfile(radius, length, { thickness = .035, steps = 150 } = {}) {
  const out = []; let angle = 0, s = 0; const step = length / steps;
  for (let i = 0; i <= steps; i++) { const r = Math.max(.05, radius - thickness * angle / 6.28318); out.push([Math.sin(angle) * r, radius - Math.cos(angle) * r, Math.sin(angle), -Math.cos(angle), s]); angle += step / r; s += step; }
  return out;
}
