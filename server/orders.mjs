// Orders paid on the site. The buyer pays the price plus a few rupiah; those few rupiah are how the payment is
// recognised in the merchant's history. Who recognises it does not matter here: the listener on the VPS now, a
// payment gateway later. Both end in pay().
import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { AppError } from './schema.mjs';
import { blankRecord } from './store.mjs';
import { onSale, promoFor, promoOffer } from './shop.mjs';
import { hargaDasar, hargaKini, potong } from '../src/harga.js';
import { qrisFor, readQris } from '../src/qris.js';
import { availableTemplates, CUSTOM } from '../src/templates.js';

const MINUTE = 60_000, DAY = 24 * 60 * MINUTE;
/** An amount stays reserved this long after its order has run out, so money that arrives late still finds its order. */
const LATE = DAY;
const CODES = 500, MAX_OPEN = 300, MAX_PER_BUYER = 3, TEST_PRICE = 1000;
/** The listener reports at least every half hour. After this long without a word nobody is confirming payments. */
const SILENT = 70 * MINUTE;
const letters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const text = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
export const story = value => String(value ?? '').replace(/\r/g, '').trim().slice(0, 3000);
const digest = value => createHash('sha256').update(value).digest();
const ms = iso => Date.parse(iso);

export const isOpen = state => state.payment.on && Boolean(state.payment.qris);
/** True while payments are confirmed without anybody looking. */
export const isListening = (payment, now = Date.now()) => Boolean(payment.key && payment.seenAt && !payment.issue && now - ms(payment.seenAt) < SILENT);
// Cancelled orders hold on to theirs as well: whoever still pays one must not settle the order of somebody else.
const holds = (order, now) => now <= ms(order.status === 'lunas' ? order.paidAt : order.expiresAt) + LATE;
export const statusOf = (order, now = Date.now()) => order.status === 'menunggu' && now > ms(order.expiresAt) ? 'habis' : order.status;

function place(state, order, now) {
  // Unpaid orders carry a name and a phone number. Nobody needs those once the money can no longer arrive.
  state.orders = state.orders.filter(item => item.status === 'lunas' || now <= ms(item.expiresAt) + 2 * LATE);
  const taken = new Set(state.orders.filter(item => holds(item, now)).map(item => item.amount)), free = [];
  for (let extra = 1; extra <= CODES; extra++) if (!taken.has(order.price + extra)) free.push(order.price + extra);
  if (!free.length) throw new AppError('Pesanan sedang penuh. Coba lagi nanti, atau pesan lewat WhatsApp.', 409);
  let code; do code = 'AKS-' + Array.from({ length: 5 }, () => letters[randomInt(letters.length)]).join(''); while (state.orders.some(item => item.code === code));
  const made = { id: randomUUID(), code, token: randomBytes(18).toString('base64url'), ...order, amount: free[randomInt(free.length)], percent: state.settings.percent, status: 'menunggu', createdAt: new Date(now).toISOString(), expiresAt: new Date(now + state.payment.minutes * MINUTE).toISOString(), paidAt: null, ref: null, via: null, invitationId: null };
  state.orders.push(made);
  return made;
}
/** What is on offer to this visitor: the design, whose catalogue it is and what it costs after a promo code. */
export function offerFor(state, input) {
  const offer = onSale(state.settings, input?.templateId); if (!offer) throw new AppError('Desain ini sedang tidak ditawarkan. Pilih yang lain dari katalog.', 404);
  const member = state.members.find(item => item.enabled && item.code === text(input.dari, 40).toLowerCase()) || null, full = hargaKini(state.settings, offer.id, member)?.now;
  if (!full) throw new AppError('Harga desain ini belum ditentukan. Silakan tanya lewat WhatsApp.', 409);
  const promo = input.kode ? promoFor(state, input.kode, member) : null;
  return { offer, member, promo, ...(promo ? promoOffer(promo, full) : { price: full, now: full, cut: 0 }) };
}
export function createOrder(state, input, customer, now = Date.now()) {
  if (!isOpen(state)) throw new AppError('Pembayaran di web sedang tutup. Silakan pesan lewat WhatsApp.', 409);
  const { offer, member, promo, price: normal, now: price, cut } = offerFor(state, input), made = offer.id === CUSTOM.id, brief = made ? story(input.cerita) : '';
  // The price may have changed while the page was open. The buyer agrees to a price, not to a surprise.
  if (input.price !== price) throw new AppError('Harganya baru saja berubah. Muat ulang halaman untuk melihat harga terbaru.', 409);
  if (made && brief.length < 10) throw new AppError('Ceritakan dulu undangan yang kamu mau, supaya bisa mulai kami kerjakan.');
  const { name, phone } = customer; if (name.length < 2 || !phone) throw new AppError('Lengkapi nama dan nomor WhatsApp-mu dulu.');
  const waiting = state.orders.filter(item => !item.test && statusOf(item, now) === 'menunggu'), mine = waiting.filter(item => item.customerId === customer.id);
  // Going back and ordering the same again returns to the order that still waits, as long as there is time to pay it.
  const again = mine.find(item => item.templateId === offer.id && item.ownerId === (member?.id || null) && item.price === price && item.promo?.code === promo?.code && ms(item.expiresAt) - now > 5 * MINUTE); if (again) { if (made) again.brief = brief; return again; }
  if (mine.length >= MAX_PER_BUYER) throw new AppError('Kamu masih punya pesanan yang belum dibayar. Selesaikan dulu dari halaman Undanganku, atau tunggu sampai waktunya habis.', 409);
  if (waiting.length >= MAX_OPEN || state.invitations?.length + waiting.length >= 1000) throw new AppError('Pesanan sedang penuh. Silakan pesan lewat WhatsApp.', 409);
  return place(state, { templateId: offer.id, ownerId: member?.id || null, customerId: customer.id, buyer: { name, phone }, price, ...(promo ? { promo: { id: promo.id, code: promo.code, normal, cut } } : {}), ...(made ? { brief } : {}) }, now);
}
/** A small real payment to see whether everything is connected. It makes no invitation and counts nowhere. */
export function createTestOrder(state, now = Date.now()) {
  if (!state.payment.qris) throw new AppError('Unggah QRIS dulu.');
  return place(state, { test: true, templateId: 'truntum', ownerId: null, buyer: { name: 'Uji coba', phone: '' }, price: TEST_PRICE }, now);
}

/** The money is in: the invitation appears with whoever sold it, and the member's part is written down. */
export function pay(state, order, { ref = null, via, at = new Date().toISOString() }) {
  Object.assign(order, { status: 'lunas', paidAt: at, ref, via });
  if (order.test) return;
  const record = blankRecord(order.templateId, order.ownerId, order.customerId, order.brief);
  if (order.ownerId) {
    const { cut, keep } = potong(order.price, order.percent);
    // The buyer paid the admin, so the admin's part is already in and the rest is owed to the member.
    record.fee = { templateId: order.templateId, price: order.price, percent: order.percent, amount: cut, at, paidAt: at, payout: { amount: keep, paidAt: null } };
  }
  state.invitations.push(record); order.invitationId = record.id;
}
/** One line of the merchant's history. The answer goes back to the listener's log. */
export function receive(state, line, now = Date.now()) {
  const ref = text(line?.ref, 200), amount = line?.amount, at = ms(line?.time);
  if (!ref || !Number.isSafeInteger(amount) || amount <= 0 || !Number.isFinite(at)) return { ref, result: 'tidak terbaca' };
  const used = state.orders.find(order => order.ref === ref); if (used) return { ref, result: 'sudah dipakai', code: used.code };
  // Clocks differ a little, so a payment may seem to come up to a minute before its order.
  const order = state.orders.find(item => item.status === 'menunggu' && item.amount === amount && at >= ms(item.createdAt) - MINUTE && at <= ms(item.expiresAt) + LATE && now <= ms(item.expiresAt) + 2 * LATE);
  if (!order) return { ref, result: 'bukan pesanan' };
  pay(state, order, { ref, via: 'gopay', at: new Date(at).toISOString() });
  return { ref, result: 'lunas', code: order.code };
}
export function decide(state, id, action) {
  const order = state.orders.find(item => item.id === id); if (!order) throw new AppError('Pesanan tidak ditemukan. Mungkin sudah lewat dan terhapus.', 404);
  if (order.status !== 'menunggu') throw new AppError(order.status === 'lunas' ? 'Pesanan ini sudah lunas.' : 'Pesanan ini sudah dibatalkan.', 409);
  if (action === 'lunas') pay(state, order, { via: 'manual' });
  else if (action === 'batal') order.status = 'batal';
  else throw new AppError('Tindakan tidak dikenali.');
}

// ---- settings and the listener's key
export function savePayment(state, input) {
  const { payment } = state;
  if (input.qris !== undefined) { try { payment.qris = input.qris ? readQris(input.qris).text : ''; } catch (error) { throw new AppError(error.message); } }
  if (input.minutes !== undefined) { const minutes = Number(input.minutes); if (!Number.isInteger(minutes) || minutes < 10 || minutes > 180) throw new AppError('Waktu bayar diisi 10 sampai 180 menit.'); payment.minutes = minutes; }
  if (input.on !== undefined) payment.on = input.on === true;
  if (payment.on && !payment.qris) throw new AppError('Unggah QRIS dulu sebelum pembayaran dinyalakan.');
  if (payment.on && ![CUSTOM, ...availableTemplates].some(({ id }) => hargaDasar(state.settings, id))) throw new AppError('Isi harga di menu Katalog dulu sebelum pembayaran dinyalakan.');
}
export function newKey(state) {
  const key = randomBytes(32).toString('base64url');
  Object.assign(state.payment, { key: { hash: digest(key).toString('hex'), createdAt: new Date().toISOString() }, seenAt: null, issue: '' });
  return key;
}
export function checkKey(payment, header) {
  const given = /^Bearer ([\w-]{20,100})$/.exec(header || '')?.[1];
  if (!given || !payment.key || !timingSafeEqual(digest(given), Buffer.from(payment.key.hash, 'hex'))) throw new AppError('Kunci pendengar tidak cocok.', 401);
}
export function heard(state, issue, now = Date.now()) { Object.assign(state.payment, { seenAt: new Date(now).toISOString(), issue: text(issue, 160) }); }

// ---- what each side gets to see
export function paymentInfo(state, now = Date.now()) {
  const { on, qris, minutes, key, seenAt, issue } = state.payment, shop = qris ? readQris(qris) : null;
  return { on, minutes, merchant: shop && { name: shop.merchant, city: shop.city }, keyAt: key?.createdAt || null, seenAt, issue, listening: isListening(state.payment, now) };
}
/** For whoever holds the link of the order. No name or phone number of the buyer: links get forwarded. */
export function buyerView(state, order, now = Date.now()) {
  const status = statusOf(order, now), seller = state.members.find(item => item.id === order.ownerId);
  return { code: order.code, templateId: order.templateId, test: Boolean(order.test), own: Boolean(order.customerId), price: order.price, promo: order.promo ? { code: order.promo.code, normal: order.promo.normal } : null, amount: order.amount, status, expiresAt: order.expiresAt, left: Math.max(0, ms(order.expiresAt) - now), auto: isListening(state.payment, now), seller: seller ? { name: seller.name, phone: seller.phone, code: seller.code } : null, ...(status === 'menunggu' && state.payment.qris ? { qris: qrisFor(state.payment.qris, order.amount), merchant: readQris(state.payment.qris).merchant } : {}) };
}
export function orderRows(state, memberId = null, now = Date.now()) {
  const names = new Map(state.members.map(item => [item.id, item.name])), records = new Map(state.invitations.map(item => [item.id, item]));
  return state.orders.filter(order => !memberId || order.ownerId === memberId).map(order => ({ id: order.id, code: order.code, templateId: order.templateId, buyer: order.buyer, brief: order.brief || '', promo: order.promo ? { code: order.promo.code, cut: order.promo.cut } : null, price: order.price, amount: order.amount, status: statusOf(order, now), createdAt: order.createdAt, expiresAt: order.expiresAt, paidAt: order.paidAt, via: order.via, test: Boolean(order.test), own: Boolean(order.customerId), memberId: order.ownerId, member: names.get(order.ownerId) || null, invitationId: order.invitationId, waiting: order.status === 'lunas' && !order.test && !records.get(order.invitationId)?.publishedAt })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
