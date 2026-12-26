// Taman Riyadh: an Arabian Andalusian courtyard behind a carved Moorish archway gate.
// This file defines its theme: painted courtyard, sandstone wall, pointed-arch papers and gate.
import { FLOWERS, GATE } from './riyadh-atlas.js';
import { GATE_RATIO, gatePlants, passing, plant, shadows, viewOf } from './riyadh-sets.js';

// An Arabian pointed ogee arch with gently scooped lower corners, drawn around any paper or photo.
export function arch(w, h, inset = 0, k = Math.min(1, w / 340)) {
  const l = inset, r = w - inset, t = inset, b = h - inset, m = w / 2, c = 14 * k, f = v => Math.round(v * 10) / 10, p = (...v) => v.map(f).join(' ');
  return `M${p(l, b - c)}L${p(l, t + 78 * k)}C${p(l, t + 48 * k, l + 16 * k, t + 28 * k, m - 44 * k, t + 18 * k)}C${p(m - 18 * k, t + 12 * k, m - 7 * k, t + 6 * k, m, t)}C${p(m + 7 * k, t + 6 * k, m + 18 * k, t + 12 * k, m + 44 * k, t + 18 * k)}C${p(r - 16 * k, t + 28 * k, r, t + 48 * k, r, t + 78 * k)}L${p(r, b - c)}C${p(r - c * .6, b - c, r - c, b - c * .6, r - c, b)}L${p(l + c, b)}C${p(l + c, b - c * .6, l + c * .6, b - c, l, b - c)}Z`;
}
const SVG = 'http://www.w3.org/2000/svg';
export function framePapers(root) {
  const fit = new ResizeObserver(list => list.forEach(({ target }) => draw(target)));
  const draw = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return; const photo = el.matches('.gd-photo'), svg = el.querySelector(':scope>svg.rd-frame'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const [paper, line, thin] = svg.children; paper.setAttribute('d', arch(w, h)); line.setAttribute('d', arch(w, h, 1)); thin.setAttribute('d', arch(w, h, 7)); if (photo) el.querySelector('.gd-pane').style.clipPath = `path('${arch(w, h, 7)}')`;
  };
  root.querySelectorAll('.gd-paper,.gd-photo').forEach(el => {
    const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('class', 'rd-frame'); svg.setAttribute('aria-hidden', 'true');
    for (const name of ['rd-fill', 'rd-line', 'rd-thin']) { const path = document.createElementNS(SVG, 'path'); path.setAttribute('class', name); path.setAttribute('pathLength', '1'); svg.append(path); }
    el.prepend(svg); draw(el); fit.observe(el);
  });
  root.querySelectorAll('.im-panel').forEach(panel => [...panel.children].filter(el => !el.matches('svg')).forEach((el, i) => el.style.setProperty('--i', i)));
}

export const theme = {
  folder: '/assets/riyadh/', plants: { ...FLOWERS, picture: 'bunga.webp' }, growth: 'tumbuh.webp', building: { ...GATE, picture: 'gerbang.webp' },
  places: [{ picture: 'taman.webp', mist: [.96, .93, .85], shade: [1, 1, 1] }], warm: true,
  // The courtyard reflecting pool ripples gently, palm & olive crowns stir, and golden morning mist drifts.
  paint: `vec3 garden(sampler2D art,vec2 p,float place,float still){
        float pond=smoothstep(.69,.72,p.y)*(1.-smoothstep(.86,.9,p.y))*smoothstep(.04,.16,p.x)*(1.-smoothstep(.58,.72,p.x+(p.y-.7)*.8));
        float crown=(1.-smoothstep(.38,.62,p.y))*(1.-smoothstep(.12,.36,abs(p.x-.5)*-1.+.5));
        vec2 q=p;q.x+=(sin(p.y*120.+uTime*1.1)+sin(p.y*62.-uTime*.8))*.0008*pond*still;q.y+=sin(p.x*36.+uTime*.9)*.0004*pond*still;
        q+=(vec2(noise(p*10.+uTime*.28),noise(p*10.+9.-uTime*.24))-.5)*.0026*crown*still;
        return texture(art,clamp(q,.002,.998),uBlur).rgb;}
      vec3 air(vec3 c,vec2 s){float mist=cloud(vec2(s.x*2.2-uTime*.014,s.y*3.2))*smoothstep(.22,.5,s.y)*(1.-smoothstep(.6,.88,s.y));return mix(c,vec3(.968,.942,.872),clamp(mist*.42+uMist,0.,1.));}`,
  // Warm Andalusian sandstone plaster wall and sunlit limestone tiles, with a hole where the doors are.
  wall: `
      void main(){vec2 p=(vec2(gl_FragCoord.x,uScreen.y*uPixel-gl_FragCoord.y)/uPixel-uEye)/uScale+uEye;
        vec2 inside=step(uDoor.xy,p)*step(p,uDoor.xy+uDoor.zw);if(inside.x*inside.y>.5)discard;
        float wash=cloud(p*vec2(.011,.008)+5.),brush=noise(p*vec2(.05,.4))*.5+noise(p*vec2(.4,.06))*.5;
        vec3 c=mix(vec3(.95,.902,.812),vec3(.985,.956,.888),smoothstep(.15,.85,wash));c-=(brush-.5)*.022;
        float mid=uDoor.x+uDoor.z*.5,edge=length((p-vec2(mid,uDoor.y+uDoor.w*.2))/vec2(uDoor.z*3.1,uDoor.w*2.3));c*=1.-.2*smoothstep(.55,1.5,edge);
        float gate=(1.-smoothstep(uDoor.z*1.18,uDoor.z*1.52,abs(p.x-mid)))*smoothstep(uDoor.y-uDoor.w*.62,uDoor.y-uDoor.w*.2,p.y);c*=1.-.16*gate;
        if(p.y>uFloor){float d=p.y-uFloor;float k=1.+d/150.;vec2 tile=vec2((p.x-mid)/(uDoor.z*.32*k),log(1.+d/48.)*2.5);vec2 f=abs(fract(tile)-.5);float seam=smoothstep(.476,.5,max(f.x,f.y));
          c=mix(vec3(.82,.71,.55),vec3(.89,.80,.66),noise(floor(tile)*3.1+.5))*(1.-(brush-.5)*.11)*(1.-.26*seam);c*=mix(.66,1.,smoothstep(0.,34.,d));
          float beam=1.-smoothstep(uDoor.z*(.34+d*.004),uDoor.z*(.62+d*.007),abs(p.x-mid));c+=vec3(.38,.31,.16)*beam*uLight*(1.-smoothstep(20.,190.,d));}
        else c+=vec3(.08,.06,.02)*uLight*(1.-smoothstep(.2,1.1,edge));
        c+=(hash(gl_FragCoord.xy)-.5)*.012;o=vec4(c,1.)*uAlpha;}`,
  gate: {
    frame: 'gerbang', door: GATE.door, ratio: GATE_RATIO, past: 9.4, floor: .962, title: .05, button: .77, shadow: [.28, .2, .12], dim: .13,
    fit({ W, H, wide, cover, text }) { const foot = cover ? H * .085 : 62 + H * .035, room = H - foot - text - (cover ? 100 : 76); return { foot, h: Math.min(W * (wide ? .4 : .93) * GATE_RATIO, H * (wide ? .6 : .56), Math.max(190, room)) }; },
  },
  petals: { parts: ['kelopak-a', 'kelopak-b', 'kelopak-c', 'kelopak-d'], size: [15, 10], fog: .45, calm: 9, tint: i => i % 2 ? [.95, .74, .68] : [.98, .9, .74] },
  rain: (key, t) => key === 'penutup' ? { most: 9, rate: 1.4 } : key === 'salam' && t > 1.5 ? { most: 7, rate: 1.1 } : { most: 0, rate: 0 },
  framePapers, plant, passing, gatePlants, shadows, viewOf,
};
