// Writes a name by its sound in hieroglyphs, the way names are written on Egyptian souvenirs: one sign for
// one sound, inside the ring that once held royal names. Only the plain sound signs are used, never a god.
import { SIGNS } from './nil-glyphs.js';

// Sounds without a sign of their own borrow the nearest one.
const SOUND = { ng: ['n', 'g'], ny: ['n', 'y'], sh: ['sy'], sy: ['sy'], kh: ['kh'], ch: ['c'], th: ['t'], dh: ['d'], ph: ['f'], ts: ['t', 's'], e: ['i'], v: ['f'], w: ['u'], x: ['k', 's'] }, MOST = 9;
export function soundsOf(name) {
  const word = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().split(/[^a-z]+/).filter(Boolean)[0] || '';
  return (word.replace(/([a-z])\1+/g, '$1').match(/ng|ny|sh|sy|kh|ch|th|dh|ph|ts|[a-z]/g) || []).flatMap(part => SOUND[part] || [part]).slice(0, MOST);
}
// Egyptian scribes filled a square: flat signs lie on top of each other, slender ones stand side by side.
export function arrange(sounds, upright = false, ROOM = 1000) {
  const EACH = 1000, GAP = 130, groups = [];
  for (const sound of sounds) {
    const [w, h] = SIGNS[sound], k = Math.min(1, EACH / w, EACH * .94 / h), sign = { sound, k, w: w * k, h: h * k }, last = groups.at(-1), side = upright ? 'w' : 'h';
    if (last && last.length < 5 && last.reduce((sum, s) => sum + s[side] + GAP, 0) + sign[side] <= ROOM) last.push(sign); else groups.push([sign]);
  }
  const items = []; let at = 0;
  for (const group of groups) {
    const [along, across] = upright ? ['h', 'w'] : ['w', 'h'], size = Math.max(...group.map(s => s[along])), full = group.reduce((sum, s) => sum + s[across] + GAP, -GAP); let on = (ROOM - full) / 2;
    for (const s of group) { const middle = at + (size - s[along]) / 2; items.push({ ...s, x: upright ? on : middle, y: upright ? middle : on }); on += s[across] + GAP; }
    at += size + GAP;
  }
  const long = Math.max(EACH * .6, at - GAP); return { w: upright ? ROOM : long, h: upright ? long : ROOM, items };
}

// A long name gets a wider ring instead of tiny signs.
const roomFor = names => [1000, 1450, 1900].find(room => names.every(name => arrange(soundsOf(name), true, room).h <= room * 3.1)) || 2350;
// The couple's names side by side, in two rings of the same size.
export function pair(names) { const room = roomFor(names), least = Math.max(...names.map(name => arrange(soundsOf(name), true, room).h)); return names.map(name => cartouche(name, true, { room, least })).filter(Boolean); }

const NS = 'http://www.w3.org/2000/svg', make = (parent, tag, values) => { const el = document.createElementNS(NS, tag); for (const [key, value] of Object.entries(values)) el.setAttribute(key, value); parent.append(el); return el; };
// The ring with its tie at the end of the name. It is drawn as an outline first, then filled with ink.
// `room` is how wide a row of an upright ring is, `least` how long the ring is at least.
export function cartouche(name, upright = false, { room = roomFor([name]), least = 0 } = {}) {
  const sounds = soundsOf(name); if (!sounds.length) return null;
  const fit = arrange(sounds, upright, upright ? room : undefined), w = fit.w, h = upright ? Math.max(fit.h, least) : fit.h, down = (h - fit.h) / 2, { items } = fit, side = 290, end = 420, W = upright ? w + side * 2 : w + end * 2, H = upright ? h + end * 2 : h + side * 2, r = Math.min(W, H) / 2, svg = document.createElementNS(NS, 'svg'), ring = (d, cls) => make(svg, 'rect', { x: d, y: d, width: W - d * 2, height: H - d * 2, rx: r - d, class: cls, pathLength: 1 });
  svg.setAttribute('viewBox', upright ? `-40 -40 ${W + 80} ${H + 180}` : `-40 -40 ${W + 180} ${H + 80}`); svg.setAttribute('class', `nl-kartus${upright ? ' nl-tegak' : ''}`); svg.setAttribute('aria-hidden', 'true'); svg.style.setProperty('--rasio', (W / H).toFixed(3));
  ring(0, 'nl-isi'); ring(0, 'nl-cincin'); ring(88, 'nl-cincin nl-dalam'); make(svg, 'path', { d: upright ? `M${W * .1} ${H + 78}H${W * .9}` : `M${W + 78} ${H * .1}V${H * .9}`, class: 'nl-cincin nl-simpul', pathLength: 1 });
  items.forEach(({ sound, k, x, y }, i) => { const sign = make(svg, 'path', { d: SIGNS[sound][2], transform: `translate(${Math.round(x + (upright ? side : end))} ${Math.round(y + down + (upright ? end : side))}) scale(${k.toFixed(3)})`, class: 'nl-tanda', pathLength: 1 }); sign.style.setProperty('--n', i); });
  return svg;
}
