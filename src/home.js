import { availableTemplates, groups } from './templates.js';
import { escapeHTML as e } from './utils.js';

const $ = selector => document.querySelector(selector);
const contact = message => 'https://wa.me/6281227225453?text=' + encodeURIComponent(message);
const legacyPreview = new URLSearchParams(location.search).get('preview');
if (legacyPreview) { const target = new URL('/demo/' + encodeURIComponent(legacyPreview), location.origin), to = new URLSearchParams(location.search).get('to'); if (to) target.searchParams.set('to', to); location.replace(target); }
for (const link of document.querySelectorAll('[data-consult]')) link.href = contact('Halo Aksara Invitation, saya ingin konsultasi undangan pernikahan digital.');
$('#current-year').textContent = new Date().getFullYear();

const cover = id => `/assets/katalog/${id}.webp`, still = matchMedia('(prefers-reduced-motion: reduce)');
const kind = category => ({ Floral: 'Bunga', Portrait: 'Potret', 'Arab 3D': 'Arab', Wayang: 'Wayang Jawa', Interaktif: 'Peta pixel' })[category] || category;

/* Hero: one adat design at a time. The band takes its colour and its name is set in its own letters. */
const tones = { truntum: ['#16264a', '#f5ecd8'], priangan: ['#1f4a34', '#f3ecdb'], suntiang: ['#33070d', '#f4dfb4'], 'palang-pintu': ['#20655f', '#fbefd2'], walasuji: ['#7d0f46', '#f8e9cf'], 'rwa-bhineda': ['#8a2417', '#f6e3bd'], 'ragi-hotang': ['#1c5a78', '#f4efe2'], lamiang: ['#171514', '#f0cd7a'] };
const shown = Object.keys(tones).map(id => availableTemplates.find(item => item.id === id)), hero = $('#hero'), stage = $('#stage'), tribes = $('#tribes'), pause = $('#pause');
$('.hero-color').innerHTML = '<i></i><i></i>';
stage.innerHTML = shown.map((item, i) => `<a href="${e(item.preview)}" target="_blank" rel="noopener" aria-label="Buka contoh ${e(item.name)}, ${e(item.category)} (tab baru)"><img src="${cover(item.id)}" srcset="${cover(item.id)} 600w, ${e(item.poster)} 900w" sizes="(max-width:800px) 60vw, 34vw" width="600" height="800" alt="" ${i > 2 ? 'loading="lazy"' : ''}/><span>Buka contohnya</span></a>`).join('');
tribes.innerHTML = shown.map(item => `<button type="button" style="font-family:'${e(item.letters)}'">${e(item.category.replace('Adat ', ''))}</button>`).join('');
const cards = [...stage.children], names = [...tribes.children], layers = [...$('.hero-color').children], count = shown.length;
let now = -1, layer = 0, timer = 0, held = still.matches, visible = true;
function show(index) {
  now = (index + count) % count;
  const [ground, ink] = tones[shown[now].id];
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

/* Catalogue, grouped the way couples look for it */
const order = Object.keys(groups), place = item => order.indexOf(item.group) * 2 + (item.group === 'adat' && !item.category.startsWith('Adat')), designs = [...availableTemplates].sort((a, b) => place(a) - place(b)), grid = $('#catalog-grid'), filters = $('#filters');
grid.innerHTML = designs.map(item => `<article class="design-card" data-group="${e(item.group)}"><a class="cover" href="${e(item.preview)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${cover(item.id)}" width="600" height="800" alt="" loading="lazy"/></a><h3 style="font-family:'${e(item.letters)}'">${e(item.name)}</h3><p class="kind">${e(kind(item.category))}</p><p class="short">${e(item.short)}</p><div class="card-links"><a href="${e(item.preview)}" target="_blank" rel="noopener" aria-label="Coba ${e(item.name)} (tab baru)">Coba</a><a href="${e(contact(`Halo Aksara Invitation, saya tertarik dengan desain ${item.name}. Boleh dibantu informasi selanjutnya?`))}" target="_blank" rel="noopener" aria-label="Pesan ${e(item.name)} lewat WhatsApp">Pesan</a></div></article>`).join('');
filters.innerHTML = [['', 'Semua'], ...Object.entries(groups)].map(([id, label]) => `<button type="button" data-group="${id}" aria-pressed="${!id}">${e(label)}<small>${id ? designs.filter(item => item.group === id).length : designs.length}</small></button>`).join('');
filters.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button) return;
  const { group } = button.dataset; let total = 0;
  for (const other of filters.children) other.setAttribute('aria-pressed', other === button);
  for (const card of grid.children) { card.hidden = Boolean(group) && card.dataset.group !== group; total += !card.hidden; }
  $('#filter-status').textContent = `${total} desain`;
  filters.scrollTo({ left: button.offsetLeft - (filters.clientWidth - button.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' });
  // Once the bar is stuck, a shorter list would leave the visitor below it: bring its first row back.
  const bar = filters.parentElement, top = grid.getBoundingClientRect().top - bar.offsetHeight; if (top < 0) scrollBy({ top, behavior: 'instant' });
});

/* Real screens from inside the designs: tools/katalog/gambar.cjs */
$('#screens').innerHTML = [['priangan', 'Mempelai', 'Foto, nama lengkap, dan orang tua'], ['lamiang', 'Cerita kalian', 'Dari awal bertemu sampai hari ini'], ['truntum', 'Galeri', 'Fotonya berganti sendiri'], ['ragi-hotang', 'Hitung mundur', 'Sampai hari acaranya tiba'], ['palang-pintu', 'Konfirmasi hadir', 'Jawaban dan ucapan tamu tercatat']].map(([id, title, text]) => `<figure><img src="/assets/katalog/isi-${id}.webp" width="520" height="920" alt="" loading="lazy"/><figcaption><b>${title}</b>${text}</figcaption></figure>`).join('');
