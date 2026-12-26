// The living part of a pixel map: camera, walking, guests with their names and wishes, light of the day.
// `dunia` is the world it plays in (kampung.js, istana.js): its pictures, its map, its colours and its own surprises (`khas`).
import { oval } from './peta-alat.js';
import { bingkai, pendek, sidik } from './peta-tokoh.js';

const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const kelipatan = (a, b) => a + Math.random() * (b - a);

export function buatGim({ dunia, kanvas, atlas, lemari, isi, kurangGerak, peristiwa, ruangJudul = () => 200 }) {
  const { TEMPAT, TOKOH, BINGKAI } = dunia.atlas, { ANAK, AWAL, BENDA, DUDUK, DUNIA, GERBANG, PETUGAS, SATWA, SINGGAH, TITIK, jalan, lukisTanah, terhalang } = dunia.peta, { warna: RUPA, huruf: HURUF, cahaya: CAHAYA } = dunia.rias, { AYUN, tali, untaian, lampu, kupu: KUPU, asap } = dunia.suasana;
  const ctx = kanvas.getContext('2d', { alpha: false }), tanah = lukisTanah(atlas.tanah);
  let W = 0, H = 0, dpr = 1, Z = 3, K = 4, vw = 390, vh = 800, kx = GERBANG.x, ky = GERBANG.y, geser = 0, geserKini = 0, waktu = 0, mode = 'siang', main = false, jeda = false, lalu = 0, hidup = true, tujuan = null, dekat = null, ketukan = null, tamuTotal = 0;
  const bisu = () => kurangGerak.matches;

  // ---- pictures prepared once ----
  const bayang = document.createElement('canvas'); bayang.width = 30; bayang.height = 10; { const c = bayang.getContext('2d'); c.fillStyle = 'rgba(38,24,40,.34)'; oval(c, 15, 5, 13, 4); }
  const balik = new Map(), putar = nama => { if (!balik.has(nama)) { const [x, y, w, h] = TEMPAT[nama], c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.translate(w, 0); k.scale(-1, 1); k.drawImage(atlas.tempat, x, y, w, h, 0, 0, w, h); balik.set(nama, c); } return balik.get(nama); };
  const alfa = (() => { const c = document.createElement('canvas'); c.width = atlas.tempat.width; c.height = atlas.tempat.height; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(atlas.tempat, 0, 0); const d = k.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(d.length / 4); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return { a, w: c.width }; })();
  const awan = Array.from({ length: 3 }, (_, i) => { const c = document.createElement('canvas'); c.width = 300; c.height = 120; const k = c.getContext('2d'); k.fillStyle = '#1e2a3c'; for (let j = 0; j < 7; j++) oval(k, 60 + j * 30, 60 + Math.sin(j * 2.1 + i) * 16, 46 - Math.abs(j - 3) * 7, 32 - Math.abs(j - 3) * 5); return { c, x: 200 + i * 560, y: 340 + i * 470, v: 7 + i * 2 }; });
  const foto = document.createElement('canvas'); foto.width = TEMPAT.galeri[2]; foto.height = TEMPAT.galeri[3];
  isi.foto.slice(0, 6).forEach((im, i) => { const [x, y, w, h] = BINGKAI[i], s = Math.max(w / im.naturalWidth, h / im.naturalHeight), a = w / s, b = h / s, k = foto.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(im, (im.naturalWidth - a) / 2, (im.naturalHeight - b) * .35, a, b, x, y, w, h); });
  const petugas = PETUGAS.map(p => dunia.dandan?.(p, isi.data) || p);
  const benda = BENDA.map(b => ({ ...b, src: b.balik ? putar(b.nama) : null, kabur: 1, ayun: AYUN[b.nama] || 0, acak: sidik(b.nama + b.x) % 628 / 100 }));

  // ---- text drawn as pixels: one font pixel is always a whole number of screen pixels ----
  const ukur = document.createElement('canvas').getContext('2d'); let tulisan = new Map();
  const lebar = (t, k) => { ukur.font = `${k * 10}px ${HURUF}`; return Math.ceil(ukur.measureText(t).width); };
  function bungkus(teks, k, maks, baris) { const out = []; let s = ''; for (const kata of teks.split(/\s+/)) { const c = s ? `${s} ${kata}` : kata; if (s && lebar(c, k) > maks) { out.push(s); s = kata; } else s = c; } if (s) out.push(s); if (out.length > baris) { out.length = baris; let e = out[baris - 1]; while (lebar(e + '…', k) > maks && e.length > 3) e = e.slice(0, -1); out[baris - 1] = e.trimEnd() + '…'; } return out; }
  function kotak(c, x, y, w, h, isiWarna, garis, p) { c.fillStyle = garis; c.fillRect(x + p, y, w - 2 * p, h); c.fillRect(x, y + p, w, h - 2 * p); c.fillStyle = isiWarna; c.fillRect(x + p, y + p, w - 2 * p, h - 2 * p); }
  const sekali = (kunci, buat) => { if (!tulisan.has(kunci)) { if (tulisan.size > 240) tulisan = new Map(); tulisan.set(kunci, buat()); } return tulisan.get(kunci); };
  const kertas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const nama = (teks, saya) => sekali(`n${teks}${saya}`, () => { const w = lebar(teks, K) + K * 6, h = K * 11, [c, k] = kertas(w, h); k.fillStyle = saya ? RUPA.saya : RUPA.tamu; k.fillRect(K, 0, w - 2 * K, h); k.fillRect(0, K, w, h - 2 * K); k.font = `${K * 10}px ${HURUF}`; k.fillStyle = '#fff3d6'; k.fillText(teks, K * 3, K * 8); return c; });
  const label = (teks, sudah) => sekali(`l${teks}${sudah}`, () => {
    const t = lebar(teks, K), w = t + K * 20, h = K * 15, [c, k] = kertas(w, h + K * 4); kotak(k, 0, 0, w, h, RUPA.kertas, RUPA.tinta, K); k.fillStyle = RUPA.lipatan; k.fillRect(K, h - 2 * K, w - 2 * K, K); k.fillStyle = RUPA.tinta; for (let i = 0; i < 4; i++) k.fillRect((w >> 1) - (4 - i) * K, h + (i - 1) * K, (8 - 2 * i) * K, K); k.fillStyle = RUPA.kertas; k.fillRect((w >> 1) - 2 * K, h - K, 4 * K, K);
    k.fillStyle = sudah === 'santai' ? RUPA.santai : sudah ? RUPA.sudah : RUPA.belum; k.fillRect(3 * K, 3 * K, 9 * K, 9 * K); k.fillStyle = '#fff6e0'; if (sudah === 'santai') for (const a of [4, 7, 10]) k.fillRect(a * K, 7 * K, K, K * 2); else if (sudah) for (const [a, b] of [[5, 7], [6, 8], [7, 7], [8, 6], [9, 5]]) k.fillRect(a * K, b * K, K, 2 * K); else { k.fillRect(7 * K, 4 * K, K, 4 * K); k.fillRect(7 * K, 9 * K, K, 2 * K); }
    k.font = `${K * 10}px ${HURUF}`; k.fillStyle = RUPA.tinta; k.fillText(teks, K * 15, K * 10); return c;
  });
  const balon = (judul, teks) => sekali(`b${judul}|${teks}`, () => {
    const baris = bungkus(teks, K, K * 128, 4), w = Math.max(lebar(judul, K), ...baris.map(b => lebar(b, K))) + K * 12, h = K * (18 + baris.length * 9), [c, k] = kertas(w, h + 5 * K); kotak(k, 0, 0, w, h, '#fffaf0', RUPA.tinta, K); k.fillStyle = RUPA.tinta; for (let i = 0; i < 5; i++) k.fillRect((w >> 1) - 3 * K, h + (i - 1) * K, (6 - i) * K, K); k.fillStyle = '#fffaf0'; for (let i = 0; i < 3; i++) k.fillRect((w >> 1) - 2 * K, h + (i - 1) * K, (4 - i) * K, K);
    k.font = `${K * 10}px ${HURUF}`; k.fillStyle = RUPA.judul; k.fillText(judul, K * 6, K * 11); k.fillStyle = RUPA.tinta; baris.forEach((b, i) => k.fillText(b, K * 6, K * (20 + i * 9))); return c;
  });
  // Words on the wooden boards: as large as fits
  // Names too long for a small sign become initials; what is still a little wide is pressed together.
  function papan(baris, w, h, warna, terbesar = 9) { baris = baris.map(b => b.includes(' & ') && lebar(b, 1) > w * Z * 1.25 ? b.split(' & ').map(n => n[0]).join(' & ') : b); const kunci = `p${baris}|${w}|${h}|${warna}`; return sekali(kunci, () => { const [c, k] = kertas(w * Z, h * Z); let s = terbesar; while (s > 1 && (baris.some(b => lebar(b, s) > w * Z - 2 * Z) || baris.length * 9 * s > h * Z)) s--; const mulai = Math.round((h * Z - baris.length * 9 * s) / 2) + 8 * s; k.font = `${s * 10}px ${HURUF}`; k.fillStyle = warna; baris.forEach((b, i) => k.fillText(b, Math.max(Z, Math.round((w * Z - lebar(b, s)) / 2)), mulai + i * 9 * s, w * Z - 2 * Z)); return c; }); }
  const TULIS = dunia.tulis({ isi, tamu: () => tamuTotal });

  // ---- people ----
  const pemain = { ...AWAL, arah: 'belakang', fase: 0, jalur: [], jenis: dunia.URUT[0], warna: 0, gerak: false, tampak: false, nama: '', jejak: [], balon: null }, tamu = [], pengikut = [], anak = ANAK.map((a, i) => ({ ...a, rumah: [a.x, a.y], jalur: [], tunggu: i, fase: 0 })), satwa = SATWA.map((s, i) => ({ ...s, rumah: [s.x, s.y], tunggu: i, ke: null, hadap: 1 }));
  const tempat = [...DUDUK.map(d => ({ ...d, duduk: true })), ...SINGGAH]; const terisi = new Set();
  const arahDari = (dx, dy, dulu) => Math.abs(dx) > Math.abs(dy) * (/kanan|kiri/.test(dulu) ? .75 : 1.3) ? dx > 0 ? 'kanan' : 'kiri' : dy > 0 ? 'depan' : 'belakang';
  function ikut(o, laju, dt) { // walks along its path; true when it has arrived
    let sisa = laju * dt; while (sisa > 0 && o.jalur.length) { const [tx, ty] = o.jalur[0], dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d <= sisa) { o.x = tx; o.y = ty; o.jalur.shift(); sisa -= d; } else { o.x += dx / d * sisa; o.y += dy / d * sisa; o.arah = arahDari(dx, dy, o.arah); sisa = 0; } }
    o.gerak = o.jalur.length > 0; if (o.gerak) o.fase += dt * laju / 17; return !o.gerak;
  }
  function pilihTempat(t) { let n = -1; for (let i = 0; i < 14; i++) { const k = Math.floor(Math.random() * tempat.length); if (!terisi.has(k)) { n = k; break; } } if (n < 0) return; if (t.spot >= 0) terisi.delete(t.spot); t.spot = n; terisi.add(n); const s = tempat[n]; if (t.duduk) { t.x = t.pintu[0]; t.y = t.pintu[1]; t.duduk = false; } t.jalur = jalan(t.x, t.y, s.x, s.y); }
  function gerakTamu(t, dt) {
    if (t.jalur.length) { if (!ikut(t, t.laju, dt)) return; const s = tempat[t.spot]; if (s) { if (s.duduk) { t.pintu = [t.x, t.y]; t.x = s.x; t.y = s.y; t.duduk = true; } t.arah = s.arah; } t.tunggu = t.duduk ? kelipatan(16, 44) : kelipatan(6, 20); return; }
    t.gerak = false; t.tunggu -= dt; if (t.tunggu <= 0 && !t.balon && !bisu()) pilihTempat(t);
  }
  function isiTamu(daftar, total) {
    tamuTotal = total ?? daftar.length; tulisan = new Map(); const ada = new Map(tamu.map(t => [t.kunci, t])); tamu.length = 0; terisi.clear();
    daftar.slice(0, 36).forEach((g, i) => {
      const kunci = g.id || `${g.nama}|${g.ucapan}`, lama = ada.get(kunci); if (lama) { Object.assign(lama, g); if (lama.spot >= 0) terisi.add(lama.spot); tamu.push(lama); return; }
      const acak = sidik(kunci); let n = acak % tempat.length; while (terisi.has(n)) n = (n + 1) % tempat.length; terisi.add(n); const s = tempat[n], t = { ...g, kunci, x: s.x, y: s.y, arah: s.arah, spot: n, jalur: [], fase: 0, tunggu: 3 + acak % 30, laju: 40 + acak % 16, acak: acak % 97 / 10, duduk: !!s.duduk, terakhir: -99 };
      if (s.duduk) { const p = jalan(s.x, s.y + 40, s.x + (s.x % 2 ? 60 : -60), s.y); t.pintu = p.at(-1) || [s.x, s.y + 60]; } tamu.push(t);
    });
  }

  // What only this world has: it draws and moves through these few handles.
  const layar = { ctx, atlas, TEMPAT, pemain, bisu, sx: x => sx(x), sy: y => sy(y), get Z() { return Z; }, get waktu() { return waktu; }, get mode() { return mode; }, get main() { return main; }, get musik() { return musik; }, tempat: nama => cap(nama), bayang };
  const khas = dunia.khas?.(layar) || {};

  // ---- one step of time ----
  let arahInput = [0, 0], giliranBalon = 2, tunda = 0;
  function langkah(dt) {
    waktu += dt; khas.langkah?.(dt); if (tunda && (tunda -= dt) <= 0) { tunda = 0; pemain.jalur = jalan(pemain.x, pemain.y, ...GERBANG.masuk); }
    if (!jeda && pemain.tampak) {
      const [ax, ay] = arahInput, kuat = Math.hypot(ax, ay);
      if (kuat > .2) {
        pemain.jalur = []; tujuan = null; ketukan = null; const v = 148 * Math.min(1, kuat) * dt / kuat, nx = pemain.x + ax * v, ny = pemain.y + ay * v, buntu = terhalang(pemain.x, pemain.y); let maju = false;
        if (buntu || !terhalang(nx, pemain.y)) { pemain.x = jepit(nx, 20, DUNIA.w - 20); maju = Math.abs(ax) > .05; } if (buntu || !terhalang(pemain.x, ny)) { pemain.y = jepit(ny, 80, DUNIA.h - 20); maju ||= Math.abs(ay) > .05; }
        pemain.arah = arahDari(ax, ay, pemain.arah); pemain.gerak = maju; if (maju) pemain.fase += dt * 8.6 * Math.min(1, kuat);
      } else if (pemain.jalur.length) { const jauh = pemain.jalur.length > 1 || Math.hypot(pemain.jalur[0][0] - pemain.x, pemain.jalur[0][1] - pemain.y) > 260; if (ikut(pemain, bisu() ? 900 : jauh ? 196 : 158, dt)) { ketukan = null; if (tujuan) { const id = tujuan; tujuan = null; pemain.arah = 'belakang'; peristiwa.buka(id); } } }
      else pemain.gerak = false;
      const j = pemain.jejak; if (!j.length || Math.hypot(j[0][0] - pemain.x, j[0][1] - pemain.y) > 5) { j.unshift([pemain.x, pemain.y, pemain.arah]); j.length = Math.min(j.length, 48); }
      let id = null, near = 66; for (const [k, t] of Object.entries(TITIK)) { if (!isi.titik.has(k)) continue; const d = Math.hypot(t.berdiri[0] - pemain.x, (t.berdiri[1] - pemain.y) * 1.15); if (d < near) { near = d; id = k; } } if (id !== dekat) { dekat = id; peristiwa.dekat(id); }
    } else pemain.gerak = false;
    pengikut.forEach((p, i) => { const s = pemain.jejak[Math.min(pemain.jejak.length - 1, 7 * (i + 1))]; if (!s) return; const dx = s[0] - p.x, dy = s[1] - p.y, d = Math.hypot(dx, dy); p.gerak = d > 3 && pemain.gerak; if (d > 1) { const v = Math.min(d, Math.max(60, d * 5) * dt); p.x += dx / d * v; p.y += dy / d * v; p.gerak = d > 6; if (p.gerak) p.arah = arahDari(dx, dy, p.arah); } if (p.gerak) p.fase += dt * 8.6; });
    for (const t of tamu) gerakTamu(t, dt);
    if (!bisu()) {
      for (const a of anak) { if (a.jalur.length) { ikut(a, 92, dt); if (!a.jalur.length) a.tunggu = kelipatan(1, 5); } else if ((a.tunggu -= dt) < 0) a.jalur = jalan(a.x, a.y, a.rumah[0] + kelipatan(-140, 150), a.rumah[1] + kelipatan(-130, 230)); }
      for (const s of satwa) { if (!s.r) continue; if (s.ke) { const dx = s.ke[0] - s.x, dy = s.ke[1] - s.y, d = Math.hypot(dx, dy); if (d < 1) { s.ke = null; s.tunggu = kelipatan(1, 6); } else { s.x += dx / d * 16 * dt; s.y += dy / d * 16 * dt; s.hadap = dx > 0 ? 1 : -1; } } else if ((s.tunggu -= dt) < 0) { const x = s.rumah[0] + kelipatan(-s.r, s.r), y = s.rumah[1] + kelipatan(-s.r * .4, s.r * .4); if (s.air || !terhalang(x, y, 12, 6)) s.ke = [x, y]; else s.tunggu = .4; } }
    }
    // Wishes: now and then somebody in sight says theirs
    for (const t of [...tamu, pemain]) if (t.balon && waktu > t.balon.sampai) t.balon = null;
    if (main && !jeda && (giliranBalon -= dt) < 0) { giliranBalon = kelipatan(2.4, 4.4); const lihat = tamu.filter(t => t.ucapan && !t.balon && waktu - t.terakhir > 26 && Math.abs(t.x - kx) < vw * .42 && t.y > ky - vh * .24 && t.y < ky + vh * .44); if (lihat.length && tamu.filter(t => t.balon).length < 2) { const t = lihat[Math.floor(Math.random() * lihat.length)]; bicara(t); } }
    // Camera: eases after the guest and never leaves the village
    geserKini += (geser - geserKini) * Math.min(1, dt * 5); let tx = pemain.x, ty = pemain.y - 34; if (!main) { tx = GERBANG.x + (bisu() ? 0 : Math.sin(waktu * .3) * 14); ty = GERBANG.puncak - ruangJudul() * dpr / Z + vh / 2; } const h = bisu() ? 1 : 1 - Math.exp(-dt * (main ? 5.2 : 1.6)); kx += (tx - kx) * h; ky += (ty - ky) * h;
  }
  function bicara(t, teks) { t.balon = { teks: teks || t.ucapan, sampai: waktu + jepit(2.6 + (teks || t.ucapan).length * .045, 4, 8), mulai: waktu }; t.terakhir = waktu; }

  // ---- drawing ----
  const kepul = [], bintik = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), v: kelipatan(8, 18), f: Math.random() * 6 })), kupu = KUPU.map(([x, y], i) => ({ x, y, i })), api = [];
  let cx = 0, cy = 0; const sx = x => Math.round((x - cx) * Z), sy = y => Math.round((y - cy) * Z);
  const cap = nama => (TEMPAT[nama]);
  // Something tall in front of the guest opens a round window instead of hiding them
  const lubang = document.createElement('canvas'), lk = lubang.getContext('2d');
  function intipan(b) { const [ax, ay, w, h] = cap(b.nama), u = pemain.x - b.x + w / 2, v = pemain.y - 44 - b.y + h, r = 1 - b.kabur; lubang.width = w; lubang.height = h; lk.drawImage(b.src || atlas.tempat, b.src ? 0 : ax, b.src ? 0 : ay, w, h, 0, 0, w, h); lk.globalCompositeOperation = 'destination-out'; lk.fillStyle = 'rgba(0,0,0,.5)'; oval(lk, u, v, Math.round(40 * r), Math.round(56 * r)); oval(lk, u, v, Math.round(34 * r), Math.round(50 * r)); lk.fillStyle = 'rgba(0,0,0,.6)'; oval(lk, u, v, Math.round(28 * r), Math.round(44 * r)); return lubang; }
  function tempel(b) {
    const [ax, ay, w, h] = cap(b.nama), intip = b.kabur < 1, src = intip ? intipan(b) : b.src || atlas.tempat, ox = intip || b.src ? 0 : ax, oy = intip || b.src ? 0 : ay, x = sx(0) + (Math.round(b.x - w / 2)) * Z, y = sy(0) + (b.y - h) * Z;
    if (b.ayun && !bisu()) { const s = 6; for (let j = 0; j < h; j += s) { const t = 1 - j / h, o = Math.sin(waktu * 1.15 + b.acak + j * .012) * b.ayun * t ** 1.4; ctx.drawImage(src, ox, oy + j, w, Math.min(s, h - j), x + Math.round(o * Z), y + j * Z, w * Z, Math.min(s, h - j) * Z); } }
    else ctx.drawImage(src, ox, oy, w, h, x, y, w * Z, h * Z);
    if (b.nama === 'galeri') ctx.drawImage(foto, x, y, w * Z, h * Z);
    const tulis = TULIS[b.nama]; if (tulis) for (const [a, c, e, f, baris, warna, besar] of tulis(b)) ctx.drawImage(papan(baris, e, f, warna, besar ? besar * Z / 3 | 0 || 1 : 9), x + a * Z, y + c * Z);
  }
  function orang(o, t) {
    const x = sx(o.x), y = sy(o.y), lembar = lemari.badan(o.jenis, o.warna), n = bingkai(o.arah, o.fase, o.gerak), kiri = o.arah === 'kiri', naik = o.gerak && Math.floor(o.fase) % 2 ? Z : 0, dw = TOKOH.w * Z, dh = TOKOH.h * Z; if (!o.duduk) ctx.drawImage(bayang, x - 15 * Z, y - 6 * Z, 30 * Z, 10 * Z);
    const gambar = (sy0, sh, dy) => { if (kiri) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(lembar, n * TOKOH.w, sy0, TOKOH.w, sh, -dw / 2, dy, dw, sh * Z); ctx.restore(); } else ctx.drawImage(lembar, n * TOKOH.w, sy0, TOKOH.w, sh, x - dw / 2, dy, dw, sh * Z); };
    const atas = y - dh - naik; if (o.gerak || bisu()) gambar(0, TOKOH.h, atas); else { const b = Math.floor(waktu * 1.5 + (o.acak || 0)) % 2; gambar(56, TOKOH.h - 56, atas + 56 * Z); gambar(0, 56, atas + b * Z); }
  }
  function diam(o) { // staff, children and animals: one picture, kept alive with small moves
    const [ax, ay, w, h] = cap(o.gambar), x = sx(o.x), hadap = (o.hadap || (o.arah === 'kiri' ? -1 : 1)) * (o.sisi || 1); let y = sy(o.y), potong = Math.round(h * .66), b = 0;
    if (!bisu()) { if (o.irama !== undefined) b = musik && Math.floor(waktu * 3.4 + o.irama * .5) % 2 ? 1 : 0; else if (o.gerak) y -= Math.floor(o.fase) % 2 * 2 * Z; else if (o.air) y += Math.floor(waktu * 1.4 + o.x) % 2 * Z; else b = Math.floor(waktu * 1.3 + o.x) % 2; if (o.patuk && !o.ke && Math.floor(waktu * 2 + o.y) % 5 === 0) b = 2; }
    if (!o.air && !o.urut) ctx.drawImage(bayang, x - 14 * Z * w / 36, sy(o.y) - 5 * Z, 28 * Z * w / 36, 9 * Z); const g = (j, t, d) => { if (hadap < 0) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(atlas.tempat, ax, ay + j, w, t, -Math.round(w / 2) * Z, d, w * Z, t * Z); ctx.restore(); } else ctx.drawImage(atlas.tempat, ax, ay + j, w, t, x - Math.round(w / 2) * Z, d, w * Z, t * Z); };
    if (b) { g(potong, h - potong, y - (h - potong) * Z); g(0, potong, y - (h - b) * Z); } else g(0, h, y - h * Z); if (o.air) { ctx.fillStyle = 'rgba(235,240,220,.55)'; const r = Math.round(w / 2 + Math.floor(waktu * 2 + o.x) % 3); ctx.fillRect(x - r * Z, y - Z, 5 * Z, Z); ctx.fillRect(x + (r - 5) * Z, y - Z, 5 * Z, Z); }
  }
  const sinar = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), g = k.createRadialGradient(32, 32, 1, 32, 32, 32); (dunia.rias.sinar || ['rgba(255,206,138,1)', 'rgba(226,150,84,.55)', 'rgba(160,90,60,0)']).forEach((c, i) => g.addColorStop([0, .45, 1][i], c)); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return c; })(), peta = document.createElement('canvas'), pk = peta.getContext('2d');
  let musik = false;

  function gambar() {
    if (W < 40 || H < 40) return; // hidden preview
    vw = W / Z; vh = H / Z; const mx = vw / 2, my = vh / 2, px = DUNIA.w > vw ? jepit(kx, mx, DUNIA.w - mx) : DUNIA.w / 2, py = jepit(ky, my, DUNIA.h - my) + Math.min(geserKini * vh, DUNIA.lebih); cx = px - mx; cy = py - my; ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
    ctx.fillStyle = RUPA.rumput; ctx.fillRect(0, 0, W, H); const x0 = Math.max(0, Math.floor(cx)), y0 = Math.max(0, Math.floor(cy)), x1 = Math.min(DUNIA.w, Math.ceil(cx + vw) + 1), y1 = Math.min(DUNIA.h + DUNIA.lebih, Math.ceil(cy + vh) + 1); if (y1 > y0) ctx.drawImage(tanah, x0, y0, x1 - x0, y1 - y0, sx(0) + x0 * Z, sy(0) + y0 * Z, (x1 - x0) * Z, (y1 - y0) * Z);
    if (ketukan) { const t = (waktu - ketukan[2]) * 3, r = 5 + Math.floor(t % 3) * 2, X = sx(ketukan[0]), Y = sy(ketukan[1]); ctx.fillStyle = '#fff3d0'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillRect(X + a * r * Z, Y + b * Math.round(r * .6) * Z, 3 * Z * a, Z * b); ctx.fillRect(X + a * (r + 2) * Z, Y + b * Math.round(r * .6) * Z, Z * a, -3 * Z * b); } }
    // Everything that stands or walks, from far to near
    const antre = []; const terlihat = (x, y, w, h) => x + w / 2 > cx - 8 && x - w / 2 < cx + vw + 8 && y > cy - 8 && y - h < cy + vh + 8;
    for (const b of benda) if (terlihat(b.x, b.y, b.w, b.h)) antre.push([b.urut, 0, b]); for (const p of petugas) if (terlihat(p.x, p.y, 50, 90)) antre.push([p.urut ?? p.y, 1, p]); for (const p of anak) if (terlihat(p.x, p.y, 50, 70)) antre.push([p.y, 1, p]); for (const p of satwa) if (terlihat(p.x, p.y, 40, 40)) antre.push([p.y, 1, p]);
    for (const t of tamu) if (terlihat(t.x, t.y, 60, 90)) antre.push([t.y, 2, t]); if (pemain.tampak) { antre.push([pemain.y + .1, 2, pemain]); for (const p of pengikut) antre.push([p.y, 2, p]); } for (const t of tali) if (terlihat((t[0] + t[2]) / 2, t[3], t[2] - t[0] + 40, 120)) antre.push([t[3], 3, t]); khas.antre?.(antre, terlihat); antre.sort((a, b) => a[0] - b[0]);
    const titik = [pemain.x, pemain.y - 58];
    for (const [, macam, o] of antre) {
      if (macam === 1) { diam(o); continue; } if (macam === 2) { orang(o); continue; } if (macam === 3) { untaian(layar, o); continue; } if (macam === 4) { o(); continue; }
      let ke = 1; if (pemain.tampak && o.h > 85 && o.urut > pemain.y + 1) { const [ax, ay, w, h] = cap(o.nama); for (const q of [0, 26]) { const u = Math.round(titik[0] - o.x + w / 2), v = Math.round(titik[1] + q - o.y + h); if (u >= 0 && v >= 0 && u < w && v < h && alfa.a[(ay + v) * alfa.w + ax + (o.balik ? w - 1 - u : u)] > 0) ke = 0; } }
      o.kabur += (ke - o.kabur) * .16; if (Math.abs(ke - o.kabur) < .02) o.kabur = ke; tempel(o);
    }
    if (!bisu()) suasana(); khas.atas?.();
    cahaya(); khas.terang?.(); if (!main) tirai(); if (api.length) kembang(); papanNama();
  }
  function suasana() {
    if (kepul.length < 26 && Math.random() < .12) kepul.push(asap[Math.floor(Math.random() * asap.length)]());
    for (let i = kepul.length - 1; i >= 0; i--) { const p = kepul[i]; p.t += .016; if (p.t > p.u) { kepul.splice(i, 1); continue; } const s = Math.round(2 + p.t * 2.4); ctx.fillStyle = `rgba(244,236,226,${(.42 * (1 - p.t / p.u)).toFixed(2)})`; ctx.fillRect(sx(Math.round(p.x + Math.sin(p.t * 2 + i) * 5 + p.t * 5)), sy(Math.round(p.y - p.t * 17)), s * Z, s * Z); }
    if (mode !== 'malam') { ctx.globalAlpha = .1; for (const a of awan) { const x = (a.x + waktu * a.v) % (DUNIA.w + 400) - 300; ctx.drawImage(a.c, sx(x), sy(a.y), 300 * Z, 120 * Z); } ctx.globalAlpha = 1; }
    for (const k of kupu) { const x = Math.round(k.x + Math.sin(waktu * .9 + k.i) * 26), y = Math.round(k.y - 30 + Math.sin(waktu * 1.7 + k.i * 2) * 11), s = Math.floor(waktu * 7 + k.i) % 2; ctx.fillStyle = ['#f6c453', '#f3f0e4', '#e98a9c'][k.i % 3]; if (s) { ctx.fillRect(sx(x - 2), sy(y - 1), 2 * Z, 3 * Z); ctx.fillRect(sx(x + 1), sy(y - 1), 2 * Z, 3 * Z); } else { ctx.fillRect(sx(x - 1), sy(y - 2), Z, 3 * Z); ctx.fillRect(sx(x + 1), sy(y - 2), Z, 3 * Z); } ctx.fillStyle = RUPA.tinta; ctx.fillRect(sx(x), sy(y - 1), Z, 3 * Z); }
    for (const p of bintik) { const x = ((p.x * vw + waktu * p.v * .7 - cx * .9) % vw + vw) % vw, y = ((p.y * vh + waktu * p.v - cy * .9) % vh + vh) % vh, f = Math.floor(waktu * 3 + p.f) % 2; ctx.fillStyle = f ? '#fff8e6' : '#f1dfc0'; ctx.fillRect(Math.round(x * Z), Math.round(y * Z), (f ? 3 : 2) * Z, (f ? 1 : 2) * Z); }
  }
  function cahaya() {
    const c = CAHAYA[mode]; if (!c) return; const s = 5, w = Math.ceil(vw / s) + 2, h = Math.ceil(vh / s) + 2; if (peta.width !== w || peta.height !== h) { peta.width = w; peta.height = h; } pk.globalCompositeOperation = 'source-over'; pk.fillStyle = c[0]; pk.fillRect(0, 0, w, h); pk.globalCompositeOperation = 'lighter'; pk.globalAlpha = c[1];
    const ox = Math.floor(cx / s) * s, oy = Math.floor(cy / s) * s; for (const [x, y, r] of [...lampu, ...khas.lampu?.() || []]) { if (x + r < cx || x - r > cx + vw || y + r * 1.6 < cy || y - r > cy + vh) continue; const g = r * (1 + (bisu() ? 0 : Math.sin(waktu * 2.3 + x) * .025)) * 1.25; pk.drawImage(sinar, (x - g - ox) / s, (y - g * .8 - oy) / s, 2 * g / s, 2.2 * g / s); } pk.globalAlpha = 1;
    ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(peta, sx(ox), sy(oy), w * s * Z, h * s * Z); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'source-over';
  }
  // Behind the title the village darkens in a pixel weave
  const tirai = () => { const t = Math.min(300, Math.round(vh * .34)), c = sekali(`tirai${t}`, () => { const [c, k] = kertas(8, t), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; k.fillStyle = RUPA.tirai; for (let y = 0; y < t; y++) for (let x = 0; x < 8; x++) if (.86 * (1 - y / t) ** .8 > (B[(y % 4) * 4 + x % 4] + .5) / 16) k.fillRect(x, y, 1, 1); return c; }); ctx.globalAlpha = .82; for (let x = 0; x < vw; x += 8) ctx.drawImage(c, x * Z, 0, 8 * Z, t * Z); ctx.globalAlpha = 1; };
  function kembang() { for (let i = api.length - 1; i >= 0; i--) { const p = api[i]; p.t += .016; if (p.t < 0) continue; if (p.t > p.u) { api.splice(i, 1); continue; } p.vy += p.g * .016; p.x += p.vx * .016; p.y += p.vy * .016; if (p.sumbu && p.t > p.u - .02) { letus(p.x, p.y); } ctx.fillStyle = p.c; ctx.globalAlpha = p.t > p.u * .7 ? .55 : 1; const s = p.s * Z; ctx.fillRect(Math.round(p.x * Z), Math.round(p.y * Z), s, p.pipih && Math.floor(p.t * 9 + i) % 2 ? Z : s); ctx.globalAlpha = 1; } }
  const WARNA_API = ['#ffd45e', '#ff8a5c', '#f6f0d8', '#f28fa6', '#9bd27a', '#8fc7e8'];
  function letus(x, y) { const c = WARNA_API[Math.floor(Math.random() * 6)], d = WARNA_API[Math.floor(Math.random() * 6)]; for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, v = kelipatan(30, 112); api.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 46, t: 0, u: kelipatan(.7, 1.5), s: 2, c: i % 3 ? c : d }); } peristiwa.bunyi?.('letus'); }
  function papanNama() {
    // Names under everybody, then signs, then wishes on top
    if (main) for (const t of tamu) { if (!terlihatTokoh(t)) continue; const c = nama(pendek(t.nama)); ctx.drawImage(c, sx(t.x) - (c.width >> 1), sy(t.y) + (t.duduk && t.arah === 'depan' ? -104 * Z : t.duduk ? 6 * Z : 3 * Z)); }
    if (pemain.tampak && pemain.nama) { const c = nama(pendek(pemain.nama), true); ctx.drawImage(c, sx(pemain.x) - (c.width >> 1), sy(pemain.y) + 3 * Z); }
    if (main) for (const [id, t] of Object.entries(TITIK)) { if (!isi.titik.has(id)) continue; const c = label(t.nama, isi.cap.has(id) ? isi.sudah.has(id) : 'santai'), x = sx(t.label[0]) - (c.width >> 1), y = sy(t.label[1]) - c.height + (isi.sudah.has(id) || bisu() || !isi.cap.has(id) ? 0 : Math.round(Math.sin(waktu * 3 + t.label[0]) * 1.4) * Z); if (x + c.width > 0 && x < W && y + c.height > 0 && y < H) ctx.drawImage(c, x, y); }
    for (const t of [...tamu, pemain]) { if (!t.balon || !terlihatTokoh(t)) continue; const c = balon(t === pemain ? 'Kamu' : pendek(t.nama), t.balon.teks), u = Math.min(1, (waktu - t.balon.mulai) * 7), x = jepit(sx(t.x) - (c.width >> 1), 2 * Z, W - c.width - 2 * Z), y = sy(t.y - (t.duduk && t.arah === 'depan' ? 106 : 92)) - c.height; if (u >= 1 || bisu()) ctx.drawImage(c, x, y); else { const s = .4 + .6 * Math.round(u * 4) / 4; ctx.drawImage(c, Math.round(sx(t.x) - c.width * s / 2), Math.round(y + c.height * (1 - s)), Math.round(c.width * s), Math.round(c.height * s)); } }
  }
  const terlihatTokoh = t => t.x > cx - 60 && t.x < cx + vw + 60 && t.y > cy - 20 && t.y - 100 < cy + vh;

  // ---- frame, size, touch ----
  function ukuran() { const r = kanvas.getBoundingClientRect(); dpr = Math.min(4, window.devicePixelRatio || 1); W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr)); if (kanvas.width !== W || kanvas.height !== H) { kanvas.width = W; kanvas.height = H; } Z = r.width < 700 && r.height > r.width ? Math.max(1, Math.round(W / 380)) : Math.max(1, Math.round(Math.min(W / 900, H / 400))); K = Math.max(2, Math.round(dpr * 1.3)); tulisan = new Map(); vw = W / Z; vh = H / Z; }
  function bingkaiBaru(t) { if (!hidup) return; requestAnimationFrame(bingkaiBaru); if (document.hidden) { lalu = t; return; } const dt = Math.max(0, Math.min(.05, (t - lalu) / 1000 || 0)); lalu = t; langkah(dt); gambar(); }
  new ResizeObserver(ukuran).observe(kanvas); ukuran();
  function ketuk(mx, my) { // a tap, in css pixels from the canvas corner
    if (!main || jeda) return; const x = mx * dpr / Z + cx, y = my * dpr / Z + cy;
    const orangnya = [...tamu].sort((a, b) => b.y - a.y).find(t => Math.abs(t.x - x) < 17 && y < t.y + 8 && y > t.y - 80); if (orangnya) { peristiwa.tamu(orangnya); return; }
    const kecil = khas.ketuk?.(x, y) || [...anak, ...satwa].find(t => Math.abs(t.x - x) < 22 && y < t.y + 6 && y > t.y - 62)?.gambar; if (kecil) { peristiwa.sapa(kecil); return; }
    for (const [id, t] of Object.entries(TITIK)) { if (!isi.titik.has(id)) continue; const lw = (lebar(t.nama, K) / 2 + K * 10) / Z, kena = Math.abs(t.label[0] - x) < lw && y < t.label[1] + 4 && y > t.label[1] - 22 * K / Z; const [a, b, c, d] = t.ketuk; if (kena || (x > a && x < c && y > b && y < d && terhalangTampak(x, y, id))) { pergi(id); return; } }
    pemain.jalur = jalan(pemain.x, pemain.y, x, y); tujuan = null; const akhir = pemain.jalur.at(-1); ketukan = akhir ? [akhir[0], akhir[1], waktu] : null;
  }
  const terhalangTampak = (x, y, id) => TITIK[id].luas || terhalang(x, y, 1, 1) || !terhalang(x, y - 1, 1, 1) && BENDA.some(b => { if (b.h < 60 || b.nama.startsWith('tenda')) return false; const u = Math.round(x - b.x + b.w / 2), v = Math.round(y - b.y + b.h); if (u < 0 || v < 0 || u >= b.w || v >= b.h) return false; const [ax, ay] = TEMPAT[b.nama]; return alfa.a[(ay + v) * alfa.w + ax + (b.balik ? b.w - 1 - u : u)] > 0; });
  function pergi(id) { const t = TITIK[id]; if (!t) return; if (Math.hypot(t.berdiri[0] - pemain.x, t.berdiri[1] - pemain.y) < 14) { pemain.arah = 'belakang'; peristiwa.buka(id); return; } pemain.jalur = jalan(pemain.x, pemain.y, ...t.berdiri); tujuan = id; ketukan = [t.berdiri[0], t.berdiri[1], waktu]; if (!pemain.jalur.length) { tujuan = null; ketukan = null; peristiwa.buka(id); } }

  return {
    pemain, tamu, isiTamu, ketuk, pergi, bicara,
    mulai() { lalu = performance.now(); langkah(0); kx = GERBANG.x; ky = GERBANG.puncak - ruangJudul() * dpr / Z + vh / 2; gambar(); requestAnimationFrame(bingkaiBaru); },
    masuk(langsung) { main = true; pemain.tampak = true; khas.masuk?.(langsung); if (langsung) { [pemain.x, pemain.y] = GERBANG.masuk; kx = pemain.x; ky = pemain.y - 34; return; } tunda = bisu() ? 0 : GERBANG.tunda || 0; if (!tunda) pemain.jalur = jalan(pemain.x, pemain.y, ...GERBANG.masuk); },
    arahkan(x, y) { arahInput = [x, y]; }, jeda(ya, naik = 0) { jeda = ya; geser = ya ? naik : 0; if (ya) { tunda = 0; arahInput = [0, 0]; pemain.jalur = []; tujuan = null; ketukan = null; } },
    waktu(m) { mode = m; }, musik(ya) { musik = ya; }, segarkan() { tulisan = new Map(); }, efek(nama) { khas.efek?.(nama); },
    rombongan(daftar) { pengikut.length = 0; daftar.forEach((d, i) => pengikut.push({ ...d, x: pemain.x - 14 * (i + 1), y: pemain.y + 12, arah: pemain.arah, fase: 0, acak: i * .7 })); },
    tabur() { if (bisu()) return; for (let i = 0; i < 120; i++) api.push({ x: vw * Math.random(), y: -10 - Math.random() * 60, vx: kelipatan(-14, 14), vy: kelipatan(40, 90), g: 14, t: -Math.random() * .8, u: kelipatan(2.4, 4.4), s: 2 + i % 2, c: WARNA_API[i % 6], pipih: true }); },
    pesta(n = 7) { if (bisu()) return; for (let i = 0; i < n; i++) api.push({ x: vw * kelipatan(.15, .85), y: vh * .75, vx: kelipatan(-8, 8), vy: -vh * kelipatan(.78, 1), g: vh * .62, t: -i * .55, u: kelipatan(.85, 1.1), s: 2, c: '#ffe9b0', sumbu: true }); },
    posisi: () => ({ x: pemain.x, y: pemain.y, kx: cx, ky: cy, vw, vh, Z, dpr, dekat, waktu }), berhenti() { hidup = false; },
  };
}
