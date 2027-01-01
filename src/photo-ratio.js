// Which shape and size of photo suits each place, so the editor can say so before a photo is chosen.
// The ratios were measured on the designs themselves; a design is only named here where it differs.
const LAYOUT = {
  classic: { gallery: '3:4', couplePhoto: '3:4', coverPhoto: '9:16' },
  portrait: { gallery: '4:5', couplePhoto: '16:9', coverPhoto: '9:16', portrait: '3:4' },
  immersive: { gallery: '3:4', portrait: '3:4' },
  peta: { gallery: '5:6', portrait: '4:5' },
  gulir: { gallery: '2:3', couplePhoto: '2:3', portrait: '2:3', story: '4:3' },
  acara: { gallery: '7:5' },
};
const DESIGN = {
  'monochrome-vows': { portrait: '2:3' }, 'karpet-sadu': { portrait: '2:3' }, 'tirai-maroon': { portrait: '2:3', gallery: '2:3' }, hanami: { portrait: '1:1' }, 'sungai-nil': { portrait: '2:3' },
  kelir: { coverPhoto: '4:5' }, photobox: { portrait: '1:1', couplePhoto: '3:2', coverPhoto: '3:2' },
  'gunungan-biru': { coverPhoto: '9:16', couplePhoto: '1:1' }, 'gerbang-bulan': { coverPhoto: '9:16', couplePhoto: '1:1', portrait: '1:1', gallery: '4:5' },
  'palang-pintu': { couplePhoto: '3:4' }, 'ragi-hotang': { couplePhoto: '3:4' },
};
// Sharp on a phone with a dense screen, and still far below what any phone camera delivers.
const SIZE = { '1:1': [1000, 1000], '2:3': [800, 1200], '3:4': [900, 1200], '4:5': [960, 1200], '5:6': [1000, 1200], '3:2': [1200, 800], '7:5': [1260, 900], '4:3': [1200, 900], '16:9': [1600, 900], '9:16': [1080, 1920] };

/** The ratio for a field ('gallery', 'couplePhoto', 'coverPhoto', 'portrait' or 'story') of a design; '' when the design does not show it. */
export const ratioFor = ({ id, layout = 'classic' }, field) => DESIGN[id]?.[field] ?? LAYOUT[layout]?.[field] ?? '';
export const shapeOf = ratio => { const [w, h] = ratio.split(':').map(Number); return w === h ? 'persegi' : w > h ? 'mendatar' : 'tegak'; };
export const sizeOf = ratio => SIZE[ratio].join(' × ');
/** The ratio drawn as a small frame, with the same facts in words. `count` puts a number in front. */
export function ratioNote(ratio, count = 0) {
  const [w, h] = ratio.split(':').map(Number), scale = 30 / Math.max(w, h);
  return `<span class="foto-rasio"><i aria-hidden="true" style="width:${+(w * scale).toFixed(1)}px;height:${+(h * scale).toFixed(1)}px"></i><span><b>${count ? `${count} foto ${shapeOf(ratio)}, rasio ${ratio}` : `Rasio ${ratio} (${shapeOf(ratio)})`}</b><small>minimal ${sizeOf(ratio)} piksel</small></span></span>`;
}
