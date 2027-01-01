// The shop: what is in it, in which category and for how much. The same sums on the server, in the admin and on the
// front page. All amounts are whole rupiah.
import { availableTemplates, CUSTOM, groups } from './templates.js';

/**
 * `shop.designs` says for every design where it stands, what it costs (null: not decided yet) and whether visitors see
 * it. An invitation made to order is sold beside them, under the id 'custom'.
 */
export const setelanAwal = () => ({
  shop: { categories: Object.entries(groups).map(([id, name]) => ({ id, name })), designs: {}, custom: { on: true, text: '', price: null } },
  strike: 100000, promoUntil: '', percent: 10, featured: { on: false, title: '', intro: '', until: '', items: [] }, templates: {},
});

export const rupiah = amount => `Rp${new Intl.NumberFormat('id-ID').format(amount)}`;
/** Today as YYYY-MM-DD where the couples live, so a promo ends at midnight in Jakarta and not in Greenwich. */
export const hariIni = (now = Date.now()) => new Date(now + 7 * 3600_000).toISOString().slice(0, 10);
export const tanggal = day => new Date(`${day}T00:00:00Z`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
/** Typed amounts may carry dots and "Rp"; only the digits count. Empty means: not decided yet. */
export const angka = value => { const digits = String(value ?? '').replace(/\D/g, ''); return digits ? Number(digits) : null; };

/** The admin's price of a design, or of an invitation made to order. */
export const hargaDasar = ({ shop }, id) => (id === CUSTOM.id ? shop.custom : shop.designs[id])?.price ?? null;
/** The admin's price is the floor: a member who asked for less, or for nothing yet, sells at the admin's price. */
export const hargaAnggota = (settings, id, member) => { const base = hargaDasar(settings, id); return base == null ? null : Math.max(base, member?.asks?.[id] ?? base); };

/**
 * What a design costs today: `now` is what the couple pays and `normal` the price struck through beside it.
 * Once the promo date has passed the normal price really applies and nothing is struck through any more.
 */
export function hargaKini(settings, id, member = null, day = hariIni()) {
  const price = hargaAnggota(settings, id, member);
  if (price == null) return null;
  const normal = price + settings.strike, over = Boolean(settings.promoUntil) && day > settings.promoUntil;
  return over ? { now: normal, normal: null } : { now: price, normal: settings.strike ? normal : null };
}
/** What the platform keeps of one sale and what stays with the member. */
export const potong = (price, percent) => { const cut = Math.round(price * percent / 100); return { cut, keep: price - cut }; };

/** Nobody can pay nothing with QRIS, so something always remains. */
export const SISA = 1000;
/** What a promo code takes off: a part of the price, or an amount. */
export function denganKode(price, { kind, value }) {
  const cut = Math.max(0, Math.min(price - SISA, kind === 'persen' ? Math.round(price * value / 100) : value));
  return { cut, now: price - cut };
}
export const potongan = ({ kind, value }) => kind === 'persen' ? `${value}%` : rupiah(value);

/** The shop window: every category with its designs in the order visitors see them. Empty ones are left to the caller. */
export function etalase({ categories, designs }) {
  // Within a category the peoples of the archipelago come first; everything else keeps the order of src/templates.js.
  const rank = template => template.category.startsWith('Adat') ? 0 : 1;
  return categories.map(category => ({ ...category, items: availableTemplates.filter(template => designs[template.id]?.category === category.id).sort((a, b) => rank(a) - rank(b)) }));
}
