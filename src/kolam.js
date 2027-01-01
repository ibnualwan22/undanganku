// A pond seen from above: koi that swim along their own way, so the whole body follows the head through every turn, with the moon
// lying on the water. The canvas only works while it is on screen; without motion it is one still picture.
const TAU = Math.PI * 2, load = src => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = src; });
const turn = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

/** `ikan` names the pictures, seen from above with the head up; `bulan` may be left out; `ruang` is the part of the height the koi keep to. */
export async function kolam(canvas, folder, { ikan, bulan, ruang = [.1, .9], diam = false }) {
  const [moon, ...fish] = await Promise.all([bulan ? load(`${folder}${bulan}.webp`) : null, ...ikan.map(name => load(`${folder}${name}.webp`))]), c = canvas.getContext('2d'); let W = 0, H = 0, S = 1, running = 0, last = 0, time = 0, seed = 7, seen = diam;
  const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  const school = fish.map((image, i) => { const dark = document.createElement('canvas'); dark.width = image.naturalWidth; dark.height = image.naturalHeight; const p = dark.getContext('2d'); p.drawImage(image, 0, 0); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#041513'; p.fillRect(0, 0, dark.width, dark.height); return { image, dark, besar: [1, .84, .93][i % 3], laju: [24, 19, 21][i % 3], fase: i * 2.1, arah: i * 2.2 + .4, jejak: [] }; });
  // The moon as water gives it back: soft at its rim, and warm.
  const glow = document.createElement('canvas'); if (moon) { glow.width = glow.height = 256; const p = glow.getContext('2d'), g = p.createRadialGradient(128, 128, 60, 128, 128, 127); g.addColorStop(0, '#000'); g.addColorStop(.7, '#000c'); g.addColorStop(1, '#0000'); p.drawImage(moon, 0, 0, 256, 256); p.globalCompositeOperation = 'source-atop'; p.fillStyle = '#ffe9b066'; p.fillRect(0, 0, 256, 256); p.globalCompositeOperation = 'destination-in'; p.fillStyle = g; p.fillRect(0, 0, 256, 256); }
  const cermin = document.createElement('canvas'), g = cermin.getContext('2d'); cermin.width = 300; cermin.height = 256;
  const resize = () => { const box = canvas.getBoundingClientRect(); if (!box.width) return false; S = Math.min(2, devicePixelRatio || 1); if (Math.abs(W - box.width) > .5 || Math.abs(H - box.height) > .5) { W = box.width; H = box.height; canvas.width = Math.round(W * S); canvas.height = Math.round(H * S); school.forEach((one, i) => { one.jejak = []; one.x = W * (.25 + .27 * i); one.y = H * (ruang[0] + (ruang[1] - ruang[0]) * (.2 + .3 * i)); one.tuju = null; }); for (let i = 0; i < 260; i++) swim(1 / 30); } return true; };
  function swim(dt) {
    time += dt; for (const one of school) {
      if (!one.tuju || Math.hypot(one.tuju[0] - one.x, one.tuju[1] - one.y) < 46) one.tuju = [W * (.08 + rnd() * .84), H * (ruang[0] + rnd() * (ruang[1] - ruang[0]))];
      const want = turn(Math.atan2(one.tuju[1] - one.y, one.tuju[0] - one.x) - one.arah); one.belok = (one.belok || 0) * .94 + Math.max(-.62, Math.min(.62, want)) * .06; one.arah += one.belok * dt; const v = one.laju * (1 + .28 * Math.sin(time * .7 + one.fase)) * dt; one.x += Math.cos(one.arah) * v; one.y += Math.sin(one.arah) * v;
      const near = one.jejak[0]; if (!near || Math.hypot(near[0] - one.x, near[1] - one.y) > 1.4) { one.jejak.unshift([one.x, one.y]); if (one.jejak.length > 130) one.jejak.pop(); }
    }
  }
  /** Where the body lies: the way the head has come, `far` pixels back. */
  function along(one, far) { let before = [one.x, one.y], left = far; for (const point of one.jejak) { const gap = Math.hypot(point[0] - before[0], point[1] - before[1]); if (gap >= left && gap) { const k = left / gap; return [before[0] + (point[0] - before[0]) * k, before[1] + (point[1] - before[1]) * k]; } left -= gap; before = point; } return [before[0] - Math.cos(one.arah) * left, before[1] - Math.sin(one.arah) * left]; }
  function body(one, picture, dx, dy, alpha) {
    const many = 30, long = Math.min(104, W * .25) * one.besar, k = long / picture.height, wide = picture.width * k, slice = long / many; c.globalAlpha = alpha; const spine = Array.from({ length: many + 2 }, (_, i) => { const far = (i - .5) * slice, [x, y] = along(one, Math.max(0, far)), u = Math.max(0, far / long), sway = u ** 1.7 * long * .075 * Math.sin(time * 4.6 + one.fase - u * 3.4); return [x, y, sway]; });
    for (let i = many - 1; i >= 0; i--) { const a = spine[i], b = spine[i + 2] || spine[i + 1], angle = Math.atan2(a[1] - b[1], a[0] - b[0]) + Math.PI / 2, [x, y, sway] = spine[i + 1]; c.save(); c.translate(x + dx, y + dy); c.rotate(angle + (a[2] - b[2]) / (slice * 2) * .8); c.drawImage(picture, 0, i / many * picture.height, picture.width, picture.height / many + 2, -wide / 2 + sway, -slice / 2, wide, slice + 2 * k + .7); c.restore(); } c.globalAlpha = 1;
  }
  function paint() {
    c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H);
    if (moon) { const r = W * .31, top = H * (ruang[0] + ruang[1]) / 2 - r; g.clearRect(0, 0, 300, 256); for (let y = 0; y < 256; y += 4) g.drawImage(glow, 0, y, 256, 4, 22 + Math.sin(time * 1.1 + y * .075) * (1 + y * .02), y, 256, 4); c.globalAlpha = .2; c.drawImage(cermin, W / 2 - r * 1.17, top, r * 2.34, r * 2); c.globalAlpha = 1; }
    for (const one of school) { body(one, one.dark, 7, 12, .3); body(one, one.image, 0, 0, .9); }
    c.strokeStyle = '#dcebd9'; for (let i = 0; i < 5; i++) { const u = (time * .11 + i / 5) % 1, x = W * ((i * .37 + .16 + Math.floor(time * .11 + i / 5) * .29) % 1), y = H * ((i * .23 + .2 + Math.floor(time * .11 + i / 5) * .17) % 1); c.globalAlpha = (1 - u) * .3 * Math.min(1, u * 6); c.lineWidth = 1; for (const back of [0, .16]) if (u > back) { c.beginPath(); c.ellipse(x, y, (u - back) * 46, (u - back) * 40, 0, 0, TAU); c.stroke(); } } c.globalAlpha = 1;
  }
  const frame = now => { running = 0; if (!seen || diam) return; if (now - last > 30) { const dt = Math.min(.06, (now - last) / 1000 || .03); last = now; if (resize()) { swim(dt); paint(); } } running = requestAnimationFrame(frame); };
  if (diam) { const still = () => { if (resize()) paint(); }; still(); new ResizeObserver(still).observe(canvas); return; }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) running ||= requestAnimationFrame(frame); }, { rootMargin: '10% 0px' }).observe(canvas);
}
