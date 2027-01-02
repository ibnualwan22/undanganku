// Draws a line drawing the way a pen does. A canvas keeps what is already on it, so a frame only adds the next bit of
// every stroke that is under way: no pixel is ever read back or painted twice. That is what keeps it smooth on phones.
// The strokes come from a data file made by tools/kaligrafi-arab/goresan.py.
const clamp = value => Math.max(0, Math.min(1, value)), ease = value => value * (2 - value);
const ready = new Map();

/** Unpacks the strokes of a drawing once: points, distance along the stroke, and the usual line of the drawing. */
function unpack(source, name) {
  if (ready.has(name)) return ready.get(name);
  const [width, height, rows] = source[name], strokes = rows.map(row => {
    const points = (row.length - 3) / 2, xy = new Float32Array(points * 2), far = new Float32Array(points); let x = row[3], y = row[4]; xy[0] = x; xy[1] = y;
    for (let i = 1; i < points; i++) { const dx = row[3 + i * 2], dy = row[4 + i * 2]; x += dx; y += dy; xy[i * 2] = x; xy[i * 2 + 1] = y; far[i] = far[i - 1] + Math.hypot(dx, dy); }
    return { line: row[0], from: row[1], to: row[2], xy, far, long: far[points - 1] };
  });
  const lines = strokes.filter(s => s.long > 60).map(s => s.line).sort((a, b) => a - b), made = { width, height, strokes, usual: lines[Math.floor(lines.length * .7)] || 4 };
  ready.set(name, made); return made;
}

/** One drawing on one canvas. `tebal` is the width of its main lines in CSS pixels. */
export function goresan(source, canvas, name, { warna = '#cdbe93', tebal = 1.2 } = {}) {
  const art = unpack(source, name), pen = canvas.getContext('2d'), done = new Float32Array(art.strokes.length); let unit = 1, sharp = 1, shown = 0;
  const line = stroke => Math.max(.62, Math.min(1.25, stroke.line / art.usual) * tebal) * sharp / unit;
  const fit = () => {
    const wide = canvas.clientWidth || canvas.parentElement.clientWidth; if (!wide) return false;
    sharp = Math.min(2, Math.max(1, window.devicePixelRatio || 1), 1200 / wide); const w = Math.round(wide * sharp), h = Math.round(wide * sharp * art.height / art.width);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    unit = w / art.width; pen.setTransform(unit, 0, 0, unit, 0, 0); pen.lineCap = pen.lineJoin = 'round'; pen.strokeStyle = warna; return true;
  };
  const whole = () => { if (!fit()) return; pen.clearRect(0, 0, art.width, art.height); for (const s of art.strokes) { pen.lineWidth = line(s); pen.beginPath(); pen.moveTo(s.xy[0], s.xy[1]); for (let i = 2; i < s.xy.length; i += 2) pen.lineTo(s.xy[i], s.xy[i + 1]); pen.stroke(); } shown = 1; };
  const at = (s, d) => { let i = 1; while (i < s.far.length - 1 && s.far[i] < d) i++; const k = clamp((d - s.far[i - 1]) / (s.far[i] - s.far[i - 1] || 1)); return [s.xy[i * 2 - 2] + (s.xy[i * 2] - s.xy[i * 2 - 2]) * k, s.xy[i * 2 - 1] + (s.xy[i * 2 + 1] - s.xy[i * 2 - 1]) * k, i]; };
  return {
    fit, whole,
    /** Goes on to moment `t` (0 to 1) and adds only what is new. */
    step(t) {
      art.strokes.forEach((s, n) => {
        if (t <= s.from || done[n] >= s.long) return; const to = s.long * ease(clamp((t - s.from) / (s.to - s.from))); if (to - done[n] < .2 && to < s.long) return;
        const [x, y, i] = at(s, done[n]), [x2, y2, j] = at(s, to); pen.lineWidth = line(s); pen.beginPath(); pen.moveTo(x, y); for (let p = i; p < j; p++) pen.lineTo(s.xy[p * 2], s.xy[p * 2 + 1]); pen.lineTo(x2, y2); pen.stroke(); done[n] = to;
      });
    },
    redraw() { if (shown) whole(); },
  };
}

const moving = new Set(); let frame = 0;
function tick(now) {
  for (const piece of moving) { piece.start ??= now; const t = (now - piece.start) / piece.long; if (t >= 1) { moving.delete(piece); piece.art.whole(); piece.end(); } else piece.art.step(t); }
  frame = moving.size ? requestAnimationFrame(tick) : 0;
}
/** Plays a drawing from the stem to the last vein. */
export const gambar = (art, long = 2000) => new Promise(end => { if (!art.fit()) { art.whole(); end(); return; } moving.add({ art, long, end }); frame ||= requestAnimationFrame(tick); });
