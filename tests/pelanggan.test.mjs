import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { createStore, initialState } from '../server/store.mjs';
import { createAPI, json } from '../server/api.mjs';
import { prepare, register } from '../server/customers.mjs';
import { SAMPLE } from './contoh-qris.mjs';
import { shopInput } from './toko.mjs';

/** A Google of our own: it hands out codes, and tells for a code who signed in. */
function fakeGoogle() {
  const people = new Map(), asked = []; let spoil = {};
  const token = claims => `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.x`;
  return { asked, spoil: value => { spoil = value; }, sign(url, person) { const query = new URL(url).searchParams, code = `kode-${people.size}`; people.set(code, { ...person, nonce: query.get('nonce'), aud: query.get('client_id') }); return `/api/google/kembali?code=${code}&state=${query.get('state')}`; },
    fetcher: async (url, { body }) => { asked.push([url, Object.fromEntries(body)]); const person = people.get(body.get('code')); people.delete(body.get('code')); return person ? Response.json({ id_token: token({ iss: 'https://accounts.google.com', exp: Date.now() / 1000 + 600, email_verified: true, ...person, ...spoil }) }) : Response.json({ error: 'invalid_grant' }, { status: 400 }); } };
}
async function open(t, more = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'pelanggan-')), store = await createStore(directory), env = { MEDIA_STORAGE: 'local', ADMIN_USERNAME: 'Kantor', ADMIN_PASSWORD: 'kata-sandi-uji-panjang', ...more.env }, api = await createAPI({ store, env, directory, google: more.google });
  const server = createServer(async (req, res) => { try { await api(req, res, new URL(req.url, 'http://x')); } catch (error) { json(res, error.status || 500, { error: error.message }); } });
  await new Promise(done => server.listen(0, '127.0.0.1', done)); const origin = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { await new Promise(done => server.close(done)); await store.close(); await rm(directory, { recursive: true, force: true }); });
  const ask = async (who, path, method = 'GET', body) => { const file = body instanceof FormData, answer = await fetch(origin + path, { method, redirect: 'manual', headers: { ...(method === 'GET' ? {} : { origin, ...(file ? {} : { 'content-type': 'application/json' }) }), ...(who ? { cookie: who.cookie, 'x-csrf-token': who.csrf } : {}) }, ...(body ? { body: file ? body : JSON.stringify(body) } : {}) }), text = await answer.text(); let data; try { data = JSON.parse(text); } catch { data = text; } return { status: answer.status, cookies: answer.headers.getSetCookie(), to: answer.headers.get('location'), body: data }; };
  const ok = async (...args) => { const answer = await ask(...args); assert.ok(answer.status < 300, `${args[1]}: ${answer.status} ${answer.body.error}`); return answer.body; };
  const enter = async (path, body) => { const answer = await ask(null, path, 'POST', body); assert.ok(answer.status < 300, answer.body.error); return { cookie: answer.cookies[0].split(';')[0], csrf: answer.body.csrf }; };
  const admin = await enter('/api/login', { username: 'Kantor', password: env.ADMIN_PASSWORD }), member = async (name, phone) => enter('/api/login', (await ok(admin, '/api/admin/members', 'POST', { name, code: name.toLowerCase(), phone, username: name })).credentials);
  const rina = await member('Rina', '081311112222'), dimas = await member('Dimas', '081311113333');
  await ok(admin, '/api/admin/settings', 'PUT', shopInput(99000, 199000, { strike: 0 })); await ok(admin, '/api/admin/payment', 'PUT', { qris: SAMPLE, on: true });
  /** Orders, and the office says the money is in. */
  const buy = async (who, templateId = 'truntum', dari = 'rina') => { const { token } = await ok(who, '/api/pesanan', 'POST', { templateId, dari, price: 199000 }), { code } = await ok(null, `/api/pesanan/${token}`), { orders } = await ok(admin, '/api/admin/orders'); await ok(admin, '/api/admin/orders', 'PATCH', { id: orders.find(order => order.code === code).id, action: 'lunas' }); return store.read().orders.find(order => order.code === code).invitationId; };
  return { store, ask, ok, enter, admin, rina, dimas, buy, origin };
}
const nila = { username: 'Nila.R', password: 'melati-putih', name: 'Nila Rahma', phone: '0812 3456 7890' };

test('an account needs a real name, number, free username and a password that is not a joke', async () => {
  const state = initialState(); state.admin = { username: 'Kantor', password: 'x' };
  for (const [bad, words] of [[{ username: 'ab' }, /Username/], [{ username: 'nila rahma' }, /Username/], [{ username: 'pembeli:1' }, /Username/], [{ password: 'pendek' }, /8 sampai/], [{ password: '12345678' }, /mudah/], [{ password: 'aaaaaaaa' }, /mudah/], [{ username: 'nilarahma', password: 'NilaRahma' }, /mudah/], [{ phone: '12' }, /WhatsApp/], [{ name: ' ' }, /nama/]]) await assert.rejects(prepare({ ...nila, ...bad }), words);
  const made = register(state, await prepare(nila)); assert.equal(made.username, 'nila.r'); assert.equal(made.phone, '6281234567890'); assert.ok(!JSON.stringify(state).includes(nila.password));
  for (const username of ['nila.r', 'kantor']) assert.throws(() => register(state, { ...made, username }), /sudah dipakai/);
  const later = Date.now() + 31 * 86400_000, next = register(state, { ...made, username: 'lain' }, later); assert.deepEqual(state.customers, [next], 'accounts that never ordered are gone after a month');
  state.invitations[0].customerId = next.id; register(state, { ...made, username: 'baru' }, later + 90 * 86400_000); assert.equal(state.customers.length, 2, 'an account with an invitation stays');
});

test('from ordering to publishing without anybody handing out a login', async t => {
  const { store, ask, ok, enter, admin, rina, dimas, buy } = await open(t), me = await enter('/api/daftar', nila); let id, record;
  await t.test('the account opens only what it ordered', async () => {
    const session = await ok(me, '/api/session'); assert.equal(session.role, 'customer'); assert.equal(session.account, true); assert.equal(session.name, 'Nila Rahma'); assert.equal(session.google, false);
    assert.deepEqual((await ok(me, '/api/akun')).invitations, []); assert.equal((await ask(null, '/api/akun')).status, 401); assert.equal((await ask(rina, '/api/akun')).status, 403);
    const { token } = await ok(me, '/api/pesanan', 'POST', { templateId: 'truntum', dari: 'rina', price: 199000 }), [waiting] = (await ok(me, '/api/akun')).orders; assert.equal(waiting.token, token); assert.equal(waiting.seller.name, 'Rina');
    id = await buy(me); const page = await ok(me, '/api/akun'); assert.deepEqual(page.orders, []); assert.equal(page.invitations.length, 1); assert.equal(page.invitations[0].id, id); assert.ok(!/fee|ownerId|percent|179100|password/.test(JSON.stringify(page)));
    assert.equal((await ok(null, `/api/pesanan/${token}`)).own, true); const strange = store.read().invitations[0].id;
    for (const [path, method] of [[`/api/editor/invitations/${strange}`], [`/api/editor/invitations/${strange}`, 'PUT'], [`/api/editor/invitations/${strange}/publish`, 'POST'], [`/api/editor/invitations/${strange}/responses`]]) assert.equal((await ask(me, path, method, method && { revision: 1 })).status, 404, path);
    for (const [path, method] of [['/api/admin/invitations'], [`/api/admin/invitations/${id}`], ['/api/editor/invitations'], ['/api/editor/orders'], ['/api/editor/members'], ['/api/editor/invitations', 'POST'], [`/api/editor/invitations/${id}/access`, 'POST']]) assert.equal((await ask(me, path, method, method && {})).status, 403, path);
  });
  await t.test('the buyer fills in names and link, until guests have seen them', async () => {
    record = await ok(me, `/api/editor/invitations/${id}`); assert.equal(record.buyer, undefined); assert.equal(record.fee, undefined);
    const early = await ask(me, `/api/editor/invitations/${id}/publish`, 'POST', { revision: record.revision }); assert.equal(early.status, 400); assert.match(early.body.error, /nama kedua mempelai/);
    const save = change => { const next = structuredClone(record); change(next); return ask(me, `/api/editor/invitations/${id}`, 'PUT', next); };
    assert.equal((await save(next => { next.draft.templateId = 'hanami'; })).status, 403, 'the design is what was paid for');
    const named = await save(next => { Object.assign(next.draft.couple[0], { name: 'Nila', fullName: 'Nila Rahma' }); Object.assign(next.draft.couple[1], { name: 'Rangga', fullName: 'Rangga Putra' }); next.slug = 'nila-rangga'; }); assert.equal(named.status, 200, named.body.error); record = named.body;
    const form = new FormData(); form.append('kind', 'audio'); form.append('file', new Blob([Buffer.from('ID3testaudio')], { type: 'audio/mpeg' }), 'lagu.mp3'); const { asset } = await ok(me, '/api/editor/uploads', 'POST', form); assert.ok(asset.invitationId.startsWith('pembeli:'));
    record = (await save(next => { next.draft.music.src = asset.url; })).body; assert.equal(record.draft.music.src, asset.url);
    const live = await ok(me, `/api/editor/invitations/${id}/publish`, 'POST', { revision: record.revision }); assert.equal(live.fee, undefined); assert.equal(live.ownerId, undefined); assert.equal((await ok(null, '/api/invitations/nila-rangga')).couple[1].name, 'Rangga');
    record = await ok(me, `/api/editor/invitations/${id}`); const swapped = await save(next => { next.draft.couple[0].name = 'Sari'; }); assert.equal(swapped.status, 403); assert.match(swapped.body.error, /setelah terbit/); assert.equal((await save(next => { next.draft.location = 'Kediri'; })).status, 200);
    const down = async action => { record = await ok(me, `/api/editor/invitations/${id}`); await ok(me, `/api/editor/invitations/${id}/${action}`, 'POST', { revision: record.revision }); record = await ok(me, `/api/editor/invitations/${id}`); };
    await down('unpublish'); assert.equal((await save(next => { next.draft.couple[0].name = 'Sari'; })).status, 403, 'taking it offline does not make it another wedding'); assert.equal((await save(next => { next.slug = 'sari-rangga'; })).status, 403); await down('publish');
  });
  await t.test('the seller sees who it is, and helps when the password is forgotten', async () => {
    const seen = await ok(rina, `/api/admin/invitations/${id}`); assert.deepEqual(seen.buyer, { name: 'Nila Rahma', phone: '6281234567890', username: 'nila.r', email: '', enabled: true }); assert.ok(!/"password"/.test(JSON.stringify(seen)));
    const reset = await ok(rina, `/api/admin/invitations/${id}/access`, 'POST', { action: 'reset', revision: seen.revision }); assert.equal(reset.credentials.username, 'nila.r'); assert.equal((await ask(me, '/api/akun')).status, 401, 'open sessions end'); assert.equal(reset.record.access, null);
    const again = await enter('/api/login', { ...reset.credentials, username: 'NILA.R' }); assert.equal((await ask(null, '/api/login', 'POST', nila)).status, 401);
    const changed = await ask(again, '/api/akun', 'PUT', { current: reset.credentials.password, password: 'melati-merah' }); assert.equal(changed.status, 200); assert.equal((await ask(again, '/api/akun')).status, 401); const now = { cookie: changed.cookies[0].split(';')[0], csrf: changed.body.csrf }; assert.equal((await ask(now, '/api/akun', 'PUT', { current: 'salah', password: 'melati-biru' })).status, 400);
    assert.equal((await ok(now, '/api/akun', 'PUT', { name: 'Nila R.', phone: '081200001111' })).account.phone, '6281200001111');
    await buy(now, 'hanami', 'dimas'); const mine = await ok(rina, `/api/admin/invitations/${id}`), refused = await ask(rina, `/api/admin/invitations/${id}/access`, 'POST', { action: 'reset', revision: mine.revision }); assert.equal(refused.status, 403, 'one member cannot open what another one sold'); assert.equal((await ask(dimas, `/api/admin/invitations/${id}`)).status, 404);
    await ok(admin, `/api/admin/invitations/${id}/access`, 'POST', { action: 'revoke', revision: mine.revision }); assert.equal((await ask(now, '/api/akun')).status, 401); assert.equal((await ask(null, '/api/login', 'POST', { username: 'nila.r', password: 'melati-merah' })).status, 401);
  });
  await t.test('nobody makes accounts without end from one place', async () => { let last; for (let i = 0; i < 13; i++) last = await ask(null, '/api/daftar', 'POST', { ...nila, username: `orang${i}`, password: 'x' }); assert.equal(last.status, 429); });
});

test('Google signs a buyer in, and only the buyer who asked', async t => {
  const google = fakeGoogle(), { ask, ok, store, buy, rina } = await open(t, { env: { GOOGLE_CLIENT_ID: 'contoh.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'rahasia-uji' }, google }), person = { sub: '1098', email: 'nila@contoh.id', name: 'Nila Rahma' };
  const start = async ke => { const answer = await ask(null, `/api/google?ke=${encodeURIComponent(ke)}`); assert.equal(answer.status, 302); return { url: answer.to, cookie: answer.cookies[0].split(';')[0], raw: answer.cookies[0] }; };
  const target = page => /url=([^"]+)"/.exec(page)[1].replaceAll('&amp;', '&'), session = answer => answer.cookies.find(value => value.startsWith('undangan_session='))?.split(';')[0]; let mine;
  await t.test('there and back again', async () => {
    assert.equal((await ok(null, '/api/session')).google, true); const go = await start('/pesan/truntum?dari=rina'), query = new URL(go.url).searchParams; assert.ok(go.url.startsWith('https://accounts.google.com/o/oauth2/v2/auth?')); assert.equal(query.get('scope'), 'openid email profile'); assert.ok(query.get('redirect_uri').endsWith('/api/google/kembali')); assert.match(go.raw, /HttpOnly; SameSite=Lax/); assert.ok(!go.url.includes('rahasia'));
    const back = await ask({ cookie: go.cookie }, google.sign(go.url, person)); assert.equal(back.status, 200); assert.equal(target(back.body), '/pesan/truntum?dari=rina'); assert.equal(google.asked[0][0], 'https://oauth2.googleapis.com/token'); assert.equal(google.asked[0][1].client_secret, 'rahasia-uji');
    mine = { cookie: session(back) }; mine.csrf = (await ok(mine, '/api/session')).csrf; const { account } = await ok(mine, '/api/akun'); assert.deepEqual(account, { name: 'Nila Rahma', phone: '', username: null, email: 'nila@contoh.id' });
    assert.equal((await ask(mine, '/api/pesanan', 'POST', { templateId: 'truntum', dari: 'rina', price: 199000 })).status, 400, 'Google does not know the WhatsApp number'); await ok(mine, '/api/akun', 'PUT', { phone: '081234567890' }); await buy(mine);
    const again = await start('/masuk'), second = await ask({ cookie: again.cookie }, google.sign(again.url, { ...person, email: 'baru@contoh.id' })); assert.equal(store.read().customers.length, 1, 'the same person, also with another address'); assert.equal((await ok({ cookie: session(second) }, '/api/akun')).account.email, 'baru@contoh.id');
  });
  await t.test('nothing else gets through', async () => {
    const before = store.read().customers.length, fails = async (answer, why) => { assert.equal(session(answer), undefined); assert.ok(target(answer.body).endsWith(`google=${why}`), target(answer.body)); assert.equal(store.read().customers.length, before); };
    const go = await start('/masuk'); await fails(await ask(null, google.sign(go.url, person)), 'ulang'); const other = await start('/masuk'); await fails(await ask({ cookie: other.cookie }, google.sign(go.url, person)), 'ulang');
    await fails(await ask({ cookie: go.cookie }, `/api/google/kembali?error=access_denied&state=${new URL(go.url).searchParams.get('state')}`), 'batal'); await fails(await ask({ cookie: go.cookie }, `/api/google/kembali?code=palsu&state=${new URL(go.url).searchParams.get('state')}`), 'gagal');
    for (const wrong of [{ aud: 'lain' }, { iss: 'https://jahat.id' }, { exp: 1 }, { nonce: createHash('sha256').update('x').digest('hex') }, { sub: '' }]) { const next = await start('/pesan/hanami'); google.spoil(wrong); await fails(await ask({ cookie: next.cookie }, google.sign(next.url, { ...person, sub: '7' })), 'gagal'); google.spoil({}); }
    for (const ke of ['https://jahat.id', '//jahat.id', '/pesan/x"><script>', '/admin']) { const next = await start(ke), back = await ask({ cookie: next.cookie }, google.sign(next.url, person)); assert.equal(target(back.body), '/masuk', ke); }
  });
  await t.test('losing the Google account does not lose the invitation', async () => { const [own] = (await ok(rina, '/api/admin/invitations')).invitations, { credentials } = await ok(rina, `/api/admin/invitations/${own.id}/access`, 'POST', { action: 'reset', revision: own.revision }), answer = await ask(null, '/api/login', 'POST', credentials); assert.equal(answer.status, 200); assert.match(credentials.username, /^nila\d{3}$/); });
});
test('without both keys there is no Google', async t => { const { ask } = await open(t, { env: { GOOGLE_CLIENT_ID: 'x' } }); assert.equal((await ask(null, '/api/google')).status, 404); });
