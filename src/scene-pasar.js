// Pasar Malam: a travelling night fair. The guest walks through the gate, rides the wheel,
// comes down behind it and strolls between the stalls. Everything here is built from code;
// the painted people, animals and goods stand in this set.
import { T, clamp, mix, smooth, color, canvas, canvasTexture, glsl } from './scene-engine.js';
import { Soup, archShape, instances, lathe, loadPhoto, photoMaterial } from './scene-parts.js';
import { random } from './scene-kit.js';

// ---- where everything stands (metres; the guest walks towards -z) ----
export const GATE = 21, HUB = 10.5, RADIUS = 7.6, CABINS = 12, HANG = -1.2, STEP = Math.PI * 2 / CABINS, DROP = 2.15;
export const CAROUSEL = { x: 0, z: -27, r: 3.9 }, SCREEN = { x: -8.2, z: -17, turn: .62 }, BOOTH = { x: 3.7, z: -37.5 }, PRIZES = { x: 3.9, z: -53 };
const AREA = { x0: -26, x1: 26, z0: 36, z1: -76 }, PAINT = { merah: '#d8322a', kuning: '#f6b62e', krem: '#fff0cf', tosca: '#1f9a93', biru: '#2a5fb0', jambu: '#ee6d84', jingga: '#ee7a27', kayu: '#7a4a2c', besi: '#e9e2d2' };
const CLEAR = [[-3.4, -13, 3.4], [BOOTH.x - 1, BOOTH.z, 2.4], [PRIZES.x - 1, PRIZES.z, 2.6], [0, -20, 3], [0, -62.5, 4]]; // [x, z, radius] left open for the camera
const HOUR = { sampul: 0, salam: .12, 'mempelai-0': .3, 'mempelai-1': .36, 'acara-0': .5, hitung: .74 }; // 0 = just after sunset, 1 = night

// ---- light: lamps paint coloured pools on a map of the ground, and everything near reads that map ----
function poolMap(pools) {
  const W = 512, H = 1024, [c, g] = canvas(W, H), sx = W / (AREA.x1 - AREA.x0), sz = H / (AREA.z0 - AREA.z1); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (const { x, z, r, c: hue, k = 1 } of pools) { g.save(); g.translate((x - AREA.x0) * sx, (AREA.z0 - z) * sz); g.scale(sx, sz); const f = g.createRadialGradient(0, 0, 0, 0, 0, r), [a, b, d] = color(hue).convertLinearToSRGB().toArray().map(v => Math.round(v * 255 * k)); for (const [at, m] of [[0, 1], [.25, .72], [.55, .28], [1, 0]]) f.addColorStop(at, `rgb(${a * m | 0},${b * m | 0},${d * m | 0})`); g.fillStyle = f; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
  const t = canvasTexture(c, { srgb: true }); t.flipY = false; return t;
}
const AREAS = `vec2 poolAt(vec3 w){return vec2((w.x-(${AREA.x0}.))/${AREA.x1 - AREA.x0}.,(${AREA.z0}.-w.z)/${AREA.z0 - AREA.z1}.);}float litAt(float z,float power){return smoothstep(0.,.06,power-(${AREA.z0}.-z)/${AREA.z0 - AREA.z1}.*.8);}`;
export function paint(shared, { map = null, side = T.FrontSide, header = '', edit = '', cut = false } = {}) {
  return new T.ShaderMaterial({ side, vertexColors: true, uniforms: { ...shared, ...(map ? { map: { value: map } } : {}) },
    vertexShader: `attribute float glow;varying vec3 vWorld,vN,vC;varying float vGlow,vFar;varying vec2 q;void main(){vC=color;vGlow=glow;q=uv;vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
if(color.r>.98&&color.g>.98&&color.b>.98)vC=instanceColor;
#endif
p=modelMatrix*p;vWorld=p.xyz;vN=normalize(mat3(modelMatrix)*n);p=viewMatrix*p;vFar=-p.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `${glsl.noise}${AREAS}uniform sampler2D uPools${map ? ',map' : ''};uniform float uPower,uTime;uniform vec3 uHigh,uLow,uSun,uSunDir,uHaze;uniform vec2 uHazeRange;varying vec3 vWorld,vN,vC;varying float vGlow,vFar;varying vec2 q;${header}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){vec3 n=normalize(gl_FrontFacing?vN:-vN),base=vC;float glow=vGlow;${map ? `vec4 m=texture2D(map,q);${cut ? 'if(m.a<.5)discard;' : ''}base*=m.rgb;` : ''}
float on=litAt(vWorld.z,uPower);${edit}
vec2 w=abs(n.y)>.6?vWorld.xz:vec2(vWorld.x+vWorld.z,vWorld.y);base*=.9+.2*soft(w*vec2(2.1,5.3))*.6+.08*soft(w*17.);
vec3 pool=texture2D(uPools,poolAt(vWorld)).rgb*on;float h=exp(-max(0.,vWorld.y-.6)*.34);
vec3 light=mix(uLow,uHigh,n.y*.5+.5)+uSun*max(0.,dot(n,uSunDir))+pool*h*(1.15+.5*n.y);
vec3 c=base*light+base*glow*on*1.5;
gl_FragColor=vec4(mix(c,uHaze,smoothstep(uHazeRange.x,uHazeRange.y,vFar)*.85),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
}
// Bulbs: one quad each, a hot core inside a soft halo. `phase` gives running lights, `at.w` its size.
export function bulbs(list, shared, { size = .55, run = 0, always = 0 } = {}) {
  const plane = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = plane.index; g.attributes.position = plane.attributes.position; g.attributes.uv = plane.attributes.uv;
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(list.flatMap(o => [...o.p, o.k ?? 1])), 4)); g.setAttribute('hue', new T.InstancedBufferAttribute(new Float32Array(list.flatMap(o => color(o.c || '#ffc46a').toArray())), 3)); g.setAttribute('phase', new T.InstancedBufferAttribute(new Float32Array(list.map((o, i) => o.f ?? i * .137)), 1)); g.instanceCount = list.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...shared, size: { value: size }, run: { value: run }, always: { value: always } },
    vertexShader: `${AREAS}attribute vec4 at;attribute vec3 hue;attribute float phase;uniform float size,uTime,uPower,run,always;varying vec2 q;varying vec3 vC;varying float k;void main(){q=uv*2.-1.;vC=hue;vec4 w=modelMatrix*vec4(at.xyz,1.);float on=max(always,litAt(w.z,uPower));k=on*mix(1.,.38+.62*smoothstep(-.2,.7,sin(phase*6.2832-uTime*3.2)),run);vec4 v=viewMatrix*w;float far=-v.z;v.xy+=position.xy*at.w*size*max(1.,far*.03);v.z+=.06;k*=smoothstep(.7,2.2,far);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 q;varying vec3 vC;varying float k;void main(){float d=length(q);if(d>1.)discard;float halo=pow(1.-d,2.6)*.34,core=smoothstep(.2,.1,d);gl_FragColor=vec4((vC*halo*1.5+mix(vC,vec3(1.,.95,.8),.72)*core*1.25)*k,1.);}` }));
  m.frustumCulled = false; m.renderOrder = 6; return m;
}

// ---- pieces ----
const box = (soup, x, y, z, w, h, d, hex, o = {}) => soup.add(new T.BoxGeometry(w, h, d), hex, { at: [x, y + h / 2, z], ...o });
const beam = (soup, a, b, r, hex, glow = 0) => { const p = new T.Vector3(...a), q = new T.Vector3(...b), l = p.distanceTo(q), g = new T.CylinderGeometry(r, r, l, 7), m = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize())); g.applyMatrix4(m); g.translate(...p.clone().add(q).multiplyScalar(.5).toArray()); soup.add(g, hex, { glow }); };
const tri = (soup, pts, hex, glow = 0) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); soup.add(g, hex, { glow }); };
const quad = (soup, a, b, c, d, hex, glow) => tri(soup, [a, b, c, a, c, d], hex, glow);
const pill = (r, l) => lathe([[.001, -l / 2 - r], [r * .7, -l / 2 - r * .7], [r, -l / 2], [r, l / 2], [r * .7, l / 2 + r * .7], [.001, l / 2 + r]], 10);
const finish = soup => { const g = soup.build(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; };

// A market tent: striped gable roof, scalloped edge, cloth walls lit from inside, a counter in front.
// `turn` looks from the counter to the guest.
function tent(soup, { x, z, turn, w = 3.4, d = 2.6, a, b, h = 2.25 }) {
  const cos = Math.cos(turn), sin = Math.sin(turn), at = (u, y, v) => [x + u * cos + v * sin, y, z - u * sin + v * cos], n = 10, rise = 1.15, over = .35;
  for (let i = 0; i < n; i++) {
    const u0 = -w / 2 + w * i / n, u1 = u0 + w / n, hex = i % 2 ? a : b, front = d / 2 + over, back = -d / 2;
    quad(soup, at(u0, h, front), at(u1, h, front), at(u1, h + rise, 0), at(u0, h + rise, 0), hex, .3); quad(soup, at(u1, h, back), at(u0, h, back), at(u0, h + rise, 0), at(u1, h + rise, 0), hex, .22);
    const m = (u0 + u1) / 2; tri(soup, [at(u0, h, front), at(u0, h - .22, front), at(u1, h, front), at(u1, h, front), at(u0, h - .22, front), at(u1, h - .22, front), at(u0, h - .22, front), at(m, h - .42, front), at(u1, h - .22, front)], hex, .42);
    quad(soup, at(u1, 0, back), at(u0, 0, back), at(u0, h, back), at(u1, h, back), hex, .16); quad(soup, at(u0, 0, back + .02), at(u1, 0, back + .02), at(u1, h, back + .02), at(u0, h, back + .02), i % 2 ? a : b, .6);
  }
  for (const s of [-1, 1]) { const u = s * w / 2, p = [at(u, 0, -d / 2), at(u, 0, d / 2 - .5), at(u, h, d / 2 - .1), at(u, h, -d / 2)]; quad(soup, ...p, a, .34); quad(soup, ...[...p].reverse(), a, .34); tri(soup, [at(u, h, -d / 2), at(u, h, d / 2 + over), at(u, h + rise, 0), at(u, h, d / 2 + over), at(u, h, -d / 2), at(u, h + rise, 0)], b, .3); beam(soup, at(u, 0, d / 2 + .2), at(u, h, d / 2 + .2), .035, PAINT.kayu); }
  soup.add(new T.BoxGeometry(w - .2, .95, .7), b, { at: at(0, .475, d / 2 - .25), rotate: [0, turn, 0], glow: .12 }); soup.add(new T.BoxGeometry(w - .05, .06, .85), PAINT.krem, { at: at(0, .98, d / 2 - .25), rotate: [0, turn, 0], glow: .3 });
  return { lamp: at(0, h - .1, d / 2 - .5), pool: at(0, 0, d / 2 + .7) };
}

export async function build({ scene, data, keys }) {
  const R = random(11), shared = Object.fromEntries(Object.entries({ uPools: null, uPower: 0, uTime: 0, uHigh: color('#fff'), uLow: color('#fff'), uSun: color('#fff'), uSunDir: new T.Vector3(-.75, .3, -.6).normalize(), uHaze: color('#fff'), uHazeRange: new T.Vector2(38, 130), uNight: 0 }).map(([k, value]) => [k, { value }]));
  const pools = [], lights = [], still = new Soup(), sides = T.DoubleSide;
  const names = data.couple.map(p => p.name);

  // --- sky, far hills
  const sky = new T.Mesh(new T.SphereGeometry(380, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: shared, vertexShader: `varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `${glsl.noise}uniform float uNight,uTime;varying vec3 d;float s(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}void main(){vec3 e=normalize(d);float h=max(0.,e.y),west=pow(max(0.,dot(normalize(e.xz),normalize(vec2(-.75,-.6)))*.5+.5),1.6);
vec3 dusk=mix(mix(vec3(.95,.36,.16),vec3(.5,.2,.28),1.-west),vec3(.2,.17,.38),smoothstep(0.,.3,h));dusk=mix(dusk,vec3(.035,.07,.22),smoothstep(.2,.75,h));vec3 night=mix(vec3(.05,.09,.2),vec3(.008,.02,.075),smoothstep(0.,.6,h));
float cloud=smoothstep(.45,.85,s(vec2(atan(e.x,e.z)*5.,e.y*17.))*.6+s(vec2(atan(e.x,e.z)*13.,e.y*42.))*.4)*smoothstep(.02,.1,h)*smoothstep(.5,.16,h);dusk+=vec3(.3,.1,.05)*cloud*west;vec3 c=mix(dusk,night,uNight);
vec2 g=vec2(atan(e.x,e.z)*70.,e.y*82.);float star=step(.972,hash(floor(g)))*smoothstep(.32,.05,length(fract(g)-.5));c+=star*vec3(.8,.85,1.)*smoothstep(.12,.4,h)*uNight*(.6+.4*sin(uTime*1.7+hash(floor(g)+3.)*40.));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); sky.frustumCulled = false; scene.add(sky);
  { const hills = new Soup(); for (const [far, high, seed, hex] of [[250, 30, 1, '#3a4a78'], [190, 15, 5, '#2b3a5c']]) for (let i = 0; i < 120; i++) { const at = j => { const a = j / 120 * Math.PI * 2; return [Math.sin(a) * far, high * (.45 + .3 * Math.sin(a * 5 + seed) + .16 * Math.sin(a * 13 + seed * 2) + .07 * Math.sin(a * 31)), Math.cos(a) * far]; }, a = at(i), b = at(i + 1); quad(hills, [b[0], -4, b[2]], [a[0], -4, a[2]], a, b, hex); } const m = new T.Mesh(finish(hills), new T.ShaderMaterial({ vertexColors: true, side: sides, uniforms: shared, vertexShader: 'varying vec3 c;varying float y;void main(){c=color;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uHaze;uniform float uNight;varying vec3 c;varying float y;void main(){gl_FragColor=vec4(mix(c*mix(vec3(.75),vec3(.16,.24,.42),uNight),uHaze,.6*exp(-max(0.,y)*.1)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); m.frustumCulled = false; scene.add(m); }

  // --- ground: trodden earth down the middle, grass on both sides
  { const g = new T.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), n = g.attributes.position.count; g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(.9), 3)); g.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(n), 1));
    const m = new T.Mesh(g, paint(shared, { edit: `{float d=abs(vWorld.x+.5*sin(vWorld.z*.25))-(3.1+1.1*soft(vWorld.xz*.5));vec2 k=(vWorld.xz-vec2(${CAROUSEL.x}.,${CAROUSEL.z}.));d=min(d,length(k)-7.4-soft(vWorld.xz*.7));d=min(d,length(vWorld.xz-vec2(0.,1.))-6.5-soft(vWorld.xz*.6));float earth=smoothstep(.5,-.5,d+.7*(soft(vWorld.xz*3.)-.5));vec3 grass=mix(vec3(.045,.11,.05),vec3(.09,.17,.06),soft(vWorld.xz*1.7));grass*=.75+.5*soft(vWorld.xz*vec2(14.,9.));vec3 soil=mix(vec3(.26,.155,.095),vec3(.36,.225,.14),soft(vWorld.xz*1.1));soil*=.86+.2*soft(vWorld.xz*9.);vec2 cell=floor(vWorld.xz*9.);float bits=step(.975,hash(cell))*smoothstep(.34,.2,length(fract(vWorld.xz*9.)-.5));soil=mix(soil,vec3(.5,.35,.25),bits*.45);base=mix(grass,soil,earth);}` })); m.position.y = 0; scene.add(m); }

  // --- the gate
  const gate = new Soup(); for (const s of [-1, 1]) { const x = s * 2.15; for (let i = 0; i < 8; i++) box(gate, x, .3 + i * .5, GATE, .62, .5, .62, i % 2 ? PAINT.krem : PAINT.merah, { glow: .05 }); box(gate, x, 0, GATE, .86, .3, .86, PAINT.tosca); box(gate, x, 4.3, GATE, .84, .14, .84, PAINT.kuning, { glow: .1 }); gate.add(new T.CylinderGeometry(0, .42, .9, 8), PAINT.tosca, { at: [x, 4.88, GATE], glow: .06 }); gate.add(new T.SphereGeometry(.12, 10, 8), PAINT.kuning, { at: [x, 5.4, GATE], glow: 1 }); }
  const arc = (r, a) => [Math.sin(a) * r, 3.05 + Math.cos(a) * r * .78, 0]; for (let i = 0; i < 28; i++) { const a0 = -1.24 + 2.48 * i / 28, a1 = a0 + 2.48 / 28, p = [arc(1.98, a0), arc(1.98, a1), arc(2.75, a1), arc(2.75, a0)].map(q => [q[0], q[1], GATE + .1]); quad(gate, ...p, PAINT.merah, .16); quad(gate, ...[...p].reverse().map(q => [q[0], q[1], GATE - .1]), PAINT.merah, .16); }
  scene.add(new T.Mesh(finish(gate), paint(shared)));
  { const l = []; for (const r of [2.0, 2.74]) for (let i = 0; i <= 30; i++) { const p = arc(r, -1.24 + 2.48 * i / 30); l.push({ p: [p[0], p[1], GATE + .16], f: i / 6 + (r > 2.5 ? .5 : 0) }); } for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (const e of [-1, 1]) l.push({ p: [s * 2.15 + e * .31, .5 + i * .45, GATE + .34], f: i / 4, c: '#ffd58a' }); lights.push(bulbs(l, shared, { size: .4, run: .7 })); pools.push({ x: 0, z: GATE + 1, r: 6, c: '#ffb056', k: .75 }); }
  // names, painted like the cloth sign of a street stall
  { const W = 1400, H = 560, [c, g] = canvas(W, H), text = (s, y, px, hue) => { let z = px; g.font = `${z}px "Chango", "Arial Black"`; const w = g.measureText(s).width; if (w > W * .9) { z *= W * .9 / w; g.font = `${z}px "Chango", "Arial Black"`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (let i = 14; i > 0; i--) { g.fillStyle = '#7d1420'; g.fillText(s, W / 2 + i, y + i); } g.lineWidth = z * .16; g.strokeStyle = '#fff3d6'; g.strokeText(s, W / 2, y); g.lineWidth = z * .05; g.strokeStyle = '#1b2d5a'; g.strokeText(s, W / 2, y); g.fillStyle = hue; g.fillText(s, W / 2, y); };
    await document.fonts.load('40px Chango').catch(() => null); g.fillStyle = '#fff'; g.clearRect(0, 0, W, H); text(names[0], 135, 230, '#f9bb2d'); text(`& ${names[1]}`, 395, 230, '#36b3a8');
    const t = canvasTexture(c, { anisotropy: 8 }), p = new T.PlaneGeometry(4, 1.6), n = p.attributes.position.count; p.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(.97), 3)); p.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(n).fill(.42), 1)); const m = new T.Mesh(p, paint(shared, { map: t, cut: true })); m.position.set(0, 4.35, GATE + .3); scene.add(m); }

  // --- the wheel: a turning frame, cabins that stay level behind it, and its legs
  const frame = new Soup(); for (const [r, t] of [[RADIUS, .085], [RADIUS * .66, .055], [RADIUS * .3, .05]]) frame.add(new T.TorusGeometry(r, t, 6, 96), PAINT.besi, { glow: .03 }); frame.add(new T.CylinderGeometry(.62, .62, .5, 24).rotateX(Math.PI / 2), PAINT.merah, { glow: .2 }); frame.add(new T.CylinderGeometry(.36, .36, .62, 24).rotateX(Math.PI / 2), PAINT.kuning, { glow: .5 });
  const bulbsOnWheel = []; for (let i = 0; i < CABINS; i++) { const a = i * STEP, at = (r, b = a) => [Math.sin(b) * r, -Math.cos(b) * r, 0], hue = i % 2 ? PAINT.krem : PAINT.jingga; for (const s of [-1, 1]) beam(frame, at(.5, a + s * .5), at(RADIUS), .038, hue); beam(frame, at(RADIUS * .66, a), at(RADIUS, a + STEP / 2), .026, PAINT.besi); beam(frame, at(RADIUS * .66, a), at(RADIUS, a - STEP / 2), .026, PAINT.besi); beam(frame, at(RADIUS), [...at(RADIUS).slice(0, 2), HANG], .07, PAINT.merah);
    for (const z of [.16, -.16]) { for (let k = 1; k < 9; k++) bulbsOnWheel.push({ p: [...at(.7 + k * .76).slice(0, 2), z], c: ['#ff5f4a', '#ffd25a', '#4fe0cf'][i % 3], f: k / 9, k: .95 }); for (let k = 0; k < 8; k++) bulbsOnWheel.push({ p: [...at(RADIUS + .06, a + STEP * k / 8).slice(0, 2), z], c: '#ffd48a', f: (i * 8 + k) / 8, k: .9 }); for (let k = 0; k < 4; k++) bulbsOnWheel.push({ p: [...at(RADIUS * .66, a + STEP * k / 4).slice(0, 2), z], c: '#ff9a4a', f: -(i * 4 + k) / 4, k: .75 }); } }
  const wheel = new T.Group(); wheel.position.set(0, HUB, 0); wheel.add(new T.Mesh(finish(frame), paint(shared)), bulbs(bulbsOnWheel, shared, { size: .52, run: .62 })); scene.add(wheel); pools.push({ x: 0, z: 1, r: 13, c: '#ff9a4c', k: .62 }, { x: 0, z: -3, r: 7, c: '#ffd08a', k: .5 });
  const legs = new Soup(); for (const s of [-1, 1]) { for (const z of [.55, -.42]) beam(legs, [s * 5.2, 0, z * 2.2], [0, HUB, z], .13, PAINT.merah); beam(legs, [s * 5.2, .05, 1.21], [s * 5.2, .05, -.92], .1, PAINT.merah); } beam(legs, [0, HUB, .7], [0, HUB, -.6], .2, PAINT.kuning); box(legs, 0, 0, .8, 5.4, .22, 4.4, PAINT.kayu); box(legs, 0, 0, 3.3, 2.6, .11, .6, PAINT.kayu); for (const s of [-1, 1]) { beam(legs, [s * 2.6, .2, 2.9], [s * 2.6, 1.15, 2.9], .035, PAINT.krem); beam(legs, [s * 2.6, 1.15, 2.9], [s * 1.2, 1.15, 2.9], .035, PAINT.krem); beam(legs, [s * 1.2, .2, 2.9], [s * 1.2, 1.15, 2.9], .035, PAINT.krem); } scene.add(new T.Mesh(finish(legs), paint(shared)));
  const cabin = new Soup(), CW = 1.9, CD = 1.5, FLOOR = -DROP; { box(cabin, 0, FLOOR, 0, CW, .1, CD, PAINT.kayu); for (const s of [-1, 1]) { box(cabin, 0, FLOOR + .1, s * CD / 2, CW, .62, .05, '#ffffff', { glow: .1 }); box(cabin, 0, FLOOR + .72, s * CD / 2, CW + .06, .06, .08, PAINT.krem, { glow: .2 }); box(cabin, s * CW / 2, FLOOR + .1, 0, .05, .72, CD, '#ffffff', { glow: .1 }); box(cabin, s * CW / 2, FLOOR + .82, 0, .09, .07, CD + .06, PAINT.krem, { glow: .2 }); for (const e of [-1, 1]) beam(cabin, [s * CW / 2, FLOOR + .8, e * CD / 2], [s * CW / 2, -.42, e * CD / 2], .03, PAINT.krem, .1); box(cabin, s * .62, FLOOR + .1, 0, .4, .36, CD - .1, PAINT.kayu); }
    const n = 24, hw = CW / 2 + .16, hd = CD / 2 + .16; for (let i = 0; i < n; i++) { const p = j => { const a = j / n * Math.PI * 2 + Math.PI / n, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c), Math.abs(s)) ** .72; return [c * k * hw, -.42, s * k * hd]; }, a = p(i), b = p(i + 1), hex = i % 2 ? '#ffffff' : PAINT.krem; tri(cabin, [b, a, [0, .02, 0]], hex, .2); tri(cabin, [a, b, [(a[0] + b[0]) / 2, -.55, (a[2] + b[2]) / 2], b, a, [(a[0] + b[0]) / 2, -.55, (a[2] + b[2]) / 2]], hex, .5); } cabin.add(new T.SphereGeometry(.09, 10, 8), PAINT.kuning, { at: [0, .06, 0], glow: .8 }); }
  const cabins = new T.InstancedMesh(finish(cabin), paint(shared, { side: sides }), CABINS), hues = ['merah', 'tosca', 'kuning', 'biru', 'jambu', 'jingga'].map(k => color(PAINT[k])); for (let i = 0; i < CABINS; i++) cabins.setColorAt(i, hues[i % 6]); cabins.frustumCulled = false; scene.add(cabins);
  const cabinLights = bulbs(Array.from({ length: CABINS }, () => ({ p: [0, 0, 0], c: '#ffcf87', k: 1.2 })), shared, { size: .8 }); scene.add(cabinLights);
  const place = new T.Matrix4(); const turnWheel = (angle, first = 0) => { wheel.rotation.z = angle; const L = cabinLights.geometry.attributes.at; for (let i = 0; i < CABINS; i++) { const a = i * STEP + angle, x = Math.sin(a) * RADIUS, y = HUB - Math.cos(a) * RADIUS; cabins.setMatrixAt(i, place.makeTranslation(x, y, HANG)); L.setXYZ(i, x, y - .72, HANG); } cabins.instanceMatrix.needsUpdate = L.needsUpdate = true; doors.forEach((door, i) => { const a = i * STEP + angle - first; door.position.set(Math.sin(a) * RADIUS, HUB - Math.cos(a) * RADIUS - DROP + .16, HANG + CD / 2 + .06); }); };

  // The two cabins that greet the guest carry the portraits on their doors.
  const pictures = [], doors = [0, 1].map(i => { const person = data.couple[i], w = 1.12, h = 1.42, shape = (g, up = 0) => { const a = w / 2 + g, top = h - w / 2, l = [[-a, -g], [a, -g]]; for (let k = 0; k <= 16; k++) { const t = k / 16 * Math.PI; l.push([Math.cos(t) * a, top + Math.sin(t) * a]); } return new T.ShapeGeometry(archShape(l)).translate(0, 0, up); }, rim = new Soup().add(shape(.13), PAINT.kuning, { glow: .5 }).add(shape(.07, .008), PAINT.krem, { glow: .5 }), door = new T.Group(), photo = new T.Mesh(shape(0, .016), photoMaterial(shared, { warm: '#fff1e0', idle: '#e8b98a' }));
    door.add(new T.Mesh(finish(rim), paint(shared)), photo); scene.add(door); photo.userData.load = () => loadPhoto(photo, { x: -w / 2, y: 0, w, h }, data.sections.couplePhoto === false ? '' : person.portrait?.src, person.portrait); pictures.push(photo); return door; });

  // --- stalls on both sides of the lane
  const pairs = [['merah', 'krem'], ['tosca', 'krem'], ['biru', 'kuning'], ['jambu', 'krem'], ['jingga', 'krem'], ['kuning', 'merah']], stalls = [], counters = [];
  const addStall = (x, z, turn, i, o = {}) => { const [a, b] = pairs[i % 6].map(k => PAINT[k]), t = tent(still, { x, z, turn, a, b, ...o }); stalls.push([x, z]); lights.push({ p: t.lamp, c: '#ffd596', k: 1.6 }); pools.push({ x: t.pool[0], z: t.pool[2], r: 4.4, c: ['#ffb45e', '#ffc774', '#ffcf80', '#ffa07a', '#ffb050', '#ffd070'][i % 6], k: .85 }); };
  let n = 0; for (const z of [12.5, 8]) for (const s of [-1, 1]) addStall(s * 6.1, z, -s * Math.PI / 2, n++);
  for (const z of [-9.5, -13.6, -17.7]) addStall(6, z, -Math.PI / 2, n++); addStall(-6, -8.6, Math.PI / 2, n++);
  for (const [x, z, t] of [[-9.4, -24, 1.35], [-9.6, -28.8, 1.6], [9.4, -23.6, -1.35], [9.7, -28.4, -1.6], [-8.8, -33, 1.95], [8.8, -32.6, -1.95]]) addStall(x, z, t, n++);
  for (const z of [-41, -45.2, -49.4, -53.6, -57.8]) { addStall(-5.6, z, Math.PI / 2, n++); if (Math.abs(z - PRIZES.z) > 3 && z !== -41) addStall(5.6, z, -Math.PI / 2, n++); }
  addStall(BOOTH.x + 1.6, BOOTH.z, -Math.PI / 2, 0, { w: 2.6, h: 2.4 }); addStall(PRIZES.x + 1.7, PRIZES.z, -Math.PI / 2, 2, { w: 4.2, h: 2.5 });
  for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; addStall(s * (13 + R() * 8), -8 - i * 3.6 - R() * 2, s > 0 ? -Math.PI / 2 : Math.PI / 2, n++); }

  // --- the outdoor cinema
  { const { x, z, turn } = SCREEN, c = Math.cos(turn), s = Math.sin(turn), at = (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c]; for (const u of [-2.9, 2.9]) beam(still, at(u, 0, 0), at(u, 5.6, 0), .07, PAINT.kayu); beam(still, at(-2.9, 5.5, 0), at(2.9, 5.5, 0), .06, PAINT.kayu); beam(still, at(-2.9, 1.6, 0), at(2.9, 1.6, 0), .05, PAINT.kayu); for (const u of [-2.9, 2.9]) for (const v of [-1.6, 1.6]) beam(still, at(u, 5.4, 0), at(u, 0, v), .015, PAINT.krem); quad(still, at(-2.75, 1.7, .02), at(2.75, 1.7, .02), at(2.75, 5.4, .02), at(-2.75, 5.4, .02), '#f4ead6', .62); quad(still, at(2.75, 1.7, -.02), at(-2.75, 1.7, -.02), at(-2.75, 5.4, -.02), at(2.75, 5.4, -.02), '#c9bda6', .2); const p = at(0, 0, 2.6); pools.push({ x: p[0], z: p[2], r: 5, c: '#cfe0ff', k: .5 }); }

  // --- the carousel
  const { x: cx, z: cz, r: cr } = CAROUSEL, ride = new Soup(), roof = 4.1, seg = 24; ride.add(new T.CylinderGeometry(cr + .15, cr + .3, .34, 48), PAINT.merah, { at: [0, .17, 0], glow: .05 }); ride.add(new T.CylinderGeometry(cr + .02, cr + .02, .06, 48), '#c98a4e', { at: [0, .37, 0], glow: .12 }); ride.add(new T.CylinderGeometry(1.05, 1.15, 3.6, 12), PAINT.krem, { at: [0, 2.2, 0], glow: .35 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; ride.add(new T.PlaneGeometry(.42, 2.6), i % 2 ? PAINT.tosca : PAINT.kuning, { at: [Math.sin(a) * 1.14, 2.2, Math.cos(a) * 1.14], rotate: [0, a, 0], glow: .4 }); }
  const rideLights = []; for (let i = 0; i < seg; i++) { const at = (j, r, y) => { const a = j / seg * 6.2832; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, hex = i % 2 ? PAINT.merah : PAINT.krem, e = cr + .45, m = i + .5; quad(ride, at(i, e, roof), at(i + 1, e, roof), at(i + 1, .5, roof + 1.7), at(i, .5, roof + 1.7), hex, .3); quad(ride, at(i + 1, e, roof), at(i, e, roof), at(i, .5, roof + .25), at(i + 1, .5, roof + .25), i % 2 ? PAINT.kuning : PAINT.krem, .55); quad(ride, at(i, e, roof - .5), at(i + 1, e, roof - .5), at(i + 1, e, roof + .08), at(i, e, roof + .08), i % 2 ? PAINT.tosca : PAINT.biru, .34); tri(ride, [at(i, e, roof - .5), at(m, e, roof - .78), at(i + 1, e, roof - .5)], i % 2 ? PAINT.kuning : PAINT.krem, .5); for (const [y, k] of [[roof - .5, 0], [roof + .08, .5]]) for (const h of [0, .5]) rideLights.push({ p: at(i + h, e + .05, y), f: (i + h) / 3 + k, c: '#ffd284' }); for (let k = 1; k < 5; k++) if (i % 2) rideLights.push({ p: at(i, e * (1 - k * .19), roof + 1.7 * k * .2 + .06), f: k / 4, c: '#ff8a5a' }); }
  ride.add(new T.CylinderGeometry(0, .55, .8, 12), PAINT.kuning, { at: [0, roof + 2.05, 0], glow: .4 }); ride.add(new T.SphereGeometry(.2, 12, 10), PAINT.merah, { at: [0, roof + 2.55, 0], glow: .7 });
  const carousel = new T.Group(); carousel.position.set(cx, 0, cz); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * 6.2832; for (const r of [cr - .5]) { beam(ride, [Math.sin(a) * r, .4, Math.cos(a) * r], [Math.sin(a) * r, roof - .1, Math.cos(a) * r], .035, PAINT.kuning, .3); ride.add(pill(.26, .8).rotateX(Math.PI / 2), hexAt(i), { at: [Math.sin(a) * r, 1.45, Math.cos(a) * r], rotate: [0, a + Math.PI / 2, 0], glow: .25 }); } }
  function hexAt(i) { return Object.values(PAINT)[i % 7]; }
  carousel.add(new T.Mesh(finish(ride), paint(shared, { side: sides })), bulbs(rideLights, shared, { size: .42, run: .6 })); scene.add(carousel); pools.push({ x: cx, z: cz, r: 10.5, c: '#ffb765', k: .8 }, { x: cx, z: cz + 5, r: 5, c: '#ffd89a', k: .4 });
  // photo boards ride between the horses
  const boards = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832, s = new Soup(); s.add(new T.BoxGeometry(1.52, 2.02, .07), PAINT.kuning, { glow: .35 }); const m = new T.Mesh(finish(s), paint(shared)), g = data.gallery[i], photo = new T.Mesh(new T.PlaneGeometry(1.36, 1.86), photoMaterial(shared, { warm: '#fff4e4', idle: '#e8b98a' })); photo.position.z = .045; m.add(photo); photo.userData.load = () => loadPhoto(photo, { x: -.68, y: -.93, w: 1.36, h: 1.86 }, data.sections.gallery === false ? '' : g?.src, { x: 50, y: 50, zoom: 1 }); pictures.push(photo); m.position.set(Math.sin(a) * (cr - .25), 1.95, Math.cos(a) * (cr - .25)); m.rotation.y = a; carousel.add(m); boards.push(m); }

  // --- strings of bulbs over the lane; every wish lights one more lantern
  const wires = new Soup(), string = (a, b, sag, count, hue) => { let last = null; for (let i = 0; i <= count; i++) { const t = i / count, p = [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)]; if (last) beam(wires, last, p, .01, '#3a2a22'); last = p; if (i && i < count) lights.push({ p: [p[0], p[1] - .09, p[2]], c: Array.isArray(hue) ? hue[i % hue.length] : hue, k: .8 }); } }, mast = (x, z, h = 4.6) => { beam(wires, [x, 0, z], [x, h, z], .06, PAINT.kayu); return [x, h, z]; };
  const warm = ['#ffc670', '#ffb052', '#ffd894']; for (const [z0, z1] of [[17.5, 14.2], [14.2, 10.6], [10.6, 6.6], [-6.4, -11.4], [-11.4, -16], [-16, -20]]) { string(mast(-3.7, z0), mast(3.7, z1), .75, 13, warm); string([3.7, 4.6, z0], [-3.7, 4.6, z1], .75, 13, warm); }
  const waiting = []; for (let i = 0; i < 8; i++) { const z = -39 - i * 2.7, a = mast(-3.4, z, 5), b = mast(3.4, z - 1.2, 5); string(a, b, .7, 9, '#ffbf6b'); for (let k = 0; k < 7; k++) { const t = (k + 1) / 8, x = mix(a[0], b[0], t), y = 5 - .7 * 4 * t * (1 - t); waiting.push([x, y - .42, mix(a[2], b[2], t)]); } }
  waiting.sort((a, b) => Math.abs(a[2] + 48.5) - Math.abs(b[2] + 48.5) + (Math.abs(a[0]) - Math.abs(b[0])) * .01);
  const lantern = new Soup().add(new T.SphereGeometry(.2, 12, 9).scale(1, 1.15, 1), '#ffffff', { glow: .9 }).add(new T.CylinderGeometry(.07, .07, .05, 10), PAINT.kuning, { at: [0, .24, 0], glow: .4 }).add(new T.CylinderGeometry(.07, .07, .05, 10), PAINT.kuning, { at: [0, -.24, 0], glow: .4 }), lanternHues = [PAINT.merah, PAINT.kuning, PAINT.jingga, PAINT.jambu, PAINT.tosca].map(color);
  const lanterns = instances(finish(lantern), paint(shared), waiting, (o, p) => o.position.set(...p)); waiting.forEach((_, i) => lanterns.setColorAt(i, lanternHues[(i * 7) % 5])); scene.add(lanterns); const lanternGlow = bulbs(waiting.map((p, i) => ({ p, c: '#' + lanternHues[(i * 7) % 5].getHexString(), k: 1.7 })), shared, { size: .9 }); scene.add(lanternGlow); for (let i = 0; i < 6; i++) pools.push({ x: 0, z: -41 - i * 3.6, r: 4.6, c: '#ffab5c', k: .6 });

  for (let i = 0; i < 150; i++) { const a = R() * 6.2832, far = 62 + R() * R() * 90; lights.push({ p: [Math.sin(a) * far, .8 + R() * 2.2, -30 + Math.cos(a) * far], c: ['#ffbf73', '#ffd9a0', '#ff9f5a', '#cfe6ff'][i % 4], k: .45 + R() * .4 }); }

  // --- people for now: simple figures that show how full the fair is
  { const g = finish(new Soup().add(pill(.2, .75), '#ffffff', { at: [0, .62, 0] }).add(new T.SphereGeometry(.145, 12, 10), '#c98f66', { at: [0, 1.38, 0] }).add(new T.SphereGeometry(.155, 12, 10).scale(1, .9, 1), '#2a1c18', { at: [0, 1.42, -.03] })), spots = []; for (let i = 0; i < 90; i++) { const z = 16 - i * .84 - R(), s = R() < .5 ? -1 : 1, near = Math.hypot(cx, z - cz) < 7.5; const x = s * (near ? 6.2 + R() * 1.2 : 2.2 + R() * 1.7); if (z < 4 && z > -6 || CLEAR.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue; spots.push([x, z, R() * 6.28, .82 + R() * .26]); } const m = instances(g, paint(shared), spots, (o, p) => { o.position.set(p[0], 0, p[1]); o.rotation.y = p[2]; o.scale.setScalar(p[3]); }); spots.forEach((_, i) => m.setColorAt(i, color(['#c8483a', '#2f6f8f', '#e0a23a', '#5a8a5c', '#d98a9a', '#eadfc8', '#3a4a78'][i % 7]))); scene.add(m); }

  scene.add(new T.Mesh(finish(still), paint(shared, { side: sides })), new T.Mesh(finish(wires), paint(shared))); const loose = lights.filter(l => !l.isMesh); scene.add(...lights.filter(l => l.isMesh), bulbs(loose, shared, { size: .5 })); shared.uPools.value = poolMap(pools);

  // --- the way: gate, wheel, cinema, carousel, booth, lanterns, prizes, and one look back
  const seat = a => [Math.sin(a) * RADIUS, HUB - Math.cos(a) * RADIUS - .74, HANG - .12], view = (a, down, side = 0) => { const p = seat(a); return [p[0] + side, p[1] + down, p[2] - 10]; }, more = Math.max(1, data.events.length - 1), last = Math.max(1, Math.min(6, data.gallery.length));
  const UP = [.55, 1.05, 1.5, 2, 2.45], arcUp = UP.map(a => ({ p: seat(-a) })), down = i => Math.PI + .72 + i * .62 / more, eye = 1.62;
  const rail = [
    { stop: 'sampul', p: [0, 2.15, 32.4], look: [0, 4.6, 21], drift: 0, shift: .2 }, { p: [0, 1.8, 24] },
    { stop: 'salam', p: [0, eye, 17.6], look: [0, 6, 0], drift: 1.2, shift: .7 }, { p: [0, eye, 11] },
    { stop: 'mempelai-0', p: [0, 1.75, 5.2], look: [0, 1.75, -1], drift: .3, shift: .5 }, { stop: 'mempelai-1', p: [0, 1.75, 5.0], look: [0, 1.75, -1], drift: .3, shift: .5 }, { p: [0, 1.95, 2] }, { p: seat(0), board: true }, { p: seat(-.25) }, { p: seat(-.6) }, { p: seat(-1.05) },
    { stop: 'acara-0', gaze: 0, p: seat(-1.5), look: view(-1.5, -1.6, -1.2), drift: 0, shift: .7 }, { p: seat(-1.95) }, { p: seat(-2.4) }, { p: seat(-2.8) },
    { stop: 'hitung', gaze: 0, p: seat(-Math.PI), look: view(Math.PI, -3.6), drift: 0, shift: .7 }, { p: seat(-3.5) },
    ...Array.from({ length: more }, (_, i) => ({ stop: `acara-${i + 1}`, gaze: 0, p: seat(-(Math.PI + .95 + i * .5)), look: view(-(Math.PI + .95 + i * .5), -2.4, 1), drift: 0, shift: .7 })), ...[4.75, 5.2, 5.65, 6].filter(a => a > Math.PI + 1.2 + (more - 1) * .5).map(a => ({ p: seat(-a) })), { p: seat(-Math.PI * 2), leave: true }, { p: [0, eye, -4.6] },
    { stop: 'cerita', gaze: .74, p: [-.6, eye, -10.4], look: [SCREEN.x + .4, 3.4, SCREEN.z], drift: .5, shift: .6 }, { p: [0, eye, -15.6] },
    ...Array.from({ length: last }, (_, i) => ({ stop: `galeri-${i}`, p: [0, 1.85, -18.6 - i * .02], look: [0, 1.95, cz], drift: .2, shift: .62 })), { p: [2.6, eye, -20] }, { p: [5.9, eye, -25] }, { p: [5.6, eye, -30.6] }, { p: [2, eye, -34.4] },
    { stop: 'hadir', p: [.3, eye, BOOTH.z], look: [BOOTH.x, eye, BOOTH.z], drift: .3, shift: .7 }, { p: [0, eye, -39] },
    { stop: 'ucapan', p: [0, eye, -41.4], look: [0, 3.4, -56], drift: 1, shift: .8 }, { p: [0, eye, -48] },
    { stop: 'hadiah', p: [.2, eye, PRIZES.z], look: [PRIZES.x, eye, PRIZES.z], drift: .3, shift: .7 }, { p: [.4, eye, -57.4] },
    { stop: 'penutup', p: [0, 2.9, -62.5], look: [0, 8.2, 0], drift: 0, shift: .55 },
  ];
  const nights = keys.map(key => HOUR[key] ?? (key.startsWith('acara-') ? .86 : 1)); let angle = .9, first = 0, off = 0, was = 'wait', spin = 0, shown = 0, wanted = 12, wish = 0; const state = { night: 0 };
  const stopAt = key => keys.indexOf(key);
  turnWheel(angle);
  return {
    rail, state, openSeconds: 4.2,
    setWishes(count) { wanted = Math.min(waiting.length, 12 + count); if (!wish) wish = wanted; },
    simplify() {},
    update({ dt, time, value, opening, opened, camera, reduced }) {
      sky.position.copy(camera.position); shared.uTime.value = reduced ? 0 : time; const i = Math.min(nights.length - 1, Math.floor(value)), night = mix(nights[i], nights[Math.min(nights.length - 1, i + 1)], smooth(0, 1, value - i)), glow = opened ? smooth(.02, .92, opening) : 0; state.night = shared.uNight.value = night;
      shared.uPower.value = mix(.17, 1.05, glow); shared.uHigh.value.setRGB(.42, .37, .56).lerp(color('#2b3f74'), night); shared.uLow.value.setRGB(.3, .17, .17).lerp(color('#141b38'), night); shared.uSun.value.setRGB(.95, .4, .2).multiplyScalar((1 - night) ** 1.5 * .8); shared.uHaze.value.setRGB(.42, .2, .23).lerp(color('#13214a'), night);
      // The wheel waits with one portrait, then the other, then an empty cabin. While the guest rides it
      // follows their own seat; after that it turns lazily. `first` is where the first portrait hangs.
      const a0 = stopAt('mempelai-0'), a1 = stopAt('mempelai-1'), { x, y, z } = camera.position, riding = z < 1.2 && z > HANG - 1 && value > a1;
      if (riding) { const here = Math.atan2(x, HUB - .74 - y), near = Math.round((angle - here) / STEP) * STEP; off = (was === 'ride' ? off : angle - here - near) * Math.exp(-dt * 5); angle = here + near + off; first = near + 2 * STEP; was = 'ride'; }
      else if (value < a1 + .9) { const pose = value < 1 ? .9 * (1 - smooth(0, 1, value)) : -STEP * smooth(0, 1, value - a0) - STEP * smooth(4.9, 2.4, z); if (was === 'free') first = Math.round((angle - pose) / STEP) * STEP; angle += (first + pose - angle) * (reduced || !opened ? 1 : Math.min(1, dt * 6)); was = 'wait'; spin = 0; }
      else { was = 'free'; if (!reduced) { spin += (-.16 - spin) * Math.min(1, dt * .6); angle += spin * dt; } }
      turnWheel(angle, first);
      // The carousel brings one photo to the front for every stop.
      const g0 = stopAt('galeri-0'), inside = g0 >= 0 && value > g0 - 1 && value < g0 + last; if (inside) { const at = clamp(value - g0, 0, last - 1), f = Math.floor(at), want = -(f + smooth(0, 1, at - f)) * Math.PI / 3, base = Math.round((carousel.rotation.y - want) / 6.28319) * 6.28319; carousel.rotation.y += (want + base - carousel.rotation.y) * Math.min(1, dt * 4); } else if (!reduced) carousel.rotation.y -= dt * .22;
      for (const p of pictures) { const { load, fade } = p.userData; if (load && opened) { p.userData.load = null; load(); } const u = p.material.uniforms.ready; if (fade && u.value < 1) u.value = Math.min(1, u.value + dt * 2); }
      if (Math.abs(shown - wanted) > .01) shown += Math.min(dt * 6, wanted - shown); lanternGlow.geometry.instanceCount = Math.floor(shown); lanterns.count = Math.floor(shown);
      return false;
    },
  };
}
