// Photographs the closed gate for the catalogue: node tools/gunungan-biru/katalog.cjs http://localhost:4173
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { resolve } = require('node:path'), { rmSync } = require('node:fs'), { tmpdir } = require('node:os');
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 450, height: 600 }, deviceScaleFactor: 2 }), shot = resolve(tmpdir(), `gunungan-biru-${process.pid}.png`), assets = resolve(__dirname, '../../public/assets');
  await page.goto(`${process.argv[2] || 'http://localhost:4173'}/demo/gunungan-biru`); await page.waitForSelector('.gl-sampul[data-siap]');
  await page.evaluate(async () => {
    const [{ siapkan }, { buatFilm }] = await Promise.all([import('/src/angin.js'), import('/src/gunungan-biru-film.js')]); siapkan('/assets/gunungan-biru/');
    const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99'; document.body.replaceChildren(canvas); const film = buatFilm(canvas); await film.siap; film.lihat(6.62, 6.62);
  });
  await page.screenshot({ path: shot }); await browser.close();
  for (const [name, width] of [['gunungan-biru/sampul', 900], ['katalog/gunungan-biru', 600]]) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', shot, '-vf', `scale=${width}:-2:flags=lanczos`, '-quality', '82', resolve(assets, `${name}.webp`)]); rmSync(shot);
})();
