import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { newInvitation } from '../server/schema.mjs';
import { tempatFoto } from '../src/foto-tempat.js';
import { ATLAS, GERBANG } from '../src/gerbang-bulan-atlas.js';
import { contoh, potretContoh } from '../src/gerbang-bulan-contoh.js';
import { invitation } from '../src/invitation.js';

const root = resolve(import.meta.dirname, '..'), read = path => readFile(resolve(root, path), 'utf8'), file = name => access(resolve(root, 'public/assets/gerbang-bulan', `${name}.webp`));
globalThis.document = { createElement: () => ({}), head: { append: link => queueMicrotask(() => link.onload?.()) } };
const gulir = await import('../src/gulir.js'), { desain } = await import('../src/gerbang-bulan.js'); await gulir.loadStyle('gerbang-bulan');
const ON = { quote: true, couplePhoto: true, countdown: true, calendar: true, map: true, story: true, gallery: true, rsvp: true, wishes: true, gifts: true, closing: true };
const data = more => { const made = { ...structuredClone({ ...invitation, ...contoh, accounts: [{ bank: 'BSI', number: '1', holder: 'A', qr: '' }] }), sections: { ...ON }, ...more }; made.couple.forEach((person, i) => { person.portrait ??= potretContoh[i]; }); return made; };
const page = (value, more = {}) => gulir.markup({ data: value, icon: () => '', guest: 'Bu Tri', demo: false, ...more });

test('Gerbang Bulan: every drawing it arranges exists, and every plant has its map for the wind', async () => {
  const html = page(data()), css = await read('src/gerbang-bulan.css'), names = new Set([...`${html}${css}`.matchAll(/\/assets\/gerbang-bulan\/([\w/-]+)\.webp/g)].map(match => match[1]));
  for (const photo of [...contoh.gallery, ...potretContoh, { src: contoh.couplePhoto }, { src: contoh.coverPhoto }, ...contoh.story.filter(item => item.photo).map(item => ({ src: item.photo }))]) names.add(photo.src.slice('/assets/gerbang-bulan/'.length, -5));
  const film = await read('src/gerbang-bulan-film.js'), list = name => film.match(new RegExp(`${name} = \\[([^\\]]+)\\]`))[1].match(/[\w-]+/g); for (const name of [...list('GAMBAR'), ...list('TANAMAN')]) names.add(name);
  assert.ok(names.size > 45, String(names.size)); for (const name of names) await file(name);
  const plants = [...new Set([...(await read('src/gerbang-bulan.js')).match(/BERANGIN = new Set\(\[([^\]]+)\]/)[1].match(/[\w-]+/g), ...list('TANAMAN')])]; assert.ok(plants.length > 12); for (const name of plants) { assert.ok(ATLAS[name], name); await file(`angin/${name}`); }
  for (const name of ['katalog/gerbang-bulan.webp', 'fonts/shippori-mincho-b1.woff2', 'fonts/rosario-regular.woff2', 'fonts/rosario-bold.woff2']) await access(resolve(root, 'public/assets', name));
});

test('Gerbang Bulan: the doors with the phoenixes cover the whole opening of the Moon Gate', () => {
  const { tengah, perut, lubang, panel: [x, y, w, h] } = GERBANG, [W, H] = ATLAS.bingkai, widest = Math.max(...lubang.map(([, half]) => half));
  assert.ok(Math.abs(tengah - W / 2) < 6, 'the gate is even'); assert.ok(lubang.some(([row, half]) => row === perut && half === widest)); assert.ok(lubang.every(([row], i) => !i || row > lubang[i - 1][0]));
  assert.ok(x < tengah - widest && x + w > tengah + widest && y < lubang[0][0] && y + h > lubang.at(-1)[0]); assert.ok(lubang.at(-1)[0] < H);
});

test('Gerbang Bulan: the plum tree of the story has one crown, a branch for each chapter and one root', () => {
  for (const many of [1, 2, 3, 6]) {
    const html = page(data({ story: Array.from({ length: many }, (_, i) => ({ year: String(2020 + i), title: 'Bab', text: 'Isi' })) })), count = name => html.split(`k k-${name}`).length - 1;
    assert.deepEqual([count('cerita-pucuk'), count('cerita-dahan') + count('cerita-ruas'), count('cerita-akar'), html.split('class="gb-batang"').length - 1], [1, many - 1, 1, many], `${many} chapters`);
  }
});

test('Gerbang Bulan: a photo only appears where there is one, and the cover works without', () => {
  const full = page(data()); assert.match(full, /class="gb-foto" data-tempat="cover"/); assert.equal(full.split('data-tempat="berdua"').length - 1, 2, 'above the countdown and in the moon'); assert.equal(full.split('class="gb-kapsul"').length - 1, 2);
  const bare = page(data({ coverPhoto: '', couplePhoto: '', quote: '', gallery: [], story: [], couple: invitation.couple.map(person => ({ ...person, portrait: { src: '' } })) }));
  assert.doesNotMatch(bare, /gb-foto"|gb-foto-hitung|gb-bulan|gb-kapsul|gl-layar|gl-ayat"|gb-batang/); assert.match(bare, /class="gb-film"/); assert.match(bare, /class="gb-purnama"/, 'the painted moon stands in for the photo');
  const off = page(data({ sections: { ...ON, couplePhoto: false } })); assert.doesNotMatch(off, /data-tempat="berdua"/);
});

test('Gerbang Bulan: what a couple types stays text', () => {
  const evil = '"><img src=x onerror=alert(1)>', d = data({ coverPhoto: evil, couplePhoto: evil, quote: `${evil} (${evil})`, introduction: evil, closingText: evil, location: evil, giftIntro: evil, story: [{ year: evil, title: evil, text: evil, photo: evil }], gallery: [{ src: evil, alt: evil, caption: evil }], events: [{ ...invitation.events[0], title: evil, venue: evil, address: evil }] });
  d.couple.forEach(person => Object.assign(person, { name: evil, fullName: evil, family: evil })); assert.doesNotMatch(page(d, { guest: evil }), /<img src=x/);
});

test('Gerbang Bulan: the editor asks for a tall cover photo and a square one of the two', () => {
  const places = Object.fromEntries(tempatFoto(newInvitation('foto', 'gerbang-bulan')).map(place => [place.id, place])); assert.deepEqual(Object.keys(places).slice(0, 4), ['cover', 'berdua', 'potret-0', 'potret-1']);
  assert.equal(places.cover.ratio, '9:16'); assert.match(places.cover.note, /ruang kosong/); assert.equal(places.berdua.ratio, '1:1'); assert.match(places.berdua.note, /hitung mundur/);
});

test('Gerbang Bulan: the opening says itself when it is over', () => { assert.equal(desain.tundaIsi, 'film'); assert.equal(typeof desain.buka, 'function'); assert.equal(desain.kata.sambut({ couple: [{ name: 'A' }, { name: 'B' }] }), 'A & B'); });

test('Gerbang Bulan: the courtyard wall always spans the whole width of the screen', async () => {
  const film = await read('src/gerbang-bulan-film.js'), [W] = ATLAS.bingkai, least = Number(film.match(/g0 = Math\.max\(([\d.]+)/)[1]);
  assert.ok(W * least >= 390, `${W} x ${least}`);
});
