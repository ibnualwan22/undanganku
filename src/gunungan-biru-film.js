import { jam, lukis, tanam } from './angin.js';
import { ATLAS, GERBANG } from './gunungan-biru-atlas.js';

// The opening of Gunungan Biru, drawn from one clock: gambar(t) gives the same picture for the same t. The camera backs out of
// the cover photo until it hangs in a porcelain gate, two leaves with peacocks close over it, gold trees and orchids grow, and
// the leaves open again on a waterfall the camera walks up to. Units: the page is 390 wide.
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const step = (t, a, b) => clamp((t - a) / (b - a)), halus = k => k * k * k * (k * (k * 6 - 15) + 10), keluar = k => 1 - (1 - k) ** 3;
export const SELESAI = 11.2, TANPA_FOTO = 3.6; // the end, and where an opening without a cover photo begins
const FOLDER = '/assets/gunungan-biru/', GAMBAR = ['latar', 'kertas', 'bingkai', 'gunungan', 'air', 'helai', 'kupu-1', 'kupu-3', 'kupu-2'], TANAMAN = ['rumpun', 'pohon', 'semak-kiri', 'semak-kanan'];
const muat = src => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = src; });
const kain = (w, h) => { const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; return canvas; };

// The water: three steps of the painting, in pixels of 1125 x 2000, with how fast each falls and where its foot is.
const AIR = [440, 815, 220, 760], KAKI = [[555, 1112, 62, .5], [520, 1272, 70, .5], [574, 1552, 120, .8]];
// Butterflies: when they come, how long they fly, how big they are, and the points they pass (x, and y as a share of the height).
const KUPU = [['kupu-1', 5, 5.4, 40, [[-40, .62], [70, .5], [150, .56], [250, .4], [330, .3], [440, .1]]], ['kupu-3', 5.9, 5.2, 30, [[430, .7], [330, .6], [270, .66], [180, .5], [90, .44], [-50, .22]]], ['kupu-2', 7.4, 3.9, 27, [[-40, .3], [60, .4], [150, .33], [230, .42], [330, .5], [430, .45]]]];
const HELAI = Array.from({ length: 9 }, (_, i) => ({ mulai: 4.4 + i * .83, y: .06 + (i * 37 % 23) / 100, besar: 5 + (i * 7) % 5, putar: i * 1.9, laju: 1 + (i % 3) * .22 }));

export function buatFilm(canvas, { foto = null, potong = {} } = {}) {
  const c = canvas.getContext('2d', { alpha: false }), gambar = {}, bukaan = new Path2D(), jatuh = kain(330, 1140), q = jatuh.getContext('2d'), arus = kain(330, 400); let H = 844, S = 2, mutu = 2, siap = false, kabut;
  const { lubang, tengah, perut, panel } = GERBANG; [...lubang.map(([y, w]) => [w, y]), ...lubang.toReversed().map(([y, w]) => [-w, y])].forEach(([x, y], i) => bukaan[i ? 'lineTo' : 'moveTo'](x, y - perut)); bukaan.closePath();
  const [LEBAR, TINGGI] = ATLAS.bingkai;
  function ukur() { const box = canvas.getBoundingClientRect(); if (!box.width) return; const d = Math.min(mutu, devicePixelRatio || 1), w = Math.round(box.width * d), h = Math.round(box.height * d); S = box.width / 390 * d; H = box.height / box.width * 390; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }

  function siapkanAir() {
    // Fine strokes that run down over the painted falls, and one soft puff for the mist.
    let seed = 5; const rnd = () => { seed = seed + 0x6d2b79f5 | 0; let n = Math.imul(seed ^ seed >>> 15, 1 | seed); n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n; return ((n ^ n >>> 14) >>> 0) / 4294967296; }, p = arus.getContext('2d'); p.lineCap = 'round';
    for (let i = 0; i < 210; i++) { const x = rnd() * 330, y = rnd() * 400, l = 40 + rnd() * 120, b = (rnd() - .5) * 7; p.strokeStyle = i % 3 ? '#ffffff' : '#7ea0c6'; p.globalAlpha = i % 3 ? .25 + rnd() * .5 : .12 + rnd() * .22; p.lineWidth = 1 + rnd() * 2.6; for (const o of [-400, 0]) { p.beginPath(); p.moveTo(x, y + o); p.bezierCurveTo(x + b, y + o + l * .3, x - b, y + o + l * .7, x, y + o + l); p.stroke(); } }
    kabut = kain(128, 128); const k = kabut.getContext('2d'), g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(249,251,253,.95)'); g.addColorStop(.45, 'rgba(246,249,252,.5)'); g.addColorStop(1, 'rgba(246,249,252,0)'); k.fillStyle = g; k.fillRect(0, 0, 128, 128);
  }
  const awan = (x, y, w, h, a) => { if (a <= .003) return; c.globalAlpha = a; c.drawImage(kabut, x - w, y - h, w * 2, h * 2); c.globalAlpha = 1; };

  /** The landscape, in pixels of the painting (1125 x 2000). */
  function alam(w) {
    const { latar } = gambar, K = latar.naturalWidth / 1125; c.fillStyle = '#f0f4f8'; c.fillRect(0, -600, 1125, 602); c.save(); c.translate(0, 4000); c.scale(1, -1); c.drawImage(latar, 0, 1620 * K, 1125 * K, 380 * K, 0, 1620, 1125, 380); c.restore(); c.drawImage(latar, 0, 0, 1125, 2000); // sky and lake go on a little above and below the painting
    // The painted falls slide down in two layers that relieve each other, so the water never jumps back.
    const [ax, ay, aw, ah] = AIR; q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, 330, 1140);
    for (const i of [0, 1]) { const p = (w * .62 + i / 2) % 1, turun = p * 92; q.globalAlpha = i ? 1 - Math.abs(2 * p - 1) : 1; q.drawImage(latar, ax * K, (ay - turun) * K, aw * K, ah * K, 0, 0, 330, 1140); }
    q.globalAlpha = .8; for (let y = -400 + (w * 330) % 400; y < 1140; y += 400) q.drawImage(arus, 0, y); q.globalAlpha = .55; for (let y = -400 + (w * 470 + 150) % 400; y < 1140; y += 400) q.drawImage(arus, 330, 0, -330, 400, 0, y, 330, 400);
    q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(gambar.air, 0, 0, 330, 1140); c.drawImage(jatuh, ax, ay, aw, ah);
    // The lake moves in long horizontal swells: the painting itself, read a little to the left or right.
    for (let y = 1600; y < 2000; y += 10) { const jauh = (y - 1590) / 410, x = Math.sin(y * .052 - w * 1.5) * (1.5 + jauh * 7) + Math.sin(y * .021 + w * .9) * jauh * 5; c.drawImage(latar, 14 * K, y * K, 1097 * K, Math.min(10.6, 2000 - y) * K, x - 1, y, 1127, 10.6); }
    for (let i = 0; i < 16; i++) { const u = (i / 16 + w * .05) % 1, y = 1610 + u ** 1.4 * 360, l = 40 + u * 210, x = 566 + Math.sin(i * 2.13) * (40 + u * 170), a = Math.min(1, u * 5) * (1 - u) ** .8 * .75; c.globalAlpha = a; c.strokeStyle = '#fbfdfe'; c.lineWidth = 2 + u * 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y + (i % 2 ? 5 : -5), x + l / 2, y); c.stroke(); } c.globalAlpha = 1;
    for (const [x, y, r, kuat] of KAKI) for (let i = 0; i < 6; i++) { const u = (w * .2 + i / 6 + y * .01) % 1; awan(x + Math.sin(i * 2.4 + y) * r * .8, y - u * r * .8, r * (.7 + u), r * (.42 + u * .5), Math.sin(u * Math.PI) * kuat); }
  }

  // Two bushes in the lower corners; a gust reaches the left one first.
  function rumpun(t, w, besar, turun) { for (const kanan of [0, 1]) { const mulai = 4.1 + kanan * .35, tumbuh = step(t, mulai, mulai + 2.9), s = besar * (kanan ? .88 : 1); if (tumbuh <= 0) continue; c.save(); c.translate(kanan ? 390 : 0, H + turun); if (kanan) c.scale(-1, 1); lukis(c, 'rumpun', -16, 6 - s, s * ATLAS.rumpun[0] / ATLAS.rumpun[1], s, { waktu: w, letak: kanan, tumbuh: 1 - (1 - tumbuh) ** 1.6, kuat: 1.15, cermin: Boolean(kanan) }); c.restore(); } }
  function pohon(x, dasar, tinggi, kanan, tumbuh, w) { if (tumbuh <= 0) return; c.save(); if (kanan) { c.translate(390, 0); c.scale(-1, 1); } lukis(c, 'pohon', x, dasar - tinggi, tinggi * ATLAS.pohon[0] / ATLAS.pohon[1], tinggi, { waktu: w, letak: kanan, tumbuh, kuat: .62, cermin: Boolean(kanan) }); c.restore(); }

  function kupu(image, x, y, besar, arah, lipat) {
    // Seen from above: each half folds up around the body.
    const w = image.naturalWidth, h = image.naturalHeight, s = besar / w; c.save(); c.translate(x, y); c.rotate(arah); for (const sisi of [-1, 1]) { c.save(); c.scale(s * lipat, s); c.drawImage(image, sisi < 0 ? 0 : w / 2, 0, w / 2, h, sisi < 0 ? -w / 2 : 0, -h / 2, w / 2, h); c.restore(); } c.globalAlpha = 1; c.drawImage(image, w * .455, 0, w * .09, h, -w * .045 * s, -h / 2 * s, w * .09 * s, h * s); c.restore();
  }
  function terbang(t, w) {
    for (const [nama, mulai, lama, besar, titik] of KUPU) { const u = (t - mulai) / lama; if (u <= 0 || u >= 1) continue; const di = u => { const v = clamp(u) * (titik.length - 1), i = Math.min(titik.length - 2, Math.floor(v)), f = v - i, [a, b, d, e] = [titik[Math.max(0, i - 1)], titik[i], titik[i + 1], titik[Math.min(titik.length - 1, i + 2)]], k = n => .5 * (2 * b[n] + (d[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * f * f + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * f ** 3); return [k(0), k(1) * H]; };
      const [x, y] = di(u), [x2, y2] = di(u + .02), kepak = Math.abs(Math.sin(w * 11 + mulai)); kupu(gambar[nama], x, y - kepak * 5, besar, clamp(Math.atan2(y2 - y, x2 - x) + Math.PI / 2, -1.15, 1.15), .3 + kepak * .7); }
  }
  // Gold leaves that a gust takes along.
  function helai(t, w) { const { helai: daun } = gambar; for (const { mulai, y, besar, putar, laju } of HELAI) { const u = (t - mulai) * laju; if (u <= 0 || u > 7) continue; const x = -14 + u * 62 + Math.sin(u * 1.4 + putar) * 16, turun = H * y + u * u * 7 + u * 26 + Math.sin(u * 2.3 + putar) * 9, k = besar * 2 / daun.naturalHeight; c.save(); c.globalAlpha = Math.min(1, u * 2, (7 - u) * 1.4); c.translate(x, turun); c.rotate(putar + u * 1.7); c.scale(k * (.35 + .65 * Math.abs(Math.cos(u * 2.6 + putar))), k); c.drawImage(daun, -daun.naturalWidth / 2, -daun.naturalHeight / 2); c.restore(); } c.globalAlpha = 1; }

  /** The cover photo as the page shows it, so the first moment of the opening is the cover itself. */
  function lembar() { const { naturalWidth: w, naturalHeight: h } = foto, { x = 50, y = 50, zoom = 1 } = potong, k = Math.max(390 / w, H / h) * zoom; c.drawImage(foto, (390 - w * k) * x / 100, (H - h * k) * y / 100, w * k, h * k); }

  /** t: seconds since the opening began; SELESAI and later is the resting view of the lake. `w` drives water and wind. */
  function lihat(t, w = jam()) {
    if (!siap) return; c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; const berfoto = Boolean(foto?.naturalWidth);
    const g0 = clamp(H / 844, .74, 1.1) * .292, lantai = H * .868, cx = 195, cy = lantai - (TINGGI - perut) * g0; // the gate at rest
    const mundur = berfoto ? halus(step(t, .2, 3.1)) : 1, dekat = halus(step(t, 4, 7)) * .09, maju = halus(step(t, 7.3, 10.7)), z = Math.exp(mix(Math.log(7.6), 0, mundur)) * (1 + dekat) * Math.exp(Math.log(5.2) * (step(t, 7.3, 10.5) ** 2 * .45 + maju * .55)), g = g0 * z;
    const tutup = berfoto ? halus(step(t, 2.7, 4.4)) : 1, buka = halus(step(t, 6.7, 8.8)), rapat = tutup - buka;
    // The wall: pale paper with a faint forest, a little further off than the gate.
    if (maju < 1) {
      const k = Math.max(390 / 1080, H / 1920) * (1 + (z - 1) * .3), { kertas } = gambar; c.drawImage(kertas, cx - 540 * k, cy - (cy / (Math.max(390 / 1080, H / 1920) || 1)) * k, 1080 * k, 1920 * k);
      const dasar = cy + (TINGGI - perut) * g, air = c.createLinearGradient(0, dasar - 10 * z, 0, dasar + 110 * z); air.addColorStop(0, 'rgba(201,217,233,0)'); air.addColorStop(.25, 'rgba(196,214,232,.75)'); air.addColorStop(1, 'rgba(160,188,217,.95)'); c.fillStyle = air; c.fillRect(0, dasar - 10 * z, 390, Math.max(0, H - dasar + 10 * z));
      c.save(); c.translate(cx, dasar - 2 * z); c.scale(1, .075); const bayang = c.createRadialGradient(0, 0, 90 * z, 0, 0, 178 * z); bayang.addColorStop(0, 'rgba(22,50,95,.42)'); bayang.addColorStop(1, 'rgba(22,50,95,0)'); c.fillStyle = bayang; c.fillRect(-190 * z, -190 * z, 380 * z, 380 * z); c.restore();
    }
    // What is seen through the opening: first the photo, then the leaves, then the lake.
    c.save(); if (maju < 1) { c.translate(cx, cy); c.scale(g, g); c.clip(bukaan); c.scale(1 / g, 1 / g); c.translate(-cx, -cy); }
    if (berfoto && buka <= 0) { const s = (1 + (.8 * z) ** -5) ** -.2, e = clamp((1 - s) / (1 - (1 + .8 ** -5) ** -.2)), y = H * .56; c.save(); c.translate(cx, mix(y, cy + 6, e)); c.scale(s, s); c.translate(-cx, -y); lembar(); c.restore(); }
    else if (buka > 0 || !berfoto) {
      const penuh = Math.max(390 / 1125, H / 2000), jauh = halus(step(t, 7.3, 11)), k = Math.max(mix(penuh * .66, penuh, jauh), Math.min(195, 431 * g) / 556); c.save(); c.translate(mix(cx, 195, jauh), mix(cy - 4, 1180 * penuh, jauh)); c.scale(k, k); c.translate(-562, -1180); alam(w); c.restore();
      // Trees close to the gate slip past on both sides while the camera walks in.
      const lewat = step(t, 7.2, 10.2) ** 1.5; if (lewat < 1 && jauh < 1) for (const kanan of [0, 1]) { const tinggi = 128 * (1 + lewat * 5.4) * g0 / .292, nama = kanan ? 'semak-kanan' : 'semak-kiri', [aw, ah] = ATLAS[nama], lebar = tinggi * aw / ah; lukis(c, nama, cx + (kanan ? 1 : -1) * (96 + lewat * 420) * g0 / .292 - lebar / 2, cy + (156 + lewat * 420) * g0 / .292 - tinggi, lebar, tinggi, { waktu: w, letak: kanan, kuat: .5 }); }
    }
    if (rapat > 0) {
      const [px, py, pw, ph] = panel, image = gambar.gunungan, iw = image.naturalWidth, ih = image.naturalHeight; c.save(); c.translate(cx, cy); c.scale(g, g);
      for (const sisi of [-1, 1]) { const geser = sisi * (1 - rapat) * pw * .53; if (rapat < .999) { const tepi = c.createLinearGradient(geser, 0, geser - sisi * 90, 0), gelap = .42 * Math.min(1, (1 - rapat) * 9); tepi.addColorStop(0, `rgba(10,26,54,${gelap})`); tepi.addColorStop(1, 'rgba(10,26,54,0)'); c.fillStyle = tepi; c.fillRect(Math.min(geser, geser - sisi * 90), py - perut, 90, ph); } c.drawImage(image, sisi < 0 ? 0 : iw / 2, 0, iw / 2, ih, (sisi < 0 ? px - tengah : 0) + geser, py - perut, pw / 2, ph); }
      if (rapat > .998) { c.fillStyle = 'rgba(12,30,62,.55)'; c.fillRect(-1.2, py - perut, 2.4, ph); } c.restore();
    }
    if (maju < 1) { c.save(); c.translate(cx, cy); c.scale(g, g); c.lineJoin = 'round'; for (const [lebar, a] of [[46, .1], [24, .14], [10, .2]]) { c.strokeStyle = `rgba(12,30,62,${a})`; c.lineWidth = lebar; c.stroke(bukaan); } c.restore(); }
    c.restore();
    if (maju < 1) c.drawImage(gambar.bingkai, cx - tengah * g, cy - perut * g, LEBAR * g, TINGGI * g);
    // Gold trees: two before the gate, and later two on the shore of the lake.
    const lebih = 1 + (Math.max(1, z / 1.09) - 1) * .9, hilang = 1 - step(t, 9, 9.9); if (t > 3.5 && hilang > 0) { c.save(); c.globalAlpha = hilang; c.translate(cx, cy); c.scale(lebih, lebih); c.translate(-cx, -cy); for (const kanan of [0, 1]) pohon((kanan ? -236 : -204) * H / 844, H * (kanan ? .945 : .958), H * 1.02, kanan, halus(step(t, 3.5 + kanan * .25, 6.6 + kanan * .25)), w); c.restore(); }
    const tepi = halus(step(t, 9.1, 11.6)); for (const kanan of [0, 1]) pohon(-62, H * .845, H * (kanan ? .455 : .5), kanan, tepi, w);
    const dorong = Math.sin(step(t, 7.6, 11) * Math.PI); helai(t, w); rumpun(t, w, clamp(H * .3, 190, 262) * (1 + dorong * .2), dorong * 34); terbang(t, w);
  }
  const selesaiMuat = Promise.all([...GAMBAR.map(nama => muat(`${FOLDER}${nama}.webp`).then(image => { gambar[nama] = image; })), ...TANAMAN.map(tanam)]).then(() => { siapkanAir(); siap = true; ukur(); });
  return { siap: selesaiMuat, lihat, ukur, ada: () => siap, /* a slower phone gets a coarser picture instead of a stuttering one */ ringankan() { if (mutu > 1) { mutu = Math.max(1, mutu * .7); ukur(); } }, foto: (image, crop = potong) => { foto = image; potong = crop; } };
}
