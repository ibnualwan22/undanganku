export const portraitDemoAssets = ['/assets/monochrome-bride.webp', '/assets/monochrome-groom.webp'];
const EDGE = [8, 92];
/** Designs that hang the whole portrait in a frame instead of showing half a face. */
export const isFramed = layout => ['immersive', 'peta', 'gulir'].includes(layout);
const bounded = (value, fallback, min, max) => {
  const number = Number(value);
  return value == null || value === '' || !Number.isFinite(number) ? fallback : Math.max(min, Math.min(max, number));
};
// Half-face designs start near the outer edge; the 3D designs hang the whole portrait in a frame.
export function normalizePortrait(value, personIndex, centred = false) {
  return {src: typeof value?.src === 'string' ? value.src : '', x: bounded(value?.x,centred?50:EDGE[personIndex]??50,0,100), y: bounded(value?.y,50,0,100), zoom: bounded(value?.zoom,1,1,2)};
}
export function portraitStyle(value) {
  const p = normalizePortrait(value);
  return `--portrait-x:${p.x}%;--portrait-y:${p.y}%;--portrait-zoom:${p.zoom}`;
}
// Changing design moves only a crop nobody has touched yet.
export function recropPortraits(couple, from, to) {
  if (isFramed(from) === isFramed(to)) return;
  couple.forEach((person, index) => {
    if (!person.portrait) return;
    if (isFramed(to) && person.portrait.x === EDGE[index]) person.portrait.x = 50;
    else if (isFramed(from) && person.portrait.x === 50) person.portrait.x = EDGE[index];
  });
}
