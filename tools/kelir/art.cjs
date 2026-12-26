// Photographs the running demo for the catalogue: the names on the stage, with Rama and Shinta beside the gunungan.
//   npm run dev            (in the project folder)
//   node tools/kelir/art.cjs http://localhost:4173
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { join } = require('node:path'), { rmSync } = require('node:fs');
const base = process.argv[2] || 'http://localhost:4173', temp = join(require('node:os').tmpdir(), `kelir-${process.pid}.png`);
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 430, height: 700 }, deviceScaleFactor: 2.1 }); await page.goto(`${base}/demo/kelir?scene=manual`); await page.waitForFunction(() => window.invitationStage);
    await page.addStyleTag({ content: ".preview-banner,.music-button,#open-invitation{display:none!important}.gd-guest{display:none}.im .im-cover .cover-content{padding-top:424px!important}" }); await page.waitForTimeout(300);
    await page.evaluate(async () => {
      const s = window.invitationStage, { gatePlants } = await import('/src/kelir-sets.js'), u = 430 / 390; let t = 1; s.layout();
      const now = s.sets[0].items, floor = now.at(-1).y - 14 * u, actors = gatePlants({ w: innerWidth, u, gate: { x: innerWidth / 2, base: floor, tall: 236 * u } }).filter(item => item.kind === 'wayang').map(item => ({ ...item, place: 0, dark: .5, at: 0 }));
      now.splice(0, now.length, ...now.filter(item => item.kind !== 'satwa' && item.kind !== 'terbang')); now.splice(2, 0, ...actors);
      for (let i = 0; i < 90; i++) s.step(.05, t += .05); }); await page.waitForTimeout(1200); await page.screenshot({ path: temp, clip: { x: 0, y: 74, width: 430, height: 533 } });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', temp, '-vf', 'scale=900:-2', '-quality', '80', join(__dirname, '../../public/assets/kelir/sampul.webp')]);
  } finally { rmSync(temp, { force: true }); await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
