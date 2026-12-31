// The design itself, opened inside the photo editor (foto-editor.js) with the draft that is on the screen
// there. A tap on a frame chooses it, a drag moves the photo in it, and what is shown is the real page.
import { fotoDi, posisiDi, tempatFoto, WALL } from './foto-tempat.js';
import { dragCrop } from './portraits.js';
import { getTemplate } from './templates.js';

const studio = () => window.parent.fotoStudio, frames = n => new Promise(done => { const next = () => n-- > 0 ? requestAnimationFrame(next) : done(); next(); }), wait = ms => new Promise(done => setTimeout(done, ms));
/** A quiet stand-in for a photo that is not there yet. The comment keeps two empty places apart. */
const kosong = (id, ratio) => { const [w, h] = ratio.split(':').map(Number), W = 600, H = Math.round(W * h / w), s = Math.min(W, H) / 600; return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><!--${id}--><rect width="${W}" height="${H}" fill="#e7e4da"/><g transform="translate(${W / 2} ${H * .4}) scale(${s * 1.15})" fill="none" stroke="#8d8a7a" stroke-width="9" stroke-linejoin="round"><rect x="-80" y="-62" width="160" height="124" rx="12"/><circle cx="-36" cy="-22" r="15"/><path d="M-80 42-24-4 14 28 38 10 80 46"/></g></svg>`)}`; };
const isEmpty = src => !src || src.startsWith('data:image/svg+xml');
const put = (data, path, value) => { const keys = path.split('.'), last = keys.pop(); keys.reduce((at, key) => at[key] ??= {}, data)[last] = value; };

/** Before the design is drawn: every place gets a picture, hidden sections come back, and nothing moves. */
export function siapkan(data) {
  if (!data.gallery.length && !getTemplate(data.templateId).sheets) data.gallery = [{ src: '', alt: '', caption: '' }];
  for (const place of tempatFoto(data)) { if (place.section) data.sections[place.section] = true; if (!fotoDi(data, place)) put(data, place.path, kosong(place.id, place.ratio)); }
  // The page around this one keeps its own scroll position and its own focus.
  HTMLElement.prototype.focus = () => {};
  Element.prototype.scrollIntoView = function ({ block = 'start' } = {}) {
    const box = this.getBoundingClientRect(); let holder = this.parentElement; while (holder && holder !== document.body && !(holder.scrollHeight > holder.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(holder).overflowY))) holder = holder.parentElement;
    const inner = holder && holder !== document.body, { top, height } = inner ? holder.getBoundingClientRect() : { top: 0, height: innerHeight }, by = box.top - top - (block === 'center' ? Math.max(0, (height - box.height) / 2) : 0); (inner ? holder : window).scrollBy({ top: by, behavior: 'instant' });
  };
  const real = window.matchMedia.bind(window);
  window.matchMedia = query => /prefers-reduced-motion\s*:\s*reduce/.test(query) ? Object.assign(new EventTarget(), { matches: true, media: query, onchange: null, addListener() {}, removeListener() {} }) : real(query);
  const style = document.createElement('style');
  style.textContent = `*,*::before,*::after{animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important}
    .preview-banner,.toast,#music-button{display:none!important}html{scrollbar-width:none}html::-webkit-scrollbar{display:none}
    .foto-lapis{position:fixed;inset:auto;left:0;top:0;margin:0;padding:0;border:0;background:none;overflow:visible;pointer-events:none;z-index:2147483000;box-shadow:0 0 0 2px #fff,0 0 0 5px #26352a;color:#fff;font:600 15px/1.3 'DM Sans',Arial,sans-serif}
    .foto-lapis[data-ruang]:not([data-kosong]){box-shadow:none}
    .foto-lapis[data-kosong]{box-shadow:0 0 0 2px #fff,0 0 0 5px #26352a,inset 0 0 0 200vmax #fff3}
    .foto-lapis span{position:absolute;left:50%;top:62%;translate:-50% -50%;width:max-content;max-width:min(230px,80vw);padding:10px 18px;border-radius:99px;background:#26352a;text-align:center;box-shadow:0 4px 16px #0005}.foto-lapis span:empty{display:none}
    .foto-lapis[data-kecil] span{top:calc(100% + 12px);translate:-50% 0}`;
  document.head.append(style);
}

export async function mulai({ data, walk, buka, peta }) {
  const { layout = 'classic' } = getTemplate(data.templateId), places = new Map(tempatFoto(data).map(place => [place.id, { ...place, kosong: isEmpty(fotoDi(data, place)), at: posisiDi(data, place) }]));
  // One frame that shows the photos in turn, with small ones below to choose from.
  const korsel = layout === 'gulir' || layout === 'acara';
  let now = null, engine = null, parts = null, opened = false, drag = null, playing = false; const fingers = new Map();
  const marked = id => [...document.querySelectorAll(`[data-tempat="${id}"]`)], seen = img => { const box = img.parentElement.getBoundingClientRect(); return box.width > 4 && box.height > 4 && (!img.checkVisibility || img.parentElement.checkVisibility({ checkVisibilityCSS: true })); };
  // The same photo can hang in several places; the largest one on the screen is the one being arranged.
  const showing = img => { const { left, top, right, bottom } = img.parentElement.getBoundingClientRect(); return Math.max(0, Math.min(innerWidth, right) - Math.max(0, left)) * Math.max(0, Math.min(innerHeight, bottom) - Math.max(0, top)); }, best = id => marked(id).filter(seen).sort((a, b) => showing(b) - showing(a))[0];
  const mesh = id => engine?.world.foto?.find(picture => picture.userData.place === id);

  // ---- where the chosen frame is on the screen
  function solid(picture) { // a picture hanging in a 3D room
    const { box } = picture.userData, { camera } = engine, at = new parts.T.Vector3(), xs = [], ys = [];
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { at.set(box.x + box.w * x, box.y + box.h * y, 0); picture.localToWorld(at).project(camera); if (at.z > 1) return null; xs.push((at.x + 1) / 2 * innerWidth); ys.push((1 - at.y) / 2 * innerHeight); }
    const left = Math.min(...xs), top = Math.min(...ys); return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top, round: '0' };
  }
  function rect() {
    if (!now) return null; const picture = !now.img && mesh(now.id); if (picture) return solid(picture);
    if (!now.img?.isConnected) now.img = best(now.id); if (!now.img || !seen(now.img)) return null;
    const holder = now.img.parentElement, { left, top, width, height } = holder.getBoundingClientRect(); return { left, top, width, height, round: getComputedStyle(holder).borderRadius };
  }
  const layer = document.createElement('div'), pill = document.createElement('span'); layer.className = 'foto-lapis'; layer.append(pill); layer.hidden = true; if (layer.showPopover) layer.popover = 'manual'; document.body.append(layer);
  const lift = () => { if (!layer.popover) return; layer.hidden = false; layer.hidePopover(); layer.showPopover(); };
  let drawn = ''; const follow = () => {
    requestAnimationFrame(follow); const at = rect(), empty = now && places.get(now.id)?.kosong, inset = at && at.height > innerHeight * .9 ? 6 : 0;
    const state = at ? [Math.round(at.left) + inset, Math.round(at.top) + inset, Math.round(at.width) - inset * 2, Math.min(Math.round(at.height), inset ? innerHeight - Math.round(Math.max(0, at.top)) : 1e5) - inset * 2, at.round, empty].join('|') : '';
    if (state === drawn) return; drawn = state; layer.hidden = !at; if (!at) return; const [left, top, width, height] = state.split('|');
    layer.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px;border-radius:${at.round}`; layer.toggleAttribute('data-kosong', Boolean(empty)); layer.toggleAttribute('data-ruang', !now.img); layer.toggleAttribute('data-kecil', width < 170 || height < 90); say();
  };
  let words = ''; const say = text => { if (text !== undefined) words = text; const line = words || (now && places.get(now.id)?.kosong ? 'Ketuk untuk pilih foto' : ''); if (pill.textContent !== line) pill.textContent = line; };

  // ---- going to a place: each kind of design has its own way there
  async function ke(id) {
    const place = places.get(id); if (!place) return false; const [kind, number] = id.split('-'), i = Number(number || 0);
    if (peta) { if (!opened) { opened = true; peta.mulaiMain(true); await frames(2); } document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close()); peta.buka(kind === 'galeri' ? 'galeri' : 'mempelai'); await frames(2); center(id); }
    else if (walk?.slide) {
      const key = kind === 'cover' ? 'sampul' : kind === 'berdua' ? 'salam' : kind === 'potret' ? `mempelai-${i}` : `galeri-${Math.min(i, WALL - 1)}`, made = await walk.slide(key); if (!made) return false;
      if (made !== true) { engine = made; if (engine.world.foto) parts ||= { ...await import('./scene-parts.js'), T: (await import('./scene-engine.js')).T }; } await frames(3); if (made === true || kind === 'galeri' && i >= WALL) center(id);
    } else {
      const top = kind === 'cover' || layout === 'portrait' && kind === 'potret'; if (top && layout === 'gulir') { if (!marked(id).length) return false; if (opened) { opened = false; buka('#cover'); await wait(60); } }
      if (top) scrollTo({ top: 0, behavior: 'instant' }); else { if (!opened) { opened = true; buka('#invitation-content'); await wait(60); } if (korsel && kind === 'galeri') turn(i); await frames(2); center(id); await frames(2); center(id); }
    }
    pick(id); return true;
  }
  const turn = i => { const thumb = document.querySelector(`[data-ke="${i}"]`); if (thumb && !thumb.hasAttribute('aria-current')) thumb.click(); };
  const center = id => (marked(id).find(seen) || marked(id)[0])?.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
  function pick(id, img) { document.querySelectorAll('[data-tempat-kini]').forEach(el => el.removeAttribute('data-tempat-kini')); now = { id, img: img || (mesh(id) ? null : best(id)) }; drawn = '?'; say(''); lift(); measure(); }

  // ---- the photo in a place
  function atur(id, at) {
    const place = places.get(id); if (!place) return; place.at = { ...place.at, ...at }; const { x, y, zoom } = place.at, picture = mesh(id);
    if (picture) { const { map } = picture.material.uniforms; if (map.value?.image) parts.fitPhoto(picture.geometry, picture.userData.box, map.value, place.at); }
    for (const img of marked(id)) {
      const holder = img.closest('[style*="--portrait-x"]');
      if (holder) { holder.style.setProperty('--portrait-x', `${x}%`); holder.style.setProperty('--portrait-y', `${y}%`); holder.style.setProperty('--portrait-zoom', zoom); continue; }
      img.style.objectPosition = img.style.transformOrigin = `${x}% ${y}%`; if (img.style.getPropertyValue('--zoom')) img.style.setProperty('--zoom', zoom); else img.style.transform = zoom > 1 ? `scale(${zoom})` : '';
    }
  }
  async function ganti(id, src, at) {
    const place = places.get(id); if (!place) return false; place.kosong = isEmpty(src); src ||= kosong(id, place.ratio); const picture = mesh(id); drawn = '?';
    if (picture) { picture.userData.load = null; await parts.loadPhoto(picture, picture.userData.box, src, at); } for (const img of marked(id)) { delete img.dataset.asli; img.hidden = false; img.src = src; } atur(id, at);
    const first = marked(id)[0]; if (first) await first.decode().catch(() => {}); measure(); return true;
  }
  const size = () => { const picture = !now.img && mesh(now.id), image = picture ? picture.material.uniforms.map.value?.image : now.img; return image ? [image.naturalWidth || image.width, image.naturalHeight || image.height] : null; };
  async function measure() { const { id } = now; for (let n = 0; n < 40 && now?.id === id; n++) { const natural = size(), at = rect(); if (natural?.[0] && at) { studio()?.ukuran(id, natural, now.img && getComputedStyle(now.img).width === `${at.width * 2}px` ? [at.width * 2, at.height] : [at.width, at.height]); return; } await wait(100); } }
  /** New words under a photo. False when the design has no line for them yet, so the page has to be drawn again. */
  function keterangan(id, text) {
    const img = marked(id)[0], line = img?.closest('[data-gallery]')?.querySelector('.gallery-caption') || (layout === 'gulir' ? document.querySelector('.gl-keterangan') : layout === 'acara' ? document.querySelector('.sk-keterangan') : layout === 'immersive' ? (img?.closest('.im-slide') || document.querySelector(`[data-stop="${id}"]`))?.querySelector('.im-caption') : null);
    if (line) line.textContent = text; return Boolean(line);
  }

  // ---- fingers and the mouse. The page itself still scrolls; its own buttons rest while photos are being chosen.
  function under(x, y) {
    const at = rect(); if (now && !now.img && at) return x >= at.left && x <= at.left + at.width && y >= at.top && y <= at.top + at.height ? now : null;
    let best = null, least = Infinity;
    for (const img of document.querySelectorAll('[data-tempat]')) { const id = img.dataset.tempat, box = img.parentElement.getBoundingClientRect(), area = box.width * box.height; if (places.has(id) && area < least && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom && seen(img)) { best = { id, img }; least = area; } }
    return best;
  }
  const stop = event => { event.preventDefault(); event.stopImmediatePropagation(); }, listen = (type, act) => addEventListener(type, act, { capture: true, passive: false }), movable = hit => hit && hit.id === now?.id && !places.get(hit.id).kosong;
  const start = () => { const [a, b] = [...fingers.values()], at = rect(), natural = size(); if (!a || !at || !natural) { drag = null; return; } drag = { from: a, at: places.get(now.id).at, box: [at.width, at.height], ratio: natural[0] / natural[1], far: b && Math.hypot(a.x - b.x, a.y - b.y), half: getComputedStyle(now.img || document.body).width === `${at.width * 2}px` }; };
  listen('pointerdown', event => { const hit = under(event.clientX, event.clientY); if (!fingers.size && !movable(hit)) return; stop(event); if (hit?.img) now.img = hit.img; fingers.set(event.pointerId, { x: event.clientX, y: event.clientY }); start(); playing = false; });
  listen('pointermove', event => {
    if (!fingers.has(event.pointerId) || !drag) return; stop(event); fingers.set(event.pointerId, { x: event.clientX, y: event.clientY }); const [a, b] = [...fingers.values()]; let at;
    if (b && drag.far) at = { ...drag.at, zoom: Math.round(Math.min(2, Math.max(1, drag.at.zoom * Math.hypot(a.x - b.x, a.y - b.y) / drag.far)) * 100) / 100 };
    else { const by = [a.x - drag.from.x, a.y - drag.from.y]; if (Math.hypot(...by) > 3) playing = true; at = { ...drag.at, ...dragCrop(drag.at, by, drag.half ? [drag.box[0] * 2, drag.box[1]] : drag.box, drag.ratio) };
      // Half a face: the photo is twice as wide as its strip and slides along it.
      if (drag.half) at.x = Math.round(Math.min(100, Math.max(0, drag.at.x - by[0] / (drag.box[0] * drag.at.zoom) * 100)) * 10) / 10; }
    atur(now.id, at); studio()?.geser(now.id, at);
  });
  for (const type of ['pointerup', 'pointercancel']) listen(type, event => { if (!fingers.delete(event.pointerId)) return; stop(event); if (fingers.size) start(); else { drag = null; studio()?.lepas?.(); } });
  for (const type of ['touchstart', 'touchmove', 'touchend']) listen(type, event => { if (fingers.size || drag) stop(event); });
  listen('dragstart', stop); listen('submit', stop);
  listen('click', event => {
    if (!event.isTrusted) return; stop(event); if (playing) { playing = false; return; } const hit = under(event.clientX, event.clientY); if (!hit) return;
    if (hit.id !== now?.id) { if (korsel && hit.id.startsWith('galeri')) { turn(Number(hit.id.split('-')[1])); hit.img = null; } pick(hit.id, hit.img); studio()?.pilih(hit.id); } if (places.get(hit.id).kosong) studio()?.minta(hit.id);
  });

  window.fotoLangsung = { ke, ganti, atur, kabar: say, keterangan, get kini() { return now?.id; } };
  follow(); await document.fonts.ready; const wanted = studio()?.tempat; if (!await ke(wanted)) await ke([...places.keys()][0]); studio()?.siap();
}
