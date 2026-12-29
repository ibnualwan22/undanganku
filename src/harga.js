// Prices, the same sums on the server, in the admin and on the front page. All amounts are whole rupiah.
export const TINGKAT = { klasik: 'Klasik', istimewa: 'Istimewa' };
export const setelanAwal = () => ({ prices: { klasik: null, istimewa: null }, strike: 100000, promoUntil: '', percent: 10, featured: { on: false, title: '', intro: '', until: '', items: [] } });

export const rupiah = amount => `Rp${new Intl.NumberFormat('id-ID').format(amount)}`;
/** Today as YYYY-MM-DD where the couples live, so a promo ends at midnight in Jakarta and not in Greenwich. */
export const hariIni = (now = Date.now()) => new Date(now + 7 * 3600_000).toISOString().slice(0, 10);
export const tanggal = day => new Date(`${day}T00:00:00Z`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
/** Typed amounts may carry dots and "Rp"; only the digits count. Empty means: not decided yet. */
export const angka = value => { const digits = String(value ?? '').replace(/\D/g, ''); return digits ? Number(digits) : null; };

/** The admin's price is the floor: a member who asked for less, or for nothing yet, sells at the admin's price. */
export const hargaAnggota = (settings, tier, member) => { const base = settings.prices[tier]; return base == null ? null : Math.max(base, member?.prices?.[tier] ?? base); };

/**
 * What a design costs today: `now` is what the couple pays and `normal` the price struck through beside it.
 * Once the promo date has passed the normal price really applies and nothing is struck through any more.
 */
export function hargaKini(settings, tier, member = null, day = hariIni()) {
  const price = hargaAnggota(settings, tier, member);
  if (price == null) return null;
  const normal = price + settings.strike, over = Boolean(settings.promoUntil) && day > settings.promoUntil;
  return over ? { now: normal, normal: null } : { now: price, normal: settings.strike ? normal : null };
}
/** What the platform keeps of one sale and what stays with the member. */
export const potong = (price, percent) => { const cut = Math.round(price * percent / 100); return { cut, keep: price - cut }; };
