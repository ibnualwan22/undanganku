import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { hashPassword } from './auth.mjs';
import { AppError } from './schema.mjs';
import { amount, fromTiers, hasPromo, memberPromos, onSale, shopOf, text } from './shop.mjs';
import { hargaAnggota, hargaDasar, hargaKini, potong, rupiah, setelanAwal } from '../src/harga.js';
import { availableTemplates, CUSTOM, findOffer, sebutan } from '../src/templates.js';

/** Older data has no members and no settings. Both stores pass through here, so the rest of the code need not ask. */
export function withDefaults(state) {
  const base = setelanAwal(), kept = state.settings || {};
  state.members ??= [];
  state.orders ??= [];
  state.customers ??= [];
  // Kept apart from the settings, which members get to read as well.
  state.payment = { on: false, qris: '', minutes: 30, key: null, seenAt: null, issue: '', ...state.payment };
  state.promos ??= [];
  // The two old prices stay where they are: an older deployment on the same database still reads them.
  state.settings = { ...base, ...kept, shop: shopOf(kept), featured: { ...base.featured, ...kept.featured }, templates: { ...(kept.templates || {}) } };
  for (const member of state.members) member.asks ??= Object.fromEntries(Object.entries(fromTiers(member.prices)).filter(([, price]) => price != null));
  for (const { fee, published, draft } of state.invitations || []) if (fee) fee.templateId ??= (published || draft).templateId;
  return state;
}

// ---- members
const findMember = (state, id) => { const member = state.members.find(item => item.id === id); if (!member) throw new AppError('Anggota tidak ditemukan.', 404); return member; };
export function phoneNumber(value) {
  const digits = text(value, 40).replace(/\D/g, '').replace(/^0/, '62');
  if (!/^[1-9]\d{8,14}$/.test(digits)) throw new AppError('Isi nomor WhatsApp yang lengkap, contoh 081227225453.');
  return digits;
}
function details(state, input, id) {
  const name = text(input?.name, 60), code = text(input?.code, 40).toLowerCase(), others = state.members.filter(item => item.id !== id);
  if (!name) throw new AppError('Nama anggota wajib diisi.');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(code) || code.length < 2) throw new AppError('Kode tautan memakai 2–40 huruf kecil, angka, atau tanda hubung.');
  if (others.some(item => item.code === code)) throw new AppError('Kode tautan itu sudah dipakai anggota lain.', 409);
  return { name, code, phone: phoneNumber(input?.phone) };
}
const newPassword = async () => { const password = randomBytes(12).toString('base64url'); return { password, hash: await hashPassword(password) }; };

const placeholderName = /^(?:nama lengkap )?mempelai (?:wanita|pria)$|^mempelai wanita\s*&\s*mempelai pria$|^belum diberi nama$/i;
export function buyerBaseName(rawName) {
  const clean = String(rawName ?? '').trim();
  if (!clean || placeholderName.test(clean)) return 'pembeli';
  const words = clean.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) || [];
  const first = words[0] || '';
  const base = first.length >= 3 ? first : words.join('');
  return (base.length >= 3 ? base : 'pembeli').slice(0, 20);
}
/** One login page for everybody, so a name can belong to only one of them, whatever its capitals. */
export const usernameTaken = (state, username, ignore = '') => {
  const target = String(username || '').toLowerCase(), skip = String(ignore || '').toLowerCase();
  if (!target || (skip && target === skip)) return false;
  return [state.admin?.username, ...state.members.map(item => item.username), ...state.customers.map(item => item.username), ...state.invitations.map(item => item.access?.username)].some(other => other?.toLowerCase() === target);
};
/** Easy-to-share buyer username: cleaned buyer name + 3 random digits (e.g. nila482). */
export function makeBuyerUsername(state, rawName = '', ignore = '') {
  const base = buyerBaseName(rawName);
  for (let i = 0; i < 60; i++) {
    const candidate = `${base}${randomInt(100, 1000)}`;
    if (!state || !usernameTaken(state, candidate, ignore)) return candidate;
  }
  for (let i = 0; i < 200; i++) {
    const candidate = `${base}${randomInt(1000, 10000)}`;
    if (!state || !usernameTaken(state, candidate, ignore)) return candidate;
  }
  return `${base}${randomBytes(3).toString('hex')}`;
}

export async function createMember(state, input) {
  const username = text(input?.username, 40);
  if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) throw new AppError('Username terdiri dari 3–40 huruf, angka, titik, garis bawah, atau tanda hubung.');
  if (usernameTaken(state, username)) throw new AppError('Username itu sudah dipakai.', 409);
  if (state.members.length >= 200) throw new AppError('Batas 200 anggota tercapai.');
  const { password, hash } = await newPassword(), id = randomUUID();
  const member = { id, ...details(state, input, id), username, password: hash, version: 1, enabled: true, asks: {}, createdAt: new Date().toISOString() };
  state.members.push(member);
  return { member, credentials: { username, password } };
}
export function updateMember(state, id, input) {
  const member = findMember(state, id);
  Object.assign(member, details(state, input, id));
  const enabled = input.enabled !== false;
  // Switching an account off also ends the sessions that are open now.
  if (member.enabled && !enabled) member.version++;
  member.enabled = enabled;
  return member;
}
export async function resetMember(state, id) {
  const member = findMember(state, id), { password, hash } = await newPassword();
  member.password = hash; member.version++;
  return { member, credentials: { username: member.username, password } };
}
/** Where the admin sends a member's part to: a bank account or an e-wallet number. */
function bankAccount(input) {
  const bank = text(input?.bank, 40), number = text(input?.number, 40).replace(/[\s.-]/g, ''), holder = text(input?.holder, 60);
  if (!bank && !number && !holder) return null;
  if (!bank || !holder || !/^\d{5,24}$/.test(number)) throw new AppError('Lengkapi nama bank, nomor rekening, dan nama pemiliknya.');
  return { bank, number, holder };
}
/** What a member may change alone: the own prices, never below the admin's, the number buyers write to and the account money goes to. */
export function updateOwn(state, id, input) {
  const member = findMember(state, id);
  if (input?.asks) for (const [id, value] of Object.entries(input.asks)) {
    const offer = findOffer(id); if (!offer) continue;
    const base = hargaDasar(state.settings, id), wanted = amount(value, `Harga ${offer.name}`);
    // The same as the admin's price means "follow it", also when that price changes later.
    if (base == null || wanted == null || wanted === base) { delete member.asks[id]; continue; }
    if (wanted < base) throw new AppError(`Harga ${offer.name} paling rendah ${rupiah(base)}.`);
    member.asks[id] = wanted;
  }
  if (input?.phone !== undefined) member.phone = phoneNumber(input.phone);
  if (input?.bank !== undefined) member.bank = bankAccount(input.bank);
  return member;
}
export const checkMember = (state, principal) => {
  const member = state.members.find(item => item.id === principal.memberId);
  if (!member?.enabled || member.version !== principal.memberVersion || member.username !== principal.username) throw new AppError('Akunmu dinonaktifkan atau passwordnya sudah diganti. Hubungi pengelola Aksara Invitation.', 401);
  return member;
};

// ---- the share of every sale
/** What was sold: a design, or the making of one. Work made to order keeps its price whatever design comes out. */
export const soldAs = record => record.custom ? CUSTOM.id : record.draft.templateId;
const sameValue = ({ settings }, member, a, b) => a === b || hargaDasar(settings, a) === hargaDasar(settings, b) && hargaAnggota(settings, a, member) === hargaAnggota(settings, b, member);
const ownerOf = (state, record) => state.members.find(item => item.id === record.ownerId);
/** A member may not move something sold to a design that costs more or less. */
export const mayMove = (state, record, templateId) => !record.fee || Boolean(record.custom) || sameValue(state, ownerOf(state, record), record.fee.templateId, templateId);
/** Written once, the first time an invitation goes public. A later design with another price corrects it until it is paid. */
export function setFee(state, record) {
  if (!record.ownerId) return;
  const member = ownerOf(state, record), id = soldAs(record), old = record.fee;
  if (!member || old?.customAmount || (old && (old.paidAt || (old.price != null && sameValue(state, member, old.templateId, id))))) return;
  const price = record.custom?.price ?? hargaKini(state.settings, id, member)?.now ?? null, { percent } = state.settings;
  record.fee = { templateId: id, price, percent, amount: price == null ? null : potong(price, percent).cut, at: old?.at || new Date().toISOString(), paidAt: null };
}
/** An invitation published before there was a price gets its share worked out as soon as there is one. */
export const priceOpenFees = state => { for (const record of state.invitations) if (record.fee && record.fee.price == null) setFee(state, record); };
const memberKeepOf = fee => fee.payout ? fee.payout.amount : fee.price == null || fee.amount == null ? null : Math.max(0, fee.price - fee.amount);
const feeRow = (state, record) => ({ id: record.id, names: sebutan(record.draft), slug: record.slug, memberId: record.ownerId, member: ownerOf(state, record)?.name || 'Anggota', buyer: state.orders.find(order => order.invitationId === record.id)?.buyer.name || null, ...record.fee, memberKeep: memberKeepOf(record.fee), customAmount: Boolean(record.fee.customAmount), templateId: soldAs(record) });
export const feeRows = (state, memberId = null) => state.invitations.filter(record => record.fee && (!memberId || record.ownerId === memberId)).map(record => feeRow(state, record)).sort((a, b) => b.at.localeCompare(a.at));
/** Admin adjusts the transfer or setoran amount manually; member's share and admin's cut stay synchronized. */
export function adjustFee(state, id, input) {
  const record = state.invitations.find(item => item.id === id);
  if (!record?.fee) throw new AppError('Data bagi hasil tidak ditemukan.', 404);
  const raw = input?.amount;
  const wanted = raw === 0 || raw === '0' ? 0 : amount(raw, 'Nominal');
  if (wanted == null || !Number.isInteger(wanted) || wanted < 0) throw new AppError('Isi nominal yang valid (minimal Rp0).');
  if (record.fee.payout) {
    record.fee.payout.amount = wanted;
    record.fee.amount = Math.max(0, (record.fee.price || 0) - wanted);
    record.fee.customAmount = true;
    return record.fee;
  }
  if (record.fee.price != null && wanted > record.fee.price) throw new AppError('Nominal setoran tidak boleh melebihi harga jual.');
  record.fee.amount = wanted;
  record.fee.customAmount = true;
  return record.fee;
}
export function settle(state, ids, paid) {
  if (!Array.isArray(ids) || !ids.length || typeof paid !== 'boolean') throw new AppError('Pilih setoran yang mau ditandai.');
  const now = new Date().toISOString();
  for (const id of ids) {
    const record = state.invitations.find(item => item.id === id);
    if (!record?.fee) throw new AppError('Setoran tidak ditemukan.', 404);
    if (record.fee.payout) throw new AppError('Undangan ini dibayar lewat web, jadi potongannya sudah kamu terima.');
    if (record.fee.amount == null) throw new AppError('Harga belum diatur, jadi potongannya belum bisa dihitung.');
    record.fee.paidAt = paid ? record.fee.paidAt || now : null;
  }
}
/** The other direction: buyers paid the admin on the site, and the member's part still has to be sent on. */
export function payOut(state, ids, sent) {
  if (!Array.isArray(ids) || !ids.length || typeof sent !== 'boolean') throw new AppError('Pilih penjualan yang mau ditandai.');
  const now = new Date().toISOString();
  for (const id of ids) {
    const payout = state.invitations.find(item => item.id === id)?.fee?.payout;
    if (!payout) throw new AppError('Penjualan tidak ditemukan.', 404);
    payout.paidAt = sent ? payout.paidAt || now : null;
  }
}
export const totals = rows => rows.reduce((sum, row) => {
  sum[row.paidAt ? 'paid' : 'due'] += row.amount || 0; sum.sold += row.price || 0; sum.count++;
  if (row.payout) sum[row.payout.paidAt ? 'sent' : 'owed'] += row.payout.amount;
  return sum;
}, { due: 0, paid: 0, sold: 0, count: 0, owed: 0, sent: 0 });

export function memberInfo(state, member) {
  // Only what the member really sells above the admin's price. The rest follows the catalogue.
  const above = Object.keys(member.asks).map(id => ({ id, base: hargaDasar(state.settings, id), price: hargaAnggota(state.settings, id, member) })).filter(item => item.base != null && item.price > item.base);
  return { id: member.id, name: member.name, username: member.username, code: member.code, phone: member.phone, enabled: member.enabled, createdAt: member.createdAt, asks: member.asks, above, bank: member.bank || null, invitations: state.invitations.filter(item => item.ownerId === member.id).length, totals: totals(feeRows(state, member.id)) };
}
/** The front page, for everyone. A switched-off or unknown member link quietly shows the main catalogue. */
export function catalogue(state, code, today) {
  const member = state.members.find(item => item.code === String(code || '').toLowerCase() && item.enabled) || null, { settings } = state, { featured, shop } = settings;
  const price = id => hargaKini(settings, id, member, today), items = featured.items.filter(item => onSale(settings, item.id)), on = featured.on && items.length && !(featured.until && today > featured.until);
  return {
    categories: shop.categories,
    designs: Object.fromEntries(availableTemplates.filter(({ id }) => onSale(settings, id)).map(({ id }) => {
      const tpl = settings.templates?.[id];
      return [id, { category: shop.designs[id].category, price: price(id), ...(tpl?.cover ? { cover: tpl.cover } : {}), ...(tpl?.short ? { short: tpl.short } : {}) }];
    })),
    custom: shop.custom.on ? { text: shop.custom.text, price: price(CUSTOM.id) } : null,
    promoUntil: settings.promoUntil && today <= settings.promoUntil && settings.strike ? settings.promoUntil : '', seller: member ? { name: member.name, phone: member.phone, code: member.code } : null,
    featured: on ? { title: featured.title, intro: featured.intro, items } : null, pay: Boolean(state.payment.on && state.payment.qris), promo: hasPromo(state, member, today),
  };
}
/** A member's own page: what is sold, at which price, and the codes that lower it. */
export const ownShop = (state, id) => ({ member: memberInfo(state, state.members.find(item => item.id === id)), settings: state.settings, promos: memberPromos(state) });
