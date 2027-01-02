import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { arabicMonogram, formatDateArabic, toEasternArabic } from '../src/arabic.js';
import { GORESAN } from '../src/kaligrafi-arab-goresan.js';
import { contoh, potretContoh } from '../src/kaligrafi-arab-contoh.js';
import { DOA_ARAB, desain } from '../src/kaligrafi-arab.js';
import { invitation } from '../src/invitation.js';
import { getTemplate } from '../src/templates.js';

const root = resolve(import.meta.dirname, '..');
const read = path => readFile(resolve(root, path), 'utf8');
const asset = name => access(resolve(root, 'public/assets/kaligrafi-arab', `${name}.webp`));

globalThis.document = { createElement: () => ({}), head: { append: link => queueMicrotask(() => link.onload?.()) } };
const gulir = await import('../src/gulir.js');
await gulir.loadStyle('kaligrafi-arab');

const ON = { quote: true, couplePhoto: true, countdown: true, calendar: true, map: true, story: true, gallery: true, rsvp: true, wishes: true, gifts: true, closing: true };
const data = more => {
  const made = {
    ...structuredClone({ ...invitation, ...contoh, coverPhoto: '', accounts: [{ bank: 'BSI', number: '1234567890', holder: 'Aisyah Yasin', qr: '' }] }),
    sections: { ...ON },
    ...more,
  };
  made.couple.forEach((person, i) => { person.portrait ??= potretContoh[i]; });
  return made;
};
const page = (value, more = {}) => gulir.markup({ data: value, icon: () => '', guest: 'الأستاذ أحمد', demo: false, ...more });

test('Kaligrafi Arab: every referenced asset, line drawing, font, and catalog cover exists', async () => {
  const html = page(data()), css = await read('src/kaligrafi-arab.css');
  const names = new Set([...`${html}${css}`.matchAll(/\/assets\/kaligrafi-arab\/([\w/-]+)\.webp/g)].map(m => m[1]));
  for (const photo of [...contoh.gallery, ...potretContoh, { src: contoh.couplePhoto }, ...contoh.story.filter(item => item.photo).map(item => ({ src: item.photo }))]) {
    names.add(photo.src.slice('/assets/kaligrafi-arab/'.length, -5));
  }
  const drawn = [...html.matchAll(/data-ka-draw="([\w-]+)"/g)].map(m => m[1]);
  assert.ok(new Set(drawn).size >= 12);
  for (const name of drawn) assert.ok(GORESAN[name], `missing drawing: ${name}`);
  assert.ok(names.size > 18, `expected >18 assets, got ${names.size}`);
  for (const name of names) await asset(name);
  for (const [, font] of css.matchAll(/\/assets\/fonts\/([\w-]+\.(?:woff2|ttf))/g)) await access(resolve(root, 'public/assets/fonts', font));
  await access(resolve(root, 'public/assets/katalog/kaligrafi-arab.webp'));
  await access(resolve(root, 'public', getTemplate('kaligrafi-arab').poster.slice(1)));
});

test('Kaligrafi Arab: matches all 6 reference video scenes + RTL helpers + photo studio hooks', () => {
  const html = page(data());
  // Slide 1: Cover monogram + Open Invitation
  assert.match(html, /id="cover"[\s\S]*data-monogram="cover" data-a="ع" data-b="ر"/);
  assert.match(html, /<h1 id="cover-title"[^>]*>Aisyah &amp; Rifqi<\/h1>\s*<p class="ka-cover-date"[^>]*>25 APRIL 2027<\/p>/);
  assert.match(html, /id="open-invitation"[^>]*><span>Open Invitation<\/span>/);
  // Slide 2: Gold-veined marble + multi-drop ink canvas + stacked calligraphy + bottom wire-gold flowers
  assert.match(html, /class="ka-hero-marble"[\s\S]*class="ka-tinta"[\s\S]*class="ka-cal-line ka-cal-1"><span class="ka-tulis"><span>عائشة<\/span>/);
  assert.match(html, /class="ka-hero-latin"[^>]*>AISYAH &amp; RIFQI<\/p>/);
  // Slide 3: Rising silver-pearl dome full Arabic RTL invitation
  assert.match(html, /class="ka-sec ka-dome"[^>]*dir="rtl" lang="ar"/);
  assert.match(html, /بسم الله الرحمن الرحيم/);
  assert.match(html, /class="ka-dome-couple"[^>]*><span>عائشة<\/span><i[^>]*>&amp;<\/i><span>رفقي<\/span><\/h2>/);
  // Slide 4: Save THE Date wave + 2-column schedule + date bar
  assert.match(html, /class="ka-sd-save">Save<\/span>[\s\S]*class="ka-sd-date">Date<\/span>/);
  assert.match(html, /APRIL<\/span>[\s\S]*25<sup>TH<\/sup><\/span>[\s\S]*2027<\/span>/);
  assert.match(html, /عقد الزواج<\/h3><p[^>]*><small>AT<\/small> 08:00<\/p>/);
  assert.match(html, /استقبال<\/h3><p[^>]*><small>AT<\/small> 12:30<\/p>/);
  // Slide 5: Panning black-gold road map + compass + live Google Maps QR
  assert.match(html, /class="ka-compass"[\s\S]*ka-c-n">N<\/span>[\s\S]*ka-roads-svg[\s\S]*data-qr-url="https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=/);
  // Final Slide: Diagonal white ink explosion + top-right monogram + QS. Ar-Rum: 21 + 3D gold wax seal
  assert.match(html, /class="ka-kertas"[\s\S]*data-monogram="finale"[\s\S]*وَمِنْ آيَاتِهِ[\s\S]*segel-magnolia\.webp/);
  // Photo studio hooks for foto-langsung.js
  for (const place of ['berdua', 'potret-0', 'potret-1', 'cerita-1', 'galeri-0']) {
    assert.match(html, new RegExp(`data-tempat="${place}"`), `missing photo studio hook ${place}`);
  }
  // Helper unit checks
  assert.deepEqual(arabicMonogram([{ name: 'Aisyah', nameArabic: 'عائشة' }, { name: 'Rifqi', nameArabic: 'رفقي' }]), { letters: ['ع', 'ر'], arabic: true });
  assert.deepEqual(arabicMonogram([{ name: 'Al-Hasan', nameArabic: 'الحسن' }, { name: 'Zainab', nameArabic: 'زينب' }]), { letters: ['ح', 'ز'], arabic: true });
  assert.deepEqual(arabicMonogram([{ name: 'Nadia', nameArabic: '' }, { name: 'Rayhan', nameArabic: '' }]), { letters: ['N', 'R'], arabic: false });
  assert.equal(toEasternArabic('2027-04-25 08:30'), '٢٠٢٧-٠٤-٢٥ ٠٨:٣٠');
  assert.match(formatDateArabic('2027-04-25T08:00:00+07:00', 'Asia/Jakarta'), /٢٥.*٢٠٢٧/);
});

test('Kaligrafi Arab: the story has one stem and one twig for every chapter', () => {
  for (const many of [1, 2, 3, 6]) {
    const html = page(data({ story: Array.from({ length: many }, (_, i) => ({ year: String(2020 + i), title: 'محطة', text: 'ذكرى طيبة' })) }));
    assert.deepEqual([html.split('class="ka-tangkai"').length - 1, html.split(/ka-piece k-[\w-]+ [^"]*ka-cabang/).length - 1], [many, many], `${many} chapters`);
  }
});

test('Kaligrafi Arab: the last line of the address is the large one, and only when there are several', () => {
  const address = value => page(data({ events: [{ ...contoh.events[0], address: value }] })).match(/class="ka-sd-addr"[^>]*>([\s\S]*?)<\/p>/)[1];
  assert.match(address('Jl. Satu\nMalang'), /<span>[^<]*<\/span>.*<b>[^<]*<\/b>/);
  assert.doesNotMatch(address('Malang'), /<b>/);
});

test('Kaligrafi Arab: works gracefully without photos while preserving all 6 video scenes', () => {
  const bare = page(data({
    couplePhoto: '',
    gallery: [],
    story: [],
    couple: [
      { name: 'Aisyah', nameArabic: 'عائشة', fullName: 'عائشة ياسين', family: 'عائلة ياسين', portrait: { src: '' } },
      { name: 'Rifqi', nameArabic: 'رفقي', fullName: 'رفقي أحمد', family: 'عائلة أحمد', portrait: { src: '' } },
    ],
  }));
  assert.doesNotMatch(bare, /class="ka-frame|id="gl-layar"|ka-tangkai/);
  assert.match(bare, /ka-tinta/);
  assert.match(bare, /ka-dome-body/);
  assert.match(bare, /ka-sd-script/);
  assert.match(bare, /ka-map-scene/);
  assert.match(bare, /ka-kertas/);
  assert.match(bare, /segel-magnolia\.webp/);
});

test('Kaligrafi Arab: prayers, wax-seal wish dressing, and XSS escaping across user inputs', () => {
  assert.ok(DOA_ARAB.length >= 5);
  for (const prayer of DOA_ARAB) {
    assert.ok(prayer.trim().length > 10 && prayer.length < 300, prayer);
    assert.match(prayer, /[\u0621-\u064A]/);
  }
  const evil = '"><img src=x onerror=alert(1)>';
  const wishHtml = desain.dressWish({ name: evil, message: evil }, 0);
  assert.match(wishHtml, /segel-magnolia\.webp/);
  assert.doesNotMatch(wishHtml, /<img src=x/);
  assert.equal(gulir.dressWish, desain.dressWish);

  const d = data({
    quote: `${evil} (${evil})`,
    introduction: evil,
    closingText: evil,
    location: evil,
    giftIntro: evil,
    story: [{ year: evil, title: evil, text: evil, photo: evil }],
    gallery: [{ src: evil, alt: evil, caption: evil }],
    events: [{ ...contoh.events[0], title: evil, venue: evil, address: evil, mapQuery: evil }],
    accounts: [{ bank: evil, number: '123456', holder: evil, qr: '' }],
  });
  d.couple.forEach(p => Object.assign(p, { name: evil, fullName: evil, family: evil, nameArabic: '' }));
  const html = page(d, { guest: evil });
  assert.doesNotMatch(html, /<img src=x|<script/);
});

test('Kaligrafi Arab: every stroke of a drawing is well formed, inside its sheet, and drawn between 0 and 1', () => {
  for (const [name, [width, height, rows]] of Object.entries(GORESAN)) {
    assert.equal(Math.max(width, height), 1000, name);
    assert.ok(rows.length > 20, name);
    for (const row of rows) {
      const [line, from, to, ...xy] = row;
      assert.ok(line > 0 && from >= 0 && to <= 1 && to > from && xy.length >= 4 && xy.length % 2 === 0, `${name}: ${row.slice(0, 5)}`);
      let [x, y] = xy;
      for (let i = 2; i < xy.length; i += 2) { x += xy[i]; y += xy[i + 1]; assert.ok(x > -8 && y > -8 && x < width + 8 && y < height + 8, name); }
    }
  }
});

test('Kaligrafi Arab: nothing that moves asks for filters, pixel loops or :has()', async () => {
  const [css, js, pen] = await Promise.all(['src/kaligrafi-arab.css', 'src/kaligrafi-arab.js', 'src/goresan.js'].map(read));
  assert.doesNotMatch(`${js}${pen}`, /getImageData|putImageData|shadowBlur/);
  assert.doesNotMatch(css, /drop-shadow|blur\(|:has\(|@property/);
});
