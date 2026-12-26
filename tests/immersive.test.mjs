import test from 'node:test';
import assert from 'node:assert/strict';
import { newInvitation, validateInvitation } from '../server/schema.mjs';
import { coupleArabic, isArabic, stretch, withWaw } from '../src/arabic.js';
import { hourOf, hoursFor, isNight } from '../src/day-hours.js';
import { markup, slideKeys } from '../src/immersive.js';
import { recropPortraits } from '../src/portraits.js';
import { getTemplate } from '../src/templates.js';

const draftFor = id => { const draft = newInvitation('uji', id); return validateInvitation(draft, draft.id); };

test('every walk-through design can be saved and centres each portrait in its frame', () => {
  for (const id of ['karpet-sadu', 'tirai-maroon', 'taman-melati', 'hanami', 'taman-riyadh', 'sungai-nil', 'kelir', 'photobox']) {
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

for (const id of ['taman-melati', 'hanami', 'taman-riyadh', 'sungai-nil', 'kelir']) test(`${id} gives the quote its own slide, frames the photos, and needs no Arabic names`, () => {
  const draft = draftFor(id), context = { template: getTemplate(id), icon: () => '', guest: 'Tamu', demo: false };
  draft.quote = 'Agar kamu merasa tenteram kepadanya. (QS. Ar-Rum: 21)'; draft.sections.gallery = true; draft.gallery = [{ src: '/a.webp', alt: 'Kami "berdua"', caption: '' }]; draft.couple[0].portrait.src = '/b.webp';
  assert.deepEqual(slideKeys(draft, id).slice(0, 4), ['sampul', 'salam', 'ayat', 'mempelai-0']); assert.ok(!slideKeys(draft, 'karpet-sadu').includes('ayat'));
  const html = markup({ data: draft, ...context });
  assert.match(html, /<blockquote>Agar kamu merasa tenteram kepadanya\.<\/blockquote><cite>QS\. Ar-Rum: 21<\/cite>/); assert.equal(html.match(/class="gd-photo"/g).length, 2); assert.ok(html.includes('data-gallery="0" aria-label="Perbesar foto 1: Kami &quot;berdua&quot;"'));
  draft.quote = ''; assert.ok(!slideKeys(draft, id).includes('ayat')); assert.ok(!getTemplate(id).arabic && getTemplate('karpet-sadu').arabic);
});

test('every plant on the garden stage exists in the painted sheets', async () => {
  const { FLOWERS, GATE } = await import('../src/taman-atlas.js'), { BLOSSOMS, HOUSE } = await import('../src/hanami-atlas.js'), riyadh = await import('../src/riyadh-atlas.js'), nil = await import('../src/nil-atlas.js');
  for (const [sheets, path] of [[[FLOWERS, GATE], '../src/taman-sets.js'], [[BLOSSOMS, HOUSE], '../src/hanami-sets.js'], [[riyadh.FLOWERS, riyadh.GATE], '../src/riyadh-sets.js'], [[nil.BANKS, nil.FRAME], '../src/nil-sets.js']]) {
    const { gatePlants, passing, plant, shadows, placeOf = () => 0 } = await import(path), known = Object.assign({}, ...sheets.map(sheet => sheet.parts)), finite = numbers => numbers.every(Number.isFinite);
    for (const { size, parts } of sheets) for (const [name, [x, y, w, h]] of Object.entries(parts)) assert.ok(x >= 0 && y >= 0 && x + w <= size[0] && y + h <= size[1], name);
    const box = { x: 26, y: 200, w: 338, h: 340 }, keys = ['salam', 'ayat', 'mempelai-0', 'mempelai-1', 'acara-0', 'acara-1', 'hitung', 'cerita', 'galeri-0', 'galeri-1', 'galeri-2', 'hadir', 'ucapan', 'hadiah'];
    for (const wide of [false, true]) for (const photo of [box, null]) for (const key of keys) {
      const items = plant(key, { w: wide ? 1280 : 390, h: 844, floor: 844, paper: box, photo, chapters: [{ x: 195, y: 300 }], wide }); assert.ok(items.length > 4, key);
      for (const item of items) { assert.ok((item.kind === 'garland' || known[item.s]) && finite([item.x, item.y, item.w, item.at]), `${key} ${item.s}`); for (const [s, ...numbers] of item.on || []) assert.ok(known[s] && finite(numbers), `${key} ${s}`); assert.ok([undefined, 'left', 'right', 'top'].includes(item.edge)); }
    }
    const gate = { x: 195, y: 300, w: 350, h: 440 };
    for (const wide of [false, true]) for (const cover of [false, true]) for (const item of [...gatePlants({ w: 390, u: 1, wide, cover, gate }), ...shadows(390, 1)]) assert.ok(known[item.s] && finite([item.x, item.y, item.w]), item.s);
    // Along the path no plant stands alone, and both sides are planted the whole way.
    for (let gap = 0; gap < 16; gap++) {
      const groups = passing(gap, placeOf(keys[gap % keys.length]), placeOf(keys[(gap + 1) % keys.length])), feet = groups.filter(group => !group.roof);
      for (const { pieces, roof } of groups) { assert.ok(pieces.length >= (roof ? 3 : 5), `gap ${gap}`); for (const [s, ...numbers] of pieces) assert.ok(known[s] && finite(numbers), s); }
      assert.deepEqual([...new Set(feet.map(group => Math.sign(group.side)))].sort(), [-1, 1]);
    }
  }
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
  for (const file of ['src/immersive.css', 'src/immersive.js', 'src/scene-karpet.js', 'src/scene-tirai.js', 'src/scene-engine.js', 'src/taman.css', 'src/hanami.css', 'src/riyadh.css', 'src/nil.css', 'src/nil-papers.js', 'src/kelir.css', 'src/kelir-papers.js', 'src/photobox.css', 'src/photobox-isi.js', 'src/photobox-contoh.js', 'src/templates.js'])
    for (const [, asset] of (await read(file)).matchAll(/\/(assets\/(?:fonts|scenes|taman|hanami|riyadh|nil|kelir|photobox|vendor)\/[\w.-]+)/g)) await stat(new URL('../public/' + asset, import.meta.url));
  // The painted gardens stay light: they never ask for the 3D library.
  for (const file of ['src/garden.js', 'src/garden-gl.js', 'src/taman.js', 'src/taman-sets.js', 'src/hanami.js', 'src/hanami-sets.js', 'src/riyadh.js', 'src/riyadh-sets.js', 'src/nil.js', 'src/nil-sets.js', 'src/nil-papers.js', 'src/nil-names.js', 'src/kelir.js', 'src/kelir-sets.js', 'src/kelir-papers.js', 'src/photobox.js', 'src/photobox-tirai.js', 'src/photobox-bingkai.js', 'src/photobox-susunan.js', 'src/photobox-isi.js', 'src/slide-walk.js']) assert.ok(!/three|scene-engine/.test(await read(file)), file);
});

test('names are spelled by sound in hieroglyphs, and the couple can switch them off', async () => {
  const { arrange, soundsOf } = await import('../src/nil-names.js'), { SIGNS } = await import('../src/nil-glyphs.js'), { RIG, BANKS } = await import('../src/nil-atlas.js');
  assert.deepEqual(soundsOf('Salma'), ['s', 'a', 'l', 'm', 'a']); assert.deepEqual(soundsOf('Syifa Aulia'), ['sy', 'i', 'f', 'a']); assert.deepEqual(soundsOf('Khadijah'), ['kh', 'a', 'd', 'i', 'j', 'a', 'h']); assert.deepEqual(soundsOf('Émma-Lou'), ['i', 'm', 'a']);
  assert.deepEqual(soundsOf('سلمى'), []); assert.deepEqual(soundsOf(''), []); assert.equal(soundsOf('Xaverius Wijayakusuma').length <= 9, true);
  for (const letter of 'abcdefghijklmnopqrstuvwxyz') for (const sound of soundsOf(letter)) assert.ok(SIGNS[sound]?.[2].startsWith('M'), letter);
  for (const name of ['Salma', 'Faris', 'Muhammad', 'Zzz', 'Abdurrahman']) for (const upright of [true, false]) { const { w, h, items } = arrange(soundsOf(name), upright, 1450); for (const s of items) assert.ok(s.x >= -1 && s.y >= -1 && s.x + s.w <= w + 1 && s.y + s.h <= h + 1, `${name} ${s.sound}`); }
  for (const [bird, wings] of Object.entries(RIG)) for (const wing of Object.keys(wings)) assert.ok(BANKS.parts[bird] && BANKS.parts[`${bird}-${wing}`], `${bird}-${wing}`);
  const draft = draftFor('sungai-nil'); assert.equal(draft.sections.hieroglyphs, true); delete draft.sections.hieroglyphs; assert.equal(validateInvitation(draft, draft.id).sections.hieroglyphs, true); draft.sections.hieroglyphs = false; assert.equal(validateInvitation(draft, draft.id).sections.hieroglyphs, false);
});

test('the puppets of Kelir are whole, the couple is cast by family, and plants never stand alone', async () => {
  const { LIMBS, PIECES, PILLAR, RIG, STAGE } = await import('../src/kelir-atlas.js'), { PLANTS, cast, gatePlants, placeOf, plant, viewOf } = await import('../src/kelir-sets.js'), known = { ...PIECES.parts, ...STAGE.parts }, finite = numbers => numbers.every(Number.isFinite);
  for (const { size, parts } of [PIECES, STAGE]) for (const [name, [x, y, w, h]] of Object.entries(parts)) assert.ok(x >= 0 && y >= 0 && x + w <= size[0] && y + h <= size[1], name);
  for (const [who, { bahu, lengan }] of Object.entries(RIG)) { for (const side of ['b', 'd']) assert.ok(known[`${who}-atas-${side}`] && finite(bahu[side]), `${who} ${side}`); for (const arm of ['bawah', ...Object.keys(lengan)]) assert.ok(known[`${who}-${arm}`] && STAGE.parts[`${who}-${arm}-bayang`] && lengan[arm] > 0, `${who} ${arm}`); }
  // Wings and wheels have a body to turn on, and the pillar can grow with the screen.
  for (const [limb, place] of Object.entries(LIMBS)) assert.ok(known[limb] && finite(place) && place.every(v => v > 0 && v < 1), limb);
  for (const animal of ['kijang', 'merak', 'kereta']) assert.ok(known[animal] && known[`${animal}-bayang`], animal);
  assert.ok(known.garuda && known.burung && known.gapura && known.alas && known.tiang && finite([...PILLAR.atas, ...PILLAR.bawah, PILLAR.petak, PILLAR.sisa]) && PILLAR.petak > 0);
  const box = { x: 26, y: 380, w: 338, h: 260 }, keys = ['salam', 'ayat', 'mempelai-0', 'mempelai-1', 'acara-0', 'acara-1', 'hitung', 'cerita', 'galeri-0', 'galeri-1', 'galeri-2', 'hadir', 'ucapan', 'hadiah'];
  for (const wide of [false, true]) for (const photo of [{ ...box, y: 60 }, null]) for (const key of keys) {
    const items = plant(key, { w: wide ? 1280 : 390, h: 844, floor: 844, paper: box, photo: key.startsWith('galeri') ? box : photo, wide }); assert.ok(items.length > 1 && finite(viewOf(key, wide)) && placeOf(key) < 4, key);
    for (const item of items) assert.ok(known[item.s] && item.w > 0 && finite([item.x, item.y, item.w, item.at, item.for]), `${key} ${item.s}`);
    // Whoever stands on the clouds has clouds to stand on.
    if (items.some(item => ['wayang', 'kayon', 'naik', 'kereta', 'satwa'].includes(item.kind))) assert.ok(items.filter(item => item.kind === 'tumpu').length > 2, key);
  }
  for (const wide of [false, true]) for (const cover of [false, true]) for (const item of gatePlants({ w: 390, u: 1, wide, cover, gate: { x: 195, base: 340, tall: 280 } })) assert.ok(known[item.s] && finite([item.x, item.y, item.w]), item.s);
  assert.deepEqual(gatePlants({ w: 844, u: 1, cover: true, gate: { x: 422, base: 20, tall: 90, bare: true } }), []);
  for (const groups of PLANTS.slice(1)) { assert.equal(groups.length, 2); for (const group of groups) { assert.ok(group.length > 2); for (const [s, ...numbers] of group) assert.ok(known[s] && finite(numbers), s); } }
  assert.deepEqual(cast, ['shinta', 'rama']);
});
