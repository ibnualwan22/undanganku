import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { newInvitation, validateInvitation } from '../server/schema.mjs';
import { tempatFoto } from '../src/foto-tempat.js';
import { ATLAS, GERBANG, POHON } from '../src/gerbang-bulan-atlas.js';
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
  const plants = [...new Set([...(await read('src/gerbang-bulan.js')).match(/BERANGIN = \{([^}]+)\}/)[1].match(/[a-z][a-z-]+/g), ...list('TANAMAN')])]; assert.ok(plants.length > 10); for (const name of plants) { assert.ok(ATLAS[name], name); await file(`angin/${name}`); }
  for (const name of ['katalog/gerbang-bulan.webp', 'fonts/viaoda-libre.woff2', 'fonts/alegreya-sans-regular.woff2', 'fonts/alegreya-sans-bold.woff2']) await access(resolve(root, 'public/assets', name));
});

test('Gerbang Bulan: the opening lies in the middle of the wall, and the names stand where the film leaves the moon', async () => {
  const { x, y, jari, cincin } = GERBANG, [W, H] = ATLAS.tembok; assert.ok(Math.abs(x - W / 2) < 6, 'the gate is even'); assert.ok(x - jari > 0 && y - jari > 0 && y + jari < H); assert.ok(cincin > .7 && cincin < .9);
  // The same circle in two places: units of a page of 390 in the film, hundredths of the page in the style sheet.
  const { BULAN, bulanDi } = await import('../src/gerbang-bulan-film.js'), css = await read('src/gerbang-bulan.css'), [, least] = css.match(/--bulan:max\(calc\(([\d.]+)\*var\(--u\)\),25lvh\)/); assert.ok(Math.abs(Number(least) * 3.9 - bulanDi(0)) < .1); assert.equal(bulanDi(1000), 250);
  const [, radius] = css.match(/\.gm-alam>\.gm-bulan\{[^}]*left:calc\(50% - ([\d.]+)\*var\(--u\)\)/); assert.ok(Math.abs(Number(radius) * 3.9 - BULAN) < .3);
});

test('Gerbang Bulan: the story tree has one crown, a branch for each next chapter and a trunk behind all of them', () => {
  assert.ok(POHON.x > 0 && POHON.x < POHON.pucuk / 2 && POHON.batang > 3);
  for (const many of [1, 2, 3, 6]) {
    const html = page(data({ story: Array.from({ length: many }, (_, i) => ({ year: String(2020 + i), title: 'Bab', text: 'Isi' })) })), count = name => html.split(`k k-${name}`).length - 1;
    assert.deepEqual([count('cerita-pucuk'), count('cerita-dahan') + count('cerita-ranting'), html.split('class="gm-batang"').length - 1], [1, many - 1, many], `${many} chapters`);
  }
});

test('Gerbang Bulan: every event gets the sign that suits its title', () => {
  const signs = titles => [...page(data({ events: titles.map(title => ({ ...invitation.events[0], title })) })).matchAll(/gl-satu-acara.*?k-lambang-(\w+)/g)].map(match => match[1]);
  assert.deepEqual(signs(['Pemberkatan Nikah', 'Teh Pai', 'Resepsi', 'Sangjit']), ['cincin', 'teko', 'lampion', 'angpau']); assert.deepEqual(signs(['Hari pertama', 'Hari kedua']), ['cincin', 'teko']);
});

test('Gerbang Bulan: a couple can leave double happiness out, and older drafts keep it', () => {
  assert.match(page(data()), /class="gm-xi"/); const without = page(data({ sections: { ...ON, xi: false } })); assert.doesNotMatch(without, /gm-xi/); assert.match(without, /gl-ayat.*k-lambang-gerbang/s);
  const draft = newInvitation('xi', 'gerbang-bulan'); assert.equal(draft.sections.xi, true); delete draft.sections.xi; assert.equal(validateInvitation(draft).sections.xi, true); draft.sections.xi = false; assert.equal(validateInvitation(draft).sections.xi, false);
});

test('Gerbang Bulan: a photo only appears where there is one, and the cover works without', () => {
  const full = page(data()); assert.match(full, /class="gm-foto" data-tempat="cover"/); assert.equal(full.split('data-tempat="berdua"').length - 1, 1, 'above the countdown'); assert.equal(full.split('class="gm-gerbang"').length - 1, 2);
  const bare = page(data({ coverPhoto: '', couplePhoto: '', quote: '', gallery: [], story: [], couple: invitation.couple.map(person => ({ ...person, portrait: { src: '' } })) }));
  assert.doesNotMatch(bare, /gm-foto"|gm-foto-hitung|gm-gerbang"|gl-layar|gl-ayat"|gm-batang/); assert.match(bare, /class="gm-film"/);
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

test('Gerbang Bulan: the opening says itself when it is over', () => { assert.equal(desain.tundaIsi, 'film'); assert.equal(typeof desain.buka, 'function'); assert.equal(desain.kata.sambut({ couple: [{ name: 'Ai Ling' }, { name: 'Muhammad Fathurrahman' }] }), 'Ai\u00a0Ling & Muhammad Fathurrahman', 'a short name stays on one line'); });
