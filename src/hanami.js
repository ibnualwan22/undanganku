// Hanami: through the sliding doors of a tea house into cherry blossom, from morning to lantern light.
// This is its theme: a place for morning, afternoon and night, the sky and sand around the house, and its papers. garden.js does
// the walking and growing; hanami-sets.js says what stands where.
import { BLOSSOMS, HOUSE } from './hanami-atlas.js';
import { gatePlants, passing, placeOf, plant, shadows, viewOf } from './hanami-sets.js';

const SVG = 'http://www.w3.org/2000/svg';
const make = (parent, tag, name = '', values = {}) => { const el = document.createElementNS(SVG, tag); if (name) el.setAttribute('class', name); parent.append(el); return put(el, values); };
const put = (el, values) => { for (const [key, value] of Object.entries(values)) el.setAttribute(key, value); return el; };
const round = v => Math.round(v * 10) / 10;

// Hand-torn paper: an edge that is never quite straight, but the same every time it is drawn.
export function torn(w, h, inset = 0, rough = 1.5) {
  let seed = 7; const next = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5, points = [], step = 9, side = (x0, y0, x1, y1, nx, ny) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let i = 0; i < n; i++) { const t = i / n, j = i ? next() * 2 * rough : 0; points.push(`${round(x0 + (x1 - x0) * t + nx * j)} ${round(y0 + (y1 - y0) * t + ny * j)}`); } };
  const l = inset, t = inset, r = w - inset, b = h - inset; side(l, t, r, t, 0, 1); side(r, t, r, b, 1, 0); side(r, b, l, b, 0, 1); side(l, b, l, t, 1, 0); return `M${points.join('L')}Z`;
}
// The outlines of windows in a Japanese house: a full moon, a frame with cut-in corners, a tall hexagon.
export const windows = {
  bulat: (w, h, i = 0) => { const r = Math.min(w, h) / 2 - i; return `M${w / 2 - r} ${h / 2}A${r} ${r} 0 1 1 ${w / 2 + r} ${h / 2}A${r} ${r} 0 1 1 ${w / 2 - r} ${h / 2}Z`; },
  sudut: (w, h, i = 0) => { const r = Math.min(w, h) * .11, l = i, t = i, q = w - i, b = h - i; return `M${l + r} ${t}H${q - r}A${r} ${r} 0 0 0 ${q} ${t + r}V${b - r}A${r} ${r} 0 0 0 ${q - r} ${b}H${l + r}A${r} ${r} 0 0 0 ${l} ${b - r}V${t + r}A${r} ${r} 0 0 0 ${l + r} ${t}Z`; },
  segi: (w, h, i = 0) => { const s = w * .24, k = i * 1.12; return `M${w / 2} ${k}L${w - i} ${s + k * .1}V${h - s - k * .1}L${w / 2} ${h - k}L${i} ${h - s - k * .1}V${s + k * .1}Z`; },
};
const BLOSSOM = Array.from({ length: 5 }, (_, i) => { const at = (r, a) => { const t = (i * 72 + a - 90) * Math.PI / 180; return `${round(Math.cos(t) * r)} ${round(Math.sin(t) * r)}`; }; return `M${at(3.4, 0)}C${at(9, -34)} ${at(19, -31)} ${at(20, -9)}L${at(16.6, 0)}L${at(20, 9)}C${at(19, 31)} ${at(9, 34)} ${at(3.4, 0)}Z`; }).join('');
let made = 0;

// Each builder draws its paper once and returns how to fit it to a new size.
const papers = {
  washi(svg) {
    const sheet = make(svg, 'g', 'hn-sheet'), fill = make(sheet, 'path', 'hn-fill'), folds = [1, 2].map(() => make(sheet, 'rect', 'hn-fold')), fibres = make(sheet, 'path', 'hn-fibre');
    return (w, h) => { put(fill, { d: torn(w, h) }); folds.forEach((fold, i) => put(fold, { x: 3, y: round(h * (i + 1) / 3), width: Math.max(0, w - 6), height: 1.4 })); let seed = 11; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647; put(fibres, { d: Array.from({ length: Math.round(h / 24) }, () => { const x = 14 + r() * (w - 50), y = 12 + r() * (h - 24), a = r() * 26 - 13; return `M${round(x)} ${round(y)}q${round(8 + r() * 10)} ${round(a)} ${round(18 + r() * 14)} ${round(a * .3)}`; }).join('') }); };
  },
  gulung(svg) { // a hanging scroll: silk mount, writing paper, a rod above and a roller below
    const id = `hn-sutra-${++made}`, pattern = make(make(svg, 'defs'), 'pattern', '', { id, width: 24, height: 12, patternUnits: 'userSpaceOnUse' }); make(pattern, 'rect', 'hn-silk', { width: 24, height: 12 }); make(pattern, 'path', 'hn-wave', { d: [[12, 12], [0, 6], [24, 6]].flatMap(([x, y]) => [11, 7.4, 3.8].map(r => `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}`)).join('') });
    const rope = make(svg, 'path', 'hn-cord hn-rope'), cord = make(svg, 'path', 'hn-cord'), sheet = make(svg, 'g', 'hn-sheet'), silk = make(sheet, 'rect', '', { fill: `url(#${id})` }), bands = [0, 1].map(() => make(sheet, 'rect', 'hn-gold')), paper = make(sheet, 'rect', 'hn-fill'), strips = [0, 1].map(() => make(sheet, 'rect', 'hn-gold')), top = make(svg, 'rect', 'hn-rod'), roller = make(svg, 'g', 'hn-roller'), rod = make(roller, 'rect', 'hn-rod'), knobs = [0, 1].map(() => make(roller, 'rect', 'hn-knob'));
    return (w, h) => {
      const a = Math.min(44, h * .12), b = 30, e = 15; svg.style.setProperty('--len', `${h}px`); put(cord, { d: `M${w * .22} -3L${w / 2} -44L${w * .78} -3` }); put(rope, { d: `M${w / 2} -44V-1600` }); put(silk, { width: w, height: h }); put(paper, { x: e, y: a, width: w - e * 2, height: Math.max(0, h - a - b) });
      put(bands[0], { x: e, y: a - 7, width: w - e * 2, height: 7 }); put(bands[1], { x: e, y: h - b, width: w - e * 2, height: 5 }); strips.forEach((s, i) => put(s, { x: round(w * (i ? .7 : .3)) - 4, y: 0, width: 8, height: a - 7 })); put(top, { x: -5, y: -6, width: w + 10, height: 10, rx: 2 }); put(rod, { x: -6, y: h - 6, width: w + 12, height: 14, rx: 3 }); knobs.forEach((k, i) => put(k, { x: i ? w + 5 : -16, y: h - 8, width: 11, height: 18, rx: 3 }));
    };
  },
  noren(svg) { // a split doorway curtain: it hangs over the whole paper, then gathers up as the guest arrives
    const settle = papers.washi(svg), curtain = make(svg, 'g', 'hn-noren'), cloths = [0, 1, 2, 3].map(i => { const g = make(curtain, 'g', 'hn-cloth'); g.style.setProperty('--n', i); return [make(g, 'path', 'hn-dye'), make(g, 'path', 'hn-seam')]; }), crest = [0, 1].map(i => { const id = `hn-belah-${++made}`, clip = make(make(svg, 'defs'), 'clipPath', '', { id }), half = make(clip, 'rect'), g = make(cloths[i + 1][0].parentNode, 'g', 'hn-crest', { 'clip-path': `url(#${id})` }); return [half, make(g, 'path', '', { d: BLOSSOM })]; }), pole = make(svg, 'rect', 'hn-pole'), joints = make(svg, 'path', 'hn-joint');
    return (w, h) => {
      settle(w, h); const tall = 84, each = (w - 8) / 4, u = 1.24; svg.style.setProperty('--full', round((h - 4) / tall));
      cloths.forEach(([dye, seam], i) => { const x = 4 + i * each, a = round(x + 1), b = round(x + each - 1), m = (a + b) / 2, foot = tall + (i % 2 ? 3 : 0); put(dye, { d: `M${a} 0H${b}L${b + .6} ${foot - 3}Q${m + each * .2} ${foot + 4} ${m} ${foot}T${a - .6} ${foot - 1}Z` }); put(seam, { d: `M${a + 5} 4V${foot - 8}M${b - 5} 4V${foot - 8}` }); });
      crest.forEach(([half, flower], i) => { put(half, { x: i ? w / 2 + 1 : w / 2 - 60, y: 0, width: 59, height: tall + 10 }); put(flower, { transform: `translate(${w / 2} ${tall * .52}) scale(${u})` }); }); put(pole, { x: -12, y: -7, width: w + 24, height: 11, rx: 4 }); put(joints, { d: [.12, .47, .83].map(v => `M${round(w * v)} -7v11`).join('') });
    };
  },
  amplop(svg) { // a gift envelope, tied with a red and white paper cord
    const sheet = make(svg, 'g', 'hn-sheet'), fill = make(sheet, 'path', 'hn-fill'), pleats = make(sheet, 'path', 'hn-pleat'), knot = make(svg, 'g', 'hn-knot'), cords = ['hn-putih', 'hn-merah'].map(name => ['hn-tali', 'hn-celah', 'hn-serat'].map(layer => make(knot, 'path', `${name} ${layer}`, { pathLength: 1 })));
    return (w, h) => { put(fill, { d: torn(w, h, 0, .5) }); put(pleats, { d: `M${w - 13} 0V${h}M${w - 21} 0V${h}M13 0V${h}` }); const side = s => { const x = v => round(w / 2 + v * s), y = v => round(58 + v); return `M${s > 0 ? 0 : w} ${y(0)}L${x(-46)} ${y(0)}C${x(-18)} ${y(0)} ${x(-6)} ${y(-26)} ${x(20)} ${y(-28)}C${x(50)} ${y(-30)} ${x(54)} ${y(14)} ${x(26)} ${y(16)}C${x(4)} ${y(17)} ${x(-6)} ${y(-8)} ${x(-14)} ${y(-40)}`; }; cords.forEach((layers, i) => layers.forEach(path => put(path, { d: side(i ? -1 : 1) }))); };
  },
};
const KIND = { ayat: 'gulung', cerita: 'gulung', acara: 'noren', hadiah: 'amplop' };

export function framePapers(root, { couple }) {
  const fits = new Map(), fit = new ResizeObserver(list => list.forEach(({ target }) => draw(target))), draw = el => { const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return; put(el.querySelector(':scope>svg.hn-frame'), { viewBox: `0 0 ${w} ${h}` }); fits.get(el)(w, h); };
  root.querySelectorAll('.gd-paper,.gd-photo').forEach(el => {
    const [name, n] = el.closest('.im-slide').dataset.stop.split('-'), photo = el.matches('.gd-photo'), kind = photo ? name === 'mempelai' ? 'bulat' : n % 2 ? 'segi' : 'sudut' : KIND[name] || 'washi', svg = document.createElementNS(SVG, 'svg'); put(svg, { class: 'hn-frame', 'aria-hidden': 'true' }); el.dataset.kertas = kind; el.prepend(svg);
    if (photo) { const shape = windows[kind], lines = ['hn-wood', 'hn-wood-light', 'hn-line'].map(line => make(svg, 'path', line, { pathLength: 1 })), pane = el.querySelector('.gd-pane'); fits.set(el, (w, h) => { lines.forEach((line, i) => put(line, { d: shape(w, h, [4, 2, 12][i]) })); pane.style.clipPath = `path('${shape(w, h, 4)}')`; }); }
    else {
      const settle = papers[kind](svg); let stamp; if (name === 'salam') { stamp = make(make(svg, 'g', 'hn-cap'), 'g', 'hn-stempel'); make(stamp, 'path', 'hn-merah-cap', { d: torn(46, 46, 0, .9), transform: 'translate(-23 -23)' }); make(stamp, 'path', 'hn-tepi-cap', { d: torn(39, 39, 0, .5), transform: 'translate(-19.5 -19.5)' }); const text = make(stamp, 'text', '', { y: 7, 'text-anchor': 'middle' }); text.textContent = couple.map(p => [...p.name.trim()][0] || '').join(''); }
      fits.set(el, (w, h) => { settle(w, h); if (stamp) put(stamp.parentNode, { transform: `translate(${w / 2} ${h - 46})` }); });
    }
    draw(el); fit.observe(el);
  });
  root.querySelectorAll('.im-panel').forEach(panel => [...panel.children].filter(el => !el.matches('svg')).forEach((el, i) => el.style.setProperty('--i', i)));
}

export const theme = {
  folder: '/assets/hanami/', plants: { ...BLOSSOMS, picture: 'sakura.webp' }, growth: 'tumbuh.webp', building: { ...HOUSE, picture: 'rumah.webp' },
  // `shade` is the light on every plant, `mist` what they fade into, `dusk` the light on the way there.
  places: [
    { picture: 'pagi.webp', mist: [.965, .935, .915], shade: [1, 1, 1], dusk: [1, 1, 1], night: 0 },
    { picture: 'sore.webp', mist: [.99, .87, .76], shade: [1, .955, .9], dusk: [1.02, .93, .84], night: .3 },
    { picture: 'malam.webp', mist: [.13, .17, .3], shade: [.6, .63, .78], dusk: [.5, .47, .72], night: 1 },
  ],
  // Blossoms stir everywhere. Then, by place: mist over the path, light on the pond, lanterns lit one by one.
  paint: `const vec3 LAMPS[6]=vec3[6](vec3(.26,.836,.05),vec3(.644,.74,.036),vec3(.235,.719,.036),vec3(.154,.687,.026),vec3(.331,.668,.022),vec3(.615,.64,.13));
      vec3 garden(sampler2D art,vec2 p,float place,float still){
        bool day=place<.5,water=place>.5&&place<1.5;float sides=smoothstep(.13,.3,abs(p.x-.5)),crown=sides*(water?1.-smoothstep(.55,.64,p.y):smoothstep(.2,.3,p.y)*(1.-smoothstep(.56,.66,p.y)));
        vec2 q=p+(vec2(noise(p*vec2(10.,16.)+uTime*.28),noise(p*vec2(10.,16.)+9.-uTime*.24))-.5)*.0028*crown*still;float pond=0.;
        if(water){pond=smoothstep(.69,.73,p.y)*smoothstep(.1,.28,p.x-smoothstep(.84,.95,p.y)*.22)*(1.-smoothstep(.76,.92,p.x));q.x+=(sin(p.y*130.+uTime*1.1)+sin(p.y*66.-uTime*.8))*.0009*pond*still;}
        vec3 c=texture(art,clamp(q,.002,.998),uBlur).rgb;if(day)return c;
        if(water){float g=noise(vec2(p.x*26.-uTime*.22,p.y*190.+uTime*.5))*noise(vec2(p.x*11.+uTime*.3,p.y*84.));c+=vec3(1.,.86,.66)*pond*smoothstep(.42,.72,g)*.34*still;}
        else{float bright=max(c.r,max(c.g,c.b));c*=1.+step(p.y,.3)*smoothstep(.45,.8,bright)*(noise(p*90.+uTime*.9)-.35)*.9;
          for(int i=0;i<6;i++){vec3 l=LAMPS[i];vec2 d=(p-l.xy)*vec2(1.,1.8);float near=exp(-dot(d,d)/(l.z*l.z)),on=smoothstep(float(i),float(i)+.8,uLamp*6.6),live=.94+.06*sin(uTime*(4.+float(i))+float(i)*2.);c*=mix(1.,mix(.3,1.,on),near);c+=vec3(1.,.58,.22)*near*on*.16*live;}}
        return c;}
      vec3 haze(float place){return place<.5?vec3(.975,.955,.935):place<1.5?vec3(1.,.91,.82):vec3(.12,.16,.3);}
      vec3 air(vec3 c,vec2 s){float day=1.-mix(min(uPlace.x,1.),min(uPlace.y,1.),uMix),m=cloud(vec2(s.x*2.2-uTime*.014,s.y*3.2))*smoothstep(.36,.54,s.y)*(1.-smoothstep(.6,.8,s.y))*day;return mix(c,mix(haze(uPlace.x),haze(uPlace.y),uMix),clamp(m*.42+uMist,0.,1.));}`,
  // Around the house: washi sky with a great pale sun and bars of haze, or a moon and stars, and raked sand.
  wall: `
      float bar(vec2 p,vec2 a,vec2 half_){p-=a;p.x-=clamp(p.x,-half_.x,half_.x);return length(p)-half_.y;}
      void main(){vec2 s=vec2(gl_FragCoord.x,uScreen.y*uPixel-gl_FragCoord.y)/uPixel,p=(s-uEye)/uScale+uEye;
        vec2 inside=step(uDoor.xy,p)*step(p,uDoor.xy+uDoor.zw);if(inside.x*inside.y>.5)discard;
        vec2 far=(s-uEye)/pow(uScale,.4)+uEye;float down=clamp(far.y/uFloor,0.,1.),grain=noise(p*vec2(.05,.42))*.5+noise(p*vec2(.4,.06))*.5,wash=cloud(far*vec2(.009,.012)+4.),mid=uDoor.x+uDoor.z*.5;
        vec3 c=mix(mix(vec3(.955,.835,.8),vec3(.99,.945,.885),smoothstep(.05,.8,down+(wash-.5)*.25)),mix(vec3(.065,.09,.19),vec3(.2,.235,.4),smoothstep(0.,1.,down+(wash-.5)*.3)),uNight);
        float d=length(far-uSun.xy)-uSun.z+(noise(far*.07)-.5)*1.3,disc=1.-smoothstep(-.7,.7,d),v=(far.y-uSun.y)/uSun.z;
        vec3 sun=mix(vec3(.95,.62,.53),vec3(.985,.83,.74),smoothstep(-1.,.9,v+(wash-.5)*.5)),moon=vec3(.985,.945,.82)*(.9+.12*noise(far*.09+2.));
        c+=uNight*(vec3(.5,.46,.34)*exp(-max(d,0.)/34.)*.55);c=mix(c,mix(sun,moon,uNight),disc);
        if(uNight>.5){vec2 g=floor(far/46.),f=fract(far/46.)-.5;float n=hash(g+3.);vec2 at=vec2(hash(g+11.),hash(g+27.))-.5;float star=smoothstep(1.5,.2,length((f-at*.8)*46.))*step(.52,n)*(1.-smoothstep(.45,.8,down))*(1.-disc);c+=star*(.45+.4*sin(uTime*(.8+n*2.)+n*40.));}
        for(int i=0;i<4;i++){float k=float(i),way=mod(k,2.)*2.-1.;vec2 a=vec2(mid+way*uScreen.x*(.42+.05*k)+sin(uTime*.05+k*2.)*16.,uSun.y*(1.-uNight)+uNight*uFloor*.4+uFloor*(.055+.075*k)*(k<1.?-3.4:1.)),h=vec2(uScreen.x*(.3+.05*k),9.+2.*k);float b=bar(far,a,h),m=1.-smoothstep(-.7,.7,b);
          vec3 haze=mix(vec3(1.,.972,.93),vec3(.3,.34,.52),uNight);c=mix(c,haze,m*mix(.82,.42,uNight)*(1.-.55*smoothstep(-h.y,h.y,far.y-a.y)));}
        c-=(grain-.5)*.03;
        if(p.y>uFloor){float e=p.y-uFloor,k=1.+e/120.,x=(p.x-mid)/k;float line=abs(fract(log(1.+e/34.)*8.5+.1*sin(x*.035)+.06*noise(vec2(x*.05,2.)))-.5);
          c=mix(vec3(.86,.8,.71),vec3(.93,.885,.805),noise(p*.9)*.5+.35);c*=1.-.17*smoothstep(.3,.5,line);c*=mix(.66,1.,smoothstep(0.,26.,e));c=mix(c,c*vec3(.3,.35,.58),uNight);
          float beam=1.-smoothstep(uDoor.z*(.1+e*.003),uDoor.z*(.95+e*.007),abs(p.x-mid));c+=mix(vec3(.2,.13,.06)*uLight,vec3(.4,.27,.09),uNight)*beam*beam*(1.-smoothstep(0.,130.,e));}
        c+=(hash(gl_FragCoord.xy)-.5)*.012;o=vec4(c,1.)*uAlpha;}`,
  waits: true, // what is fixed to a paper appears after the paper has opened
  gate: {
    frame: 'rumah', leaf: 'shoji', slides: true, door: HOUSE.door, ratio: HOUSE.parts.rumah[3] / HOUSE.parts.rumah[2], reach: 2.5, past: 11, floor: .972, title: .02, button: .7, shadow: [.33, .19, .2], dim: .34, far: [[.5, .6, .52], [.5, .6, .52], [.56, .6, .55]],
    glow: [[.5, .67, .5, .55], [.24, .59, .24, .5], [.76, .59, .24, .5]],
    // On a phone the house is a little wider than the screen: the guest already stands under its roof.
    fit({ W, H, wide, cover, text }) {
      const foot = cover ? H * .07 : 62 + H * .025, h = Math.min((wide ? Math.min(W * .5, 760) : W * 1.34) * this.ratio, H * (wide ? .6 : .5), Math.max(wide ? 200 : Math.min(250, H * .33), H - foot - text - (cover ? 84 : 58))), top = H - foot - h * (1 - this.title), y = cover ? (54 + top) / 2 : H * .1;
      return { foot, h, sun: cover ? [W / 2, y + 4, Math.min(W * .42, text / 2 + (wide ? 100 : 46))] : wide ? [W * .74, H * .1, 40] : H < 690 ? [W * .08, 24, 15] : [W * .14, 46, 24] };
    },
  },
  // At night blossom, branches and paper catch the lantern light; leaves and stones stay dark.
  own: { bloom: .55, stem: .5, fan: .7, umbrella: .5, lantern: .3 },
  petals: { own: .55, parts: ['kelopak-a', 'kelopak-b', 'kelopak-c', 'kelopak-d', 'kelopak-e'], size: [9, 8], fog: 0, calm: 17, rush: 1.15, drift: -16, burst: true, tint: () => [1, 1, 1] },
  rain: key => key === 'sampul' ? { most: 9, rate: 1.4 } : { most: 13, rate: 1.7 },
  framePapers, plant, passing, gatePlants, shadows, viewOf, placeOf,
};
