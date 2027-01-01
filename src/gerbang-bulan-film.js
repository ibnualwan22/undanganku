import { jam, lukis, tanam } from './angin.js';
import { ATLAS, GERBANG } from './gerbang-bulan-atlas.js';

// The opening of Gerbang Bulan, drawn from one clock: lihat(t) gives the same picture for the same t. The camera backs out of
// the cover photo until it hangs inside a crimson Moon Gate, two carved doors with paired phoenixes close over it, plum trees
// and peonies grow, magpies cross the courtyard, and the doors open again onto a moon-bridge lake with Mandarin ducks and koi.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const step = (t, a, b) => clamp((t - a) / (b - a)), halus = k => k * k * k * (k * (k * 6 - 15) + 10);
export const SELESAI = 11.2, TANPA_FOTO = 3.6; // the end, and where an opening without a cover photo begins
const FOLDER = '/assets/gerbang-bulan/';
const GAMBAR = ['latar', 'kertas', 'bingkai', 'panel', 'helai', 'awan-1', 'awan-2', 'awan-3', 'koi-1', 'koi-2', 'koi-3', 'bebek-kiri', 'bebek-kanan', 'daun-apung', 'burung-naik', 'burung-datar', 'burung-turun'];
const TANAMAN = ['rumpun', 'pohon', 'semak-kiri', 'semak-kanan'];
const muat = src => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = src; });
const kain = (w, h) => { const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; return canvas; };

// Mountain mist pockets, upper clouds, swimming koi paths, and magpies crossing the Moon Gate courtyard.
const KABUT = [[330, 965, 130, .42], [585, 990, 165, .48], [825, 960, 125, .38]];
const AWAN = [['awan-1', 595, 400, .38, .013, .12], ['awan-2', 645, 340, .32, -.009, .54], ['awan-3', 690, 420, .35, .011, .81]];
const KOI = [['koi-1', 565, 1715, 225, 74, .11, 0, 114], ['koi-2', 495, 1775, -195, 62, .09, 2.2, 102], ['koi-3', 640, 1665, 175, -54, .1, 4.3, 108]];
const BURUNG = [
  [4.9, 5.1, 48, [[-48, .58], [66, .47], [160, .49], [255, .36], [340, .26], [442, .12]]],
  [5.8, 5.0, 40, [[438, .64], [332, .54], [252, .58], [168, .44], [82, .38], [-52, .22]]],
  [7.3, 3.8, 36, [[-44, .32], [62, .39], [156, .33], [244, .4], [334, .45], [436, .39]]],
];
const HELAI = Array.from({ length: 11 }, (_, i) => ({ mulai: 4.3 + i * .72, y: .07 + (i * 37 % 25) / 100, besar: 5 + (i * 7) % 5, putar: i * 1.9, laju: 1 + (i % 3) * .22 }));

export function buatFilm(canvas, { foto = null, potong = {} } = {}) {
  const c = canvas.getContext('2d', { alpha: false }), gambar = {}, bukaan = new Path2D();
  let H = 844, S = 2, mutu = 2, siap = false, kabut;
  const { lubang, tengah, perut, atap, panel } = GERBANG;
  [...lubang.map(([y, w]) => [w, y]), ...lubang.toReversed().map(([y, w]) => [-w, y])].forEach(([x, y], i) => bukaan[i ? 'lineTo' : 'moveTo'](x, y - perut));
  bukaan.closePath();
  const [LEBAR, TINGGI] = ATLAS.bingkai;

  function ukur() {
    const box = canvas.getBoundingClientRect(); if (!box.width) return;
    const d = Math.min(mutu, devicePixelRatio || 1), w = Math.round(box.width * d), h = Math.round(box.height * d);
    S = box.width / 390 * d; H = box.height / box.width * 390;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }

  function siapkanKabut() {
    kabut = kain(128, 128);
    const k = kabut.getContext('2d'), g = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(247,239,225,.92)'); g.addColorStop(.48, 'rgba(245,236,220,.46)'); g.addColorStop(1, 'rgba(245,236,220,0)');
    k.fillStyle = g; k.fillRect(0, 0, 128, 128);
  }
  const embun = (x, y, w, h, a) => { if (a <= .003) return; c.globalAlpha = a; c.drawImage(kabut, x - w, y - h, w * 2, h * 2); c.globalAlpha = 1; };

  function ikan(nama, cx, cy, rx, ry, laju, fase, panjang, w) {
    const image = gambar[nama]; if (!image) return;
    const pos = u => [cx + Math.cos(u) * rx + Math.sin(u * 2) * 24, cy + Math.sin(u) * ry];
    const u = w * laju + fase, [x, y] = pos(u), [x2, y2] = pos(u + .025), arah = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
    const iw = image.naturalWidth, ih = image.naturalHeight, k = panjang / ih, r = (w * .45 + fase) % 1;
    c.save(); c.translate(x, y); c.scale(1, .44); c.strokeStyle = 'rgba(253,247,234,.28)'; c.lineWidth = 2;
    c.globalAlpha = (1 - r) * .45; c.beginPath(); c.arc(0, 0, 18 + r * 46, 0, Math.PI * 2); c.stroke(); c.restore();
    c.save(); c.translate(x, y); c.rotate(arah); c.globalAlpha = .66;
    const n = 5, sh = ih / n;
    for (let j = 0; j < n; j++) {
      const goyang = Math.sin(w * 6.4 - j * .85 + fase) * j * j * 1.15;
      c.drawImage(image, 0, j * sh, iw, sh + .8, -iw * k / 2 + goyang, (-ih / 2 + j * sh) * k, iw * k, (sh + .9) * k);
    }
    c.restore(); c.globalAlpha = 1;
  }

  function bebek(nama, x, y, lebar, f, w) {
    const image = gambar[nama]; if (!image) return;
    const tinggi = lebar * image.naturalHeight / image.naturalWidth, naik = Math.sin(w * 1.9 + f) * 2.6;
    c.save(); c.translate(x, y + naik);
    c.globalAlpha = .18; c.strokeStyle = '#fdf7ea'; c.lineWidth = 2.2;
    c.beginPath(); c.ellipse(0, tinggi * .42, lebar * .54, tinggi * .13, 0, 0, Math.PI * 2); c.stroke();
    c.save(); c.translate(0, tinggi * .82); c.scale(1, -.45); c.globalAlpha = .22;
    c.drawImage(image, -lebar / 2, -tinggi / 2, lebar, tinggi); c.restore();
    c.globalAlpha = 1; c.drawImage(image, -lebar / 2, -tinggi / 2, lebar, tinggi);
    c.restore();
  }

  /** The moon-bridge garden lake, in pixels of the painting (1125 x 2000). */
  function alam(w) {
    const { latar } = gambar, K = latar.naturalWidth / 1125;
    c.fillStyle = '#f4e7d2'; c.fillRect(0, -600, 1125, 602);
    c.save(); c.translate(0, 4000); c.scale(1, -1); c.drawImage(latar, 0, 1620 * K, 1125 * K, 380 * K, 0, 1620, 1125, 380); c.restore();
    c.drawImage(latar, 0, 0, 1125, 2000);
    // Painted Gongbi clouds drift slowly above the karst peaks.
    for (const [nama, y, lebar, kuat, laju, awal] of AWAN) {
      const im = gambar[nama], u = ((w * laju + awal) % 1 + 1) % 1, tinggi = lebar * im.naturalHeight / im.naturalWidth;
      c.globalAlpha = Math.sin(u * Math.PI) * kuat;
      c.drawImage(im, -260 + u * (1125 + 520) - lebar / 2, y - tinggi / 2, lebar, tinggi);
    }
    c.globalAlpha = 1;
    // Soft valley mist glides behind the stone moon bridge.
    for (const [x, y, r, kuat] of KABUT) for (let i = 0; i < 4; i++) {
      const u = (w * .08 + i / 4 + x * .001) % 1;
      embun(x + (u - .5) * r * 1.9, y + Math.sin(i * 2.1 + w * .3) * 14, r * (.85 + u * .5), r * .36, Math.sin(u * Math.PI) * kuat);
    }
    // The lake moves in horizontal swells below the bridge piers, shimmering the circular moon-arch reflection.
    for (let y = 1380; y < 2000; y += 9) {
      const jauh = (y - 1370) / 630, x = Math.sin(y * .048 - w * 1.45) * (1.2 + jauh * 6.5) + Math.sin(y * .02 + w * .85) * jauh * 4.5;
      c.drawImage(latar, 14 * K, y * K, 1097 * K, Math.min(9.6, 2000 - y) * K, x - 1, y, 1127, 9.6);
    }
    for (let i = 0; i < 15; i++) {
      const u = (i / 15 + w * .042) % 1, y = 1410 + u ** 1.35 * 520, l = 38 + u * 190, x = 562 + Math.sin(i * 2.27) * (36 + u * 185);
      c.globalAlpha = Math.min(1, u * 5) * (1 - u) ** .8 * .62; c.strokeStyle = '#fdf6e7'; c.lineWidth = 1.8 + u * 3.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y + (i % 2 ? 4 : -4), x + l / 2, y); c.stroke();
    }
    c.globalAlpha = 1;
    // Three Gongbi koi glide beneath the water surface, and a pair of Mandarin ducks float by the lotus pads.
    for (const spek of KOI) ikan(...spek, w);
    const apung = gambar['daun-apung'];
    if (apung) { const ah = 135 * apung.naturalHeight / apung.naturalWidth; c.globalAlpha = .92; c.drawImage(apung, 770 + Math.sin(w * .8) * 4, 1500 + Math.cos(w * 1.1) * 2, 135, ah); c.globalAlpha = 1; }
    const hanyut = Math.sin(w * .28) * 16;
    bebek('bebek-kiri', 485 + hanyut, 1482, 108, 0, w);
    bebek('bebek-kanan', 605 + hanyut * .88, 1494, 102, 1.7, w);
  }

  // Two peony bushes in the lower corners; a gust reaches the left one first.
  function rumpun(t, w, besar, turun) {
    for (const kanan of [0, 1]) {
      const mulai = 4.1 + kanan * .35, tumbuh = step(t, mulai, mulai + 2.9), s = besar * (kanan ? .88 : 1);
      if (tumbuh <= 0) continue;
      c.save(); c.translate(kanan ? 390 : 0, H + turun); if (kanan) c.scale(-1, 1);
      lukis(c, 'rumpun', -16, 6 - s, s * ATLAS.rumpun[0] / ATLAS.rumpun[1], s, { waktu: w, letak: kanan, tumbuh: 1 - (1 - tumbuh) ** 1.6, kuat: 1.15, cermin: Boolean(kanan) });
      c.restore();
    }
  }
  function pohon(x, dasar, tinggi, kanan, tumbuh, w) {
    if (tumbuh <= 0) return;
    c.save(); if (kanan) { c.translate(390, 0); c.scale(-1, 1); }
    lukis(c, 'pohon', x, dasar - tinggi, tinggi * ATLAS.pohon[0] / ATLAS.pohon[1], tinggi, { waktu: w, letak: kanan, tumbuh, kuat: .62, cermin: Boolean(kanan) });
    c.restore();
  }

  function terbang(t, w) {
    const pose = ['burung-naik', 'burung-datar', 'burung-turun', 'burung-datar'];
    for (const [mulai, lama, besar, titik] of BURUNG) {
      const u = (t - mulai) / lama; if (u <= 0 || u >= 1) continue;
      const di = p => {
        const v = clamp(p) * (titik.length - 1), i = Math.min(titik.length - 2, Math.floor(v)), f = v - i;
        const [a, b, d, e] = [titik[Math.max(0, i - 1)], titik[i], titik[i + 1], titik[Math.min(titik.length - 1, i + 2)]];
        const k = n => .5 * (2 * b[n] + (d[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * f * f + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * f ** 3);
        return [k(0), k(1) * H];
      };
      const [x, y] = di(u), [x2, y2] = di(u + .02), fase = (w * 8.6 + mulai * 2.3) % 1;
      const im = gambar[pose[Math.floor(fase * 4)]], tinggi = besar * im.naturalHeight / im.naturalWidth;
      const majuX = x2 >= x ? 1 : -1, miring = clamp(Math.atan2(y2 - y, Math.abs(x2 - x)) * .52, -.42, .42);
      c.save(); c.translate(x, y - Math.sin(fase * Math.PI * 2) * 3.5); c.scale(majuX, 1); c.rotate(miring);
      c.drawImage(im, -besar / 2, -tinggi / 2, besar, tinggi); c.restore();
    }
  }

  // Pink blossom petals carried across the courtyard by the breeze.
  function helai(t) {
    const { helai: daun } = gambar;
    for (const { mulai, y, besar, putar, laju } of HELAI) {
      const u = (t - mulai) * laju; if (u <= 0 || u > 7) continue;
      const x = -14 + u * 62 + Math.sin(u * 1.4 + putar) * 16, turun = H * y + u * u * 6.5 + u * 25 + Math.sin(u * 2.3 + putar) * 9, k = besar * 2 / daun.naturalHeight;
      c.save(); c.globalAlpha = Math.min(1, u * 2, (7 - u) * 1.4); c.translate(x, turun); c.rotate(putar + u * 1.6);
      c.scale(k * (.38 + .62 * Math.abs(Math.cos(u * 2.5 + putar))), k); c.drawImage(daun, -daun.naturalWidth / 2, -daun.naturalHeight / 2); c.restore();
    }
    c.globalAlpha = 1;
  }

  /** The cover photo as the page shows it, so the first moment of the opening is the cover itself. */
  function lembar() {
    const { naturalWidth: w, naturalHeight: h } = foto, { x = 50, y = 50, zoom = 1 } = potong, k = Math.max(390 / w, H / h) * zoom;
    c.drawImage(foto, (390 - w * k) * x / 100, (H - h * k) * y / 100, w * k, h * k);
  }

  /** t: seconds since the opening began; SELESAI and later is the resting view of the lake. `w` drives water and wind. */
  function lihat(t, w = jam()) {
    if (!siap) return;
    c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.imageSmoothingQuality = 'high';
    const berfoto = Boolean(foto?.naturalWidth);
    // bingkai.webp (1000x1778) is a full-width crimson courtyard wall; g0 >= .394 keeps it edge-to-edge on every screen.
    const g0 = Math.max(.394, clamp(H / 844, .92, 1.06) * .412), cx = 195, cy = H * .55;
    const mundur = berfoto ? halus(step(t, .2, 3.1)) : 1, dekat = halus(step(t, 4, 7)) * .08, maju = halus(step(t, 7.3, 10.7));
    const z = Math.exp(mix(Math.log(5.6), 0, mundur)) * (1 + dekat) * Math.exp(Math.log(5.4) * (step(t, 7.3, 10.5) ** 2 * .45 + maju * .55)), g = g0 * z;
    const tutup = berfoto ? halus(step(t, 2.7, 4.4)) : 1, buka = halus(step(t, 6.7, 8.8)), rapat = tutup - buka;

    // Ivory silk sky above the green glazed roof tiles, and continuous stone courtyard floor below the wall.
    if (maju < 1) {
      const k0 = Math.max(390 / 1080, H / 1920), k = k0 * (1 + (z - 1) * .28), { kertas } = gambar;
      c.drawImage(kertas, cx - 540 * k, cy - (cy / (k0 || 1)) * k, 1080 * k, 1920 * k);
      const yAtap = cy - (perut - atap) * g;
      if (yAtap > 8) {
        for (const [nama, ay, lebar, laju, awal] of [['awan-1', .38, 178, .015, .2], ['awan-3', .68, 162, -.012, .65]]) {
          const im = gambar[nama], u = ((w * laju + awal) % 1 + 1) % 1, lw = lebar * z, lh = lw * im.naturalHeight / im.naturalWidth;
          c.globalAlpha = Math.sin(u * Math.PI) * .48;
          c.drawImage(im, -120 + u * 630 - lw / 2, yAtap * ay - lh / 2, lw, lh);
        }
        c.globalAlpha = 1;
      }
    }

    // What is seen through the circular Moon Gate opening: first the cover photo, then the paired-phoenix doors, then the lake.
    c.save();
    if (maju < 1) { c.translate(cx, cy); c.scale(g, g); c.clip(bukaan); c.scale(1 / g, 1 / g); c.translate(-cx, -cy); }
    if (berfoto && buka <= 0) {
      const s = (1 + (.65 * z) ** -5) ** -.2, e = clamp((1 - s) / (1 - (1 + .65 ** -5) ** -.2)), y = H * .55;
      c.save(); c.translate(cx, mix(y, cy + 4, e)); c.scale(s, s); c.translate(-cx, -y); lembar(); c.restore();
    } else if (buka > 0 || !berfoto) {
      const penuh = Math.max(390 / 1125, H / 2000), jauh = halus(step(t, 7.3, 11)), k = Math.max(mix(penuh * .66, penuh, jauh), Math.min(195, 310 * g) / 556);
      c.save(); c.translate(mix(cx, 195, jauh), mix(cy - 4, 1180 * penuh, jauh)); c.scale(k, k); c.translate(-562, -1180); alam(w); c.restore();
      // Blooming lotus clusters right beyond the Moon Gate slip past on both sides while the camera walks in.
      const lewat = step(t, 7.2, 10.2) ** 1.5;
      if (lewat < 1 && jauh < 1) for (const kanan of [0, 1]) {
        const tinggi = 126 * (1 + lewat * 5.2) * g0 / .412, nama = kanan ? 'semak-kanan' : 'semak-kiri', [aw, ah] = ATLAS[nama], lebar = tinggi * aw / ah;
        lukis(c, nama, cx + (kanan ? 1 : -1) * (94 + lewat * 410) * g0 / .412 - lebar / 2, cy + (148 + lewat * 410) * g0 / .412 - tinggi, lebar, tinggi, { waktu: w, letak: kanan, kuat: .5 });
      }
    }
    if (rapat > 0) {
      const [px, py, pw, ph] = panel, image = gambar.panel, iw = image.naturalWidth, ih = image.naturalHeight;
      c.save(); c.translate(cx, cy); c.scale(g, g);
      for (const sisi of [-1, 1]) {
        const geser = sisi * (1 - rapat) * pw * .53;
        if (rapat < .999) {
          const tepi = c.createLinearGradient(geser, 0, geser - sisi * 90, 0), gelap = .44 * Math.min(1, (1 - rapat) * 9);
          tepi.addColorStop(0, `rgba(42,10,14,${gelap})`); tepi.addColorStop(1, 'rgba(42,10,14,0)');
          c.fillStyle = tepi; c.fillRect(Math.min(geser, geser - sisi * 90), py - perut, 90, ph);
        }
        c.drawImage(image, sisi < 0 ? 0 : iw / 2, 0, iw / 2, ih, (sisi < 0 ? px - tengah : 0) + geser, py - perut, pw / 2, ph);
      }
      if (rapat > .998) { c.fillStyle = 'rgba(42,10,14,.52)'; c.fillRect(-1.2, py - perut, 2.4, ph); }
      c.restore();
    }
    if (maju < 1) {
      c.save(); c.translate(cx, cy); c.scale(g, g); c.lineJoin = 'round';
      for (const [lebar, a] of [[44, .11], [22, .15], [9, .22]]) { c.strokeStyle = `rgba(42,10,14,${a})`; c.lineWidth = lebar; c.stroke(bukaan); }
      c.restore();
    }
    c.restore();

    if (maju < 1) {
      const dasar = cy + (TINGGI - perut) * g;
      if (dasar < H + 2) {
        c.fillStyle = '#dfc8a1'; c.fillRect(0, dasar - 2, 390, H - dasar + 4);
        c.save(); c.translate(0, dasar * 2 - 2); c.scale(1, -1);
        c.drawImage(gambar.bingkai, 0, TINGGI - 240, LEBAR, 240, cx - tengah * g, dasar - 240 * g, LEBAR * g, 240 * g);
        c.restore();
      }
      c.drawImage(gambar.bingkai, cx - tengah * g, cy - perut * g, LEBAR * g, TINGGI * g);
    }

    // Plum blossom trees: two flanking the courtyard wall, and later two on the outer shore of the lake.
    const lebih = 1 + (Math.max(1, z / 1.08) - 1) * .9, hilang = 1 - step(t, 9, 9.9);
    if (t > 3.5 && hilang > 0) {
      c.save(); c.globalAlpha = hilang; c.translate(cx, cy); c.scale(lebih, lebih); c.translate(-cx, -cy);
      for (const kanan of [0, 1]) pohon((kanan ? -128 : -112) * H / 844, H * (kanan ? .935 : .95), H * .82, kanan, halus(step(t, 3.5 + kanan * .25, 6.6 + kanan * .25)), w);
      c.restore();
    }
    const tepi = halus(step(t, 9.1, 11.6));
    for (const kanan of [0, 1]) pohon(-96, H * .855, H * (kanan ? .45 : .49), kanan, tepi, w);
    const dorong = Math.sin(step(t, 7.6, 11) * Math.PI);
    helai(t); rumpun(t, w, clamp(H * .29, 186, 254) * (1 + dorong * .2), dorong * 34); terbang(t, w);
  }

  const selesaiMuat = Promise.all([
    ...GAMBAR.map(nama => muat(`${FOLDER}${nama}.webp`).then(image => { gambar[nama] = image; })),
    ...TANAMAN.map(tanam),
  ]).then(() => { siapkanKabut(); siap = true; ukur(); });

  return {
    siap: selesaiMuat, lihat, ukur, ada: () => siap,
    /* a slower phone gets a coarser picture instead of a stuttering one */
    ringankan() { if (mutu > 1) { mutu = Math.max(1, mutu * .7); ukur(); } },
    foto: (image, crop = potong) => { foto = image; potong = crop; },
  };
}
