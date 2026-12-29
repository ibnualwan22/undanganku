import { randomBytes, randomUUID } from 'node:crypto';
import { hashPassword } from './auth.mjs';
import { AppError } from './schema.mjs';
import { angka, hargaAnggota, hargaKini, potong, rupiah, setelanAwal, TINGKAT } from '../src/harga.js';
import { availableTemplates, getTemplate, tierOf } from '../src/templates.js';

const text = (value, max) => String(value ?? '').trim().slice(0, max);
const day = value => { const result = text(value, 10); if (result && (!/^\d{4}-\d{2}-\d{2}$/.test(result) || !Number.isFinite(Date.parse(result)))) throw new AppError('Tanggal tidak valid.'); return result; };
const MAX_PRICE = 50_000_000;
const amount = (value, label) => { const result = angka(value); if (result != null && result > MAX_PRICE) throw new AppError(`${label} paling banyak ${rupiah(MAX_PRICE)}.`); return result; };

/** Older data has no members and no settings. Both stores pass through here, so the rest of the code need not ask. */
export function withDefaults(state) {
  const base = setelanAwal(), kept = state.settings || {};
  state.members ??= [];
  state.orders ??= [];
  state.customers ??= [];
  // Kept apart from the settings, which members get to read as well.
  state.payment = { on: false, qris: '', minutes: 30, key: null, seenAt: null, issue: '', ...state.payment };
  state.settings = { ...base, ...kept, prices: { ...base.prices, ...kept.prices }, featured: { ...base.featured, ...kept.featured } };
  return state;
}

// ---- settings
export function savePrices(state, input) {
  const { settings } = state, prices = {};
  for (const tier of Object.keys(TINGKAT)) {
    prices[tier] = amount(input?.prices?.[tier], `Harga ${TINGKAT[tier]}`);
    if (prices[tier] === 0) throw new AppError(`Harga ${TINGKAT[tier]} tidak boleh nol. Kosongkan kalau belum ditentukan.`);
  }
  const percent = Number(input?.percent);
  if (!Number.isInteger(percent) || percent < 0 || percent > 50) throw new AppError('Potongan diisi 0 sampai 50 persen.');
  Object.assign(settings, { prices, strike: amount(input?.strike, 'Selisih harga coret') ?? 0, promoUntil: day(input?.promoUntil), percent });
  // An invitation published before there was a price gets its share worked out now.
  for (const record of state.invitations) if (record.fee && record.fee.price == null) setFee(state, record);
}
export function saveFeatured(state, input) {
  const items = [], ids = new Set();
  for (const item of Array.isArray(input?.items) ? input.items.slice(0, 6) : []) {
    if (!availableTemplates.some(template => template.id === item?.id)) throw new AppError('Desain sorotan tidak ditemukan.');
    if (ids.has(item.id)) continue;
    ids.add(item.id); items.push({ id: item.id, label: text(item.label, 24) });
  }
  if (input?.on === true && !items.length) throw new AppError('Pilih minimal satu desain untuk disorot.');
  state.settings.featured = { on: input?.on === true, title: text(input?.title, 60), intro: text(input?.intro, 160), until: day(input?.until), items };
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

/** One login page for everybody, so a name can belong to only one of them, whatever its capitals. */
export const usernameTaken = (state, username) => [state.admin?.username, ...state.members.map(item => item.username), ...state.customers.map(item => item.username), ...state.invitations.map(item => item.access?.username)].some(other => other?.toLowerCase() === username.toLowerCase());

export async function createMember(state, input) {
  const username = text(input?.username, 40);
  if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) throw new AppError('Username terdiri dari 3–40 huruf, angka, titik, garis bawah, atau tanda hubung.');
  if (usernameTaken(state, username)) throw new AppError('Username itu sudah dipakai.', 409);
  if (state.members.length >= 200) throw new AppError('Batas 200 anggota tercapai.');
  const { password, hash } = await newPassword(), id = randomUUID();
  const member = { id, ...details(state, input, id), username, password: hash, version: 1, enabled: true, prices: { klasik: null, istimewa: null }, createdAt: new Date().toISOString() };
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
  if (input?.prices) for (const tier of Object.keys(TINGKAT)) {
    const base = state.settings.prices[tier], wanted = amount(input.prices[tier], `Harga ${TINGKAT[tier]}`);
    if (base == null || wanted == null) { member.prices[tier] = null; continue; }
    if (wanted < base) throw new AppError(`Harga ${TINGKAT[tier]} paling rendah ${rupiah(base)}.`);
    // The same as the admin's price means "follow it", also when that price changes later.
    member.prices[tier] = wanted === base ? null : wanted;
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
/** Written once, the first time an invitation goes public. A later design in another price group corrects it until it is paid. */
export function setFee(state, record) {
  if (!record.ownerId) return;
  const member = state.members.find(item => item.id === record.ownerId), tier = tierOf(getTemplate(record.draft.templateId)), old = record.fee;
  if (!member || (old && (old.paidAt || (old.price != null && old.tier === tier)))) return;
  const price = hargaKini(state.settings, tier, member)?.now ?? null, { percent } = state.settings;
  record.fee = { tier, price, percent, amount: price == null ? null : potong(price, percent).cut, at: old?.at || new Date().toISOString(), paidAt: null };
}
const feeRow = (state, record) => ({ id: record.id, names: record.draft.couple.map(person => person.name).join(' & '), slug: record.slug, templateId: record.draft.templateId, memberId: record.ownerId, member: state.members.find(item => item.id === record.ownerId)?.name || 'Anggota', buyer: state.orders.find(order => order.invitationId === record.id)?.buyer.name || null, ...record.fee });
export const feeRows = (state, memberId = null) => state.invitations.filter(record => record.fee && (!memberId || record.ownerId === memberId)).map(record => feeRow(state, record)).sort((a, b) => b.at.localeCompare(a.at));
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
  return { id: member.id, name: member.name, username: member.username, code: member.code, phone: member.phone, enabled: member.enabled, createdAt: member.createdAt, prices: member.prices, bank: member.bank || null, sells: Object.fromEntries(Object.keys(TINGKAT).map(tier => [tier, hargaAnggota(state.settings, tier, member)])), invitations: state.invitations.filter(item => item.ownerId === member.id).length, totals: totals(feeRows(state, member.id)) };
}
/** The front page, for everyone. A switched-off or unknown member link quietly shows the main catalogue. */
export function catalogue(state, code, today) {
  const member = state.members.find(item => item.code === String(code || '').toLowerCase() && item.enabled) || null, { settings } = state, { featured } = settings;
  const on = featured.on && !(featured.until && today > featured.until);
  return { prices: Object.fromEntries(Object.keys(TINGKAT).map(tier => [tier, hargaKini(settings, tier, member, today)])), promoUntil: settings.promoUntil && today <= settings.promoUntil && settings.strike ? settings.promoUntil : '', seller: member ? { name: member.name, phone: member.phone, code: member.code } : null, featured: on ? { title: featured.title, intro: featured.intro, items: featured.items } : null, pay: Boolean(state.payment.on && state.payment.qris) };
}
