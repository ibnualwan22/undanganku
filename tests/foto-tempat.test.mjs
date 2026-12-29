import test from 'node:test';
import assert from 'node:assert/strict';
import { newInvitation, validateInvitation } from '../server/schema.mjs';
import { fotoDi, posisiDi, tempatFoto, WALL } from '../src/foto-tempat.js';
import { cropStyle } from '../src/portraits.js';
import { availableTemplates } from '../src/templates.js';

const url = 'https://res.cloudinary.com/example/image/upload/foto.jpg', assets = [{ url, kind: 'image' }];

test('every design lists its photo places once, with a ratio and a path that saves', () => {
  for (const template of availableTemplates) {
    const draft = newInvitation('foto', template.id); draft.story = [{ year: '', title: 'Bertemu', text: '' }]; draft.gallery = [{ src: url, alt: '', caption: '' }, { src: url, alt: '', caption: '' }]; draft.couple.forEach(person => { person.portrait ||= { src: '' }; });
    const places = tempatFoto(draft), ids = places.map(place => place.id);
    assert.equal(new Set(ids).size, ids.length, template.id); assert.ok(ids.includes('potret-0') || template.layout === undefined || template.layout === 'classic', template.id);
    assert.equal(ids.some(id => id.startsWith('galeri-')), !template.sheets, template.id);
    for (const place of places) {
      assert.match(place.ratio, /^\d+:\d+$/, `${template.id} ${place.id}`);
      const keys = place.path.split('.'), last = keys.pop(); keys.reduce((value, key) => value[key], draft)[last] = url; assert.equal(fotoDi(draft, place), url);
    }
    const saved = validateInvitation(draft, 'foto', assets); for (const place of places) assert.equal(fotoDi(saved, place), url, `${template.id} ${place.id} is kept`);
  }
});
test('a photo stays where it was put, and one nobody moved leaves the choice to the design', () => {
  const draft = newInvitation('foto', 'truntum'); draft.couplePhoto = url; draft.story = [{ year: '', title: 'Bertemu', text: '', photo: url, x: 20, y: 80, zoom: 1.5 }];
  const untouched = validateInvitation(draft, 'foto', assets); assert.ok(!('coupleCrop' in untouched) && !('coverCrop' in untouched)); assert.equal(cropStyle(untouched.coupleCrop), '');
  draft.coupleCrop = { x: 12.5, y: 140, zoom: 9, extra: 'url(x)' }; const saved = validateInvitation(draft, 'foto', assets);
  assert.deepEqual(saved.coupleCrop, { x: 12.5, y: 100, zoom: 3 }); assert.deepEqual([saved.story[0].x, saved.story[0].y, saved.story[0].zoom], [20, 80, 1.5]);
  const both = tempatFoto(saved).find(place => place.id === 'berdua'); assert.deepEqual(posisiDi(saved, both), { x: 12.5, y: 100, zoom: 3 });
  assert.equal(cropStyle(saved.story[0]), 'object-position:20% 80%;transform:scale(1.5);transform-origin:20% 80%');
});
test('only the first photos get a slide of their own in the walk-through designs, and the editor says so', () => {
  const draft = newInvitation('foto', 'hanami'); draft.gallery = Array.from({ length: WALL + 1 }, () => ({ src: url, alt: '', caption: '' }));
  const gallery = tempatFoto(draft).filter(place => place.id.startsWith('galeri-')); assert.equal(gallery[WALL - 1].note, ''); assert.match(gallery[WALL].note, /tampil kecil/);
});
