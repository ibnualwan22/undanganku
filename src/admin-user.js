// Unified User management menu (Anggota + Pembeli) with full CRUD and friendly buyer usernames.
import { rupiah } from './harga.js';
import { availableTemplates, CUSTOM, findOffer } from './templates.js';
import { escapeHTML as e } from './utils.js';

const blank = /^Mempelai Wanita & Mempelai Pria$/;
const called = name => !name || blank.test(name) ? 'Belum diberi nama' : name;

function suggestBuyerUsername(name) {
  const clean = String(name || '').trim();
  const words = clean.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) || [];
  const first = words[0] || '';
  const base = (first.length >= 3 ? first : words.join('') || 'pembeli').slice(0, 20);
  const digits = Math.floor(100 + Math.random() * 900);
  return `${base.length >= 3 ? base : 'pembeli'}${digits}`;
}

export function createUserPages({ root, icon, api, notify, state, go, repaint, heading, phoneText, showCredentials, rows }) {
  const $ = selector => root.querySelector(selector);
  const filter = { role: '', text: '' };
  let createKind = 'customer';

  const currentTarget = () => {
    const { id, part } = state.page;
    if (!id || id === 'baru') return null;
    if (part) return state.users?.find(u => u.kind === id && u.id === part) || null;
    // Backward compatibility with #/anggota/<memberId> or #/user/<id>
    return state.users?.find(u => u.id === id) || null;
  };

  const memberFields = m => `<div class="studio-field"><label for="u-nama">Nama <span>*</span></label><input id="u-nama" maxlength="60" required value="${e(m?.name || '')}"/></div>
    <div class="studio-field"><label for="u-telepon">Nomor WhatsApp <span>*</span></label><input id="u-telepon" inputmode="tel" required maxlength="20" value="${m?.phone ? e(phoneText(m.phone)) : ''}" placeholder="0812-3456-7890"/><small>Pembeli dari tautan katalognya dihubungkan ke nomor ini.</small></div>
    <div class="studio-field"><label for="u-kode">Tautan katalog <span>*</span></label><div class="slug-input"><span>/dari/</span><input id="u-kode" required maxlength="40" pattern="[a-z0-9]+(-[a-z0-9]+)*" value="${e(m?.code || '')}" autocomplete="off"/></div></div>
    <div class="studio-field"><label for="u-user">Username untuk masuk <span>*</span></label><input id="u-user" required minlength="3" maxlength="40" pattern="[a-zA-Z0-9_.\\-]+" value="${e(m?.username || '')}" autocomplete="off"/><small>${m ? 'Kalau username diganti, sesi lamanya keluar otomatis.' : 'Password dibuat otomatis dan ditampilkan sekali.'}</small></div>`;

  const customerFields = u => `<div class="studio-field"><label for="u-nama">Nama pembeli <span>*</span></label><input id="u-nama" maxlength="60" required value="${e(u?.name || '')}" placeholder="Contoh: Nila Rahma"/></div>
    <div class="studio-field"><label for="u-telepon">Nomor WhatsApp${u?.email ? '' : ' <span>*</span>'}</label><input id="u-telepon" inputmode="tel" ${u?.email ? '' : 'required'} maxlength="20" value="${u?.phone ? e(phoneText(u.phone)) : ''}" placeholder="0812-3456-7890"/></div>
    <div class="studio-field"><label for="u-user">Username untuk masuk${u?.email ? ' (opsional)' : ' <span>*</span>'}</label><div class="tautan-salin" style="margin-top:0"><input id="u-user" ${u?.email ? '' : 'required'} minlength="3" maxlength="40" pattern="[a-zA-Z0-9_.\\-]+" value="${e(u?.username || '')}" autocomplete="off" placeholder="Contoh: nila482"/><button type="button" class="studio-button secondary" data-buat-username>Acak 3 angka</button></div><small>Format mudah: nama pembeli + 3 angka (contoh: nila482). ${u ? '' : 'Password dibuat otomatis dan ditampilkan sekali.'}</small></div>
    ${u ? '' : `<div class="studio-field"><label for="u-desain">Sekalian buatkan undangan (opsional)</label><select id="u-desain"><option value="">Akun saja dulu (tanpa undangan)</option>${availableTemplates.map(t => `<option value="${t.id}">${e(t.name)}</option>`).join('')}<option value="${CUSTOM.id}">${e(CUSTOM.name)}</option></select></div>`}`;

  const accessFields = u => `<div class="studio-field"><label for="u-user">Username untuk masuk <span>*</span></label><div class="tautan-salin" style="margin-top:0"><input id="u-user" required minlength="3" maxlength="40" pattern="[a-zA-Z0-9_.\\-]+" value="${e(u.username || '')}" autocomplete="off"/><button type="button" class="studio-button secondary" data-buat-username>Buat mudah</button></div><small>Akses ini terikat ke undangan ${e(called(u.name))}.</small></div>`;

  const roleBadge = u => u.kind === 'member'
    ? '<span class="badge published">Anggota</span>'
    : u.kind === 'customer'
      ? '<span class="badge">Pembeli</span>'
      : '<span class="badge off">Pembeli · 1 undangan</span>';

  function applyFilter() {
    const { role, text } = filter, q = text.trim().toLowerCase();
    let shown = 0;
    root.querySelectorAll('.user-row').forEach(row => {
      const okRole = !role || (role === 'pembeli' ? row.dataset.kind !== 'member' : row.dataset.kind === role);
      const okText = !q || row.dataset.search.includes(q);
      row.hidden = !(okRole && okText);
      if (!row.hidden) shown++;
    });
    const list = root.querySelector('.user-list');
    if (list) list.hidden = !shown;
    const empty = root.querySelector('#user-search-empty');
    if (empty) empty.hidden = shown > 0 || !(state.users?.length);
    root.querySelectorAll('[data-user-filter]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.userFilter === role));
  }

  const user = {
    menu: 'user',
    async load() {
      ({ users: state.users } = await api('/api/admin/users'));
      state.members = state.users.filter(u => u.kind === 'member');
      if (state.page.id && state.page.id !== 'baru') {
        state.records = (await api('/api/admin/invitations')).invitations;
      }
    },
    html() {
      const back = `<button class="back-link" data-go="user">${icon('back')}Semua user</button>`;
      if (state.page.id === 'baru') {
        return `${back}${heading('Tambah user', 'Buat akun baru untuk anggota (reseller) atau pembeli.')}
          <form id="user-form" class="panel" style="max-width:580px">
            <fieldset class="jenis"><legend>Peran user <span>*</span></legend>
              <label><input type="radio" name="user-kind" value="customer" ${createKind === 'customer' ? 'checked' : ''}/>Pembeli</label>
              <label><input type="radio" name="user-kind" value="member" ${createKind === 'member' ? 'checked' : ''}/>Anggota</label>
            </fieldset>
            ${createKind === 'member' ? memberFields() : customerFields()}
            <button class="studio-button primary" type="submit">${createKind === 'member' ? 'Buat akun anggota' : 'Buat akun pembeli'}</button>
          </form>`;
      }
      const u = currentTarget();
      if (u) {
        if (u.kind === 'member') {
          return `${back}${heading(e(u.name), `Anggota · @${e(u.username)}`, `<span class="badge ${u.enabled ? 'published' : 'off'}">${u.enabled ? 'Aktif' : 'Nonaktif'}</span>`)}
            <div class="baris-angka"><div class="panel"><b class="angka-besar">${rupiah(u.totals.owed)}</b><p>harus kamu transfer</p></div><div class="panel"><b class="angka-besar">${rupiah(u.totals.due)}</b><p>belum disetor</p></div><div class="panel"><b class="angka-besar">${u.totals.count}</b><p>penjualan, senilai ${rupiah(u.totals.sold)}</p></div></div>
            <div class="kolom">
              <form id="user-form" class="panel"><h2>Data anggota</h2><br/>${memberFields(u)}<button class="studio-button primary" type="submit">Simpan perubahan</button></form>
              <div class="tumpuk">
                <section class="panel"><h2>Harga jual</h2><p>${u.above.length ? 'Yang dijual lebih tinggi dari hargamu. Sisanya memakai hargamu.' : 'Diatur oleh anggota, tidak bisa di bawah hargamu.'}</p><br/>${u.above.length ? u.above.map(item => `<p class="tingkat-kepala"><span>${e(findOffer(item.id).name)}</span><b>${rupiah(item.price)}</b></p>`).join('') : '<p class="muted">Semua desain memakai hargamu.</p>'}</section>
                <section class="panel"><h2>Rekening</h2><p>${u.bank ? `${e(u.bank.bank)} ${e(u.bank.number)}, atas nama ${e(u.bank.holder)}` : 'Belum diisi anggota. Ia mengisinya di menu Bagi hasil.'}</p></section>
                <section class="panel"><h2>Akses & hapus</h2><p>${u.enabled ? 'Kalau dinonaktifkan, anggota langsung keluar dan tautan katalognya menampilkan katalog biasa.' : 'Anggota ini tidak bisa masuk.'}</p><div class="access-actions"><button type="button" class="studio-button secondary" data-user-aksi="password">${icon('lock')}Password baru</button><button type="button" class="studio-button secondary ${u.enabled ? 'danger' : ''}" data-user-aksi="saklar">${u.enabled ? 'Nonaktifkan' : 'Aktifkan lagi'}</button><button type="button" class="text-button danger" data-user-aksi="hapus">${icon('trash')}Hapus user</button></div></section>
              </div>
            </div>
            <div class="subsection-heading"><h3>Undangannya</h3><span>${u.invitations}</span></div>${rows(state.records.filter(record => record.ownerId === u.id)) || '<p class="studio-empty">Belum ada undangan.</p>'}`;
        }
        const ownInvIds = new Set((u.invitationList || []).map(item => item.id));
        const userRecords = state.records.filter(record => ownInvIds.has(record.id));
        return `${back}${heading(e(called(u.name)), `${u.roleLabel}${u.username ? ` · @${e(u.username)}` : ''}${u.email ? ` · ${e(u.email)}` : ''}`, `<span class="badge ${u.enabled ? 'published' : 'off'}">${u.enabled ? 'Aktif' : 'Nonaktif'}</span>`)}
          <div class="kolom">
            <form id="user-form" class="panel"><h2>Data pembeli</h2><br/>${u.kind === 'customer' ? customerFields(u) : accessFields(u)}<button class="studio-button primary" type="submit">Simpan perubahan</button></form>
            <div class="tumpuk">
              <section class="panel"><h2>Akses & hapus</h2><p>${u.enabled ? 'Pembeli dapat masuk di /masuk untuk mengisi undangannya.' : 'Akun pembeli ini sedang dinonaktifkan.'}</p>
                <div class="access-actions">
                  <button type="button" class="studio-button secondary" data-user-aksi="password">${icon('lock')}${u.username ? 'Password baru' : 'Buat username & password'}</button>
                  <button type="button" class="studio-button secondary ${u.enabled ? 'danger' : ''}" data-user-aksi="saklar">${u.enabled ? 'Nonaktifkan' : 'Aktifkan lagi'}</button>
                  <button type="button" class="text-button danger" data-user-aksi="hapus">${icon('trash')}Hapus user</button>
                </div>
              </section>
            </div>
          </div>
          <div class="subsection-heading"><h3>Undangannya</h3><span>${userRecords.length}</span></div>${rows(userRecords) || '<p class="studio-empty">Belum ada undangan.</p>'}`;
      }

      const list = state.users || [];
      const memberCount = list.filter(item => item.kind === 'member').length;
      const buyerCount = list.length - memberCount;
      const add = `<button class="studio-button primary" data-go="user/baru">${icon('plus')}Tambah user</button>`;
      return `${heading('User', 'Semua akun anggota dan pembeli. Kelola username, status aktif, dan data user di sini.', add)}
        <div class="list-tools">
          <div class="chips" role="group" aria-label="Saring menurut peran">
            ${[['', 'Semua', list.length], ['member', 'Anggota', memberCount], ['pembeli', 'Pembeli', buyerCount]].map(([id, label, count]) => `<button type="button" data-user-filter="${id}" aria-pressed="${filter.role === id}">${label}<small>${count}</small></button>`).join('')}
          </div>
          <label class="search-box"><span class="sr-only">Cari nama atau username</span><input id="search-users" placeholder="Cari nama, @username, WA" type="search" value="${e(filter.text)}"/></label>
        </div>
        ${list.length ? `<div class="invitation-list user-list">${list.map(item => {
          const displayName = called(item.name);
          const searchText = `${displayName} ${item.username || ''} ${item.email || ''} ${item.phone || ''} ${item.code || ''} ${item.roleLabel}`.toLowerCase();
          return `<article class="anggota-baris user-row" data-kind="${item.kind}" data-search="${e(searchText)}">
            <span class="inisial" aria-hidden="true">${e((displayName[0] || 'U').toUpperCase())}</span>
            <div>
              <h2><button data-go="user/${item.kind}/${item.id}">${e(displayName)}</button></h2>
              <p>${item.username ? `<b>@${e(item.username)}</b>` : item.email ? e(item.email) : '<span class="muted">Belum punya username</span>'}${item.kind === 'member' ? ` · /dari/${e(item.code)}` : item.phone ? ` · ${e(phoneText(item.phone))}` : ''}</p>
            </div>
            <div class="user-meta">
              ${roleBadge(item)}
              <small>${item.invitations} undangan</small>
            </div>
            <div class="row-status">
              ${item.enabled ? '' : '<span class="badge off">Nonaktif</span>'}
              ${item.kind === 'member' && item.totals?.owed ? `<span class="badge due">Transfer ${rupiah(item.totals.owed)}</span>` : ''}
              ${item.kind === 'member' && item.totals?.due ? `<span class="badge due">${rupiah(item.totals.due)} belum disetor</span>` : ''}
            </div>
            <div class="user-actions">
              <button type="button" class="icon-button danger" data-hapus-user="${item.kind}:${item.id}" data-nama="${e(displayName)}" aria-label="Hapus ${e(displayName)}" title="Hapus user">${icon('trash')}</button>
            </div>
          </article>`;
        }).join('')}</div>` : '<div class="studio-empty">Belum ada user. Tambahkan anggota atau pembeli dari tombol di atas.</div>'}
        <p id="user-search-empty" class="studio-empty" hidden>Tidak ada user yang cocok.</p>`;
    },
    mounted: applyFilter,
    input(input) {
      if (input.id === 'search-users') { filter.text = input.value; applyFilter(); return; }
      if (input.name === 'user-kind') { createKind = input.value; repaint(); return; }
      if (input.id === 'u-kode') input.dataset.sendiri = '1';
      if (input.id === 'u-user') input.dataset.sendiri = '1';
      if (input.id === 'u-nama' && state.page.id === 'baru') {
        if (createKind === 'member') {
          const code = input.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if ($('#u-kode') && !$('#u-kode').dataset.sendiri) $('#u-kode').value = code;
          if ($('#u-user') && !$('#u-user').dataset.sendiri) $('#u-user').value = code.replaceAll('-', '.');
        } else if ($('#u-user') && !$('#u-user').dataset.sendiri) {
          $('#u-user').value = input.value.trim() ? suggestBuyerUsername(input.value) : '';
        }
      }
    },
    async click(button) {
      if (button.dataset.userFilter !== undefined) { filter.role = button.dataset.userFilter; applyFilter(); return true; }
      if (button.dataset.buatUsername !== undefined) {
        const u = currentTarget();
        const basis = $('#u-nama')?.value || (u ? called(u.name) : '');
        const input = $('#u-user');
        if (input) { input.value = suggestBuyerUsername(basis); input.dataset.sendiri = '1'; input.focus(); }
        return true;
      }
      if (button.dataset.hapusUser) {
        const [kind, id] = button.dataset.hapusUser.split(':');
        const label = button.dataset.nama || 'user ini';
        if (!confirm(`Hapus user "${label}"? Sesi masuknya akan langsung berhenti, sedangkan undangan yang sudah terbit tetap aman.`)) return true;
        ({ users: state.users } = await api(`/api/admin/users/${kind}/${id}`, 'DELETE'));
        state.members = state.users.filter(u => u.kind === 'member');
        repaint();
        notify('User dihapus.');
        return true;
      }
      const aksi = button.dataset.userAksi, u = currentTarget();
      if (!aksi || !u) return false;
      if (aksi === 'password') {
        if (!confirm(`Buat password baru untuk ${called(u.name)}? Password lamanya langsung berhenti berlaku.`)) return true;
        const result = await api(`/api/admin/users/${u.kind}/${u.id}/password`, 'POST', {});
        state.users = result.users; state.members = state.users.filter(x => x.kind === 'member');
        repaint();
        showCredentials(result.credentials, u.kind === 'member' ? 'member' : 'account');
        return true;
      }
      if (aksi === 'saklar') {
        if (u.enabled && !confirm(`Nonaktifkan akun ${called(u.name)}?`)) return true;
        const payload = u.kind === 'member'
          ? { name: $('#u-nama').value, phone: $('#u-telepon').value, code: $('#u-kode').value, username: $('#u-user').value, enabled: !u.enabled }
          : u.kind === 'customer'
            ? { name: $('#u-nama').value, phone: $('#u-telepon').value, username: $('#u-user').value, enabled: !u.enabled }
            : { username: $('#u-user').value, enabled: !u.enabled };
        ({ users: state.users } = await api(`/api/admin/users/${u.kind}/${u.id}`, 'PUT', payload));
        state.members = state.users.filter(x => x.kind === 'member');
        repaint();
        notify(u.enabled ? 'User dinonaktifkan.' : 'User diaktifkan lagi.');
        return true;
      }
      if (aksi === 'hapus') {
        if (!confirm(`Hapus permanen user "${called(u.name)}"? Sesi masuknya berhenti, undangan yang sudah terbit tetap aman.`)) return true;
        ({ users: state.users } = await api(`/api/admin/users/${u.kind}/${u.id}`, 'DELETE'));
        state.members = state.users.filter(x => x.kind === 'member');
        await go('user');
        notify('User dihapus.');
        return true;
      }
      return false;
    },
    async submit() {
      const u = currentTarget();
      if (u) {
        const payload = u.kind === 'member'
          ? { name: $('#u-nama').value, phone: $('#u-telepon').value, code: $('#u-kode').value, username: $('#u-user').value, enabled: u.enabled }
          : u.kind === 'customer'
            ? { name: $('#u-nama').value, phone: $('#u-telepon').value, username: $('#u-user').value, enabled: u.enabled }
            : { username: $('#u-user').value, enabled: u.enabled };
        ({ users: state.users } = await api(`/api/admin/users/${u.kind}/${u.id}`, 'PUT', payload));
        state.members = state.users.filter(x => x.kind === 'member');
        repaint();
        notify('Data user tersimpan.');
        return;
      }
      const payload = createKind === 'member'
        ? { kind: 'member', name: $('#u-nama').value, phone: $('#u-telepon').value, code: $('#u-kode').value, username: $('#u-user').value }
        : { kind: 'customer', name: $('#u-nama').value, phone: $('#u-telepon').value, username: $('#u-user').value, templateId: $('#u-desain')?.value || '' };
      const result = await api('/api/admin/users', 'POST', payload);
      state.users = result.users; state.members = state.users.filter(x => x.kind === 'member');
      await go(`user/${result.kind}/${result.id}`);
      showCredentials(result.credentials, result.kind === 'member' ? 'member' : 'account');
    },
  };

  return { user };
}
