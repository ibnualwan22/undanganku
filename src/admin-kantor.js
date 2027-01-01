// The office pages: dashboards, featured designs, unified user management (Anggota & Pembeli), and revenue sharing.
import { angka, etalase, hargaAnggota, hargaDasar, potong, rupiah } from './harga.js';
import { availableTemplates, CUSTOM, findOffer, findTemplate } from './templates.js';
import { createCatalogPages, katalogTabs } from './admin-katalog.js';
import { createOrderPages } from './admin-pesanan.js';
import { adminBerandaHtml, memberBerandaHtml } from './admin-beranda.js';
import { createUserPages } from './admin-user.js';
import { cover } from './template-picker.js';
import { escapeHTML as e } from './utils.js';

const OWNER = '6281227225453', SHOWCASE = 6;
const heading = (title, text, action = '') => `<div class="workspace-heading"><div><h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</div>${action}</div>`;
const money = (id, label, value, hint = '', more = '') => `<div class="studio-field"><label for="${id}">${label}</label><div class="uang"><span aria-hidden="true">Rp</span><input id="${id}" name="${id}" inputmode="numeric" autocomplete="off" value="${value == null ? '' : new Intl.NumberFormat('id-ID').format(value)}" ${more}/></div>${hint ? `<small>${hint}</small>` : ''}</div>`;
const memberLink = code => `${location.origin}/dari/${code}`;
const chat = (phone, text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
const phoneText = phone => phone.replace(/^62/, '0').replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3');

export function createOffice({ root, icon, api, notify, state, shell, go, showCredentials, rows }) {
  const $ = selector => root.querySelector(selector), member = () => state.me?.member;
  let draft = null; // what is being chosen on the Sorotan page
  let chartYear = '';
  const sim = { id: '', price: null, count: 1 };

  // ---- featured designs, for the admin
  const typedFeatured = () => { if (!$('#sorot-form')) return; Object.assign(draft, { on: $('#sorot-on').checked, title: $('#sorot-judul').value, intro: $('#sorot-teks').value, until: $('#sorot-sampai').value }); root.querySelectorAll('[data-sorot-label]').forEach(input => { draft.items[Number(input.dataset.sorotLabel)].label = input.value; }); };
  const sorotan = {
    menu: 'katalog',
    async load() { ({ settings: state.settings } = await api('/api/admin/settings')); draft = structuredClone(state.settings.featured); },
    html() {
      return `${heading('Katalog', 'Desain yang ditonjolkan di halaman depan, tepat di bawah tampilan adat. Pakai untuk desain baru atau yang sedang musimnya.')}${katalogTabs('sorotan')}<form id="sorot-form"><div class="kolom lebar-kiri"><section class="panel"><h2>Pilih desain</h2><p>Paling banyak ${SHOWCASE}. Angka menunjukkan urutan tampil.</p>
        <div class="sorot-pilihan">${availableTemplates.map(template => { const at = draft.items.findIndex(item => item.id === template.id); return `<button type="button" data-sorot="${template.id}" aria-pressed="${at >= 0}">${at >= 0 ? `<b>${at + 1}</b>` : ''}<img src="${e(cover(template.id, state.settings))}" alt="" loading="lazy"/>${e(template.name)}${state.settings.shop.designs[template.id].hidden ? '<small>Tidak tampil</small>' : ''}</button>`; }).join('')}</div></section>
        <div class="tumpuk"><section class="panel"><label class="toggle-row" style="padding:0 0 18px;border:0"><span><strong>Tampilkan sorotan</strong><small>Matikan kapan saja, pilihannya tetap tersimpan.</small></span><span class="toggle"><input type="checkbox" id="sorot-on" ${draft.on ? 'checked' : ''}/><span></span></span></label>
          <div class="studio-field"><label for="sorot-judul">Judul</label><input id="sorot-judul" maxlength="60" value="${e(draft.title)}" placeholder="Contoh: Desain terbaru"/></div><div class="studio-field"><label for="sorot-teks">Kalimat pendek (boleh kosong)</label><input id="sorot-teks" maxlength="160" value="${e(draft.intro)}"/></div><div class="studio-field"><label for="sorot-sampai">Tampil sampai (boleh kosong)</label><input type="date" id="sorot-sampai" value="${e(draft.until)}"/><small>Setelah tanggal ini, sorotan hilang sendiri dari halaman depan.</small></div></section>
          <section class="panel"><h2>Urutan dan label</h2>${draft.items.length ? `<ol class="sorot-isi">${draft.items.map((item, i) => `<li><img src="${e(cover(item.id, state.settings))}" alt=""/><div><strong>${e(findTemplate(item.id)?.name || item.id)}</strong><input data-sorot-label="${i}" maxlength="24" value="${e(item.label)}" placeholder="Label, contoh: Baru" aria-label="Label ${e(findTemplate(item.id)?.name || item.id)}"/></div><div><button type="button" class="icon-button" data-sorot-naik="${i}" ${i ? '' : 'disabled'} aria-label="Naikkan">${icon('up')}</button><button type="button" class="icon-button" data-sorot-naik="${i + 1}" ${i < draft.items.length - 1 ? '' : 'disabled'} aria-label="Turunkan">${icon('down')}</button></div></li>`).join('')}</ol>` : '<p>Belum ada desain yang dipilih.</p>'}</section></div></div>
        <div class="aksi-bawah"><button class="studio-button primary" type="submit">Simpan sorotan</button><a class="text-button" href="/" target="_blank" rel="noopener">Lihat halaman depan ${icon('external')}</a></div></form>`;
    },
    click(button) {
      const { sorot, sorotNaik } = button.dataset; if (sorot === undefined && sorotNaik === undefined) return false; typedFeatured();
      if (sorot) { const at = draft.items.findIndex(item => item.id === sorot); if (at >= 0) draft.items.splice(at, 1); else if (draft.items.length >= SHOWCASE) { notify(`Paling banyak ${SHOWCASE} desain. Lepas salah satu dulu.`); return true; } else { if (!draft.items.length && !draft.on) draft.on = true; draft.items.push({ id: sorot, label: '' }); } }
      else { const i = Number(sorotNaik); [draft.items[i - 1], draft.items[i]] = [draft.items[i], draft.items[i - 1]]; }
      repaint(sorot ? `[data-sorot="${sorot}"]` : ''); return true;
    },
    async submit() { typedFeatured(); ({ settings: state.settings } = await api('/api/admin/settings', 'PUT', { featured: draft })); draft = structuredClone(state.settings.featured); repaint(); notify(draft.on ? 'Sorotan tersimpan dan sudah tampil di halaman depan.' : 'Sorotan tersimpan, tetapi belum ditampilkan.'); },
  };

  // ---- unified users (Anggota + Pembeli): admin-user.js
  const { user } = createUserPages({ root, icon, api, notify, state, go, repaint, heading, phoneText, showCredentials, rows });

  // ---- orders and the money that still has to move: admin-pesanan.js
  const { pesanan, setoran } = createOrderPages({ root, icon, api, notify, state, repaint, loadMe, heading, chat, phoneText, OWNER });

  // ---- a member's own pages + admin dashboard
  async function loadMe() { state.me = await api('/api/admin/me'); }
  /** What this member can sell with a price, in the categories of the catalogue. */
  const sellable = () => { const { shop } = state.me.settings, priced = id => hargaDasar(state.me.settings, id) != null; return [...etalase(shop).map(shelf => ({ name: shelf.name, items: shelf.items.filter(({ id }) => !shop.designs[id].hidden && priced(id)) })), { name: 'Dibuat khusus', items: shop.custom.on && priced(CUSTOM.id) ? [CUSTOM] : [] }].filter(shelf => shelf.items.length); };
  const sellsAt = id => id ? hargaAnggota(state.me.settings, id, member()) : null;
  function simulate() {
    const base = sim.id ? hargaDasar(state.me.settings, sim.id) : null, price = sim.price ?? sellsAt(sim.id), low = price != null && base != null && price < base, { cut, keep } = potong(price || 0, state.me.settings.percent), n = sim.count;
    return { base, price, low, cut: cut * n, keep: keep * n, total: (price || 0) * n, n };
  }
  function paintSim() {
    if (!$('#sim-hasil')) return;
    const { base, price, low, cut, keep, total, n } = simulate(), { percent } = state.me.settings;
    $('#sim-hasil').innerHTML = price == null ? '<p>Harga desain belum ditentukan pengelola.</p>' : `<div class="belah" aria-hidden="true"><i style="width:${percent}%"></i></div><dl><div><dt>Dibayar pembeli${n > 1 ? `, ${n} undangan` : ''}</dt><dd>${rupiah(total)}</dd></div><div><dt><i class="potong"></i>Dipotong ${percent}% untuk Aksara</dt><dd>${rupiah(cut)}</dd></div><div class="terima"><dt><i></i>Kamu terima</dt><dd>${rupiah(keep)}</dd></div></dl>`;
    $('#sim-batas').textContent = base == null ? '' : low ? `Paling rendah ${rupiah(base)}.` : `Paling rendah ${rupiah(base)}. Kamu boleh memasang lebih tinggi.`;
    const use = $('[data-sim-pakai]'); use.hidden = price == null || low || price === sellsAt(sim.id); use.textContent = `Jual ${findOffer(sim.id)?.name || ''} seharga ${rupiah(price || 0)}`;
  }
  const beranda = {
    menu: 'beranda',
    async load() {
      if (state.session.role === 'admin') {
        const [dashboard, { settings }, { invitations }] = await Promise.all([api('/api/admin/dashboard'), api('/api/admin/settings'), api('/api/admin/invitations')]);
        state.dashboard = dashboard;
        state.settings = settings;
        state.records = invitations;
        if (!dashboard.revenue.years.includes(chartYear)) chartYear = dashboard.revenue.years[0] || '';
        return;
      }
      await loadMe();
      const [dashboard, { invitations }] = await Promise.all([api('/api/admin/dashboard'), api('/api/admin/invitations')]);
      state.dashboard = dashboard;
      state.records = invitations;
      if (!dashboard.revenue.years.includes(chartYear)) chartYear = dashboard.revenue.years[0] || '';
      sim.price = null;
      const all = sellable().flatMap(shelf => shelf.items);
      if (!all.some(({ id }) => id === sim.id)) sim.id = all[0]?.id || '';
    },
    html() {
      if (state.session.role === 'admin') {
        return adminBerandaHtml({ dashboard: state.dashboard, settings: state.settings, year: chartYear, icon, heading });
      }
      const m = member(), link = memberLink(m.code), recent = [...state.records].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);
      const simHtml = `<section class="simulasi" aria-labelledby="sim-judul"><div><h2 id="sim-judul">Berapa yang kamu terima?</h2><p>Potongan ${state.me.settings.percent}% dihitung dari harga jualmu.</p><div class="studio-field"><label for="sim-desain">Desain</label><select id="sim-desain" ${sim.id ? '' : 'disabled'}>${sellable().map(shelf => `<optgroup label="${e(shelf.name)}">${shelf.items.map(({ id, name }) => `<option value="${id}" ${id === sim.id ? 'selected' : ''}>${e(name)}</option>`).join('')}</optgroup>`).join('')}</select></div>
          ${money('sim-harga', 'Harga jual', sim.price ?? sellsAt(sim.id), '<span id="sim-batas"></span>')}<div class="studio-field"><label for="sim-jumlah">Undangan terjual</label><input type="number" id="sim-jumlah" min="1" max="999" value="${sim.count}"/></div></div>
          <div><div id="sim-hasil" aria-live="polite"></div><br/><button type="button" class="studio-button secondary" data-sim-pakai hidden></button></div></section>`;
      return memberBerandaHtml({ dashboard: state.dashboard, member: m, link, simHtml, recentRows: rows(recent), year: chartYear, settings: state.me.settings, icon, heading });
    },
    mounted() { if (state.session.role === 'member') paintSim(); },
    input(input) {
      if (input.dataset.chartYear !== undefined) { chartYear = input.value; repaint('[data-chart-year]'); return; }
      if (state.session.role !== 'member') return;
      if (input.id === 'sim-desain') { sim.id = input.value; sim.price = null; $('#sim-harga').value = new Intl.NumberFormat('id-ID').format(sellsAt(sim.id)); }
      if (input.id === 'sim-harga') sim.price = angka(input.value);
      if (input.id === 'sim-jumlah') sim.count = Math.min(999, Math.max(1, Number(input.value) || 1));
      paintSim();
    },
    async click(button) {
      if (button.dataset.simPakai === undefined) return false;
      const { price } = simulate(); state.me = await api('/api/admin/me', 'PUT', { asks: { [sim.id]: price } }); sim.price = null; repaint(); notify('Harga jualmu tersimpan dan sudah tampil di katalogmu.'); return true;
    },
  };
  // ---- categories, prices and promo codes: admin-katalog.js
  const catalog = createCatalogPages({ root, icon, api, notify, state, go, repaint, loadMe, heading, money, phoneText });

  const media = {
    async load() { state.session = await api('/api/session'); },
    html() {
      const { storage } = state.session;
      return `${heading('Penyimpanan foto dan musik', 'File diunggah dari editor undangan.')}<div class="panel" style="max-width:760px"><p><span class="badge ${storage.ready ? 'published' : ''}">${storage.ready ? 'Siap digunakan' : 'Perlu diatur'}</span></p><br/><h2>${storage.provider === 'cloudinary' ? 'Cloudinary' : 'Penyimpanan lokal'}</h2><p>${e(storage.message)}</p><br/><h3>Menghubungkan Cloudinary</h3><p class="muted">Isi <code>CLOUDINARY_CLOUD_NAME</code>, <code>CLOUDINARY_API_KEY</code>, dan <code>CLOUDINARY_API_SECRET</code> di pengaturan server, biarkan <code>MEDIA_STORAGE=auto</code>, lalu jalankan ulang server. File yang sudah diunggah tetap di tempat lamanya.</p><br/><p class="muted">Gambar JPG, PNG, atau WebP sampai 10 MB. Musik MP3, WAV, atau OGG sampai 20 MB.</p></div>`;
    },
  };

  const pages = { beranda, pesanan, ...catalog, sorotan, user, anggota: user, setoran, media };
  const allowed = name => name in pages && (state.session.role === 'member' ? ['beranda', 'pesanan', 'harga-saya', 'setoran'] : ['beranda', 'pesanan', 'katalog', 'promo', 'sorotan', 'user', 'anggota', 'setoran', 'media']).includes(name);
  let page = null;
  function repaint(focus = '') { shell(`<div class="workspace">${page.html()}</div>`, page.menu || state.page.name); page.mounted?.(); if (focus) $(focus)?.focus({ preventScroll: true }); }
  return {
    has: allowed,
    async open(name, still = () => true) { const next = pages[name]; await next.load?.(); if (!still()) return; page = next; repaint(); },
    close() { page = null; },
    unsaved: () => Boolean(page?.unsaved?.()),
    input(input) { if (!page) return false; page.input?.(input); return true; },
    async click(button) { return Boolean(page && await page.click?.(button)); },
    async submit() { if (!page?.submit) return false; await page.submit(); return true; },
  };
}
