// Cloth in the wind, for a design with flags and curtains: one picture is cut in thin slices that follow a wave. It is drawn
// on a small canvas that lives only as long as the cloth is on screen.
const clamp = value => Math.max(0, Math.min(1, value)), smooth = value => value * value * (3 - 2 * value);
const sheet = (width, height) => { const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(width)); canvas.height = Math.max(1, Math.round(height)); return canvas; };
const drop = (...all) => all.forEach(canvas => { canvas.width = canvas.height = 0; });

/** One sheet cut in upright slices. Each slice is slanted to meet the next one, so the edge of the cloth is a wave and not a staircase. */
function ripple(pen, cloth, { x, y, wide, tall, high, phase, turns, hold = 0, light = .3, slices }) {
  const ratio = cloth.width / wide, out = wide / slices, free = u => hold ? Math.min(1, u * hold) : 1, lift = at => Math.sin(at / wide * turns * 6.283 - phase) * high * free(at / wide); pen.globalCompositeOperation = 'source-over';
  for (let i = 0; i < slices; i++) {
    const at = Math.round(i * out), end = Math.round((i + 1) * out), width = Math.max(1, end - at), from = lift(at), whole = Math.min(width + 1, wide - at); pen.save(); pen.transform(1, (lift(end) - from) / width, 0, 1, x + at, y + from); pen.drawImage(cloth, at * ratio, 0, whole * ratio, cloth.height, 0, 0, whole, tall); pen.restore();
  }
  // Light on the slopes that face the sun and shade on the others, as one soft gradient.
  if (light <= .01) return; const shade = pen.createLinearGradient(x, 0, x + wide, 0), stops = Math.ceil(turns * 12);
  for (let i = 0; i <= stops; i++) { const u = i / stops, slope = Math.cos(u * turns * 6.283 - phase) * free(u); shade.addColorStop(u, slope > 0 ? `rgba(255,246,226,${(slope * light * .8).toFixed(3)})` : `rgba(44,8,26,${(-slope * light).toFixed(3)})`); }
  pen.globalCompositeOperation = 'source-atop'; pen.fillStyle = shade; pen.fillRect(x, 0, wide, pen.canvas.height);
  pen.globalCompositeOperation = 'source-over';
}

const moving = new Set(); let ticking = 0;
function tick(now) { for (const piece of [...moving]) { piece.started ??= now; piece.step(now - piece.started, now); } ticking = moving.size ? requestAnimationFrame(tick) : 0; }
const move = piece => { moving.add(piece); ticking ||= requestAnimationFrame(tick); return piece; };

/**
 * Cloth that keeps blowing while it is on screen: `bendera` is held at its left edge, `tirai` hangs from its top.
 * Returns `angin(ms)` for a gust, `tulis(text)` for a name on a flag, and `buka(ms)` for a curtain that is blown aside.
 */
export function kibar(holder, image, { cara = 'bendera', kuat = 1, sisi = 1, tulisan = null, diam = () => false } = {}) {
  let canvas, pen, cloth, words = '', seen = false, gust = 0, until = 0, open = 0, opening = null; const pad = .16;
  const piece = { step(ms, now) {
    if (!canvas) return; const w = canvas.width, h = canvas.height, wide = w / (1 + 2 * pad), tall = h / (1 + 2 * pad), x = wide * pad, y = tall * pad; pen.clearRect(0, 0, w, h); pen.globalCompositeOperation = 'source-over';
    gust += ((now < until ? 1 : 0) - gust) * .06; const power = kuat * (1 + gust * 1.9), time = ms / 1000;
    if (cara === 'bendera') { ripple(pen, cloth, { x, y, wide: wide * (1 - .02 * power), tall, high: tall * .085 * power, phase: time * (4.4 + gust * 2), turns: 1.25, hold: 1.7, light: .26 * Math.min(1.4, power), slices: 48 }); return; }
    if (opening) { open = smooth(clamp((now - opening.at) / opening.ms)); }
    // A curtain is cut the other way, in rows: the lower a row hangs, the further the wind carries it.
    const rows = 40, step = image.naturalHeight / rows, drawn = tall / rows, row = v => { const narrow = 1 - open * (.74 - .16 * v); return { narrow, from: (sisi > 0 ? wide * (1 - narrow) : 0) + Math.sin(v * 5.2 - time * (2.1 + open * 5)) * wide * (.018 + open * .07) * power * v + Math.sin(Math.min(1, open * 1.5) * Math.PI) * v * v * wide * .34 * sisi }; };
    for (let i = 0; i < rows; i++) {
      const v = i / rows, { narrow, from } = row(v), rise = Math.sin(Math.min(1, open * 1.5) * Math.PI) * v * v * wide * .075; pen.save(); pen.transform(1, 0, (row(v + 1 / rows).from - from) / drawn, 1, x + from, y + i * drawn - rise);
      const whole = Math.min(drawn + 1.5, tall - i * drawn); pen.drawImage(image, 0, i * step, image.naturalWidth, whole * step / drawn, 0, 0, wide * narrow, whole); pen.restore();
    }
    if (open > .02) { pen.globalCompositeOperation = 'source-atop'; const folds = 7; for (let i = 0; i < folds * 2; i++) { const span = wide * (1 - open * .7) / folds / 2, from = sisi > 0 ? x + wide - span * (i + 1) : x + span * i; pen.fillStyle = i % 2 ? `rgba(255,240,214,${.16 * open})` : `rgba(40,4,22,${.34 * open})`; pen.fillRect(from, 0, span + 1, h); } }
  } };
  // What is written on a flag bends along with it.
  const weave = () => {
    cloth ||= sheet(image.naturalWidth, image.naturalHeight); const ink = cloth.getContext('2d'); ink.clearRect(0, 0, cloth.width, cloth.height); ink.drawImage(image, 0, 0); if (!words || !tulisan) return;
    const { x = .5, y = .5, lebar = .7, besar = .3, huruf = 'serif', warna = '#000' } = tulisan; let size = cloth.height * besar; ink.textAlign = 'center'; ink.textBaseline = 'middle'; ink.fillStyle = warna; ink.font = `${size}px ${huruf}`; const wide = ink.measureText(words).width, most = cloth.width * lebar; if (wide > most) { size *= most / wide; ink.font = `${size}px ${huruf}`; } ink.fillText(words, cloth.width * x, cloth.height * y);
  };
  const start = () => {
    if (canvas || diam() || !holder.offsetWidth) return; const scale = Math.min(1.75, window.devicePixelRatio || 1); canvas = sheet(holder.offsetWidth * scale * (1 + 2 * pad), holder.offsetHeight * scale * (1 + 2 * pad)); pen = canvas.getContext('2d'); if (cara === 'bendera') weave();
    Object.assign(canvas.style, { left: `${-pad * 100}%`, top: `${-pad * 100}%`, width: `${(1 + 2 * pad) * 100}%`, height: `${(1 + 2 * pad) * 100}%` }); canvas.className = 'batik'; canvas.setAttribute('aria-hidden', 'true'); holder.append(canvas); holder.classList.add('berkibar'); move(piece);
  };
  const stop = () => { moving.delete(piece); if (!canvas) return; canvas.remove(); drop(canvas); canvas = null; holder.classList.remove('berkibar'); };
  const wake = () => { if (seen && image.complete && image.naturalWidth) start(); else stop(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { rootMargin: '10% 0px' }).observe(holder); image.addEventListener('load', wake);
  return { angin(ms = 700) { until = performance.now() + ms; }, buka(ms = 1500) { opening = { at: performance.now(), ms }; }, tutup() { opening = null; open = 0; }, tulis(text) { words = text; if (cloth && image.naturalWidth) weave(); } };
}
