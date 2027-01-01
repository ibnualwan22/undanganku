// Photographs the closed Moon Gate for the catalogue: node tools/gerbang-bulan/katalog.cjs http://localhost:4173
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { resolve } = require('node:path'), { rmSync } = require('node:fs'), { tmpdir } = require('node:os');
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 450, height: 600 }, deviceScaleFactor: 2 }), shot = resolve(tmpdir(), `gerbang-bulan-${process.pid}.png`), assets = resolve(__dirname, '../../public/assets');
  await page.goto(`${process.argv[2] || 'http://localhost:4173'}/demo/gerbang-bulan`); await page.waitForSelector('.gl-sampul[data-siap]');
  await page.evaluate(async () => {
    const [{ siapkan }, { buatFilm }] = await Promise.all([import('/src/angin.js'), import('/src/gerbang-bulan-film.js')]); siapkan('/assets/gerbang-bulan/');
    const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99'; document.body.replaceChildren(canvas); const film = buatFilm(canvas); await film.siap; film.lihat(6.55, 6.55);
  });
  await page.screenshot({ path: shot }); await browser.close();
  for (const [name, width] of [['gerbang-bulan/sampul', 900], ['katalog/gerbang-bulan', 600]]) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', shot, '-vf', `scale=${width}:-2:flags=lanczos`, '-quality', '82', resolve(assets, `${name}.webp`)]); rmSync(shot);
})();
