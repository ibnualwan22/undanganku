import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { allowedAssets } from '../server/customer-access.mjs';
import { newInvitation, publicInvitation, validateInvitation } from '../server/schema.mjs';
import { invitation } from '../src/invitation.js';
import { ratioFor, ratioNote } from '../src/photo-ratio.js';
import { getTemplate } from '../src/templates.js';

const root = resolve(import.meta.dirname, '..'), read = path => readFile(resolve(root, path), 'utf8');
// Just enough page for the design to load its two style sheets.
globalThis.document = { createElement: () => ({}), head: { append: link => queueMicrotask(() => link.onload?.()) } };
const gulir = await import('../src/gulir.js');
const ON = { quote: true, couplePhoto: true, countdown: true, calendar: true, map: true, story: true, gallery: true, rsvp: true, wishes: true, gifts: true, closing: true };
const ADAT = {}; for (const id of ['truntum', 'priangan', 'suntiang', 'palang-pintu', 'walasuji', 'rwa-bhineda', 'ragi-hotang', 'lamiang', 'lentera-ramadhan']) ADAT[id] = { name: getTemplate(id).name, ...await import(`../src/${id}-atlas.js`), ...await import(`../src/${id}-contoh.js`) };
let contoh;
const data = more => ({ ...structuredClone({ ...invitation, ...contoh, coverPhoto: '', timeZoneLabel: 'WIB', accounts: [{ bank: 'BSI', number: '1', holder: 'A', qr: '' }] }), sections: { ...ON }, ...more });
const page = (value, more = {}) => gulir.markup({ data: value, icon: () => '', guest: 'Bu Tri', demo: false, ...more });

// Puts on one design, with its own demo.
const wear = async id => { ({ contoh } = ADAT[id]); await gulir.loadStyle(id); };

for (const [id, { name, ATLAS, potretContoh }] of Object.entries(ADAT)) {
  test(`${name}: every drawing it arranges exists, with its outline and its timing`, async () => {
    await wear(id);
    const html = page(data()), names = new Set([...html.matchAll(new RegExp(`/assets/${id}/([\\w/-]+)\\.webp`, 'g'))].map(m => m[1])), css = await read(`src/${id}.css`);
    for (const [, name] of css.matchAll(new RegExp(`/assets/${id}/([\\w-]+)\\.webp`, 'g'))) names.add(name);
    for (const [, name] of html.matchAll(/class="k k-([\w-]+?)[" ][^>]*data-masuk="batik"/g)) { for (const part of ['walasuji', 'rwa-bhineda', 'ragi-hotang', 'lamiang', 'lentera-ramadhan'].includes(id) ? [] : ['garis', 'waktu']) names.add(`${name}-${part}`); assert.ok(ATLAS[name], name); }
    for (const photo of [...contoh.gallery, ...potretContoh, { src: contoh.couplePhoto }, ...contoh.story.filter(item => item.photo).map(item => ({ src: item.photo }))]) names.add(photo.src.slice(`/assets/${id}/`.length, -5));
    // The engine brings in the first picture of a piece, so nothing may stand before the piece itself.
    for (const [, name, first] of html.matchAll(/class="k k-([\w-]+?)[" ][^>]*data-masuk="batik"[^>]*><span class="k-gerak"><span class="k-isi">(<img[^>]*>)/g)) assert.ok(first.startsWith(`<img src="/assets/${id}/${name}.webp" alt="" width=`), `${name}: ${first}`);
    assert.ok(names.size > 60); for (const name of names) await access(resolve(root, 'public/assets', id, `${name}.webp`));
    for (const [, font] of css.matchAll(/\/assets\/fonts\/([\w-]+\.woff2)/g)) await access(resolve(root, 'public/assets/fonts', font));
    await access(resolve(root, 'public', getTemplate(id).poster.slice(1)));
  });

  test(`${name}: a section only appears when it has something to show`, async () => {
    await wear(id);
    assert.deepEqual(gulir.bagianDari(data()), ['pembuka', 'mempelai', 'cerita', 'galeri', 'hitung', 'acara', 'hadir', 'hadiah', 'ucapan', 'penutup']);
    assert.deepEqual(gulir.bagianDari(data({ story: [], gallery: [], accounts: [], sections: { ...ON, countdown: false, calendar: false, wishes: false, rsvp: false, closing: false } })), ['pembuka', 'mempelai', 'acara']);
    const bare = page(data({ quote: '', couplePhoto: '', gallery: [], story: [], couple: invitation.couple.map(p => ({ ...p, portrait: { src: '' } })) }));
    assert.match(bare, /gl-tanpa-ayat/); assert.doesNotMatch(bare, /gl-bingkai|gl-layar|gl-ayat"/); assert.match(page(data({ gallery: contoh.gallery.slice(0, 1) })), /gl-layar/); assert.doesNotMatch(page(data({ gallery: contoh.gallery.slice(0, 1) })), /gl-jeda|gl-kecil"/);
  });

  test(`${name}: a long name asks for smaller letters on the cover and at the end`, async () => {
    await wear(id);
    const sizes = (...names) => { const d = data(); d.couple.forEach((p, i) => { p.name = names[i]; }); return [...page(d).matchAll(/--huruf:([\d.]+)/g)].map(m => +m[1]); };
    const [a, b, end] = sizes('Ali', 'Muhammad Fathurrahman'); assert.ok(a < 4 && b > 20); assert.ok(end > 11 && end < 14, 'the ending may break the line between two words');
  });

  test(`${name}: every event gets its own scene, and what a couple types stays text`, async () => {
    await wear(id);
    const evil = '<img src=x onerror=alert(1)>', d = data({ events: Array.from({ length: 4 }, () => ({ ...invitation.events[0], title: evil, venue: evil, address: evil })), quote: `${evil} (${evil})`, introduction: evil, closingText: evil, location: evil, story: [{ year: evil, title: evil, text: evil, photo: '"><script>' }], giftIntro: evil, accounts: [{ bank: evil, number: evil, holder: evil, qr: '' }] });
    d.couple.forEach(p => Object.assign(p, { name: evil, fullName: evil, family: evil })); d.gallery = [{ src: '"><script>', alt: evil, caption: evil }, { src: 'a', alt: evil, caption: evil }];
    const html = page(d, { guest: evil }); assert.doesNotMatch(html, /<img src=x|<script/); assert.equal(html.match(/class="gl-satu-acara"/g).length, 4);
  });
}

test('a story photo is kept, checked like any other photo, and only offered where it shows', () => {
  const draft = newInvitation('sample', 'truntum'); draft.story = [{ year: '2024', title: 'Satu', text: 'a', photo: '/uploads/1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed.webp' }, { year: '', title: 'Dua', text: 'b', photo: '' }, { year: '', title: 'Tiga', text: 'c' }];
  const mine = [{ url: draft.story[0].photo, kind: 'image' }], saved = validateInvitation(draft, 'sample', mine).story; assert.equal(saved[0].photo, draft.story[0].photo); assert.ok(!('photo' in saved[1]) && !('photo' in saved[2]));
  draft.story[0].photo = 'javascript:alert(1)'; assert.throws(() => validateInvitation(draft, 'sample', mine));
  const own = allowedAssets({ assets: [{ url: '/uploads/a.webp', invitationId: 'other' }, { url: '/uploads/b.webp', invitationId: 'other' }] }, { id: 'sample', draft: { story: [{ photo: '/uploads/a.webp' }] } }, { role: 'customer' }); assert.deepEqual(own.map(asset => asset.url), ['/uploads/a.webp']);
  assert.equal(ratioFor(getTemplate('truntum'), 'story'), '4:3'); assert.equal(ratioFor(getTemplate('hanami'), 'story'), ''); assert.match(ratioNote('4:3'), /mendatar.*1200 × 900/); assert.equal(ratioFor(getTemplate('truntum'), 'coverPhoto'), '');
});

test('every pantun offered to a guest has four lines, rhymes a-b-a-b, and fits the message box', async () => {
  const { PANTUN } = await import('../src/palang-pintu.js'), end = line => line.toLowerCase().replace(/[^a-z]+$/, '').match(/[aiueo]*[^aiueo]*$/)[0];
  assert.ok(PANTUN.length > 4); for (const text of PANTUN) { const lines = text.split('\n'); assert.equal(lines.length, 4, text); assert.ok(text.length < 300); assert.deepEqual([end(lines[0]), end(lines[1])], [end(lines[2]), end(lines[3])], text); }
});

test('a name in Lontara keeps its open syllables and leaves out what closes them', async () => {
  const { lontara } = await import('../src/lontara.js');
  for (const [latin, letters] of [['Tenri', 'ᨈᨛᨋᨗ'], ['Bangkung', 'ᨅᨃᨘ'], ['Fajar', 'ᨄᨍ'], ['Sompa', 'ᨔᨚᨇ'], ['Annisa', 'ᨕᨊᨗᨔ'], ['Anggun', 'ᨕᨁᨘ'], ['Nyoman', 'ᨎᨚᨆ'], ['Puang Aji', 'ᨄᨘᨕ ᨕᨍᨗ'], ['Zahra', 'ᨔᨑ'], ['<b>', ''], ['2027', '']]) assert.equal(lontara(latin), letters, latin);
  for (const name of ['Muhammad Fathurrahman Syarifuddin', 'Nguyễn Ánh', 'Kh', '-', 'Şeyma']) assert.match(lontara(name), /^[\u1a00-\u1a1b ]*$/);
});

test('a name in Balinese hangs its closed consonants, and a last r, h or ng becomes a sign', async () => {
  const { aksaraBali } = await import('../src/aksara-bali.js');
  for (const [latin, letters] of [['Ayu', 'ᬅᬬᬸ'], ['Wira', 'ᬯᬶᬭ'], ['Agung', 'ᬅᬕᬸᬂ'], ['Luh', 'ᬮᬸᬄ'], ['Darma', 'ᬤᬃᬫ'], ['Lestari', 'ᬍᬲ᭄ᬢᬭᬶ'], ['Adnyana', 'ᬅᬚ᭄ᬜᬦ'], ['Wayan', 'ᬯᬬᬦ᭄'], ['Gede', 'ᬕᭂᬤᬾ'], ['I Made', 'ᬇ ᬫᬤᬾ'], ['Rai', 'ᬭᬇ'], ['2027', '']]) assert.equal(aksaraBali(latin), letters, latin);
  for (const name of ['Muhammad Fathurrahman Syarifuddin', 'Nguyễn Ánh', 'Kh', '-', '<b>', 'Xaverius Zzz']) assert.match(aksaraBali(name), /^[\u1b00-\u1b44 ]*$/);
});

test('the leak can be left out of Rwa Bhineda, and the barong then stands alone', async () => {
  await wear('rwa-bhineda');
  assert.match(page(data()), /k-leak/); const without = page(data({ sections: { ...ON, leak: false } })); assert.doesNotMatch(without, /leak\.webp|tangan\.webp|lidah\.webp|api-/); assert.match(without, /rb-sendiri/); assert.ok(without.match(/barong\.webp/g).length >= 2);
  const draft = newInvitation('sample', 'rwa-bhineda'); assert.equal(draft.sections.leak, true); delete draft.sections.leak; assert.equal(validateInvitation(draft, 'sample').sections.leak, true); draft.sections.leak = false; assert.equal(validateInvitation(draft, 'sample').sections.leak, false);
  const admin = await read('src/admin.js'); assert.match(admin, /'rwa-bhineda':\['leak'/);
});

test('a name in Toba Batak takes away the vowel of a closing consonant, and a last ng becomes a stroke', async () => {
  const { aksaraBatak } = await import('../src/aksara-batak.js');
  for (const [latin, letters] of [['Horas', 'ᯂᯬᯒᯘ᯲'], ['Tiur', 'ᯖᯪᯥᯒ᯲'], ['Togar', 'ᯖᯬᯎᯒ᯲'], ['Hutagalung', 'ᯂᯮᯖᯎᯞᯮᯰ'], ['Panggabean', 'ᯇᯰᯎᯅᯩᯀᯉ᯲'], ['Annisa', 'ᯀᯉᯪᯘ'], ['Sarah', 'ᯘᯒ'], ['Fajar Zulkifli', 'ᯇᯐᯒ᯲ ᯐᯮᯞ᯲ᯂᯪᯇ᯲ᯞᯪ'], ['Ina', 'ᯤᯉ'], ['<b>', 'ᯅ᯲'], ['2027', '']]) assert.equal(aksaraBatak(latin), letters, latin);
  for (const name of ['Muhammad Fathurrahman Syarifuddin', 'Nguyễn Ánh', 'Kh', '-', 'Xaverius Zzz']) assert.match(aksaraBatak(name), /^[\u1bc0-\u1bf3 ]*$/);
});

test('every umpasa offered to a guest is verse in Toba Batak with its meaning, and fits the message box', async () => {
  const { UMPASA } = await import('../src/ragi-hotang.js');
  assert.ok(UMPASA.length > 2); for (const text of UMPASA) { const lines = text.split('\n'); assert.equal(lines.length, 5, text); assert.match(lines[4], /^\(.+\)$/); assert.ok(text.length < 300, text); }
});

test('the boat of Ragi Hotang carries one thing more in every chapter, also when there are many', async () => {
  await wear('ragi-hotang');
  const many = length => [...page(data({ story: Array.from({ length }, () => ({ year: '', title: 'Bab', text: 'a' })) })).matchAll(/class="k k-solu".*?class="gl-kartu"/gs)].map(([part]) => part.match(/rh-muatan/g).length);
  assert.deepEqual(many(3), [1, 2, 3]); assert.deepEqual(many(8), [1, 2, 3, 4, 5, 6, 6, 6]); assert.deepEqual(many(1), [1]);
});

test('a long name of several words may take two lines on the cover, and asks for the size of its widest line', async () => {
  await wear('ragi-hotang');
  const lines = (...names) => { const d = data(); d.couple.forEach((p, i) => { p.name = names[i]; }); return [...page(d).matchAll(/class="gl-nama-baris"( data-dua)? style="--huruf:([\d.]+);--kata:([\d.]+)"/g)].map(m => [!!m[1], +m[2], +m[3]]); };
  const [short, long] = lines('Tiur', 'Maria Magdalena Hotmauli'); assert.equal(short[0], false); assert.equal(long[0], true); assert.ok(long[2] > 8 && long[2] < long[1] * .7, String(long));
  assert.equal(lines('Fathurrahmansyah', 'Ana')[0][0], false, 'one word cannot be broken');
});

test('the order of the adat ceremony in Lamiang stands under the first event, can be rewritten, and can be hidden', async () => {
  const { ADAT: steps, langkah } = await import('../src/lamiang-adat.js'), list = html => html.match(/class="lm-urutan"/g)?.length || 0; await wear('lamiang');
  assert.deepEqual(langkah(steps).map(step => step.name), ['Lawang Sakepeng', 'Mamapas', 'Haluang Hapelek', 'Manasai']); assert.ok(langkah(steps).every(step => step.about)); assert.doesNotMatch(steps, /Manyaki/, 'a sacred rite is for the couple to add');
  assert.deepEqual(langkah(' Mamapas \n\nDoa: pukul 9: tepat'), [{ name: 'Mamapas', about: '' }, { name: 'Doa', about: 'pukul 9: tepat' }]); assert.equal(langkah('a\n'.repeat(30)).length, 8); assert.deepEqual(langkah(undefined), []);
  const events = [0, 1, 2].map(() => ({ ...invitation.events[0] })), html = page(data({ events })); assert.equal(list(html), 1); assert.ok(html.indexOf('lm-urutan') < html.lastIndexOf('gl-satu-acara'));
  assert.equal(list(page(data({ rites: '' }))), 0); assert.equal(list(page(data({ sections: { ...ON, rites: false } }))), 0); assert.doesNotMatch(page(data({ rites: '<img src=x>: <script>' })), /<img src=x|<script/);
  // Kept while another design is worn, but only sent to the guests of this one.
  const draft = newInvitation('sample', 'lamiang'); assert.equal(draft.sections.rites, true); const saved = validateInvitation(draft, 'sample'); assert.equal(saved.rites, steps); assert.equal(publicInvitation(saved).rites, steps);
  assert.equal(validateInvitation({ ...draft, rites: '' }, 'sample').rites, ''); assert.equal('rites' in publicInvitation({ ...saved, sections: { ...saved.sections, rites: false } }), false); assert.equal('rites' in publicInvitation({ ...saved, templateId: 'truntum' }), false);
});

test('a thread of beads runs through every point it is given, and its length only grows', async () => {
  const { lintasan, urut, panjang } = await import('../src/manik.js'), points = [[10, 0, 0, 1], [90, 200, 0, 1], [90, 600, 0, 1], [40, 700, -1, 0]], line = lintasan(points);
  for (const [x, y] of points) assert.ok(line.some(p => Math.hypot(p[0] - x, p[1] - y) < .01)); assert.ok(line.every((p, i) => !i || p[2] > line[i - 1][2] && Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) < 6)); assert.ok(line.at(-1)[2] > 700);
  for (let i = 0; i < 200; i++) { const [kind, big] = urut(i); assert.ok(panjang(kind, 10 * big) > 3, `bead ${i}`); }
});
