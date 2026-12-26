import test from 'node:test';
import assert from 'node:assert/strict';
import { newInvitation, publicInvitation, validateInvitation, validateResponse } from '../server/schema.mjs';
import { AWAL, BENDA, DUDUK, GERBANG, PETUGAS, SATWA, SINGGAH, TITIK, jalan, terhalang } from '../src/istana-peta.js';
import { BINGKAI, TEMPAT, TOKOH, WAJAH } from '../src/istana-atlas.js';
import { JENIS, URUT } from '../src/istana-tokoh.js';
import { URUT as VILLAGERS } from '../src/kampung-tokoh.js';
import { kata as village } from '../src/kampung-isi.js';
import { kata, sapaan } from '../src/istana-isi.js';
import { tamuContoh } from '../src/istana-contoh.js';
import { dunia } from '../src/istana.js';
import { panel } from '../src/peta-isi.js';
import { brideChoice } from '../src/bride-choice.js';
import { getTemplate } from '../src/templates.js';

const draft = more => { const made = { ...newInvitation('uji', 'istana'), ...more }; return validateInvitation(made, made.id); };
const near = (path, x, y) => { const [a, b] = path.at(-1) || []; return Math.hypot(a - x, b - y) <= 12; };

test('the couple chooses how the princess is dressed, and nothing else is accepted', () => {
  assert.equal(getTemplate('istana').layout, 'peta');
  assert.equal(draft().brideFigure, 'hijab');
  assert.equal(draft({ brideFigure: 'hair' }).brideFigure, 'hair');
  assert.equal(publicInvitation(draft({ brideFigure: 'hair' })).brideFigure, 'hair');
  for (const wrong of ['<script>', null, 7, {}]) assert.equal(draft({ brideFigure: wrong }).brideFigure, 'hijab');
  for (const [choice, figure] of [['hijab', 'putri-hijab'], ['hair', 'putri-rambut']]) {
    const data = draft({ brideFigure: choice }), princess = PETUGAS.find(person => person.id === 'putri');
    assert.equal(dunia.dandan(princess, data).gambar, figure);
    assert.deepEqual(dunia.mempelai(data), [figure, 'pangeran']);
    assert.equal(sapaan('mempelai', { data, guest: '', sudahHadir: false }).siapa, figure);
    assert.match(brideChoice(data), new RegExp(`value="${choice}" checked`));
    assert.ok(TEMPAT[figure] && WAJAH.urut.includes(figure));
  }
});

test('every place, seat and standing spot can be walked to through the gate', () => {
  for (const [id, place] of Object.entries(TITIK)) { assert.ok(!terhalang(...place.berdiri), `${id} is blocked`); assert.ok(near(jalan(AWAL.x, AWAL.y, ...place.berdiri), ...place.berdiri), id); }
  assert.ok(near(jalan(AWAL.x, AWAL.y, ...GERBANG.masuk), ...GERBANG.masuk));
  for (const spot of SINGGAH) assert.ok(near(jalan(...GERBANG.masuk, spot.x, spot.y), spot.x, spot.y), `${spot.x},${spot.y}`);
  for (const seat of DUDUK) assert.ok(jalan(...GERBANG.masuk, seat.x, seat.y).length, `${seat.x},${seat.y}`);
  assert.ok(DUDUK.length + SINGGAH.length >= 48);
});

test('the kingdom only uses pictures, faces and words that exist', () => {
  for (const thing of [...BENDA.map(b => b.nama), ...PETUGAS.map(p => p.gambar), ...SATWA.map(s => s.gambar), 'naga-atas', 'naga-bawah']) assert.ok(TEMPAT[thing], thing);
  assert.equal(BINGKAI.length, 6);
  assert.deepEqual(TOKOH.baris, URUT);
  const context = { data: draft(), guest: 'Rahmat', sudahHadir: false }, talk = id => sapaan(id, context);
  for (const id of ['rsvp', 'acara', 'mempelai', 'akad', 'prasmanan', 'kue', 'mancur', 'roti', 'teh', 'bocah', 'gadis', 'kucing', 'angsa', 'naga']) { assert.ok(talk(id)?.teks && talk(id).nama, id); assert.ok(WAJAH.urut.includes(talk(id).siapa), id); }
  for (const id of ['mancur', 'naga']) assert.ok(talk(id).efek && talk(id).tombol, id);
  for (const id of Object.keys(TITIK)) assert.ok(kata.titik[id] || talk(id) || id === 'musik', id);
  assert.deepEqual(Object.keys(kata).sort(), Object.keys(village).sort());
  assert.deepEqual(Object.keys(kata.titik).sort(), Object.keys(village.titik).sort());
  for (const id of ['mempelai', 'acara', 'lokasi', 'galeri']) assert.ok(panel(id, context.data, kata)[0], id);
});

test('guests come as six people of the court, in six colours each', () => {
  assert.equal(URUT.length, 6);
  for (const kind of URUT) { assert.equal(JENIS[kind].warna.length, 6, kind); assert.ok(!VILLAGERS.includes(kind), `${kind} is also a villager`); assert.ok(WAJAH.urut.includes(kind)); }
  for (const guest of tamuContoh) assert.ok(URUT.includes(guest.jenis) && guest.warna < 6, guest.nama);
  const sections = { rsvp: true, wishes: true }, answer = { name: 'Dewi', attendance: 'yes', guests: 2, message: 'Selamat!' };
  for (const kind of [...URUT, ...VILLAGERS]) assert.equal(validateResponse({ ...answer, figure: { kind, color: 5 } }, sections).figure.kind, kind);
  assert.throws(() => validateResponse({ ...answer, figure: { kind: 'naga', color: 0 } }, sections), /Tokoh/);
});
