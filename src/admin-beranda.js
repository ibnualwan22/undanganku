// Dashboards for admin, members and buyers: counts, monthly revenue chart, top designs and RSVP summary.
import { rupiah, tanggal } from './harga.js';
import { findOffer, getTemplate } from './templates.js';
import { cover } from './template-picker.js';
import { countdownTo, escapeHTML as e, formatDate } from './utils.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function shortMoney(value) {
  if (!value) return '';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1).replace('.', ',')}jt`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}rb`;
  return String(value);
}

/** Responsive 12-month revenue bar chart (pure HTML/CSS + semantic labels). */
export function renderMonthlyChart({ title, subtitle, years, selectedYear, monthlyByYear }) {
  const year = years.includes(selectedYear) ? selectedYear : years[0];
  const values = monthlyByYear?.[year] || Array(12).fill(0);
  const max = Math.max(...values, 0);
  const yearTotal = values.reduce((sum, v) => sum + v, 0);
  const nowMonth = new Date(Date.now() + 7 * 3600_000);
  const activeMonth = String(nowMonth.getUTCFullYear()) === year ? nowMonth.getUTCMonth() : -1;

  return `<section class="panel grafik-panel">
    <div class="grafik-header">
      <div>
        <h2>${e(title)}</h2>
        <p>${e(subtitle)} · Total ${e(year)}: <b>${rupiah(yearTotal)}</b></p>
      </div>
      <label class="grafik-tahun">
        <span class="sr-only">Pilih tahun</span>
        <select data-chart-year aria-label="Pilih tahun grafik">
          ${years.map(y => `<option value="${e(y)}" ${y === year ? 'selected' : ''}>${e(y)}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="grafik-bulanan" role="img" aria-label="${e(title)} tahun ${e(year)}, total ${rupiah(yearTotal)}">
      ${values.map((val, i) => {
        const pct = max > 0 ? Math.max(val > 0 ? 8 : 0, Math.round((val / max) * 100)) : 0;
        const tip = `${MONTHS[i]} ${year}: ${rupiah(val)}`;
        return `<div class="grafik-kolom${i === activeMonth ? ' kini' : ''}" title="${e(tip)}">
          <span class="grafik-nilai">${e(shortMoney(val))}</span>
          <div class="grafik-batang-wrap"><i class="grafik-batang" style="height:${pct}%"></i></div>
          <span class="grafik-bulan">${MONTHS[i]}</span>
        </div>`;
      }).join('')}
    </div>
    ${yearTotal ? '' : `<p class="muted" style="margin-top:12px">Belum ada pemasukan lunas di tahun ${e(year)}.</p>`}
  </section>`;
}

export function renderTopTemplates(list, settings, emptyText = 'Belum ada undangan yang dibuat.') {
  if (!list?.length) return `<p class="muted" style="margin-top:12px">${e(emptyText)}</p>`;
  const max = Math.max(...list.map(item => item.count), 1);
  return `<ol class="top-desain">${list.map((item, idx) => {
    const pct = Math.max(8, Math.round((item.count / max) * 100));
    return `<li>
      <span class="top-rank">${idx + 1}</span>
      <img src="${e(cover(item.id, settings))}" alt="" loading="lazy"/>
      <div class="top-info">
        <div class="top-baris"><strong>${e(item.name)}</strong><span><b>${item.count}</b> dipakai · ${item.published} terbit</span></div>
        <div class="top-garis"><i style="width:${pct}%"></i></div>
      </div>
    </li>`;
  }).join('')}</ol>`;
}

export function adminBerandaHtml({ dashboard, settings, year, icon, heading }) {
  const { counts, revenue, topTemplates, pending } = dashboard;
  const subTotal = [counts.draft ? `${counts.draft} draft` : '', counts.proses ? `${counts.proses} dikerjakan` : ''].filter(Boolean).join(', ') || 'semua status';
  return `${heading('Dashboard', 'Ringkasan undangan, pemasukan bersih, dan desain yang paling sering dipakai.', `<button class="studio-button primary" data-action="new">${icon('plus')}Buat undangan</button>`)}
    <div class="baris-angka">
      <div class="panel"><b class="angka-besar">${counts.total}</b><p>jumlah undangan (${e(subTotal)})</p></div>
      <div class="panel"><b class="angka-besar">${counts.published}</b><p>undangan yang terbit</p></div>
      <div class="panel"><b class="angka-besar">${rupiah(revenue.total)}</b><p>uang yang sudah kamu dapat</p></div>
      <div class="panel"><b class="angka-besar">${counts.members + counts.customers}</b><p>${counts.members} anggota · ${counts.customers} pembeli</p></div>
    </div>
    ${renderMonthlyChart({ title: 'Uang masuk bulanan', subtitle: 'Pendapatan bersih admin yang sudah lunas', years: revenue.years, selectedYear: year, monthlyByYear: revenue.monthlyByYear })}
    <div class="kolom" style="margin-top:18px">
      <section class="panel">
        <h2>Top undangan sering digunakan</h2>
        <p>Desain yang paling banyak dipilih di semua undangan.</p>
        ${renderTopTemplates(topTemplates, settings)}
      </section>
      <section class="panel">
        <h2>Perlu perhatian & pintasan</h2>
        <p>Akses cepat ke hal yang masih menunggu ditangani.</p>
        <div class="pintasan-daftar">
          <button type="button" class="pintasan-item" data-go="pesanan">
            <span><strong>Pesanan belum terbit</strong><small>Pesanan web yang sudah dibayar</small></span>
            <span class="badge ${pending.ordersWaiting ? 'due' : 'published'}">${pending.ordersWaiting || 'Beres'}</span>
          </button>
          <button type="button" class="pintasan-item" data-go="setoran">
            <span><strong>Transfer ke anggota</strong><small>Bagian anggota dari pembayaran web</small></span>
            <span class="badge ${pending.payoutsOwed ? 'due' : 'published'}">${pending.payoutsOwed ? rupiah(pending.payoutsOwed) : 'Beres'}</span>
          </button>
          <button type="button" class="pintasan-item" data-go="setoran">
            <span><strong>Setoran dari anggota</strong><small>Potongan penjualan WA belum disetor</small></span>
            <span class="badge ${pending.feesDue ? 'due' : 'published'}">${pending.feesDue ? rupiah(pending.feesDue) : 'Beres'}</span>
          </button>
          <button type="button" class="pintasan-item" data-go="katalog">
            <span><strong>Katalog & edit template</strong><small>Atur harga, thumbnail, dan isi contoh desain</small></span>
            <span>${icon('arrow')}</span>
          </button>
          <button type="button" class="pintasan-item" data-go="user">
            <span><strong>Kelola user</strong><small>Daftar anggota dan pembeli beserta username</small></span>
            <span>${icon('arrow')}</span>
          </button>
        </div>
      </section>
    </div>`;
}

export function memberBerandaHtml({ dashboard, member, link, simHtml, recentRows, year, settings, icon, heading }) {
  const { counts, revenue, topTemplates } = dashboard;
  return `${heading(`Halo, ${e(member.name)}`, 'Ringkasan undangan, perolehanmu, dan simulasi harga jual.', `<button class="studio-button primary" data-action="new">${icon('plus')}Buat undangan</button>`)}
    <div class="baris-angka">
      <div class="panel"><b class="angka-besar">${counts.total}</b><p>jumlah undanganmu</p></div>
      <div class="panel"><b class="angka-besar">${counts.published}</b><p>undangan terbit</p></div>
      <div class="panel"><b class="angka-besar">${rupiah(revenue.total)}</b><p>uang yang sudah kamu dapat</p></div>
      <div class="panel"><b class="angka-besar">${rupiah(revenue.owed || revenue.due)}</b><p>${revenue.owed ? 'akan ditransfer ke kamu' : revenue.due ? 'perlu kamu setor' : 'bagi hasil beres'}</p></div>
    </div>
    ${renderMonthlyChart({ title: 'Perolehan bulananmu', subtitle: 'Pendapatan bersih dari penjualan yang sudah lunas', years: revenue.years, selectedYear: year, monthlyByYear: revenue.monthlyByYear })}
    <div class="kolom" style="margin:18px 0">
      <section class="panel">
        <h2>Desain paling sering kamu jual</h2>
        <p>Peringkat desain yang paling diminati pembelimu.</p>
        ${renderTopTemplates(topTemplates, settings, 'Belum ada undangan yang kamu buat.')}
      </section>
      <div class="tumpuk">
        <section class="panel"><h2>Tautan katalogmu</h2><p>Tampilannya sama dengan katalog utama. Harganya hargamu, dan pembelinya terhubung ke WhatsApp-mu.</p><div class="tautan-salin"><input readonly value="${e(link)}" aria-label="Tautan katalogmu"/><button class="studio-button primary" data-salin-teks="${e(link)}">${icon('copy')}Salin</button></div><a class="text-button" href="/dari/${e(member.code)}" target="_blank" rel="noopener">Buka katalogmu ${icon('external')}</a></section>
        <section class="panel"><h2>Bagi hasil</h2><p>${member.totals.owed ? member.bank ? 'Akan ditransfer ke rekeningmu.' : 'Isi rekeningmu supaya bisa ditransfer.' : member.totals.due ? 'Belum kamu setor ke Aksara.' : 'Tidak ada yang menunggu.'}</p><b class="angka-besar" style="margin-top:14px">${rupiah(member.totals.owed || member.totals.due)}</b>${member.totals.owed && member.totals.due ? `<p class="muted">dan ${rupiah(member.totals.due)} perlu kamu setor</p>` : ''}<button class="text-button" data-go="setoran">Lihat rinciannya ${icon('arrow')}</button></section>
      </div>
    </div>
    ${simHtml}
    <div class="subsection-heading"><h3>Undangan terakhir</h3><button class="text-button" data-go="undangan">Lihat semua</button></div>${recentRows || '<div class="studio-empty">Belum ada undangan. Buat yang pertama untuk pembelimu.</div>'}`;
}

export function buyerBerandaHtml(data, { icon, called, heading }) {
  const { account, invitations, orders, rsvp, recentWishes, hasAccount } = data;
  const activeInv = invitations.find(inv => inv.status === 'published') || invitations[0] || null;
  const count = activeInv?.date ? countdownTo(activeInv.date) : null;
  const daysText = !activeInv || activeInv.status === 'proses'
    ? (activeInv ? 'Proses' : '—')
    : count?.ended ? 'Hari H' : `${count.days} hari`;
  const daysLabel = !activeInv ? 'belum ada undangan aktif'
    : activeInv.status === 'proses' ? (activeInv.eta ? `perkiraan selesai ${tanggal(activeInv.eta)}` : 'sedang dikerjakan')
    : count?.ended ? formatDate(activeInv.date) : `menuju ${formatDate(activeInv.date)}`;
  const who = account?.name && !/^Mempelai Wanita & Mempelai Pria$/.test(account.name) ? account.name : 'Selamat datang';
  const until = iso => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const statusMap = { published: ['published', 'Terbit'], proses: ['', 'Sedang dikerjakan'], draft: ['', 'Draft'] };

  const invCards = invitations.map(inv => {
    const work = inv.status === 'proses';
    const offer = findOffer(inv.templateId) || getTemplate();
    const [look, label] = statusMap[inv.status] || ['', 'Draft'];
    const liveUrl = `${location.origin}/u/${inv.slug}`;
    return `<article class="panel pembeli-kartu">
      <div class="pembeli-kartu-atas">
        <img src="${e(cover(offer.id))}" alt="" loading="lazy"/>
        <div>
          <span class="badge ${look}">${label}</span>
          <h2>${work ? 'Undangan custom' : e(called(inv.names))}</h2>
          <p class="muted">${e(offer.name)}${work ? (inv.eta ? ` · Perkiraan selesai ${e(tanggal(inv.eta))}` : ' · Sedang dikerjakan pengelola') : ` · ${e(formatDate(inv.date))}`}</p>
          ${inv.seller ? `<p class="muted">Dilayani oleh ${e(inv.seller.name)}</p>` : ''}
        </div>
      </div>
      ${inv.status === 'published' ? `<div class="tautan-salin"><input readonly value="${e(liveUrl)}" aria-label="Tautan undangan"/><button type="button" class="studio-button secondary" data-salin-teks="${e(liveUrl)}">${icon('copy')}Salin</button><a class="studio-button secondary" href="/u/${e(inv.slug)}" target="_blank" rel="noopener">${icon('external')}Buka</a></div>` : ''}
      <div class="pembeli-aksi">
        <button type="button" class="studio-button primary" data-edit="${inv.id}">${work ? 'Lihat status pengerjaan' : 'Edit isi undangan'}</button>
        ${work ? '' : `<button type="button" class="studio-button secondary" data-go="undangan/${inv.id}/tamu">${icon('link')}Link nama tamu</button><button type="button" class="studio-button secondary" data-go="undangan/${inv.id}/respons">${icon('chat')}RSVP & ucapan (${inv.rsvp.total})</button>`}
      </div>
    </article>`;
  }).join('');

  const waitingOrders = orders?.length
    ? `<div class="subsection-heading"><h3>Menunggu pembayaran</h3></div><div class="invitation-list">${orders.map(order => `<article class="pesanan-baris"><img src="${e(cover(order.templateId))}" alt=""/><div><h2>${e(findOffer(order.templateId)?.name || '')}</h2><p>${e(order.code)}</p><p>Bayar sebelum pukul ${until(order.expiresAt)}</p></div><div class="pesanan-uang"><b>${rupiah(order.amount)}</b><span class="badge due">Belum dibayar</span></div><div class="pesanan-aksi"><a class="studio-button primary" href="/bayar/${order.token}">Lanjut bayar</a></div></article>`).join('')}</div>`
    : '';

  const wishesHtml = recentWishes?.length
    ? `<div class="response-list">${recentWishes.map(w => `<article class="response-item"><div class="response-header"><h3>${e(w.name)}</h3><span class="badge">${{ yes: 'Hadir', no: 'Tidak hadir', maybe: 'Belum pasti', message: 'Ucapan' }[w.attendance] || 'Ucapan'}${w.guests ? ` · ${w.guests} orang` : ''}</span></div><time>${e(new Date(w.createdAt).toLocaleString('id-ID'))}</time><p>${e(w.message)}</p></article>`).join('')}</div>`
    : '<div class="studio-empty">Belum ada ucapan atau konfirmasi tamu. Bagikan tautan undanganmu setelah terbit.</div>';

  return `${heading(`Halo, ${e(who)}`, account?.username ? `Username masuk: @${e(account.username)}` : 'Ringkasan undangan dan jawaban tamu.', hasAccount ? `<a class="studio-button secondary" href="/#katalog">${icon('plus')}Pesan undangan</a>` : '')}
    <div class="baris-angka">
      <div class="panel"><b class="angka-besar">${e(daysText)}</b><p>${e(daysLabel)}</p></div>
      <div class="panel"><b class="angka-besar">${rsvp.attendingGuests}</b><p>tamu hadir (${rsvp.yes} konfirmasi)</p></div>
      <div class="panel"><b class="angka-besar">${rsvp.maybe + rsvp.no}</b><p>${rsvp.maybe} belum pasti · ${rsvp.no} tidak hadir</p></div>
      <div class="panel"><b class="angka-besar">${rsvp.wishes}</b><p>ucapan & doa masuk</p></div>
    </div>
    ${waitingOrders}
    <div class="subsection-heading"><h3>Undanganmu</h3><span>${invitations.length} undangan</span></div>
    ${invCards || `<div class="studio-empty">Belum ada undangan di akun ini. <a href="/#katalog">Pilih desain di katalog</a>.</div>`}
    <div class="subsection-heading"><h3>Ucapan & doa terbaru</h3>${activeInv && activeInv.status !== 'proses' ? `<button type="button" class="text-button" data-go="undangan/${activeInv.id}/respons">Lihat semua</button>` : ''}</div>
    ${wishesHtml}`;
}
