// The three doors to an order: the buyer's page, the office, and the listener on the VPS.
import { AppError } from './schema.mjs';
import { payOut } from './members.mjs';
import { checkCustomer } from './customers.mjs';
import { buyerView, checkKey, createOrder, createTestOrder, decide, heard, newKey, offerFor, orderRows, paymentInfo, receive, savePayment } from './orders.mjs';

export function createOrdersAPI({ store, json, readJSON, throttle, visitor, currentSession }) {
  const TOKEN = /^\/api\/pesanan\/([\w-]{24})$/;

  /** The listener has no browser and no session: its key is the only thing that counts. */
  async function listener(req, res, path, method) {
    if (path !== '/api/pendengar') return false;
    if (method !== 'POST') throw new AppError('Gunakan POST.', 405);
    try { checkKey((await store.light()).payment, req.headers.authorization); }
    catch (error) { throttle(`pendengar:${visitor(req)}`, 30); throw error; }
    const input = await readJSON(req), lines = Array.isArray(input?.mutasi) ? input.mutasi.slice(0, 200) : [];
    const results = await store.change(state => { checkKey(state.payment, req.headers.authorization); heard(state, input?.masalah); return lines.map(line => receive(state, line)); });
    json(res, 200, { results }); return true;
  }
  async function buyer(req, res, path, method, url) {
    if (path === '/api/promo' && method === 'GET') {
      // Few tries, so nobody finds a code by guessing.
      throttle(`promo:${visitor(req)}`, 30); const ask = name => url.searchParams.get(name) || '';
      if (!ask('kode').trim()) throw new AppError('Tulis dulu kode promonya.');
      const { code, off, until, price, now, cut } = offerFor(await store.light(), { templateId: ask('desain'), dari: ask('dari'), kode: ask('kode') });
      json(res, 200, { code, off, until, price, now, cut }); return true;
    }
    if (path === '/api/pesanan' && method === 'POST') {
      throttle(`pesan:${visitor(req)}`, 20);
      const current = await currentSession(req, true, true); if (!current.customerId) throw new AppError('Masuk dengan akun pembeli dulu untuk memesan.', 403);
      const input = await readJSON(req), order = await store.change(state => createOrder(state, input, checkCustomer(state, current)));
      json(res, 201, { token: order.token }); return true;
    }
    const token = TOKEN.exec(path)?.[1]; if (!token || method !== 'GET') return false;
    const state = await store.light(), order = state.orders.find(item => item.token === token);
    if (!order) throw new AppError('Pesanan tidak ditemukan. Pesanan yang tidak dibayar terhapus setelah dua hari.', 404);
    json(res, 200, buyerView(state, order)); return true;
  }
  async function office(req, res, path, method, { admin, memberId, change }) {
    const answer = (status, data) => { json(res, status, data); return true; }, orders = state => ({ orders: orderRows(state, memberId) });
    if (path === '/api/admin/orders' && method === 'GET') { const state = await store.read(); return answer(200, { ...orders(state), ...(admin ? { payment: paymentInfo(state) } : { open: state.payment.on }) }); }
    if (!['/api/admin/orders', '/api/admin/payment', '/api/admin/payment/key', '/api/admin/payment/test', '/api/admin/payouts'].includes(path)) return false;
    if (!admin) throw new AppError('Halaman ini hanya untuk pengelola Aksara Invitation.', 403);
    if (path === '/api/admin/payment' && method === 'GET') return answer(200, { payment: paymentInfo(await store.light()) });
    const input = await readJSON(req);
    if (path === '/api/admin/orders' && method === 'PATCH') return answer(200, await change(state => { decide(state, input.id, input.action); return { ...orders(state), payment: paymentInfo(state) }; }));
    if (path === '/api/admin/payment' && method === 'PUT') return answer(200, await change(state => { savePayment(state, input); return { payment: paymentInfo(state) }; }));
    if (path === '/api/admin/payment/key' && method === 'POST') return answer(201, await change(state => { const key = newKey(state); return { key, payment: paymentInfo(state) }; }));
    if (path === '/api/admin/payment/test' && method === 'POST') return answer(201, { token: (await change(state => createTestOrder(state))).token });
    if (path === '/api/admin/payouts' && method === 'PATCH') { await change(state => payOut(state, input.ids, input.sent)); return answer(200, { ok: true }); }
    return false;
  }
  return { listener, buyer, office };
}
