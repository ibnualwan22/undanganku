// Lets an engraving appear as if it were being printed: small squares of the picture are added to a canvas in the order
// in which they lie from a starting point. Every square is drawn once, so a frame costs next to nothing on a phone.
const loads = new Map();
const picture = src => { if (!loads.has(src)) loads.set(src, new Promise((done, fail) => { const image = new Image(); image.decoding = 'async'; image.onload = () => done(image); image.onerror = fail; image.src = src; })); return loads.get(src); };
const fit = canvas => { const wide = canvas.clientWidth, tall = canvas.clientHeight; if (!wide) return false; const sharp = Math.min(2, window.devicePixelRatio || 1, 1300 / wide); canvas.width = Math.round(wide * sharp); canvas.height = Math.round(tall * sharp); return true; };
const whole = (canvas, image) => { if (fit(canvas)) canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); };

/** `dari` is where the printing starts, in parts of the picture. Resolves when the whole picture stands. */
export async function ukir(canvas, src, { dari = [.5, .5], lama = 2200, langsung = false } = {}) {
  const image = await picture(src); if (langsung || !fit(canvas)) { whole(canvas, image); return { ulang: () => whole(canvas, image) }; }
  const pen = canvas.getContext('2d'), W = canvas.width, H = canvas.height, side = Math.max(8, Math.round(W / 46)), cells = [];
  for (let y = 0; y < H; y += side) for (let x = 0; x < W; x += side) cells.push([Math.hypot(x / W - dari[0], (y / H - dari[1]) * Math.min(1.6, H / W)) + Math.random() * .09, x, y]);
  cells.sort((a, b) => a[0] - b[0]); const last = cells.at(-1)[0], kx = image.naturalWidth / W, ky = image.naturalHeight / H; let next = 0, start;
  await new Promise(done => { const step = now => { start ??= now; const t = Math.min(1, (now - start) / lama), reach = last * (1 - (1 - t) ** 1.7); for (; next < cells.length && cells[next][0] <= reach + (t === 1); next++) { const [, x, y] = cells[next]; pen.drawImage(image, x * kx, y * ky, side * kx, side * ky, x, y, side, side); } if (t < 1) requestAnimationFrame(step); else { pen.clearRect(0, 0, W, H); pen.drawImage(image, 0, 0, W, H); done(); } }; requestAnimationFrame(step); });
  return { ulang: () => whole(canvas, image) };
}
