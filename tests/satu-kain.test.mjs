// An invitation to an event: a design for one client, its own words, and nothing of a wedding.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:http';
import { availableTemplates, exclusiveTemplates, findTemplate, sebutan } from '../src/templates.js';
import { newInvitation, publicInvitation, validateInvitation } from '../server/schema.mjs';
import { blankRecord, createStore } from '../server/store.mjs';
import { editorRecord, checkLocked } from '../server/customer-access.mjs';
import { hiddenDesigns, onSale } from '../server/shop.mjs';
import { createAPI, json } from '../server/api.mjs';
import { ANFA, HELAT, judulHelat, punyaLogo, waktuHelat } from '../src/helat.js';
import { ATLAS } from '../src/satu-kain-atlas.js';
import { KEPAK } from '../src/satu-kain-kepak.js';
import { KAWANAN, lintasan } from '../src/satu-kain-burung.js';
import { ratioFor } from '../src/photo-ratio.js';
import { tempatFoto } from '../src/foto-tempat.js';
import { createCalendar } from '../src/utils.js';

const draft = () => blankRecord('satu-kain').draft, file = name => stat(resolve(import.meta.dirname, '../public/assets', name));

test('the design is usable, but no list offers it and only the office may choose it', () => {
  assert.equal(findTemplate('satu-kain').status, 'khusus'); assert.ok(!availableTemplates.some(({ id }) => id === 'satu-kain')); assert.deepEqual(exclusiveTemplates.map(({ id }) => id), ['satu-kain']);
  const settings = { shop: { designs: Object.fromEntries(availableTemplates.map(({ id }) => [id, { hidden: false, price: 1 }])), custom: { on: false } } };
  assert.equal(onSale(settings, 'satu-kain'), null); assert.ok(hiddenDesigns({ settings }).includes('satu-kain'));
});

test('the evening of a day belongs to the next one', () => {
  assert.deepEqual(waktuHelat('2027-01-16T18:30:00+07:00'), { tanggal: '16', bulan: 'Januari', tahun: '2027', hari: 'Sabtu malam Ahad', jam: '18.30' });
  assert.equal(waktuHelat('2027-01-15T18:00:00+07:00').hari, 'Jum’at malam Sabtu'); assert.equal(waktuHelat('2027-01-16T09:00:00+07:00').hari, 'Sabtu');
  assert.deepEqual([waktuHelat('2027-01-16T17:30:00Z', 'Asia/Jayapura').tanggal, waktuHelat('2027-01-16T17:30:00Z', 'Asia/Jayapura').jam], ['17', '02.30']);
});

test('a new event starts with the words of the class and without a couple, photos or replies', () => {
  const made = draft(); assert.deepEqual(made.helat, ANFA); assert.deepEqual(made.gallery, []); assert.equal(made.sections.gallery, true); assert.equal(made.sections.rsvp, false); assert.equal(sebutan(made), 'Muwadda’ah Anfa’ Mutakhorrijin 2026');
  const kept = validateInvitation({ ...made, couple: [{}, {}] }, 'x'); assert.deepEqual(kept.helat, ANFA); assert.equal(kept.date, kept.events[0].start); assert.equal(kept.couple.length, 2);
  assert.throws(() => validateInvitation({ ...made, helat: { ...ANFA, nama: ' ' } }, 'x'), /Nama utama acara wajib diisi/); assert.throws(() => validateInvitation({ ...made, helat: { ...ANFA, judul: ['', 'x'] } }, 'x'), /Judul acara wajib diisi/);
  assert.equal(validateInvitation({ ...made, helat: { ...ANFA, undang: Array(9).fill({ nama: 'A', ket: 'B'.repeat(500) }) } }, 'x').helat.undang.length, 6);
  const shown = publicInvitation(kept); assert.deepEqual([shown.story, shown.accounts, shown.couplePhoto, shown.sections.rsvp], [[], [], '', false]);
});

test('changing the design keeps the words, and a wedding never shows them', () => {
  const event = validateInvitation(draft(), 'x'), wedding = validateInvitation({ ...event, templateId: 'truntum' }, 'x');
  assert.deepEqual(wedding.helat, ANFA); assert.equal(publicInvitation(wedding).helat, undefined); assert.equal(sebutan(wedding), 'Mempelai Wanita & Mempelai Pria'); assert.equal(newInvitation('y', 'truntum').helat, undefined);
  assert.throws(() => validateInvitation({ ...wedding, couple: [{ name: '' }, {}] }, 'x'), /wajib diisi/);
});

test('the name of the event is locked for whoever got access, the rest is theirs', () => {
  const record = blankRecord('satu-kain'), input = structuredClone({ slug: record.slug, draft: record.draft }); input.draft.helat.makna = 'Lain'; input.draft.events[0].venue = 'Lapangan'; checkLocked(record, input);
  input.draft.helat.nama = 'Orang lain'; assert.throws(() => checkLocked(record, input)); assert.equal(editorRecord(record, true).draft.helat.nama, 'Anfa’');
});

test('photos have one shape and one place, and the calendar names the event', async () => {
  const made = { ...draft(), gallery: [{ src: 'a' }, { src: 'b' }] }; assert.equal(ratioFor(findTemplate('satu-kain'), 'gallery'), '7:5'); assert.deepEqual(tempatFoto(made).map(({ id }) => id), ['galeri-0', 'galeri-1']);
  const ics = createCalendar({ ...made, id: 'x' }); assert.match(ics, /SUMMARY:Muwadda’ah Anfa’ Mutakhorrijin 2026/); assert.doesNotMatch(ics, /Pernikahan|Mempelai/); assert.match(ics, /DTSTART:20270116T113000Z/);
  assert.ok(punyaLogo("Anfa'") && punyaLogo('ANFA’') && !punyaLogo('Anfal')); assert.equal(judulHelat({ ...HELAT, atas: '', bawah: '' }), 'Nama angkatan');
});

test('every picture that is drawn has its outline and its timing', async () => {
  for (const name of Object.keys(ATLAS)) await file(`satu-kain/${name}.webp`);
  for (const name of ['deret', 'bulan', 'pohon', 'bingkai', 'rumpun', 'sudut', 'api-3']) for (const part of ['garis', 'waktu']) await file(`satu-kain/${name}-${part}.webp`);
  for (const name of Object.keys(KEPAK)) await file(`satu-kain/${name}.webp`); await file('katalog/satu-kain.webp'); await file('fonts/suranna.woff2');
});

test('a bird flies head first, beats its wings, and comes to rest where it lands', () => {
  for (const { jalan, lama } of KAWANAN) {
    const line = lintasan(jalan, lama), left = jalan.at(-1)[0] < jalan[0][0], seen = Array.from({ length: 200 }, (_, i) => line.at(i / 199 * lama));
    assert.ok(seen.every((spot, i) => spot.left === left && (!i || (spot.x < seen[i - 1].x) === left)), 'never backwards'); assert.ok(seen.at(-1).wing - seen[0].wing > 4, 'several wing beats'); assert.ok(seen.every(({ up }) => Math.abs(up) < 1.1));
    assert.ok(Math.abs(seen.at(-1).x - jalan.at(-1)[0]) < 1 && Math.min(jalan[0][0], jalan.at(-1)[0]) < -30 && Math.max(jalan[0][0], jalan.at(-1)[0]) > 420, 'from edge to edge');
  }
  const landing = lintasan([[-60, 0], [100, -40], [200, 60], [260, 70]], 3, { brake: .8 }), pace = at => Math.hypot(landing.at(at + .05).x - landing.at(at).x, landing.at(at + .05).y - landing.at(at).y); assert.ok(pace(2.9) < pace(1) * .6);
});

test('the office makes, fills and publishes it; a guest reads it, and the place has to be real', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'satu-kain-')), store = await createStore(directory), api = await createAPI({ store, env: { MEDIA_STORAGE: 'local', ADMIN_USERNAME: 'pengelola', ADMIN_PASSWORD: 'rahasia-panjang-1' }, directory }), server = createServer(async (req, res) => { try { await api(req, res, new URL(req.url, 'http://x')); } catch (error) { json(res, error.status || 500, { error: error.message }); } });
  t.after(async () => { await new Promise(done => { server.close(done); server.closeAllConnections(); }); await store.close(); await rm(directory, { recursive: true, force: true }); });
  await new Promise(done => server.listen(0, '127.0.0.1', done)); const base = `http://127.0.0.1:${server.address().port}`; let cookie = '', csrf = '';
  const call = async (path, method = 'GET', body) => { const response = await fetch(base + path, { method, headers: { ...(method === 'GET' ? {} : { origin: base }), ...(body ? { 'Content-Type': 'application/json' } : {}), Cookie: cookie, 'X-CSRF-Token': csrf }, ...(body ? { body: JSON.stringify(body) } : {}) }); cookie = response.headers.get('set-cookie')?.split(';')[0] || cookie; return { status: response.status, body: await response.json() }; };
  await call('/api/login', 'POST', { username: 'pengelola', password: 'rahasia-panjang-1' }); csrf = (await call('/api/session')).body.csrf;
  const made = await call('/api/admin/invitations', 'POST', { templateId: 'satu-kain' }); assert.equal(made.status, 201, JSON.stringify(made.body)); const { id } = made.body;
  const list = await call('/api/admin/invitations'); assert.equal(list.body.invitations.find(item => item.id === id).names, 'Muwadda’ah Anfa’ Mutakhorrijin 2026');
  const early = await call(`/api/admin/invitations/${id}/publish`, 'POST', { revision: made.body.revision }); assert.equal(early.status, 400); assert.match(early.body.error, /nama tempat acara/);
  const input = made.body; input.draft.events[0].venue = 'Halaman utama'; const saved = await call(`/api/admin/invitations/${id}`, 'PUT', { draft: input.draft, slug: 'muwaddaah-anfa', revision: input.revision }); assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.equal((await call(`/api/admin/invitations/${id}/publish`, 'POST', { revision: saved.body.revision })).status, 200);
  const seen = await call('/api/invitations/muwaddaah-anfa'); assert.equal(seen.body.helat.nama, 'Anfa’'); assert.equal(seen.body.events[0].venue, 'Halaman utama');
});
