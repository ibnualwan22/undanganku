// The papers of Sungai Nil: papyrus that unrolls from its rod, a sail let down from its yard, photos inside the
// ring of a cartouche or behind lattice shutters, and the couple's names in hieroglyphs. nil.css moves them.
import { cartouche, pair } from './nil-names.js';

const SVG = 'http://www.w3.org/2000/svg';
const put = (el, values) => { for (const [key, value] of Object.entries(values)) el.setAttribute(key, value); return el; };
const make = (parent, tag, name = '', values = {}) => { const el = document.createElementNS(SVG, tag); if (name) el.setAttribute('class', name); parent.append(el); return put(el, values); };
const round = v => Math.round(v * 10) / 10, sheet = name => put(document.createElementNS(SVG, 'svg'), { class: name, 'aria-hidden': 'true' });
// The sheets that hang in the painted frame of the cover and the closing (nil.js rolls them up and down).
export const cloths = {};
let made = 0;

// Lotus flowers and buds in turn, joined by a stem, as on the borders of tomb walls.
const LOTUS = 'M0 12C-3.4 8-3.4 3.4 0-2.6 3.4 3.4 3.4 8 0 12ZM-1.4 12C-6.6 10.4-9 6-8.6 0-5 2.6-2.6 6.4-1.4 12ZM1.4 12C6.6 10.4 9 6 8.6 0 5 2.6 2.6 6.4 1.4 12Z', BUD = 'M0 12C-3 9-3 4.4 0 .6 3 4.4 3 9 0 12Z';
function frieze(svg) {
  const g = make(svg, 'g', 'nl-pita'), lines = make(g, 'path', 'nl-garis'), stems = make(g, 'path', 'nl-tangkai'), flowers = make(g, 'path', 'nl-teratai'), buds = make(g, 'path', 'nl-kuncup'), dots = make(g, 'path', 'nl-titik');
  return (w, y, flip = 1) => { const inner = w - 36, n = Math.max(4, Math.round(inner / 26 / 2) * 2), step = inner / n, at = i => round((i - n / 2) * step), all = Array.from({ length: n + 1 }, (_, i) => i), spread = (path, odd) => all.filter(i => i % 2 === odd).map(i => moved(path, at(i))).join('');
    put(g, { transform: `translate(${w / 2} ${y}) scale(1 ${flip})` }); put(lines, { d: `M${-inner / 2 - 8} -8H${inner / 2 + 8}M${-inner / 2 - 8} 23H${inner / 2 + 8}` }); put(stems, { d: all.slice(1).map(i => `M${at(i - 1)} 12Q${round(at(i) - step / 2)} 24 ${at(i)} 12`).join('') });
    put(flowers, { d: spread(LOTUS, 0) }); put(buds, { d: spread(BUD, 1) }); put(dots, { d: all.slice(1).map(i => `M${round(at(i) - step / 2)} 19.6v.01`).join('') });
  };
}
// The same outline, moved sideways: every pair in these paths is x then y.
function moved(path, dx) { let x = true; return path.replace(/-?(?:\d+\.\d+|\d+|\.\d+)/g, v => { const out = x ? round(Number(v) + dx) : Number(v); x = !x; return ` ${out}`; }); }

// The window of an old Cairo house: straight sides that lean together in a keel arch.
export const keel = (w, h, i = 0) => { const l = i, r = w - i, m = w / 2, b = h - i, s = w * .46 + i * .2, t = i * 1.5; return `M${l} ${b}V${round(s)}C${l} ${round(s * .52)} ${round(m - w * .17)} ${round(s * .34 + t * .5)} ${m} ${round(t)}C${round(m + w * .17)} ${round(s * .34 + t * .5)} ${r} ${round(s * .52)} ${r} ${round(s)}V${b}Z`; };
export const ring = (w, h, i = 0) => { const r = w / 2 - i; return `M${i} ${w / 2}A${r} ${r} 0 0 1 ${w - i} ${w / 2}V${h - w / 2}A${r} ${r} 0 0 1 ${i} ${h - w / 2}Z`; };
function lattice(svg) { // mashrabiya: turned beads on crossing rods
  const id = `nl-kisi-${++made}`, p = make(make(svg, 'defs'), 'pattern', '', { id, width: 15, height: 15, patternUnits: 'userSpaceOnUse' }); make(p, 'path', 'nl-jeruji', { d: 'M0 7.5H15M7.5 0V15' }); make(p, 'path', 'nl-manik', { d: 'M7.5 3.4 11.6 7.5 7.5 11.6 3.4 7.5ZM0 5.7 1.8 7.5 0 9.3ZM15 5.7 13.2 7.5 15 9.3ZM5.7 0 7.5 1.8 9.3 0ZM5.7 15 7.5 13.2 9.3 15Z' }); return `url(#${id})`;
}

const windows = {
  kartus(svg) { const lines = ['nl-cincin-luar', 'nl-cincin-emas', 'nl-cincin-tipis'].map((name, i) => make(svg, 'path', name, i ? { pathLength: 1 } : {})), knot = make(svg, 'path', 'nl-ikat'); return { shape: ring, inset: 5, fit: (w, h) => { lines.forEach((line, i) => put(line, { d: ring(w, h, [3, 3, 10.5][i]) })); put(knot, { d: `M${w * .16} ${h + 5}H${w * .84}` }); } }; },
  jendela(svg) {
    const id = `nl-lubang-${++made}`, hole = make(make(make(svg, 'defs'), 'clipPath', '', { id }), 'path'), fill = lattice(svg), pair = make(svg, 'g', '', { 'clip-path': `url(#${id})` }), leaves = [0, 1].map(i => { const g = make(pair, 'g', `nl-daun nl-daun-${i}`); return [make(g, 'rect', 'nl-dalam-kisi'), make(g, 'rect', '', { fill }), make(g, 'rect', 'nl-bingkai')]; }), lines = ['nl-kayu-tebal', 'nl-kayu-terang', 'nl-kayu-tipis'].map((name, i) => make(svg, 'path', name, i ? { pathLength: 1 } : {})), sill = make(svg, 'rect', 'nl-ambang');
    return { shape: keel, inset: 4, fit: (w, h) => { put(hole, { d: keel(w, h, 4) }); leaves.forEach(([dark, beads, edge], i) => { for (const el of [dark, beads]) put(el, { x: i ? w / 2 : 0, y: 0, width: w / 2, height: h }); put(edge, { x: (i ? w / 2 : 0) + 3, y: 2, width: Math.max(0, w / 2 - 6), height: h - 6 }); }); lines.forEach((line, i) => put(line, { d: keel(w, h, [4, 1, 10][i]) })); put(sill, { x: -9, y: h - 6, width: w + 18, height: 12, rx: 1.5 }); } };
  },
};

export function framePapers(root, { couple, sections }) {
  const signs = sections?.hieroglyphs !== false, fits = new Map(), draw = el => { const w = el.offsetWidth, h = el.offsetHeight; if (w && h) fits.get(el)(w, h); }, fit = new ResizeObserver(list => list.forEach(({ target }) => draw(target)));
  const title = root.querySelector('.gd-title'), closing = root.querySelector('[data-stop=penutup] .im-panel'), both = () => { const row = document.createElement('div'); row.className = 'nl-nama'; row.setAttribute('aria-hidden', 'true'); row.append(...pair(couple.slice(0, 2).map(p => p.name))); return row.children.length ? row : null; };
  cloths.sampul = title; cloths.penutup = closing;
  for (const el of [title, closing].filter(Boolean)) {
    const row = signs && both(); el.classList.add('nl-kain'); if (row) el === title ? el.querySelector('h1').before(row) : el.prepend(row);
    else { const art = sheet('nl-hias'), band = [frieze(art), frieze(art)]; el.classList.add('nl-polos'); el.prepend(art); fits.set(el, (w, h) => { put(art, { viewBox: `0 0 ${w} ${h}` }); band[0](w, 34); band[1](w, h - 40, -1); }); draw(el); fit.observe(el); } // without the signs: the lotus border
  }
  // A long name gets smaller letters rather than a break in the middle of the word.
  title.style.setProperty('--kata', Math.max(...couple.slice(0, 2).flatMap(p => p.name.split(/[\s-]+/)).map(word => word.length), 6));
  root.querySelectorAll('.gd-paper,.gd-photo').forEach(el => {
    const [stop, n] = el.closest('.im-slide').dataset.stop.split('-'), photo = el.matches('.gd-photo');
    if (photo) {
      const kind = stop === 'mempelai' ? 'kartus' : 'jendela', svg = sheet('nl-frame'), rope = make(svg, 'path', 'nl-tali'), pane = el.querySelector('.gd-pane'), { shape, inset, fit: settle } = windows[kind](svg); el.dataset.kertas = kind; el.append(svg);
      if (kind === 'kartus' && signs) { const tag = cartouche(couple[n].name, true); if (tag) { el.append(tag); el.dataset.sisi = n % 2 ? 'kiri' : 'kanan'; } }
      fits.set(el, (w, h) => { put(svg, { viewBox: `0 0 ${w} ${h}` }); settle(w, h); put(rope, { d: `M${w / 2} 0V-1600` }); pane.style.clipPath = `path('${shape(w, h, inset)}')`; });
    } else {
      const kind = stop === 'acara' ? 'layar' : 'papirus', small = !!el.previousElementSibling?.matches?.('.gd-photo'), shade = sheet('nl-bayang'), art = sheet('nl-hias'), rod = sheet('nl-rangka'), ropes = make(rod, 'path', 'nl-tali'), bar = make(rod, 'image', '', { href: '/assets/nil/kayu.webp', preserveAspectRatio: 'none' }), ties = make(rod, 'path', 'nl-lilit'), band = !small && kind === 'papirus' ? [frieze(art), frieze(art)] : []; el.dataset.kertas = kind; if (small) el.dataset.kecil = ''; const thick = stop === 'hadir' ? 17 : 12;
      if (signs && stop === 'mempelai' && !small) { const tag = cartouche(couple[n].name); if (tag) { tag.classList.add('nl-datar'); el.querySelector('h2').before(tag); } }
      el.prepend(shade, art, rod);
      fits.set(el, (w, h) => {
        el.style.setProperty('--len', `${h}px`); for (const svg of [art, rod]) put(svg, { viewBox: `0 0 ${w} ${h}` }); band[0]?.(w, 25); band[1]?.(w, h - 27, -1);
        put(bar, { x: -17, y: -thick / 2 - 1, width: w + 34, height: thick }); put(ropes, { d: small ? `M${round(w * .13)} 0L${round(w * .36)} -29M${round(w * .87)} 0L${round(w * .64)} -29` : [.13, .87].map(v => `M${round(w * v)} 0V-1600`).join('') }); put(ties, { d: [.13, .87].flatMap(v => [-4, 0, 4].map(d => `M${round(w * v + d - 1.5)} ${-thick / 2 - 2}l3 ${thick + 2}`)).join('') });
      });
    }
    draw(el); fit.observe(el);
  });
  root.querySelectorAll('.im-panel').forEach(panel => [...panel.children].filter(el => !el.matches('svg:not(.nl-kartus)')).forEach((el, i) => el.style.setProperty('--i', i)));
}
