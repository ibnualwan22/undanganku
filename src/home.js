import { availableTemplates, CUSTOM, findOffer, groups } from './templates.js';
import { etalase, rupiah, tanggal } from './harga.js';
import { nada } from './nada.js';
import { escapeHTML as e } from './utils.js';

const $ = selector => document.querySelector(selector);
const legacyPreview = new URLSearchParams(location.search).get('preview');
if (legacyPreview) { const target = new URL('/demo/' + encodeURIComponent(legacyPreview), location.origin), to = new URLSearchParams(location.search).get('to'); if (to) target.searchParams.set('to', to); location.replace(target); }
$('#current-year').textContent = new Date().getFullYear();

// /dari/KODE is the same page with a member's prices and phone number. Unknown links show the main catalogue.
const code = location.pathname.match(/^\/dari\/([a-z0-9-]+)\/?$/i)?.[1] || '';
let seller = null, payable = () => false;
const contact = message => `https://wa.me/${seller?.phone || '6281227225453'}?text=${encodeURIComponent(`Halo ${seller?.name || 'Aksara Invitation'}, ${message}`)}`;
function link() {
  for (const a of document.querySelectorAll('[data-consult]')) a.href = contact('saya ingin konsultasi undangan pernikahan digital.');
  for (const a of document.querySelectorAll('[data-order]')) {
    const { name, id } = findOffer(a.dataset.order), here = payable(id), made = id === CUSTOM.id;
    a.href = here ? `/pesan/${id}${seller ? `?dari=${seller.code}` : ''}` : contact(made ? 'saya ingin konsultasi undangan custom.' : `saya tertarik dengan desain ${name}. Boleh dibantu informasi selanjutnya?`);
    a.target = here ? '' : '_blank'; a.setAttribute('aria-label', made ? here ? 'Pesan undangan custom' : 'Konsultasi undangan custom lewat WhatsApp' : here ? `Pesan ${name}` : `Pesan ${name} lewat WhatsApp`);
    if (made) a.textContent = here ? 'Pesan' : 'Konsultasi lewat WhatsApp';
  }
}
const cover = id => `/assets/katalog/${id}.webp`, still = matchMedia('(prefers-reduced-motion: reduce)');
const kind = category => ({ Floral: 'Bunga', Portrait: 'Potret', 'Arab 3D': 'Arab', Wayang: 'Wayang Jawa', Interaktif: 'Peta pixel' })[category] || category;

/* Hero: one adat design at a time. The band takes its colour and its name is set in its own letters. */
const shown = Object.keys(nada).map(id => availableTemplates.find(item => item.id === id)), hero = $('#hero'), stage = $('#stage'), tribes = $('#tribes'), pause = $('#pause');
$('.hero-color').innerHTML = '<i></i><i></i>';
stage.innerHTML = shown.map((item, i) => `<a href="${e(item.preview)}" target="_blank" rel="noopener" aria-label="Buka contoh ${e(item.name)}, ${e(item.category)} (tab baru)"><img src="${cover(item.id)}" srcset="${cover(item.id)} 600w, ${e(item.poster)} 900w" sizes="(max-width:800px) 60vw, 34vw" width="600" height="800" alt="" ${i > 2 ? 'loading="lazy"' : ''}/><span>Buka contohnya</span></a>`).join('');
tribes.innerHTML = shown.map(item => `<button type="button" style="font-family:'${e(item.letters)}'">${e(item.category.replace('Adat ', ''))}</button>`).join('');
const cards = [...stage.children], names = [...tribes.children], layers = [...$('.hero-color').children], count = shown.length;
let now = -1, layer = 0, timer = 0, held = still.matches, visible = true;
function show(index) {
  now = (index + count) % count;
  const [ground, ink] = nada[shown[now].id];
  layers[layer].classList.remove('on'); layer ^= 1; layers[layer].style.background = ground; layers[layer].classList.add('on');
  hero.style.setProperty('--hero-ink', ink); hero.style.setProperty('--hero-ground', ground); hero.dataset.now = shown[now].id;
  $('meta[name=theme-color]').content = ground;
  cards.forEach((card, i) => {
    let k = (i - now + count) % count; if (k > count - 3) k -= count;
    card.style.setProperty('--k', k); card.style.zIndex = 10 - Math.abs(k);
    card.toggleAttribute('data-now', k === 0); card.toggleAttribute('data-far', k > 2 || k < -1); if (k === -1) card.dataset.side = 'left'; else delete card.dataset.side;
    card.tabIndex = k ? -1 : 0; if (k) card.setAttribute('aria-hidden', 'true'); else card.removeAttribute('aria-hidden');
  });
  names.forEach((name, i) => name.setAttribute('aria-pressed', i === now));
  if (tribes.scrollWidth > tribes.clientWidth) tribes.scrollTo({ left: names[now].offsetLeft - (tribes.clientWidth - names[now].offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' });
}
function run() { clearInterval(timer); pause.setAttribute('aria-pressed', held); pause.setAttribute('aria-label', held ? 'Jalankan pergantian otomatis' : 'Hentikan pergantian otomatis'); if (!held && visible && !document.hidden) timer = setInterval(() => show(now + 1), 4500); }
function choose(index) { held = true; run(); show(index); }
show(0); run();
names.forEach((name, i) => name.addEventListener('click', () => choose(i)));
cards.forEach((card, i) => card.addEventListener('click', event => { if (i !== now) { event.preventDefault(); choose(i); } }));
pause.addEventListener('click', () => { held = !held; run(); });
document.addEventListener('visibilitychange', run);
let startX = 0; stage.addEventListener('touchstart', event => { startX = event.touches[0].clientX; }, { passive: true });
stage.addEventListener('touchend', event => { const moved = event.changedTouches[0].clientX - startX; if (Math.abs(moved) > 40) choose(now + (moved < 0 ? 1 : -1)); }, { passive: true });
if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(stage);

/* Catalogue. The admin decides the categories; until the server answers, every design stands where it started out. */
const grid = $('#catalog-grid'), filters = $('#filters'), custom = $('#custom'); let chosen = '';
grid.innerHTML = availableTemplates.map(item => `<article class="design-card" data-design="${item.id}"><a class="cover" href="${e(item.preview)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${cover(item.id)}" width="600" height="800" alt="" loading="lazy"/></a><h3 style="font-family:'${e(item.letters)}'">${e(item.name)}</h3><p class="kind">${e(kind(item.category))}</p><p class="price" data-id="${item.id}"></p><p class="short">${e(item.short)}</p><div class="card-links"><a href="${e(item.preview)}" target="_blank" rel="noopener" aria-label="Coba ${e(item.name)} (tab baru)">Coba</a><a data-order="${item.id}" href="#" target="_blank" rel="noopener">Pesan</a></div></article>`).join('');
const cardOf = Object.fromEntries([...grid.children].map(card => [card.dataset.design, card]));
/** Only what is on sale stays on the page, in the order of the admin. */
function shelve(categories, designs) {
  const shelves = etalase({ categories, designs }).filter(({ items }) => items.length), total = shelves.reduce((sum, { items }) => sum + items.length, 0);
  grid.replaceChildren(...shelves.flatMap(({ id, items }) => items.map(item => { const card = cardOf[item.id]; card.dataset.group = id; return card; })));
  if (![...shelves.map(({ id }) => id), custom.hidden ? '' : CUSTOM.id].includes(chosen)) chosen = '';
  filters.innerHTML = [['', 'Semua', total], ...shelves.map(({ id, name, items }) => [id, name, items.length]), ...(custom.hidden ? [] : [[CUSTOM.id, CUSTOM.name, '']])].map(([id, label, count]) => `<button type="button" data-group="${e(id)}" aria-pressed="${id === chosen}">${e(label)}${count ? `<small>${count}</small>` : ''}</button>`).join('');
  sieve();
}
/** A design made to order is an answer to every category, so its card stays below each of them. */
function sieve() { let total = 0; for (const card of grid.children) { card.hidden = Boolean(chosen) && card.dataset.group !== chosen; total += !card.hidden; } grid.hidden = !total; return total; }
filters.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button) return; chosen = button.dataset.group;
  for (const other of filters.children) other.setAttribute('aria-pressed', other === button);
  const total = sieve(); $('#filter-status').textContent = total ? `${total} desain` : 'Undangan custom';
  filters.scrollTo({ left: button.offsetLeft - (filters.clientWidth - button.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' });
  // Once the bar is stuck, a shorter list would leave the visitor below it: bring its first row back.
  const bar = filters.parentElement, top = (total ? grid : custom).getBoundingClientRect().top - bar.offsetHeight; if (top < 0) scrollBy({ top, behavior: 'instant' });
});
shelve(Object.entries(groups).map(([id, name]) => ({ id, name })), Object.fromEntries(availableTemplates.map(({ id, group }) => [id, { category: group }])));

/* Real screens from inside the designs: tools/katalog/gambar.cjs */
$('#screens').innerHTML = [['priangan', 'Mempelai', 'Foto, nama lengkap, dan orang tua'], ['lamiang', 'Cerita kalian', 'Dari awal bertemu sampai hari ini'], ['truntum', 'Galeri', 'Fotonya berganti sendiri'], ['ragi-hotang', 'Hitung mundur', 'Sampai hari acaranya tiba'], ['palang-pintu', 'Konfirmasi hadir', 'Jawaban dan ucapan tamu tercatat']].map(([id, title, text]) => `<figure><img src="/assets/katalog/isi-${id}.webp" width="520" height="920" alt="" loading="lazy"/><figcaption><b>${title}</b>${text}</figcaption></figure>`).join('');

/* Prices, the featured designs and the member behind the link all come from the admin. */
const amount = price => price ? `${price.normal ? `<s><span class="sr">Harga normal </span>${rupiah(price.normal)}</s> ` : ''}<strong>${price.normal ? '<span class="sr">sekarang </span>' : ''}${rupiah(price.now)}</strong>` : 'Tanya harga';
function prices({ designs = {}, custom: made = null, promoUntil: until = '', promo = false } = {}) {
  const priceOf = id => id === CUSTOM.id ? made?.price : designs[id]?.price;
  for (const line of document.querySelectorAll('.price')) line.innerHTML = amount(priceOf(line.dataset.id));
  const known = Object.values(designs).map(item => item.price).filter(Boolean).sort((a, b) => a.now - b.now), end = until ? `Harga ini berlaku sampai ${tanggal(until)}.` : ''; if (!known.length) return;
  const ends = [known[0], known.at(-1)], one = ends[0].now === ends[1].now;
  $('#tiers').innerHTML = `<p><b>${one ? 'Semua desain, sekali bayar' : 'Sekali bayar, menurut desainnya'}</b><span class="amount">${one ? amount(ends[0]) : `Mulai <strong>${rupiah(ends[0].now)}</strong> sampai <strong>${rupiah(ends[1].now)}</strong>`}</span></p>${end ? `<p class="until">${end}</p>` : ''}`;
  $('#faq-price').textContent = `Desain siap pakai ${one ? rupiah(ends[0].now) : `mulai ${rupiah(ends[0].now)} sampai ${rupiah(ends[1].now)}`}, sekali bayar. ${end ? end + ' ' : ''}Harga setiap desain tertulis di bawah namanya.${made ? made.price ? ` Undangan custom ${rupiah(made.price.now)}.` : ' Harga undangan custom dibicarakan dulu lewat WhatsApp.' : ''}${promo ? ' Kode promo diisi di halaman pesanan.' : ''}`;
}
function feature({ title, intro, items }, designs = {}) {
  const picked = items.map(({ id, label }) => ({ label, item: availableTemplates.find(item => item.id === id) })).filter(({ item }) => item); if (!picked.length) return;
  $('#featured-title').textContent = title || 'Sedang kami unggulkan'; $('#featured-intro').textContent = intro; $('#featured-intro').hidden = !intro;
  $('#featured-list').innerHTML = picked.map(({ item, label }) => {
    const customCover = designs[item.id]?.cover;
    const imgAttr = customCover ? `src="${e(customCover)}"` : `src="${cover(item.id)}" srcset="${cover(item.id)} 600w, ${e(item.poster)} 900w" sizes="(max-width:800px) 64vw, 300px"`;
    return `<article><a class="cover" href="${e(item.preview)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img ${imgAttr} width="600" height="800" alt="" loading="lazy"/></a>${label ? `<p class="label">${e(label)}</p>` : ''}<h3 style="font-family:'${e(item.letters)}'">${e(item.name)}</h3><p class="price" data-id="${item.id}"></p><div class="card-links"><a href="${e(item.preview)}" target="_blank" rel="noopener" aria-label="Coba ${e(item.name)} (tab baru)">Coba</a><a data-order="${item.id}" href="#" target="_blank" rel="noopener">Pesan</a></div></article>`;
  }).join('');
  $('#featured-list').dataset.count = picked.length; $('#sorotan').hidden = false;
}
link();
try {
  const answer = await fetch(`/api/catalogue${code ? `?dari=${encodeURIComponent(code)}` : ''}`); if (!answer.ok) throw new Error(answer.status);
  const found = await answer.json(); seller = found.seller;
  custom.hidden = !found.custom; if (found.custom?.text) $('#custom-text').textContent = found.custom.text;
  for (const [id, info] of Object.entries(found.designs || {})) {
    const card = cardOf[id]; if (!card) continue;
    if (info.cover) { const img = card.querySelector('.cover img'); if (img) { img.src = info.cover; img.removeAttribute('srcset'); } }
    if (info.short) { const shortEl = card.querySelector('.short'); if (shortEl) shortEl.textContent = info.short; }
  }
  shelve(found.categories, found.designs);
  if (found.featured) feature(found.featured, found.designs);
  prices(found);
  if (found.pay) {
    payable = id => Boolean(id === CUSTOM.id ? found.custom?.price : found.designs[id]?.price);
    $('#faq-pay').hidden = false;
    $('#how-order').textContent = 'Coba contohnya, ketuk Pesan, buat akunmu, lalu bayar dengan QRIS dari aplikasi bank atau dompet digital apa pun.';
    $('#how-fill').textContent = 'Begitu pembayaranmu masuk, undangannya ada di akunmu. Isi nama, acara, foto, musik, cerita, dan rekening.';
    $('#faq-own').textContent = 'Hampir semuanya: nama mempelai, acara, foto, musik, cerita, peta, rekening, bagian yang ditampilkan, dan ucapan tamu. Nama mempelai dan tautan bisa diubah sampai undangannya pertama kali terbit. Desainnya mengikuti yang kamu pesan.';
  }
  if (seller) {
    // Whoever came through a member stays with that member, also after tapping the logo.
    for (const brand of document.querySelectorAll('.brand')) brand.href = `/dari/${seller.code}`;
    $('#seller').textContent = `Pesananmu dilayani ${seller.name}, anggota Kabinet Aksara.`; $('#seller').hidden = false;
    $('#presented').textContent = `Dipersembahkan oleh Kabinet Aksara. Pesanan di halaman ini dilayani ${seller.name}.`;
  }
  link();
} catch { prices(); }
