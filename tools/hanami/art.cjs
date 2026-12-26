// Photographs the running demo for the catalogue: names on the sun, paper doors half open.
//   npm run dev            (in the project folder)
//   node tools/hanami/art.cjs http://localhost:4173
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { join } = require('node:path'), { rmSync } = require('node:fs');
const base = process.argv[2] || 'http://localhost:4173', temp = join(require('node:os').tmpdir(), `hanami-${process.pid}.png`);
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 500, height: 600 }, deviceScaleFactor: 1.8 }); await page.goto(`${base}/demo/hanami?scene=manual`); await page.waitForFunction(() => window.invitationStage);
    await page.addStyleTag({ content: '.preview-banner,.music-button,.mobile-nav,.im-next,#open-invitation{display:none!important}.gd-guest{visibility:hidden}.im-cover{opacity:1!important}.cover-content{position:fixed!important;top:0;left:0}.preview-banner+.im .cover-content{padding-top:18px!important}' });
    await page.evaluate(() => { const s = window.invitationStage; let t = 1; s.layout(); for (let i = 0; i < 80; i++) s.step(.05, t += .05); document.querySelector('#open-invitation').click(); }); await page.waitForTimeout(500);
    await page.evaluate(() => { for (let i = 0, t = 6; i < 25; i++) window.invitationStage.step(.05, t += .05); }); await page.waitForTimeout(900); await page.screenshot({ path: temp });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', temp, '-quality', '80', join(__dirname, '../../public/assets/hanami/sampul.webp')]);
  } finally { rmSync(temp, { force: true }); await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
