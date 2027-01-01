// The shop, for the admin: categories, the price of every design, invitations made to order and promo codes. For a
// member: the own price of every design. Three entries for the office: `katalog`, `promo` and `harga-saya`.
import { angka, denganKode, etalase, hargaAnggota, hargaDasar, hargaKini, potong, potongan, rupiah, tanggal } from './harga.js';
import { availableTemplates, CUSTOM, findOffer } from './templates.js';
import { cover } from './template-picker.js';
import { escapeHTML as e } from './utils.js';

const digits = value => value == null ? '' : new Intl.NumberFormat('id-ID').format(value);
export const sample = at => at ? `${at.normal ? `<s>${rupiah(at.normal)}</s>` : ''}<strong>${rupiah(at.now)}</strong>` : '<strong>Tanya harga</strong>';
/** The three pages that decide what visitors see share one entry in the menu. */
export const katalogTabs = active => `<nav class="chips subnav" aria-label="Bagian katalog">${[['katalog', 'Desain & harga'], ['promo', 'Kode promo'], ['sorotan', 'Sorotan']].map(([id, label]) => `<button type="button" data-go="${id}" aria-pressed="${id === active}">${label}</button>`).join('')}</nav>`;

export function createCatalogPages({ root, icon, api, notify, state, go, repaint, loadMe, heading, money, phoneText }) {
  const $ = selector => root.querySelector(selector), many = selector => [...root.querySelectorAll(selector)];
  const price = (id, value, name, attributes = '') => `<div class="uang"><span aria-hidden="true">Rp</span><input data-harga="${id}" inputmode="numeric" autocomplete="off" value="${digits(value)}" aria-label="Harga ${e(name)}" ${attributes}/></div>`;
  const bulk = (category, list) => list.length > 1 ? `<div class="samakan"><label for="semua-${category.id}">Satu harga untuk semua</label><div class="uang"><span aria-hidden="true">Rp</span><input id="semua-${category.id}" data-semua="${category.id}" inputmode="numeric" autocomplete="off"/></div><button type="button" class="studio-button secondary" data-pasang="${category.id}">Pasang ke ${list.length} desain</button></div>` : '';

  // ---- the catalogue. Everything is changed in `draft` first and goes live with one button.
  let draft = null, before = '';
  const fresh = () => { const { shop, strike, promoUntil, percent } = state.settings; draft = structuredClone({ ...shop, strike, promoUntil, percent }); before = JSON.stringify(draft); };
  const changed = () => Boolean(draft) && JSON.stringify(draft) !== before;
  const asSettings = () => ({ shop: draft, strike: draft.strike ?? 0, promoUntil: draft.promoUntil, percent: draft.percent });
  function paint() {
    const known = [...availableTemplates, CUSTOM].find(({ id }) => hargaDasar(asSettings(), id)), base = known && hargaDasar(asSettings(), known.id), { cut, keep } = potong(base || 0, draft.percent || 0);
    $('#contoh-coret').innerHTML = base ? `<span class="muted">${e(known.name)} di katalog</span>${sample(hargaKini({ ...asSettings(), promoUntil: '' }, known.id))}` : '<span class="muted">Isi harga satu desain dulu untuk melihat contohnya.</span>';
    $('#contoh-potongan').textContent = base ? `Dari undangan ${rupiah(base)}, kamu menerima ${rupiah(cut)} dan anggota ${rupiah(keep)}.` : 'Isi harga dulu untuk melihat contohnya.';
    $('#contoh-promo').textContent = draft.promoUntil ? `Mulai sehari setelah ${tanggal(draft.promoUntil)}, harga normal yang berlaku dan coretannya hilang.` : 'Kosongkan kalau belum ada tanggalnya. Coretannya tampil terus.';
    $('#contoh-custom').textContent = !draft.custom.on ? 'Kartu Custom tidak tampil di katalog.' : draft.custom.price ? 'Tombolnya “Pesan”. Pembeli menulis ceritanya, membayar, lalu melihat pengerjaannya di akunnya.' : 'Harganya kosong, jadi tombolnya “Konsultasi lewat WhatsApp”.';
    const open = availableTemplates.filter(({ id }) => !draft.designs[id].hidden && !draft.designs[id].price).length; $('#tanpa-harga').textContent = open ? `${open} desain belum punya harga dan tampil sebagai “Tanya harga”.` : '';
    for (const category of draft.categories) { const list = availableTemplates.filter(({ id }) => draft.designs[id].category === category.id), shown = list.filter(({ id }) => !draft.designs[id].hidden).length; $(`[data-jumlah="${category.id}"]`).textContent = !list.length ? 'Kosong, tidak tampil di katalog' : shown === list.length ? `${shown} desain` : `${shown} dari ${list.length} desain tampil`; }
    const on = changed(); $('#katalog-status').textContent = on ? 'Belum disimpan' : 'Semua perubahan tersimpan'; $('#katalog-status').classList.toggle('unsaved', on);
  }
  const design = (template, item) => `<li class="desain-baris" data-desain="${template.id}" ${item.hidden ? 'data-tersembunyi' : ''}><img src="${e(cover(template.id, state.settings))}" alt="" loading="lazy"/><strong>${e(template.name)}${state.settings?.templates?.[template.id] ? ' <small>· disesuaikan</small>' : ''}</strong><select data-pindah="${template.id}" aria-label="Kategori ${e(template.name)}">${draft.categories.map(({ id, name }) => `<option value="${id}" ${id === item.category ? 'selected' : ''}>${e(name || 'Kategori baru')}</option>`).join('')}</select>${price(template.id, item.price, template.name, 'placeholder="Tanya harga"')}<button type="button" class="studio-button secondary desain-edit-btn" data-go="template/${template.id}">Edit template</button><label class="tampil"><span>Tampil</span><span class="toggle"><input type="checkbox" data-tampil="${template.id}" ${item.hidden ? '' : 'checked'} aria-label="Tampilkan ${e(template.name)} di katalog"/><span></span></span></label></li>`;
  const section = ({ id, name, items }, at, all) => `<section class="kategori"><header><input class="kategori-nama" data-nama="${id}" maxlength="30" value="${e(name)}" placeholder="Nama kategori" aria-label="Nama kategori" required/><span data-jumlah="${id}"></span><div><button type="button" class="icon-button" data-geser="${id}" data-arah="-1" ${at ? '' : 'disabled'} aria-label="Naikkan ${e(name)}">${icon('up')}</button><button type="button" class="icon-button" data-geser="${id}" data-arah="1" ${at < all.length - 1 ? '' : 'disabled'} aria-label="Turunkan ${e(name)}">${icon('down')}</button><button type="button" class="icon-button danger" data-hapus-kategori="${id}" ${all.length > 1 ? '' : 'disabled'} aria-label="Hapus ${e(name)}">${icon('trash')}</button></div></header>
    ${bulk({ id }, items)}${items.length ? `<ul>${items.map(template => design(template, draft.designs[template.id])).join('')}</ul>` : '<p class="muted">Belum ada desain di sini. Pindahkan lewat pilihan kategori di baris desainnya.</p>'}</section>`;
  const katalog = {
    menu: 'katalog', unsaved: changed,
    async load() { ({ settings: state.settings } = await api('/api/admin/settings')); fresh(); },
    html() {
      const shelves = etalase(draft);
      return `${heading('Katalog', 'Kategori dan harga di halaman depan. Harga ini juga batas terendah untuk anggota.', `<a class="studio-button secondary" href="/#katalog" target="_blank" rel="noopener">Lihat katalog ${icon('external')}</a>`)}${katalogTabs('katalog')}
        <form id="katalog-form"><p class="muted" id="tanpa-harga"></p>${shelves.map(section).join('')}
        <button type="button" class="studio-button secondary" data-tambah-kategori ${draft.categories.length < 20 ? '' : 'disabled'}>${icon('plus')}Tambah kategori</button>
        <div class="kolom katalog-lain"><section class="panel"><label class="toggle-row"><span><strong>Undangan custom</strong><small>Kartu tersendiri untuk pembeli yang ingin dibuatkan desain sendiri.</small></span><span class="toggle"><input type="checkbox" id="custom-on" ${draft.custom.on ? 'checked' : ''}/><span></span></span></label>${money('custom-harga', 'Harga', draft.custom.price, '<span id="contoh-custom"></span>', 'placeholder="Kosong: konsultasi dulu"')}<div class="studio-field"><label for="custom-teks">Kalimat di kartunya (boleh kosong)</label><input id="custom-teks" maxlength="160" value="${e(draft.custom.text)}" placeholder="${e(CUSTOM.short)}"/></div></section>
        <div class="tumpuk"><section class="panel"><h2>Harga coret</h2><p>Harga normal yang dicoret di sebelah harga sekarang.</p><br/>${money('harga-coret', 'Lebih tinggi dari harga sekarang', draft.strike, 'Isi 0 kalau tidak ingin ada harga coret.')}<div class="studio-field"><label for="promo">Coretannya sampai tanggal (boleh kosong)</label><input type="date" id="promo" value="${e(draft.promoUntil)}"/><small id="contoh-promo"></small></div><p class="contoh-harga" id="contoh-coret"></p></section>
        <section class="panel"><h2>Potongan dari anggota</h2><p>Dihitung dari harga yang dibayar pembeli anggota.</p><br/><div class="studio-field"><label for="potongan">Bagianmu</label><div class="uang persen"><span aria-hidden="true">%</span><input id="potongan" type="number" min="0" max="50" step="1" value="${draft.percent}" required/></div><small id="contoh-potongan"></small></div></section></div></div>
        <div class="simpan-bilah"><span id="katalog-status" role="status"></span><button class="studio-button primary" type="submit">Simpan katalog</button></div></form>`;
    },
    mounted: paint,
    input(input) {
      const { harga, nama, pindah, tampil } = input.dataset;
      if (harga) draft.designs[harga].price = angka(input.value);
      else if (nama) { draft.categories.find(item => item.id === nama).name = input.value; for (const option of many(`[data-pindah] option[value="${nama}"]`)) option.textContent = input.value || 'Kategori baru'; }
      else if (tampil) { draft.designs[tampil].hidden = !input.checked; input.closest('li').toggleAttribute('data-tersembunyi', !input.checked); }
      else if (pindah) { if (draft.designs[pindah].category === input.value) return; draft.designs[pindah].category = input.value; repaint(); notify(`${findOffer(pindah).name} pindah ke ${draft.categories.find(item => item.id === input.value).name || 'kategori baru'}.`); return; }
      else if (input.id === 'custom-harga') draft.custom.price = angka(input.value);
      else if (input.id === 'custom-on') draft.custom.on = input.checked;
      else if (input.id === 'custom-teks') draft.custom.text = input.value;
      else if (input.id === 'harga-coret') draft.strike = angka(input.value) ?? 0;
      else if (input.id === 'promo') draft.promoUntil = input.value;
      else if (input.id === 'potongan') draft.percent = Number(input.value);
      paint();
    },
    click(button) {
      const { pasang, geser, arah, hapusKategori, tambahKategori } = button.dataset, { categories, designs } = draft;
      if (pasang) {
        const wanted = angka($(`[data-semua="${pasang}"]`).value); if (!wanted) { notify('Tulis dulu harganya.'); $(`[data-semua="${pasang}"]`).focus(); return true; }
        const list = availableTemplates.filter(({ id }) => designs[id].category === pasang); for (const { id } of list) { designs[id].price = wanted; $(`[data-harga="${id}"]`).value = digits(wanted); }
        $(`[data-semua="${pasang}"]`).value = ''; paint(); notify(`${list.length} desain sekarang ${rupiah(wanted)}. Simpan untuk menerapkannya.`); return true;
      }
      if (geser) { const at = categories.findIndex(item => item.id === geser), to = at + Number(arah); [categories[at], categories[to]] = [categories[to], categories[at]]; repaint(); ($(`[data-geser="${geser}"][data-arah="${arah}"]:not(:disabled)`) || $(`[data-geser="${geser}"]:not(:disabled)`))?.focus(); return true; }
      if (hapusKategori) {
        const at = categories.findIndex(item => item.id === hapusKategori), next = categories[at - 1] || categories[at + 1], list = availableTemplates.filter(({ id }) => designs[id].category === hapusKategori);
        if (list.length && !confirm(`Hapus kategori ${categories[at].name}? ${list.length} desainnya pindah ke ${next.name}.`)) return true;
        for (const { id } of list) designs[id].category = next.id; categories.splice(at, 1); repaint(); return true;
      }
      if (tambahKategori !== undefined) { const id = `k-${Date.now().toString(36)}`; categories.push({ id, name: '' }); repaint(); $(`[data-nama="${id}"]`).focus(); return true; }
      return false;
    },
    async submit() { ({ settings: state.settings } = await api('/api/admin/settings', 'PUT', draft)); fresh(); repaint(); notify('Katalog tersimpan. Halaman depan sudah memakainya.'); },
  };

  // ---- promo codes
  const chosen = () => state.promos.find(item => item.id === state.page.id);
  const typedPromo = () => ({ code: $('#kode').value, kind: $('[name=jenis]:checked').value, value: angka($('#kode-nilai').value), until: $('#kode-sampai').value, members: $('#kode-anggota').checked, on: $('#kode-on').checked });
  function paintPromo() {
    if (!$('#promo-form')) return;
    const typed = typedPromo(), example = [...availableTemplates, CUSTOM].map(({ id, name }) => ({ name, at: hargaKini(state.settings, id) })).find(item => item.at), good = typed.value && (typed.kind === 'rupiah' || typed.value <= 90);
    $('#kode-satuan').textContent = typed.kind === 'persen' ? '%' : 'Rp'; $('#kode-nilai').closest('.uang').classList.toggle('persen', typed.kind === 'persen');
    $('#kode-contoh').innerHTML = !good ? typed.kind === 'persen' ? 'Isi 1 sampai 90.' : 'Isi potongannya.' : example ? `Contoh: ${e(example.name)} ${rupiah(example.at.now)} menjadi <b>${rupiah(denganKode(example.at.now, typed).now)}</b>.` : `Harga dipotong ${potongan(typed)}.`;
    $('#kode-akhir').textContent = typed.until ? `Berlaku sampai ${tanggal(typed.until)} pukul 23.59 WIB, lalu berhenti sendiri.` : 'Kosongkan kalau berlaku terus sampai kamu matikan.';
  }
  const badge = promo => promo.lapsed ? '<span class="badge off">Sudah berakhir</span>' : promo.on ? '<span class="badge published">Berlaku</span>' : '<span class="badge off">Dimatikan</span>';
  const promo = {
    menu: 'katalog',
    async load() { Object.assign(state, await api('/api/admin/promos')); },
    html() {
      const p = chosen(), back = `<button class="back-link" data-go="promo">${icon('back')}Semua kode promo</button>`, { page } = state;
      if (page.id === 'baru' || p) return `${back}${heading(p ? e(p.code) : 'Kode promo baru', p ? p.used ? `Dipakai ${p.used} kali, total potongan ${rupiah(p.given)}.` : 'Belum pernah dipakai.' : 'Pembeli mengetiknya di halaman pesanan.', p ? badge(p) : '')}<form id="promo-form" class="panel" style="max-width:560px">
        <div class="studio-field"><label for="kode">Kode <span>*</span></label><input id="kode" class="kode-tulis" required minlength="3" maxlength="20" pattern="[A-Za-z0-9\\-]+" autocomplete="off" autocapitalize="characters" value="${e(p?.code || '')}" placeholder="Contoh: NIKAH2027"/><small>3–20 huruf atau angka, tanpa spasi. Huruf besar dan kecil dianggap sama.</small></div>
        <fieldset class="jenis"><legend>Potongan <span>*</span></legend>${[['rupiah', 'Rupiah'], ['persen', 'Persen']].map(([id, label]) => `<label><input type="radio" name="jenis" value="${id}" ${(p?.kind || 'rupiah') === id ? 'checked' : ''}/>${label}</label>`).join('')}</fieldset>
        <div class="studio-field"><div class="uang"><span id="kode-satuan" aria-hidden="true">Rp</span><input id="kode-nilai" inputmode="numeric" autocomplete="off" required value="${p ? digits(p.value) : ''}" aria-label="Besar potongan" aria-describedby="kode-contoh"/></div><small id="kode-contoh"></small></div>
        <div class="studio-field"><label for="kode-sampai">Berlaku sampai (boleh kosong)</label><input type="date" id="kode-sampai" value="${e(p?.until || '')}"/><small id="kode-akhir"></small></div>
        <label class="toggle-row"><span><strong>Berlaku juga di katalog anggota</strong><small>Bagian anggota ikut turun, karena dihitung dari harga yang dibayar pembeli. Kodenya tampil di halaman Harga saya mereka.</small></span><span class="toggle"><input type="checkbox" id="kode-anggota" ${p?.members ? 'checked' : ''}/><span></span></span></label>
        <label class="toggle-row"><span><strong>Kode aktif</strong><small>Matikan kapan saja tanpa menghapusnya.</small></span><span class="toggle"><input type="checkbox" id="kode-on" ${p?.on === false ? '' : 'checked'}/><span></span></span></label>
        <div class="aksi-bawah"><button class="studio-button primary" type="submit">${p ? 'Simpan' : 'Buat kode'}</button>${p ? '<button type="button" class="text-button danger" data-hapus-promo>Hapus kode</button>' : ''}</div></form>`;
      const add = `<button class="studio-button primary" data-go="promo/baru">${icon('plus')}Buat kode</button>`;
      return `${heading('Katalog', 'Kode yang diketik pembeli untuk mendapat potongan harga.', add)}${katalogTabs('promo')}${state.promos.length ? `<div class="invitation-list">${state.promos.map(item => `<article class="promo-baris"><div><h2><button data-go="promo/${item.id}">${e(item.code)}</button></h2><p>${item.until ? `Sampai ${tanggal(item.until)}` : 'Tanpa batas waktu'}${item.members ? ', juga di katalog anggota' : ''}</p></div><p><b>Potong ${potongan(item)}</b><br/>${item.used ? `Dipakai ${item.used} kali` : 'Belum dipakai'}</p><div class="row-status">${badge(item)}</div></article>`).join('')}</div>` : '<div class="studio-empty">Belum ada kode promo. Buat yang pertama, lalu bagikan di Instagram atau WhatsApp.</div>'}`;
    },
    mounted: paintPromo, input: paintPromo,
    async click(button) {
      if (button.dataset.hapusPromo === undefined) return false; const p = chosen();
      if (!confirm(`Hapus kode ${p.code}? Pesanan yang sudah memakainya tidak berubah.`)) return true;
      ({ promos: state.promos } = await api(`/api/admin/promos/${p.id}`, 'DELETE')); await go('promo'); notify('Kode dihapus.'); return true;
    },
    async submit() { const p = chosen(), typed = typedPromo(); ({ promos: state.promos } = await api(`/api/admin/promos${p ? `/${p.id}` : ''}`, p ? 'PUT' : 'POST', typed)); await go('promo'); notify(p ? 'Kode tersimpan.' : `Kode ${typed.code.toUpperCase()} siap dipakai.`); },
  };

  // ---- a member's own prices
  const base = id => hargaDasar(state.me.settings, id), asked = input => angka(input.value) ?? base(input.dataset.harga);
  function paintOwn() {
    for (const input of many('[data-harga]')) {
      const id = input.dataset.harga, floor = base(id), box = $(`[data-terima="${id}"]`); if (floor == null) continue; const wanted = asked(input), low = wanted < floor;
      box.classList.toggle('kurang', low); box.innerHTML = low ? `Paling rendah ${rupiah(floor)}` : `Kamu terima <b>${rupiah(potong(wanted, state.me.settings.percent).keep)}</b>`;
    }
  }
  const mine = ({ id, name }) => { const { member, settings } = state.me, floor = base(id); return `<li class="desain-baris milik"><img src="${e(cover(id, settings))}" alt="" loading="lazy"/><strong>${e(name)}</strong><small>${floor == null ? id === CUSTOM.id ? 'Dibicarakan lewat WhatsApp-mu' : 'Menunggu harga dari pengelola' : `Harga Aksara ${rupiah(floor)}`}</small>${floor == null ? '' : `${price(id, hargaAnggota(settings, id, member), name)}<p data-terima="${id}"></p>`}</li>`; };
  const hargaku = {
    load: loadMe,
    html() {
      const { member: m, settings: { shop }, promos } = state.me, shelves = etalase(shop).map(shelf => ({ ...shelf, items: shelf.items.filter(({ id }) => !shop.designs[id].hidden) })).filter(shelf => shelf.items.length);
      return `${heading('Harga saya', 'Harga ini tampil di tautan katalogmu. Boleh lebih tinggi dari harga Aksara, tidak boleh lebih rendah.', `<a class="studio-button secondary" href="/dari/${e(m.code)}" target="_blank" rel="noopener">Buka katalogmu ${icon('external')}</a>`)}<form id="milik-form">${shelves.map(shelf => `<section class="kategori"><header><h2>${e(shelf.name)}</h2><span>${shelf.items.length} desain</span></header>${bulk(shelf, shelf.items.filter(({ id }) => base(id) != null))}<ul>${shelf.items.map(mine).join('')}</ul></section>`).join('')}${shop.custom.on ? `<section class="kategori"><header><h2>Dibuat khusus</h2><span>dikerjakan pengelola</span></header><ul>${mine(CUSTOM)}</ul></section>` : ''}
        <div class="kolom katalog-lain"><section class="panel"><h2>WhatsApp untuk pesanan</h2><br/><div class="studio-field"><label for="milik-telepon">Nomor</label><input id="milik-telepon" inputmode="tel" required maxlength="20" value="${e(phoneText(m.phone))}"/><small>Pembeli dari katalogmu menulis ke nomor ini.</small></div></section>
        <section class="panel"><h2>Kode promo di katalogmu</h2>${promos.length ? `<p>Kalau pembeli memakainya, bagianmu dihitung dari harga setelah potongan.</p><ul class="kode-daftar">${promos.map(item => `<li><b>${e(item.code)}</b><span>potong ${potongan(item)}${item.until ? `, sampai ${tanggal(item.until)}` : ''}</span></li>`).join('')}</ul>` : '<p>Sekarang tidak ada kode yang berlaku di katalogmu.</p>'}</section></div>
        <div class="simpan-bilah"><span></span><button class="studio-button primary" type="submit">Simpan harga</button></div></form>`;
    },
    mounted: paintOwn, input: paintOwn,
    click(button) {
      const { pasang } = button.dataset; if (!pasang) return false;
      const field = $(`[data-semua="${pasang}"]`), wanted = angka(field.value); if (!wanted) { notify('Tulis dulu harganya.'); field.focus(); return true; }
      let kept = 0; for (const input of button.closest('.kategori').querySelectorAll('[data-harga]')) { const floor = base(input.dataset.harga); if (wanted < floor) kept++; input.value = digits(Math.max(wanted, floor)); }
      field.value = ''; paintOwn(); notify(kept ? `Terpasang. ${kept} desain tetap di harga Aksara karena tidak boleh lebih rendah.` : 'Terpasang. Simpan untuk menerapkannya.'); return true;
    },
    async submit() { state.me = await api('/api/admin/me', 'PUT', { asks: Object.fromEntries(many('[data-harga]').map(input => [input.dataset.harga, angka(input.value)])), phone: $('#milik-telepon').value }); repaint(); notify('Harga dan nomormu tersimpan.'); },
  };
  return { katalog, promo, 'harga-saya': hargaku };
}
