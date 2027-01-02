// Henna that draws itself. The picture is the real drawing; pen strokes (from tools/malam-henna/potong.py) say in which
// order it appears. Before drawing starts, every small square of the canvas gets the moment a pen first reaches it; a
// frame then only copies the squares whose moment has come. Every square is copied once, so a frame costs next to
// nothing on a phone, nothing is read back, and the result is as sharp as the art.
const loads = new Map(), unpacked = new Map(), moving = new Set();
const picture = src => { if (!loads.has(src)) loads.set(src, new Promise((done, fail) => { const image = new Image(); image.decoding = 'async'; image.onload = () => done(image); image.onerror = fail; image.src = src; })); return loads.get(src); };

function unpack(data, name) {
  if (unpacked.has(name)) return unpacked.get(name);
  const [width, height, rows] = data[name], strokes = rows.map(row => {
    const points = (row.length - 3) / 2, xy = new Float32Array(points * 2), far = new Float32Array(points); let x = row[3], y = row[4]; xy[0] = x; xy[1] = y;
    for (let i = 1; i < points; i++) { const dx = row[3 + i * 2], dy = row[4 + i * 2]; x += dx; y += dy; xy[i * 2] = x; xy[i * 2 + 1] = y; far[i] = far[i - 1] + Math.hypot(dx, dy); }
    return { line: row[0], from: row[1], to: row[2], xy, far, long: far[points - 1] };
  });
  const made = { width, height, strokes }; unpacked.set(name, made); return made;
}

/** The drawing in one colour, at the size of the canvas. */
function tint(image, width, height, colour) {
  const sheet = document.createElement('canvas'); sheet.width = width; sheet.height = height; const g = sheet.getContext('2d');
  g.drawImage(image, 0, 0, width, height); g.globalCompositeOperation = 'source-in'; g.fillStyle = colour; g.fillRect(0, 0, width, height); return sheet;
}
const fit = (canvas, art) => { const wide = canvas.clientWidth; if (!wide) return false; const sharp = Math.min(2, window.devicePixelRatio || 1, Math.max(1, 960 / wide)), w = Math.round(wide * sharp), h = Math.round(w * art.height / art.width); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } return true; };

let frame = 0;
function tick(now) {
  for (const job of moving) { job.start ??= now; const t = (now - job.start) / job.long; if (t >= 1) { moving.delete(job); job.end(); } else job.step(t); }
  frame = moving.size ? requestAnimationFrame(tick) : 0;
}

/** The squares a drawing touches, each with the first moment (0 to 1) a pen is there, earliest first. */
function order(art, width, height, side) {
  const across = Math.ceil(width / side), down = Math.ceil(height / side), when = new Float32Array(across * down).fill(2), k = width / art.width;
  for (const s of art.strokes) {
    const reach = Math.max(3.5, s.line * .9 + 2.5) * k;
    for (let i = 0; i < s.xy.length / 2; i++) {
      const j = Math.max(0, i - 1), x0 = s.xy[j * 2] * k, y0 = s.xy[j * 2 + 1] * k, x1 = s.xy[i * 2] * k, y1 = s.xy[i * 2 + 1] * k, steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / side));
      for (let n = 0; n <= steps; n++) {
        const part = n / steps, x = x0 + (x1 - x0) * part, y = y0 + (y1 - y0) * part, gone = (s.far[j] + (s.far[i] - s.far[j]) * part) / (s.long || 1), t = s.from + (s.to - s.from) * (1 - Math.sqrt(Math.max(0, 1 - gone)));
        for (let cy = Math.max(0, Math.floor((y - reach) / side)); cy <= Math.min(down - 1, Math.floor((y + reach) / side)); cy++) for (let cx = Math.max(0, Math.floor((x - reach) / side)); cx <= Math.min(across - 1, Math.floor((x + reach) / side)); cx++) { const cell = cy * across + cx; if (t < when[cell]) when[cell] = t; }
      }
    }
  }
  const cells = []; when.forEach((t, cell) => { if (t <= 1) cells.push([t, (cell % across) * side, Math.floor(cell / across) * side]); }); return cells.sort((a, b) => a[0] - b[0]);
}

/** Draws `name` on the canvas. Resolves with `ulang()`, which paints the whole drawing again after a resize. */
export async function lukis(canvas, data, name, src, { warna = '#7a1f22', lama = 2600, langsung = false } = {}) {
  const image = await picture(src), art = unpack(data, name);
  const ulang = () => { if (!fit(canvas, art)) return; const pen = canvas.getContext('2d'); pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(tint(image, canvas.width, canvas.height, warna), 0, 0); };
  if (langsung || !fit(canvas, art)) { ulang(); return { ulang }; }
  const pen = canvas.getContext('2d'), sheet = tint(image, canvas.width, canvas.height, warna), side = Math.max(5, Math.round(canvas.width / 96)), cells = order(art, canvas.width, canvas.height, side); let next = 0;
  pen.clearRect(0, 0, canvas.width, canvas.height);
  const step = t => { for (; next < cells.length && cells[next][0] <= t; next++) { const [, x, y] = cells[next]; pen.drawImage(sheet, x, y, side, side, x, y, side, side); } };
  await new Promise(end => { moving.add({ long: lama, step, end }); frame ||= requestAnimationFrame(tick); });
  pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(sheet, 0, 0); return { ulang };
}
