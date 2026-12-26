import test from 'node:test';
import assert from 'node:assert/strict';
import { mapGuests, newInvitation, validateInvitation, validateResponse } from '../server/schema.mjs';
import { BENDA, DUDUK, PETUGAS, SINGGAH, TITIK, AWAL, jalan, terhalang } from '../src/kampung-peta.js';
import { BINGKAI, TEMPAT, WAJAH } from '../src/kampung-atlas.js';
import { JENIS, URUT } from '../src/kampung-tokoh.js';
import { kata, sapaan } from '../src/kampung-isi.js';
import { daftarTitik, formulir, panel, ucapan } from '../src/peta-isi.js';
import { bingkai, pendek } from '../src/peta-tokoh.js';
import { tamuContoh } from '../src/kampung-contoh.js';
import { isFramed, recropPortraits } from '../src/portraits.js';
import { getTemplate } from '../src/templates.js';

const draft = () => { const made = newInvitation('uji', 'kampung'); return validateInvitation(made, made.id); };
const near = (path, x, y) => { const [a, b] = path.at(-1) || []; return Math.hypot(a - x, b - y) <= 12; };

test('the village can be saved like every design and frames the whole portrait', () => {
  assert.equal(draft().templateId, 'kampung');
  assert.equal(getTemplate('kampung').layout, 'peta');
  assert.deepEqual(draft().couple.map(person => person.portrait.x), [50, 50]);
  assert.ok(isFramed('peta') && isFramed('immersive') && !isFramed('portrait') && !isFramed(undefined));
  const couple = [{ portrait: { src: '/a.webp', x: 8, y: 50, zoom: 1 } }, { portrait: { src: '/b.webp', x: 70, y: 50, zoom: 1 } }];
  recropPortraits(couple, 'portrait', 'peta'); assert.deepEqual(couple.map(person => person.portrait.x), [50, 70]);
  recropPortraits(couple, 'peta', 'immersive'); assert.equal(couple[0].portrait.x, 50);
  recropPortraits(couple, 'peta', 'portrait'); assert.equal(couple[0].portrait.x, 8);
});

test('every place, seat and standing spot can be walked to from the gate', () => {
  for (const [id, place] of Object.entries(TITIK)) { assert.ok(!terhalang(...place.berdiri), `${id} is blocked`); assert.ok(near(jalan(AWAL.x, AWAL.y, ...place.berdiri), ...place.berdiri), id); }
  for (const spot of SINGGAH) assert.ok(near(jalan(720, 1404, spot.x, spot.y), spot.x, spot.y), `${spot.x},${spot.y}`);
  for (const seat of DUDUK) assert.ok(jalan(720, 1404, seat.x, seat.y).length, `${seat.x},${seat.y}`);
  assert.ok(DUDUK.length + SINGGAH.length >= 48);
});

test('the map only uses pictures and faces that exist', () => {
  for (const thing of BENDA) assert.ok(TEMPAT[thing.nama], thing.nama);
  for (const person of PETUGAS) assert.ok(TEMPAT[person.gambar], person.gambar);
  assert.equal(BINGKAI.length, 6);
  const data = draft(), context = { data, guest: 'Rahmat', sudahHadir: false };
  for (const id of ['rsvp', 'mempelai', 'akad', 'bakso', 'dawet', 'prasmanan', 'dapur', 'seserahan', 'bocah', 'gadis', 'ayam', 'kucing', 'bebek']) { const talk = sapaan(id, context); assert.ok(talk?.teks && talk.nama, id); if (talk.siapa) assert.ok(WAJAH.urut.includes(talk.siapa), talk.siapa); }
});

test('each character has six looks and a step for every direction', () => {
  assert.equal(URUT.length, 6);
  for (const kind of URUT) assert.equal(JENIS[kind].warna.length, 6, kind);
  for (const way of ['depan', 'belakang', 'kiri', 'kanan']) for (let phase = 0; phase < 4; phase++) { const frame = bingkai(way, phase, true); assert.ok(Number.isInteger(frame) && frame >= 0 && frame < 9); }
  for (const guest of tamuContoh) assert.ok(URUT.includes(guest.jenis) && guest.warna < 6, guest.nama);
  assert.equal(pendek('Bude Sri Rahayu'), 'Bude Sri'); assert.equal(pendek('Rahmat Hidayat'), 'Rahmat');
});

test('switched-off parts leave no place behind and typed text stays text', () => {
  const data = draft(), ids = () => daftarTitik(data, kata).map(place => place.id);
  Object.keys(data.sections).forEach(key => { data.sections[key] = false; });
  assert.deepEqual(ids(), ['acara', 'mempelai', 'akad', 'lokasi']);
  data.sections.wishes = true; assert.ok(ids().includes('rsvp') && ids().includes('ucapan'));
  assert.ok(!formulir(data, { nama: 'A', mode: 'live', kata }).includes('name="attendance"'));
  data.sections.rsvp = true; assert.ok(formulir(data, { nama: 'A', mode: 'live', kata }).includes('name="attendance"'));
  const evil = '"><img src=x onerror=alert(1)>'; data.couple[0].fullName = evil; data.events[0].title = evil; data.events[0].venue = evil; data.closingText = evil;
  data.story = [{ year: evil, title: evil, text: evil }]; data.accounts = [{ bank: evil, number: evil, holder: evil, qr: '' }]; data.gallery = [{ src: '/assets/wedding-garden.jpg', alt: evil, caption: evil }];
  const html = Object.keys(kata.titik).filter(id => !['rsvp', 'ucapan'].includes(id)).map(id => panel(id, data, kata)[1]).join('') + formulir(data, { nama: evil, mode: 'demo', kata }) + ucapan([{ nama: evil, ucapan: evil }], true, kata);
  assert.ok(!html.includes('<img src=x'));
});

test('only guests who come, ask for it and are approved appear on the map', () => {
  const sections = { rsvp: true, wishes: true }, figure = { kind: 'kebaya', color: 3 }, base = { name: 'Dewi', attendance: 'yes', guests: 2, message: 'Selamat!' };
  assert.deepEqual(validateResponse({ ...base, figure }, sections).figure, figure);
  assert.ok(!('figure' in validateResponse(base, sections)));
  assert.ok(!('figure' in validateResponse({ ...base, attendance: 'no', figure }, sections)));
  for (const wrong of [{ kind: 'naga', color: 0 }, { kind: 'peci', color: 6 }, { kind: 'peci', color: '1' }, { kind: '__proto__', color: 0 }]) assert.throws(() => validateResponse({ ...base, figure: wrong }, sections), /Tokoh/);
  const row = (name, more) => ({ id: name, name, attendance: 'yes', guests: 2, message: 'Doa', visible: true, figure, ...more });
  const record = { published: { sections }, responses: [row('Dewi', { guests: 1 }), row('Agus', { visible: false }), row('Rina', { figure: undefined }), row('Tono', { attendance: 'maybe' }), row('dewi', { guests: 4, message: 'Baru' })] };
  assert.deepEqual(mapGuests(record), { total: 4, guests: [{ name: 'dewi', message: 'Baru', guests: 4, figure }] });
  record.published.sections = { rsvp: true, wishes: false }; assert.equal(mapGuests(record).guests[0].message, '');
});
