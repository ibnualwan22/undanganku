// Silk in the wind, for the adat designs that are made of cloth without a loom: a piece arrives as three thin sheets, one
// after the other. Each one flutters in as a coloured veil (`--selendang` names the colours), settles on the sheet before
// it, and together they become the picture. `-lapis` (made by the tools of the design) tells which spot is on which sheet.
// The same slices also move a flag, a curtain or a photo that has to keep blowing. All of it is drawn on small
// canvases that live only as long as something moves on screen.
const clamp = value => Math.max(0, Math.min(1, value)), smooth = value => value * value * (3 - 2 * value);
const picture = src => new Promise((resolve, reject) => { const image = new Image(); image.decoding = 'async'; image.onload = () => resolve(image); image.onerror = reject; image.src = src; });
const sheet = (width, height) => { const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(width)); canvas.height = Math.max(1, Math.round(height)); return canvas; };
const drop = (...all) => all.forEach(canvas => { canvas.width = canvas.height = 0; });

const companions = new Map();
/** Loads the sheets of a piece once; call it a little before the piece comes into view. */
export function siapkan(src) {
  if (companions.has(src)) return companions.get(src);
  const ready = picture(src.replace(/\.webp$/, '-lapis.webp')).then(image => {
    const map = sheet(image.naturalWidth, image.naturalHeight), pen = map.getContext('2d', { willReadFrequently: true }); pen.drawImage(image, 0, 0); const { data, width, height } = pen.getImageData(0, 0, map.width, map.height);
    return { data, width, height, masks: [0, 1, 2].map(part => { const mask = sheet(width, height), ink = mask.getContext('2d'), spot = ink.createImageData(width, height); for (let i = 0; i < data.length; i += 4) spot.data[i + 3] = data[i + part]; ink.putImageData(spot, 0, 0); return mask; }) };
  });
  companions.set(src, ready); ready.catch(() => companions.delete(src)); return ready;
}

// A band that is cut straight at its sides and foot, because the screen or another band hides them, must not show those cuts in the air.
function feather(ink, width, height) {
  const side = ink.createLinearGradient(0, 0, width, 0), foot = ink.createLinearGradient(0, 0, 0, height); [[0, 0], [.16, 1], [.84, 1], [1, 0]].forEach(([at, alpha]) => side.addColorStop(at, `rgba(0,0,0,${alpha})`)); foot.addColorStop(.45, '#000'); foot.addColorStop(1, '#0000');
  ink.globalCompositeOperation = 'destination-in'; for (const fade of [side, foot]) { ink.fillStyle = fade; ink.fillRect(0, 0, width, height); }
}

/** The three sheets of one picture: what belongs to each of them, and a thin coloured veil in the same shape. */
function layers(image, parts, width, height, colours, band) {
  const own = parts.masks.map(mask => { const cloth = sheet(width, height), ink = cloth.getContext('2d'); ink.drawImage(image, 0, 0, width, height); ink.globalCompositeOperation = 'destination-in'; ink.imageSmoothingQuality = 'high'; ink.drawImage(mask, 0, 0, width, height); return cloth; });
  const veils = parts.masks.map((_, part) => { const veil = sheet(Math.min(width, 260), Math.min(width, 260) * height / width), ink = veil.getContext('2d'); ink.drawImage(image, 0, 0, veil.width, veil.height); ink.globalCompositeOperation = 'source-in'; ink.fillStyle = colours[part % colours.length]; ink.fillRect(0, 0, veil.width, veil.height); if (band) feather(ink, veil.width, veil.height); return veil; });
  return { own, veils };
}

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

/** Lets `image` inside `holder` blow in. Resolves when the picture itself is showing. */
export async function sutra(holder, image, duration = 2300) {
  let parts; const done = () => holder.classList.add('jadi');
  try { [parts] = await Promise.all([siapkan(image.currentSrc || image.src), image.complete && image.naturalWidth ? null : image.decode()]); } catch { done(); return; }
  const box = { w: holder.offsetWidth, h: holder.offsetHeight }; if (!box.w || !box.h) { done(); return; }
  const scale = Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(4.2e5 / box.w / box.h)), wide = Math.round(box.w * scale), tall = Math.round(box.h * scale), spare = (box.w - (holder.closest('section')?.clientWidth || window.innerWidth)) / 2, band = spare > 0, away = Math.round(Math.min(box.w * .8, 130, band ? spare * .9 : 130) * scale), rise = Math.round(Math.min(box.h * .3, 60) * scale);
  const colours = (getComputedStyle(holder).getPropertyValue('--selendang').trim() || '#d6b27a').split(/\s*,\s*/), { own, veils } = layers(image, parts, wide, tall, colours, band), stage = sheet(wide + away * 2, tall + rise * 2), show = stage.getContext('2d'), layer = sheet(stage.width, stage.height), work = layer.getContext('2d'), slices = Math.max(16, Math.min(44, Math.round(box.w / 7))), high = Math.min(box.h * .13, 24) * scale, turns = Math.max(.9, Math.min(2.6, box.w / 170));
  Object.assign(stage.style, { left: `${-away / wide * 100}%`, top: `${-rise / tall * 100}%`, width: `${stage.width / wide * 100}%`, height: `${stage.height / tall * 100}%` }); stage.className = 'batik'; stage.setAttribute('aria-hidden', 'true'); holder.append(stage);
  await new Promise(resolve => move({
    step(ms) {
      const t = ms / duration; if (t >= 1) { moving.delete(this); done(); requestAnimationFrame(() => { stage.remove(); drop(stage, layer, ...own, ...veils); }); resolve(); return; }
      show.clearRect(0, 0, stage.width, stage.height); const whole = smooth(clamp((t - .7) / .22));
      own.forEach((cloth, i) => {
        const q = clamp((t - i * .15) / .56); if (!q) return; const far = (1 - q) ** 2.6, calm = (1 - q) ** 1.25;
        if (q === 1) { show.globalAlpha = 1 - whole * .4; show.drawImage(cloth, away, rise, wide, tall); return; }
        const flight = { x: away - far * away * (1.02 - i * .12), y: rise + far * rise * [.75, -.7, .2][i], wide: wide * (band ? 1 : 1 - far * .16), tall, high: high * calm, phase: ms / 1000 * (8.4 - i) + i * 1.9, turns, light: .5 * calm, slices };
        // The veil is what the eye follows while the sheet flies; it dissolves into the drawing as the sheet settles.
        if (q < .96) { work.clearRect(0, 0, layer.width, layer.height); ripple(work, veils[i], { ...flight, slices: Math.ceil(slices / 2) }); show.globalAlpha = Math.min(1, q * 5) * .62 * (1 - smooth(clamp((q - .3) / .66))); show.drawImage(layer, 0, 0); }
        work.clearRect(0, 0, layer.width, layer.height); ripple(work, cloth, flight); show.globalAlpha = smooth(clamp((q - .06) / .5)) * (1 - whole * .4); show.drawImage(layer, 0, 0);
      });
      if (whole) { show.globalAlpha = whole; show.drawImage(image, away, rise, wide, tall); }
      // One gleam runs over the finished silk.
      const sheen = clamp((t - .66) / .34); if (sheen > 0 && sheen < 1) { const at = away + (sheen * 1.5 - .25) * wide, band = Math.max(18, wide * .16), glow = show.createLinearGradient(at - band, 0, at + band, band * .8); glow.addColorStop(0, '#fff6de00'); glow.addColorStop(.5, '#fff6de66'); glow.addColorStop(1, '#fff6de00'); show.globalAlpha = 1; show.globalCompositeOperation = 'source-atop'; show.fillStyle = glow; show.fillRect(0, 0, stage.width, stage.height); show.globalCompositeOperation = 'source-over'; }
      show.globalAlpha = 1;
    },
  }));
}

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

/** A photo printed on silk: it ripples, tears loose at the side the wind comes from, and is gone. `by` is the way it flies. */
export function terbang(holder, image, by = 1, duration = 1500) {
  const w = holder.offsetWidth, h = holder.offsetHeight; if (!w || !image.naturalWidth) return Promise.resolve(); const scale = Math.min(1.5, window.devicePixelRatio || 1), room = .3, print = sheet(w * scale, h * scale), pen = print.getContext('2d'), fit = Math.max(print.width / image.naturalWidth, print.height / image.naturalHeight);
  pen.drawImage(image, (print.width - image.naturalWidth * fit) / 2, (print.height - image.naturalHeight * fit) / 2, image.naturalWidth * fit, image.naturalHeight * fit); const stage = sheet(print.width, print.height * (1 + 2 * room)), show = stage.getContext('2d');
  stage.className = 'batik terbang'; stage.setAttribute('aria-hidden', 'true'); Object.assign(stage.style, { top: `${-room * 100}%`, height: `${(1 + 2 * room) * 100}%`, width: '100%' }); holder.append(stage);
  return new Promise(resolve => move({ step(ms) {
    const t = ms / duration; if (t >= 1) { moving.delete(this); stage.remove(); drop(stage, print); resolve(); return; } show.clearRect(0, 0, stage.width, stage.height);
    const lift = smooth(clamp(t / .3)), go = clamp((t - .2) / .8) ** 2.1; show.save(); show.translate(stage.width / 2, stage.height / 2); show.translate(go * stage.width * 1.35 * by, -go * print.height * .5); show.rotate(-go * .5 * by); if (by < 0) show.scale(-1, 1); show.translate(-stage.width / 2, -stage.height / 2);
    // Drawn from the held edge outward; a photo that leaves to the left is mirrored twice, so it still reads the right way.
    let source = print; if (by < 0) { source = this.flipped ||= (() => { const turned = sheet(print.width, print.height), ink = turned.getContext('2d'); ink.translate(print.width, 0); ink.scale(-1, 1); ink.drawImage(print, 0, 0); return turned; })(); }
    ripple(show, source, { x: 0, y: (stage.height - print.height) / 2, wide: print.width * (1 - go * .22), tall: print.height, high: print.height * (.016 + .05 * go) * lift, phase: -ms / 1000 * 10, turns: 1.5 + go * .8, light: .42 * lift, slices: 64 }); show.restore();
  } }));
}
