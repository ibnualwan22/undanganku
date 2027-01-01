import { randomBytes, randomUUID } from 'node:crypto';
import { hashPassword } from './auth.mjs';
import { inProgress, progress } from './custom.mjs';
import { issueAccess } from './customer-access.mjs';
import { createMember, feeRows, makeBuyerUsername, memberInfo, phoneNumber, resetMember, totals, usernameTaken } from './members.mjs';
import { AppError } from './schema.mjs';
import { amount, text } from './shop.mjs';
import { blankRecord, findRecord } from './store.mjs';
import { CUSTOM, findOffer, sebutan } from '../src/templates.js';

const wibYearMonth = iso => {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  const shifted = new Date(ms + 7 * 3600_000);
  return { year: String(shifted.getUTCFullYear()), month: shifted.getUTCMonth() };
};

const currentWibYear = (now = Date.now()) => new Date(now + 7 * 3600_000).getUTCFullYear();

function bucketRevenue(items, nowYear) {
  const monthlyByYear = { [String(nowYear)]: Array(12).fill(0) };
  let total = 0;
  for (const { value, at } of items) {
    if (!Number.isFinite(value) || value <= 0) continue;
    total += value;
    const ym = wibYearMonth(at);
    if (!ym) continue;
    monthlyByYear[ym.year] ??= Array(12).fill(0);
    monthlyByYear[ym.year][ym.month] += value;
  }
  const years = Object.keys(monthlyByYear).sort((a, b) => Number(b) - Number(a));
  return { total, years, monthlyByYear };
}

/** Admin manual billing (Berbayar + Lunas or Gratis) for admin-owned invitations without a web QRIS order. */
export function saveBilling(state, record, input) {
  if (record.ownerId) throw new AppError('Undangan milik anggota memakai perhitungan bagi hasil.');
  if (state.orders.some(order => order.invitationId === record.id && order.status === 'lunas' && !order.test)) {
    throw new AppError('Undangan ini sudah dibayar lewat pesanan web.');
  }
  if (!input || typeof input !== 'object') throw new AppError('Data pembayaran tidak valid.');
  if (input.free === true) {
    record.billing = { free: true, amount: 0, paidAt: null };
    return record.billing;
  }
  const raw = input.amount;
  const wanted = raw === 0 || raw === '0' ? 0 : amount(raw, 'Harga undangan');
  const paid = input.paid !== undefined ? input.paid === true : Boolean(input.paidAt);
  if (paid && !(wanted > 0)) throw new AppError('Isi nominal harga dulu sebelum menandai lunas, atau pilih Gratis.');
  if (wanted != null && wanted > 0 && wanted < 1000) throw new AppError('Harga undangan minimal Rp1.000, atau pilih Gratis.');
  record.billing = {
    free: false,
    amount: wanted || null,
    paidAt: paid ? (record.billing?.paidAt || new Date().toISOString()) : null,
  };
  return record.billing;
}

/** Net money already earned by the admin: direct web sales + manual paid sales + member shares marked lunas. */
export function adminEarned(state, nowYear = currentWibYear()) {
  const items = [];
  const paidWebInvIds = new Set();
  for (const order of state.orders) {
    if (order.status !== 'lunas' || order.test || !order.paidAt) continue;
    if (order.invitationId) paidWebInvIds.add(order.invitationId);
    if (!order.ownerId) items.push({ value: order.price || 0, at: order.paidAt });
  }
  for (const record of state.invitations) {
    if (!record.ownerId && !paidWebInvIds.has(record.id) && record.billing && !record.billing.free && record.billing.paidAt && record.billing.amount > 0) {
      items.push({ value: record.billing.amount, at: record.billing.paidAt });
    }
    if (record.fee?.payout?.paidAt) {
      items.push({ value: record.fee.amount || 0, at: record.fee.payout.paidAt });
    } else if (record.fee && !record.fee.payout && record.fee.paidAt) {
      items.push({ value: record.fee.amount || 0, at: record.fee.paidAt });
    }
  }
  return bucketRevenue(items, nowYear);
}

function rankTemplates(invitations) {
  const counts = new Map();
  for (const record of invitations) {
    const id = inProgress(record) ? CUSTOM.id : (record.draft?.templateId || 'floral-reverie');
    const row = counts.get(id) || { id, name: findOffer(id)?.name || id, count: 0, published: 0 };
    row.count++;
    if (record.published) row.published++;
    counts.set(id, row);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || b.published - a.published || a.name.localeCompare(b.name)).slice(0, 8);
}

export function adminDashboard(state, nowYear = currentWibYear()) {
  const fees = feeRows(state), feeTotals = totals(fees);
  const recordsById = new Map(state.invitations.map(item => [item.id, item]));
  const ordersWaiting = state.orders.filter(order => order.status === 'lunas' && !order.test && !recordsById.get(order.invitationId)?.publishedAt).length;
  return {
    counts: {
      total: state.invitations.length,
      published: state.invitations.filter(r => Boolean(r.published)).length,
      draft: state.invitations.filter(r => !r.published && !inProgress(r)).length,
      proses: state.invitations.filter(r => inProgress(r)).length,
      members: state.members.length,
      customers: state.customers.length + state.invitations.filter(r => !r.customerId && r.access).length,
      responses: state.invitations.reduce((sum, r) => sum + r.responses.length, 0),
    },
    revenue: adminEarned(state, nowYear),
    topTemplates: rankTemplates(state.invitations),
    pending: {
      ordersWaiting,
      payoutsOwed: feeTotals.owed,
      feesDue: feeTotals.due,
      unsettledCount: fees.filter(fee => fee.payout ? !fee.payout.paidAt : fee.amount != null && !fee.paidAt).length,
    },
  };
}

export function memberDashboard(state, memberId, nowYear = currentWibYear()) {
  const mine = state.invitations.filter(r => r.ownerId === memberId);
  const fees = feeRows(state, memberId), feeTotals = totals(fees);
  const earnedItems = [];
  for (const record of mine) {
    if (record.fee?.payout?.paidAt) {
      earnedItems.push({ value: record.fee.payout.amount || 0, at: record.fee.payout.paidAt });
    } else if (record.fee && !record.fee.payout && record.fee.paidAt && record.fee.price != null) {
      earnedItems.push({ value: Math.max(0, record.fee.price - (record.fee.amount || 0)), at: record.fee.paidAt });
    }
  }
  const revenue = bucketRevenue(earnedItems, nowYear);
  return {
    counts: {
      total: mine.length,
      published: mine.filter(r => Boolean(r.published)).length,
      draft: mine.filter(r => !r.published && !inProgress(r)).length,
      proses: mine.filter(r => inProgress(r)).length,
      responses: mine.reduce((sum, r) => sum + r.responses.length, 0),
    },
    revenue: { ...revenue, owed: feeTotals.owed, due: feeTotals.due, sent: feeTotals.sent },
    topTemplates: rankTemplates(mine),
  };
}

function rsvpSummary(record) {
  let yes = 0, attendingGuests = 0, no = 0, maybe = 0, wishes = 0;
  for (const item of record.responses) {
    if (item.attendance === 'yes') { yes++; attendingGuests += Number(item.guests) || 0; }
    else if (item.attendance === 'no') no++;
    else if (item.attendance === 'maybe') maybe++;
    if (item.message?.trim()) wishes++;
  }
  return { yes, attendingGuests, no, maybe, wishes, total: record.responses.length };
}

export function customerDashboard(state, current, { summary, statusOf }, now = Date.now()) {
  const seller = id => {
    const member = state.members.find(item => item.id === id);
    return member ? { name: member.name, phone: member.phone } : null;
  };
  const hasAccount = Boolean(current.customerId);
  const customer = hasAccount ? state.customers.find(item => item.id === current.customerId) : null;
  const records = hasAccount
    ? state.invitations.filter(item => item.customerId === current.customerId)
    : state.invitations.filter(item => item.id === current.invitationId);

  const invitations = records.map(record => {
    const { ownerId, fee, ...rest } = summary(record);
    return {
      ...rest,
      ...(rest.status === 'proses' ? { eta: record.custom?.eta || '', progress: progress(state, record).progress } : {}),
      seller: seller(ownerId),
      rsvp: rsvpSummary(record),
    };
  });

  const orders = hasAccount
    ? state.orders
      .filter(item => item.customerId === current.customerId && statusOf(item, now) === 'menunggu')
      .map(order => ({ code: order.code, token: order.token, templateId: order.templateId, amount: order.amount, expiresAt: order.expiresAt, seller: seller(order.ownerId) }))
    : [];

  const recentWishes = records
    .flatMap(record => record.responses
      .filter(item => item.message?.trim())
      .map(item => ({
        id: item.id,
        invitationId: record.id,
        invitationNames: sebutan(record.draft),
        name: item.name,
        attendance: item.attendance,
        guests: item.guests,
        message: item.message,
        visible: item.visible,
        createdAt: item.createdAt,
      })))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const totalsRsvp = invitations.reduce((acc, inv) => {
    acc.yes += inv.rsvp.yes;
    acc.attendingGuests += inv.rsvp.attendingGuests;
    acc.no += inv.rsvp.no;
    acc.maybe += inv.rsvp.maybe;
    acc.wishes += inv.rsvp.wishes;
    acc.total += inv.rsvp.total;
    return acc;
  }, { yes: 0, attendingGuests: 0, no: 0, maybe: 0, wishes: 0, total: 0 });

  return {
    hasAccount,
    account: customer
      ? { name: customer.name, phone: customer.phone, username: customer.username, email: customer.google?.email || '' }
      : { name: records[0] ? sebutan(records[0].draft) : '', phone: '', username: current.username, email: '' },
    invitations,
    orders,
    rsvp: totalsRsvp,
    recentWishes,
  };
}

// ---- Unified User CRUD (Anggota + Pembeli)
const invBrief = record => ({
  id: record.id,
  names: sebutan(record.draft),
  slug: record.slug,
  status: record.published ? 'published' : inProgress(record) ? 'proses' : 'draft',
  templateId: inProgress(record) ? CUSTOM.id : record.draft.templateId,
});

export function listUsers(state) {
  const members = state.members.map(member => ({
    kind: 'member',
    roleLabel: 'Anggota',
    ...memberInfo(state, member),
    invitationList: state.invitations.filter(item => item.ownerId === member.id).map(invBrief),
  }));
  const customers = state.customers.map(customer => {
    const invs = state.invitations.filter(item => item.customerId === customer.id).map(invBrief);
    return {
      kind: 'customer',
      id: customer.id,
      roleLabel: 'Pembeli',
      name: customer.name || 'Pembeli',
      username: customer.username || '',
      email: customer.google?.email || '',
      phone: customer.phone || '',
      enabled: customer.enabled !== false,
      createdAt: customer.createdAt,
      invitations: invs.length,
      invitationList: invs,
    };
  });
  const accesses = state.invitations
    .filter(record => !record.customerId && record.access)
    .map(record => ({
      kind: 'access',
      id: record.id,
      invitationId: record.id,
      roleLabel: 'Pembeli (undangan)',
      name: sebutan(record.draft),
      username: record.access.username,
      email: '',
      phone: '',
      enabled: Boolean(record.access.enabled),
      createdAt: record.access.createdAt || record.createdAt,
      invitations: 1,
      invitationList: [invBrief(record)],
    }));
  return [...members, ...customers, ...accesses].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function createUser(state, input) {
  const kind = input?.kind === 'member' ? 'member' : 'customer';
  if (kind === 'member') {
    const { member, credentials } = await createMember(state, input);
    return { id: member.id, kind: 'member', credentials };
  }
  const name = text(input?.name, 60);
  if (name.length < 2) throw new AppError('Nama pembeli minimal 2 karakter.');
  const phone = input?.phone?.trim() ? phoneNumber(input.phone) : '';
  const typedUsername = text(input?.username, 40).toLowerCase();
  let username;
  if (typedUsername) {
    if (!/^[a-z0-9_.-]{3,40}$/.test(typedUsername)) throw new AppError('Username terdiri dari 3–40 huruf kecil, angka, titik, garis bawah, atau tanda hubung.');
    if (usernameTaken(state, typedUsername)) throw new AppError('Username itu sudah dipakai.', 409);
    username = typedUsername;
  } else {
    username = makeBuyerUsername(state, name);
  }
  if (state.customers.length >= 5000) throw new AppError('Batas akun pembeli tercapai.', 409);
  const password = randomBytes(9).toString('base64url');
  const hash = await hashPassword(password, 8);
  const customer = {
    id: randomUUID(),
    username,
    password: hash,
    google: null,
    name,
    phone,
    version: 1,
    enabled: true,
    createdAt: new Date().toISOString(),
  };
  state.customers.push(customer);
  if (input?.templateId && String(input.templateId).trim()) {
    if (state.invitations.length >= 1000) throw new AppError('Batas 1.000 undangan tercapai.');
    const record = blankRecord(String(input.templateId).trim(), null, customer.id);
    state.invitations.push(record);
  }
  return { id: customer.id, kind: 'customer', credentials: { username, password } };
}

export function updateUser(state, kind, id, input) {
  if (kind === 'member') {
    const member = state.members.find(item => item.id === id);
    if (!member) throw new AppError('Anggota tidak ditemukan.', 404);
    const name = text(input?.name, 60), code = text(input?.code, 40).toLowerCase();
    if (!name) throw new AppError('Nama anggota wajib diisi.');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(code) || code.length < 2) throw new AppError('Kode tautan memakai 2–40 huruf kecil, angka, atau tanda hubung.');
    if (state.members.some(item => item.id !== id && item.code === code)) throw new AppError('Kode tautan itu sudah dipakai anggota lain.', 409);
    const phone = phoneNumber(input?.phone);
    let bump = false;
    if (input?.username !== undefined) {
      const username = text(input.username, 40);
      if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) throw new AppError('Username terdiri dari 3–40 huruf, angka, titik, garis bawah, atau tanda hubung.');
      if (usernameTaken(state, username, member.username)) throw new AppError('Username itu sudah dipakai.', 409);
      if (username !== member.username) { member.username = username; bump = true; }
    }
    const enabled = input?.enabled !== false;
    if (member.enabled && !enabled) bump = true;
    Object.assign(member, { name, code, phone, enabled });
    if (bump) member.version++;
    return member;
  }
  if (kind === 'customer') {
    const customer = state.customers.find(item => item.id === id);
    if (!customer) throw new AppError('Pembeli tidak ditemukan.', 404);
    const name = text(input?.name, 60);
    if (name.length < 2) throw new AppError('Nama pembeli minimal 2 karakter.');
    const phone = input?.phone?.trim() ? phoneNumber(input.phone) : (customer.google ? '' : phoneNumber(input?.phone));
    let bump = false;
    if (input?.username !== undefined) {
      const username = text(input.username, 40).toLowerCase();
      if (username) {
        if (!/^[a-z0-9_.-]{3,40}$/.test(username)) throw new AppError('Username terdiri dari 3–40 huruf kecil, angka, titik, garis bawah, atau tanda hubung.');
        if (usernameTaken(state, username, customer.username || '')) throw new AppError('Username itu sudah dipakai.', 409);
        if (username !== customer.username) { customer.username = username; bump = true; }
      } else if (!customer.google) {
        throw new AppError('Username pembeli wajib diisi.');
      }
    }
    const enabled = input?.enabled !== false;
    if (customer.enabled && !enabled) bump = true;
    Object.assign(customer, { name, phone, enabled });
    if (bump) customer.version++;
    return customer;
  }
  if (kind === 'access') {
    const record = findRecord(state, id);
    if (!record.access) throw new AppError('Akses pembeli tidak ditemukan.', 404);
    let bump = false;
    if (input?.username !== undefined) {
      const username = text(input.username, 40);
      if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) throw new AppError('Username terdiri dari 3–40 huruf, angka, titik, garis bawah, atau tanda hubung.');
      if (usernameTaken(state, username, record.access.username)) throw new AppError('Username itu sudah dipakai.', 409);
      if (username !== record.access.username) { record.access.username = username; bump = true; }
    }
    const enabled = input?.enabled !== false;
    if (record.access.enabled !== enabled) { record.access.enabled = enabled; bump = true; }
    if (bump) record.access.version++;
    record.revision++;
    record.updatedAt = new Date().toISOString();
    return record.access;
  }
  throw new AppError('Jenis user tidak dikenali.', 400);
}

export async function resetUserPassword(state, kind, id) {
  if (kind === 'member') {
    const { credentials } = await resetMember(state, id);
    return { credentials };
  }
  if (kind === 'customer') {
    const customer = state.customers.find(item => item.id === id);
    if (!customer) throw new AppError('Pembeli tidak ditemukan.', 404);
    const password = randomBytes(9).toString('base64url');
    if (!customer.username) customer.username = makeBuyerUsername(state, customer.name);
    Object.assign(customer, { password: await hashPassword(password, 8), enabled: true });
    customer.version++;
    return { credentials: { username: customer.username, password } };
  }
  if (kind === 'access') {
    const record = findRecord(state, id);
    const issued = await issueAccess(record.access, state, sebutan(record.draft));
    record.access = issued.access;
    record.revision++;
    record.updatedAt = new Date().toISOString();
    return { credentials: issued.credentials };
  }
  throw new AppError('Jenis user tidak dikenali.', 400);
}

export function deleteUser(state, kind, id) {
  if (kind === 'member') {
    const index = state.members.findIndex(item => item.id === id);
    if (index < 0) throw new AppError('Anggota tidak ditemukan.', 404);
    state.members.splice(index, 1);
    for (const record of state.invitations) {
      if (record.ownerId !== id) continue;
      delete record.ownerId;
      if (record.fee && !record.fee.paidAt && !record.fee.payout?.paidAt) delete record.fee;
    }
    for (const order of state.orders) {
      if (order.ownerId === id && order.status !== 'lunas') order.ownerId = null;
    }
    return;
  }
  if (kind === 'customer') {
    const index = state.customers.findIndex(item => item.id === id);
    if (index < 0) throw new AppError('Pembeli tidak ditemukan.', 404);
    state.customers.splice(index, 1);
    for (const record of state.invitations) {
      if (record.customerId === id) delete record.customerId;
    }
    for (const order of state.orders) {
      if (order.customerId === id) order.customerId = null;
    }
    return;
  }
  if (kind === 'access') {
    const record = findRecord(state, id);
    if (!record.access) throw new AppError('Akses pembeli tidak ditemukan.', 404);
    delete record.access;
    record.revision++;
    record.updatedAt = new Date().toISOString();
    return;
  }
  throw new AppError('Jenis user tidak dikenali.', 400);
}
