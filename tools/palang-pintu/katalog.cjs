// Photographs the cover for the catalogue: node tools/palang-pintu/katalog.cjs http://localhost:4173
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { resolve } = require('node:path'), { rmSync } = require('node:fs'), { tmpdir } = require('node:os');
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 420, height: 560 }, deviceScaleFactor: 2.15, reducedMotion: 'reduce' }), shot = resolve(tmpdir(), `palang-pintu-${process.pid}.png`);
  await page.goto(`${process.argv[2] || 'http://localhost:4173'}/demo/palang-pintu`); await page.waitForSelector('.gl-sampul[data-siap]');
  await page.addStyleTag({ content: '.gl-tamu,#open-invitation,.music-button,.preview-banner,.pp-pantun{visibility:hidden!important}.gl .gl-sampul{--s:.525svh;--lantai:calc(100svh - 28*var(--s))}.pp-undak{top:calc(100svh - 13*var(--s))}' });
  await page.waitForTimeout(1200); await page.screenshot({ path: shot }); await browser.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', shot, '-vf', 'scale=900:-2:flags=lanczos', '-quality', '80', resolve(__dirname, '../../public/assets/palang-pintu/sampul.webp')]); rmSync(shot);
})();
