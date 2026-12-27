// The look of Photobox: the colours of its backdrops, the printed frames and the stickers.
// The server reads the list of frames a guest can choose, so nothing here touches the page.
export const WARNA = { tomat: '#d8362a', mentega: '#f4c64e', langit: '#4f8fd8', dadu: '#f0a3b4', daun: '#2b7d5e', malam: '#2a2747' };
export const TERANG = ['mentega', 'langit', 'dadu']; // dark letters are readable on these
const UCAPAN = [['bingkai-tomat', 'Merah', 'hati'], ['bingkai-catur', 'Kotak catur', 'bintang'], ['bingkai-garis', 'Garis permen', 'pita'], ['bingkai-kotak', 'Kotak-kotak', 'ceri'], ['bingkai-bintik', 'Bintik', 'bunga'], ['bingkai-malam', 'Malam', 'senyum']];
export const BINGKAI = UCAPAN.map(([id, nama, stiker]) => ({ id, nama, stiker }));
export const isFrame = kind => BINGKAI.some(({ id }) => id === kind);

// One backdrop per slide. Neighbours never share a colour, or the curtain would seem to close on itself.
const TETAP = { sampul: 'mentega', salam: 'mentega', ayat: 'daun', 'mempelai-0': 'dadu', 'mempelai-1': 'langit', hitung: 'mentega', cerita: 'malam', ucapan: 'langit', hadiah: 'daun' };
const ACARA = ['tomat', 'daun', 'dadu', 'langit'], ALBUM = ['langit', 'tomat', 'mentega', 'dadu', 'daun', 'malam'];
export function latar(keys) {
  const colours = []; let shift = 0;
  keys.forEach((key, i) => {
    const [name, n = 0] = key.split('-'), row = name === 'acara' ? ACARA : ALBUM, before = colours[i - 1], after = TETAP[keys[i + 1]];
    let colour = TETAP[key]; if (!colour || i > 1 && colour === before) for (let k = 0; k < row.length; k++) { colour = row[(Number(n) + shift + k) % row.length]; if (colour !== before && colour !== after) { shift += k; break; } }
    colours.push(colour);
  });
  return colours;
}
// The frame of a sheet always stands out from the backdrop behind it.
export const bingkaiFor = colour => ({ langit: 'tomat', tomat: 'putih', mentega: 'catur', dadu: 'kotak', daun: 'garis', malam: 'bintik' })[colour];

const polar = (r, a, c = 32) => { const t = (a - 90) * Math.PI / 180; return [c + Math.cos(t) * r, c + Math.sin(t) * r].map(v => Math.round(v * 10) / 10).join(' '); };
const STAR = `M${Array.from({ length: 10 }, (_, i) => polar(i % 2 ? 13.5 : 25, i * 36)).join('L')}Z`;
const PETALS = Array.from({ length: 6 }, (_, i) => `<circle cx="${polar(14, i * 60).split(' ')[0]}" cy="${polar(14, i * 60).split(' ')[1]}" r="10"/>`).join('');
const HEART = 'M32 53C15 41 7 32 7 22.5 7 14.500 13 9 20 9c5.200 0 9.600 2.900 12 7.400C34.400 11.900 38.800 9 44 9c7 0 13 5.500 13 13.500C57 32 49 41 32 53Z';
const BOW = 'M31 28C24 15 9 11 6.500 18.500 4.500 25 5 36 8.500 40 13 44 25 39 31 33L20 53l8-2 4 6.500 4-6.500 8 2-11-20c6 6 18 11 22.500 7C59 36 59.500 25 57.500 18.500 55 11 40 15 33 28Z';
const DRAWN = {
  bintang: [`<path d="${STAR}"/>`, `<path d="${STAR}" fill="#f4c64e" stroke="#f4c64e" stroke-width="5" stroke-linejoin="round"/><path d="M23 27l4.500-9" stroke="#fff6d8" stroke-width="3.500" stroke-linecap="round"/>`],
  bunga: [PETALS, `<g fill="#f0a3b4">${PETALS}</g><circle cx="32" cy="32" r="8.500" fill="#f4c64e"/><path d="M28.500 31.500q3.500 3.500 7 0" stroke="#8a4a1c" stroke-width="1.800" stroke-linecap="round" fill="none"/><path d="M29 28.500v.01M35 28.500v.01" stroke="#8a4a1c" stroke-width="2.600" stroke-linecap="round"/>`],
  hati: [`<path d="${HEART}"/>`, `<path d="${HEART}" fill="#d8362a"/><path d="M14.500 22c0-4 2.500-6.500 6-6.500" stroke="#ffc9bf" stroke-width="3.500" stroke-linecap="round" fill="none"/>`],
  pita: [`<path d="${BOW}"/>`, `<path d="${BOW}" fill="#4f8fd8"/><path d="M27 29c-6-1-12 0-17 3M37 29c6-1 12 0 17 3" stroke="#2f65a8" stroke-width="2" stroke-linecap="round" fill="none"/><rect x="26.500" y="25" width="11" height="11" rx="4" fill="#3f7cc4"/>`],
  ceri: ['<circle cx="20" cy="44" r="12"/><circle cx="44" cy="47" r="12"/><path d="M20 34C22 22 28 13 37 9M44 36c0-10-2-19-7-27M37 9c6-6 17-5 21 3-7 5-16 4-21-3Z" fill="none"/>', '<path d="M20 34C22 22 28 13 37 9M44 36c0-10-2-19-7-27" fill="none" stroke="#2b7d5e" stroke-width="3" stroke-linecap="round"/><path d="M37 9c6-6 17-5 21 3-7 5-16 4-21-3Z" fill="#3c9a76"/><circle cx="20" cy="44" r="12" fill="#d8362a"/><circle cx="44" cy="47" r="12" fill="#c02a20"/><path d="M13 42c.500-3 2.500-5 5-5.500M37.500 44.500c.500-3 2.500-5 5-5.500" stroke="#ffc9bf" stroke-width="3" stroke-linecap="round" fill="none"/>'],
  senyum: ['<circle cx="32" cy="32" r="24"/>', '<circle cx="32" cy="32" r="24" fill="#f4c64e"/><path d="M24.500 26v3M39.500 26v3" stroke="#2a1d14" stroke-width="4.500" stroke-linecap="round"/><path d="M20 36c3 12 21 12 24 0" stroke="#2a1d14" stroke-width="3.200" stroke-linecap="round" fill="none"/>'],
  kamera: ['<path d="M9 20h11l4-7h16l4 7h11v32H9Z"/>', '<path d="M11.500 20H21l3.500-6h15l3.500 6h9.500a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3h-41a3 3 0 0 1-3-3V23a3 3 0 0 1 3-3Z" fill="#2a2747"/><path d="M8.500 27h47v7h-47Z" fill="#f0a3b4"/><circle cx="32" cy="36" r="11.500" fill="#fdfbf4"/><circle cx="32" cy="36" r="8" fill="#4f8fd8"/><path d="M27.500 35c.500-2.200 2-3.500 4-3.800" stroke="#dcecff" stroke-width="2.400" stroke-linecap="round" fill="none"/>'],
};
export const STIKER = Object.keys(DRAWN);
/** A die-cut sticker: a white edge around the shape, then the shape itself. */
export const stiker = (name, style = '') => `<svg class="pb-stiker" viewBox="-4 -4 72 72" aria-hidden="true"${style ? ` style="${style}"` : ''}><g fill="#fffdf8" stroke="#fffdf8" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">${DRAWN[name][0]}</g>${DRAWN[name][1]}</svg>`;
