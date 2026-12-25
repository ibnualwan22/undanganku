// Photographs the running demo: a nameless first view (shown while the scene loads, or when
// a device cannot draw 3D) and one picture with sample names for the catalogue.
//   npm run dev            (in the project folder)
//   node tools/scene/poster.cjs http://localhost:4173 [karpet-art,tirai-poster]
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { writeFileSync, rmSync } = require('node:fs'), { join } = require('node:path');
const base = process.argv[2] || 'http://localhost:4173', only = process.argv[3], out = join(__dirname, '../../public/assets/scenes'), temp = join(require('node:os').tmpdir(), `scene-${process.pid}.png`);
const PLAIN = [[/embroider\(lines\)/, 'embroider([])'], [/at: 1\.6, lines: .*?\] \}\], day/, 'at: 1.6, lines: [] }], day']];
const jobs = [['karpet', 'karpet-sadu', 0, 'poster', 780, 1500], ['tirai', 'tirai-maroon', 0, 'poster', 780, 1500], ['karpet', 'karpet-sadu', 1, 'art', 900, 1080], ['tirai', 'tirai-maroon', 1, 'art', 900, 1080]];
async function shoot(browser, [name, design, stop, kind, width, height]) {
  const page = await browser.newPage({ viewport: { width, height } });
  if (kind === 'poster') await page.route(`**/src/scene-${name}.js`, async route => { const reply = await route.fetch(); await route.fulfill({ response: reply, body: PLAIN.reduce((text, [a, b]) => text.replace(a, b), await reply.text()) }); });
  await page.goto(`${base}/demo/${design}?scene=manual`); await page.waitForFunction(() => window.invitationStage, null, { timeout: 25000 });
  if (stop) { await page.evaluate(() => document.querySelector('#open-invitation').click()); await page.waitForTimeout(600); }
  const url = await page.evaluate(async stop => { const s = window.invitationStage; let t = 1; if (stop) { s.goTo(stop, .05); s.step(.05, t += .05); s.step(.05, t += .05); s.jump(stop); } for (let i = 0; i < 40; i++) { s.step(.08, t += .08); if (i % 5 === 0) await new Promise(done => setTimeout(done, 0)); } return s.renderer.domElement.toDataURL('image/png'); }, stop);
  const file = `${temp}-${name}-${kind}.png`; writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-quality', '80', join(out, `${name}-${kind}.webp`)]); rmSync(file); await page.close(); console.log(`${name}-${kind}.webp`);
}
(async () => { const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); try { await Promise.all(jobs.filter(job => !only || only.includes(`${job[0]}-${job[3]}`)).map(job => shoot(browser, job))); } finally { await browser.close(); } })().catch(error => { console.error(error); process.exit(1); });
