// The listener for the VPS against the real website code. GoMerch is played by a small server that answers the way
// its source does: hundredths of a rupiah, 401 for a token that ran out, 502 when GoBiz cannot be reached.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:http';
import { createStore } from '../server/store.mjs';
import { createAPI, json } from '../server/api.mjs';
import { createOrder, newKey, savePayment } from '../server/orders.mjs';
import { SAMPLE } from './contoh-qris.mjs';

const directory = await mkdtemp(join(tmpdir(), 'pendengar-')), HOUR = 3_600_000, folder = resolve(import.meta.dirname, '../tools/pendengar-gopay');
process.env.DATA_PENDENGAR = directory;
const { connect, createListener, LOGIN_OVER, tidy, writeJSON } = await import('../tools/pendengar-gopay/pendengar.mjs');
const listen = async handler => { const server = createServer(handler); await new Promise(done => server.listen(0, '127.0.0.1', done)); return { url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise(done => server.close(done)) }; };
const body = async req => { const parts = []; for await (const part of req) parts.push(part); return JSON.parse(Buffer.concat(parts).toString() || '{}'); };

const gobiz = { good: 'akses-1', refresh: 'segar-1', down: false, hits: [], asked: [], pay(amount, ref, time = Date.now()) { this.hits.unshift({ id: `j-${ref}`, reference_id: ref, amount: amount * 100, time: new Date(time).toISOString(), metadata: { customer: 'rahasia' } }); } };
const gomerch = await listen(async (req, res) => {
  const input = await body(req), fail = (status, error) => json(res, status, { success: false, error }), pair = () => ({ access_token: gobiz.good, refresh_token: gobiz.refresh });
  if (req.headers['x-access-key'] !== 'kunci-lokal') return fail(401, 'access key');
  gobiz.asked.push([req.url, input]);
  if (gobiz.down) return fail(502, 'Tidak dapat menghubungi GoBiz');
  if (req.url === '/api/history') return input.token === gobiz.good ? json(res, 200, { success: true, data: { hits: gobiz.hits.filter(hit => hit.time >= input.startTime), total: gobiz.hits.length } }) : fail(401, 'invalid token');
  if (req.url === '/auth/refresh/token') { if (input.refresh_token !== gobiz.refresh) return fail(401, 'invalid refresh token'); gobiz.good += '+'; gobiz.refresh += '+'; return json(res, 200, { success: true, data: pair() }); }
  if (req.url === '/auth/otp') return json(res, 200, { success: true, data: { data: { otp_token: 'otp-1' } } });
  if (req.url === '/auth/verify') return input.otp === '1234' && input.otp_token === 'otp-1' ? json(res, 200, { success: true, data: pair() }) : fail(400, 'Kode salah');
  fail(404, 'Endpoint tidak ditemukan');
});
const store = await createStore(join(directory, 'situs')), api = await createAPI({ store, env: {}, directory });
let siteDown = false; const site = await listen(async (req, res) => { if (siteDown) return json(res, 503, { error: 'tutup' }); try { await api(req, res, new URL(req.url, 'http://x')); } catch (error) { json(res, error.status || 500, { error: error.message }); } });
const key = await store.change(state => { state.settings.prices = { klasik: 99000, istimewa: 199000 }; savePayment(state, { qris: SAMPLE, on: true }); return newKey(state); });
const order = phone => store.change(state => createOrder(state, { templateId: 'truntum', price: 199000 }, { id: 'akun-' + phone, name: 'Budi', phone })), find = async made => (await store.read()).orders.find(item => item.id === made.id);
test.after(async () => { await gomerch.close(); await site.close(); await store.close(); await rm(directory, { recursive: true, force: true }); });

test('GoBiz amounts become rupiah and nothing about the payer travels on', () => {
  assert.deepEqual(tidy([{ id: 'j', reference_id: 'r', amount: 19912300, time: '2026-12-29T01:00:00Z', metadata: { customer: 'x' } }, { id: 'j2', amount: 150, time: '2026-12-29T01:00:00Z' }, { id: 'j3', amount: -100, time: '2026-12-29T01:00:00Z' }, { id: 'j4', amount: 100, time: 'x' }]), [{ ref: 'r', amount: 199123, time: '2026-12-29T01:00:00Z' }]);
});
test('payments reach their orders through token changes, outages and restarts', async t => {
  let clock = Date.now(), sent = [], seen = {}; const settings = { situs: site.url, kunci: key, jeda: 15 }, log = [], tokens = { access_token: 'akses-1', refresh_token: 'segar-1' }; let disk = tokens;
  const { report } = await import('../tools/pendengar-gopay/pendengar.mjs'), make = (start = seen) => createListener({ settings, gobiz: connect({ gomerch: gomerch.url, accessKey: 'kunci-lokal' }), tokens, seen: start, loadTokens: async () => disk, saveTokens: async () => {}, saveSeen: async value => { seen = structuredClone(value); }, send: (to, data) => { sent.push(data); return report(to, data); }, log: line => log.push(line), now: () => clock }); let round = make();
  await t.test('only the payment with the exact amount counts, and quiet rounds leave the website alone', async () => {
    const made = await order('081200000001'); gobiz.pay(199000, 'bulat'); gobiz.pay(made.amount, 'tepat'); assert.equal(await round(), 15000);
    assert.equal((await find(made)).status, 'lunas'); assert.equal((await find(made)).ref, 'tepat'); assert.ok(log.some(line => line.includes(made.code))); assert.ok(!JSON.stringify(sent).includes('rahasia'));
    sent = []; await round(); await round(); assert.equal(sent.length, 0); clock += 26 * 60_000; await round(); assert.deepEqual(sent, [{ mutasi: [], masalah: '' }], 'a sign of life now and then'); clock = Date.now();
  });
  await t.test('a token that ran out is renewed on the way', async () => {
    gobiz.good = 'akses-2'; const made = await order('081200000002'); gobiz.pay(made.amount, 'dua'); await round(); assert.equal((await find(made)).status, 'lunas'); assert.equal(tokens.access_token, 'akses-2+'); assert.equal(tokens.refresh_token, 'segar-1+');
  });
  await t.test('a payment made while the website was away is sent again later, after a restart too', async () => {
    const made = await order('081200000003'); gobiz.pay(made.amount, 'tiga'); siteDown = true; assert.ok(await round() > 15000); assert.equal(seen.tiga, undefined); siteDown = false; round = make(structuredClone(seen)); await round(); assert.equal((await find(made)).status, 'lunas'); assert.ok(seen.tiga);
  });
  await t.test('GoBiz being away slows down, and is only reported when it lasts', async () => {
    gobiz.down = true; let wait; for (let i = 0; i < 6; i++) wait = await round(); assert.equal(wait, 5 * 60_000); assert.equal((await store.read()).payment.issue, ''); for (let i = 0; i < 16; i++) await round(); assert.match((await store.read()).payment.issue, /tidak bisa dihubungi/); gobiz.down = false; await round(); assert.equal((await store.read()).payment.issue, '');
  });
  await t.test('a login that ended is reported once, for the admin to see', async () => {
    gobiz.good = 'lain'; gobiz.refresh = 'lain'; sent = []; await round(); await round(); assert.equal(sent.length, 1); assert.equal((await store.read()).payment.issue, LOGIN_OVER); disk = { access_token: 'lain', refresh_token: 'lain' }; await round(); assert.equal((await store.read()).payment.issue, '');
  });
  await t.test('once an hour it looks a whole day back', async () => { gobiz.asked = []; clock += 2 * HOUR; await round(); await round(); const [first, second] = gobiz.asked.map(([, input]) => Date.parse(input.startTime)); assert.ok(second - first > 21 * HOUR); });
});
test('the commands on the VPS: website, login, check', async () => {
  const run = (args, answers = []) => new Promise(done => { const child = spawn(process.execPath, args, { cwd: folder, env: { PATH: process.env.PATH, DATA_PENDENGAR: directory, GOMERCH: gomerch.url, ACCESS_KEY: 'kunci-lokal' } }); let out = ''; const next = part => { out += part; if (/: $/.test(out) && answers.length) child.stdin.write(answers.shift() + '\n'); }; child.stdout.on('data', next); child.stderr.on('data', next); child.on('close', code => done({ code, out })); });
  let answer = await run(['pendengar.mjs', 'cek']); assert.equal(answer.code, 1); assert.match(answer.out, /aksara-gopay atur/);
  answer = await run(['atur.mjs', 'situs'], [site.url, 'x'.repeat(43)]); assert.equal(answer.code, 1); assert.match(answer.out, /tidak cocok/);
  answer = await run(['atur.mjs', 'situs'], [site.url, key]); assert.equal(answer.code, 0, answer.out); gobiz.good = 'akses-9'; gobiz.refresh = 'segar-9';
  answer = await run(['atur.mjs', 'masuk'], ['toko@contoh.id', '9999']); assert.equal(answer.code, 1); assert.match(answer.out, /Kode salah/);
  answer = await run(['atur.mjs', 'masuk'], ['0812000', '1234']); assert.equal(answer.code, 0, answer.out); assert.equal((await stat(join(directory, 'gobiz.json'))).mode & 0o777, 0o600); assert.equal((await stat(join(directory, 'pengaturan.json'))).mode & 0o777, 0o600); assert.equal(JSON.parse(await readFile(join(directory, 'gobiz.json'), 'utf8')).refresh_token, 'segar-9');
  answer = await run(['pendengar.mjs', 'cek']); assert.equal(answer.code, 0, answer.out); assert.match(answer.out, /pembayaran masuk/); assert.match(answer.out, /Situs terhubung/); assert.ok(!answer.out.includes('segar-9'));
  await writeJSON('gobiz.json', { access_token: 'habis', refresh_token: 'habis' }); answer = await run(['pendengar.mjs', 'cek']); assert.equal(answer.code, 1); assert.match(answer.out, /aksara-gopay masuk/);
});
