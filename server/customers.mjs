// The buyers' own accounts. Whoever orders makes one first, so nobody has to send them a login afterwards: once the
// money is in, the invitation simply belongs to the account that ordered it.
import { randomBytes, randomUUID } from 'node:crypto';
import { hashPassword, verifyPassword } from './auth.mjs';
import { AppError } from './schema.mjs';
import { phoneNumber, usernameTaken } from './members.mjs';

const DAY = 86400_000, MAX = 5000;
const text = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
/** Photos and music of a buyer carry this mark, because one buyer can have several invitations. */
export const customerScope = id => `pembeli:${id}`;
export const customerPrincipal = customer => ({ role: 'customer', customerId: customer.id, customerVersion: customer.version });

export function checkCustomer(state, principal) {
  const customer = state.customers.find(item => item.id === principal.customerId);
  if (!customer?.enabled || customer.version !== principal.customerVersion) throw new AppError('Sesi akunmu sudah berakhir. Silakan masuk lagi.', 401);
  return customer;
}
function fullName(value) { const name = text(value, 60); if (name.length < 2) throw new AppError('Isi namamu.'); return name; }
function checkPassword(password, username = '') {
  if (typeof password !== 'string' || password.length < 8 || password.length > 200) throw new AppError('Password terdiri dari 8 sampai 200 karakter.');
  if (/^(.)\1+$|^1234567|^password|^qwerty/i.test(password) || password.toLowerCase() === username) throw new AppError('Password itu terlalu mudah ditebak. Pakai yang lain.');
}
function add(state, customer, now) {
  // Accounts that never ordered anything hold a name and a number for no reason.
  const used = new Set([...state.invitations.map(item => item.customerId), ...state.orders.map(item => item.customerId)]);
  state.customers = state.customers.filter(item => used.has(item.id) || now - Date.parse(item.createdAt) < 30 * DAY);
  if (state.customers.length >= MAX) throw new AppError('Pendaftaran sedang penuh. Silakan pesan lewat WhatsApp.', 409);
  const made = { id: randomUUID(), username: null, password: null, google: null, name: '', phone: '', version: 1, enabled: true, createdAt: new Date(now).toISOString(), ...customer };
  state.customers.push(made); return made;
}
/** Everything that can be wrong is said before the slow part, and the slow part happens outside the store's lock. */
export async function prepare(input) {
  const username = text(input?.username, 41).toLowerCase(), name = fullName(input?.name), phone = phoneNumber(input?.phone);
  if (!/^[a-z0-9_.-]{3,40}$/.test(username)) throw new AppError('Username terdiri dari 3–40 huruf, angka, titik, garis bawah, atau tanda hubung.');
  checkPassword(input?.password, username);
  return { username, name, phone, password: await hashPassword(input.password, 8) };
}
export function register(state, prepared, now = Date.now()) {
  if (usernameTaken(state, prepared.username)) throw new AppError('Username itu sudah dipakai. Coba yang lain, atau masuk kalau itu akunmu.', 409);
  return add(state, prepared, now);
}
/** The number Google gives an account never changes; its email address may. */
export function byGoogle(state, person, now = Date.now()) {
  const known = state.customers.find(item => item.google?.sub === person.sub);
  if (!known) return add(state, { google: { sub: person.sub, email: text(person.email, 200) }, name: text(person.name, 60) }, now);
  if (!known.enabled) throw new AppError('Akun ini dinonaktifkan. Hubungi penjualmu lewat WhatsApp.', 403);
  known.google.email = text(person.email, 200); return known;
}
export async function updateCustomer(state, id, input) {
  const customer = state.customers.find(item => item.id === id);
  if (input?.name !== undefined) customer.name = fullName(input.name);
  if (input?.phone !== undefined) customer.phone = phoneNumber(input.phone);
  if (input?.password !== undefined) {
    if (!customer.password || !(await verifyPassword(input.current, customer.password))) throw new AppError('Password yang sekarang tidak cocok.');
    checkPassword(input.password, customer.username); customer.password = await hashPassword(input.password, 8); customer.version++;
  }
  return customer;
}
/** Forgotten password, or a Google account that is gone: whoever sold the invitation hands out a new way in. */
function reachable(state, record, memberId) {
  const customer = state.customers.find(item => item.id === record.customerId); if (!customer) throw new AppError('Akun pembeli tidak ditemukan.', 404);
  // A new password opens everything the buyer has, so a member may only do this when all of it was sold by that member.
  if (memberId && [...state.invitations, ...state.orders].some(item => item.customerId === customer.id && item.ownerId !== memberId)) throw new AppError('Pembeli ini juga memesan dari penjual lain. Minta pengelola Aksara Invitation mengganti passwordnya.', 403);
  return customer;
}
export async function resetCustomer(state, record, memberId = null) {
  const customer = reachable(state, record, memberId), password = randomBytes(9).toString('base64url');
  if (!customer.username) do customer.username = 'aksara-' + randomBytes(4).toString('hex'); while (state.customers.some(item => item !== customer && item.username === customer.username));
  Object.assign(customer, { password: await hashPassword(password, 8), enabled: true }); customer.version++;
  return { username: customer.username, password };
}
export function stopCustomer(state, record, memberId = null) { const customer = reachable(state, record, memberId); customer.enabled = false; customer.version++; }

// ---- what each side gets to see
/** For the seller. The buyer's password is nobody's to see, not even in its stored form. */
export function buyerInfo(state, record) {
  const customer = record.customerId && state.customers.find(item => item.id === record.customerId);
  return customer ? { name: customer.name, phone: customer.phone, username: customer.username, email: customer.google?.email || '', enabled: customer.enabled } : null;
}
/** For the buyer: the own details, what was bought and what still waits for payment. */
export function ownPage(state, customer, { summary, statusOf }, now = Date.now()) {
  const seller = id => { const member = state.members.find(item => item.id === id); return member ? { name: member.name, phone: member.phone } : null; };
  return {
    account: { name: customer.name, phone: customer.phone, username: customer.username, email: customer.google?.email || '' },
    invitations: state.invitations.filter(item => item.customerId === customer.id).map(record => { const { ownerId, fee, ...rest } = summary(record); return { ...rest, ...(rest.status === 'proses' ? { eta: record.custom.eta } : {}), seller: seller(ownerId) }; }),
    orders: state.orders.filter(item => item.customerId === customer.id && statusOf(item, now) === 'menunggu').map(order => ({ code: order.code, token: order.token, templateId: order.templateId, amount: order.amount, expiresAt: order.expiresAt, seller: seller(order.ownerId) })),
  };
}
