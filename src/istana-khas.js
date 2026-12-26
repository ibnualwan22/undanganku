// What only the kingdom has: the portcullis, falling water, a small dragon, fireflies, and a coin for luck.
import { oval } from './peta-alat.js';
import { GERBANG, MANCUR } from './istana-peta.js';

const JERUJI = [122, 135, 148, 161, 174, 187, 200], PALANG = [187, 200, 226, 252, 278], NAIK = 104; // inside the picture of the gate, in map pixels
const JATUH = [[789, 951, 963], [796, 951, 965], [804, 951, 965], [812, 951, 963], [776, 972, 1009], [788, 974, 1012], [821, 974, 1012], [834, 972, 1009], [752, 1019, 1077], [769, 1019, 1064], [776, 1022, 1086], [835, 1022, 1086], [843, 1019, 1064], [859, 1019, 1080]]; // [x, from, to]
const acak = (a, b) => a + Math.random() * (b - a);

export function khas(layar) {
  const { ctx, pemain, bisu, sx, sy, atlas, TEMPAT } = layar, kotak = (x, y, w, h, c) => { const Z = layar.Z; if (c) ctx.fillStyle = c; ctx.fillRect(sx(x), sy(y), w * Z, h * Z); };
  // ---- the gate: closed behind the title, it rises when the guest comes in ----
  let buka = 0, jalan = false;
  function teralis() {
    const x0 = GERBANG.x - 161, y0 = GERBANG.y - 319, naik = Math.round(buka * NAIK / 2) * 2, atas = y0 + 170, Z = layar.Z; if (naik >= NAIK) return;
    ctx.save(); ctx.beginPath(); ctx.rect(sx(x0 + 111), sy(atas), 101 * Z, (319 - 170) * Z); ctx.clip();
    for (const p of PALANG) { kotak(x0 + 111, y0 + p - naik - 1, 101, 6, '#5a3a24'); kotak(x0 + 111, y0 + p - naik, 101, 4, '#c98f38'); kotak(x0 + 111, y0 + p - naik, 101, 1, '#f0c96a'); }
    for (const j of JERUJI) { const x = x0 + j - 3, dasar = y0 + 312 - naik; kotak(x, atas - NAIK, 6, dasar - atas + NAIK, '#5a3a24'); kotak(x + 1, atas - NAIK, 4, dasar - atas + NAIK, '#d79c3e'); kotak(x + 1, atas - NAIK, 1, dasar - atas + NAIK, '#ffdf8a'); kotak(x + 4, atas - NAIK, 1, dasar - atas + NAIK, '#a36c28'); kotak(x - 1, dasar - 6, 8, 5, '#5a3a24'); kotak(x, dasar - 5, 6, 3, '#e8b24c'); kotak(x + 1, dasar - 2, 4, 3, '#c98f38'); kotak(x + 2, dasar + 1, 2, 3, '#5a3a24'); }
    ctx.restore();
  }
  // ---- water ----
  function air() {
    const t = layar.waktu; for (const [x, a, b] of JATUH) for (let k = 0; k < 4; k++) { const y = a + (t * 62 + k * (b - a) / 4 + x * 7) % (b - a); kotak(x + (k & 1), Math.round(y), 1, 4, k & 1 ? '#ffffff' : '#d3f0ff'); }
    for (let k = 0; k < 7; k++) { const u = (t * 1.1 + k / 7) % 1, a = (k * 2.4) % 2 - 1; kotak(Math.round(MANCUR.x + a * u * 13), Math.round(MANCUR.y - 200 - 22 * u + 40 * u * u), 2, 2, k & 1 ? '#ffffff' : '#bfe6fb'); }
    for (let k = 0; k < 10; k++) { const u = Math.floor(t * 2.2 + k * .37), a = Math.sin(u * 91.7 + k * 13) * .92, b = Math.cos(u * 47.3 + k * 7); if (Math.abs(a) < .3 && b < 0) continue; const f = (t * 2.2 + k * .37) % 1; if (f < .5) kotak(Math.round(MANCUR.x + a * 80), Math.round(MANCUR.y - 47 + b * 12), f < .25 ? 3 : 5, 1, '#eaf8ff'); }
    for (const k of koin) { const u = k.t / .9; if (u < 1) kotak(Math.round(k.x + (k.ke[0] - k.x) * u), Math.round(k.y - 60 + (k.ke[1] - k.y + 60) * u - 74 * 4 * u * (1 - u)), Math.floor(k.t * 18) % 3 ? 4 : 2, 4, '#ffd84f'); else { const r = Math.round((k.t - .9) * 34); ctx.globalAlpha = Math.max(0, 1 - (k.t - .9) * 1.4); for (let a = 0; a < 12; a++) kotak(Math.round(k.ke[0] + Math.cos(a / 12 * 6.283) * r), Math.round(k.ke[1] + Math.sin(a / 12 * 6.283) * r * .36), 2, 1, '#ffffff'); ctx.globalAlpha = 1; } }
  }
  const kilau = Array.from({ length: 44 }, (_, i) => ({ x: 20 + i * 36 + acak(0, 26), y: acak(1696, 1772), f: Math.random() * 6 })).filter(k => k.x < 714 || k.x > 880);
  const parit = () => { for (const k of kilau) { const s = Math.sin(layar.waktu * 1.3 + k.f); if (s > .2) kotak(Math.round(k.x + layar.waktu * 3 % 12), Math.round(k.y), s > .7 ? 7 : 4, 1, s > .7 ? '#bfe3ff' : '#7fb8ee'); } };
  const koin = [];
  // ---- the dragon: above the garden by day, beside the guest after dark ----
  const naga = { x: 700, y: 1500, vx: 0, vy: 0, hadap: 1, tinggi: 150 }, api = [];
  function tuju() { const t = layar.waktu; if (!layar.main) return [GERBANG.x + Math.sin(t * .42) * 190, GERBANG.y + 6 + Math.sin(t * .8) * 16, 128]; if (layar.mode === 'malam') return [pemain.x + Math.cos(t * .55) * 104, pemain.y - 12 + Math.sin(t * .55) * 62, 104]; return [800 + Math.sin(t * .17) * 560, 1040 + Math.sin(t * .29 + 1) * 430, 150]; }
  function terbang(dt) {
    const [x, y, tinggi] = tuju(), jauh = Math.hypot(x - naga.x, y - naga.y), laju = layar.mode === 'malam' && layar.main ? 190 : 96, k = Math.min(1, dt * 1.7); if (jauh > 900) { naga.x = x - 500; naga.y = y; }
    naga.vx += ((x - naga.x) / (jauh || 1) * Math.min(laju, jauh * 1.4) - naga.vx) * k; naga.vy += ((y - naga.y) / (jauh || 1) * Math.min(laju, jauh * 1.4) - naga.vy) * k; naga.x += naga.vx * dt; naga.y += naga.vy * dt; naga.tinggi += (tinggi - naga.tinggi) * k; if (Math.abs(naga.vx) > 9) naga.hadap = naga.vx > 0 ? 1 : -1;
    if (layar.mode === 'malam' && Math.random() < dt * 9) api.push({ x: naga.x - naga.hadap * 28, y: naga.y - naga.tinggi + 20, vx: acak(-6, 6), vy: acak(4, 16), t: 0, u: acak(.8, 1.6), c: '#ffe08a', s: 1 });
    for (let i = api.length - 1; i >= 0; i--) { const p = api[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.u) api.splice(i, 1); }
  }
  const ketinggian = () => Math.round(naga.y - naga.tinggi + (bisu() ? 0 : Math.sin(layar.waktu * 2.1) * 5));
  function gambarNaga() {
    const t = layar.waktu, sayap = bisu() || t % 5 > 4 || Math.floor(t * 5) % 2 ? 'naga-atas' : 'naga-bawah', [ax, ay, w, h] = TEMPAT[sayap], Z = layar.Z, x = sx(Math.round(naga.x)), y = sy(ketinggian() + (sayap === 'naga-bawah' ? -2 : 0));
    ctx.save(); ctx.translate(x, y); if (naga.hadap < 0) ctx.scale(-1, 1); ctx.drawImage(atlas.tempat, ax, ay, w, h, -Math.round(w / 2) * Z, 0, w * Z, h * Z); ctx.restore();
  }
  const bintikApi = () => { for (const p of api) { ctx.globalAlpha = p.t > p.u * .6 ? .55 : 1; kotak(Math.round(p.x), Math.round(p.y), p.s, p.s, p.c); } ctx.globalAlpha = 1; };
  // ---- fireflies in the dark ----
  const kunang = [[180, 1400], [280, 1470], [120, 1300], [360, 1190], [620, 1560], [980, 1560], [1060, 1300], [1500, 1130], [1180, 900], [420, 900], [90, 820], [1540, 760], [540, 700], [1070, 690], [760, 1480], [860, 1240], [330, 1720], [1250, 1720]].map(([x, y], i) => ({ x, y, i }));
  return {
    masuk(langsung) { jalan = true; if (langsung || bisu()) buka = 1; },
    langkah(dt) { if (jalan && buka < 1) buka = Math.min(1, buka + dt / 1.5); if (!bisu()) terbang(dt); else Object.assign(naga, { x: 1150, y: 1600, tinggi: 116, hadap: 1 }); /* resting on the wall */ for (let i = koin.length - 1; i >= 0; i--) { koin[i].t += dt; if (koin[i].t > 1.7) koin.splice(i, 1); } },
    antre(daftar, terlihat) {
      if (terlihat(GERBANG.x, GERBANG.y, 110, 160)) daftar.push([GERBANG.y - .5, 4, teralis]); if (bisu()) return;
      if (terlihat(MANCUR.x, MANCUR.y, 200, 240)) daftar.push([MANCUR.y + .5, 4, air]); if (terlihat(800, 1780, 1600, 100)) daftar.push([-2, 4, parit]);
      if (terlihat(naga.x, naga.y, 60, 12)) daftar.push([-1, 4, () => { ctx.fillStyle = 'rgba(30,22,40,.22)'; ctx.save(); ctx.translate(sx(Math.round(naga.x)), sy(Math.round(naga.y))); ctx.scale(layar.Z, layar.Z); oval(ctx, 0, 0, 22, 6); ctx.restore(); }]);
    },
    atas() { gambarNaga(); },
    terang() { bintikApi(); if (layar.mode !== 'malam' || bisu()) return; const t = layar.waktu; for (const k of kunang) { const s = Math.sin(t * 1.4 + k.i * 1.9); if (s < -.1) continue; kotak(Math.round(k.x + Math.sin(t * .6 + k.i) * 26), Math.round(k.y - 20 + Math.sin(t * .9 + k.i * 2.3) * 14), s > .6 ? 2 : 1, s > .6 ? 2 : 1, s > .6 ? '#fff3a8' : '#d8e07a'); } },
    lampu: () => layar.mode === 'malam' ? [[naga.x, naga.y - naga.tinggi + 30, 96], [naga.x, naga.y, 70]] : [],
    ketuk: (x, y) => Math.abs(x - naga.x) < 34 && Math.abs(y - ketinggian() - 28) < 34 ? 'naga' : null,
    efek(nama) {
      if (nama === 'koin') koin.push({ x: pemain.x, y: pemain.y, ke: [Math.round(MANCUR.x + acak(-60, 60)), MANCUR.y - 40 + Math.round(acak(-4, 8))], t: 0 });
      if (nama === 'api' && !bisu()) for (let i = 0; i < 46; i++) { const a = acak(-.45, .45), v = acak(40, 120); api.push({ x: naga.x + naga.hadap * 34, y: ketinggian() + 24, vx: Math.cos(a) * v * naga.hadap, vy: Math.sin(a) * v - 8, t: 0, u: acak(.4, 1), c: ['#fff0a0', '#ffc24a', '#ff8a3c', '#ff6a4a'][i % 4], s: 2 + i % 2 }); }
    },
  };
}
