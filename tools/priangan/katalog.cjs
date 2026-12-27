// Photographs the cover for the catalogue: node tools/priangan/katalog.cjs http://localhost:4173
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { resolve } = require('node:path'), { rmSync } = require('node:fs'), { tmpdir } = require('node:os');
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 420, height: 560 }, deviceScaleFactor: 2.15, reducedMotion: 'reduce' }), shot = resolve(tmpdir(), `priangan-${process.pid}.png`);
  await page.goto(`${process.argv[2] || 'http://localhost:4173'}/demo/priangan`); await page.waitForSelector('.gl-sampul[data-siap]');
  await page.addStyleTag({ content: '.gl-tamu,#open-invitation,.music-button,.preview-banner{visibility:hidden!important}.pr-kunci,.cover-content{translate:0 calc(15*var(--s))}' });
  await page.waitForTimeout(1200); await page.screenshot({ path: shot }); await browser.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', shot, '-vf', 'scale=900:-2:flags=lanczos', '-quality', '80', resolve(__dirname, '../../public/assets/priangan/sampul.webp')]); rmSync(shot);
})();
