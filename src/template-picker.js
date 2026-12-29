import { hargaKini, rupiah } from './harga.js';
import { availableTemplates, groups, tierOf } from './templates.js';
import { escapeHTML as e } from './utils.js';

export const cover = id => `/assets/katalog/${id}.webp`;

/** Choosing a design for a new invitation: the same covers and groups as the public catalogue. */
export function templatePicker(settings, member) {
  const order = Object.keys(groups), designs = [...availableTemplates].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  const price = template => { const at = settings && hargaKini(settings, tierOf(template), member); return at ? ` · ${rupiah(at.now)}` : ''; };
  return `<div class="workspace template-workspace">
    <div class="workspace-heading"><div><h1 tabindex="-1">Pilih desain</h1><p>Undangan baru tersimpan sebagai draft. Desainnya masih bisa diganti nanti tanpa mengisi ulang.</p></div></div>
    <div class="list-tools"><div class="chips" role="group" aria-label="Kelompok desain">${[['', 'Semua'], ...Object.entries(groups)].map(([id, label]) => `<button type="button" data-design-group="${id}" aria-pressed="${!id}">${e(label)}</button>`).join('')}</div></div>
    <div class="template-options">${designs.map(template => `<article class="template-option" data-template-card="${template.id}" data-group="${e(template.group)}">
      <a href="${template.preview}" target="_blank" rel="noopener" aria-label="Coba ${e(template.name)} (tab baru)"><img src="${cover(template.id)}" width="600" height="800" alt="" loading="lazy"/></a>
      <h2>${e(template.name)}</h2><p>${e(template.category)}${price(template)}</p>
      <div><button class="studio-button primary" data-action="choose-template" data-template="${template.id}">Pakai desain</button></div>
    </article>`).join('')}</div>
  </div>`;
}
