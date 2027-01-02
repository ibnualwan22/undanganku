import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { desain, namaArab } from '../src/amplop-renda.js';
import { contoh, potretContoh } from '../src/amplop-renda-contoh.js';
import { GORESAN } from '../src/amplop-renda-goresan.js';
import { invitation } from '../src/invitation.js';
import { getTemplate } from '../src/templates.js';

const root = resolve(import.meta.dirname, '..'), read = path => readFile(resolve(root, path), 'utf8');
const ON = { quote: true, couplePhoto: true, countdown: true, calendar: true, map: true, story: true, gallery: true, rsvp: true, wishes: true, gifts: true, closing: true };
const data = (more = {}) => { const made = { ...structuredClone({ ...invitation, ...contoh, accounts: [{ bank: 'BSI', number: '1234567890', holder: 'Fatimah', qr: '' }] }), sections: { ...ON }, ...more }; made.couple.forEach((p, i) => { p.portrait ??= potretContoh[i]; }); return made; };
const page = (value = data(), more = {}) => desain.markup({ data: value, icon: () => '', guest: 'Bapak Ahmad', demo: true, ...more });

test('Amplop Renda: every picture, font, drawing and cover it names exists', async () => {
  const html = page(), css = await read('src/amplop-renda.css'), names = new Set([...`${html}${css}`.matchAll(/\/assets\/amplop-renda\/([\w/-]+)\.webp/g)].map(m => m[1]));
  for (const [, name] of html.matchAll(/data-ukir="([\w-]+)"/g)) names.add(name);
  assert.ok(names.size > 25, String(names.size));
  for (const name of names) await access(resolve(root, 'public/assets/amplop-renda', `${name}.webp`));
  for (const [, font] of css.matchAll(/\/assets\/fonts\/([\w-]+\.woff2)/g)) await access(resolve(root, 'public/assets/fonts', font));
  for (const [, name] of html.matchAll(/data-garis="([\w-]+)"/g)) assert.ok(GORESAN[name], name);
  await access(resolve(root, 'public/assets/katalog/amplop-renda.webp')); await access(resolve(root, 'public', getTemplate('amplop-renda').poster.slice(1)));
});

test('Amplop Renda: Arabic is real text from right to left, and a stretched name keeps its letters joined', () => {
  const html = page();
  assert.match(html, /class="ar-nama-baris" dir="rtl"[^>]*>[\s\S]*?فاطمة[\s\S]*?class="ar-dan">و<[\s\S]*?علي/);
  for (const [, tag] of html.matchAll(/(<[^<>]+>)[^<>]*[\u0621-\u064A][^<>]*</g)) assert.ok(!/dir="ltr"/.test(tag), tag);
  const name = namaArab('فاطمة');
  assert.match(name, /dir="rtl" lang="ar"/); assert.match(name, /class="ar-sr">فاطمة</);
  assert.match(name, /<span>فاطم\u200D<\/span><span class="ar-tarik">\u0640<\/span><span class="ar-ujung">\u200Dة<\/span>/);
  assert.doesNotMatch(namaArab('داود'), /ar-tarik/); // no two letters that join: shown as it is
});

test('Amplop Renda: two long Arabic names take two lines, and Latin names stand in when no Arabic is given', () => {
  const long = data(); long.couple[0].nameArabic = 'خير النساء سلسبيلا'; long.couple[1].nameArabic = 'محمد عبد الرحمن';
  assert.match(page(long), /ar-nama-baris ar-dua-baris/); assert.doesNotMatch(page(), /ar-dua-baris/);
  const latin = data(); latin.couple.forEach(p => { p.nameArabic = ''; }); const html = page(latin);
  assert.doesNotMatch(html, /class="ar-nama-baris"/); assert.match(html, /data-besar>Fatimah &amp; Ali</); assert.match(html, /ar-inisial-latin"><i>F<\/i><i>A<\/i>/);
});

test('Amplop Renda: works without photos, with one event, and with sections switched off', () => {
  const bare = data({ couplePhoto: '', gallery: [], story: [], accounts: [] }); bare.couple.forEach(p => { p.portrait = { src: '' }; }); bare.events = bare.events.slice(0, 1);
  const html = page(bare); assert.doesNotMatch(html, /ar-polaroid|ar-oval|id="galeri"|id="hadiah"|ar-taplak/);
  assert.match(html, /ar-kotak"><b>Akad<\/b><\/div>[\s\S]*ar-kotak"><span>08\.00 - 10\.00</); assert.equal(html.split('class="ar-satu-acara"').length - 1, 1);
  const off = page(data({ sections: Object.fromEntries(Object.keys(ON).map(k => [k, false])) })); assert.doesNotMatch(off, /rsvp-form|wishes-list|save-calendar|data-count|<blockquote/);
  assert.match(page(), /data-tempat="potret-0"[\s\S]*data-tempat="galeri-0"/);
});

test('Amplop Renda: what people type is escaped, and motion stays light', async () => {
  const evil = '"><img src=x onerror=alert(1)>', d = data({ quote: `${evil} (${evil})`, introduction: evil, closingText: evil, giftIntro: evil, location: evil, story: [{ year: evil, title: evil, text: evil, photo: evil }], gallery: [{ src: evil, alt: evil, caption: evil }], events: [{ ...contoh.events[0], title: evil, venue: evil, address: evil, mapQuery: evil, mapEmbed: evil }], accounts: [{ bank: evil, number: evil, holder: evil, qr: evil }] });
  d.couple.forEach(p => Object.assign(p, { name: evil, fullName: evil, family: evil, nameArabic: evil }));
  assert.doesNotMatch(page(d, { guest: evil }), /<img src=x/); assert.doesNotMatch(desain.dressWish({ name: evil, message: evil }, 0), /<img src=x/);
  const [css, ...js] = await Promise.all(['src/amplop-renda.css', 'src/amplop-renda.js', 'src/ukiran.js'].map(read));
  assert.doesNotMatch(js.join(''), /getImageData|putImageData|shadowBlur/); assert.doesNotMatch(css, /[\s;{]filter:|blur\(|:has\(|mask-image|@property/);
});
