import { etalase, hargaKini, rupiah } from './harga.js';
import { CUSTOM, exclusiveTemplates } from './templates.js';
import { escapeHTML as e } from './utils.js';

const KHUSUS = 'khusus';
export const cover = (id, settings) => settings?.templates?.[id]?.cover || `/assets/katalog/${id}.webp`;

/** Choosing a design for a new invitation: the same covers and categories as the public catalogue. */
export function templatePicker(settings, member, own) {
  const { shop } = settings, price = id => { const at = hargaKini(settings, id, member); return at ? rupiah(at.now) : 'Belum ada harga'; };
  const shelves = etalase(shop).map(shelf => ({ ...shelf, items: shelf.items.filter(({ id }) => !own || !shop.designs[id].hidden) })).filter(shelf => shelf.items.length);
  const card = (id, name, note, group, action, preview = '') => `<article class="template-option" data-template-card="${id}" data-group="${e(group)}">
      ${preview ? `<a href="${preview}" target="_blank" rel="noopener" aria-label="Coba ${e(name)} (tab baru)">` : '<span class="gambar">'}<img src="${e(cover(id, settings))}" width="600" height="800" alt="" loading="lazy"/>${preview ? '</a>' : '</span>'}
      <h2>${e(name)}</h2><p>${note}</p>
      <div><button class="studio-button primary" data-action="choose-template" data-template="${id}">${action}</button></div>
    </article>`;
  return `<div class="workspace template-workspace">
    <div class="workspace-heading"><div><h1 tabindex="-1">Pilih desain</h1><p>Undangan baru tersimpan sebagai draft. Desainnya masih bisa diganti nanti tanpa mengisi ulang.</p></div></div>
    <div class="list-tools"><div class="chips" role="group" aria-label="Kategori desain">${[['', 'Semua'], ...shelves.map(({ id, name }) => [id, name]), ...(own ? [] : [[KHUSUS, 'Khusus klien']]), [CUSTOM.id, CUSTOM.name]].map(([id, label]) => `<button type="button" data-design-group="${e(id)}" aria-pressed="${!id}">${e(label)}</button>`).join('')}</div></div>
    <div class="template-options">${shelves.flatMap(shelf => shelf.items.map(({ id, name, category, preview }) => card(id, name, `${e(category)} · ${shop.designs[id].hidden ? 'tidak tampil di katalog' : price(id)}`, shelf.id, 'Pakai desain', preview))).join('')}${own ? '' : exclusiveTemplates.map(({ id, name, category, preview }) => card(id, name, `${e(category)} · dibuat untuk satu klien, tidak ada di katalog`, KHUSUS, 'Pakai desain', preview)).join('')}${card(CUSTOM.id, CUSTOM.name, 'Pembeli melihat statusnya dulu, sampai undangannya diterbitkan.', CUSTOM.id, 'Buat sesi custom')}</div>
  </div>`;
}
