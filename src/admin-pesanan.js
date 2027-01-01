// Orders paid on the site, how that payment is set up, and the money that still has to move between the admin and
// the members. Two entries for the office: `pesanan` and `setoran`.
import { angka, rupiah, tanggal } from './harga.js';
import { CUSTOM, findOffer } from './templates.js';
import { cover } from './template-picker.js';
import { escapeHTML as e } from './utils.js';

const STATUS = { menunggu: ['Menunggu bayar', ''], habis: ['Belum dibayar', 'off'], lunas: ['Lunas', 'published'], batal: ['Dibatalkan', 'off'] };
const when = iso => new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) + ' WIB';

export function createOrderPages({ root, icon, api, notify, state, repaint, loadMe, heading, chat, phoneText, OWNER }) {
  const $ = selector => root.querySelector(selector), own = () => state.session.role === 'member';
  let key = '', trial = ''; // shown once, right after it was made

  // ---- one order
  const row = order => {
    const name = findOffer(order.templateId)?.name || '', [label, look] = STATUS[order.status], waiting = ['menunggu', 'habis'].includes(order.status), made = order.templateId === CUSTOM.id, mine = order.own || (made && own());
    const greeting = order.status === 'lunas' ? `Halo ${order.buyer.name}, pembayaranmu untuk undangan ${name} (${order.code}) sudah kami terima.${!order.own ? '' : made ? ` Pengerjaannya bisa kamu pantau di ${location.origin}/masuk, dengan akun yang kamu buat saat memesan.` : ` Undanganmu bisa langsung diisi di ${location.origin}/masuk, dengan akun yang kamu buat saat memesan.`}` : `Halo ${order.buyer.name}, pesanan undangan ${name} (${order.code}) belum dibayar. Ada yang bisa kami bantu?`;
    return `<article class="pesanan-baris"><img src="${cover(order.templateId)}" alt="" loading="lazy"/><div><h2>${order.test ? 'Uji coba' : e(order.buyer.name)}</h2><p>${order.test ? '' : `${e(name)} · `}${order.code}${order.member && !own() ? ` · lewat ${e(order.member)}` : ''}</p><p>${order.status === 'lunas' ? `Dibayar ${when(order.paidAt)}${order.via === 'manual' ? ', ditandai sendiri' : ''}` : `Dipesan ${when(order.createdAt)}`}${order.promo ? ` · kode ${e(order.promo.code)}, potong ${rupiah(order.promo.cut)}` : ''}</p>${order.brief ? `<p class="cerita">${e(order.brief)}</p>` : ''}</div>
      <div class="pesanan-uang"><b>${rupiah(order.amount)}</b><span class="badge ${look}">${label}</span></div>
      <div class="pesanan-aksi">${order.buyer.phone ? `<a class="studio-button secondary" target="_blank" rel="noopener" href="${e(chat(order.buyer.phone, greeting))}" aria-label="WhatsApp ${e(order.buyer.name)}, ${phoneText(order.buyer.phone)}">${icon('chat')}${phoneText(order.buyer.phone)}</a>` : ''}${order.waiting && (own() || !order.memberId || made) ? `<button class="studio-button ${made && !own() || !mine ? 'primary' : 'secondary'}" data-edit="${order.invitationId}">${made ? own() ? 'Lihat pengerjaannya' : 'Kerjakan' : order.own ? 'Buka undangannya' : 'Isi undangannya'}</button>` : ''}${waiting && !own() ? `${order.test ? '' : `<button class="studio-button secondary" data-putuskan="lunas" data-pesanan="${order.id}">Tandai lunas</button>`}<button class="text-button danger" data-putuskan="batal" data-pesanan="${order.id}">Batalkan</button>` : ''}</div></article>`;
  };
  const group = (title, note, list) => list.length ? `<div class="subsection-heading"><h3>${title}</h3><span>${note}</span></div><div class="invitation-list">${list.map(row).join('')}</div>` : '';

  // ---- how the payment is set up
  const ear = payment => payment.listening ? ['published', 'Pendengar aktif', `Terakhir memberi kabar ${when(payment.seenAt)}.`] : payment.issue ? ['due', 'Pendengar perlu dilihat', e(payment.issue)] : payment.seenAt ? ['due', 'Pendengar diam', `Kabar terakhir ${when(payment.seenAt)}. Periksa VPS-nya dengan perintah <code>sudo aksara-gopay log</code>.`] : ['off', 'Pendengar belum terpasang', 'Pembayaran yang masuk perlu kamu tandai sendiri di daftar pesanan.'];
  const step = (title, done, content) => `<section class="panel langkah" data-beres="${done}"><h2>${title}</h2>${content}</section>`;
  function settings() {
    const { payment } = state, [look, label, text] = ear(payment);
    return `<button class="back-link" data-go="pesanan">${icon('back')}Semua pesanan</button>${heading('Pengaturan pembayaran', 'Pembeli membayar ke QRIS-mu. Bagian anggota kamu transfer sesudahnya dari menu Bagi hasil.')}
      <div class="kolom"><div class="tumpuk">
        ${step('1. QRIS-mu', Boolean(payment.merchant), `<p>Unggah foto QRIS statis dari GoPay Merchant, yang biasa dicetak dan ditempel di kasir.</p>${payment.merchant ? `<p class="qris-nama"><b>${e(payment.merchant.name)}</b>${e(payment.merchant.city)}</p>` : ''}<label class="studio-button ${payment.merchant ? 'secondary' : 'primary'} unggah-qris">${icon('upload')}${payment.merchant ? 'Ganti QRIS' : 'Pilih gambar QRIS'}<input type="file" id="qris-gambar" accept="image/*"/></label><p class="muted">Gambarnya dibaca di perangkatmu. Yang disimpan hanya kodenya.</p>`)}
        ${step('2. Pendengar di VPS', payment.listening, `<p><span class="badge ${look}">${label}</span></p><p>${text}</p>${key ? `<div class="kunci-baru"><label for="kunci">Kunci pendengar</label><div class="tautan-salin"><input id="kunci" readonly value="${e(key)}"/><button type="button" class="studio-button primary" data-salin-kunci>${icon('copy')}Salin</button></div><p class="muted">Hanya tampil sekarang. Tempel di VPS saat perintah <code>sudo aksara-gopay atur</code> memintanya, dan jangan kirim ke siapa pun.</p></div>` : `<div class="access-actions"><button type="button" class="studio-button secondary" data-bayar="kunci">${icon('lock')}${payment.keyAt ? 'Ganti kunci' : 'Buat kunci'}</button><button type="button" class="studio-button secondary" data-bayar="cek">Cek lagi</button></div>`}`)}
      </div><div class="tumpuk">
        ${step('3. Coba dengan uang kecil', false, `<p>Bayar sekitar Rp1.000 ke QRIS-mu sendiri. Kalau halamannya berubah sendiri, semuanya sudah tersambung.</p>${trial ? `<a class="studio-button primary" href="/bayar/${trial}" target="_blank" rel="noopener">Buka halaman bayar uji ${icon('external')}</a>` : `<button type="button" class="studio-button secondary" data-bayar="uji" ${payment.merchant ? '' : 'disabled'}>Buat pembayaran uji</button>`}`)}
        <form class="panel" id="bayar-form"><label class="toggle-row" style="padding:0 0 18px;border:0"><span><strong>Terima pembayaran di web</strong><small>Tombol Pesan di katalog membuka halaman bayar. Kalau mati, pembeli diarahkan ke WhatsApp seperti biasa.</small></span><span class="toggle"><input type="checkbox" id="bayar-on" ${payment.on ? 'checked' : ''}/><span></span></span></label><div class="studio-field"><label for="bayar-menit">Waktu untuk membayar (menit)</label><input type="number" id="bayar-menit" min="10" max="180" step="5" value="${payment.minutes}" required/><small>Pembayaran yang telat sampai sehari tetap dikenali.</small></div><button class="studio-button primary" type="submit">Simpan</button></form>
      </div></div>`;
  }
  /** A phone photo is large and a little skewed, so it is tried at a few sizes. */
  async function readImage(file) {
    if (!window.jsQR) await new Promise((done, fail) => { const script = document.createElement('script'); script.src = '/assets/vendor/jsqr.js'; script.onload = done; script.onerror = () => fail(new Error('Pembaca QR belum termuat. Coba lagi.')); document.head.append(script); });
    let bitmap; try { bitmap = await createImageBitmap(file); } catch { throw new Error('Gambar itu tidak bisa dibuka.'); }
    for (const size of [1000, 1600, 600]) {
      const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement('canvas'), draw = canvas.getContext('2d', { willReadFrequently: true }); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
      draw.fillStyle = '#fff'; draw.fillRect(0, 0, canvas.width, canvas.height); draw.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const found = window.jsQR(draw.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height); if (found?.data) return found.data; if (scale === 1 && size > 1000) break;
    }
    throw new Error('Kode QR-nya belum terbaca. Potong gambarnya supaya hanya kodenya yang terlihat, lalu coba lagi.');
  }

  const pesanan = {
    async load() { key = trial = ''; Object.assign(state, await api('/api/admin/orders')); },
    html() {
      if (state.page.id === 'bayar' && !own()) return settings();
      const { orders, payment } = state, real = orders.filter(order => !order.test), todo = real.filter(order => order.waiting), open = orders.filter(order => order.status === 'menunggu'), rest = orders.filter(order => !todo.includes(order) && !open.includes(order));
      const lists = group('Sudah dibayar, undangannya belum terbit', `${todo.length}`, todo) + group('Menunggu pembayaran', `${open.length}`, open) + group('Lainnya', `${rest.length}`, rest);
      if (own()) return `${heading('Pesanan', 'Pembeli dari tautan katalogmu yang membayar di web. Uangnya masuk ke pengelola, lalu bagianmu ditransfer.')}${lists || `<div class="studio-empty">${state.open ? 'Belum ada pesanan dari tautan katalogmu.' : 'Pembayaran di web sedang tutup. Pesanan masuk lewat WhatsApp-mu.'}</div>`}`;
      const [look, label, text] = ear(payment);
      return `${heading('Pesanan', 'Semua pembelian yang dibayar langsung di web.', `<button class="studio-button secondary" data-go="pesanan/bayar">${icon('sliders')}Pengaturan pembayaran</button>`)}
        <div class="panel bayar-keadaan"><p><span class="badge ${payment.on ? 'published' : 'off'}">${payment.on ? 'Pembayaran di web menyala' : 'Pembayaran di web mati'}</span><span class="badge ${look}">${label}</span></p><p>${payment.on ? text : payment.merchant ? 'Nyalakan dari pengaturan kalau sudah selesai mencobanya.' : 'Mulai dengan mengunggah QRIS-mu di pengaturan pembayaran.'}</p></div>${lists || '<div class="studio-empty">Belum ada pesanan.</div>'}`;
    },
    mounted() {
      $('#qris-gambar')?.addEventListener('change', async event => {
        const file = event.target.files[0]; if (!file) return;
        try { ({ payment: state.payment } = await api('/api/admin/payment', 'PUT', { qris: await readImage(file) })); repaint(); notify(`QRIS ${state.payment.merchant.name} tersimpan.`); } catch (error) { event.target.value = ''; notify(error.message, true); }
      });
    },
    async click(button) {
      const { putuskan, pesanan: id, bayar, salinKunci } = button.dataset;
      if (salinKunci !== undefined) { try { await navigator.clipboard.writeText(key); notify('Kunci tersalin.'); } catch { $('#kunci').select(); } return true; }
      if (putuskan) {
        const order = state.orders.find(item => item.id === id), sum = rupiah(order.amount);
        if (!confirm(putuskan === 'lunas' ? `Uang ${sum} sudah benar-benar masuk ke akunmu? ${order.templateId === CUSTOM.id ? 'Pembelinya langsung melihat bahwa undangannya dikerjakan.' : 'Undangannya langsung dibuat dan bisa diisi pembelinya.'}` : `Batalkan pesanan ${order.code}? Kalau uangnya masuk setelah ini, pesanannya tidak dikenali lagi.`)) return true;
        Object.assign(state, await api('/api/admin/orders', 'PATCH', { id, action: putuskan })); repaint(); notify(putuskan === 'lunas' ? 'Pesanan lunas.' : 'Pesanan dibatalkan.'); return true;
      }
      if (bayar === 'kunci') { if (state.payment.keyAt && !confirm('Ganti kunci? Pendengar di VPS berhenti sampai kunci barunya dipasang.')) return true; ({ key, payment: state.payment } = await api('/api/admin/payment/key', 'POST', {})); repaint('#kunci'); return true; }
      if (bayar === 'cek') { ({ payment: state.payment } = await api('/api/admin/payment')); repaint('[data-bayar=cek]'); notify(state.payment.listening ? 'Pendengar aktif.' : 'Belum ada kabar baru dari pendengar.'); return true; }
      if (bayar === 'uji') { ({ token: trial } = await api('/api/admin/payment/test', 'POST', {})); repaint(); return true; }
      return false;
    },
    async submit() { const on = $('#bayar-on').checked; ({ payment: state.payment } = await api('/api/admin/payment', 'PUT', { on, minutes: $('#bayar-menit').value })); repaint(); notify(on ? 'Tersimpan. Pembeli sekarang bisa membayar di web.' : 'Tersimpan. Pembayaran di web mati.'); },
  };

  // ---- who still has to send money to whom
  const digits = value => value == null ? '' : new Intl.NumberFormat('id-ID').format(value);
  const design = fee => e(findOffer(fee.templateId)?.name || ''), by = list => { const groups = new Map(); for (const fee of list) groups.set(fee.memberId, [...(groups.get(fee.memberId) || []), fee]); return [...groups]; };
  const called = fee => /^Mempelai Wanita & Mempelai Pria$/.test(fee.names) ? fee.buyer ? `Pesanan ${fee.buyer}` : 'Belum diberi nama' : fee.names;
  const memberLine = (fee, amount, badge) => {
    const keep = fee.memberKeep ?? (fee.payout ? fee.payout.amount : fee.price == null || fee.amount == null ? null : Math.max(0, fee.price - fee.amount));
    const detail = fee.price == null ? '' : fee.customAmount ? ` · dari ${rupiah(fee.price)}, disesuaikan pengelola · perolehanmu ${rupiah(keep ?? 0)}` : ` · dari ${rupiah(fee.price)}, potongan ${fee.percent}%${!fee.payout && keep != null ? ` · perolehanmu ${rupiah(keep)}` : ''}`;
    return `<li><div><strong>${e(called(fee))}</strong><small>${design(fee)} · ${e(tanggal(fee.at.slice(0, 10)))}${detail}</small></div><b>${amount == null ? '' : rupiah(amount)}</b>${badge}</li>`;
  };
  const adminLine = (fee, kind, actionHtml) => {
    const isPayout = kind === 'payout';
    const currentAmount = isPayout ? fee.payout.amount : fee.amount;
    const memberShare = isPayout ? fee.payout.amount : fee.price == null || fee.amount == null ? null : Math.max(0, fee.price - fee.amount);
    const adminShare = isPayout ? fee.amount : fee.amount;
    const editable = isPayout || fee.price != null;
    const subtitle = fee.price == null
      ? `${design(fee)} · ${e(tanggal(fee.at.slice(0, 10)))}`
      : `${design(fee)} · ${e(tanggal(fee.at.slice(0, 10)))} · Harga ${rupiah(fee.price)} · Perolehan anggota <b data-perolehan="${fee.id}">${rupiah(memberShare ?? 0)}</b> · Bagianmu <b data-bagian-admin="${fee.id}">${rupiah(adminShare ?? 0)}</b>${fee.customAmount ? ' (disesuaikan)' : ''}`;
    const editor = editable
      ? `<div class="setoran-nominal"><label class="sr-only" for="nom-${fee.id}">${isPayout ? 'Nominal ditransfer ke anggota' : 'Nominal setoran ke pengelola'}</label><div class="uang uang-kecil"><span aria-hidden="true">Rp</span><input id="nom-${fee.id}" data-nominal-id="${fee.id}" data-nominal-arah="${kind}" data-nominal-harga="${fee.price || 0}" data-nominal-awal="${currentAmount ?? 0}" inputmode="numeric" autocomplete="off" value="${digits(currentAmount)}"/></div><button type="button" class="studio-button secondary simpan-nominal" data-simpan-nominal="${fee.id}" hidden>Simpan</button></div>`
      : `<b></b>`;
    return `<li class="setoran-item-admin"><div><strong>${e(called(fee))}</strong><small>${subtitle}</small></div>${editor}<div class="setoran-item-aksi">${actionHtml}</div></li>`;
  };
  const mark = (good, text) => `<span class="badge ${good ? 'published' : 'due'}">${text}</span>`, unknown = '<span class="badge">Harga belum diatur</span>';
  const account = bank => bank ? `<p class="rekening"><span>${e(bank.bank)} <b>${e(bank.number)}</b><br/>${e(bank.holder)}</span><button type="button" class="text-button" data-salin-teks="${e(bank.number)}">${icon('copy')}Salin nomor</button></p>` : '';
  const numbers = list => `<div class="baris-angka">${list.map(([amount, text]) => `<div class="panel"><b class="angka-besar">${rupiah(amount)}</b><p>${text}</p></div>`).join('')}</div>`;
  const setoran = {
    async load() { state.fees = await api('/api/admin/fees'); if (own()) await loadMe(); else ({ members: state.members } = await api('/api/admin/members')); },
    html() {
      const { fees, totals, earned } = state.fees, web = fees.filter(fee => fee.payout), direct = fees.filter(fee => !fee.payout);
      if (own()) {
        const { bank, name } = state.me.member, percent = state.me.settings.percent;
        return `${heading('Bagi hasil', `Potongan Aksara ${percent}% dari harga jualmu, dicatat sendiri untuk setiap penjualan.`)}${numbers([[totals.owed, 'akan ditransfer ke kamu'], [totals.sent, 'sudah ditransfer ke kamu'], [totals.due, 'perlu kamu setor']])}
          <div class="kolom"><section class="panel"><h2>Ke mana uangnya pergi</h2><p><b>Dibayar di web:</b> uangnya masuk ke pengelola, lalu bagianmu ditransfer ke rekeningmu.</p><br/><p class="muted"><b>Dibayar langsung ke kamu:</b> kamu menyetor potongannya setelah undangannya terbit.</p></section><form class="panel" id="rekening-form"><h2>Rekening untuk transfer</h2><p>${bank ? 'Hanya terlihat oleh kamu dan pengelola.' : 'Isi supaya bagianmu bisa ditransfer. Hanya terlihat oleh kamu dan pengelola.'}</p><br/><div class="studio-field"><label for="r-bank">Bank atau dompet digital</label><input id="r-bank" maxlength="40" value="${e(bank?.bank || '')}" placeholder="Contoh: BCA atau DANA"/></div><div class="studio-field"><label for="r-nomor">Nomor rekening</label><input id="r-nomor" inputmode="numeric" maxlength="40" autocomplete="off" value="${e(bank?.number || '')}"/></div><div class="studio-field"><label for="r-nama">Atas nama</label><input id="r-nama" maxlength="60" value="${e(bank?.holder || '')}"/></div><button class="studio-button primary" type="submit">Simpan rekening</button></form></div>
          ${web.length ? `<div class="subsection-heading"><h3>Bagianmu dari penjualan di web</h3></div><section class="setoran-grup"><ul>${web.map(fee => memberLine(fee, fee.payout.amount, mark(fee.payout.paidAt, fee.payout.paidAt ? `Ditransfer ${e(tanggal(fee.payout.paidAt.slice(0, 10)))}` : 'Belum ditransfer'))).join('')}</ul></section>` : ''}
          ${direct.length ? `<div class="subsection-heading"><h3>Dibayar langsung ke kamu</h3><span>potongannya kamu setor</span></div><section class="setoran-grup"><ul>${direct.map(fee => memberLine(fee, fee.amount, fee.amount == null ? unknown : mark(fee.paidAt, fee.paidAt ? 'Sudah disetor' : 'Belum disetor'))).join('')}</ul></section>${totals.due ? `<a class="studio-button primary" target="_blank" rel="noopener" href="${e(chat(OWNER, `Halo, saya ${name}. Saya mau setor ${rupiah(totals.due)} untuk undangan yang sudah terbit.`))}">Kabari pengelola lewat WhatsApp</a>` : ''}` : ''}${fees.length ? '' : '<div class="studio-empty">Belum ada penjualan.</div>'}`;
      }
      const person = id => state.members.find(item => item.id === id);
      return `${heading('Bagi hasil', 'Uang yang masih harus berpindah antara kamu dan anggota. Nominal yang ditransfer bisa kamu edit dan otomatis menyesuaikan perolehan anggota.')}${numbers([[totals.owed, 'harus kamu transfer ke anggota'], [totals.due, 'belum disetor anggota'], [earned ?? totals.paid, 'uang yang sudah kamu dapat']])}
        <div class="subsection-heading"><h3>Transfer ke anggota</h3><span>dari pembayaran di web · ubah nominal bila dilebihkan</span></div>${by(web).map(([id, list]) => { const waiting = list.filter(fee => !fee.payout.paidAt), sum = waiting.reduce((total, fee) => total + fee.payout.amount, 0), m = person(id); return `<section class="setoran-grup"><header><div><h2>${e(list[0].member)}</h2><p>${sum ? `${waiting.length} penjualan, transfer <b>${rupiah(sum)}</b>` : 'Semua sudah ditransfer'}</p></div>${sum ? account(m?.bank) || (m ? `<a class="studio-button secondary" target="_blank" rel="noopener" href="${e(chat(m.phone, `Halo ${m.name}, bagianmu ${rupiah(sum)} siap ditransfer. Tolong isi rekeningmu di menu Bagi hasil ya.`))}">Minta rekeningnya</a>` : '') : ''}${sum ? `<button class="studio-button primary" data-transfer="${waiting.map(fee => fee.id).join(',')}" data-jumlah="${sum}" data-siapa="${e(list[0].member)}">Tandai semua ditransfer</button>` : ''}</header><ul>${list.map(fee => adminLine(fee, 'payout', fee.payout.paidAt ? `<button type="button" class="studio-button secondary" data-transfer-batal="${fee.id}">Batalkan tanda</button>` : `<button type="button" class="studio-button secondary" data-transfer="${fee.id}" data-jumlah="${fee.payout.amount}" data-siapa="${e(list[0].member)}">Tandai ditransfer</button>`)).join('')}</ul></section>`; }).join('') || '<div class="studio-empty">Belum ada penjualan anggota yang dibayar di web.</div>'}
        <div class="subsection-heading"><h3>Setoran dari anggota</h3><span>dari penjualan lewat WhatsApp mereka · ubah nominal bila disesuaikan</span></div>${by(direct).map(([id, list]) => { const waiting = list.filter(fee => !fee.paidAt && fee.amount != null), due = waiting.reduce((sum, fee) => sum + fee.amount, 0), m = person(id); return `<section class="setoran-grup"><header><div><h2>${e(list[0].member)}</h2><p>${due ? `${waiting.length} undangan, ${rupiah(due)} belum disetor` : 'Tidak ada yang perlu disetor'}</p></div>${due && m ? `<a class="studio-button secondary" target="_blank" rel="noopener" href="${e(chat(m.phone, `Halo ${m.name}, setoran Aksara Invitation yang belum masuk: ${rupiah(due)} untuk ${waiting.length} undangan (${waiting.map(called).join(', ')}). Terima kasih.`))}">Ingatkan</a>` : ''}${waiting.length > 1 ? `<button class="studio-button primary" data-setor="${waiting.map(fee => fee.id).join(',')}" data-lunas="true">Tandai semua disetor</button>` : ''}</header><ul>${list.map(fee => adminLine(fee, 'fee', fee.amount == null ? unknown : `<button type="button" class="studio-button secondary" data-setor="${fee.id}" data-lunas="${!fee.paidAt}">${fee.paidAt ? 'Batalkan' : 'Tandai disetor'}</button>`)).join('')}</ul></section>`; }).join('') || '<div class="studio-empty">Belum ada undangan anggota yang terbit.</div>'}`;
    },
    input(input) {
      const id = input.dataset.nominalId;
      if (!id) return;
      const typed = angka(input.value) ?? 0;
      const price = Number(input.dataset.nominalHarga || 0);
      const awal = Number(input.dataset.nominalAwal || 0);
      const isPayout = input.dataset.nominalArah === 'payout';
      const memberShare = isPayout ? typed : Math.max(0, price - typed);
      const adminShare = isPayout ? Math.max(0, price - typed) : typed;
      const elMember = $(`[data-perolehan="${id}"]`), elAdmin = $(`[data-bagian-admin="${id}"]`), saveBtn = $(`[data-simpan-nominal="${id}"]`);
      if (elMember) elMember.textContent = rupiah(memberShare);
      if (elAdmin) elAdmin.textContent = rupiah(adminShare);
      if (saveBtn) saveBtn.hidden = typed === awal;
    },
    async click(button) {
      const { setor, lunas, transfer, jumlah, siapa, transferBatal, simpanNominal } = button.dataset;
      if (simpanNominal) {
        const input = $(`[data-nominal-id="${simpanNominal}"]`);
        const wanted = angka(input?.value) ?? 0;
        state.fees = await api('/api/admin/fees/amount', 'PATCH', { id: simpanNominal, amount: wanted });
        ({ members: state.members } = await api('/api/admin/members'));
        repaint();
        notify('Nominal disimpan. Perolehan anggota ikut menyesuaikan.');
        return true;
      }
      if (setor) { state.fees = await api('/api/admin/fees', 'PATCH', { ids: setor.split(','), paid: lunas === 'true' }); repaint(); notify(lunas === 'true' ? 'Ditandai sudah disetor.' : 'Tandanya dibatalkan.'); return true; }
      if (!transfer && !transferBatal) return false;
      if (transfer && !confirm(`Sudah transfer ${rupiah(Number(jumlah))} ke ${siapa}?`)) return true;
      await api('/api/admin/payouts', 'PATCH', { ids: (transfer || transferBatal).split(','), sent: Boolean(transfer) }); state.fees = await api('/api/admin/fees'); repaint(); notify(transfer ? 'Tercatat sudah ditransfer. Anggota melihatnya di akunnya.' : 'Tandanya dibatalkan.'); return true;
    },
    async submit() { state.me = await api('/api/admin/me', 'PUT', { bank: { bank: $('#r-bank').value, number: $('#r-nomor').value, holder: $('#r-nama').value } }); repaint(); notify('Rekeningmu tersimpan.'); },
  };
  return { pesanan, setoran };
}
