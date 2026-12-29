import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { createStore, initialState } from '../server/store.mjs';
import { createAPI, json } from '../server/api.mjs';
import { buyerView, createOrder, createTestOrder, decide, isListening, receive, savePayment, statusOf } from '../server/orders.mjs';
import { totals, feeRows, payOut, settle } from '../server/members.mjs';
import { checksum, qrisFor, readQris } from '../src/qris.js';
import { SAMPLE, seal } from './contoh-qris.mjs';
import { shopInput } from './toko.mjs';
import { saveShop } from '../server/shop.mjs';
import { availableTemplates } from '../src/templates.js';

const MIN = 60_000, iso = value => new Date(value).toISOString();

test('a printed QRIS becomes a code for one exact amount', () => {
  assert.equal(checksum('123456789'), '29B1', 'the published check value of this checksum');
  const read = readQris(` ${SAMPLE}\n`); assert.equal(read.merchant, 'AKSARA CONTOH'); assert.equal(read.city, 'KEDIRI');
  const made = qrisFor(SAMPLE, 199123); assert.ok(made.startsWith('000201010212')); assert.ok(made.includes('53033605406199123' + '5802ID')); assert.equal(checksum(made.slice(0, -4)), made.slice(-4));
  assert.equal(made.replace('5406199123', '').replace('010212', '010211').slice(0, -4), SAMPLE.slice(0, -4), 'nothing else changes');
  const tipped = seal(SAMPLE.slice(0, -8).replace('5802ID', '55020256031005802ID')); assert.ok(!qrisFor(tipped, 5000).includes('5502'), 'no tip on top of the exact amount');
  for (const bad of ['', 'https://contoh.id', SAMPLE.slice(0, -10), SAMPLE.replace('KEDIRI', 'KEDIRA'), made, seal(SAMPLE.slice(0, -8).replace('5303360', '5303840'))]) assert.throws(() => readQris(bad));
  for (const bad of [0, 1.5, -5, NaN, 1e9]) assert.throws(() => qrisFor(SAMPLE, bad));
});

function shop() {
  const state = initialState(); saveShop(state, shopInput(99000, 199000));
  state.members.push({ id: 'm1', name: 'Rina', code: 'rina', phone: '6281311112222', enabled: true, asks: { truntum: 250000 } }, { id: 'm2', name: 'Dimas', code: 'dimas', phone: '6281311113333', enabled: false, asks: {} });
  savePayment(state, { qris: SAMPLE, on: true }); return state;
}
/** Every phone number stands for one buyer's account. */
const order = (state, { phone = '0812', name = 'Budi Santoso', ...more } = {}, now = Date.now()) => createOrder(state, { templateId: 'truntum', price: 199000, ...more }, { id: 'akun-' + phone, name, phone }, now);
const line = (made, more = {}) => ({ ref: `ref-${made.code}`, amount: made.amount, time: iso(Date.parse(made.createdAt) + MIN), ...more });

test('an order has its own amount, and the seller behind the link', () => {
  const state = shop(), main = order(state); assert.equal(main.ownerId, null); assert.ok(main.amount > 199000 && main.amount <= 199500);
  const hers = order(state, { dari: 'RINA', price: 250000, phone: '081200000001' }); assert.equal(hers.ownerId, 'm1'); assert.equal(hers.price, 250000);
  assert.equal(order(state, { dari: 'dimas', phone: '081200000002' }).ownerId, null, 'a switched-off member sells nothing');
  assert.throws(() => order(state, { dari: 'rina' }), /berubah/, 'the buyer agreed to another price'); assert.throws(() => order(state, { templateId: 'tidak-ada' }), /tidak ditawarkan/); assert.throws(() => order(state, { phone: '' }), /WhatsApp/); assert.throws(() => order(state, { name: '' }), /nama/);
  assert.equal(order(state), main, 'the same again is the order that still waits'); assert.notEqual(order(state, {}, Date.parse(main.expiresAt) - 2 * MIN), main, 'but not when its time is nearly up');
  order(state, { templateId: 'hanami' }); assert.throws(() => order(state, { templateId: 'lamiang' }), /belum dibayar/, 'three waiting orders a buyer');
  state.payment.on = false; assert.throws(() => order(state, { phone: '081200000009' }), /tutup/);
});
test('no two orders wait for the same amount, not even across prices, and a full house says so', () => {
  const state = shop(), now = Date.now(); state.members[0].asks.truntum = 199200;
  for (let i = 0; i < 280; i++) order(state, { phone: `0812000${String(i).padStart(5, '0')}`, ...(i % 2 ? { dari: 'rina', price: 199200 } : {}) }, now);
  assert.equal(new Set(state.orders.map(item => item.amount)).size, 280);
  for (let i = 0; i < 20; i++) order(state, { phone: `0813000${String(i).padStart(5, '0')}` }, now); assert.throws(() => order(state, { phone: '081400000000' }, now), /penuh/);
  order(state, { phone: '081400000000' }, now + 31 * MIN); assert.equal(new Set(state.orders.map(item => item.amount)).size, 301, 'amounts of orders that just ran out stay reserved');
  order(state, { phone: '081400000001' }, now + 50 * 60 * MIN); assert.equal(state.orders.length, 1, 'unpaid orders and their phone numbers are gone after two days');
});
test('the amount of a cancelled order is not handed to the next buyer', () => {
  const state = shop(), now = Date.now(), freed = new Set(); for (let i = 0; i < 100; i++) { const made = order(state, { phone: `0815000${String(i).padStart(5, '0')}` }, now); decide(state, made.id, 'batal'); freed.add(made.amount); }
  for (let i = 0; i < 200; i++) assert.ok(!freed.has(order(state, { phone: `0816000${String(i).padStart(5, '0')}` }, now).amount));
});
test('a payment is found by its exact amount, once, and in its own time', () => {
  const state = shop(), before = state.invitations.length, made = order(state, { dari: 'rina', price: 250000 });
  for (const bad of [{ amount: made.amount - 1 }, { amount: 250000 }, { time: iso(Date.parse(made.createdAt) - 5 * MIN) }, { time: iso(Date.parse(made.expiresAt) + 25 * 60 * MIN) }]) assert.equal(receive(state, line(made, bad)).result, 'bukan pesanan');
  for (const bad of [null, {}, line(made, { amount: String(made.amount) }), line(made, { amount: made.amount + .5 }), line(made, { time: 'kemarin' }), line(made, { ref: '' })]) assert.equal(receive(state, bad).result, 'tidak terbaca');
  assert.equal(state.invitations.length, before);
  assert.deepEqual(receive(state, line(made)), { ref: line(made).ref, result: 'lunas', code: made.code }); assert.equal(statusOf(made), 'lunas');
  const record = state.invitations.at(-1); assert.equal(record.ownerId, 'm1'); assert.equal(record.draft.templateId, 'truntum'); assert.equal(record.published, null);
  assert.equal(record.fee.amount, 25000); assert.deepEqual(record.fee.payout, { amount: 225000, paidAt: null });
  assert.equal(receive(state, line(made)).result, 'sudah dipakai'); assert.equal(receive(state, line(made, { ref: 'lain' })).result, 'bukan pesanan'); assert.equal(state.invitations.length, before + 1);
  const next = order(state, { phone: '081200000005' }); assert.equal(receive(state, line(next, { ref: line(made).ref })).result, 'sudah dipakai', 'one payment never pays two orders'); assert.equal(next.status, 'menunggu');
});
test('money that arrives after the clock ran out still counts, cancelled orders do not', () => {
  const state = shop(), made = order(state), later = Date.parse(made.expiresAt) + 3 * 60 * MIN; assert.equal(statusOf(made, later), 'habis'); assert.equal(buyerView(state, made, later).qris, undefined);
  assert.equal(receive(state, line(made, { time: iso(later) }), later).result, 'lunas');
  const other = order(state, { phone: '081200000006' }); decide(state, other.id, 'batal'); assert.equal(receive(state, line(other)).result, 'bukan pesanan'); assert.throws(() => decide(state, other.id, 'lunas'), /dibatalkan/);
  const cash = order(state, { phone: '081200000007' }); decide(state, cash.id, 'lunas'); assert.equal(cash.via, 'manual'); assert.equal(state.invitations.at(-1).customerId, 'akun-081200000007', 'the invitation belongs to whoever ordered it'); assert.throws(() => decide(state, cash.id, 'batal'), /lunas/);
});
test('what the admin owes a member and what a member owes the admin stay apart', () => {
  const state = shop(), made = order(state, { dari: 'rina', price: 250000 }); receive(state, line(made)); const id = made.invitationId;
  state.invitations.push({ ...structuredClone(state.invitations.at(-1)), id: 'tunai', fee: { templateId: 'truntum', price: 250000, percent: 10, amount: 25000, at: iso(Date.now()), paidAt: null } });
  assert.deepEqual(totals(feeRows(state, 'm1')), { due: 25000, paid: 25000, sold: 500000, count: 2, owed: 225000, sent: 0 });
  assert.throws(() => settle(state, [id], false), /lewat web/); payOut(state, [id], true); assert.equal(totals(feeRows(state)).owed, 0); assert.equal(totals(feeRows(state)).sent, 225000); payOut(state, [id], false); assert.equal(totals(feeRows(state)).owed, 225000);
  assert.throws(() => payOut(state, ['tunai'], true), /tidak ditemukan/);
});
test('a test order goes the whole way without leaving anything behind', () => {
  const state = shop(), before = state.invitations.length; state.payment.on = false; const made = createTestOrder(state); assert.ok(made.amount > 1000 && made.amount <= 1500);
  assert.equal(receive(state, line(made)).result, 'lunas'); assert.equal(state.invitations.length, before); assert.equal(made.invitationId, null); assert.equal(feeRows(state).length, 0);
});
test('the listener counts as awake for a little over an hour', () => {
  const now = Date.now(), at = { key: {}, issue: '', seenAt: iso(now - 60 * MIN) }; assert.equal(isListening(at, now), true); assert.equal(isListening({ ...at, seenAt: iso(now - 80 * MIN) }, now), false); assert.equal(isListening({ ...at, issue: 'login' }, now), false); assert.equal(isListening({ ...at, key: null }, now), false);
});

test('buying over the network: key, privacy and roles', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'pesanan-')), store = await createStore(directory), env = { ADMIN_USERNAME: 'admin', ADMIN_PASSWORD: 'kata-sandi-uji-panjang' }, api = await createAPI({ store, env, directory });
  const server = createServer(async (req, res) => { try { await api(req, res, new URL(req.url, 'http://x')); } catch (error) { json(res, error.status || 500, { error: error.message }); } });
  await new Promise(done => server.listen(0, '127.0.0.1', done)); const origin = `http://127.0.0.1:${server.address().port}`;
  const ask = async (who, path, method = 'GET', body, headers = {}) => { const answer = await fetch(origin + path, { method, headers: { ...(method === 'GET' ? {} : { origin, 'content-type': 'application/json' }), ...(who ? { cookie: who.cookie, 'x-csrf-token': who.csrf } : {}), ...headers }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: answer.status, cookie: answer.headers.get('set-cookie')?.split(';')[0], body: await answer.json() }; };
  const ok = async (...args) => { const answer = await ask(...args); assert.ok(answer.status < 300, `${args[1]}: ${answer.status} ${answer.body.error}`); return answer.body; };
  const login = async credentials => { const answer = await ask(null, '/api/login', 'POST', credentials); assert.equal(answer.status, 200, answer.body.error); return { cookie: answer.cookie, csrf: answer.body.csrf }; };
  const listen = (key, body, more = {}) => fetch(`${origin}/api/pendengar`, { method: 'POST', headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}), ...more }, body: JSON.stringify(body) }).then(async answer => ({ status: answer.status, body: await answer.json() }));
  try {
    const admin = await login({ username: 'admin', password: env.ADMIN_PASSWORD }), made = await ok(admin, '/api/admin/members', 'POST', { name: 'Rina', code: 'rina', phone: '081311112222', username: 'rina' }), rina = await login(made.credentials);
    await ok(admin, '/api/admin/settings', 'PUT', shopInput(99000, 199000));
    const buy = { templateId: 'lamiang', dari: 'rina', price: 199000 }, entry = await ask(null, '/api/daftar', 'POST', { username: 'budi', password: 'sandi-budi-1', name: 'Budi', phone: '081234567890' }), budi = { cookie: entry.cookie, csrf: entry.body.csrf }; let key;
    await t.test('nothing can be bought before the admin opens it', async () => {
      assert.equal((await ok(null, '/api/catalogue')).pay, false); assert.equal((await ask(budi, '/api/pesanan', 'POST', buy)).status, 409);
      assert.equal((await ask(admin, '/api/admin/payment', 'PUT', { on: true })).status, 400); assert.equal((await ask(admin, '/api/admin/payment', 'PUT', { qris: 'bukan' })).status, 400);
      const { payment } = await ok(admin, '/api/admin/payment', 'PUT', { qris: SAMPLE, on: true, minutes: 30 }); assert.deepEqual(payment.merchant, { name: 'AKSARA CONTOH', city: 'KEDIRI' }); assert.equal((await ok(null, '/api/catalogue')).pay, true);
    });
    await t.test('members and strangers cannot touch the money', async () => {
      for (const [path, method, body] of [['orders', 'PATCH', {}], ['payment', 'GET'], ['payment', 'PUT', {}], ['payment/key', 'POST', {}], ['payment/test', 'POST', {}], ['payouts', 'PATCH', {}]]) { assert.equal((await ask(rina, `/api/admin/${path}`, method, body)).status, 403, path); assert.equal((await ask(null, `/api/admin/${path}`, method, body)).status, 401, path); }
      assert.ok(!JSON.stringify(await ok(rina, '/api/admin/me')).includes('000201'), 'payment settings are no part of what a member reads');
    });
    await t.test('only the key opens the listener door, and a new key closes the old one', async () => {
      assert.equal((await listen('', {})).status, 401); ({ key } = await ok(admin, '/api/admin/payment/key', 'POST', {})); assert.equal((await listen('x'.repeat(43), {})).status, 401);
      assert.ok(!JSON.stringify(await store.read()).includes(key), 'only its fingerprint is stored'); assert.equal((await listen(key, {})).status, 200); assert.equal((await ok(admin, '/api/admin/payment')).payment.listening, true);
      const old = key; ({ key } = await ok(admin, '/api/admin/payment/key', 'POST', {})); assert.equal((await listen(old, {})).status, 401);
      await listen(key, { masalah: 'Login GoBiz berakhir' }); const { payment } = await ok(admin, '/api/admin/payment'); assert.equal(payment.issue, 'Login GoBiz berakhir'); assert.equal(payment.listening, false); await listen(key, {});
    });
    await t.test('order, pay, and everybody sees their own side', async () => {
      assert.equal((await ask(null, '/api/pesanan', 'POST', buy)).status, 401, 'an account comes first'); assert.equal((await ask(rina, '/api/pesanan', 'POST', buy)).status, 403); assert.equal((await ask(budi, '/api/pesanan', 'POST', buy, { origin: 'https://lain.id' })).status, 403);
      const { token } = await ok(budi, '/api/pesanan', 'POST', buy), view = await ok(null, `/api/pesanan/${token}`); assert.equal(view.status, 'menunggu'); assert.equal(view.auto, true); assert.equal(view.seller.name, 'Rina'); assert.equal(qrisFor(SAMPLE, view.amount), view.qris); assert.ok(!/Budi|0812|6281234/.test(JSON.stringify(view)), 'the link shows no buyer details');
      assert.equal((await ask(null, `/api/pesanan/${'a'.repeat(24)}`)).status, 404);
      const time = iso(Date.now()), answer = await listen(key, { mutasi: [{ ref: 'A', amount: 15000, time }, { ref: 'B', amount: view.amount, time }] }); assert.deepEqual(answer.body.results.map(item => item.result), ['bukan pesanan', 'lunas']);
      assert.equal((await listen(key, { mutasi: [{ ref: 'B', amount: view.amount, time }] })).body.results[0].result, 'sudah dipakai'); const paid = await ok(null, `/api/pesanan/${token}`); assert.equal(paid.status, 'lunas'); assert.equal(paid.qris, undefined);
      const { orders } = await ok(rina, '/api/admin/orders'); assert.equal(orders.length, 1); assert.equal(orders[0].buyer.name, 'Budi'); assert.equal(orders[0].waiting, true);
      const [own] = (await ok(rina, '/api/admin/invitations')).invitations; assert.equal(own.order.code, view.code); assert.equal(own.fee.payout.amount, 179100);
      const record = await ok(rina, `/api/admin/invitations/${own.id}`), moved = structuredClone(record); moved.draft.templateId = 'sunset-bloom'; moved.draft.decoration = '/assets/sunset-bloom.webp'; const refused = await ask(rina, `/api/admin/invitations/${own.id}`, 'PUT', moved); assert.equal(refused.status, 403); assert.match(refused.body.error, /sudah dibayar/);
      const live = await ok(rina, `/api/admin/invitations/${own.id}/publish`, 'POST', { revision: record.revision }); assert.equal(live.fee.payout.amount, 179100, 'publishing does not count the sale again'); assert.equal((await ok(rina, '/api/admin/orders')).orders[0].waiting, false);
    });
    await t.test('the member tells where the money goes, the admin sends it', async () => {
      assert.equal((await ask(rina, '/api/admin/me', 'PUT', { bank: { bank: 'BCA', number: 'abc', holder: 'Rina' } })).status, 400); await ok(rina, '/api/admin/me', 'PUT', { bank: { bank: 'BCA', number: '123-456 7890', holder: 'Rina Aulia' } });
      const { members } = await ok(admin, '/api/admin/members'); assert.deepEqual(members[0].bank, { bank: 'BCA', number: '1234567890', holder: 'Rina Aulia' }); assert.equal(members[0].totals.owed, 179100);
      const { fees } = await ok(admin, '/api/admin/fees'); await ok(admin, '/api/admin/payouts', 'PATCH', { ids: [fees[0].id], sent: true }); assert.deepEqual((await ok(rina, '/api/admin/fees')).totals, { due: 0, paid: 19900, sold: 199000, count: 1, owed: 0, sent: 179100 });
      const view = await ok(null, '/api/catalogue?dari=rina'); assert.ok(!JSON.stringify(view).includes('1234567890'));
    });
    await t.test('orders cannot be made without end from one place', async () => { let last; for (let i = 0; i < 21; i++) last = await ask(budi, '/api/pesanan', 'POST', buy); assert.equal(last.status, 429); });
  } finally { await new Promise(done => server.close(done)); await store.close(); await rm(directory, { recursive: true, force: true }); }
});
