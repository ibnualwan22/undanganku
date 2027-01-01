import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { createStore } from '../server/store.mjs';
import { createAPI, json } from '../server/api.mjs';
import { buildDefaultDemo } from '../src/demo-defaults.js';
import { availableTemplates, exclusiveTemplates } from '../src/templates.js';
import { SAMPLE } from './contoh-qris.mjs';
import { shopInput } from './toko.mjs';

test('every ready and exclusive template builds a clean default demo in Node without DOM globals', async () => {
  for (const tpl of [...availableTemplates, ...exclusiveTemplates]) {
    const demo = await buildDefaultDemo(tpl.id);
    assert.equal(demo.templateId, tpl.id);
    assert.equal(demo.demo, true);
    assert.equal(demo.couple.length, 2);
    assert.ok(demo.events.length >= 1);
  }
});

test('dashboards, manual/free billing, direct delete, template editor, user CRUD and flexible revenue sharing', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'aksara-fitur-'));
  const store = await createStore(directory);
  const env = { MEDIA_STORAGE: 'local', ADMIN_USERNAME: 'admin', ADMIN_PASSWORD: 'kata-sandi-uji-panjang' };
  const api = await createAPI({ store, env, directory });
  const server = createServer(async (req, res) => {
    try { await api(req, res, new URL(req.url, 'http://localhost')); }
    catch (error) { json(res, error.status || 500, { error: error.message }); }
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    await new Promise(done => server.close(done));
    await store.close();
    await rm(directory, { recursive: true, force: true });
  });

  const ask = async (who, path, method = 'GET', body) => {
    const file = body instanceof FormData;
    const headers = {
      ...(method === 'GET' ? {} : { origin, ...(file ? {} : { 'content-type': 'application/json' }) }),
      ...(who ? { cookie: who.cookie, 'x-csrf-token': who.csrf } : {}),
    };
    const answer = await fetch(origin + path, { method, headers, ...(body ? { body: file ? body : JSON.stringify(body) } : {}) });
    return { status: answer.status, cookie: answer.headers.get('set-cookie')?.split(';')[0], data: await answer.json() };
  };
  const ok = async (...args) => { const res = await ask(...args); assert.ok(res.status < 300, `${args[1]}: ${res.status} ${res.data.error}`); return res.data; };
  const login = async credentials => {
    const res = await ask(null, '/api/login', 'POST', credentials);
    assert.equal(res.status, 200, res.data.error);
    return { ...res.data, cookie: res.cookie };
  };

  const admin = await login({ username: 'admin', password: env.ADMIN_PASSWORD });
  await ok(admin, '/api/admin/settings', 'PUT', shopInput(100000, 200000, { strike: 0 }));
  await ok(admin, '/api/admin/payment', 'PUT', { qris: SAMPLE, on: true });

  let rina, rinaId, budi, budiId, webInvId, waInvId, adminPaidInvId, adminFreeInvId;

  await t.test('user CRUD: admin creates member and buyer with friendly username, updates, resets password and lists all', async () => {
    const madeMember = await ok(admin, '/api/admin/users', 'POST', { kind: 'member', name: 'Rina Lestari', code: 'rina', phone: '081311112222', username: 'rina' });
    rinaId = madeMember.id;
    rina = await login(madeMember.credentials);

    // Auto-generated buyer username: nama + 3 digits (e.g. budi482)
    const madeBuyer = await ok(admin, '/api/admin/users', 'POST', { kind: 'customer', name: 'Budi Santoso', phone: '081234567890' });
    budiId = madeBuyer.id;
    assert.match(madeBuyer.credentials.username, /^budi\d{3}$/);
    budi = await login(madeBuyer.credentials);
    assert.equal(budi.role, 'customer');

    // Member cannot access /api/admin/users
    assert.equal((await ask(rina, '/api/admin/users')).status, 403);

    // Admin sees both member and buyer in unified user list
    const { users } = await ok(admin, '/api/admin/users');
    assert.ok(users.some(u => u.kind === 'member' && u.username === 'rina'));
    assert.ok(users.some(u => u.kind === 'customer' && u.username === madeBuyer.credentials.username));

    // Admin updates buyer username -> old session invalidates
    const updated = await ok(admin, `/api/admin/users/customer/${budiId}`, 'PUT', { name: 'Budi S.', phone: '081234567890', username: 'budi777', enabled: true });
    assert.ok(updated.users.some(u => u.id === budiId && u.username === 'budi777'));
    assert.equal((await ask(budi, '/api/akun')).status, 401);
    const reset = await ok(admin, `/api/admin/users/customer/${budiId}/password`, 'POST', {});
    assert.equal(reset.credentials.username, 'budi777');
    budi = await login(reset.credentials);
  });

  await t.test('bagi hasil: editable transfer/setoran syncs member share; earned only grows when marked lunas and combines direct admin sales', async () => {
    // 1) Web order via Rina (Rp200.000 -> default 10%: admin 20.000, payout to Rina 180.000)
    const { token } = await ok(budi, '/api/pesanan', 'POST', { templateId: 'truntum', dari: 'rina', price: 200000 });
    const { code } = await ok(null, `/api/pesanan/${token}`);
    const { orders } = await ok(admin, '/api/admin/orders');
    await ok(admin, '/api/admin/orders', 'PATCH', { id: orders.find(o => o.code === code).id, action: 'lunas' });
    webInvId = store.read().orders.find(o => o.code === code).invitationId;

    // Before marking payout sent (lunas), admin earned MUST still be 0!
    let feesAdmin = await ok(admin, '/api/admin/fees');
    assert.equal(feesAdmin.earned, 0, 'web member sale does not add to earned until payout is marked lunas');
    assert.equal(feesAdmin.totals.owed, 180000);

    // Admin gives Rina extra: edits transfer amount from 180.000 to 190.000
    feesAdmin = await ok(admin, '/api/admin/fees/amount', 'PATCH', { id: webInvId, amount: 190000 });
    const webFee = feesAdmin.fees.find(f => f.id === webInvId);
    assert.equal(webFee.payout.amount, 190000);
    assert.equal(webFee.memberKeep, 190000);
    assert.equal(webFee.amount, 10000, 'admin cut adjusts automatically to 200.000 - 190.000');
    assert.equal(feesAdmin.earned, 0, 'still 0 before marking payout lunas');

    // Member sees updated share immediately
    const rinaFees = await ok(rina, '/api/admin/fees');
    assert.equal(rinaFees.totals.owed, 190000);
    assert.equal(rinaFees.earned, undefined, 'member never sees admin earned');

    // Admin marks transfer as sent (lunas) -> admin earned increases by 10.000!
    await ok(admin, '/api/admin/payouts', 'PATCH', { ids: [webInvId], sent: true });
    feesAdmin = await ok(admin, '/api/admin/fees');
    assert.equal(feesAdmin.earned, 10000);

    // 2) Direct WA sale by Rina (Rp200.000 -> default setoran 20.000, memberKeep 180.000)
    const waInv = await ok(rina, '/api/admin/invitations', 'POST', { templateId: 'priangan' });
    waInvId = waInv.id;
    assert.match(waInv.credentials.username, /^pembeli\d{3}$/, 'new manual invitation gets friendly username');
    await ok(rina, `/api/admin/invitations/${waInvId}/publish`, 'POST', { revision: waInv.revision });
    // Admin reduces Rina's setoran from 20.000 to 12.000 -> Rina's net share rises to 188.000
    feesAdmin = await ok(admin, '/api/admin/fees/amount', 'PATCH', { id: waInvId, amount: 12000 });
    const waFee = feesAdmin.fees.find(f => f.id === waInvId);
    assert.equal(waFee.amount, 12000);
    assert.equal(waFee.memberKeep, 188000);
    assert.equal(feesAdmin.earned, 10000, 'unsettled WA setoran not yet counted in earned');

    // Mark WA setoran as paid (lunas) -> earned becomes 10.000 + 12.000 = 22.000
    feesAdmin = await ok(admin, '/api/admin/fees', 'PATCH', { ids: [waInvId], paid: true });
    assert.equal(feesAdmin.earned, 22000);

    // 3) Direct Admin web sale (Rp100.000) -> combined into earned: 22.000 + 100.000 = 122.000
    const directBuy = await ok(budi, '/api/pesanan', 'POST', { templateId: 'floral-reverie', price: 100000 });
    const directView = await ok(null, `/api/pesanan/${directBuy.token}`);
    const latestOrders = (await ok(admin, '/api/admin/orders')).orders;
    await ok(admin, '/api/admin/orders', 'PATCH', { id: latestOrders.find(o => o.code === directView.code).id, action: 'lunas' });
    feesAdmin = await ok(admin, '/api/admin/fees');
    assert.equal(feesAdmin.earned, 122000);

    // 4) Admin manual paid invitation (+Rp150.000) & Admin free invitation (Rp0)
    const manualPaid = await ok(admin, '/api/admin/invitations', 'POST', { templateId: 'truntum', buyerName: 'Siti Aminah' });
    adminPaidInvId = manualPaid.id;
    assert.match(manualPaid.credentials.username, /^siti\d{3}$/);
    await ok(admin, `/api/admin/invitations/${adminPaidInvId}/billing`, 'PATCH', { free: false, amount: 150000, paid: true });

    const manualFree = await ok(admin, '/api/admin/invitations', 'POST', { templateId: 'hanami' });
    adminFreeInvId = manualFree.id;
    await ok(admin, `/api/admin/invitations/${adminFreeInvId}/billing`, 'PATCH', { free: true });

    // Member cannot set billing
    assert.equal((await ask(rina, `/api/admin/invitations/${waInvId}/billing`, 'PATCH', { free: true })).status, 403);

    feesAdmin = await ok(admin, '/api/admin/fees');
    assert.equal(feesAdmin.earned, 272000, '10.000 + 12.000 + 100.000 + 150.000 + 0 (free)');
  });

  await t.test('dashboards for admin, member, and buyer (account + per-invitation access)', async () => {
    // Publish adminPaidInvId and add RSVP responses so buyer dashboard shows real counts
    const rec = await ok(admin, `/api/admin/invitations/${adminPaidInvId}`);
    rec.draft.couple[0].name = 'Siti';
    rec.draft.couple[1].name = 'Andi';
    const saved = await ok(admin, `/api/admin/invitations/${adminPaidInvId}`, 'PUT', rec);
    await ok(admin, `/api/admin/invitations/${adminPaidInvId}/publish`, 'POST', { revision: saved.revision });
    await ok(null, `/api/invitations/${saved.slug}/rsvp`, 'POST', { submissionId: randomUUID(), name: 'Tamu A', attendance: 'yes', guests: 3, message: 'Selamat menempuh hidup baru!', website: '' });
    await ok(null, `/api/invitations/${saved.slug}/rsvp`, 'POST', { submissionId: randomUUID(), name: 'Tamu B', attendance: 'no', guests: 0, message: 'Maaf belum bisa hadir', website: '' });

    const adminDash = await ok(admin, '/api/admin/dashboard');
    assert.equal(adminDash.revenue.total, 272000);
    assert.ok(adminDash.counts.total >= 5);
    assert.ok(adminDash.counts.published >= 2);
    assert.equal(adminDash.topTemplates[0].id, 'truntum');
    const sumMonths = Object.values(adminDash.revenue.monthlyByYear).flat().reduce((a, b) => a + b, 0);
    assert.equal(sumMonths, 272000);

    const rinaDash = await ok(rina, '/api/admin/dashboard');
    assert.equal(rinaDash.counts.total, 2);
    assert.equal(rinaDash.revenue.total, 190000 + 188000);
    assert.ok(rinaDash.topTemplates.length >= 2);

    // Account buyer dashboard
    const budiDash = await ok(budi, '/api/editor/dashboard');
    assert.equal(budiDash.hasAccount, true);
    assert.equal(budiDash.invitations.length, 2);

    // Per-invitation access buyer dashboard
    const accessReset = await ok(admin, `/api/admin/invitations/${adminPaidInvId}/access`, 'POST', { action: 'reset', revision: saved.revision + 1 });
    const singleBuyer = await login(accessReset.credentials);
    const singleDash = await ok(singleBuyer, '/api/editor/dashboard');
    assert.equal(singleDash.hasAccount, false);
    assert.equal(singleDash.rsvp.yes, 1);
    assert.equal(singleDash.rsvp.attendingGuests, 3);
    assert.equal(singleDash.rsvp.no, 1);
    assert.equal(singleDash.rsvp.wishes, 2);
    assert.equal(singleDash.recentWishes.length, 2);
  });

  await t.test('direct unpublish & delete invitation (admin-only) preserves paid web order history', async () => {
    // Non-admin cannot delete invitations
    assert.equal((await ask(rina, `/api/admin/invitations/${waInvId}`, 'DELETE')).status, 403);
    assert.equal((await ask(budi, `/api/editor/invitations/${webInvId}`, 'DELETE')).status, 403);

    // Admin deletes a published invitation directly
    const publishedRec = await ok(admin, `/api/admin/invitations/${adminPaidInvId}`);
    assert.ok(publishedRec.published);
    await ok(admin, `/api/admin/invitations/${adminPaidInvId}`, 'DELETE');
    assert.equal((await ask(null, `/api/invitations/${publishedRec.slug}`)).status, 404);

    // Deleting an invitation linked to a direct web order keeps the paid order intact in revenue
    const directOrder = store.read().orders.find(o => !o.ownerId && o.status === 'lunas');
    assert.ok(directOrder?.invitationId);
    await ok(admin, `/api/admin/invitations/${directOrder.invitationId}`, 'DELETE');
    const afterDelete = await ok(admin, '/api/admin/dashboard');
    // 272.000 - 150.000 (deleted manual paid inv) = 122.000 (direct web order Rp100.000 still counted!)
    assert.equal(afterDelete.revenue.total, 122000);
  });

  await t.test('template editor: edit /demo content, custom thumbnail with default fallback, and full reset', async () => {
    // Member forbidden
    assert.equal((await ask(rina, '/api/admin/templates/truntum')).status, 403);

    // Admin reads default truntum template (includes truntum-contoh.js assets)
    const initial = await ok(admin, '/api/admin/templates/truntum');
    assert.equal(initial.templateId, 'truntum');
    assert.equal(initial.cover, '');
    assert.equal(initial.defaultCover, '/assets/katalog/truntum.webp');
    assert.ok(initial.draft.gallery.some(g => g.src.includes('/assets/truntum/foto/')));

    // Upload a custom cover image
    const form = new FormData();
    form.append('kind', 'image');
    form.append('file', new Blob([await readFile(new URL('../public/assets/wedding-garden.jpg', import.meta.url))], { type: 'image/jpeg' }), 'cover.jpg');
    const { asset } = await ok(admin, '/api/admin/uploads', 'POST', form);

    // Save customized template text, wishes, custom thumbnail & short description
    const edited = structuredClone(initial.draft);
    edited.couple[0].name = 'Dewi';
    edited.couple[1].name = 'Baskara';
    edited.quote = 'Kutipan contoh baru untuk Truntum.';
    edited.sampleWishes = [{ name: 'Pak RT', message: 'Selamat berbahagia!' }];
    const saved = await ok(admin, '/api/admin/templates/truntum', 'PUT', { cover: asset.url, short: 'Batik tulis hangat custom.', draft: edited });
    assert.equal(saved.cover, asset.url);
    assert.equal(saved.short, 'Batik tulis hangat custom.');
    assert.equal(saved.customized, true);

    // Public endpoints serve overrides
    const pubTpl = await ok(null, '/api/templates/truntum');
    assert.equal(pubTpl.demo.couple[0].name, 'Dewi');
    assert.equal(pubTpl.demo.quote, 'Kutipan contoh baru untuk Truntum.');
    assert.deepEqual(pubTpl.demo.sampleWishes, [{ name: 'Pak RT', message: 'Selamat berbahagia!' }]);
    const cat = await ok(null, '/api/catalogue');
    assert.equal(cat.designs.truntum.cover, asset.url);
    assert.equal(cat.designs.truntum.short, 'Batik tulis hangat custom.');

    // Resetting cover back to '' falls back to default without touching custom demo content
    const backCover = await ok(admin, '/api/admin/templates/truntum', 'PUT', { cover: '' });
    assert.equal(backCover.cover, '');
    assert.equal((await ok(null, '/api/catalogue')).designs.truntum.cover, undefined);
    assert.equal((await ok(null, '/api/templates/truntum')).demo.couple[0].name, 'Dewi');

    // Full reset restores default
    const reset = await ok(admin, '/api/admin/templates/truntum', 'DELETE');
    assert.equal(reset.customized, false);
    assert.equal((await ok(null, '/api/templates/truntum')).demo, null);
  });

  await t.test('user CRUD delete revokes sessions cleanly', async () => {
    await ok(admin, `/api/admin/users/customer/${budiId}`, 'DELETE');
    assert.equal((await ask(budi, '/api/akun')).status, 401);
    await ok(admin, `/api/admin/users/member/${rinaId}`, 'DELETE');
    assert.equal((await ask(rina, '/api/admin/me')).status, 401);
  });
});
