// Beadwork in motion. `rangkai` lets a drawing grow bead by bead out of its own picture, so no colour appears that is not in it.
// The rest draws threads of real beads: hanging, breaking, and running down a page.
const SHEET = '/assets/lamiang/manik.webp';
// Where each bead lies in the picture, and how wide it is. All are 80 high and lie with their hole along the thread.
const TEMPAT = [[0, 78], [82, 76], [162, 78], [244, 79], [327, 80], [411, 81], [496, 79], [579, 78], [661, 231], [896, 80], [980, 79], [1063, 79], [1146, 60]];
export const MANIK = Object.fromEntries(['merah', 'kuning', 'hijau', 'putih', 'hitam', 'titik', 'garis', 'bunga', 'lamiang', 'kembang-merah', 'kembang-putih', 'kembang-kuning', 'giring'].map((name, i) => [name, i]));
const { merah: M, kuning: K, hijau: H, putih: P, hitam: T, titik, garis, bunga, lamiang } = MANIK;

let gambar = null;
/** The picture with all loose beads; everything that draws a thread waits for it. */
export const lembar = () => gambar ||= (async () => { const image = new Image(); image.src = SHEET; await image.decode(); const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; canvas.getContext('2d').drawImage(image, 0, 0); return canvas; })();
/** Room a bead takes on its thread when it is `size` high. */
export const panjang = (kind, size) => TEMPAT[kind][1] / 80 * size;
export function butir(pen, sheet, kind, x, y, turn, size, alpha = 1) {
  const [left, wide] = TEMPAT[kind], w = wide / 80 * size, c = Math.cos(turn), s = Math.sin(turn), m = pen.getTransform(); pen.globalAlpha = alpha;
  pen.transform(c, s, -s, c, x, y); pen.drawImage(sheet, left, 0, wide, 80, -w / 2, -size / 2, w, size); pen.setTransform(m); pen.globalAlpha = 1;
}
// How the beads follow one another: a short count in the five colours, a patterned bead now and then, and after a long while a lamiang.
const HITUNG = [M, M, M, K, T, P, T, K, M, M, M, K, H, K];
/** What the bead number `i` of a long thread is, and how large it is next to an ordinary one. */
export function urut(i) {
  const at = i % 86; if (at === 43) return [lamiang, 1.5]; if (at === 42 || at === 44) return [K, 1.12]; if (at === 41 || at === 45) return [T, 1];
  const turn = i % 28; if (turn === 14) return [[titik, garis, bunga][Math.floor(i / 28) % 3], 1.62]; if (turn === 13 || turn === 15) return [K, 1.1]; return [HITUNG[i % 14], 1];
}

const lunak = t => 1 - (1 - t) ** 3;
// How finely beads are drawn. A phone that keeps missing frames gets a coarser drawing for as long as it does: five good frames
// make up for one slow one. What stays on the page never gets coarser than one and a half.
let lambat = 0; const halus = (least = 1) => Math.min(lambat > 12 ? least : 2, devicePixelRatio || 1), catat = ms => { if (ms < 400) lambat = ms > 45 ? Math.min(20, lambat + 1) : Math.max(0, lambat - .2); };
/** The picture of an `<img>`, unpacked beside the page instead of while it scrolls. Where that is not possible, the image itself. */
const lepas = async image => { try { const answer = await fetch(image.currentSrc || image.src); if (!answer.ok) return image; return await createImageBitmap(await answer.blob()); } catch { return image; } };
/**
 * A drawing is strung bead by bead: row after row, each one from the other side, from its foot upwards. What hangs is strung
 * from the top. A bead comes down a few pixels into its own place and then never moves again.
 */
export async function rangkai(holder, image, duration = 1700) {
  const done = () => { holder.classList.add('jadi'); image.style.opacity = ''; };
  try { if (!image.complete || !image.naturalWidth) await image.decode(); } catch { done(); return; }
  const parts = [...holder.querySelectorAll('.lm-dalam img')]; parts.forEach(part => { part.loading = 'eager'; }); if (parts.length) await Promise.race([Promise.all(parts.map(part => part.decode().catch(() => {}))), new Promise(end => setTimeout(end, 2500))]);
  const [picture, ...loose] = await Promise.all([image, ...parts].map(lepas));
  const w = holder.offsetWidth, h = holder.offsetHeight, piece = holder.closest('.k')?.style; if (!w || !h) { done(); return; }
  // A loose part may lie turned or flattened, and stick out above the drawing, like the lid of a jar.
  const placed = parts.map((part, i) => { const style = getComputedStyle(part), [ox, oy] = style.transformOrigin.split(' ').map(parseFloat); return { part, picture: loose[i], matrix: new DOMMatrix(style.transform === 'none' ? undefined : style.transform), x: part.offsetLeft, y: part.offsetTop, ox, oy }; });
  const over = Math.max(0, ...placed.map(({ part, matrix, y, oy }) => Math.ceil(-(y + oy + matrix.f + Math.min(-oy * matrix.d, (part.offsetHeight - oy) * matrix.d))))), hangs = piece && !piece.getPropertyValue('--b') && piece.getPropertyValue('--t'), scale = halus(), cell = Math.max(5, Math.min(13, Math.round(Math.sqrt(w * h / 1300)))) * scale, W = Math.round(w * scale), HH = Math.round((h + over) * scale), cols = Math.ceil(W / cell), rows = Math.ceil(HH / cell);
  const sheet = (width, height) => { const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(width)); canvas.height = Math.max(1, Math.round(height)); return canvas; };
  // Wide strips reach past the page on both sides, and what nobody sees is not strung.
  let from = 0, to = cols; const frame = holder.closest('.gl')?.getBoundingClientRect(), box = holder.getBoundingClientRect();
  if (frame && box.width && !piece?.getPropertyValue('--putar')) { const k = w * scale / box.width / cell, a = Math.max(0, Math.floor((frame.left - box.left - 34) * k)), z = Math.min(cols, Math.ceil((frame.right - box.left + 34) * k)), flip = holder.closest('.k-cermin'); if (z > a) [from, to] = flip ? [cols - z, Math.min(cols, cols - a + 1)] : [a, z]; }
  const left = from * cell, wide = Math.min(W - left, (to - from) * cell);
  // The whole drawing with its loose parts where they lie now, and which places of it have a bead at all.
  const whole = sheet(wide, HH), all = whole.getContext('2d'); all.setTransform(scale, 0, 0, scale, -left, over * scale); all.drawImage(picture, 0, 0, w, h);
  for (const { part, picture, matrix, x, y, ox, oy } of placed) { all.save(); all.translate(x + ox, y + oy); all.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f); all.drawImage(picture, -ox, -oy, part.offsetWidth, part.offsetHeight); all.restore(); }
  for (const one of [picture, ...loose]) one.close?.();
  const small = sheet(to - from, rows), look = small.getContext('2d', { willReadFrequently: true }); look.drawImage(whole, 0, 0, wide / cell, HH / cell); const seen = look.getImageData(0, 0, small.width, rows).data;
  // Beads in flight are drawn small: a bead is `one` pixels wide there.
  const one = cell / scale, round = sheet(wide / scale, HH / scale), pen = round.getContext('2d'), dot = sheet(one, one), d = dot.getContext('2d'); d.arc(one / 2, one / 2, one * .54, 0, 7); d.fill(); pen.drawImage(whole, 0, 0, round.width, round.height); pen.globalCompositeOperation = 'destination-in'; pen.fillStyle = pen.createPattern(dot, 'repeat'); pen.fillRect(0, 0, round.width, round.height);
  const FALL = 300, BATCH = 90, drop = Math.min(15, 5 + h * .05), span = Math.max(200, duration - FALL), beads = [];
  for (let r = 0; r < rows; r++) for (let c = from; c < to; c++) { if (seen[(r * small.width + c - from) * 4 + 3] < 7) continue; const row = hangs ? r : rows - 1 - r, along = (row % 2 ? c : cols - 1 - c) / cols; beads.push([((row + along * 3.4 + ((c * 7 + r * 13) % 11) / 9) / (rows + 4.6)) * span, c - from, r]); }
  beads.sort((a, b) => a[0] - b[0]);
  // What has landed stays on `rest`, which is only touched now and then. What still falls is on `air`: a low strip that travels with it.
  const lay = (canvas, top) => { canvas.className = 'lm-tenaga'; canvas.style.cssText = `left:${left / scale}px;top:${top}px`; holder.append(canvas); return canvas.getContext('2d'); };
  const rest = lay(sheet(wide, HH), -over), strip = Math.min(rows, Math.ceil((FALL + BATCH * 2) / span * (rows + 4.6) + 6)), air = lay(sheet(wide / scale, strip * one + drop), -over); rest.canvas.style.width = `${wide / scale}px`; rest.canvas.style.height = `${HH / scale}px`; holder.dataset.mulai = '';
  let first = 0, last = 0, since = 0, put = 0, before = 0;
  await new Promise(end => {
    const step = now => {
      since ||= now; if (before) catat(now - before); before = now; const t = now - since; while (last < beads.length && beads[last][0] <= t) last++;
      if (t - put >= BATCH || last === beads.length && beads[last - 1]?.[0] + FALL <= t) { put = t; while (first < last && beads[first][0] + FALL <= t) { const [, x, y] = beads[first++]; rest.drawImage(whole, x * cell, y * cell, cell, cell, x * cell, y * cell, cell, cell); } }
      let top = rows; for (let i = first; i < last; i++) top = Math.min(top, beads[i][2]); top = Math.max(0, Math.min(top, rows - strip));
      air.clearRect(0, 0, air.canvas.width, air.canvas.height); air.canvas.style.transform = `translateY(${top * one - drop}px)`;
      for (let i = first; i < last; i++) { const [at, x, y] = beads[i], p = Math.min(1, (t - at) / FALL); air.globalAlpha = Math.min(1, p * 2.6); air.drawImage(round, x * one, y * one, one, one, x * one, (y - top) * one + lunak(p) * drop, one, one); }
      if (first < beads.length && holder.isConnected) requestAnimationFrame(step); else end();
    }; requestAnimationFrame(step);
  });
  done(); requestAnimationFrame(() => requestAnimationFrame(() => [rest, air].forEach(layer => layer.canvas.remove())));
}

/**
 * Threads that hang between two points until they are cut. Every bead is a point with weight; a cut thread swings down from
 * both ends, and the beads next to the cut fall off.
 */
export function benang(canvas, threads) {
  const pen = canvas.getContext('2d'); let width = 0, height = 0, scale = 1, ropes = [], sheet = null, running = 0, before = 0;
  const lay = () => {
    width = canvas.offsetWidth; height = canvas.offsetHeight; if (!width) return; scale = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
    ropes = threads().map(({ x0, x1, y, sag, size, beads }, n) => {
      // The thread is a parabola; its beads lie on it one after another, the same from both ends.
      const at = u => [x0 + (x1 - x0) * u, y + sag * 4 * u * (1 - u)], line = Array.from({ length: 401 }, (_, i) => at(i / 400)), run = [0]; for (let i = 1; i < line.length; i++) run.push(run[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); const total = run.at(-1);
      // Strung from the middle to both sides, so that the two halves are alike.
      const half = []; let used = 0, i = 0; while (used < total / 2) { const [kind, big] = beads(i), wide = panjang(kind, size * big) * .985; half.push([kind, big, i ? used + wide / 2 : 0]); used += i ? wide : wide / 2; i++; } const list = [...half.slice(1).reverse().map(([kind, big, s]) => [kind, big, total / 2 - s]), ...half.map(([kind, big, s]) => [kind, big, total / 2 + s])];
      const points = list.map(([kind, big, s]) => { const want = Math.max(0, Math.min(total, s)); let j = run.findIndex(v => v >= want); j = Math.max(1, j); const f = (want - run[j - 1]) / (run[j] - run[j - 1] || 1), x = line[j - 1][0] + (line[j][0] - line[j - 1][0]) * f, y = line[j - 1][1] + (line[j][1] - line[j - 1][1]) * f; return { kind, big, x, y, px: x, py: y, free: false, turn: 0, spin: 0 }; });
      return { points, size, cut: false, gap: points.map((p, i) => i ? Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) : 0), n, links: points.map((_, i) => i > 0) };
    }); draw();
  };
  const draw = () => {
    if (!sheet || !width) return; pen.setTransform(scale, 0, 0, scale, 0, 0); pen.clearRect(0, 0, width, height);
    for (const rope of ropes) {
      const { points, links, size } = rope; pen.strokeStyle = '#d9b25a'; pen.lineWidth = Math.max(1, size * .13); pen.beginPath(); points.forEach((p, i) => { if (links[i]) { pen.moveTo(points[i - 1].x, points[i - 1].y); pen.lineTo(p.x, p.y); } }); pen.stroke();
      points.forEach((p, i) => { const a = points[links[i] ? i - 1 : i], b = points[links[i + 1] ? i + 1 : i]; if (!p.free && a !== b) p.turn = Math.atan2(b.y - a.y, b.x - a.x); if (p.y < height + 40) butir(pen, sheet, p.kind, p.x, p.y, p.kind >= MANIK['kembang-merah'] && !p.free ? p.turn * .5 : p.turn, size * p.big); });
    }
  };
  const step = now => {
    const dt = Math.min(1.6, (now - before) / 16.7); before = now; let busy = false;
    for (const rope of ropes) {
      if (!rope.cut) continue; busy = true; const { points, links, gap } = rope, g = rope.size * .06 * dt * dt;
      points.forEach((p, i) => { if (!p.free && (!i || i === points.length - 1)) return; const vx = (p.x - p.px) * (p.free ? .998 : .988), vy = (p.y - p.py) * (p.free ? .998 : .988); p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g; if (p.free) p.turn += p.spin * dt; });
      for (let k = 0; k < 14; k++) for (let i = 1; i < points.length; i++) { if (!links[i]) continue; const a = points[i - 1], b = points[i], x = b.x - a.x, y = b.y - a.y, long = Math.hypot(x, y) || 1, off = (long - gap[i]) / long, fa = i === 1 ? 0 : i === points.length - 1 ? 1 : .5; a.x += x * off * fa; a.y += y * off * fa; b.x -= x * off * (1 - fa); b.y -= y * off * (1 - fa); }
    }
    draw(); running = busy && canvas.isConnected ? requestAnimationFrame(step) : 0;
  };
  new ResizeObserver(() => { if (!ropes.some(rope => rope.cut)) lay(); }).observe(canvas); lay(); const siap = lembar().then(s => { sheet = s; draw(); }).catch(() => {});
  return {
    siap, pasang: () => { cancelAnimationFrame(running); running = 0; lay(); },
    /** Cuts thread `n` at `where` (0 to 1); `loose` beads on either side of the cut fall. */
    putus(n, where = .5, loose = 5) {
      const rope = ropes[n]; if (!rope || rope.cut) return; rope.cut = true; const { points, links } = rope, at = Math.round((points.length - 1) * where);
      for (let i = Math.max(1, at - loose); i <= Math.min(points.length - 2, at + loose); i++) { const p = points[i], side = (i - at) / loose || .1; links[i] = false; links[i + 1] = false; p.free = true; p.spin = ((i * 7) % 5 - 2) * .05; p.px = p.x - side * rope.size * .16 - ((i * 3) % 4 - 1.5) * .3; p.py = p.y + rope.size * (.12 + ((i * 5) % 7) * .035); }
      if (!running) { before = performance.now(); running = requestAnimationFrame(step); }
    },
  };
}

/** A smooth way through points. Every point is [x, y, dx, dy]: where the thread goes, and which way it runs there. Returns its places, a pixel or two apart. */
export function lintasan(points) {
  const out = []; let run = 0;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0, ax, ay] = points[i - 1], [x1, y1, bx, by] = points[i], pull = Math.hypot(x1 - x0, y1 - y0) * .5, many = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2.4));
    const c = [x0 + ax * pull, y0 + ay * pull], d = [x1 - bx * pull, y1 - by * pull];
    for (let n = out.length ? 1 : 0; n <= many; n++) { const t = n / many, u = 1 - t, x = u ** 3 * x0 + 3 * u * u * t * c[0] + 3 * u * t * t * d[0] + t ** 3 * x1, y = u ** 3 * y0 + 3 * u * u * t * c[1] + 3 * u * t * t * d[1] + t ** 3 * y1, last = out.at(-1); if (last) run += Math.hypot(x - last[0], y - last[1]); out.push([x, y, run]); }
  }
  return out;
}

/**
 * The thread that runs through the page. It lies in the page itself, on sheets that exist only near the screen, so it never
 * lags behind the scroll. `rute` returns the threads: { points or line, size, from, to }; the beads of each come down its line
 * while the reader moves from `from` to `to`.
 */
export function untaian(box, rute, diam) {
  const TILE = 420, REACH = 380, LAMA = 520, BATCH = 100, TALL = 460; let beads = [], lines = [], tiles = [], sheet = null, front = -1, width = 0, busy = 0, put = 0, flying = [];
  // Beads on their way are drawn on one low sheet that travels with them. Only what lies in its place goes onto the tiles.
  const air = document.createElement('canvas'), wet = air.getContext('2d'); air.className = 'lm-terbang'; air.width = air.height = 0; box.append(air);
  const near = new IntersectionObserver(list => list.forEach(e => { const tile = tiles.find(t => t.canvas === e.target); if (!tile) return; if (e.isIntersecting) { tile.on = true; size(tile); paint(tile); } else if (tile.on) { tile.on = false; tile.canvas.width = tile.canvas.height = 0; } }), { rootMargin: '420px 0px' });
  const size = tile => { tile.scale = halus(1.5); tile.canvas.width = Math.round(width * tile.scale); tile.canvas.height = Math.round(TILE * tile.scale); tile.pen = tile.canvas.getContext('2d'); tile.pen.setTransform(tile.scale, 0, 0, tile.scale, 0, -tile.y * tile.scale); };
  const build = () => {
    const high = box.offsetHeight; width = box.offsetWidth; if (!width || !high) return; const old = new Set(beads.filter(b => b.state).map(b => b.key)); beads = []; lines = []; flying = [];
    rute().forEach(({ points, line = lintasan(points), size, from, to }, n) => {
      const total = line.at(-1)?.[2] || 0; if (!total) return; lines.push({ line, size, from, to, total, shown: 0 });
      const list = []; let used = 0; for (let i = 0; used < total; i++) { const [kind, big] = urut(i), wide = panjang(kind, size * big) * .97; list.push([kind, big, used + wide / 2]); used += wide; }
      // The last bead ends where the line ends. A bead is waiting (0), on its way (1) or in its place (2).
      let j = 1; list.forEach(([kind, big, middle], i) => { const s = middle * total / used; while (j < line.length - 1 && line[j][2] < s) j++; const a = line[j - 1], b = line[j], f = (s - a[2]) / (b[2] - a[2] || 1), key = `${n}.${i}`; beads.push({ kind, size: size * big, x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, turn: Math.atan2(b[1] - a[1], b[0] - a[0]), line, j, s, at: from + (to - from) * s / total, state: old.has(key) ? 2 : 0, since: 0, key }); });
    });
    const need = Math.ceil(high / TILE); while (tiles.length < need) { const canvas = document.createElement('canvas'); canvas.width = canvas.height = 0; canvas.style.cssText = `top:${tiles.length * TILE}px;height:${TILE}px`; air.before(canvas); tiles.push({ canvas, y: tiles.length * TILE, on: false }); near.observe(canvas); } while (tiles.length > need) { const tile = tiles.pop(); near.unobserve(tile.canvas); tile.canvas.remove(); }
    air.width = Math.round(width); air.height = TALL; for (const tile of tiles) tile.beads = beads.filter(b => b.y > tile.y - 60 && b.y < tile.y + TILE + 60); const f = front; front = -1; move(f, true); for (const line of lines) line.shown = reach(line); for (const tile of tiles) if (tile.on) { size(tile); paint(tile); }
  };
  const reach = ({ from, to, total }) => total * (diam() ? 1 : Math.max(0, Math.min(1, (front + 70 - from) / (to - from || 1))));
  /** The bare thread between two lengths. */
  const bare = (pen, { line, size }, a, b, top, foot) => { if (b <= a) return; pen.strokeStyle = '#a77f3a'; pen.lineWidth = Math.max(1, size * .14); pen.beginPath(); let on = false; for (const [x, y, s] of line) { if (s > b) break; if (s < a - 4 || y < top - 30 || y > foot + 30) { on = false; continue; } on ? pen.lineTo(x, y) : pen.moveTo(x, y); on = true; } pen.stroke(); };
  const paint = tile => { if (!sheet || !tile.on) return; const { pen, y } = tile; pen.clearRect(0, y, width, TILE); for (const line of lines) bare(pen, line, 0, line.shown, y, y + TILE); for (const b of tile.beads) if (b.state > 1) butir(pen, sheet, b.kind, b.x, b.y, b.turn, b.size); };
  const settle = landed => { const on = tiles.filter(tile => tile.on); for (const line of lines) { const to = reach(line); if (to <= line.shown) continue; for (const tile of on) bare(tile.pen, line, line.shown, to, tile.y, tile.y + TILE); line.shown = to; } for (const b of landed) { b.state = 2; for (const tile of on) if (b.y > tile.y - 60 && b.y < tile.y + TILE + 60) butir(tile.pen, sheet, b.kind, b.x, b.y, b.turn, b.size); } };
  const tick = now => {
    busy = 0; if (!sheet) return; let top = Infinity; for (const b of flying) top = Math.min(top, b.y); top = Math.round(top - 60);
    const there = b => now - b.since >= LAMA || b.y > top + TALL - 20; if (now - put >= BATCH || flying.every(there)) { put = now; const landed = flying.filter(there); flying = flying.filter(b => !there(b)); settle(landed); }
    wet.setTransform(1, 0, 0, 1, 0, 0); wet.clearRect(0, 0, width, TALL); if (!flying.length) return; air.style.transform = `translateY(${top}px)`; wet.setTransform(1, 0, 0, 1, 0, -top); for (const line of lines) bare(wet, line, line.shown, reach(line), top, top + TALL);
    for (const b of flying) { const p = Math.max(0, Math.min(1, (now - b.since) / LAMA)), s = Math.max(0, b.s - (1 - lunak(p)) * 46); let j = b.j; while (j > 1 && b.line[j - 1][2] > s) j--; const u = b.line[j - 1], v = b.line[j], f = (s - u[2]) / (v[2] - u[2] || 1); butir(wet, sheet, b.kind, u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f, Math.atan2(v[1] - u[1], v[0] - u[0]), b.size, Math.min(1, p * 3)); }
    busy = requestAnimationFrame(tick);
  };
  /** Tells the thread how far the reader has come, in pixels from its top. */
  function move(to, quiet = false) {
    if (to <= front && !quiet) return; front = Math.max(front, to); const now = performance.now(), landed = [];
    for (const b of beads) { if (b.state || b.at > front) continue; if (quiet || diam() || b.at < front - REACH) { landed.push(b); continue; } b.state = 1; b.since = now + Math.min(260, (b.at - (front - 60)) * 1.4); flying.push(b); }
    if (quiet) landed.forEach(b => { b.state = 2; }); else { if (sheet && landed.length) settle(landed); busy ||= requestAnimationFrame(tick); }
  }
  let wait = 0; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(build, 60); }).observe(box); lembar().then(s => { sheet = s; build(); }).catch(() => {});
  return { move, build };
}
