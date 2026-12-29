// Ordering a design (/pesan/DESAIN) and paying for it (/bayar/PESANAN). What confirms the payment is the server's
// business; this page only asks how the order is doing.
import { findTemplate, tierOf } from './templates.js';
import { rupiah } from './harga.js';
import { nada } from './nada.js';
import { escapeHTML as e } from './utils.js';

const $ = selector => document.querySelector(selector), main = $('#isi');
const [, page, id] = location.pathname.split('/'), from = new URLSearchParams(location.search).get('dari') || '';
const chat = (seller, message) => `https://wa.me/${seller?.phone || '6281227225453'}?text=${encodeURIComponent(`Halo ${seller?.name || 'Aksara Invitation'}, ${message}`)}`;
const whatsapp = (seller, message, label, kind = 'button') => `<a class="${kind}" href="${e(chat(seller, message))}" target="_blank" rel="noopener">${label}</a>`;
async function ask(path, body) {
  const answer = await fetch(path, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), data = await answer.json().catch(() => null);
  if (!answer.ok) throw Object.assign(new Error(data?.error || 'Belum terhubung ke server. Coba lagi sebentar.'), { status: answer.status });
  return data;
}
/** The side with the design keeps its colour and its own letters, the way it looked in the catalogue. */
function side(design, seller, price, links = true) {
  const [ground, ink] = nada[design.id] || ['#324335', '#f6f3eb'], box = $('#pilihan'); box.style.setProperty('--ground', ground); box.style.setProperty('--ink', ink); $('meta[name=theme-color]').content = ground;
  $('.brand').href = seller ? `/dari/${seller.code}` : '/';
  $('#desain').innerHTML = `<img src="/assets/katalog/${design.id}.webp" width="600" height="800" alt=""/><div><p class="nama" style="font-family:'${e(design.letters)}'">${e(design.name)}</p><p>${e(design.short)}</p>${price ? `<p class="harga">${price.normal ? `<s><span class="sr">Harga normal </span>${rupiah(price.normal)}</s> ` : ''}<strong>${rupiah(price.now)}</strong></p>` : ''}${links ? `<p class="tautan"><a href="${e(design.preview)}" target="_blank" rel="noopener">Lihat contoh</a><a href="${seller ? `/dari/${seller.code}` : '/'}#katalog">Ganti desain</a></p>` : ''}${seller ? `<p>Dilayani ${e(seller.name)}, anggota Kabinet Aksara.</p>` : ''}</div>`;
}
function say(title, text, action = '') { main.innerHTML = `<section class="kabar"><h1>${title}</h1><p>${text}</p><div class="aksi">${action}</div></section>`; }

// ---- /pesan/DESAIN
async function order() {
  const design = findTemplate(id); if (!design) { say('Desain ini tidak ada', 'Tautannya mungkin salah ketik. Pilih lagi dari katalog.', '<a class="button" href="/#katalog">Lihat semua desain</a>'); return; }
  document.title = `Pesan ${design.name} · Aksara Invitation`;
  const { prices, seller, pay } = await ask(`/api/catalogue${from ? `?dari=${encodeURIComponent(from)}` : ''}`), price = prices[tierOf(design)]; side(design, seller, price);
  if (!pay || !price) { say(`Pesan ${e(design.name)} lewat WhatsApp`, 'Pembayaran langsung di web sedang tutup. Kirim pesan, dan kami bantu sampai undanganmu siap.', whatsapp(seller, `saya mau pesan desain ${design.name}.`, 'Buka WhatsApp')); return; }
  main.innerHTML = `<form id="formulir" novalidate><h1>Pesan undanganmu</h1><p class="lead">Dua isian ini cukup. Nama mempelai, acara, dan foto diisi setelah pembayaran masuk.</p>
    <div class="isian"><label for="nama">Nama pemesan</label><input id="nama" name="name" autocomplete="name" maxlength="60" required/></div>
    <div class="isian"><label for="telepon">Nomor WhatsApp</label><input id="telepon" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="0812-3456-7890" required aria-describedby="telepon-guna"/><small id="telepon-guna">Akun untuk mengisi undangan dikirim ke nomor ini.</small></div>
    <div class="jebakan" aria-hidden="true"><label>Jangan diisi<input name="website" tabindex="-1" autocomplete="off"/></label></div>
    <p class="salah" id="salah" role="alert"></p>
    <div class="aksi"><button class="button" type="submit">Lanjut bayar ${rupiah(price.now)}</button>${whatsapp(seller, `saya mau tanya dulu soal desain ${design.name}.`, 'Tanya dulu', 'plain')}</div>
    <p class="catatan">Bayar sekali dengan QRIS, dari aplikasi bank atau dompet digital apa pun. Nominalnya ditambah beberapa rupiah supaya pesananmu dikenali.</p></form>`;
  const form = $('#formulir'), wrong = $('#salah');
  form.addEventListener('submit', async event => {
    event.preventDefault(); const button = form.querySelector('button'), values = Object.fromEntries(new FormData(form)); wrong.textContent = '';
    for (const [field, text] of [['name', 'Isi nama pemesan.'], ['phone', 'Isi nomor WhatsApp yang aktif.']]) if (String(values[field]).trim().length < (field === 'name' ? 2 : 9)) { wrong.textContent = text; form.elements[field].focus(); return; }
    button.disabled = true;
    try { const { token } = await ask('/api/pesanan', { ...values, templateId: design.id, dari: seller?.code || '', price: price.now }); location.assign(`/bayar/${token}`); }
    catch (error) { wrong.textContent = error.message; button.disabled = false; }
  });
  addEventListener('pageshow', () => { form.querySelector('button').disabled = false; });
}

// ---- /bayar/PESANAN
/** The code as a picture. With a caption it is the one to keep: in a gallery it still says what it is for. */
async function picture(text, caption = []) {
  const { default: qrcode } = await import('/assets/vendor/qrcode.js'), code = qrcode(0, 'M'); code.addData(text, 'Byte'); code.make();
  const count = code.getModuleCount(), size = Math.max(6, Math.floor(880 / (count + 8))), full = size * (count + 8), canvas = document.createElement('canvas'), draw = canvas.getContext('2d');
  canvas.width = full; canvas.height = full + (caption.length ? 60 + caption.length * 48 : 0); draw.fillStyle = '#fff'; draw.fillRect(0, 0, canvas.width, canvas.height); draw.fillStyle = '#000';
  for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (code.isDark(y, x)) draw.fillRect((x + 4) * size, (y + 4) * size, size, size);
  if (caption.length) { await document.fonts.load("600 36px 'DM Sans'").catch(() => {}); draw.textAlign = 'center'; caption.forEach((line, i) => { draw.font = `${i ? 400 : 600} ${i ? 30 : 40}px 'DM Sans',sans-serif`; draw.fillText(line, full / 2, full + 30 + i * 48); }); }
  return canvas.toDataURL('image/png');
}
const clock = left => { const seconds = Math.max(0, Math.ceil(left / 1000)); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; };
async function payment() {
  let view, painted = '', misses = 0, timer = 0, until = 0; const about = () => `pesanan ${view.code}, desain ${findTemplate(view.templateId)?.name || ''}`;
  async function paint() {
    const { status, seller, amount, code, test } = view, again = `/pesan/${view.templateId}${seller ? `?dari=${seller.code}` : ''}`;
    if (status === 'lunas') {
      document.title = 'Pembayaran diterima · Aksara Invitation';
      if (test) { say('Semuanya tersambung', `Pembayaran uji ${rupiah(amount)} masuk dan dikenali sendiri. Pembeli akan mengalami hal yang sama.`, '<a class="button" href="/admin#/pesanan">Kembali ke admin</a>'); return; }
      say('Pembayaranmu sudah masuk', `Terima kasih. ${e(seller?.name || 'Aksara Invitation')} sedang menyiapkan akunmu untuk mengisi undangan. Kirim pesan sekarang supaya akunnya langsung dikirim ke WhatsApp-mu.`, whatsapp(seller, `saya sudah bayar ${about()}. Mohon dikirim akun untuk mengisi undangannya.`, 'Minta akun lewat WhatsApp') + `<p class="kode">Nomor pesanan <b>${code}</b></p>`); return;
    }
    if (status === 'batal') { say('Pesanan ini dibatalkan', `Nomor pesanan ${code}. Kalau ini keliru, kabari kami.`, `<a class="button" href="${again}">Pesan lagi</a>${whatsapp(seller, `saya mau tanya soal ${about()}.`, 'Tanya lewat WhatsApp', 'plain')}`); return; }
    if (status === 'habis') { document.title = 'Waktu bayar habis · Aksara Invitation'; say('Waktu bayarnya habis', `Belum bayar? Pesan lagi untuk mendapat kode baru. Kalau uangmu sudah terkirim, jangan bayar dua kali: biarkan halaman ini terbuka, atau kabari kami dengan nomor pesanan ${code}.`, `${test ? '<a class="button" href="/admin#/pesanan/bayar">Kembali ke admin</a>' : `<a class="button" href="${again}">Pesan lagi</a>`}${whatsapp(seller, `saya sudah membayar ${about()}, tetapi waktunya habis.`, 'Saya sudah bayar', 'plain')}`); return; }
    document.title = `Bayar ${rupiah(amount)} · Aksara Invitation`; const number = rupiah(amount), [qr, keep] = await Promise.all([picture(view.qris), picture(view.qris, [number, `Aksara Invitation · ${code}`])]);
    main.innerHTML = `<section class="bayar"><div class="kepala"><h1>${test ? 'Bayar uji coba' : 'Bayar dengan QRIS'}</h1><p class="nominal"><span class="sr">${number}</span><span aria-hidden="true">${number.slice(0, -3)}<b>${number.slice(-3)}</b></span><button type="button" id="salin">Salin</button></p><p class="lead">Bayar tepat sampai tiga angka terakhir. Dari angka itu pembayaranmu dikenali.</p></div>
      <figure class="qr"><img src="${qr}" width="880" height="880" alt="Kode QRIS sebesar ${number}"/><figcaption>${view.merchant ? `<span>Penerima <b>${e(view.merchant)}</b></span>` : ''}<span>Sisa waktu <b id="sisa"></b></span></figcaption></figure>
      <div class="petunjuk"><a class="button" id="simpan" download="qris-${code.toLowerCase()}.png" href="${keep}">Simpan gambar QR</a><p>Bayar dari HP ini juga? Simpan gambarnya, buka aplikasi bank atau dompet digitalmu, pilih QRIS, lalu ambil gambar itu dari galeri.</p><p class="keadaan" id="keadaan" role="status"></p><p class="kode">Nomor pesanan <b>${code}</b></p></div></section>`;
    $('#salin').addEventListener('click', async event => { const button = event.currentTarget; try { await navigator.clipboard.writeText(String(amount)); button.textContent = 'Tersalin'; } catch { button.textContent = String(amount); } setTimeout(() => { button.textContent = 'Salin'; }, 2500); });
  }
  const state = () => { const box = $('#keadaan'); if (!box) return; const text = misses > 2 ? 'Koneksi terputus. Halaman ini mencoba lagi sendiri.' : view.auto ? 'Menunggu pembayaran. Halaman ini berubah sendiri begitu uangnya masuk.' : ''; if (text) { if (box.textContent !== text) box.textContent = text; } else if (!box.querySelector('a')) box.innerHTML = `Pembayaran sedang dicek satu per satu oleh orang. Setelah bayar, ${whatsapp(view.seller, `saya sudah bayar ${rupiah(view.amount)} untuk ${about()}. Ini buktinya:`, 'kirim buktinya lewat WhatsApp', '')}.`; };
  async function look() {
    clearTimeout(timer);
    try { view = await ask(`/api/pesanan/${encodeURIComponent(id)}`); misses = 0; until = performance.now() + view.left; }
    catch (error) { if (!view) throw error; misses++; }
    if (view.status !== painted) { const first = !painted; painted = view.status; await paint(); if (!first) main.focus({ preventScroll: true }), scrollTo({ top: 0 }); }
    state(); if (['lunas', 'batal'].includes(view.status) || document.hidden) return;
    timer = setTimeout(look, view.status === 'habis' ? 30_000 : misses ? 10_000 : 5000);
  }
  await look(); side(findTemplate(view.templateId), view.seller, { now: view.price }, false);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !['lunas', 'batal'].includes(view.status)) look(); });
  const tick = () => { const box = $('#sisa'); if (box) { const left = until - performance.now(); box.textContent = clock(left); if (left <= 0 && painted === 'menunggu' && left > -1500) look(); } }; tick(); setInterval(tick, 1000);
}
try { await (page === 'bayar' ? payment() : order()); }
catch (error) { say(error.status === 404 ? 'Pesanan ini tidak ditemukan' : 'Halamannya belum bisa dibuka', e(error.message), error.status === 404 ? '<a class="button" href="/#katalog">Lihat semua desain</a>' : '<a class="button" href="">Coba lagi</a>'); }
