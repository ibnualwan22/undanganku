import test from 'node:test';
import assert from 'node:assert/strict';
import { newInvitation, validateInvitation } from '../server/schema.mjs';
import { coupleArabic, isArabic, stretch, withWaw } from '../src/arabic.js';
import { hourOf, hoursFor, isNight } from '../src/day-hours.js';
import { markup, slideKeys } from '../src/immersive.js';
import { recropPortraits } from '../src/portraits.js';
import { getTemplate } from '../src/templates.js';

const draftFor = id => { const draft = newInvitation('uji', id); return validateInvitation(draft, draft.id); };

test('both 3D designs can be saved and centre each portrait in its frame', () => {
  for (const id of ['karpet-sadu', 'tirai-maroon']) {
    const draft = draftFor(id);
    assert.equal(draft.templateId, id);
    assert.equal(getTemplate(id).layout, 'immersive');
    assert.deepEqual(draft.couple.map(person => person.portrait.x), [50, 50]);
  }
  assert.deepEqual(draftFor('monochrome-vows').couple.map(person => person.portrait.x), [8, 92]);
});

test('Arabic names are kept as typed and anything else is refused', () => {
  const draft = newInvitation('uji', 'karpet-sadu');
  draft.couple[0].nameArabic = ' سلمى '; draft.couple[1].nameArabic = 'فارس';
  assert.deepEqual(validateInvitation(draft, draft.id).couple.map(person => person.nameArabic), ['سلمى', 'فارس']);
  for (const wrong of ['Salma', 'سلمى <b>', 'سلمى1']) { draft.couple[0].nameArabic = wrong; assert.throws(() => validateInvitation(draft, draft.id), /huruf Arab/); }
  draft.couple[0].nameArabic = ''; assert.equal(validateInvitation(draft, draft.id).couple[0].nameArabic, '');
});

test('Arabic lettering needs both names and only lengthens letters that join', () => {
  assert.equal(coupleArabic([{ nameArabic: 'سلمى' }, { nameArabic: '' }]), null);
  assert.deepEqual(coupleArabic([{ nameArabic: 'سلمى' }, { nameArabic: 'فارس' }]), ['سلمى', 'وفارس']);
  assert.equal(withWaw('أحمد'), 'وأحمد');
  assert.ok(stretch('سلمى').includes('ـ'));
  for (const name of ['سلمى', 'فارس', 'عبد الله', 'نور']) assert.equal(stretch(name).replaceAll('ـ', ''), name);
  assert.equal(stretch('دارا'), 'دارا');
  assert.equal(isArabic('Salma'), false);
});

test('the day follows the schedule, never runs backwards, and ends at night', () => {
  const at = time => ({ start: `2027-06-20T${time}:00+07:00` });
  const keys = ['sampul', 'salam', 'mempelai-0', 'mempelai-1', 'acara-0', 'hitung', 'acara-1', 'cerita', 'galeri-0', 'hadir', 'ucapan', 'hadiah', 'penutup'];
  assert.equal(hourOf('2027-06-20T18:30:00+07:00', 'Asia/Jakarta'), 18.5);
  assert.equal(hourOf('2027-06-20T18:30:00+07:00', 'Asia/Jayapura'), 20.5);
  for (const events of [[at('09:00'), at('18:30')], [at('19:00'), at('10:00')], [at('00:30')], [at('13:00'), at('13:00')]]) {
    const list = events.length > 1 ? keys : keys.filter(key => key !== 'acara-1'), hours = hoursFor(list, events, 'Asia/Jakarta');
    assert.equal(hours.length, list.length);
    hours.forEach((hour, i) => assert.ok(Number.isFinite(hour) && (!i || hour >= hours[i - 1]), `${list[i]} ${hour}`));
    assert.ok(!isNight(hours[0]) && isNight(hours.at(-1)));
  }
});

test('disabled sections leave no slide behind and guest text is escaped', () => {
  const draft = draftFor('karpet-sadu'), context = { template: getTemplate('karpet-sadu'), icon: () => '', guest: '<img src=x onerror=alert(1)>', demo: false };
  draft.couple[0].fullName = 'Salma <script>';
  Object.keys(draft.sections).forEach(key => { draft.sections[key] = false; });
  assert.deepEqual(slideKeys(draft), ['sampul', 'salam', 'mempelai-0', 'mempelai-1', 'acara-0', ...draft.events.slice(1).map((_, i) => `acara-${i + 1}`)]);
  const html = markup({ data: draft, ...context });
  assert.ok(!html.includes('<img src=x') && !html.includes('Salma <script>'));
  for (const id of ['rsvp-form', 'wishes-list', 'save-calendar', 'countdown-ended', 'gift-title']) assert.ok(!html.includes(`id="${id}"`), id);
});

test('switching design recentres only an untouched crop', () => {
  const couple = [{ portrait: { x: 8 } }, { portrait: { x: 70 } }];
  recropPortraits(couple, 'portrait', 'immersive'); assert.deepEqual(couple.map(p => p.portrait.x), [50, 70]);
  recropPortraits(couple, 'immersive', 'portrait'); assert.deepEqual(couple.map(p => p.portrait.x), [8, 70]);
});

test('the 3D files are only requested by the 3D designs, and every asset they name exists', async () => {
  const { readFile, stat } = await import('node:fs/promises'), read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
  assert.ok(!(await read('invitation.html')).includes('immersive'));
  assert.match(await read('src/main.js'), /layout === 'immersive' \? await import\('\.\/immersive\.js'\)/);
  for (const file of ['src/immersive.css', 'src/immersive.js', 'src/scene-karpet.js', 'src/scene-tirai.js', 'src/scene-engine.js', 'src/templates.js'])
    for (const [, asset] of (await read(file)).matchAll(/\/(assets\/(?:fonts|scenes|vendor)\/[\w.-]+)/g)) await stat(new URL('../public/' + asset, import.meta.url));
});
