// Prepares every picture on the front page: node tools/katalog/gambar.cjs http://localhost:4173
// - public/assets/katalog/ID.webp      the cover of each design, all 600 x 800
// - public/assets/katalog/custom.webp  the word "Custom", for an invitation made to order
// - public/assets/katalog/isi-ID.webp  one real screen from inside five designs
// A design with its own `poster` in src/templates.js is cropped from it; the first four are photographed from their demo.
const { chromium } = require('playwright'), { execFileSync } = require('node:child_process'), { resolve } = require('node:path'), { mkdirSync, mkdtempSync, rmSync } = require('node:fs'), { tmpdir } = require('node:os');
const root = resolve(__dirname, '../..'), out = resolve(root, 'public/assets/katalog'), tmp = mkdtempSync(resolve(tmpdir(), 'katalog-')), base = process.argv[2] || 'http://localhost:4173';
const save = (from, to, filter, quality = 80) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', from, '-vf', filter, '-quality', String(quality), resolve(out, to + '.webp')]);
const only = process.argv[3]; // 'custom' makes only that one
const inside = [['priangan', '#mempelai'], ['lamiang', '.gl-cerita', 500], ['truntum', '#galeri'], ['ragi-hotang', '.gl-hitung'], ['palang-pintu', '#rsvp']];
(async () => {
  mkdirSync(out, { recursive: true });
  const { availableTemplates } = await import(resolve(root, 'src/templates.js')), browser = await chromium.launch();
  let jobs = availableTemplates.map(({ id, poster }) => async () => {
    // The castle's names almost touch both edges, so its canopy is mirrored upwards instead of cropping the sides.
    if (poster) return save(resolve(root, 'public' + poster), id, id === 'istana' ? "split[a][b];[b]crop=iw:67:0:0,vflip[c];[c][a]vstack,scale=600:800:flags=lanczos" : "crop='min(iw,ih*3/4)':'min(ih,iw*4/3)',scale=600:800:flags=lanczos", 78);
    const page = await browser.newPage({ viewport: { width: 450, height: 600 }, deviceScaleFactor: 2 }), shot = resolve(tmp, id + '.png');
    await page.goto(`${base}/demo/${id}`);
    await page.addStyleTag({ content: '.guest-card,#open-invitation,.music-button,.preview-banner,.cover-footnote,.skip-link{display:none!important}.cover{min-height:600px!important;height:600px!important;padding-top:0!important}' });
    await page.waitForTimeout(4000); await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: shot }); await page.close();
    save(shot, id, 'scale=600:800:flags=lanczos');
  }).concat(inside.map(([id, selector, down = 0]) => async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }), shot = resolve(tmp, `isi-${id}.png`);
    await page.goto(`${base}/demo/${id}`); await page.waitForSelector('.gl-sampul[data-siap]');
    await page.addStyleTag({ content: '.music-button,.preview-banner{visibility:hidden!important}' });
    await page.click('#open-invitation'); await page.waitForTimeout(1000);
    await page.evaluate(([s, d]) => scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY + d), [selector, down]);
    await page.waitForTimeout(2500); await page.screenshot({ path: shot }); await page.close();
    save(shot, 'isi-' + id, 'crop=iw:iw*690/390:0:0,scale=520:-2:flags=lanczos');
  })).concat(async () => {
    // Made to order has no design to photograph: its cover is the word itself, in the letters of six designs.
    const page = await browser.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 2 }), shot = resolve(tmp, 'custom.png');
    await page.goto(base); await page.evaluate(async () => {
      const letters = document.querySelector('#custom .huruf').innerHTML; document.body.innerHTML = `<p>${letters}</p>`; document.querySelectorAll('span')[2].insertAdjacentHTML('afterend', '<br/>');
      document.body.style.cssText = 'display:grid;place-items:center;height:800px;background:#f1ebdd'; document.querySelector('p').style.cssText = 'font-size:290px;line-height:.84;text-align:center;white-space:nowrap'; await document.fonts.ready;
    });
    await page.waitForTimeout(600); await page.screenshot({ path: shot }); await page.close(); save(shot, 'custom', 'scale=600:800:flags=lanczos', 86);
  });
  if (only === 'custom') jobs = jobs.slice(-1);
  await Promise.all([0, 1, 2, 3].map(async () => { for (let job; (job = jobs.shift());) await job(); }));
  await browser.close(); rmSync(tmp, { recursive: true });
})();
