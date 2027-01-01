import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { createStore, initialState } from '../server/store.mjs';
import { createAPI, json } from '../server/api.mjs';
import { withDefaults } from '../server/members.mjs';
import { addPromo, changePromo, memberPromos, promoFor, promoRows, removePromo, saveShop } from '../server/shop.mjs';
import { createOrder, receive, savePayment } from '../server/orders.mjs';
import { denganKode, etalase, hariIni } from '../src/harga.js';
import { availableTemplates } from '../src/templates.js';
import { SAMPLE } from './contoh-qris.mjs';
import { shopInput } from './toko.mjs';

const budi = { id: 'budi', name: 'Budi', phone: '6281234567890' };
const paid = (state, made) => receive(state, { ref: made.code, amount: made.amount, time: new Date(Date.parse(made.createdAt) + 60_000).toISOString() });

test('a shop with the two old prices keeps every price it had', () => {
  const old = initialState(); delete old.settings.shop; delete old.promos; Object.assign(old.settings, { prices: { klasik: 99000, istimewa: 199000 }, strike: 100000 });
  old.members = [{ id: 'm1', name: 'Rina', code: 'rina', enabled: true, prices: { klasik: null, istimewa: 250000 } }]; old.invitations[0].fee = { tier: 'klasik', price: 99000, percent: 10, amount: 9900, at: 'x', paidAt: null };
  const { settings, members, invitations, promos } = withDefaults(old), { shop } = settings;
  assert.deepEqual(shop.categories.map(item => item.id), ['adat', 'bunga', 'arab', 'foto', 'jelajah']); assert.deepEqual(shop.designs['sunset-bloom'], { category: 'bunga', price: 99000, hidden: false }); assert.equal(shop.designs.lamiang.price, 199000); assert.equal(shop.custom.price, null);
  assert.equal(members[0].asks.truntum, 250000); assert.equal(members[0].asks['sunset-bloom'], undefined); assert.equal(invitations[0].fee.templateId, invitations[0].draft.templateId); assert.deepEqual(promos, []);
  assert.deepEqual(old.settings.prices, { klasik: 99000, istimewa: 199000 }, 'an older deployment still finds its own');
  // A design that is added to the site later waits for its price; one that is gone leaves.
  delete shop.designs.truntum; shop.designs.hilang = { category: 'adat', price: 5000 }; const next = withDefaults(old).settings.shop; assert.deepEqual(next.designs.truntum, { category: 'adat', price: null, hidden: false }); assert.equal(next.designs.hilang, undefined);
});
test('categories are named, ordered and removed by the admin', () => {
  const state = initialState(), input = shopInput(99000, 199000), save = change => { const next = structuredClone(input); change(next); return saveShop(state, next); };
  save(next => { next.categories = [{ id: 'k-1', name: ' Paling laris ' }, ...next.categories.filter(item => item.id !== 'foto')]; for (const id of ['photobox', 'monochrome-vows', 'champagne-vows']) next.designs[id].category = 'k-1'; next.designs.truntum = { category: 'k-1', price: '175.000', hidden: true }; });
  const { shop } = state.settings, shown = etalase(shop); assert.equal(shown[0].name, 'Paling laris'); assert.deepEqual(shown[0].items.map(item => item.id), ['truntum', 'photobox', 'monochrome-vows', 'champagne-vows'].sort((a, b) => a === 'truntum' ? -1 : b === 'truntum' ? 1 : availableTemplates.findIndex(item => item.id === a) - availableTemplates.findIndex(item => item.id === b)), 'adat first, then the order of the site'); assert.equal(shop.designs.truntum.price, 175000); assert.equal(shown.flatMap(item => item.items).length, availableTemplates.length);
  for (const [change, words] of [[next => { next.categories = []; }, /minimal satu/], [next => { next.categories[1].name = 'ADAT nusantara'; }, /dua kategori/], [next => { next.categories[0].name = ' '; }, /perlu nama/], [next => { next.categories[0].id = 'Ada Spasi'; }, /tidak valid/], [next => { next.categories.shift(); }, /Pilih kategori/], [next => { next.designs.truntum.price = 500; }, /paling sedikit/], [next => { next.designs.truntum.price = 60_000_000; }, /paling banyak/], [next => { next.percent = 51; }, /persen/], [next => { next.categories = Array.from({ length: 21 }, (_, i) => ({ id: `k${i}`, name: `K${i}` })); }, /20/]]) assert.throws(() => save(change), words);
  // A page that was open before a design was added does not know it. The design stays, in a category that exists.
  save(next => { delete next.designs.photobox; for (const id of ['monochrome-vows', 'champagne-vows']) next.designs[id].category = 'bunga'; next.categories = next.categories.filter(item => item.id !== 'foto'); }); assert.equal(state.settings.shop.designs.photobox.category, 'adat');
});
test('a promo code cuts an amount or a part, until its last day', () => {
  assert.deepEqual(denganKode(199000, { kind: 'persen', value: 15 }), { cut: 29850, now: 169150 }); assert.deepEqual(denganKode(199000, { kind: 'rupiah', value: 50000 }), { cut: 50000, now: 149000 }); assert.deepEqual(denganKode(20000, { kind: 'rupiah', value: 50000 }), { cut: 19000, now: 1000 }, 'something is left to pay');
  const state = initialState(), base = { code: 'nikah-2027', kind: 'rupiah', value: '25.000', until: '2027-01-31', on: true }; saveShop(state, shopInput(99000, 199000)); savePayment(state, { qris: SAMPLE, on: true });
  for (const [bad, words] of [[{ code: 'ab' }, /3–20/], [{ code: 'DUA KATA!' }, /3–20/], [{ value: 500 }, /paling sedikit/], [{ value: '' }, /paling sedikit/], [{ kind: 'persen', value: 91 }, /1 sampai 90/], [{ until: 'besok' }, /Tanggal/]]) assert.throws(() => addPromo(state, { ...base, ...bad }), words);
  addPromo(state, base); assert.throws(() => addPromo(state, { ...base, code: 'Nikah-2027' }), /sudah ada/); const [promo] = state.promos; assert.equal(promo.code, 'NIKAH-2027');
  assert.equal(promoFor(state, ' nikah-2027 ', null, '2027-01-31'), promo); assert.throws(() => promoFor(state, 'NIKAH-2027', null, '2027-02-01'), /31 Januari 2027/); assert.throws(() => promoFor(state, 'LAIN', null), /tidak ditemukan/); assert.throws(() => promoFor(state, '', null), /tidak ditemukan/);
  assert.throws(() => promoFor(state, promo.code, { id: 'm1' }, '2027-01-01'), /katalog ini/); assert.deepEqual(memberPromos(state, '2027-01-01'), []);
  changePromo(state, promo.id, { ...base, until: '', members: true }); assert.equal(memberPromos(state).length, 1);
  // The order: the page and the server agree on the price, and members get their share of what was paid.
  state.members.push({ id: 'm1', name: 'Rina', code: 'rina', phone: '6281', enabled: true, asks: {} }); const buy = { templateId: 'truntum', kode: 'nikah-2027', dari: 'rina' };
  assert.throws(() => createOrder(state, { ...buy, price: 199000 }, budi), /berubah/); const made = createOrder(state, { ...buy, price: 174000 }, budi); assert.deepEqual(made.promo, { id: promo.id, code: 'NIKAH-2027', normal: 199000, cut: 25000 }); assert.equal(createOrder(state, { ...buy, price: 174000 }, budi), made);
  assert.notEqual(createOrder(state, { ...buy, kode: '', price: 199000 }, budi), made); assert.equal(paid(state, made).result, 'lunas'); assert.equal(state.invitations.at(-1).fee.amount, 17400); assert.deepEqual(promoRows(state).map(({ used, given }) => [used, given]), [[1, 25000]]);
  changePromo(state, promo.id, { ...base, on: false }); assert.throws(() => createOrder(state, { ...buy, dari: '', price: 174000 }, budi), /tidak ditemukan/); removePromo(state, promo.id); assert.throws(() => removePromo(state, promo.id), /tidak ditemukan/); assert.equal(made.promo.code, 'NIKAH-2027');
});

test('made to order: the buyer watches until the admin publishes', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'toko-')), store = await createStore(directory), env = { MEDIA_STORAGE: 'local', ADMIN_USERNAME: 'admin', ADMIN_PASSWORD: 'kata-sandi-uji-panjang' }, api = await createAPI({ store, env, directory });
  const server = createServer(async (req, res) => { try { await api(req, res, new URL(req.url, 'http://x')); } catch (error) { json(res, error.status || 500, { error: error.message }); } });
  await new Promise(done => server.listen(0, '127.0.0.1', done)); const origin = `http://127.0.0.1:${server.address().port}`; t.after(async () => { await new Promise(done => server.close(done)); await store.close(); await rm(directory, { recursive: true, force: true }); });
  const ask = async (who, path, method = 'GET', body) => { const answer = await fetch(origin + path, { method, headers: { ...(method === 'GET' ? {} : { origin, 'content-type': 'application/json' }), ...(who ? { cookie: who.cookie, 'x-csrf-token': who.csrf } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: answer.status, cookie: answer.headers.get('set-cookie')?.split(';')[0], body: await answer.json() }; };
  const ok = async (...args) => { const answer = await ask(...args); assert.ok(answer.status < 300, `${args[1]}: ${answer.status} ${answer.body.error}`); return answer.body; };
  const enter = async (path, body) => { const answer = await ask(null, path, 'POST', body); assert.ok(answer.status < 300, answer.body.error); return { cookie: answer.cookie, csrf: answer.body.csrf }; };
  const admin = await enter('/api/login', { username: 'admin', password: env.ADMIN_PASSWORD }), rina = await enter('/api/login', (await ok(admin, '/api/admin/members', 'POST', { name: 'Rina', code: 'rina', phone: '081311112222', username: 'rina' })).credentials), me = await enter('/api/daftar', { username: 'nila', password: 'melati-putih', name: 'Nila Rahma', phone: '081234567890' });
  await ok(admin, '/api/admin/settings', 'PUT', shopInput(99000, 199000, { designs: { hanami: { hidden: true } } })); await ok(admin, '/api/admin/payment', 'PUT', { qris: SAMPLE, on: true });
  const cerita = 'Tema laut malam, ada ubur-ubur.\nAkad 12 Juni di Jepara.', buy = { templateId: 'custom', dari: 'rina', price: 750000, cerita }; let id;
  await t.test('without a price it is asked about, with one it is ordered', async () => {
    const first = await ok(null, '/api/catalogue'); assert.deepEqual(first.custom, { text: '', price: null }); assert.equal(first.designs.hanami, undefined, 'hidden designs are not shown'); assert.equal(first.promo, false);
    const refused = await ask(me, '/api/pesanan', 'POST', buy); assert.equal(refused.status, 409); assert.match(refused.body.error, /WhatsApp/); assert.equal((await ask(me, '/api/pesanan', 'POST', { templateId: 'hanami', price: 199000 })).status, 404);
    await ok(admin, '/api/admin/settings', 'PUT', shopInput(99000, 199000, { custom: { price: '750.000', text: 'Dari nol' } })); assert.deepEqual((await ok(null, '/api/catalogue')).custom, { text: 'Dari nol', price: { now: 750000, normal: 850000 } });
    const empty = await ask(me, '/api/pesanan', 'POST', { ...buy, cerita: 'halo' }); assert.equal(empty.status, 400); assert.match(empty.body.error, /Ceritakan/);
  });
  await t.test('codes are for the admin; members see what lowers their price', async () => {
    for (const [method, path] of [['GET', ''], ['POST', ''], ['PUT', '/' + 'a'.repeat(36)], ['DELETE', '/' + 'a'.repeat(36)]]) { assert.equal((await ask(rina, '/api/admin/promos' + path, method, method === 'GET' ? undefined : {})).status, 403); assert.equal((await ask(null, '/api/admin/promos' + path, method, method === 'GET' ? undefined : {})).status, 401); }
    const { promos } = await ok(admin, '/api/admin/promos', 'POST', { code: 'laut', kind: 'persen', value: 20, members: true }); assert.equal(promos[0].code, 'LAUT'); assert.deepEqual((await ok(rina, '/api/admin/me')).promos, [{ code: 'LAUT', kind: 'persen', value: 20, until: '' }]);
    assert.deepEqual(await ok(null, '/api/promo?kode=laut&desain=custom&dari=rina'), { code: 'LAUT', off: '20%', until: '', price: 750000, now: 600000, cut: 150000 }); assert.equal((await ask(null, '/api/promo?kode=lain&desain=custom')).status, 404); assert.equal((await ask(null, '/api/promo?kode=&desain=custom')).status, 400);
    assert.equal((await ok(null, '/api/catalogue')).promo, true);
  });
  await t.test('after paying the buyer sees the work, and only that', async () => {
    const { token } = await ok(me, '/api/pesanan', 'POST', { ...buy, kode: 'LAUT', price: 600000 }), view = await ok(null, `/api/pesanan/${token}`); assert.deepEqual(view.promo, { code: 'LAUT', normal: 750000 }); assert.ok(!JSON.stringify(view).includes('ubur'), 'the story stays out of the public link');
    const [order] = (await ok(admin, '/api/admin/orders')).orders; assert.equal(order.brief, cerita); assert.deepEqual(order.promo, { code: 'LAUT', cut: 150000 }); await ok(admin, '/api/admin/orders', 'PATCH', { id: order.id, action: 'lunas' });
    const [mine] = (await ok(me, '/api/akun')).invitations; id = mine.id; assert.equal(mine.status, 'proses'); assert.equal(mine.templateId, 'custom');
    const seen = await ok(me, `/api/editor/invitations/${id}`); assert.deepEqual(Object.keys(seen), ['id', 'progress']); assert.equal(seen.progress.brief, cerita); assert.equal(seen.progress.seller.name, 'Rina');
    for (const [path, method, body] of [['', 'PUT', { revision: 1 }], ['/publish', 'POST', { revision: 1 }], ['/responses', 'GET']]) assert.equal((await ask(me, `/api/editor/invitations/${id}${path}`, method, body)).status, 403, path);
  });
  await t.test('the maker plans and publishes, then it is an ordinary invitation', async () => {
    const path = `/api/admin/invitations/${id}`; let record = await ok(rina, path); assert.equal(record.custom.brief, cerita); assert.equal(record.custom.paid, 600000); assert.deepEqual([record.fee.templateId, record.fee.payout.amount], ['custom', 540000]);
    record.draft.couple[0].name = 'Nila'; record.draft.couple[1].name = 'Bima'; record.draft.templateId = 'satu-kain'; record = await ok(rina, path, 'PUT', record); assert.equal(record.draft.templateId, 'satu-kain', 'the maker may pick an exclusive design for made-to-order work'); assert.deepEqual(record.draft.couple.map(person => person.name), ['Nila', 'Bima'], 'changing the design keeps the contents');
    record.draft.templateId = 'lamiang'; record.custom = { ...record.custom, eta: '2027-02-10', note: 'Sketsa sampul sudah jadi.', price: 5 }; record = await ok(rina, path, 'PUT', record); assert.equal(record.custom.price, null, 'only the admin sets what was agreed');
    const { progress } = await ok(me, `/api/editor/invitations/${id}`); assert.equal(progress.eta, '2027-02-10'); assert.equal(progress.note, 'Sketsa sampul sudah jadi.'); assert.equal((await ok(me, '/api/akun')).invitations[0].eta, '2027-02-10');
    const early = await ask(rina, `${path}/publish`, 'POST', { revision: record.revision }); assert.equal(early.status, 403); assert.match(early.body.error, /pengelola/);
    record = await ok(admin, `${path}/publish`, 'POST', { revision: record.revision }); assert.equal(record.fee.payout.amount, 540000);
    const open = await ok(me, `/api/editor/invitations/${id}`); assert.equal(open.draft.templateId, 'lamiang'); assert.equal(open.custom, undefined); assert.equal((await ok(me, '/api/akun')).invitations[0].status, 'published');
    await ok(admin, `${path}/unpublish`, 'POST', { revision: open.revision }); assert.ok((await ok(me, `/api/editor/invitations/${id}`)).draft, 'taking it offline does not lock the buyer out again');
  });
  await t.test('agreed over WhatsApp: a session without an order, at its own price', async () => {
    let record = await ok(rina, '/api/admin/invitations', 'POST', { templateId: 'custom' }); const buyer = await enter('/api/login', record.credentials), path = `/api/admin/invitations/${record.id}`; assert.ok((await ok(buyer, `/api/editor/invitations/${record.id}`)).progress);
    record = await ok(admin, path); record.custom = { ...record.custom, price: '900.000' }; record.draft.couple[0].name = 'Ayu'; record.draft.couple[1].name = 'Raka'; record = await ok(admin, path, 'PUT', record); await ok(admin, `${path}/publish`, 'POST', { revision: record.revision }); record = await ok(admin, path); assert.deepEqual([record.fee.price, record.fee.amount], [900000, 90000]);
    record.custom.price = 1000000; record = await ok(admin, path, 'PUT', record); assert.equal(record.fee.amount, 100000); assert.ok((await ok(buyer, `/api/editor/invitations/${record.id}`)).draft);
  });
});
