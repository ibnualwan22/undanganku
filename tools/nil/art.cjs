// Photographs the running demo for the catalogue: the names on papyrus, the boat waiting in front of it.
//   npm run dev            (in the project folder)
//   node tools/nil/art.cjs http://localhost:4173
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { join } = require('node:path'), { rmSync } = require('node:fs');
const base = process.argv[2] || 'http://localhost:4173', temp = join(require('node:os').tmpdir(), `nil-${process.pid}.png`);
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 500, height: 620 }, deviceScaleFactor: 1.8 }); await page.goto(`${base}/demo/sungai-nil?scene=manual`); await page.waitForFunction(() => window.invitationStage);
    await page.addStyleTag({ content: '.preview-banner,.music-button,#open-invitation{display:none!important}.gd-guest{display:none}.im .cover-content{padding-top:34px!important}.im .gd-title{padding:26px 14px!important}.im .gd-title h1{font-size:46px!important}.nl-nama .nl-kartus{height:158px!important}' }); await page.waitForTimeout(300);
    await page.evaluate(() => { const s = window.invitationStage; let t = 1; s.layout(); for (let i = 0; i < 90; i++) s.step(.05, t += .05); }); await page.waitForTimeout(1200); await page.screenshot({ path: temp });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', temp, '-quality', '80', join(__dirname, '../../public/assets/nil/sampul.webp')]);
  } finally { rmSync(temp, { force: true }); await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
