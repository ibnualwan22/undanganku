import test from 'node:test';
import assert from 'node:assert/strict';
import { mapGuests, newInvitation, publicInvitation, validateInvitation, validateResponse } from '../server/schema.mjs';
import { BINGKAI, bingkaiFor, latar, WARNA } from '../src/photobox-bingkai.js';
import { dragCrop } from '../src/photobox-editor.js';
import { fitted, potongan } from '../src/photobox-isi.js';
import { arah, KERTAS, kebutuhan, MAKS, PAKET, planOf, rapikan, RASIO, SARAN, shownPhotos, susun, tidakPas } from '../src/photobox-susunan.js';
import { ratioFor, ratioNote, shapeOf, sizeOf } from '../src/photo-ratio.js';
import { contoh } from '../src/photobox-contoh.js';
import { layNames } from '../src/photobox.js';
import { loadBook, markup, slideKeys } from '../src/immersive.js';
import { availableTemplates, getTemplate } from '../src/templates.js';

const places = count => susun(count).flatMap(sheet => sheet.kotak), PHOTO = '/assets/wedding-garden.jpg';
const draftWith = (count, more = {}) => { const draft = newInvitation('uji', 'photobox'); return validateInvitation({ ...draft, gallery: Array.from({ length: count }, (_, i) => ({ src: PHOTO, alt: `Foto ${i}`, caption: '' })), ...more }, draft.id); };

test('every number of photos fills neat sheets: no gap, no overlap, nothing outside the paper', () => {
  assert.equal(MAKS, 30);
  for (let count = 1; count <= MAKS; count++) {
    const sheets = susun(count); assert.equal(places(count).length, count); let from = 0;
    for (const sheet of sheets) {
      assert.equal(sheet.dari, from); from += sheet.kotak.length;
      sheet.kotak.forEach(([x, y, w, h], i) => {
        assert.ok(x >= 3 && y >= 5 && x + w <= KERTAS[0] - 3 + 1e-6 && y + h <= 128 + 1e-6, `${count} ${sheet.jenis} ${i}`);
        for (const [a, b, c, d] of sheet.kotak.slice(i + 1)) assert.ok(x + w <= a + 1e-6 || a + c <= x + 1e-6 || y + h <= b + 1e-6 || b + d <= y + 1e-6, `${sheet.jenis}: dua kotak bertumpuk`);
      });
      // The photos of a sheet end on one line, so the names below always have the same room.
      assert.ok(Math.abs(Math.max(...sheet.kotak.map(([, y, , h]) => y + h)) - 128) < .01, sheet.jenis);
    }
    sheets.slice(1).forEach((sheet, i) => assert.notEqual(sheet.jenis, sheets[i].jenis, `${count}: dua lembar sama berurutan`));
  }
  assert.deepEqual(susun(0), []); assert.equal(places(99).length, MAKS);
});

test('the packages are fixed, and the guide says how many photos of which shape they need', () => {
  assert.deepEqual(PAKET.map(([count]) => count), [8, 12, 18, 24, 30]);
  for (const [count] of PAKET) assert.equal(Object.values(kebutuhan(count)).reduce((a, b) => a + b), count);
  assert.deepEqual(kebutuhan(18), { tegak: 7, mendatar: 11, bebas: 0 });
  const gallery = count => ({ gallery: Array(count).fill({}) });
  assert.equal(planOf(gallery(0)), SARAN); assert.equal(planOf(gallery(20)), 24); assert.equal(planOf({ ...gallery(20), galleryPlan: 12 }), 12); assert.equal(planOf({ ...gallery(3), galleryPlan: 13 }), SARAN);
  assert.equal(shownPhotos({ ...gallery(20), galleryPlan: 12 }).length, 12);
});

test('the ratio the editor names is the ratio of the place, for every design', () => {
  const value = ratio => { const [w, h] = ratio.split(':').map(Number); return w / h; };
  // A photo in the named ratio loses at most a sliver; the nearly square places take either shape.
  for (let count = 1; count <= MAKS; count++) for (const place of places(count)) { const kind = arah(place), off = Math.abs(place[2] / place[3] / value(RASIO[kind]) - 1); assert.ok(off < (kind === 'bebas' ? .12 : .05), `${count} ${kind} ${off}`); }
  for (const template of availableTemplates) for (const field of ['gallery', 'couplePhoto', 'coverPhoto', 'portrait']) {
    const ratio = ratioFor(template, field); if (!ratio) continue; const [w, h] = sizeOf(ratio).split(' × ').map(Number); assert.ok(Math.abs(w / h - value(ratio)) < .01, `${template.id} ${field}`); assert.match(ratioNote(ratio), new RegExp(`Rasio ${ratio} \\(${shapeOf(ratio)}\\)`));
  }
  assert.equal(ratioFor(getTemplate('hanami'), 'couplePhoto'), ''); assert.equal(ratioFor(getTemplate('kelir'), 'coverPhoto'), '4:5'); assert.match(ratioNote('3:4', 7), /7 foto tegak, rasio 3:4/);
});

test('the demo fills its package with photos in places of their own shape', async () => {
  const { stat } = await import('node:fs/promises'), upright = ['utama', 'salma', 'faris', 'kaget', 'damai', 'punggung', 'buket'], names = contoh.gallery.map(({ src }) => src.match(/([a-z]+)\.webp$/)[1]);
  assert.equal(contoh.gallery.length, SARAN); assert.equal(new Set(names).size, SARAN); assert.deepEqual(tidakPas(names.map(name => upright.includes(name) ? .74 : 1.2), places(SARAN)), []);
  for (const src of [...contoh.gallery.map(photo => photo.src), contoh.coverPhoto, contoh.couplePhoto]) assert.ok((await stat(new URL(`../public${src}`, import.meta.url))).size > 5000, src); assert.ok(contoh.gallery.every(photo => photo.alt));
});

test('tidying puts upright photos in upright places and never loses one', () => {
  for (const count of [5, 8, 12, 18, 23, 30]) {
    const spots = places(count), wanted = spots.map(place => ({ tegak: .67, mendatar: 1.5, bebas: 1 })[arah(place)]), mixed = wanted.map((_, i) => wanted[(i * 7 + 3) % count]);
    if (new Set(mixed.map((_, i) => (i * 7 + 3) % count)).size !== count) continue;
    const order = rapikan(mixed, spots); assert.deepEqual([...order].sort((a, b) => a - b), mixed.map((_, i) => i)); assert.deepEqual(tidakPas(order.map(i => mixed[i]), spots), [], String(count));
  }
  // Photos that fit already stay where the couple put them, and unread photos raise no warning.
  assert.deepEqual(rapikan([.67, .67, .67], places(4)), [0, 1, 2]); assert.deepEqual(tidakPas([0, 0], places(8)), []);
  const spare = rapikan([1.5, 1.5, .67], places(1)); assert.deepEqual(spare, [2, 0, 1]);
});

test('the server keeps the package and each crop within bounds, and guests never receive the spares', () => {
  const draft = draftWith(14, { galleryPlan: 12 }); assert.equal(draft.galleryPlan, 12); assert.equal(draft.gallery.length, 14); assert.deepEqual(Object.keys(draft.gallery[0]), ['src', 'alt', 'caption']);
  const open = structuredClone(draft); open.sections.gallery = true; assert.equal(publicInvitation(open).gallery.length, 12); assert.equal(open.gallery.length, 14);
  assert.equal('galleryPlan' in draftWith(3, { galleryPlan: 13 }), false); assert.equal('galleryPlan' in draftWith(3, { galleryPlan: '12' }), false);
  const [moved] = draftWith(0, { gallery: [{ src: PHOTO, x: -20, y: 40.5, zoom: 9 }] }).gallery; assert.deepEqual([moved.x, moved.y, moved.zoom], [0, 40.5, 3]);
  const [odd] = draftWith(0, { gallery: [{ src: PHOTO, x: '1;color:red', y: NaN, zoom: null }] }).gallery; assert.equal('x' in odd || 'y' in odd || 'zoom' in odd, false);
  // Another design shows the whole gallery, whatever the package says.
  assert.equal(publicInvitation({ ...open, templateId: 'hanami' }).gallery.length, 14);
});

test('a wish keeps the frame its writer chose, and a frame never walks onto a map', () => {
  const sections = { rsvp: true, wishes: true }, send = more => validateResponse({ name: 'Ratna', attendance: 'no', ...more }, sections);
  assert.deepEqual(send({ message: 'Bahagia selalu', figure: { kind: 'bingkai-bintik', color: 0 } }).figure, { kind: 'bingkai-bintik', color: 0 });
  assert.equal('figure' in send({ figure: { kind: 'bingkai-bintik', color: 0 } }), false); assert.equal('figure' in send({ message: 'Halo', figure: { kind: 'bingkai-palsu', color: 0 } }), false);
  assert.throws(() => validateResponse({ name: 'Ratna', attendance: 'yes', guests: 1, message: 'Halo', figure: { kind: 'bingkai-palsu', color: 0 } }, sections), /tidak valid/);
  const record = { published: { sections }, responses: [{ visible: true, attendance: 'yes', name: 'Ratna', guests: 2, message: 'Halo', figure: { kind: 'bingkai-tomat', color: 0 } }] }; assert.deepEqual(mapGuests(record), { total: 0, guests: [] });
});

test('neighbouring backdrops always differ, and every backdrop has a frame that stands out from it', () => {
  const middle = ['ayat', 'cerita', 'hadir', 'ucapan', 'hadiah'];
  for (let mask = 0; mask < 32; mask++) for (const events of [1, 2, 4, 8]) for (const count of [0, 1, 8, 18, 30]) {
    const on = key => mask >> middle.indexOf(key) & 1 ? [key] : [], [first, ...rest] = Array.from({ length: events }, (_, i) => `acara-${i}`);
    const keys = ['sampul', 'salam', ...on('ayat'), 'mempelai-0', 'mempelai-1', first, 'hitung', ...rest, ...on('cerita'), ...susun(count).map((_, i) => `galeri-${i}`), ...on('hadir'), ...on('ucapan'), ...on('hadiah'), 'penutup'], colours = latar(keys);
    colours.slice(2).forEach((colour, i) => assert.notEqual(colour, colours[i + 1], `${keys[i + 1]} dan ${keys[i + 2]}`)); colours.forEach(colour => assert.ok(WARNA[colour] && bingkaiFor(colour)));
  }
  assert.equal(new Set(BINGKAI.map(({ id }) => id)).size, 6);
});

test('dragging a photo moves it with the finger and stops at its edge', () => {
  const start = { x: 50, y: 50, zoom: 1 }, wide = dragCrop(start, [-50, 30], [100, 100], 2); assert.deepEqual(wide, { x: 100, y: 50 });
  assert.equal(dragCrop(start, [25, 0], [100, 100], 2).x, 25); assert.equal(dragCrop({ ...start, zoom: 2 }, [0, 10], [100, 100], 1).y, 40); assert.deepEqual(dragCrop(start, [9e3, 9e3], [100, 100], 1.5), { x: 0, y: 50 });
  assert.deepEqual(potongan({}), { x: 50, y: 38, zoom: 1 }); assert.deepEqual(potongan({ x: 0, y: 120, zoom: 'a' }), { x: 0, y: 100, zoom: 1 });
});

test('the names on the curtain stay inside the cloth, however long they are', () => {
  const measure = text => ({ w: text.length * .62, up: .74, down: .02 });
  for (const names of [['Al', 'Bo'], ['Salma', 'Faris'], ['Muhammad Abdurrahman', 'Siti'], ['Nur', 'Khadijah Nurul Izzah']]) {
    const lines = layNames(names, 346, 250, measure); assert.equal(lines[1].text, `& ${names[1]}`); assert.ok(lines[1].y > lines[0].bottom);
    for (const line of lines) assert.ok(line.size > 8 && line.w <= 346.5 && line.bottom <= 262, JSON.stringify(line));
  }
});

test('each photo stands on exactly one sheet, and nothing a couple types becomes markup', async () => {
  await loadBook('photobox');
  for (const count of [0, 1, 7, 18, 30]) {
    const data = draftWith(count); data.sections.gallery = true; data.gallery.forEach(photo => { photo.caption = '<b>"hai"'; }); data.couple[0].name = 'Sal<i>ma'; data.couple[0].portrait.src = PHOTO;
    const keys = slideKeys(data, 'photobox'), html = markup({ data, template: getTemplate('photobox'), icon: () => '', guest: '<img src=x>', demo: false });
    assert.equal(keys.filter(key => key.startsWith('galeri-')).length, susun(count).length); assert.deepEqual([...html.matchAll(/data-gallery="(\d+)"/g)].map(([, i]) => Number(i)), Array.from({ length: count }, (_, i) => i));
    assert.doesNotMatch(html, /<b>"hai"|Sal<i>ma|<img src=x>/); for (const key of keys) assert.equal(html.split(`data-stop="${key}"`).length, 2, key);
  }
});

test('photos are fetched no larger than they are shown', () => {
  const src = 'https://res.cloudinary.com/demo/image/upload/v1/foto.jpg'; assert.equal(fitted(src, 520), 'https://res.cloudinary.com/demo/image/upload/c_limit,w_520,f_auto,q_auto/v1/foto.jpg'); assert.equal(fitted(fitted(src, 520), 520), fitted(src, 520)); assert.equal(fitted('/uploads/a.jpg', 520), '/uploads/a.jpg');
});
