// A shop for the tests: the four plain designs at one price, all others at another, the way it was before every
// design got its own.
import { setelanAwal } from '../src/harga.js';
import { availableTemplates } from '../src/templates.js';
import { fromTiers } from '../server/shop.mjs';

/** What the admin page sends when it saves the catalogue. */
export function shopInput(klasik, istimewa, { strike = 100000, percent = 10, promoUntil = '', custom = {}, designs = {}, categories } = {}) {
  const prices = fromTiers({ klasik, istimewa }), first = setelanAwal().shop;
  return { categories: categories || first.categories, designs: Object.fromEntries(availableTemplates.map(({ id, group }) => [id, { category: group, price: prices[id], hidden: false, ...designs[id] }])), custom: { ...first.custom, ...custom }, strike, percent, promoUntil };
}
