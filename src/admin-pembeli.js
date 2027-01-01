// What a buyer with an own account sees besides the editor: every invitation and unpaid order in one place, and the
// account itself.
import { rupiah, tanggal } from './harga.js';
import { findOffer, getTemplate } from './templates.js';
import { cover } from './template-picker.js';
import { googleAnswer, googleButton, phoneText } from './akun.js';
import { buyerBerandaHtml } from './admin-beranda.js';
import { escapeHTML as e, formatDate } from './utils.js';

export const OWNER = '6281227225453';
const heading = (title, text, action = '') => `<div class="workspace-heading"><div><h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</div>${action}</div>`;
export const chatLink = (seller, text) => `https://wa.me/${seller?.phone || OWNER}?text=${encodeURIComponent(`Halo ${seller?.name || 'Aksara Invitation'}, ${text}`)}`;
/** An invitation made to order, until it is handed over. */
export function progressPage({ progress: { brief, eta, note, since, seller } }) {
  const step = (state, title, text) => `<li data-tahap="${state}"${state === 'kini' ? ' aria-current="step"' : ''}><div><h2>${title}</h2><p>${text}</p></div></li>`;
  return `<div class="workspace pengerjaan">${heading('Undangan custom', '', '<span class="badge">Sedang dikerjakan</span>')}<div class="kolom"><section class="panel"><ol class="tahap">${step('lewat', 'Pesanan diterima', e(formatDate(since)))}${step('kini', 'Sedang kami kerjakan', eta ? `Perkiraan selesai ${e(tanggal(eta))}.` : 'Perkiraan selesainya kami kabari lewat WhatsApp.')}${step('nanti', 'Siap kamu buka', 'Undangannya muncul di halaman ini. Kamu bisa melengkapi isinya dan membagikannya ke tamu.')}</ol></section>
    <div class="tumpuk">${note ? `<section class="panel"><h2>Kabar terbaru</h2><p class="tulisan">${e(note)}</p></section>` : ''}<section class="panel"><h2>Permintaanmu</h2>${brief ? `<p class="tulisan">${e(brief)}</p>` : '<p class="tulisan">Dibicarakan lewat WhatsApp.</p>'}<a class="studio-button secondary" href="${e(chatLink(seller, 'saya mau menambahkan sesuatu untuk undangan custom saya.'))}" target="_blank" rel="noopener">Tambahkan lewat WhatsApp</a></section></div></div></div>`;
}
/** Below the login form: the other way in, and what to do without an account or password. */
export const loginExtras = google => ({
  above: google ? `${googleButton('/masuk', 'Masuk dengan Google')}<p class="atau"><span>atau</span></p>` : '', fault: googleAnswer(),
  below: `<p class="auth-lain">Lupa password? <a href="${e(chatLink(null, 'saya lupa password akun undangan saya.'))}" target="_blank" rel="noopener">Kabari lewat WhatsApp</a>.<br/>Belum punya akun? Akunmu dibuat saat memesan. <a href="/#katalog">Pilih desain dulu</a>.</p>`,
});

export function createBuyerPages({ root, icon, api, notify, state, shell, called }) {
  const $ = selector => root.querySelector(selector);
  const load = async () => { if (state.session?.account) state.mine = await api('/api/akun'); };
  const loadDashboard = async () => { state.buyerDashboard = await api('/api/admin/dashboard'); };
  const until = iso => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const waiting = order => `<article class="pesanan-baris"><img src="${cover(order.templateId)}" alt=""/><div><h2>${e(findOffer(order.templateId)?.name || '')}</h2><p>${order.code}</p><p>Bayar sebelum pukul ${until(order.expiresAt)}</p></div><div class="pesanan-uang"><b>${rupiah(order.amount)}</b><span class="badge due">Belum dibayar</span></div><div class="pesanan-aksi"><a class="studio-button primary" href="/bayar/${order.token}">Lanjut bayar</a></div></article>`;
  const status = { published: ['published', 'Terbit'], proses: ['', 'Sedang dikerjakan'], draft: ['', 'Draft'] };
  const own = record => { const work = record.status === 'proses', offer = findOffer(record.templateId) || getTemplate(), [look, label] = status[record.status]; return `<article class="invitation-row"><img src="${cover(offer.id)}" alt="" loading="lazy"/><div><h2><button data-edit="${record.id}">${work ? 'Undangan custom' : e(called(record.names))}</button></h2><p>${work ? record.eta ? `Perkiraan selesai ${e(tanggal(record.eta))}` : 'Bisa kamu buka begitu selesai' : e(offer.name)}${record.status === 'published' ? ` · ${e(formatDate(record.date))}` : ''}</p>${record.seller ? `<p>Dilayani ${e(record.seller.name)}</p>` : ''}</div><div class="row-status"><span class="badge ${look}">${label}</span></div>${work ? '' : `<div class="row-response"><b>${record.responses}</b> respons</div>`}</article>`; };
  const field = (id, label, value, attributes = '', note = '') => `<div class="studio-field"><label for="${id}">${label}</label><input id="${id}" value="${e(value)}" ${attributes}/>${note ? `<small>${note}</small>` : ''}</div>`;
  const pages = {
    beranda() {
      return buyerBerandaHtml(state.buyerDashboard, { icon, called, heading });
    },
    undanganku() {
      const { invitations, orders, account } = state.mine, more = `<a class="studio-button ${invitations.length || orders.length ? 'secondary' : 'primary'}" href="/#katalog">${icon('plus')}Pesan ${invitations.length || orders.length ? 'lagi' : 'undangan'}</a>`;
      const empty = `<div class="studio-empty">Belum ada undangan di akun ini. Undanganmu muncul di sini begitu pembayarannya masuk.${account.email && !account.username ? '<br/>Pernah mendaftar dengan username? Keluar dulu, lalu masuk dengan username itu.' : ''}</div>`;
      return `${heading('Undanganku', 'Pilih undangan untuk mengisi, menerbitkan, atau melihat jawaban tamu.', more)}${orders.length ? `<div class="subsection-heading"><h3>Menunggu pembayaran</h3></div><div class="invitation-list">${orders.map(waiting).join('')}</div>` : ''}${invitations.length ? `${orders.length ? '<div class="subsection-heading"><h3>Undangan</h3></div>' : ''}<div class="invitation-list">${invitations.map(own).join('')}</div>` : orders.length ? '' : empty}`;
    },
    akunku() {
      const { account } = state.mine;
      return `${heading('Akun', account.username ? `Username <b>${e(account.username)}</b>` : `Masuk dengan Google, ${e(account.email)}`)}<div class="kolom"><form class="panel" id="data-akun"><h2>Data dirimu</h2><br/>${field('akun-nama', 'Nama', account.name, 'maxlength="60" autocomplete="name" required')}${field('akun-telepon', 'Nomor WhatsApp', account.phone ? phoneText(account.phone) : '', 'type="tel" maxlength="20" autocomplete="tel" required', 'Hanya terlihat oleh penjualmu dan pengelola.')}<button class="studio-button primary" type="submit">Simpan</button></form>
        ${account.username ? `<form class="panel" id="sandi-akun"><h2>Ganti password</h2><br/><input type="text" autocomplete="username" value="${e(account.username)}" hidden/>${field('sandi-lama', 'Password sekarang', '', 'type="password" maxlength="200" autocomplete="current-password" required')}${field('sandi-baru', 'Password baru', '', 'type="password" minlength="8" maxlength="200" autocomplete="new-password" required', 'Minimal 8 karakter. Perangkat lain yang masih masuk akan keluar sendiri.')}<button class="studio-button primary" type="submit">Ganti password</button></form>` : ''}</div>`;
    },
  };
  return {
    has: name => Object.hasOwn(pages, name) && (state.session?.account || name === 'beranda'),
    load,
    async open(name, still) {
      if (name === 'beranda') await loadDashboard();
      else await load();
      if (still()) shell(`<div class="workspace">${pages[name]()}</div>`, name);
    },
    async submit(form) {
      const secret = form.id === 'sandi-akun', body = secret ? { current: $('#sandi-lama').value, password: $('#sandi-baru').value } : { name: $('#akun-nama').value, phone: $('#akun-telepon').value }, { csrf, ...mine } = await api('/api/akun', 'PUT', body);
      state.mine = mine; if (csrf) state.session.csrf = csrf; state.session.name = mine.account.name; if (secret) form.reset(); else root.querySelector('.sidebar-account strong').textContent = mine.account.name;
      notify(secret ? 'Password diganti.' : 'Tersimpan.');
    },
  };
}
