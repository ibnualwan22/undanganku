// The gallery of Photobox in the editor. The couple sees the very sheets their guests will see, with a
// number in every place: which photo goes where, how many fit, and which shape suits each place.
import { potongan } from './photobox-isi.js';
import { ratioNote } from './photo-ratio.js';
import { arah, KERTAS, MAKS, PAKET, planOf, rapikan, RASIO, SARAN, kebutuhan, susun, tidakPas } from './photobox-susunan.js';
import { escapeHTML as e } from './utils.js';

const [WIDE, HIGH] = KERTAS, SHAPE = { tegak: 'tegak', mendatar: 'mendatar', bebas: 'persegi' };
const needs = count => { const need = kebutuhan(count); return Object.keys(SHAPE).filter(key => need[key]).map(key => `<li>${ratioNote(RASIO[key], need[key])}</li>`).join(''); };
const pct = (value, whole) => `${+(value / whole * 100).toFixed(3)}%`;
const crop = photo => { const { x, y, zoom } = potongan(photo); return `object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;scale:${zoom}`; };

/** Moves the crop with a finger or the mouse: the photo follows the pointer. */
export function dragCrop({ x, y, zoom }, [dx, dy], [w, h], ratio) {
  const wide = Math.max(w, h * ratio) * zoom - w, high = Math.max(h, w / ratio) * zoom - h, go = (at, by, room) => room < 1 ? at : Math.round(Math.max(0, Math.min(100, at - by / room * 100)) * 10) / 10;
  return { x: go(x, dx, wide), y: go(y, dy, high) };
}

export function createSheetEditor({ root, icon, notify, draft, changed }) {
  let chosen = -1, swapping = false, now = false; const ratios = new Map(), box = () => root.querySelector('#lembar-foto'), gallery = () => draft().gallery, ratio = photo => ratios.get(photo?.src) || 0;
  const reset = () => { chosen = -1; swapping = false; now = false; };
  function view() {
    const photos = gallery(), plan = planOf(draft()), short = photos.length < plan, current = now && short && photos.length > 0, sheets = susun(current ? photos.length : plan), places = sheets.flatMap(sheet => sheet.kotak), wrong = tidakPas(photos.map(ratio), places);
    return { photos, plan, short, current, sheets, places, wrong, shown: Math.min(photos.length, plan) };
  }
  const picture = (photo, more = '') => `<img src="${e(photo.src)}" alt="" style="${crop(photo)}" data-ukur${more}/>`;

  function place(v, [x, y, w, h], at) {
    const photo = v.photos[at], shape = arah([x, y, w, h]), style = `left:${pct(x, WIDE)};top:${pct(y, HIGH)};width:${pct(w, WIDE)};height:${pct(h, HIGH)}`;
    if (!photo) return `<label class="lf-kotak lf-kosong" style="${style}"><b>${at + 1}</b>${h < 30 ? '' : `<span>${SHAPE[shape]}</span>`}<em>${RASIO[shape]}</em><input type="file" data-upload="gallery" data-kind="image" accept="image/jpeg,image/png,image/webp" multiple aria-label="Isi kotak ${at + 1}, foto ${SHAPE[shape]} rasio ${RASIO[shape]}"/></label>`;
    const wrong = v.wrong.includes(at); return `<button type="button" class="lf-kotak" style="${style}" data-lembar="pilih:${at}" aria-pressed="${at === chosen}"${wrong ? ' data-tak-pas' : ''} aria-label="Foto ${at + 1}, kotak ${SHAPE[shape]}${wrong ? ', bentuk foto kurang pas' : ''}">${picture(photo)}<b>${at + 1}</b></button>`;
  }
  function panel(v) {
    const photo = v.photos[chosen], [, , w, h] = v.places[chosen] || [0, 0, 43.5, 60], shape = arah([0, 0, w, h]), wrong = v.wrong.includes(chosen), spare = chosen >= v.plan, at = potongan(photo);
    const slide = (key, label, min, max, step) => `<div class="studio-field"><label for="lf-${key}">${label} <span data-lf-nilai="${key}">${Math.round(at[key] * (key === 'zoom' ? 100 : 1))}%</span></label><input type="range" id="lf-${key}" data-lf-potong="${key}" min="${min}" max="${max}" step="${step}" value="${at[key]}"/></div>`;
    const text = (key, label, max, hint) => `<div class="studio-field"><label for="lf-${key}">${label}</label><input id="lf-${key}" data-field="gallery.${chosen}.${key}" value="${e(photo[key] || '')}" maxlength="${max}"/>${hint ? `<small>${hint}</small>` : ''}</div>`;
    return `<section class="lf-panel" aria-label="Atur foto ${chosen + 1}"><div class="lf-panel-atas"><h4 tabindex="-1">Foto ${chosen + 1}${spare ? ' · cadangan' : ` · kotak ${SHAPE[shape]}, rasio ${RASIO[shape]}`}</h4><button type="button" class="icon-button" data-lembar="tutup" aria-label="Tutup pengaturan foto">×</button></div>
      ${wrong ? `<p class="lf-peringatan">Foto ini ${shape === 'tegak' ? 'mendatar, sedangkan kotaknya tegak' : 'tegak, sedangkan kotaknya mendatar'}. Geser potongannya, tukar tempatnya, atau pakai Rapikan otomatis.</p>` : ''}
      <div class="lf-panel-isi"><div class="lf-potongan" data-lf-geser style="aspect-ratio:${w}/${h};width:${Math.round(w >= h ? 280 : 250 * w / h)}px">${picture(photo, ' draggable="false"')}</div><div><p class="lf-bantu">Geser foto di dalam bingkai supaya wajah tidak terpotong.</p>${slide('zoom', 'Perbesar', 1, 3, .05)}${slide('x', 'Geser mendatar', 0, 100, 1)}${slide('y', 'Geser tegak', 0, 100, 1)}</div></div>
      ${text('caption', 'Keterangan', 250, 'Tampil saat foto dibuka. Keterangan pertama di setiap lembar juga tampil di bawah lembarnya.')}${text('alt', 'Deskripsi gambar', 200, 'Untuk tamu yang memakai pembaca layar.')}
      <div class="lf-aksi"><button type="button" class="studio-button secondary" data-lembar="tukar" aria-pressed="${swapping}">${swapping ? 'Batal tukar' : 'Tukar tempat'}</button><label class="studio-button secondary lf-ganti">${icon('upload')}Ganti foto<input type="file" data-upload="gallery.${chosen}.src" data-kind="image" accept="image/jpeg,image/png,image/webp" aria-label="Ganti foto ${chosen + 1}"/></label><button type="button" class="studio-button secondary danger" data-lembar="hapus">${icon('trash')}Hapus</button></div></section>`;
  }
  function inside() {
    const v = view(), { photos, plan, short, current, sheets, wrong, shown } = v, missing = plan - photos.length, spare = photos.slice(plan); if (chosen >= photos.length) { chosen = -1; swapping = false; }
    const names = draft().couple.map(p => e(p.name)).join(' &amp; '); let holder = -1; if (chosen >= 0) holder = chosen >= plan ? sheets.length : sheets.findIndex(sheet => chosen < sheet.dari + sheet.kotak.length);
    return `<fieldset class="lf-paket"><legend>Berapa foto yang mau ditampilkan?</legend>${PAKET.map(([count, name]) => `<label><input type="radio" name="paket-foto" value="${count}" data-lembar-paket${count === plan ? ' checked' : ''}/><span><b>${count}</b><strong>${name}</strong><small>${susun(count).length} lembar</small>${count === SARAN ? '<em>Disarankan</em>' : ''}</span></label>`).join('')}</fieldset>
      ${draft().sections.gallery ? '' : '<div class="lf-saran"><p><strong>Galeri sedang disembunyikan.</strong> Lembar foto belum tampil di undangan.</p><button type="button" class="studio-button secondary" data-lembar="tampilkan">Tampilkan galeri</button></div>'}
      <div class="lf-ringkas"><p><strong>${shown} dari ${plan} foto</strong> ${missing > 0 ? `Tinggal ${missing} lagi.` : 'Semua kotak terisi.'}</p><div class="lf-garis" aria-hidden="true"><i style="width:${shown / plan * 100}%"></i></div></div>
      <div class="lf-siap"><h4>Siapkan foto dengan rasio ini</h4><ul>${needs(plan)}</ul><p class="lf-bantu">Foto HP biasa (4:3) juga bisa. Tepinya terpotong sedikit, dan potongannya bisa digeser setelah diunggah.</p></div>
      ${missing > 0 || photos.length < MAKS ? `<label class="gallery-upload">${icon('plus')}<strong>${photos.length ? 'Tambah foto' : 'Pilih foto sekaligus'}</strong><span>${missing > 0 ? `Pilih sampai ${missing} foto sekaligus, kotaknya terisi berurutan` : 'Foto berikutnya masuk ke cadangan'} · maksimal 10 MB per foto</span><input type="file" data-upload="gallery" data-kind="image" accept="image/jpeg,image/png,image/webp" multiple/></label>` : ''}
      ${wrong.length ? `<div class="lf-saran" role="status"><p><strong>${wrong.length} foto kurang pas dengan kotaknya</strong> (bertanda kuning). Foto tegak lebih cocok di kotak tegak, foto mendatar di kotak mendatar.</p><button type="button" class="studio-button secondary" data-lembar="rapikan">Rapikan otomatis</button></div>` : ''}
      ${short && photos.length ? `<div class="lf-pandang" role="group" aria-label="Pilih tampilan lembar"><button type="button" data-lembar="rencana" aria-pressed="${!current}">Rencana ${plan} foto</button><button type="button" data-lembar="sekarang" aria-pressed="${current}">Tampilan sekarang, ${photos.length} foto</button></div><p class="lf-bantu">Belum lengkap pun tetap rapi: undangan menyusun ulang ${photos.length} foto yang sudah ada tanpa kotak kosong.</p>` : ''}
      ${swapping ? `<p class="lf-tukar" role="status">Ketuk foto lain untuk bertukar tempat dengan foto ${chosen + 1}.</p>` : ''}
      <div class="lf-lembaran${swapping ? ' lf-memilih' : ''}">${sheets.map((sheet, i) => `<figure class="lf-lembar"><div class="lf-kertas">${sheet.strip ? '<i aria-hidden="true"></i>' : ''}${sheet.kotak.map((spot, n) => place(v, spot, sheet.dari + n)).join('')}<span aria-hidden="true">${names}</span></div><figcaption><b>Lembar ${i + 1}</b> ${e(sheet.nama)}</figcaption></figure>${i === holder ? panel(v) : ''}`).join('')}</div>
      ${spare.length ? `<div class="lf-cadangan"><h4>Cadangan, ${spare.length} foto</h4><p>Tidak tampil di undangan. Tukar dengan foto di lembar, atau pilih paket yang lebih besar.</p><div>${spare.map((photo, i) => `<button type="button" class="lf-kotak" data-lembar="pilih:${plan + i}" aria-pressed="${plan + i === chosen}" aria-label="Foto cadangan ${plan + i + 1}">${picture(photo)}<b>${plan + i + 1}</b></button>`).join('')}</div></div>${holder === sheets.length ? panel(v) : ''}` : ''}`;
  }
  // The shape of a photo is known once the browser has read it; only then can a warning be given.
  function measure() {
    let fresh = false; const read = img => { const { src } = gallery().find(photo => img.getAttribute('src') === photo.src) || {}; if (!src || ratios.has(src) || !img.naturalWidth) return; ratios.set(src, img.naturalWidth / img.naturalHeight); fresh = true; };
    const images = [...box()?.querySelectorAll('img[data-ukur]') || []], waiting = images.filter(img => !img.complete); images.forEach(read);
    if (waiting.length) Promise.all(waiting.map(img => new Promise(done => { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }))).then(() => { if (!box()) return; images.forEach(read); if (fresh) render(); });
    else if (fresh) render();
  }
  function render(focus = '') {
    const host = box(); if (!host) return; const active = document.activeElement, keep = focus || (host.contains(active) ? active.id ? `#${active.id}` : active.dataset.lembar ? `[data-lembar="${active.dataset.lembar}"]` : active.dataset.lembarPaket !== undefined ? '[data-lembar-paket]:checked' : '' : '');
    host.innerHTML = inside(); if (keep) host.querySelector(keep)?.focus({ preventScroll: true }); measure();
  }
  function paint() {
    const photo = gallery()[chosen], at = potongan(photo), style = crop(photo); box().querySelectorAll(`[data-lf-geser] img,[data-lembar="pilih:${chosen}"] img`).forEach(img => { img.style.cssText = style; });
    for (const key of ['x', 'y', 'zoom']) { box().querySelector(`[data-lf-nilai="${key}"]`).textContent = `${Math.round(at[key] * (key === 'zoom' ? 100 : 1))}%`; box().querySelector(`#lf-${key}`).value = at[key]; }
  }
  const put = values => { Object.assign(gallery()[chosen], potongan(gallery()[chosen]), values); changed(); paint(); };

  function click(command) {
    const [name, value] = command.split(':'), photos = gallery(), at = Number(value);
    if (name === 'pilih') {
      if (swapping && at !== chosen) { [photos[at], photos[chosen]] = [photos[chosen], photos[at]]; const from = chosen; chosen = at; swapping = false; changed(); render(`[data-lembar="pilih:${at}"]`); notify(`Foto ${from + 1} dan ${at + 1} bertukar tempat.`); return; }
      swapping = false; chosen = at === chosen ? -1 : at; render(); box().querySelector('.lf-panel')?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    }
    if (name === 'tampilkan') { draft().sections.gallery = true; changed(); return true; }
    if (name === 'tutup') { const back = chosen; chosen = -1; swapping = false; render(`[data-lembar="pilih:${back}"]`); }
    if (name === 'tukar') { if (photos.length < 2) { notify('Tambahkan foto lain dulu untuk bertukar tempat.'); return; } swapping = !swapping; render(); if (swapping) box().querySelector('.lf-tukar').scrollIntoView({ block: 'center' }); }
    if (name === 'hapus') { photos.splice(chosen, 1); chosen = -1; swapping = false; changed(); render('[data-lembar-paket]:checked'); }
    if (name === 'rapikan') { const { places } = view(), order = rapikan(photos.map(ratio), places); photos.splice(0, photos.length, ...order.map(i => photos[i])); chosen = -1; swapping = false; changed(); render('[data-lembar-paket]:checked'); const left = view().wrong.length; notify(left ? `Sudah disusun ulang. ${left} foto masih kurang pas karena jumlah foto tegak dan mendatarnya belum seimbang.` : 'Semua foto sekarang pas dengan kotaknya.'); }
    if (name === 'rencana' || name === 'sekarang') { now = name === 'sekarang'; chosen = -1; swapping = false; render(); }
  }
  function input(el) {
    if (el.dataset.lembarPaket !== undefined) { draft().galleryPlan = Number(el.value); chosen = -1; swapping = false; now = false; changed(); render('[data-lembar-paket]:checked'); return true; }
    if (el.dataset.lfPotong) { put({ [el.dataset.lfPotong]: Number(el.value) }); return true; } return false;
  }
  let drag = null;
  root.addEventListener('pointerdown', event => { const frame = event.target.closest('[data-lf-geser]'); if (!frame) return; event.preventDefault(); frame.setPointerCapture(event.pointerId); drag = { x: event.clientX, y: event.clientY, at: potongan(gallery()[chosen]), size: [frame.clientWidth, frame.clientHeight], ratio: ratio(gallery()[chosen]) || 1 }; });
  root.addEventListener('pointermove', event => { if (drag) put(dragCrop(drag.at, [event.clientX - drag.x, event.clientY - drag.y], drag.size, drag.ratio)); });
  for (const type of ['pointerup', 'pointercancel']) root.addEventListener(type, () => { drag = null; });
  return { html: () => `<div id="lembar-foto" class="lembar-foto">${inside()}</div>`, mounted: measure, click, input, reset };
}
