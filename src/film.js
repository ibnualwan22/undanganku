import { jam } from './angin.js';

// What an opening film needs, whichever design it belongs to. A film is drawn from one clock on one canvas: `lihat(t)` gives the
// same picture for the same t. It begins as the cover photo itself and ends as the first page, which goes on moving.
export const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
export const step = (t, a, b) => clamp((t - a) / (b - a)), halus = k => k * k * k * (k * (k * 6 - 15) + 10), keluar = k => 1 - (1 - k) ** 3;
export const muat = src => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = src; });
export const kain = (w, h) => { const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; return canvas; };
/** A smooth way through points: 0 is the first, 1 the last. */
export const kurva = titik => u => { const v = clamp(u) * (titik.length - 1), i = Math.min(titik.length - 2, Math.floor(v)), f = v - i, [a, b, d, e] = [titik[Math.max(0, i - 1)], titik[i], titik[i + 1], titik[Math.min(titik.length - 1, i + 2)]], k = n => .5 * (2 * b[n] + (d[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * f * f + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * f ** 3); return [k(0), k(1)]; };
/** The cover photo as the page shows it (390 wide, H high), so the first moment of a film is the cover itself. */
export function lembar(c, foto, { x = 50, y = 50, zoom = 1 }, H) { const { naturalWidth: w, naturalHeight: h } = foto, k = Math.max(390 / w, H / h) * zoom; c.drawImage(foto, (390 - w * k) * x / 100, (H - h * k) * y / 100, w * k, h * k); }

/**
 * Plays a film between the cover and the first page, with a button to skip it. `kelas` is the prefix of the design: its cover holds
 * `.xx-film` and, when there is a cover photo, `.xx-foto`; its first page holds `.xx-alam`, where the canvas goes on living.
 */
export function pasangFilm(page, { kelas, buatFilm, selesai: SELESAI, tanpaFoto: TANPA_FOTO, diam }) {
  const cover = page.querySelector('.gl-sampul'), canvas = cover.querySelector(`.${kelas}-film`), foto = cover.querySelector(`.${kelas}-foto`), danau = page.querySelector(`.${kelas}-alam`), rumah = canvas.parentElement, ADA = `${kelas}-ada`, MAIN = `${kelas}-main`;
  const lewati = document.createElement('button'); Object.assign(lewati, { type: 'button', className: `${kelas}-lewati`, textContent: 'Lewati', hidden: true }); page.append(lewati);
  const potong = () => { const [x, y] = (foto?.style.objectPosition || '').split(' ').map(parseFloat), zoom = parseFloat(foto?.style.transform.slice(6)); return { x: x >= 0 ? x : 50, y: y >= 0 ? y : 50, zoom: zoom || 1 }; };
  const film = buatFilm(canvas, { foto }); let mulai = 0, jalan = 0, akhir = 0, lambat = 0, tampak = true, keadaan = 'sampul', selesai = null;

  if (diam()) { // one still picture for the cover and one for the first page
    const kedua = buatFilm(danau.appendChild(Object.assign(document.createElement('canvas'), { className: `${kelas}-film ${ADA}` }))), lukisan = () => { film.ukur(); if (!foto) { film.lihat(TANPA_FOTO, 9); canvas.classList.add(ADA); } kedua.ukur(); kedua.lihat(SELESAI + 2, 9); };
    Promise.all([film.siap, kedua.siap]).then(() => { lukisan(); addEventListener('resize', lukisan); new ResizeObserver(lukisan).observe(danau); }).catch(() => {}); return null;
  }
  function putar(now) {
    jalan = 0; if (keadaan === 'sampul' && foto || keadaan === 'danau' && !tampak) return;
    if (now - akhir > (keadaan === 'main' ? 14 : 31)) { const jarak = now - akhir; akhir = now; const t = (now - mulai) / 1000; if (keadaan === 'main' && t > .4 && jarak < 400) { lambat = jarak > 42 ? lambat + 1 : Math.max(0, lambat - 1); if (lambat > 9) { lambat = -20; film.ringankan(); } } film.lihat(keadaan === 'sampul' ? TANPA_FOTO : t, jam()); if (keadaan === 'main' && t >= SELESAI - .5) tiba(); }
    jalan = requestAnimationFrame(putar);
  }
  const terus = () => { jalan ||= requestAnimationFrame(putar); };
  function tiba() { keadaan = 'danau'; danau.append(canvas); lewati.hidden = true; document.documentElement.classList.remove(MAIN); selesai?.(); selesai = null; }
  film.siap.then(() => { if (!foto) { film.ukur(); film.lihat(TANPA_FOTO); canvas.classList.add(ADA); terus(); } }).catch(() => {});
  new IntersectionObserver(([e]) => { tampak = e.isIntersecting; terus(); }).observe(danau);
  addEventListener('resize', () => { film.ukur(); if (film.ada() && keadaan !== 'main') film.lihat(keadaan === 'danau' ? SELESAI + 30 : TANPA_FOTO); });
  lewati.addEventListener('click', () => { mulai = Math.min(mulai, performance.now() - (SELESAI - .7) * 1000); });
  return {
    buka: () => new Promise(done => {
      document.documentElement.classList.add(MAIN); let sudah = false; const mulaikan = () => { if (sudah) return; sudah = true; selesai = done; film.foto(foto, potong()); film.ukur(); mulai = performance.now() - (foto?.naturalWidth ? 0 : TANPA_FOTO * 1000); keadaan = 'main'; film.lihat((performance.now() - mulai) / 1000); canvas.classList.add(ADA); setTimeout(() => { lewati.hidden = keadaan !== 'main'; }, 900); terus(); };
      // Without its pictures the opening is skipped; the first page then stays a still painting.
      film.siap.then(mulaikan).catch(() => { document.documentElement.classList.remove(MAIN); done(); });
    }),
    tutup: () => { keadaan = 'sampul'; rumah.append(canvas); if (foto) canvas.classList.remove(ADA); else { film.lihat(TANPA_FOTO); terus(); } },
  };
}
