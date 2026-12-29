import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { createStore } from '../server/store.mjs';
import { createAPI, json } from '../server/api.mjs';
import { angka, hargaKini, potong, rupiah, setelanAwal } from '../src/harga.js';
import { shopInput } from './toko.mjs';
import { shopOf } from '../server/shop.mjs';

test('the struck price is always the normal price, and becomes the real one after the promo', () => {
  const plain = 'floral-reverie', rich = 'truntum', settings = { ...setelanAwal(), ...{ shop: shopInput(99000, 149000) } };
  assert.deepEqual(hargaKini(settings, plain), { now: 99000, normal: 199000 });
  assert.deepEqual(hargaKini(settings, plain, { asks: { [plain]: 150000 } }), { now: 150000, normal: 250000 });
  assert.deepEqual(hargaKini(settings, rich, { asks: { [rich]: 1000 } }), { now: 149000, normal: 249000 }, 'never below the admin');
  assert.deepEqual(hargaKini({ ...settings, strike: 0 }, plain), { now: 99000, normal: null });
  const promo = { ...settings, promoUntil: '2027-01-31' };
  assert.deepEqual(hargaKini(promo, plain, null, '2027-01-31'), { now: 99000, normal: 199000 });
  assert.deepEqual(hargaKini(promo, plain, null, '2027-02-01'), { now: 199000, normal: null });
  assert.equal(hargaKini(setelanAwal(), plain), null); assert.equal(hargaKini(settings, 'custom'), null); assert.equal(hargaKini(settings, 'tidak-ada'), null);
  assert.equal(angka('Rp 149.000'), 149000); assert.equal(angka(' '), null); assert.equal(rupiah(149000), 'Rp149.000');
  assert.deepEqual(potong(149000, 10), { cut: 14900, keep: 134100 });
});

test('members sell, earn and settle inside their own corner', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'aksara-anggota-')), env = { MEDIA_STORAGE: 'local', ADMIN_USERNAME: 'admin', ADMIN_PASSWORD: 'test-admin-password-2026' };
  let store = await createStore(directory), api = await createAPI({ store, env, directory });
  const server = createServer(async (req, res) => { try { await api(req, res, new URL(req.url, 'http://localhost')); } catch (error) { json(res, error.status || 500, { error: error.message }); } });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${server.address().port}`;
  const ask = async (account, path, method = 'GET', body) => {
    const headers = { Origin: base, ...(account ? { Cookie: account.cookie, 'X-CSRF-Token': account.csrf } : {}) }; if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
    const response = await fetch(base + path, { method, headers, ...(body ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}) });
    return { status: response.status, data: await response.json(), headers: response.headers };
  };
  const login = async credentials => { const result = await ask(null, '/api/login', 'POST', credentials); assert.equal(result.status, 200, result.data.error); return { ...result.data, cookie: result.headers.get('set-cookie').split(';')[0] }; };
  const ok = async (...args) => { const result = await ask(...args); assert.ok(result.status < 300, `${args[1]} ${result.data.error}`); return result.data; };
  let admin, rina, dimas, rinaId, dimasId, own;
  try {
    admin = await login({ username: 'admin', password: env.ADMIN_PASSWORD });
    await t.test('the admin opens accounts; the password is shown once and never stored', async () => {
      const made = await ok(admin, '/api/admin/members', 'POST', { name: 'Rina', username: 'rina', code: 'rina', phone: '0812 3456 789' }); rinaId = made.id;
      assert.ok(made.credentials.password.length >= 12); assert.equal(made.members[0].phone, '628123456789'); assert.equal(made.members[0].password, undefined);
      assert.ok(!(await readFile(join(directory, 'store.json'), 'utf8')).includes(made.credentials.password));
      rina = await login(made.credentials); assert.equal(rina.role, 'member');
      const other = await ok(admin, '/api/admin/members', 'POST', { name: 'Dimas', username: 'dimas', code: 'dimas', phone: '081299988877' }); dimasId = other.id; dimas = await login(other.credentials);
      for (const bad of [{ username: 'rina' }, { username: 'ADMIN' }, { username: 'x' }, { username: 'baru', code: 'rina' }, { username: 'baru', code: 'Kode Baru' }, { username: 'baru', phone: '12' }, { username: 'baru', name: ' ' }]) assert.ok([400, 409].includes((await ask(admin, '/api/admin/members', 'POST', { name: 'Baru', username: 'baru', code: 'baru', phone: '081200000000', ...bad })).status), JSON.stringify(bad));
    });
    await t.test('only the admin reaches prices, featured designs, members and the paid mark', async () => {
      for (const [path, method, body] of [['/api/admin/settings'], ['/api/admin/settings', 'PUT', {}], ['/api/admin/members'], ['/api/admin/members', 'POST', {}], [`/api/admin/members/${dimasId}`, 'PUT', {}], [`/api/admin/members/${dimasId}/password`, 'POST', {}], ['/api/admin/fees', 'PATCH', { ids: ['x'], paid: true }]]) assert.equal((await ask(rina, path, method, body)).status, 403, `${method} ${path}`);
      assert.equal((await ask(null, '/api/admin/fees')).status, 401); assert.equal((await ask(admin, '/api/admin/me')).status, 404);
    });
    await t.test('a member sees and changes only the own invitations', async () => {
      const theirs = await ok(dimas, '/api/admin/invitations', 'POST', { templateId: 'truntum' }); own = await ok(rina, '/api/admin/invitations', 'POST', { templateId: 'floral-reverie' });
      const list = (await ok(rina, '/api/admin/invitations')).invitations; assert.deepEqual(list.map(item => item.id), [own.id]); assert.equal(list[0].owner, undefined);
      assert.equal((await ok(admin, '/api/admin/invitations')).invitations.find(item => item.id === own.id).owner, 'Rina');
      for (const [path, method, body] of [['', 'GET'], ['/responses', 'GET'], ['', 'PUT', theirs], ['/publish', 'POST', { revision: theirs.revision }], ['/unpublish', 'POST', { revision: theirs.revision }], ['/access', 'POST', { action: 'reset', revision: theirs.revision }], ['/responses', 'PATCH', { id: 'x', visible: true }]]) assert.equal((await ask(rina, `/api/admin/invitations/${theirs.id}${path}`, method, body)).status, 404, path + method);
      const form = new FormData(); form.append('kind', 'audio'); form.append('file', new Blob([Buffer.from('ID3testaudio')], { type: 'audio/mpeg' }), 'lagu.mp3');
      const { asset } = await ok(rina, '/api/admin/uploads', 'POST', form); own.draft.music.src = asset.url; own.draft.couple[0].name = 'Sari'; own = await ok(rina, `/api/admin/invitations/${own.id}`, 'PUT', own);
      theirs.draft.music.src = asset.url; assert.equal((await ask(dimas, `/api/admin/invitations/${theirs.id}`, 'PUT', theirs)).status, 400, 'files of another member stay out of reach');
      const buyer = await login(own.credentials || (await ok(rina, `/api/admin/invitations/${own.id}/access`, 'POST', { action: 'reset', revision: own.revision })).credentials);
      const seen = await ok(buyer, `/api/editor/invitations/${own.id}`); assert.equal(seen.fee, undefined); assert.equal(seen.ownerId, undefined); assert.equal((await ask(buyer, '/api/editor/me')).status, 403); assert.equal((await ask(buyer, '/api/admin/fees')).status, 403);
      own = await ok(rina, `/api/admin/invitations/${own.id}`);
    });
    await t.test('a sale before there is a price gets its share once the price is known', async () => {
      own = { ...own, ...await ok(rina, `/api/admin/invitations/${own.id}/publish`, 'POST', { revision: own.revision }) };
      let fee = (await ok(admin, '/api/admin/fees')).fees[0]; assert.equal(fee.price, null); assert.equal((await ask(admin, '/api/admin/fees', 'PATCH', { ids: [own.id], paid: true })).status, 400);
      for (const bad of [shopInput(0, 1000), shopInput(1000, 1000, { percent: 60 }), shopInput(99_000_000, 1000), shopInput(1000, 1000, { promoUntil: 'besok' }), {}]) assert.equal((await ask(admin, '/api/admin/settings', 'PUT', bad)).status, 400, JSON.stringify(bad));
      const { settings } = await ok(admin, '/api/admin/settings', 'PUT', shopInput('99.000', '149.000', { strike: '100.000' })); assert.deepEqual([settings.shop.designs['floral-reverie'], settings.shop.designs.truntum], [{ category: 'bunga', price: 99000, hidden: false }, { category: 'adat', price: 149000, hidden: false }]);
      [fee] = (await ok(rina, '/api/admin/fees')).fees; assert.equal(fee.price, 99000); assert.equal(fee.amount, 9900); assert.equal((await ok(dimas, '/api/admin/fees')).fees.length, 0);
    });
    await t.test('own prices never go below the admin; the share follows the price of that day and is counted once', async () => {
      assert.equal((await ask(rina, '/api/admin/me', 'PUT', { asks: { 'floral-reverie': 98999 } })).status, 400);
      const me = await ok(rina, '/api/admin/me', 'PUT', { asks: { 'floral-reverie': 99000, truntum: 200000, priangan: '200.000', custom: 90000, 'tidak-ada': 5 }, phone: '0813-1111-2222' }); assert.deepEqual(me.member.asks, { truntum: 200000, priangan: 200000 }); assert.deepEqual(me.member.above, [{ id: 'truntum', base: 149000, price: 200000 }, { id: 'priangan', base: 149000, price: 200000 }]); assert.equal(me.member.phone, '6281311112222');
      let next = await ok(rina, '/api/admin/invitations', 'POST', { templateId: 'truntum' });
      next = { ...next, ...await ok(rina, `/api/admin/invitations/${next.id}/publish`, 'POST', { revision: next.revision }) }; assert.equal(next.fee.amount, 20000);
      await ok(admin, '/api/admin/settings', 'PUT', shopInput(99000, 300000));
      next = { ...next, ...await ok(rina, `/api/admin/invitations/${next.id}/publish`, 'POST', { revision: next.revision }) }; assert.equal(next.fee.amount, 20000, 'publishing again costs nothing more');
      const record = await ok(rina, `/api/admin/invitations/${next.id}`), moved = structuredClone(record); moved.draft.templateId = 'sunset-bloom'; moved.draft.decoration = '/assets/sunset-bloom.webp'; assert.equal((await ask(rina, `/api/admin/invitations/${next.id}`, 'PUT', moved)).status, 403);
      record.draft.templateId = 'priangan'; assert.equal((await ask(rina, `/api/admin/invitations/${next.id}`, 'PUT', record)).status, 200, 'another design at the same price is fine');
      const paid = await ok(admin, '/api/admin/fees', 'PATCH', { ids: [next.id], paid: true }); assert.deepEqual(paid.totals, { due: 9900, paid: 20000, sold: 299000, count: 2, owed: 0, sent: 0 });
      assert.equal((await ok(admin, '/api/admin/fees', 'PATCH', { ids: [next.id], paid: false })).totals.due, 29900);
      const direct = await ok(admin, '/api/admin/invitations', 'POST', { templateId: 'lamiang' }); await ok(admin, `/api/admin/invitations/${direct.id}/publish`, 'POST', { revision: direct.revision }); assert.equal((await ok(admin, '/api/admin/fees')).fees.length, 2, 'the admin owes nothing');
    });
    await t.test('the public catalogue shows the member behind the link, and nothing private', async () => {
      const main = await ok(null, '/api/catalogue'); assert.equal(main.seller, null); assert.deepEqual(main.designs.truntum, { category: 'adat', price: { now: 300000, normal: 400000 } }); assert.equal(main.featured, null);
      const mine = await ok(null, '/api/catalogue?dari=RINA'); assert.deepEqual(mine.seller, { name: 'Rina', phone: '6281311112222', code: 'rina' }); assert.equal(mine.designs.truntum.price.now, 300000, 'raised with the new floor');
      assert.equal((await ok(null, '/api/catalogue?dari=siapa')).seller, null); assert.ok(!JSON.stringify(mine).includes('username'));
    });
    await t.test('featured designs are checked, ordered and end on their day', async () => {
      const featured = { on: true, title: 'Baru bulan ini', intro: 'Dua desain adat terbaru.', until: '', items: [{ id: 'lamiang', label: 'Baru' }, { id: 'ragi-hotang' }, { id: 'lamiang' }] };
      assert.equal((await ask(admin, '/api/admin/settings', 'PUT', { featured: { ...featured, items: [{ id: 'tidak-ada' }] } })).status, 400); assert.equal((await ask(admin, '/api/admin/settings', 'PUT', { featured: { ...featured, items: [] } })).status, 400);
      const { settings } = await ok(admin, '/api/admin/settings', 'PUT', { featured }); assert.equal(settings.shop.designs['floral-reverie'].price, 99000, 'prices stay as they are');
      assert.deepEqual((await ok(null, '/api/catalogue')).featured.items, [{ id: 'lamiang', label: 'Baru' }, { id: 'ragi-hotang', label: '' }]);
      await ok(admin, '/api/admin/settings', 'PUT', { featured: { ...featured, until: '2020-01-01' } }); assert.equal((await ok(null, '/api/catalogue')).featured, null);
    });
    await t.test('a new password or a switched-off account ends open sessions and the link', async () => {
      const renewed = await ok(admin, `/api/admin/members/${rinaId}/password`, 'POST', {}); assert.equal((await ask(rina, '/api/admin/me')).status, 401); rina = await login(renewed.credentials);
      await ok(admin, `/api/admin/members/${rinaId}`, 'PUT', { name: 'Rina', code: 'rina', phone: '081311112222', enabled: false });
      assert.equal((await ask(rina, '/api/admin/invitations')).status, 401); assert.equal((await ok(rina, '/api/session')).authenticated, false); assert.equal((await ask(null, '/api/login', 'POST', renewed.credentials)).status, 401); assert.equal((await ok(null, '/api/catalogue?dari=rina')).seller, null);
      assert.equal((await ask(null, `/api/invitations/${own.slug}`)).status, 200, 'published invitations stay open for guests');
    });
    await t.test('data from before members existed opens with empty defaults', async () => {
      const path = join(directory, 'store.json'), old = JSON.parse(await readFile(path, 'utf8')); delete old.members; delete old.settings; await writeFile(path, JSON.stringify(old));
      store = await createStore(directory); assert.deepEqual((await store.read()).members, []); assert.deepEqual((await store.read()).settings, { ...setelanAwal(), shop: shopOf({}) });
    });
  } finally { await new Promise(done => server.close(done)); await store.close(); await rm(directory, { recursive: true, force: true }); }
});
