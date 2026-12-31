// Every place where a design shows a photo, in the order a guest meets them. The photo editor and the
// design itself both read this list, so what the couple sees while choosing is what their guests get.
import { ratioFor } from './photo-ratio.js';
import { isFramed, normalizePortrait } from './portraits.js';
import { getTemplate } from './templates.js';

export const WALL = 6; // photos that get a slide of their own in the walk-through designs
const get = (data, path) => path.split('.').reduce((value, key) => value?.[key], data);
const COVER = {
  classic: 'Jadi latar sampul, tampil samar di belakang nama.', portrait: 'Jadi latar sampul, tampil samar di belakang nama.',
  kelir: 'Tampil di sampul dan menggantikan gunungan.', photobox: 'Tergantung di strip foto di depan bilik.',
  'gunungan-biru': 'Memenuhi sampul, lalu masuk ke dalam gunungan. Pilih foto tegak dengan ruang kosong di atas kepala untuk nama kalian.',
  'gerbang-bulan': 'Memenuhi sampul, lalu masuk ke gerbang bulan. Pilih foto tegak dengan wajah di sekitar tengah foto dan ruang kosong di atas kepala untuk nama kalian.',
};
const called = person => /^Mempelai (Wanita|Pria)$/.test(person.name) ? person.name.replace('Mempelai', 'mempelai') : person.name;

/** [{ id, label, path, at, ratio, section, note, optional, start }]: `path` holds the photo, `at` its crop, `start` where the crop begins. */
export function tempatFoto(data) {
  const template = getTemplate(data.templateId), { layout = 'classic', id: design } = template, places = [], middle = { x: 50, y: design === 'photobox' ? 38 : 50 };
  const add = (id, field, label, path, at, more = {}) => { const ratio = ratioFor(template, field); if (ratio) places.push({ id, label, path, at, ratio, start: middle, ...more }); };
  const cover = () => add('cover', 'coverPhoto', 'Foto sampul', 'coverPhoto', 'coverCrop', { optional: true, note: COVER[design] || COVER[layout], ...(design === 'kelir' ? { start: { x: 50, y: 30 } } : {}) });
  const both = () => add('berdua', 'couplePhoto', 'Foto berdua', 'couplePhoto', 'coupleCrop', { section: 'couplePhoto', ...(design === 'photobox' ? { note: 'Foto besar di halaman pertama setelah sampul.' } : design === 'gunungan-biru' ? { note: 'Tampil di atas hitung mundur dan di dalam bulan di halaman penutup.' } : design === 'gerbang-bulan' ? { note: 'Tampil besar di atas hitung mundur, lalu memudar ke kain brokat.' } : {}) });
  const people = order => order.forEach(i => add(`potret-${i}`, 'portrait', `Potret ${called(data.couple[i])}`, `couple.${i}.portrait.src`, `couple.${i}.portrait`, {
    start: (({ x, y }) => ({ x, y }))(normalizePortrait({}, i, isFramed(layout))), section: ['karpet-sadu', 'tirai-maroon'].includes(design) ? 'couplePhoto' : '',
    note: layout === 'portrait' ? 'Geser wajah mendekati tepi luar supaya tampil separuh. Foto ini juga tampil di bagian mempelai.' : 'Letakkan wajah di tengah, sedikit di atas garis tengah.',
  }));
  if (layout === 'acara') { /* an event has photos of the group only */ }
  else if (layout === 'portrait') { people([1, 0]); cover(); both(); }
  else { cover(); both(); people([0, 1]); }
  if (layout !== 'acara') data.story.forEach((item, i) => add(`cerita-${i}`, 'story', `Cerita ${i + 1}`, `story.${i}.photo`, `story.${i}`, { section: 'story', optional: true, note: `Tampil di kartu cerita “${item.title}”.` }));
  if (!template.sheets) data.gallery.forEach((_, i) => add(`galeri-${i}`, 'gallery', `Galeri ${i + 1}`, `gallery.${i}.src`, `gallery.${i}`, { section: 'gallery', gallery: i, ...(layout === 'classic' && !i ? { ratio: '4:3' } : {}), note: layout === 'acara' && !i ? 'Foto pertama yang terlihat di dalam bingkai. Foto lain bergantian dengan sendirinya.' : layout === 'classic' && !i ? 'Foto pertama tampil lebar di HP dan tegak di laptop.' : layout === 'immersive' && i >= WALL ? `Foto ke-${WALL + 1} dan seterusnya tampil kecil di slide galeri terakhir.` : '' }));
  return places;
}
export const fotoDi = (data, place) => get(data, place.path) || '';
/** Where the photo sits in its frame right now: what the couple chose, or where the design begins. */
export function posisiDi(data, place) {
  const at = get(data, place.at) || {}, number = (value, start, min, max) => typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : start;
  return { x: number(at.x, place.start.x, 0, 100), y: number(at.y, place.start.y, 0, 100), zoom: number(at.zoom, 1, 1, 3) };
}
