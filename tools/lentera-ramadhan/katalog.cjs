// Photographs the cover for the catalogue: node tools/lentera-ramadhan/katalog.cjs http://localhost:4173
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { resolve } = require('node:path'), { rmSync } = require('node:fs'), { tmpdir } = require('node:os');
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 420, height: 560 }, deviceScaleFactor: 2.15, reducedMotion: 'reduce' }), shot = resolve(tmpdir(), `lentera-ramadhan-${process.pid}.png`);
  await page.goto(`${process.argv[2] || 'http://localhost:4173'}/demo/lentera-ramadhan`); await page.waitForSelector('.gl-sampul[data-siap]');
  await page.addStyleTag({ content: '.gl-tamu,.gl-kecil-atas,#open-invitation,.music-button,.preview-banner,.lr-pena{visibility:hidden!important}.gl .gl-sampul{--s:.615svh;--lantai:calc(100svh - 10*var(--s))}.gl .gl-sampul h1>.gl-nama-baris{font-size:min(calc(13.5*var(--s)),calc(94*var(--s)/var(--huruf,5)))}' });
  await page.waitForTimeout(1200); await page.screenshot({ path: shot }); await browser.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', shot, '-vf', 'scale=900:-2:flags=lanczos', '-quality', '80', resolve(__dirname, '../../public/assets/lentera-ramadhan/sampul.webp')]); rmSync(shot);
})();
