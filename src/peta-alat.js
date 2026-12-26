// What every pixel map shares: bumping into things, finding the way, and painting the ground once.
// A map gives its own things, walls and layers of ground; see kampung-peta.js and istana-peta.js.

export function acak(seed) { return () => { seed = Math.imul(seed ^ seed >>> 15, 1 | seed); seed ^= seed + Math.imul(seed ^ seed >>> 7, 61 | seed); return ((seed ^ seed >>> 14) >>> 0) / 4294967296; }; }
function riak(w, h, cell, seed) { // smooth noise between -1 and 1
  const r = acak(seed), gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = Float32Array.from({ length: gw * gh }, () => r() * 2 - 1), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const v = y / cell, j = v | 0, b = v - j, fy = b * b * (3 - 2 * b); for (let x = 0; x < w; x++) { const u = x / cell, i = u | 0, a = u - i, fx = a * a * (3 - 2 * a), k = j * gw + i; out[y * w + x] = (g[k] * (1 - fx) + g[k + 1] * fx) * (1 - fy) + (g[k + gw] * (1 - fx) + g[k + gw + 1] * fx) * fy; } }
  return out;
}

const teduh = (ctx, x, y, w, h, r) => { x = Math.round(x); y = Math.round(y); r = Math.min(r, h / 2); for (let j = 0; j < h; j++) { const d = Math.max(0, r - Math.min(j + .5, h - j - .5)), s = Math.round((r - Math.sqrt(Math.max(0, r * r - d * d))) * 1.6); ctx.fillRect(x + s, y + j, w - 2 * s, 1); } }; // a shadow with worn corners

export function oval(ctx, x, y, rx, ry) { // an ellipse in whole pixels
  x = Math.round(x); y = Math.round(y); for (let j = -ry; j < ry; j++) { const s = Math.round(rx * Math.sqrt(1 - ((j + .5) / ry) ** 2)); if (s > 0) ctx.fillRect(x - s, y + j, s * 2, 1); }
}

/** Gives every thing its size and sorts from far to near. Things are written as they stand: (x, y) is the middle of the bottom edge. */
export function susun(benda, TEMPAT) {
  for (const b of benda) { const [, , w, h] = TEMPAT[b.nama]; b.w = w; b.h = h; b.urut = b.lantai ?? b.y; }
  return benda.sort((a, b) => a.urut - b.urut);
}

export const SEL = 8;
/**
 * DUNIA: size of the map. BENDA: things from susun(). KAKI: per kind of thing its boxes [left, top, right, bottom] seen from its feet.
 * TEMBOK: more boxes, in map pixels. Returns terhalang(x, y) and jalan(from, to).
 */
export function buatJalan({ DUNIA, BENDA, KAKI, TEMBOK }) {
  const KOLOM = Math.ceil(DUNIA.w / SEL), BARIS = Math.ceil(DUNIA.h / SEL);
  const tembok = [...BENDA.flatMap(b => (KAKI[b.nama] || []).map(([a, t, c, d]) => b.balik ? [b.x - c, b.y + t, b.x - a, b.y + d] : [b.x + a, b.y + t, b.x + c, b.y + d])), ...TEMBOK];
  const terhalang = (x, y, rx = 9, ry = 4) => tembok.some(([a, t, c, d]) => x + rx > a && x - rx < c && y + 1 > t && y - ry < d);
  const sel = new Uint8Array(KOLOM * BARIS);
  for (let j = 0; j < BARIS; j++) for (let i = 0; i < KOLOM; i++) sel[j * KOLOM + i] = terhalang(i * SEL + 4, j * SEL + 4, 11, 6) ? 1 : 0;

  function selBebas(x, y) {
    let i = Math.min(KOLOM - 1, Math.max(0, x / SEL | 0)), j = Math.min(BARIS - 1, Math.max(0, y / SEL | 0));
    if (!sel[j * KOLOM + i]) return j * KOLOM + i;
    for (let r = 1; r < 26; r++) { let best = -1, near = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= KOLOM || v >= BARIS || sel[v * KOLOM + u]) continue; const d = a * a + b * b; if (d < near) { near = d; best = v * KOLOM + u; } } if (best >= 0) return best; }
    return -1;
  }

  const biaya = new Float32Array(KOLOM * BARIS), dari = new Int32Array(KOLOM * BARIS), tanda = new Int32Array(KOLOM * BARIS); let putaran = 0;
  /** The shortest way between two points, as a list of corners. Empty when there is none. */
  function jalan(x0, y0, x1, y1) {
    const a = selBebas(x0, y0), b = selBebas(x1, y1); if (a < 0 || b < 0) return []; putaran++;
    const tu = b % KOLOM, tv = b / KOLOM | 0, kira = c => { const dx = Math.abs(c % KOLOM - tu), dy = Math.abs((c / KOLOM | 0) - tv); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
    const heap = [[kira(a), a]], push = e => { let i = heap.push(e) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top[1]; };
    biaya[a] = 0; dari[a] = -1; tanda[a] = putaran; let ada = false;
    while (heap.length) {
      const c = pop(); if (c === b) { ada = true; break; } const u = c % KOLOM, v = c / KOLOM | 0;
      for (let k = 0; k < 8; k++) {
        const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], p = u + dx, q = v + dy, n = q * KOLOM + p; if (p < 0 || q < 0 || p >= KOLOM || q >= BARIS || sel[n]) continue;
        if (k > 3 && (sel[v * KOLOM + p] || sel[q * KOLOM + u])) continue;
        const g = biaya[c] + (k > 3 ? 1.414 : 1); if (tanda[n] === putaran && biaya[n] <= g) continue; tanda[n] = putaran; biaya[n] = g; dari[n] = c; push([g + kira(n), n]);
      }
    }
    if (!ada) return [];
    const raw = []; for (let c = b; c >= 0; c = dari[c]) raw.push([c % KOLOM * SEL + 4, (c / KOLOM | 0) * SEL + 4]); raw.reverse();
    // Pull the string tight, so nobody walks in stairs
    const lurus = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5); for (let i = 1; i < n; i++) if (terhalang(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, 10, 5)) return false; return true; };
    const out = []; let i = 0; while (i < raw.length - 1) { let j = Math.min(raw.length - 1, i + 40); while (j > i + 1 && !lurus(raw[i], raw[j])) j--; out.push(raw[j]); i = j; }
    if (!sel[(y1 / SEL | 0) * KOLOM + (x1 / SEL | 0)] && out.length) out[out.length - 1] = [x1, y1];
    return out;
  }
  return { terhalang, jalan };
}

/**
 * Paints the whole ground once; the game only ever copies from it. LAPIS: layers from below to above, { ubin, goyang, tepi, rumput, tebal, tebing, gambar(path) }.
 * TAJUK: per kind of thing its shade, [half width, half height] or { kotak | oval: [...], gelap }; false for none. HIAS: what is painted on top of the layers.
 */
export function lukisTanah(atlas, { DUNIA, TANAH, BENDA, KAKI, LAPIS, TAJUK, GESER = {}, HIAS, RUMPUT }) {
  const w = DUNIA.w, h = DUNIA.h + DUNIA.lebih, kanvas = document.createElement('canvas'); kanvas.width = w; kanvas.height = h; const ctx = kanvas.getContext('2d');
  const potong = nama => { const [x, y, a, b] = TANAH[nama], c = document.createElement('canvas'); c.width = a; c.height = b; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(atlas, -x, -y); return { w: a, h: b, c, px: new Uint32Array(k.getImageData(0, 0, a, b).data.buffer) }; };
  const ubin = Object.fromEntries(Object.keys(TANAH).map(n => [n, potong(n)])), gambar = ctx.createImageData(w, h), px = new Uint32Array(gambar.data.buffer);
  const n1 = riak(w, h, 13, 5), n2 = riak(w, h, 5, 9), n3 = riak(w, h, 13, 77), n4 = riak(w, h, 46, 21), warna = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
  // Grass: two shifts of the same meadow, joined along a wandering line, so the flowers never line up
  const g = ubin.rumput; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = n4[y * w + x] > .08 ? 1 : 0; px[y * w + x] = g.px[(y + s * 131) % g.h * g.w + (x + s * 83) % g.w]; }
  const bentuk = document.createElement('canvas'); bentuk.width = w; bentuk.height = h; const d = bentuk.getContext('2d', { willReadFrequently: true });
  for (const l of LAPIS) {
    d.clearRect(0, 0, w, h); d.beginPath(); l.gambar(d); d.fill(); const src = new Uint32Array(d.getImageData(0, 0, w, h).data.buffer), ada = new Uint8Array(w * h), t = ubin[l.ubin], tepi = warna(l.tepi), tebal = l.tebal || 2, tebing = l.tebing && ubin[l.tebing];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, u = Math.min(w - 1, Math.max(0, Math.round(x + n1[i] * l.goyang + n2[i] * l.goyang * .35))), v = Math.min(h - 1, Math.max(0, Math.round(y + n3[i] * l.goyang + n2[i] * l.goyang * .35))); ada[i] = src[v * w + u] >>> 24 > 127 ? 1 : 0; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (ada[i]) { px[i] = t.px[y % t.h * t.w + x % t.w]; continue; }
      if ((x >= tebal && ada[i - tebal]) || (x < w - tebal && ada[i + tebal]) || (y >= tebal && ada[i - tebal * w]) || (y < h - tebal && ada[i + tebal * w])) px[i] = tebing ? tebing.px[(y + 40) % tebing.h * tebing.w + x % tebing.w] : tepi;
    }
    if (tebing) for (let i = w; i < w * h - w; i++) if (ada[i] && !ada[i - w]) { px[i] = tepi; px[i - w] = tepi; } // the bank throws a line of shade on the water
  }
  ctx.putImageData(gambar, 0, 0);
  HIAS?.(ctx, ubin);
  // Tufts of grass over the edges of the paths
  const r = acak(31), hijau = RUMPUT, tumbuh = new Set(LAPIS.filter(l => l.rumput).map(l => warna(l.tepi)));
  for (let n = 0; n < 2600; n++) { const x = 4 + r() * (w - 8) | 0, y = 6 + r() * (h - 8) | 0, i = y * w + x, a = px[i], b = px[i - 5 * w]; if (a === b) continue; if (!tumbuh.has(a) && !tumbuh.has(b)) continue; for (let q = -3; q <= 3; q++) { const t = 2 + r() * 4 | 0; ctx.fillStyle = hijau[r() * 4 | 0]; ctx.fillRect(x + q, y - t, 1, t); } }
  // Shade on the ground, falling to the lower right like the light in the pictures
  for (const b of BENDA) {
    const alas = TAJUK[b.nama]; if (alas === false) continue;
    if (Array.isArray(alas)) { ctx.fillStyle = 'rgba(38,26,40,.26)'; oval(ctx, b.x + (GESER[b.nama] || 0) * (b.balik ? -1 : 1) + alas[0] * .14, b.y - alas[1] * .3, alas[0], alas[1]); continue; }
    if (alas) { ctx.fillStyle = `rgba(38,26,40,${alas.gelap || .26})`; if (alas.oval) oval(ctx, b.x + alas.oval[0], b.y + alas.oval[1], alas.oval[2], alas.oval[3]); else teduh(ctx, b.x + alas.kotak[0], b.y + alas.kotak[1], ...alas.kotak.slice(2)); continue; }
    for (const [a, t, c, e] of KAKI[b.nama] || []) { ctx.fillStyle = 'rgba(38,26,40,.3)'; teduh(ctx, b.x + (b.balik ? -c : a) + 1, b.y + t + 6, c - a + 10, e - t + 1, 9); }
  }
  return kanvas;
}
