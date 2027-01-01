// Adding photos on the design itself. The phone on this page is the couple's own invitation, with the
// draft that is on the screen: choose a place, pick a photo, drag it into position. What is seen here is
// what the guests will see. The same page serves the admin, the members and the couples.
import { fotoDi, posisiDi, tempatFoto } from './foto-tempat.js';
import { sizeOf, ratioNote } from './photo-ratio.js';
import { createSheetEditor } from './photobox-editor.js';
import { getTemplate } from './templates.js';
import { escapeHTML as e } from './utils.js';

const ACCEPT = 'image/jpeg,image/png,image/webp', MOST = 30, MB = 10, isPhone = () => innerWidth <= 900;
const read = (data, path) => path.split('.').reduce((value, key) => value?.[key], data);
const write = (data, path, value) => { const keys = path.split('.'), last = keys.pop(); keys.reduce((at, key) => at[key] ??= {}, data)[last] = value; };

export function createPhotoEditor({ root, icon, notify, draft, recordId, changed, send, uploading, field, uploadBox, storage, previewPath = id => `/preview/${id}` }) {
  let chosen = '', ready = false, visit = 0, open = false, natural = null, busy = '', later = 0;
  const local = new Map(), sheets = createSheetEditor({ root, icon, notify, draft, changed: () => { changed(); redraw(600); } }); // local: the copy on this device of a photo that was just uploaded
  const waiting = new Map(); // photos on their way to the server, by path; they are already shown
  const adding = []; // new gallery photos on their way
  const template = () => getTemplate(draft().templateId), hasSheets = () => Boolean(template().sheets), $ = selector => root.querySelector(selector), live = () => ready ? $('#foto-layar')?.contentWindow.fotoLangsung : null;

  /** The draft as the phone shows it: with photos that are still being sent. */
  function seen() {
    const data = structuredClone(draft()); for (const src of adding) data.gallery.push({ src, alt: '', caption: '' });
    for (const [path, src] of waiting) write(data, path, src);
    for (const place of tempatFoto(data)) { const src = fotoDi(data, place); if (local.has(src)) write(data, place.path, local.get(src)); } if (hasSheets()) data.gallery.forEach(photo => { photo.src = local.get(photo.src) || photo.src; });
    return data;
  }
  const places = () => tempatFoto(seen()), current = () => { const list = places(); return list.find(place => place.id === chosen) || list[0]; };
  const first = () => { const list = places(), data = seen(); return (list.find(place => !place.optional && !fotoDi(data, place)) || list.find(place => !place.optional) || list[0])?.id || ''; };

  // ---- the strip of places and the panel under it
  function strip() {
    const data = seen(), list = tempatFoto(data), now = current();
    return `${list.map(place => { const src = fotoDi(data, place), [w, h] = place.ratio.split(':').map(Number), at = posisiDi(data, place); return `<button type="button" data-foto-pilih="${place.id}" aria-pressed="${place.id === now?.id}"${src ? '' : ' data-kosong'}><i style="aspect-ratio:${w}/${h}">${src ? `<img src="${e(src)}" alt="" style="object-position:${at.x}% ${at.y}%"/>` : icon('plus')}</i><span>${e(place.label)}</span></button>`; }).join('')}
      ${hasSheets() || data.gallery.length >= MOST ? '' : `<label class="foto-tambah"><i>${icon('plus')}</i><span>Tambah foto galeri</span><input type="file" data-upload="gallery" data-kind="image" accept="${ACCEPT}" multiple aria-label="Tambah foto galeri"/></label>`}`;
  }
  const chooser = (place, src) => `<label class="studio-button primary foto-pilih">${icon('upload')}${src ? 'Ganti foto' : 'Pilih foto'}<input type="file" data-upload="${place.path}" data-kind="image" accept="${ACCEPT}" aria-label="${src ? 'Ganti' : 'Pilih'} ${e(place.label.toLowerCase())}"/></label>`;
  const slider = (place, at, key, label, min, max, step) => `<div class="studio-field"><label for="foto-${key}">${label} <span data-foto-nilai="${key}">${shown(key, at[key])}</span></label><input type="range" id="foto-${key}" data-foto-geser="${key}" min="${min}" max="${max}" step="${step}" value="${at[key]}"/></div>`;
  const shown = (key, value) => `${Math.round(value * (key === 'zoom' ? 100 : 1))}%`;
  function panel() {
    const data = seen(), place = current(); if (!place) return '';
    const src = fotoDi(data, place), at = posisiDi(data, place), hidden = place.section && !draft().sections[place.section], count = draft().gallery.length, i = place.gallery;
    return `<h3 tabindex="-1">${e(place.label)}${place.optional ? ' <small>boleh dikosongkan</small>' : ''}</h3>${ratioNote(place.ratio)}${place.note ? `<p class="foto-catatan">${e(place.note)}</p>` : ''}
      ${hidden ? `<div class="section-status">Bagian ini sedang disembunyikan di undangan.<button type="button" class="text-button" data-foto-tampilkan="${place.section}">Tampilkan</button></div>` : ''}
      <div class="foto-aksi">${chooser(place, src)}${src ? `<button type="button" class="studio-button secondary danger" data-foto-hapus>${icon('trash')}Hapus</button>` : ''}</div><p id="upload-progress" class="upload-progress" role="status">${e(busy)}</p><p class="foto-saran" id="foto-saran" role="status" hidden></p>
      ${src ? `<p class="foto-petunjuk" id="foto-petunjuk">Geser fotonya langsung di layar HP sampai pas.</p>${slider(place, at, 'zoom', 'Perbesar', 1, 2, .01)}<details class="foto-teliti"><summary>Geser dengan tombol</summary>${slider(place, at, 'x', 'Mendatar', 0, 100, 1)}${slider(place, at, 'y', 'Tegak', 0, 100, 1)}<button type="button" class="text-button" data-foto-awal>Kembalikan ke posisi awal</button></details>` : ''}
      ${src && i !== undefined && i < count ? `<div class="foto-kata">${field('Keterangan foto', `gallery.${i}.caption`, { max: 250 })}${field('Deskripsi gambar', `gallery.${i}.alt`, { max: 200, hint: 'Untuk tamu yang memakai pembaca layar.' })}</div>${count > 1 ? `<div class="foto-urut"><span>Urutan ${i + 1} dari ${count}</span><button type="button" class="studio-button secondary" data-foto-urut="-1"${i ? '' : ' disabled'}>${icon('back')}Majukan</button><button type="button" class="studio-button secondary" data-foto-urut="1"${i < count - 1 ? '' : ' disabled'}>Mundurkan${icon('arrow')}</button></div>` : ''}` : ''}`;
  }
  function advise() { // a photo of the wrong shape or too small still works, but it is better to know now
    const box = $('#foto-saran'), place = current(); if (!box) return; box.hidden = true; if (!natural || natural.id !== place?.id || !fotoDi(seen(), place)) return;
    const [w, h] = natural.photo, photo = w / h, [fw, fh] = natural.frame, frame = fw / fh, visible = Math.min(photo / frame, frame / photo), kind = r => r > 1.08 ? 'mendatar' : r < .93 ? 'tegak' : 'persegi', [least] = sizeOf(place.ratio).split(' × ').map(Number);
    const words = visible < .62 && kind(photo) !== kind(frame) ? `Fotonya ${kind(photo)}, bingkainya ${kind(frame)}. Hanya sekitar ${Math.round(visible * 100)}% foto yang terlihat. Geser sampai wajahnya masuk, atau pilih foto ${kind(frame)}.` : Math.min(w, h * Number(place.ratio.split(':')[0]) / Number(place.ratio.split(':')[1])) < least * .6 ? `Foto ini kecil (${w} × ${h} piksel), jadi bisa terlihat buram di HP tamu.` : '';
    box.textContent = words; box.hidden = !words; const hint = $('#foto-petunjuk'); if (hint) hint.textContent = visible > .985 && posisiDi(seen(), place).zoom < 1.02 ? 'Fotonya sudah pas dengan bingkainya. Perbesar dulu kalau ingin menggesernya.' : 'Geser fotonya langsung di layar HP sampai pas.';
  }
  function refresh() {
    const list = $('.foto-strip'); if (!list) return; const { scrollLeft } = list; list.innerHTML = strip(); list.scrollLeft = scrollLeft; $('#foto-panel').innerHTML = panel(); advise();
    const on = list.querySelector('[aria-pressed=true]'); if (on && (on.offsetLeft < list.scrollLeft || on.offsetLeft + on.offsetWidth > list.scrollLeft + list.clientWidth)) list.scrollTo({ left: on.offsetLeft - (list.clientWidth - on.offsetWidth) / 2, behavior: 'instant' });
  }

  // ---- the phone
  const address = () => `${previewPath(recordId())}?foto=${++visit}`, loading = on => $('.foto-telepon')?.toggleAttribute('data-memuat', on);
  function redraw(delay = 0) { clearTimeout(later); later = setTimeout(() => { const phone = $('#foto-layar'); if (!phone) return; ready = false; loading(true); phone.contentWindow.location.replace(address()); }, delay); }
  async function go(id) { chosen = id; const phone = live(); refresh(); if (phone && !await phone.ke(id) && chosen === id) redraw(); }
  function size() { const box = $('.foto-telepon'); if (!box) return; const tall = isPhone() ? Math.min(innerHeight * .56, 520) : Math.max(480, Math.min(innerHeight - 132, 780)); box.style.setProperty('--skala', (tall / 844).toFixed(4)); }
  addEventListener('resize', size);
  const talk = { // what the design tells this page (foto-langsung.js)
    draft: seen, get tempat() { return current()?.id; },
    siap() { ready = true; loading(false); live()?.kabar(busy); if (live() && live().kini !== chosen && places().some(place => place.id === chosen)) go(chosen); },
    pilih(id) { chosen = id; refresh(); }, minta() { $('.foto-pilih input')?.click(); },
    geser(id, at) { move(id, at); }, ukuran(id, photo, frame) { natural = { id, photo, frame }; advise(); },
  };
  function move(id, at) {
    const place = places().find(item => item.id === id); if (!place || waiting.has(place.path)) return; const target = read(draft(), place.at) || {}; write(draft(), place.at, { ...target, ...at }); changed();
    for (const key of ['x', 'y', 'zoom']) { const input = $(`#foto-${key}`); if (!input || id !== chosen) continue; input.value = at[key]; $(`[data-foto-nilai="${key}"]`).textContent = shown(key, at[key]); } advise();
    const thumb = $(`[data-foto-pilih="${id}"] img`); if (thumb) thumb.style.objectPosition = `${at.x}% ${at.y}%`;
  }
  const forget = place => { const at = read(draft(), place.at); if (at) for (const key of ['x', 'y', 'zoom']) delete at[key]; };

  function mount(pane) {
    open = true; window.fotoStudio = talk; if (!places().some(place => place.id === chosen)) chosen = first(); ready = false;
    pane.innerHTML = `<div class="pane-heading"><h2 tabindex="-1">Foto</h2><p>Ini undangan aslinya. Ketuk bingkainya, pilih fotonya, lalu geser sampai pas. Hasilnya sama dengan yang dibuka tamu.</p></div>
      <div class="foto-studio"><div class="foto-telepon" data-memuat><iframe id="foto-layar" title="Undangan dengan foto yang sedang diatur" src="${address()}"></iframe><p>Membuka desain ${e(template().name)}…</p></div>
      <div class="foto-atur"><div class="foto-strip" role="group" aria-label="Pilih tempat foto">${strip()}</div><section id="foto-panel" class="panel" aria-label="Atur foto">${panel()}</section></div></div>
      ${hasSheets() ? `<div class="subsection-heading"><h3>Lembar foto</h3><span>${draft().gallery.length}/${MOST} foto</span></div>${sheets.html()}` : ''}
      ${['classic', 'portrait'].includes(template().layout || 'classic') ? `<details class="foto-hiasan"><summary>Ganti hiasan bunga</summary>${uploadBox('decoration', 'Hiasan bunga atau ornamen', 'image', 'PNG atau WebP transparan, maksimal 10 MB')}</details>` : ''}
      <p class="muted foto-simpan">${e(storage().message)}</p>`;
    size(); if (hasSheets()) sheets.mounted();
  }
  const leave = () => { if (!open) return; open = ready = false; clearTimeout(later); delete window.fotoStudio; };
  function reset() { leave(); chosen = ''; natural = null; sheets.reset(); for (const url of local.values()) URL.revokeObjectURL(url); local.clear(); }

  // ---- a photo comes in: on the phone at once, to the server in the meantime
  const report = text => { busy = text; const line = $('#upload-progress'); if (line) line.textContent = text; live()?.kabar(text); };
  async function upload(input, files) {
    const path = input.dataset.upload, place = places().find(item => item.path === path), sheet = hasSheets() && /^gallery(\.|$)/.test(path); if (!open || path !== 'gallery' && !place && !sheet) return false;
    const heavy = files.find(file => file.size > MB * 1024 * 1024), many = path === 'gallery'; input.value = '';
    if (heavy) { notify(`${heavy.name}: ukuran maksimal ${MB} MB.`, true); return true; }
    if (many && draft().gallery.length + files.length > MOST) { notify(`Galeri maksimal ${MOST} foto.`, true); return true; }
    const copies = files.map(file => URL.createObjectURL(file)), before = place && fotoDi(seen(), place), from = draft().gallery.length; uploading(true);
    if (many) { if (!sheet) { adding.push(...copies); chosen = `galeri-${from}`; natural = null; refresh(); redraw(); } } else if (place) { waiting.set(path, copies[0]); chosen = place.id; natural = null; refresh(); const start = { ...place.start, zoom: 1 }; if (!await live()?.ganti(place.id, copies[0], start)) redraw(); }
    try {
      for (const [n, file] of files.entries()) {
        const which = files.length > 1 ? `foto ${n + 1} dari ${files.length}` : 'foto', { url } = await send(file, 'image', percent => report(percent === 100 ? 'Menyimpan foto…' : `Mengunggah ${which}, ${percent}%`)); local.set(url, copies[n]);
        if (many) { draft().gallery.push({ src: url, alt: template().layout === 'acara' ? 'Foto kami' : 'Foto pasangan', caption: '' }); adding.shift(); } else { write(draft(), path, url); if (place) forget(place); else { const photo = draft().gallery[path.split('.')[1]]; for (const key of ['x', 'y', 'zoom']) delete photo[key]; } waiting.delete(path); } changed();
      }
      // Whoever adds a photo wants it seen.
      const section = many || sheet ? 'gallery' : place.section, back = section && !draft().sections[section]; if (back) draft().sections[section] = true;
      notify(`${files.length > 1 ? `${files.length} foto` : 'Foto'} masuk.${back ? ' Bagiannya sekarang tampil di undangan.' : ''}`);
    } catch (error) {
      notify(error.message, true); if (adding.length) { adding.length = 0; redraw(); } if (waiting.delete(path)) { live()?.ganti(place.id, before, posisiDi(draft(), place)); }
    } finally {
      report(''); uploading(false); if (sheet) { redraw(); const pane = $('#editor-pane'); if (pane) mount(pane); } else refresh(); $('#foto-panel h3')?.focus({ preventScroll: true });
    }
    return true;
  }

  function click(button) {
    const { fotoPilih, fotoTampilkan, fotoUrut } = button.dataset, place = current();
    if (button.dataset.lembar) { if (sheets.click(button.dataset.lembar)) mount($('#editor-pane')); return true; }
    if (fotoPilih) { go(fotoPilih); return true; }
    if (fotoTampilkan) { draft().sections[fotoTampilkan] = true; changed(); refresh(); return true; }
    if (button.dataset.fotoAwal !== undefined) { forget(place); changed(); live()?.atur(place.id, { ...place.start, zoom: 1 }); refresh(); $('.foto-teliti').open = true; return true; }
    if (button.dataset.fotoHapus !== undefined) {
      if (place.gallery !== undefined) { draft().gallery.splice(place.gallery, 1); changed(); if (!places().some(item => item.id === chosen)) chosen = place.gallery ? `galeri-${place.gallery - 1}` : first(); natural = null; refresh(); redraw(); }
      else { write(draft(), place.path, ''); forget(place); changed(); natural = null; live()?.ganti(place.id, '', { ...place.start, zoom: 1 }); refresh(); } return true;
    }
    if (fotoUrut) { const { gallery } = draft(), to = place.gallery + Number(fotoUrut); [gallery[place.gallery], gallery[to]] = [gallery[to], gallery[place.gallery]]; chosen = `galeri-${to}`; changed(); refresh(); redraw(); return true; }
    return false;
  }
  function input(el) {
    if (!open) return false; if (sheets.input(el)) return true; const place = current();
    if (el.dataset.fotoGeser) { const at = { ...posisiDi(draft(), place), [el.dataset.fotoGeser]: Number(el.value) }; move(place.id, at); live()?.atur(place.id, at); return true; }
    const words = el.dataset.field?.match(/^gallery\.(\d+)\.caption$/); if (words && !hasSheets()) { write(draft(), el.dataset.field, el.value); changed(); if (!live()?.keterangan(`galeri-${words[1]}`, el.value)) redraw(1400); return true; }
    return false;
  }
  return { mount, leave, reset, upload, click, input, saved: refresh };
}
