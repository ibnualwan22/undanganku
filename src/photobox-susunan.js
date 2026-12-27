// How many photos make which sheets. Every sheet of Photobox is a 4R print (100 × 150 units), so the
// grids always line up, and every number of photos from 1 to 30 has an arrangement without a gap.
// The invitation, the editor and the server all read this one table.
export const KERTAS = [100, 150];
const FULL = [5, 5, 90, 60], row = (y, h, n) => { const gap = 3, w = (90 - gap * (n - 1)) / n; return Array.from({ length: n }, (_, i) => [5 + i * (w + gap), y, w, h]); };
const rows = (y, h, n, count) => Array.from({ length: count }, (_, k) => row(y + k * (h + 3), h, n)).flat();
// Each place is [x, y, width, height] on the paper. The strip below 128 is for the names and the date.
export const LEMBAR = {
  satu: { nama: 'Satu besar', kotak: [[5, 5, 90, 123]] },
  duo: { nama: 'Dua bertumpuk', kotak: rows(5, 60, 1, 2) },
  tiga: { nama: 'Satu lebar, dua tegak', kotak: [FULL, ...row(68, 60, 2)] },
  kotak: { nama: 'Empat tegak', kotak: rows(5, 60, 2, 2) },
  utama: { nama: 'Satu lebar, empat kecil', kotak: [FULL, ...rows(68, 28.5, 2, 2)] },
  enam: { nama: 'Enam', kotak: rows(5, 39, 2, 3) },
  tujuh: { nama: 'Satu lebar, enam persegi', kotak: [FULL, ...rows(68, 28.5, 3, 2)] },
  delapan: { nama: 'Dua strip', strip: true, kotak: [3, 54].flatMap(x => [0, 1, 2, 3].map(i => [x, 5 + i * 31.5, 43, 28.5])) },
  sembilan: { nama: 'Sembilan tegak', kotak: rows(5, 39, 3, 3) },
};
const TABEL = ['', 'satu', 'duo', 'tiga', 'kotak', 'satu kotak', 'kotak duo', 'kotak tiga', 'satu kotak tiga', 'kotak utama', 'satu kotak utama', 'satu kotak enam', 'satu kotak utama duo', 'satu kotak utama tiga', 'kotak delapan duo', 'kotak delapan tiga', 'satu kotak delapan tiga', 'kotak delapan utama', 'satu kotak delapan tiga duo', 'kotak delapan tujuh', 'satu kotak delapan tujuh', 'kotak delapan sembilan', 'satu kotak delapan sembilan', 'satu kotak delapan tiga tujuh', 'satu kotak delapan tiga tujuh satu', 'satu kotak delapan tiga sembilan', 'kotak delapan utama sembilan', 'satu kotak delapan utama sembilan', 'kotak delapan tujuh sembilan', 'satu kotak delapan tujuh sembilan', 'satu kotak delapan tiga sembilan utama'];
export const MAKS = TABEL.length - 1;
// The counts we recommend: the ones a couple can prepare photos for in advance.
export const PAKET = [[8, 'Mini'], [12, 'Ringkas'], [18, 'Pas'], [24, 'Lengkap'], [30, 'Penuh']];
export const SARAN = 18;
export const validPlan = value => PAKET.some(([n]) => n === value);
/** The package of an invitation; without a choice, the recommended one, or a larger one if there are more photos. */
export const planOf = data => validPlan(data?.galleryPlan) ? data.galleryPlan : PAKET.find(([n]) => n >= Math.max(SARAN, data?.gallery?.length || 0))?.[0] ?? MAKS;
/** 'tegak' (upright), 'mendatar' (wide) or 'bebas' (nearly square, so either will do): what kind of photo suits a place best. */
export const arah = ([, , w, h]) => { const ratio = w / h; return ratio < .9 ? 'tegak' : ratio > 1.2 ? 'mendatar' : 'bebas'; };
/** The ratio to prepare photos in for each kind of place. */
export const RASIO = { tegak: '3:4', mendatar: '3:2', bebas: '1:1' };
/** The sheets for `count` photos: [{ jenis, dari, kotak }], where `dari` is the number of the first photo. */
export function susun(count) {
  let dari = 0; return (TABEL[Math.max(0, Math.min(MAKS, Math.floor(count) || 0))] || '').split(' ').filter(Boolean).map(jenis => { const sheet = { jenis, dari, ...LEMBAR[jenis] }; dari += sheet.kotak.length; return sheet; });
}
export const shownPhotos = data => data.gallery.slice(0, planOf(data));
/** How many upright, wide and free photos a number of photos needs. */
export function kebutuhan(count) { const need = { tegak: 0, mendatar: 0, bebas: 0 }; susun(count).forEach(sheet => sheet.kotak.forEach(place => need[arah(place)]++)); return need; }
const cocok = (ratio, place) => { const want = arah(place); return want === 'bebas' || !ratio || (want === 'tegak' ? ratio < 1.02 : ratio > .98); };
/** Places whose photo has the other shape, so its sides or its top would be cut off. */
export const tidakPas = (ratios, places) => places.map((place, i) => i).filter(i => i < ratios.length && !cocok(ratios[i], places[i]));
/** A new order in which upright photos stand in upright places and wide ones in wide places, keeping
    the couple's own order wherever it can. Returns the old index for each place. */
export function rapikan(ratios, places) {
  const left = ratios.map((_, i) => i), order = Array(ratios.length).fill(-1), used = places.slice(0, ratios.length), take = test => { const k = left.findIndex(test); return k < 0 ? -1 : left.splice(k, 1)[0]; };
  used.forEach((place, i) => { if (arah(place) !== 'bebas') order[i] = take(k => ratios[k] && cocok(ratios[k], place)); });
  return order.map(value => value < 0 ? left.shift() : value);
}
