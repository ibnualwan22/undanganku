import { ayunan, embus, jam, lukis, tanam } from './angin.js';
import { TAU, clamp, halus, kain, keluar, kurva, lembar, mix, muat, step } from './film.js';
import { ATLAS, GERBANG } from './gerbang-bulan-atlas.js';

// The opening of Gerbang Bulan. The camera backs out of the cover photo until it hangs in a moon gate; two leaves with phoenixes
// close over it, lanterns light up, a plum tree and peonies grow and two magpies land. The leaves open on a lake at night, the
// camera walks in, and the moon rises from behind the mountains to the place where the names are written. The page is 390 wide.
export const SELESAI = 12, TANPA_FOTO = 3.9; // the end, and where an opening without a cover photo begins
/** Where the moon comes to rest on a page of 390 x H; the names on the page stand in the same circle (see gerbang-bulan.css). */
export const BULAN = 154, bulanDi = H => Math.max(BULAN + 24, H * .25);
const FOLDER = '/assets/gerbang-bulan/', GAMBAR = ['telaga', 'gunung', 'tembok', 'pintu', 'bulan', 'awan-1', 'awan-2', 'awan-3', 'lampion-bulat', 'lampion-lonjong', 'murai-naik', 'murai-turun', 'murai-layang', 'murai-kanan', 'murai-kiri', 'bebek-jantan', 'bebek-betina'], TANAMAN = ['pohon', 'rumpun', 'teratai-kiri', 'teratai-kanan'];
const [LEBAR, TINGGI] = ATLAS.tembok, { x: GX, y: GY, jari: R } = GERBANG;
// Lanterns under the eaves, in pixels of tembok.webp: where the hook is, how wide, and when it is lit.
const KAIT = 241, LAMPU = [['lampion-bulat', 968, 150, 4.3], ['lampion-lonjong', 850, 76, 4.65], ['lampion-lonjong', 230, 76, 4.95], ['lampion-bulat', 112, 150, 5.25]];
// Magpies: when they set off, how long they fly, where on the tree they land (parts of its picture), and the way there (x, and y as a share of the height).
const MURAI = [{ mulai: 5.1, lama: 1.75, di: [.421, .2172], arah: 1, titik: [[-70, .46], [-10, .3], [50, .17]] }, { mulai: 5.4, lama: 1.5, di: [.612, .2556], arah: -1, titik: [[470, .06], [390, .2], [290, .2]] }];
const KELOPAK = Array.from({ length: 15 }, (_, i) => ({ mulai: 4.6 + i * .77, x: (i * 97 % 41) / 41, y: .03 + (i * 37 % 23) / 88, besar: 3.4 + (i * 7) % 4 * .7, putar: i * 1.9, laju: .82 + (i % 4) * .13, warna: ['#d9574f', '#eba49a', '#c8353a', '#f3c3b6'][i % 4] }));
const KUNANG = Array.from({ length: 16 }, (_, i) => ({ x: 20 + (i * 83) % 350, y: .5 + (i * 29 % 37) / 95, laju: .5 + (i % 5) * .13, fase: i * 2.3 }));

export function buatFilm(canvas, { foto = null, potong = {} } = {}) {
  const c = canvas.getContext('2d', { alpha: false }), gambar = {}; let H = 844, S = 2, mutu = 2, siap = false, malam, depan, langit, sinar, hangat; const redup = {};
  function ukur() { const box = canvas.getBoundingClientRect(); if (!box.width) return; const d = Math.min(mutu, devicePixelRatio || 1), w = Math.round(box.width * d), h = Math.round(box.height * d); S = box.width / 390 * d; H = box.height / box.width * 390; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
  const bola = (warna, inti) => { const k = kain(128, 128), p = k.getContext('2d'), g = p.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${warna},${inti})`); g.addColorStop(.35, `rgba(${warna},${inti * .42})`); g.addColorStop(.7, `rgba(${warna},${inti * .1})`); g.addColorStop(1, `rgba(${warna},0)`); p.fillStyle = g; p.fillRect(0, 0, 128, 128); return k; };
  const pancar = (image, x, y, r, a) => { if (a <= .004) return; c.globalAlpha = Math.min(1, a); c.drawImage(image, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };

  function siapkan() {
    // The wall at night, the lanterns before they are lit, and the mountains that stand before the moon.
    const { tembok, telaga, gunung } = gambar; malam = kain(LEBAR, TINGGI); let p = malam.getContext('2d'); p.drawImage(tembok, 0, 0); p.globalCompositeOperation = 'multiply'; const g = p.createLinearGradient(0, 0, 0, TINGGI); g.addColorStop(0, '#a6b9b5'); g.addColorStop(.3, '#cfc8c2'); g.addColorStop(.7, '#c4beb8'); g.addColorStop(1, '#8b9492'); p.fillStyle = g; p.fillRect(0, 0, LEBAR, TINGGI); p.globalCompositeOperation = 'destination-in'; p.drawImage(tembok, 0, 0);
    for (const nama of ['lampion-bulat', 'lampion-lonjong']) { const [w, h] = ATLAS[nama], k = redup[nama] = kain(w, h); p = k.getContext('2d'); p.drawImage(gambar[nama], 0, 0); p.globalCompositeOperation = 'source-atop'; p.fillStyle = 'rgba(46,10,18,.6)'; p.fillRect(0, 0, w, h); }
    const K = telaga.naturalWidth / 1125; depan = kain(Math.round(1125 * K), Math.round(420 * K)); p = depan.getContext('2d'); p.drawImage(telaga, 0, 840 * K, 1125 * K, 420 * K, 0, 0, depan.width, depan.height); p.globalCompositeOperation = 'destination-in'; p.drawImage(gunung, 0, 0, depan.width, depan.height);
    langit = kain(9, 1); langit.getContext('2d').drawImage(telaga, 0, 0, telaga.naturalWidth, 10, 0, 0, 9, 1); sinar = bola('250,238,206', .9); hangat = bola('255,170,92', .85);
  }

  function bebek(nama, x, y, lebar, w, fase) {
    // It sits in the water: a dim picture of itself below, and rings that widen around it.
    const image = gambar[nama], h = lebar * image.naturalHeight / image.naturalWidth, naik = Math.sin(w * 1.3 + fase) * 1.6; c.save(); c.translate(x, y + naik); c.save(); c.scale(1, -.62); c.globalAlpha = .3; c.drawImage(image, -lebar / 2 + Math.sin(w * 1.9 + fase) * 2, -4, lebar, h); c.restore();
    c.strokeStyle = '#f0e6c8'; c.lineWidth = 1.7; for (let i = 0; i < 3; i++) { const u = (w * .26 + i / 3 + fase) % 1; c.globalAlpha = (1 - u) * .42 * Math.min(1, u * 5); c.beginPath(); c.ellipse(0, -1, lebar * (.42 + u * .38), 5 + u * 13, 0, 0, TAU); c.stroke(); }
    c.globalAlpha = 1; c.drawImage(image, -lebar / 2, -h + 3, lebar, h); c.restore();
  }

  /** The lake, in pixels of the painting (1125 x 2000) laid over the page with scale k at ox, oy. `terbit` 0 to 1 is the moon on its way up. */
  function alam(t, w, k, ox, oy, terbit) {
    const { telaga, bulan } = gambar, K = telaga.naturalWidth / 1125; c.save(); c.translate(ox, oy); c.scale(k, k); c.drawImage(langit, 0, 0, 9, 1, 0, -3000, 1125, 3004); c.drawImage(telaga, 0, 0, 1125, 2000); // the sky goes on above the painting
    if (oy + 2000 * k < H) { c.save(); c.translate(0, 4000); c.scale(1, -1); c.drawImage(telaga, 0, 1700 * K, 1125 * K, 300 * K, 0, 1700, 1125, 300); c.restore(); }
    // The moon belongs to the page, not to the painting: it rises to the same place on every screen.
    const jari = mix(330, BULAN / k, terbit), mx = mix(562, (195 - ox) / k, terbit), my = mix(1400, (bulanDi(H) - oy) / k, terbit); pancar(sinar, mx, my, jari * 2.5, .34 + terbit * .28); c.drawImage(bulan, mx - jari, my - jari, jari * 2, jari * 2);
    // Clouds go by in front of its rim, never where the names are.
    for (const [nama, lebar, dy, laju, mulai] of [['awan-1', 1.5, .93, 9, .12], ['awan-2', .92, -.86, -6, .62], ['awan-3', 1.7, 1.13, -7, .7]]) { const l = lebar * jari, h = l * ATLAS[nama][1] / ATLAS[nama][0], jalan = 1125 + l * 2, x = ((mulai * jalan + w * laju) % jalan + jalan) % jalan - l * 1.5 + 562 - 1125 / 2; c.globalAlpha = clamp(terbit * 2.4 - 1.2) * .92; c.drawImage(gambar[nama], x, my + dy * jari - h / 2, l, h); } c.globalAlpha = 1;
    c.drawImage(depan, 0, 840, 1125, 420); c.drawImage(telaga, 0, 1258 * K, 1125 * K, 90 * K, 0, 1258, 1125, 90);
    // Water in long horizontal swells: the painting itself, read a little to the left or right.
    for (let y = 1346; y < 2000; y += 10) { const jauh = Math.max(0, (y - 1372) / 628), x = Math.sin(y * .052 - w * 1.4) * jauh * 8 + Math.sin(y * .021 + w * .85) * jauh * 6; c.drawImage(telaga, 14 * K * Math.min(1, jauh * 6), y * K, (1125 - 28 * Math.min(1, jauh * 6)) * K, Math.min(10.6, 2000 - y) * K, x * Math.min(1, jauh * 6) - 1, y, 1127, 10.6); }
    c.lineCap = 'round'; for (let i = 0; i < 22; i++) { const u = (i / 22 + w * .036) % 1, y = 1372 + u ** 1.3 * 600, l = 26 + u * 130, x = 566 + Math.sin(i * 2.13) * (24 + u * 92), a = Math.min(1, u * 5) * (1 - u) ** .6 * (.18 + terbit * .5) * (.6 + .4 * Math.sin(w * 1.7 + i * 1.3)); c.globalAlpha = a; c.strokeStyle = '#fbf1d6'; c.lineWidth = 2 + u * 3.6; c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y + (i % 2 ? 5 : -5), x + l / 2, y); c.stroke(); } c.globalAlpha = 1;
    pancar(hangat, 327, 1252, 120, .4 + .06 * Math.sin(w * 2.3) + .03 * Math.sin(w * 7.1)); // the lamp in the pavilion
    const temu = keluar(step(t, 8.6, 13)); bebek('bebek-jantan', mix(300, 500, temu), 1500, 112, w, 0); bebek('bebek-betina', mix(836, 634, temu), 1504, 112, w, .5);
    c.restore(); if (terbit < 1) { c.fillStyle = `rgba(7,24,27,${(1 - terbit) * .4})`; c.fillRect(0, 0, 390, H); }
  }

  /** A lantern on its hook: it swings a little in the breeze, and `nyala` 0 to 1 is its light. */
  function lampion(nama, x, y, lebar, nyala, w, letak) {
    const [aw, ah] = ATLAS[nama], h = lebar * ah / aw, sudut = -embus(w + 60 - letak * 1.1 - .35) * .055; c.save(); c.translate(x, y); c.rotate(sudut); if (nyala < 1) c.drawImage(redup[nama], -lebar * .5, 0, lebar, h); if (nyala > 0) { c.globalAlpha = nyala; c.drawImage(gambar[nama], -lebar * .5, 0, lebar, h); c.globalCompositeOperation = 'lighter'; const denyut = nyala * (1 + .06 * Math.sin(w * 2.1 + letak * 9)); pancar(hangat, 0, h * .43, lebar * 1.9, .36 * denyut); pancar(hangat, 0, h * .43, lebar * .62, .3 * denyut); } c.restore();
  }

  // A magpie flies along its way, beating its wings, glides the last bit and folds them on the branch.
  function murai(t, w, tempat) {
    for (const { mulai, lama, di, arah, titik } of MURAI) {
      const u = (t - mulai) / lama; if (u <= 0) continue; const [tx, ty] = tempat(di, w), besar = .2 * H / 844, taruh = (nama, x, y, putar, balik) => { const [aw, ah] = ATLAS[nama], kaki = { 'murai-kanan': [.55, .985], 'murai-kiri': [.4, .985] }[nama] || [.55, .5]; c.save(); c.translate(x, y); c.rotate(putar); c.scale(balik ? -besar : besar, besar); c.drawImage(gambar[nama], -aw * kaki[0], -ah * kaki[1]); c.restore(); };
      if (u >= 1) { const v = (t - mulai - lama), angguk = Math.exp(-v * 5) * Math.sin(v * 16) * .07 + Math.max(0, Math.sin(w * .9 + mulai * 3) - .93) * 1.1; taruh(arah > 0 ? 'murai-kanan' : 'murai-kiri', tx, ty + Math.exp(-v * 7) * 3, angguk * arah, false); continue; }
      const jalur = kurva([...titik.map(([x, y]) => [x, y * H]), [tx, ty - 8 * H / 844]]), e = 1 - (1 - u) ** 1.35, [x, y] = jalur(e), [x2, y2] = jalur(Math.min(1, e + .03)), miring = clamp(Math.atan2(y2 - y, Math.abs(x2 - x) + 1), -.5, .6) * .6, kepak = (t * 7.2) % 1; taruh(u > .86 ? 'murai-naik' : u > .62 && kepak > .35 ? 'murai-layang' : kepak < .5 ? 'murai-naik' : 'murai-turun', x, y + (kepak < .5 ? 2 : -2), miring * arah, arah < 0);
    }
  }
  // Petals that a gust takes along; on the lake they go on coming, a few at a time.
  function kelopak(t, w) { for (const { mulai, x: x0, y: y0, besar, putar, laju, warna } of KELOPAK) { if (t < mulai) continue; const u = ((t - mulai) * laju) % 11.5; if (u > 8) continue; const y = t - u / laju > 7 ? .47 + y0 * .9 : y0, x = -30 + x0 * 230 + u * 40 + Math.sin(u * 1.3 + putar) * 15, turun = H * y + u * u * 6 + u * 30 + Math.sin(u * 2.2 + putar) * 9, buka = .3 + .7 * Math.abs(Math.cos(u * 2.4 + putar)); c.save(); c.globalAlpha = Math.min(1, u * 2, (8 - u) * 1.2) * .95; c.translate(x, turun); c.rotate(putar + u * 1.5); c.scale(besar * buka, besar); c.fillStyle = warna; c.beginPath(); c.moveTo(0, 1.05); c.bezierCurveTo(-1.35, .35, -1.05, -1.05, -.18, -.95); c.quadraticCurveTo(0, -.72, .18, -.95); c.bezierCurveTo(1.05, -1.05, 1.35, .35, 0, 1.05); c.fill(); c.globalAlpha *= .35; c.strokeStyle = '#7d1a27'; c.lineWidth = .16; c.beginPath(); c.moveTo(0, .95); c.lineTo(0, -.4); c.stroke(); c.restore(); } c.globalAlpha = 1; }
  function kunang(t, w) { const ada = step(t, 9.4, 12); if (ada <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; for (const { x, y, laju, fase } of KUNANG) { const a = Math.max(0, Math.sin(w * laju * 1.7 + fase)) ** 2 * ada, px = x + Math.sin(w * laju * .6 + fase) * 26, py = H * y + Math.cos(w * laju * .47 + fase * 1.7) * 22; pancar(sinar, px, py, 8, a * .75); pancar(sinar, px, py, 2.4, a); } c.restore(); }

  /** t: seconds since the opening began; SELESAI and later is the resting view of the lake. `w` drives water, wind and light. */
  function lihat(t, w = jam()) {
    if (!siap) return; c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'; const berfoto = Boolean(foto?.naturalWidth);
    const g0 = 390 / LEBAR * 1.1, cx = 195, cy = Math.max(H * .5, H - (TINGGI - GY) * g0 + 6), jauh = 1.07 * Math.hypot(195, Math.max(cy, H - cy)) / (R * g0); // the gate at rest, and how near the camera is when all of the page lies inside it
    const mundur = berfoto ? halus(step(t, .2, 3.2)) : 1, dekat = halus(step(t, 4.2, 7.4)) * .08, maju = halus(step(t, 7.7, 10.9)), z = Math.exp(mix(Math.log(jauh), 0, mundur)) * (1 + dekat) * Math.exp(Math.log(jauh * 1.12) * (step(t, 7.7, 10.7) ** 2 * .4 + maju * .6)), g = g0 * z, dalam = maju >= 1;
    const tutup = berfoto ? halus(step(t, 2.9, 4.5)) : 1, buka = halus(step(t, 7, 9)), rapat = tutup - buka, terbit = halus(step(t, 7.9, 11.9)), masuk = halus(step(t, 7.7, 11.2));
    // The lake, seen over the wall and through the gate: further off at first, then as large as the page.
    const penuh = Math.max(390 / 1125, H / 2000), k = mix(Math.max(390 / 1125 * 1.03, penuh * .74), penuh, masuk) * (1 + Math.max(0, z - 1) * .02 * (1 - masuk)), ox = 195 - 562.5 * k, oy = mix(cy - 1190 * k, Math.min(0, (H - 2000 * k) * .7), masuk); alam(t, w, k, ox, oy, terbit);
    if (!dalam) {
      c.save(); c.beginPath(); c.arc(cx, cy, (R + 2) * g, 0, TAU); c.clip();
      if (berfoto && buka <= 0) { const s = (1 + (.8 * z) ** -5) ** -.2, e = clamp((1 - s) / (1 - (1 + .8 ** -5) ** -.2)), y = H * .505; c.translate(cx, mix(y, cy + 4, e)); c.scale(s, s); c.translate(-cx, -y); lembar(c, foto, potong, H); c.setTransform(S, 0, 0, S, 0, 0); }
      if (rapat > 0) {
        const r = (R + 5) * g, image = gambar.pintu, iw = image.naturalWidth, ih = image.naturalHeight, geser = (1 - rapat) * r * 1.04;
        for (const sisi of [-1, 1]) { const x = cx + sisi * geser; if (rapat < .999) { const tepi = c.createLinearGradient(x, 0, x - sisi * 26 * z, 0), gelap = .5 * Math.min(1, (1 - rapat) * 9); tepi.addColorStop(0, `rgba(24,4,8,${gelap})`); tepi.addColorStop(1, 'rgba(24,4,8,0)'); c.fillStyle = tepi; c.fillRect(Math.min(x, x - sisi * 26 * z), cy - r, 26 * z, r * 2); } c.drawImage(image, sisi < 0 ? 0 : iw / 2, 0, iw / 2, ih, sisi < 0 ? x - r : x, cy - r, r, r * 2); }
        c.fillStyle = `rgba(30,5,10,${.18 * rapat})`; c.fillRect(cx - r, cy - r, r * 2, r * 2); if (rapat > .998) { c.fillStyle = 'rgba(30,5,10,.7)'; c.fillRect(cx - .45 * z, cy - r, .9 * z, r * 2); }
      }
      const bayang = c.createRadialGradient(cx, cy, (R - 40) * g, cx, cy, (R + 2) * g); bayang.addColorStop(0, 'rgba(20,6,8,0)'); bayang.addColorStop(.6, 'rgba(20,6,8,.12)'); bayang.addColorStop(1, 'rgba(20,6,8,.52)'); c.fillStyle = bayang; c.fillRect(0, 0, 390, H); c.restore();
      c.drawImage(malam, cx - GX * g, cy - GY * g, LEBAR * g, TINGGI * g);
      // Lanterns, and their light on the plaster.
      for (const [nama, x, lebar, mulai] of LAMPU) { const u = t - mulai, nyala = u <= 0 ? 0 : u < .55 ? [.45, .12, .7, .4][Math.floor(u / .14)] ?? .8 : mix(.8, 1, step(u, .55, 1)), px = cx + (x - GX) * g, py = cy + (KAIT - GY) * g; if (px > -200 && px < 590) lampion(nama, px, py, lebar * g, nyala, w, x / LEBAR); }
    }
    // Before the gate: a plum tree on the left with its birds, and peonies in both corners. The camera leaves them behind.
    const lebih = 1 + (Math.max(1, z / 1.08) - 1) * .85, hilang = 1 - step(t, 9.4, 10.4); if (t > 3.6 && hilang > 0) {
      c.save(); c.globalAlpha = hilang; c.translate(cx, cy); c.scale(lebih, lebih); c.translate(-cx, -cy); const th = H * .985, tw = th * ATLAS.pohon[0] / ATLAS.pohon[1], tx = -.205 * tw, ty = H * 1.012 - th, angin = { waktu: w, letak: 0, kuat: .42 };
      lukis(c, 'pohon', tx, ty, tw, th, { ...angin, tumbuh: halus(step(t, 3.6, 6.6)) }); murai(t, w, ([u, v]) => { const [dx, dy] = ayunan('pohon', u, v, angin); return [tx + (u + dx) * tw, ty + (v + dy) * th]; }); c.restore();
      const turun = step(t, 7.9, 10.2) ** 2 * H * .5, besar = clamp(H * .29, 186, 252) * (1 + step(t, 7.7, 10.2) ** 2 * .5); for (const kanan of [0, 1]) { const mulai = 4.3 + kanan * .35, tumbuh = step(t, mulai, mulai + 2.8), s = besar * (kanan ? 1 : .74); if (tumbuh <= 0) continue; c.save(); c.translate(kanan ? 390 : 0, H + turun); if (kanan) c.scale(-1, 1); lukis(c, 'rumpun', -14 - turun * .3, 7 - s, s * ATLAS.rumpun[0] / ATLAS.rumpun[1], s, { waktu: w, letak: kanan, tumbuh: 1 - (1 - tumbuh) ** 1.6, kuat: 1.1, cermin: Boolean(kanan) }); c.restore(); }
    }
    // Lotus close by on the lake.
    for (const [nama, x, tinggi, mulai, letak] of [['teratai-kiri', -.2, .362, 10, 0], ['teratai-kanan', .5, .3, 10.25, 1]]) { const tumbuh = step(t, mulai, mulai + 2.7); if (tumbuh <= 0) continue; const h = clamp(H * tinggi, 150, 420), l = h * ATLAS[nama][0] / ATLAS[nama][1]; lukis(c, nama, x < 0 ? l * x : 390 - l * .86, H * .992 - h + (1 - keluar(tumbuh)) * 34, l, h, { waktu: w, letak, tumbuh: 1 - (1 - tumbuh) ** 1.5, kuat: 1.15 }); }
    kunang(t, w); kelopak(t, w);
  }
  const selesaiMuat = Promise.all([...GAMBAR.map(nama => muat(`${FOLDER}${nama}.webp`).then(image => { gambar[nama] = image; })), ...TANAMAN.map(tanam)]).then(() => { siapkan(); siap = true; ukur(); });
  return { siap: selesaiMuat, lihat, ukur, ada: () => siap, /* a slower phone gets a coarser picture instead of a stuttering one */ ringankan() { if (mutu > 1) { mutu = Math.max(1, mutu * .7); ukur(); } }, foto: (image, crop = potong) => { foto = image; potong = crop; } };
}
