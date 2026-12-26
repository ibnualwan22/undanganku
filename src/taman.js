// Taman Melati: a tropical garden behind a carved wooden gate. This is its theme: the pictures, the
// painted wall, the gate and the outline of its papers. garden.js does the walking and growing.
import { FLOWERS, GATE } from './taman-atlas.js';
import { GATE_RATIO, gatePlants, passing, plant, shadows, viewOf } from './taman-sets.js';

// The outline of the gate's doorway, drawn around any size of paper or photo.
export function arch(w, h, inset = 0, k = Math.min(1, w / 340)) {
  const l = inset, r = w - inset, t = inset, b = h - inset, m = w / 2, c = 15 * k, f = v => Math.round(v * 10) / 10, p = (...v) => v.map(f).join(' ');
  return `M${p(l, b - c)}L${p(l, t + 74 * k)}C${p(l, t + 58 * k, l + 3 * k, t + 51 * k, l + 13 * k, t + 47 * k)}C${p(l + 26 * k, t + 42 * k, l + 31 * k, t + 35 * k, l + 28 * k, t + 25 * k)}C${p(l + 54 * k, t + 30 * k, m - .2 * w, t + 9 * k, m - 18 * k, t + 7 * k)}C${p(m - 8 * k, t + 6 * k, m - 4 * k, t + 3 * k, m, t)}C${p(m + 4 * k, t + 3 * k, m + 8 * k, t + 6 * k, m + 18 * k, t + 7 * k)}C${p(m + .2 * w, t + 9 * k, r - 54 * k, t + 30 * k, r - 28 * k, t + 25 * k)}C${p(r - 31 * k, t + 35 * k, r - 26 * k, t + 42 * k, r - 13 * k, t + 47 * k)}C${p(r - 3 * k, t + 51 * k, r, t + 58 * k, r, t + 74 * k)}L${p(r, b - c)}C${p(r - c * .6, b - c, r - c, b - c * .6, r - c, b)}L${p(l + c, b)}C${p(l + c, b - c * .6, l + c * .6, b - c, l, b - c)}Z`;
}
const SVG = 'http://www.w3.org/2000/svg';
export function framePapers(root) {
  const fit = new ResizeObserver(list => list.forEach(({ target }) => draw(target)));
  const draw = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return; const photo = el.matches('.gd-photo'), svg = el.querySelector(':scope>svg.tm-frame'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const [paper, line, thin] = svg.children; paper.setAttribute('d', arch(w, h)); line.setAttribute('d', arch(w, h, 1)); thin.setAttribute('d', arch(w, h, 7)); if (photo) el.querySelector('.gd-pane').style.clipPath = `path('${arch(w, h, 7)}')`;
  };
  root.querySelectorAll('.gd-paper,.gd-photo').forEach(el => {
    const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('class', 'tm-frame'); svg.setAttribute('aria-hidden', 'true');
    for (const name of ['tm-fill', 'tm-line', 'tm-thin']) { const path = document.createElementNS(SVG, 'path'); path.setAttribute('class', name); path.setAttribute('pathLength', '1'); svg.append(path); }
    el.prepend(svg); draw(el); fit.observe(el);
  });
  root.querySelectorAll('.im-panel').forEach(panel => [...panel.children].filter(el => !el.matches('svg')).forEach((el, i) => el.style.setProperty('--i', i)));
}

export const theme = {
  folder: '/assets/taman/', plants: { ...FLOWERS, picture: 'bunga.webp' }, growth: 'tumbuh.webp', building: { ...GATE, picture: 'gebyok.webp' },
  places: [{ picture: 'taman.webp', mist: [.95, .935, .865], shade: [1, 1, 1] }], warm: true,
  // The pond ripples, the tree crowns stir, and mist drifts between them.
  paint: `vec3 garden(sampler2D art,vec2 p,float place,float still){
        float pond=smoothstep(.715,.745,p.y)*(1.-smoothstep(.86,.9,p.y))*smoothstep(.42,.56,p.x-(p.y-.72)*-.35);
        float crown=(1.-smoothstep(.34,.6,p.y))*(1.-smoothstep(.12,.34,abs(p.x-.5)*-1.+.5));
        vec2 q=p;q.x+=(sin(p.y*120.+uTime*1.1)+sin(p.y*62.-uTime*.8))*.0008*pond*still;q.y+=sin(p.x*36.+uTime*.9)*.0004*pond*still;
        q+=(vec2(noise(p*10.+uTime*.28),noise(p*10.+9.-uTime*.24))-.5)*.0028*crown*still;
        return texture(art,clamp(q,.002,.998),uBlur).rgb;}
      vec3 air(vec3 c,vec2 s){float mist=cloud(vec2(s.x*2.2-uTime*.014,s.y*3.2))*smoothstep(.22,.5,s.y)*(1.-smoothstep(.6,.88,s.y));return mix(c,vec3(.965,.95,.89),clamp(mist*.42+uMist,0.,1.));}`,
  // Lime plaster and terracotta tiles, with a hole where the doors are.
  wall: `
      void main(){vec2 p=(vec2(gl_FragCoord.x,uScreen.y*uPixel-gl_FragCoord.y)/uPixel-uEye)/uScale+uEye;
        vec2 inside=step(uDoor.xy,p)*step(p,uDoor.xy+uDoor.zw);if(inside.x*inside.y>.5)discard;
        float wash=cloud(p*vec2(.011,.008)+3.),brush=noise(p*vec2(.05,.4))*.5+noise(p*vec2(.4,.06))*.5;
        vec3 c=mix(vec3(.95,.908,.825),vec3(.985,.96,.9),smoothstep(.15,.85,wash));c-=(brush-.5)*.022;
        float mid=uDoor.x+uDoor.z*.5,edge=length((p-vec2(mid,uDoor.y+uDoor.w*.2))/vec2(uDoor.z*3.1,uDoor.w*2.3));c*=1.-.2*smoothstep(.55,1.5,edge);
        float gate=(1.-smoothstep(uDoor.z*1.18,uDoor.z*1.52,abs(p.x-mid)))*smoothstep(uDoor.y-uDoor.w*.62,uDoor.y-uDoor.w*.2,p.y);c*=1.-.17*gate;
        if(p.y>uFloor){float d=p.y-uFloor;float k=1.+d/150.;vec2 tile=vec2((p.x-mid)/(uDoor.z*.3*k),log(1.+d/46.)*2.6);vec2 f=abs(fract(tile)-.5);float seam=smoothstep(.478,.5,max(f.x,f.y));
          c=mix(vec3(.70,.43,.31),vec3(.79,.53,.40),noise(floor(tile)*3.1+.5))*(1.-(brush-.5)*.12)*(1.-.32*seam);c*=mix(.62,1.,smoothstep(0.,34.,d));
          float beam=1.-smoothstep(uDoor.z*(.34+d*.004),uDoor.z*(.62+d*.007),abs(p.x-mid));c+=vec3(.36,.3,.17)*beam*uLight*(1.-smoothstep(20.,190.,d));}
        else c+=vec3(.07,.055,.02)*uLight*(1.-smoothstep(.2,1.1,edge));
        c+=(hash(gl_FragCoord.xy)-.5)*.012;o=vec4(c,1.)*uAlpha;}`,
  gate: {
    frame: 'gebyok', door: GATE.door, ratio: GATE_RATIO, past: 9.4, floor: .992, title: .06, button: .79, shadow: [.3, .24, .14], dim: .13,
    fit({ W, H, wide, cover, text }) { const foot = cover ? H * .085 : 62 + H * .035, room = H - foot - text - (cover ? 100 : 76); return { foot, h: Math.min(W * (wide ? .4 : .93) * GATE_RATIO, H * (wide ? .6 : .56), Math.max(190, room)) }; },
  },
  petals: { parts: ['kelopak-a', 'kelopak-b', 'kelopak-c'], size: [15, 10], fog: .5, calm: 9, tint: i => i % 3 ? [.93, .66, .64] : [.97, .83, .5] },
  rain: (key, t) => key === 'penutup' ? { most: 9, rate: 1.4 } : key === 'salam' && t > 1.5 ? { most: 7, rate: 1.1 } : { most: 0, rate: 0 },
  framePapers, plant, passing, gatePlants, shadows, viewOf,
};
