import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { desain } from '../src/malam-henna.js';
import { contoh, potretContoh } from '../src/malam-henna-contoh.js';
import { GORESAN } from '../src/malam-henna-goresan.js';
import { invitation } from '../src/invitation.js';
import { getTemplate } from '../src/templates.js';

const root = resolve(import.meta.dirname, '..'), read = path => readFile(resolve(root, path), 'utf8');
const ON = { quote: true, couplePhoto: true, countdown: true, calendar: true, map: true, story: true, gallery: true, rsvp: true, wishes: true, gifts: true, closing: true };
const data = (more = {}) => { const made = { ...structuredClone({ ...invitation, ...contoh, accounts: [{ bank: 'BSI', number: '1234567890', holder: 'Fatimah', qr: '' }] }), sections: { ...ON }, ...more }; made.couple.forEach((p, i) => { p.portrait ??= potretContoh[i]; }); return made; };
const page = (value = data(), more = {}) => desain.markup({ data: value, icon: () => '', guest: 'Bapak Ahmad', demo: true, ...more });

test('Malam Henna: every picture, font, drawing and cover it names exists', async () => {
  const html = page() + [0, 1, 2, 3].map(i => desain.dressWish({ name: 'a', message: 'b' }, i)).join(''), css = await read('src/malam-henna.css'), names = new Set([...`${html}${css}`.matchAll(/\/assets\/malam-henna\/([\w/-]+)\.webp/g)].map(m => m[1]));
  for (const [, name] of html.matchAll(/data-lukis="([\w-]+)"/g)) { names.add(name); assert.ok(GORESAN[name]?.[2].length > 100, name); }
  assert.ok(names.size > 25, String(names.size));
  const build = await read('scripts/build.mjs');
  for (const name of names) await access(resolve(root, 'public/assets/malam-henna', `${name}.webp`));
  for (const [, font] of css.matchAll(/\/assets\/fonts\/([\w-]+)\.woff2/g)) { await access(resolve(root, 'public/assets/fonts', `${font}.woff2`)); assert.ok(build.includes(font), font); }
  await access(resolve(root, 'public/assets/katalog/malam-henna.webp')); await access(resolve(root, 'public', getTemplate('malam-henna').poster.slice(1)));
});

test('Malam Henna: Arabic is real right-to-left text, long names take two lines, Latin names stand in', () => {
  const html = page();
  assert.match(html, /class="mh-nama-baris" dir="rtl"[^>]*>[\s\S]*?فاطمة[\s\S]*?class="mh-dan">و<[\s\S]*?علي/);
  for (const [, tag] of html.matchAll(/(<[^<>]+>)[^<>]*[\u0621-\u064A][^<>]*</g)) assert.ok(!/dir="ltr"/.test(tag), tag);
  const long = data(); long.couple[0].nameArabic = 'خير النساء سلسبيلا'; long.couple[1].nameArabic = 'محمد عبد الرحمن';
  assert.match(page(long), /mh-dua-baris/); assert.doesNotMatch(html, /mh-dua-baris/);
  const latin = data(); latin.couple.forEach(p => { p.nameArabic = ''; }); const other = page(latin);
  assert.doesNotMatch(other, /class="mh-nama-baris/); assert.match(other, /data-besar>Fatimah &amp; Ali</); assert.match(other, /mh-inisial-latin/);
});

test('Malam Henna: the cover names the henna night only when there is one', () => {
  assert.match(page(), /ليلة الحناء/);
  const plain = data(); plain.events = plain.events.slice(1); assert.doesNotMatch(page(plain), /ليلة الحناء/); assert.match(page(plain), /حفل الزفاف/);
  assert.equal(page().split('class="mh-satu-acara"').length - 1, 3); assert.equal(page(plain).split('class="mh-satu-acara"').length - 1, 2);
});

test('Malam Henna: works without photos and with sections switched off', () => {
  const bare = data({ couplePhoto: '', gallery: [], story: [], accounts: [] }); bare.couple.forEach(p => { p.portrait = { src: '' }; });
  const html = page(bare); assert.doesNotMatch(html, /data-tempat="potret|id="galeri"|id="hadiah"|mh-sulur/); assert.match(html, /foto\/tangan/);
  const off = page(data({ sections: Object.fromEntries(Object.keys(ON).map(k => [k, false])) })); assert.doesNotMatch(off, /rsvp-form|wishes-list|save-calendar|data-count|<blockquote/);
  assert.match(page(), /data-tempat="potret-0"[\s\S]*data-tempat="galeri-0"/);
});

test('Malam Henna: what people type is escaped, and motion stays light', async () => {
  const evil = '"><img src=x onerror=alert(1)>', d = data({ quote: `${evil} (${evil})`, introduction: evil, closingText: evil, giftIntro: evil, location: evil, story: [{ year: evil, title: evil, text: evil, photo: evil }], gallery: [{ src: evil, alt: evil, caption: evil }], events: [{ ...contoh.events[0], title: evil, venue: evil, address: evil, mapQuery: evil, mapEmbed: evil }], accounts: [{ bank: evil, number: evil, holder: evil, qr: evil }] });
  d.couple.forEach(p => Object.assign(p, { name: evil, fullName: evil, family: evil, nameArabic: evil }));
  assert.doesNotMatch(page(d, { guest: evil }), /<img src=x/); assert.doesNotMatch(desain.dressWish({ name: evil, message: evil }, 0), /<img src=x/);
  const [css, ...js] = await Promise.all(['src/malam-henna.css', 'src/malam-henna.js', 'src/henna.js'].map(read));
  assert.doesNotMatch(js.join(''), /getImageData|putImageData|shadowBlur/); assert.doesNotMatch(css, /[\s;{]filter:|blur\(|:has\(|mask-image|@property/);
});
