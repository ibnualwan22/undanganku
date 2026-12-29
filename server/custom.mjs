// Invitations made to order. From the order until the admin publishes it, the buyer sees how far the work is and
// nothing else. After that it is an invitation like every other one.
import { AppError } from './schema.mjs';
import { amount, day, text } from './shop.mjs';
import { setFee } from './members.mjs';
import { story } from './orders.mjs';

/** Handing over happens once: taking the invitation offline later does not lock the buyer out again. */
export const inProgress = record => Boolean(record.custom && !record.publishedAt);
/** For the buyer, while the work is going on. */
export function progress(state, record) {
  const { brief, eta, note } = record.custom, seller = state.members.find(item => item.id === record.ownerId);
  return { id: record.id, progress: { brief, eta, note, since: record.createdAt, seller: seller ? { name: seller.name, phone: seller.phone } : null } };
}
/** For the people who make it. `paid` is what came in through the site. */
export function workInfo(state, record) {
  const order = state?.orders.find(item => item.invitationId === record.id);
  return { ...record.custom, paid: order?.price ?? null, code: order?.code || '' };
}
export function saveWork(state, record, input, admin) {
  const { custom } = record; Object.assign(custom, { brief: story(input.brief), eta: day(input.eta), note: text(input.note, 600) });
  if (!admin || input.price === undefined) return;
  const price = amount(input.price, 'Harga'); if (price === custom.price) return;
  custom.price = price || null;
  // The share of a member follows the price that was agreed, until it has been handed over.
  if (record.fee && !record.fee.paidAt && !record.fee.payout) { record.fee.price = null; setFee(state, record); }
}
export function checkHandedOver(record) { if (inProgress(record)) throw new AppError('Undanganmu masih kami kerjakan. Kamu bisa membukanya begitu selesai.', 403); }
