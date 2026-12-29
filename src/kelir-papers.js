// The papers of Kelir: most words stand straight on the sky, long ones on paper with a cloud edge, portraits in a
// carved oval frame, photos on a mat with carved corners. kelir.css moves them.
import { cast } from './kelir-sets.js';
import { cropStyle } from './portraits.js';

export const screens = { photo: false }; // with a photo on the cover, the gunungan makes way for it (kelir.js)
const LONG = ['cerita', 'hadir', 'ucapan', 'hadiah'];
const groom = person => /^\s*putra\b/i.test(person.family || ''), bride = person => /^\s*putri\b/i.test(person.family || '');

export function framePapers(root, { couple, coverPhoto, coverCrop }) {
  // The bride is played by Shinta and the groom by Rama, whoever is named first.
  const [first, second] = couple, turned = groom(first) || bride(second) && !bride(first); cast.splice(0, 2, ...(turned ? ['rama', 'shinta'] : ['shinta', 'rama']));
  const title = root.querySelector('.gd-title'), closing = root.querySelector('[data-stop=penutup] .im-panel');
  // A long name gets smaller letters rather than a break in the middle of the word.
  for (const el of [title, closing].filter(Boolean)) el.style.setProperty('--kata', Math.max(...couple.slice(0, 2).flatMap(p => p.name.split(/[\s-]+/)).map(word => word.length), 5));
  const photo = typeof coverPhoto === 'string' ? coverPhoto : coverPhoto?.src; screens.photo = !!photo;
  if (photo) { const pane = document.createElement('div'), img = new Image(); pane.className = 'kl-foto'; img.alt = ''; img.dataset.tempat = 'cover'; img.style.cssText = cropStyle(coverCrop); img.src = photo; pane.append(img); title.before(pane); root.querySelector('.im-cover').dataset.foto = ''; }
  root.querySelectorAll('.gd-paper').forEach(el => { const [stop] = el.closest('.im-slide').dataset.stop.split('-'); el.dataset.kertas = LONG.includes(stop) ? 'awan' : 'langit'; });
  root.querySelectorAll('.gd-photo').forEach(el => {
    const [stop, n] = el.closest('.im-slide').dataset.stop.split('-'); el.dataset.kertas = stop === 'mempelai' ? 'bingkai' : 'pasepartu';
    if (stop === 'mempelai') el.dataset.sisi = cast[n] === 'rama' ? 'kanan' : 'kiri'; // beside the puppet that plays this one
    const frame = document.createElement('span'); frame.className = 'kl-bingkai'; el.append(frame);
  });
  root.querySelectorAll('.im-panel').forEach(panel => [...panel.children].forEach((el, i) => el.style.setProperty('--i', i)));
}
