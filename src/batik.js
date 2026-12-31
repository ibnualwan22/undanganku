// The signature of the adat designs: a piece gets its outline first, then its colour. In Truntum a canting draws
// and the dye soaks in; in Priangan a needle runs along the edge and the threads fill the shape one by one; in
// Suntiang the warp is stretched and one weft after the other runs back and forth; in Palang Pintu a saw cuts the
// shape out of bare wood (`--kayu`) and the paint follows, one colour after the other. Those are only other maps, a
// harder front (`--serap`), and a thread that shines where it is being laid (`--pakan`). Each piece brings two companions made by the tools of
// its design: `-garis` is the outline, `-waktu` tells when every spot is reached (red: outline, green: colour, blue: a finer second digit of green). Drawing is finished on a canvas that lives only
// as long as the animation; after that the ordinary picture takes over.
const LINE = { from: 0, span: .6, soft: .05 }, DYE = { from: .28, span: .72 }, SAW = { from: 0, span: .4, soft: .03 }, WOOD = { from: .05, span: .41, soft: .2 }, PAINT = { from: .36, span: .64 };
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => value * value * (3 - 2 * value);
const picture = src => new Promise((resolve, reject) => { const image = new Image(); image.decoding = 'async'; image.onload = () => resolve(image); image.onerror = reject; image.src = src; });
const sheet = (width, height) => { const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(width)); canvas.height = Math.max(1, Math.round(height)); return canvas; };

const companions = new Map();
/** Loads the outline and the timing of a piece once; call it a little before the piece comes into view. */
export function prepare(src) {
  if (companions.has(src)) return companions.get(src);
  const base = src.replace(/\.webp$/, ''), ready = Promise.all([picture(`${base}-garis.webp`), picture(`${base}-waktu.webp`)]).then(([line, time]) => {
    const outline = sheet(line.naturalWidth, line.naturalHeight), pen = outline.getContext('2d', { willReadFrequently: true });
    pen.drawImage(line, 0, 0); const ink = pen.getImageData(0, 0, outline.width, outline.height);
    for (let i = 0; i < ink.data.length; i += 4) ink.data[i + 3] = ink.data[i];
    pen.putImageData(ink, 0, 0);
    const map = sheet(time.naturalWidth, time.naturalHeight), reader = map.getContext('2d', { willReadFrequently: true });
    reader.drawImage(time, 0, 0); const { data, width, height } = reader.getImageData(0, 0, map.width, map.height), when = [new Uint8Array(width * height), new Float32Array(width * height)];
    for (let i = 0; i < width * height; i++) { when[0][i] = data[i * 4]; when[1][i] = data[i * 4 + 1] + data[i * 4 + 2] / 256; }
    return { outline, when, width, height };
  });
  companions.set(src, ready); ready.catch(() => companions.delete(src)); return ready;
}

const drawing = new Set(); let ticking = 0;
function tick(now) {
  for (const piece of [...drawing]) { piece.started ??= now; const t = (now - piece.started) / piece.duration; if (t >= 1) { drawing.delete(piece); piece.finish(); } else piece.paint(t); }
  ticking = drawing.size ? requestAnimationFrame(tick) : 0;
}

/** Draws `image` inside `holder`. Resolves when the picture itself is showing. */
export async function batik(holder, image, duration = 2300) {
  let parts; const done = () => holder.classList.add('jadi');
  try { [parts] = await Promise.all([prepare(image.currentSrc || image.src), image.complete && image.naturalWidth ? null : image.decode()]); } catch { done(); return; }
  // A very large piece may be drawn a little coarser (`--tajam`): the picture that takes over afterwards is always sharp.
  const look = getComputedStyle(holder), box = { w: holder.offsetWidth, h: holder.offsetHeight }, scale = Math.min(Number(look.getPropertyValue('--tajam')) || 2, window.devicePixelRatio || 1, 1100 / Math.max(box.w, 1));
  if (!box.w || !box.h) { done(); return; }
  const stage = sheet(box.w * scale, box.h * scale), show = stage.getContext('2d'), layer = sheet(stage.width, stage.height), work = layer.getContext('2d');
  const line = sheet(Math.min(stage.width, parts.outline.width), Math.min(stage.height, parts.outline.height)), tint = line.getContext('2d');
  tint.drawImage(parts.outline, 0, 0, line.width, line.height); tint.globalCompositeOperation = 'source-in'; const soft = Number(look.getPropertyValue('--serap')) || .13; tint.fillStyle = look.getPropertyValue('--tinta').trim() || '#5c341c'; tint.fillRect(0, 0, line.width, line.height);
  const mask = sheet(parts.width, parts.height), masker = mask.getContext('2d'), grain = masker.createImageData(parts.width, parts.height);
  const pass = (source, when, progress, soft) => {
    const front = progress * (1 + soft) * 255, slope = 1 / soft; for (let i = 0, j = 3; i < when.length; i++, j += 4) grain.data[j] = (front - when[i]) * slope;
    masker.putImageData(grain, 0, 0);
    work.globalCompositeOperation = 'copy'; work.drawImage(source, 0, 0, layer.width, layer.height); work.globalCompositeOperation = 'destination-in'; work.drawImage(mask, 0, 0, layer.width, layer.height); show.drawImage(layer, 0, 0);
  };
  // The same carving before anyone painted it.
  const kayu = look.getPropertyValue('--kayu').trim(), bare = kayu && sheet(stage.width, stage.height);
  if (bare) {
    const plane = bare.getContext('2d'); plane.drawImage(image, 0, 0, bare.width, bare.height); plane.fillStyle = kayu; plane.globalCompositeOperation = 'color'; plane.fillRect(0, 0, bare.width, bare.height);
    plane.globalCompositeOperation = 'source-over'; plane.globalAlpha = .45; plane.fillRect(0, 0, bare.width, bare.height); plane.globalAlpha = 1; plane.globalCompositeOperation = 'destination-in'; plane.drawImage(image, 0, 0, bare.width, bare.height);
  }
  // The thread that is being laid right now, a short bright stretch behind the front.
  const pakan = look.getPropertyValue('--pakan').trim(), glow = pakan && sheet(8, layer.height), brush = glow && glow.getContext('2d'), thread = Math.max(1, Math.round(1.3 * scale)); if (glow) { brush.fillStyle = pakan; for (let y = 0; y < layer.height; y += thread * 2) brush.fillRect(0, y, 8, thread); }
  const shine = progress => {
    const front = progress * (1 + soft) * 255, tail = 1 / 6; for (let i = 0, j = 3, when = parts.when[1]; i < when.length; i++, j += 4) { const behind = front - when[i]; grain.data[j] = behind < 0 ? 0 : 255 - behind * 255 * tail; }
    masker.putImageData(grain, 0, 0);
    work.globalCompositeOperation = 'copy'; work.drawImage(glow, 0, 0, layer.width, layer.height); work.globalCompositeOperation = 'destination-in'; work.drawImage(mask, 0, 0, layer.width, layer.height); work.drawImage(image, 0, 0, layer.width, layer.height); show.drawImage(layer, 0, 0);
  };
  stage.className = 'batik'; stage.setAttribute('aria-hidden', 'true'); holder.append(stage);
  await new Promise(resolve => {
    drawing.add({
      duration,
      paint(t) {
        const cut = bare ? SAW : LINE, fill = bare ? PAINT : DYE; show.clearRect(0, 0, stage.width, stage.height); const line1 = smooth(clamp((t - cut.from) / cut.span)), dye = smooth(clamp((t - fill.from) / fill.span));
        if (bare && t > WOOD.from) pass(bare, parts.when[0], smooth(clamp((t - WOOD.from) / WOOD.span)), WOOD.soft);
        pass(line, parts.when[0], line1, cut.soft); if (dye > 0) pass(image, parts.when[1], dye, soft); if (glow && dye > 0 && dye < 1) shine(dye);
      },
      finish() { done(); for (const canvas of [layer, line, mask, bare]) if (canvas) canvas.width = canvas.height = 0; requestAnimationFrame(() => { stage.remove(); stage.width = stage.height = 0; }); resolve(); },
    });
    if (!ticking) ticking = requestAnimationFrame(tick);
  });
}
