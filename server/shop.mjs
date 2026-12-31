// What the admin arranges under Katalog: categories, the price of every design, invitations made to order, the
// featured designs and the promo codes.
import { randomUUID } from 'node:crypto';
import { AppError } from './schema.mjs';
import { angka, denganKode, hariIni, potongan, rupiah, setelanAwal, SISA, tanggal } from '../src/harga.js';
import { availableTemplates, CUSTOM, exclusiveTemplates, findOffer } from '../src/templates.js';

export const text = (value, max) => String(value ?? '').trim().slice(0, max);
export const day = value => { const result = text(value, 10); if (result && (!/^\d{4}-\d{2}-\d{2}$/.test(result) || !Number.isFinite(Date.parse(result)))) throw new AppError('Tanggal tidak valid.'); return result; };
const MAX_PRICE = 50_000_000;
export const amount = (value, label) => { const result = angka(value); if (result != null && result > MAX_PRICE) throw new AppError(`${label} paling banyak ${rupiah(MAX_PRICE)}.`); return result; };
const price = (value, label) => { const result = amount(value, label); if (result != null && result < SISA) throw new AppError(`${label} paling sedikit ${rupiah(SISA)}. Kosongkan kalau belum ditentukan.`); return result; };

/** Shops from before had one price for the four plain designs and one for the rest. Each design starts with that price. */
export const fromTiers = prices => Object.fromEntries(availableTemplates.map(({ id, tier }) => [id, prices?.[tier || 'istimewa'] ?? null]));
/** Every design has a place, also one that was added to the site after the admin last saved. That one has no price yet. */
export function shopOf({ shop, prices }) {
  const first = setelanAwal().shop, categories = shop?.categories?.length ? shop.categories : first.categories, old = shop ? {} : fromTiers(prices);
  const designs = Object.fromEntries(availableTemplates.map(({ id, group }) => {
    const own = shop?.designs?.[id], home = own?.category ?? group;
    return [id, { category: categories.some(item => item.id === home) ? home : categories[0].id, price: own?.price ?? old[id] ?? null, hidden: own?.hidden === true }];
  }));
  return { categories, designs, custom: { ...first.custom, ...shop?.custom } };
}

export function saveShop(state, input) {
  const { settings } = state, categories = [], names = new Set();
  for (const item of Array.isArray(input?.categories) ? input.categories : []) {
    const id = text(item?.id, 40), name = text(item?.name, 30);
    if (!/^[a-z0-9-]{1,40}$/.test(id) || categories.some(other => other.id === id)) throw new AppError('Kategori tidak valid. Muat ulang halaman.');
    if (!name) throw new AppError('Setiap kategori perlu nama.');
    if (names.has(name.toLowerCase())) throw new AppError(`Ada dua kategori bernama ${name}. Ganti salah satunya.`);
    names.add(name.toLowerCase()); categories.push({ id, name });
  }
  if (!categories.length) throw new AppError('Sisakan minimal satu kategori.');
  if (categories.length > 20) throw new AppError('Paling banyak 20 kategori.');
  const designs = {};
  for (const { id, name } of availableTemplates) {
    const item = input?.designs?.[id], old = settings.shop.designs[id];
    // A design the page did not know yet stays as it is.
    if (!item) { designs[id] = { ...old, category: categories.some(({ id }) => id === old.category) ? old.category : categories[0].id }; continue; }
    if (!categories.some(({ id }) => id === item.category)) throw new AppError(`Pilih kategori untuk ${name}.`);
    designs[id] = { category: item.category, price: price(item.price, `Harga ${name}`), hidden: item.hidden === true };
  }
  const custom = { on: input?.custom?.on === true, text: text(input?.custom?.text, 160), price: price(input?.custom?.price, 'Harga undangan custom') };
  const percent = Number(input?.percent);
  if (!Number.isInteger(percent) || percent < 0 || percent > 50) throw new AppError('Potongan diisi 0 sampai 50 persen.');
  Object.assign(settings, { shop: { categories, designs, custom }, strike: amount(input?.strike, 'Selisih harga coret') ?? 0, promoUntil: day(input?.promoUntil), percent });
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
/** Designs that are not in the catalogue are for the admin alone, and so are those that were made for a single client. */
export const hiddenDesigns = state => [...Object.entries(state?.settings.shop.designs || {}).filter(([, item]) => item.hidden).map(([id]) => id), ...exclusiveTemplates.map(({ id }) => id)];
/** Something a visitor may order right now, or nothing. */
export const onSale = ({ shop }, id) => id === CUSTOM.id ? shop.custom.on ? CUSTOM : null : shop.designs[id] && !shop.designs[id].hidden ? findOffer(id) : null;

// ---- promo codes
const lapsed = (promo, today) => Boolean(promo.until) && today > promo.until;
const works = (promo, member, today) => promo.on && !lapsed(promo, today) && (!member || promo.members);
const plain = value => text(value, 40).toUpperCase().replace(/\s/g, '');
function details(state, input, id) {
  const code = plain(input?.code), kind = input?.kind === 'persen' ? 'persen' : 'rupiah', value = amount(input?.value, 'Potongan');
  if (!/^[A-Z0-9-]{3,20}$/.test(code)) throw new AppError('Kode terdiri dari 3–20 huruf, angka, atau tanda hubung, tanpa spasi.');
  if (state.promos.some(item => item.id !== id && item.code === code)) throw new AppError(`Kode ${code} sudah ada.`, 409);
  if (kind === 'persen' && !(value >= 1 && value <= 90)) throw new AppError('Potongan persen diisi 1 sampai 90.');
  if (kind === 'rupiah' && !(value >= 1000)) throw new AppError('Potongan rupiah paling sedikit Rp1.000.');
  return { code, kind, value, until: day(input?.until), members: input?.members === true, on: input?.on !== false };
}
const findPromo = (state, id) => { const promo = state.promos.find(item => item.id === id); if (!promo) throw new AppError('Kode promo tidak ditemukan.', 404); return promo; };
export function addPromo(state, input) {
  if (state.promos.length >= 200) throw new AppError('Batas 200 kode promo tercapai. Hapus yang sudah tidak dipakai.');
  state.promos.push({ id: randomUUID(), createdAt: new Date().toISOString(), ...details(state, input) });
}
export const changePromo = (state, id, input) => { Object.assign(findPromo(state, id), details(state, input, id)); };
/** Orders carry their own copy of what the code did, so removing one changes nothing that was sold. */
export const removePromo = (state, id) => { findPromo(state, id); state.promos = state.promos.filter(item => item.id !== id); };
export function promoRows(state, today = hariIni()) {
  const sold = state.orders.filter(order => order.status === 'lunas' && order.promo);
  return state.promos.map(promo => { const used = sold.filter(order => order.promo.id === promo.id); return { ...promo, lapsed: lapsed(promo, today), used: used.length, given: used.reduce((sum, order) => sum + order.promo.cut, 0) }; }).sort((a, b) => (b.on && !b.lapsed) - (a.on && !a.lapsed) || b.createdAt.localeCompare(a.createdAt));
}
/** For members: the codes that lower the price of what they sell. */
export const memberPromos = (state, today = hariIni()) => state.promos.filter(promo => works(promo, true, today)).map(({ code, kind, value, until }) => ({ code, kind, value, until }));
/** The code a buyer typed, or the reason why it does not count. */
export function promoFor(state, typed, member, today = hariIni()) {
  const promo = state.promos.find(item => item.code === plain(typed));
  if (!promo?.on) throw new AppError('Kode promo itu tidak ditemukan. Periksa lagi ejaannya.', 404);
  if (lapsed(promo, today)) throw new AppError(`Kode ${promo.code} hanya berlaku sampai ${tanggal(promo.until)}.`, 409);
  if (member && !promo.members) throw new AppError(`Kode ${promo.code} tidak berlaku di katalog ini.`, 409);
  return promo;
}
/** What the buyer sees after typing a code. */
export const promoOffer = (promo, price) => ({ code: promo.code, off: potongan(promo), until: promo.until, price, ...denganKode(price, promo) });
export const hasPromo = (state, member, today = hariIni()) => state.promos.some(promo => works(promo, Boolean(member), today));
