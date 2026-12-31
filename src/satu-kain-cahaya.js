// The first seconds of Satu Kain: a light wanders over the dark cloth and wakes the motif it passes. It comes to rest in
// the middle, and from there blue light runs out in four directions and becomes the four petals.
const ASET = '/assets/satu-kain/', clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value)), mix = (a, b, k) => a + (b - a) * k, smooth = value => value * value * (3 - 2 * value), out = value => 1 - (1 - value) ** 3;
const picture = src => { const image = new Image(); image.src = src; return image.decode().then(() => image); };
const kain = (w, h) => { const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(w)); canvas.height = Math.max(1, Math.round(h)); return canvas; };
/** Where the light goes, in parts of the cover. The last spot is the heart of the flower. */
const JALAN = [[1.1, .06], [.78, .13], [.3, .15], [.1, .3], [.34, .46], [.74, .52], [.9, .68], [.62, .8], [.22, .71], [.14, .5], [.36, .32], [.66, .32], [.72, .47], [.54, .535], [.42, .47], [.5, .45]];
export const TIBA = 3.5, PECAH = 3.75;

function pudar(colour, stops) { const s = kain(128, 128), pen = s.getContext('2d'), g = pen.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [at, alpha] of stops) g.addColorStop(at, `rgb(${colour} / ${alpha})`); pen.fillStyle = g; pen.fillRect(0, 0, 128, 128); return s; }
/** One ray: bright at the head, thin and faint where it came from. */
function sinar() { const s = kain(256, 64), pen = s.getContext('2d'), image = pen.createImageData(256, 64); for (let y = 0, i = 0; y < 64; y++) for (let x = 0; x < 256; x++, i += 4) { const k = x / 255, head = k < .86 ? (k / .86) ** 1.8 : Math.cos((k - .86) / .14 * Math.PI / 2) ** 1.4, wide = .1 + .9 * k ** 1.3, v = Math.exp(-(((y - 31.5) / 31.5 / wide) ** 2) * 5), core = Math.exp(-(((y - 31.5) / 31.5 / wide) ** 2) * 42); image.data.set([mix(64, 214, core), mix(96, 224, core), 255, 255 * head * clamp(v * .8 + core * .5)], i); } pen.putImageData(image, 0, 0); return s; }

/** Plays on `stage` over the cover. `events` maps seconds to what else has to happen. Resolves when the light is gone. */
export async function cahaya(stage, { bunga, events }) {
  const [garis, star] = await Promise.all([picture(`${ASET}g-bunga.webp`), picture(`${ASET}bintang.webp`)]), box = stage.getBoundingClientRect(), W = box.width, H = box.height, u = Math.min(W / 390, H / 844), scale = Math.min(1.5, devicePixelRatio || 1);
  stage.width = Math.round(W * scale); stage.height = Math.round(H * scale); const pen = stage.getContext('2d'), heart = [W / 2, H * .45];
  // The way as points with even steps, so that the light can speed up and slow down as it likes.
  const curve = at => { const i = Math.min(JALAN.length - 2, Math.floor(at)), k = at - i, p = [-1, 0, 1, 2].map(n => JALAN[clamp(i + n, 0, JALAN.length - 1)]); return [0, 1].map(n => .5 * (2 * p[1][n] + (p[2][n] - p[0][n]) * k + (2 * p[0][n] - 5 * p[1][n] + 4 * p[2][n] - p[3][n]) * k * k + (3 * p[1][n] - p[0][n] - 3 * p[2][n] + p[3][n]) * k ** 3) * (n ? H : W)); };
  const dots = Array.from({ length: 601 }, (_, i) => curve(i / 600 * (JALAN.length - 1))), far = [0]; for (let i = 1; i < dots.length; i++) far.push(far[i - 1] + Math.hypot(dots[i][0] - dots[i - 1][0], dots[i][1] - dots[i - 1][1]));
  const place = t => { const p = clamp(t / TIBA), d = (p + .055 * Math.sin(p * Math.PI * 4) * (1 - p) - .16 * (p ** 3 - p)) * far[600]; let low = 0, high = 600; while (high - low > 1) { const half = (low + high) >> 1; if (far[half] <= d) low = half; else high = half; } const k = clamp((d - far[low]) / Math.max(1e-6, far[high] - far[low])); return [mix(dots[low][0], dots[high][0], k), mix(dots[low][1], dots[high][1], k)]; };
  // The motif that is only there where the light has just been.
  const pola = kain(W, H), ink = pola.getContext('2d'), cell = W / 4; ink.imageSmoothingQuality = 'high'; for (let y = heart[1] - cell * 6; y < H + cell; y += cell) for (let x = 0; x < 4; x++) if (y > -cell) ink.drawImage(garis, x * cell + cell * .04, y + cell * .04, cell * .92, cell * .92); ink.globalCompositeOperation = 'source-in'; ink.fillStyle = '#93a8ff'; ink.fillRect(0, 0, pola.width, pola.height);
  const bangun = kain(W / 5, H / 5), wake = bangun.getContext('2d'), lapis = kain(W, H), work = lapis.getContext('2d');
  const emas = pudar('255 205 96', [[0, .95], [.12, .6], [.35, .2], [1, 0]]), biru = pudar('70 104 255', [[0, .8], [.3, .34], [1, 0]]), putih = pudar('255 255 255', [[0, 1], [.3, .95], [.55, .35], [1, 0]]), raya = sinar();
  const side = 222 * u, F = Math.round(side * scale), petal = kain(F, F), cut = petal.getContext('2d'), panas = kain(F, F), hot = panas.getContext('2d'); hot.drawImage(bunga, 0, 0, F, F); hot.globalCompositeOperation = 'source-in'; hot.fillStyle = '#7f9bff'; hot.fillRect(0, 0, F, F);
  const glow = (sprite, x, y, size, alpha) => { if (alpha <= .004) return; pen.globalAlpha = alpha; pen.drawImage(sprite, x - size / 2, y - size / 2, size, size); };
  const debu = Array.from({ length: 22 }, (_, i) => { const t = .25 + i * .148, [x, y] = place(t), a = i * 2.4; return { t, x: x + Math.cos(a) * 15 * u, y: y + Math.sin(a) * 15 * u, size: (6 + i * 7 % 6) * u, vx: Math.cos(a) * 7 * u, vy: (Math.sin(a) * 5 + 9) * u }; });
  const AKHIR = PECAH + 2.7; let t = 0, before, pace = 1; const todo = [...events].sort((a, b) => a[0] - b[0]);
  const paint = () => {
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.globalCompositeOperation = 'source-over'; pen.globalAlpha = 1; pen.clearRect(0, 0, stage.width, stage.height); const s = t - PECAH, gone = clamp((s - .55) / 1.1), here = place(t), go = clamp(s / 1.25), reach = mix(24, 560, out(go)) * u;
    if (gone < 1) {
      wake.globalCompositeOperation = 'destination-out'; wake.fillStyle = 'rgb(0 0 0 / .045)'; wake.fillRect(0, 0, bangun.width, bangun.height); wake.globalCompositeOperation = 'source-over'; const spot = bangun.width * .5; wake.globalAlpha = t < TIBA ? .2 * clamp(t * 3) : .08; wake.drawImage(putih, here[0] / 5 - spot / 2, here[1] / 5 - spot / 2, spot, spot);
      // The four rays wake the motif on their way out.
      if (s > 0 && go < 1) { wake.globalAlpha = .34; const big = spot * 1.25; for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; wake.drawImage(putih, (heart[0] + Math.cos(a) * reach) / 5 - big / 2, (heart[1] + Math.sin(a) * reach) / 5 - big / 2, big, big); } } wake.globalAlpha = 1;
      work.globalCompositeOperation = 'copy'; work.drawImage(bangun, 0, 0, lapis.width, lapis.height); work.globalCompositeOperation = 'source-in'; work.drawImage(pola, 0, 0); pen.globalAlpha = .85 * (1 - gone); pen.drawImage(lapis, 0, 0, stage.width, stage.height);
    }
    pen.setTransform(scale, 0, 0, scale, 0, 0); pen.globalCompositeOperation = 'lighter';
    for (const d of debu) { const age = (t - d.t) / 1.5; if (age <= 0 || age >= 1) continue; const s = d.size * Math.sin(Math.PI * age ** .6); pen.globalAlpha = 1 - age * .4; pen.drawImage(star, d.x + d.vx * age - s / 2, d.y + d.vy * age - s / 2, s, s); }
    // The tail: gold close to the light, blue where it cools down.
    if (t < PECAH + .1) {
      const way = Array.from({ length: 44 }, (_, i) => place(t - i * .0145)); let last = here; pen.lineCap = 'round'; for (let i = 1; i < 44; i++) { const next = way[i], k = i / 44, fade = (1 - k) ** 1.6; if (t - i * .0145 < 0) break; if (i % 3 === 0) glow(i < 12 ? emas : biru, next[0], next[1], mix(62, 28, k) * u, fade * (i < 12 ? .38 : .62)); pen.globalAlpha = fade * .9; pen.strokeStyle = i < 9 ? '#fff3cf' : i < 20 ? '#cfdaff' : '#6d88ff'; pen.lineWidth = mix(3.4, .4, k) * u; pen.beginPath(); pen.moveTo(...last); pen.lineTo(...next); pen.stroke(); last = next; }
      const come = clamp(t * 3), pull = smooth(clamp((t - TIBA) / (PECAH - TIBA))), beat = 1 + .08 * Math.sin(t * 9); glow(biru, ...here, mix(210, 150, pull) * u * beat, mix(.55, .85, pull) * come); glow(emas, ...here, mix(96, 70, pull) * u * beat, .9 * come); glow(putih, ...here, mix(17, 9, pull) * u, come);
    }
    if (s > 0) {
      const flash = Math.exp(-s * 4.2); glow(biru, ...heart, 420 * u * out(clamp(s / .5)), .9 * Math.exp(-s * 2.1)); glow(putih, ...heart, mix(30, 120, out(clamp(s / .3))) * u, flash * .8);
      // Four rays, one through every petal, on towards the corners of the cloth.
      const long = mix(60, 340, out(clamp(go * 1.6))) * u, wide = mix(40, 132, go) * u, light = clamp(s * 14) * (1 - smooth(clamp((go - .45) / .55)));
      for (let k = 0; k < 4; k++) { pen.save(); pen.translate(...heart); pen.rotate(Math.PI / 4 + k * Math.PI / 2); glow(biru, reach - 26 * u, 0, mix(90, 260, go) * u, light * .85); pen.globalAlpha = light; pen.drawImage(raya, reach - long, -wide / 2, long, wide); pen.globalAlpha = .75 * Math.exp(-s * 2.4) * clamp(s * 14); pen.drawImage(raya, 0, 0, 220, 64, 0, -9 * u, 150 * u * out(clamp(s / .35)), 18 * u); pen.restore(); }
      if (s < 2.2) {
        const open = out(clamp((s - .06) / 1.15)) * F * .8, soft = F * .13, g = cut.createRadialGradient(F / 2, F / 2, Math.max(0, open - soft), F / 2, F / 2, Math.max(.1, open)); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
        const masked = image => { cut.globalCompositeOperation = 'copy'; cut.fillStyle = g; cut.fillRect(0, 0, F, F); cut.globalCompositeOperation = 'source-in'; cut.drawImage(image, 0, 0, F, F); };
        masked(bunga); pen.globalCompositeOperation = 'source-over'; pen.globalAlpha = 1; pen.drawImage(petal, heart[0] - side / 2, heart[1] - side / 2, side, side); const heat = 1 - smooth(clamp((s - .35) / 1.2)); if (heat > .01) { masked(panas); pen.globalCompositeOperation = 'lighter'; pen.globalAlpha = heat * .8; pen.drawImage(petal, heart[0] - side / 2, heart[1] - side / 2, side, side); }
      }
    }
  };
  return { cepat() { pace = Math.max(pace, 5); }, selesai: new Promise(done => { const tick = now => { t += Math.min(.1, (now - (before ?? now)) / 1000) * (t < PECAH ? pace : Math.min(pace, 2.2)); before = now; while (todo.length && todo[0][0] <= t) todo.shift()[1](); if (t >= AKHIR) { stage.remove(); done(); return; } paint(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }) };
}
