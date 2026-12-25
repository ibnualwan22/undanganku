import { T, clamp, mix, smooth, color, litMaterial, kitMeshes, zoneGeometry, lightTexture, glowPoints, canvas, canvasTexture, glsl } from './scene-engine.js';
import { buildCity, PAINT, STAIR, UPPER, RUG, PALMS, POOLS, PORTRAITS, GALLERY, STRINGS } from './scene-karpet-city.js';
import { Soup, lathe, instances, palms, arch, archShape, offsetOutline, photoMaterial, loadPhoto, lettering } from './scene-parts.js';
import { weave, rollProfile, WIDE, FIELD, KNOTS, YARN } from './scene-rug.js';
import { random } from './scene-kit.js';
import { coupleArabic } from './arabic.js';
import { hoursFor } from './day-hours.js';

const rugAt = (y, z) => RUG.start - z + y - .03, LENGTH = rugAt(UPPER + .03, RUG.end), STEPS_FROM = rugAt(.03, STAIR.z + .03), STEPS_TO = STEPS_FROM + STAIR.steps * (STAIR.rise + STAIR.run);

// Light through the day. `sun` is a direction towards the light.
const DAY = [
  { h: 6, sun: [-.85, .4, .75], glow: '#ffc79a', power: 2.7, high: '#e2a08c', low: '#5a1f1c', top: '#e98a78', rim: '#ffd0a8', lamp: .25, stars: 0 },
  { h: 9, sun: [-.52, .92, .85], glow: '#fff0d8', power: 3.7, high: '#c78f80', low: '#5e1f19', top: '#ec8b75', rim: '#fbc4a4', lamp: .24, stars: 0 },
  { h: 13.5, sun: [.3, 1.05, .7], glow: '#fff2de', power: 3.7, high: '#c99283', low: '#5e1f19', top: '#ea846f', rim: '#fac0a2', lamp: .24, stars: 0 },
  { h: 16.4, sun: [.95, .52, .7], glow: '#ffbd7c', power: 3.6, high: '#bd7966', low: '#561614', top: '#dd6552', rim: '#ffb67f', lamp: .34, stars: 0 },
  { h: 17.7, sun: [1, .2, .45], glow: '#ff7f4e', power: 2.3, high: '#994c4a', low: '#451015', top: '#a93443', rim: '#ff8d5c', lamp: .55, stars: .05 },
  { h: 18.5, sun: [1, .12, .3], glow: '#e0586a', power: 0, high: '#5c2a3c', low: '#2a0a12', top: '#4b1230', rim: '#c8434a', lamp: 1, stars: .45 },
  { h: 20, sun: [.42, .7, .62], glow: '#9d7fc0', power: .62, high: '#351a30', low: '#16060d', top: '#1d0716', rim: '#5c1526', lamp: .95, stars: 1 },
  { h: 24, sun: [.42, .7, .62], glow: '#9d7fc0', power: .62, high: '#351a30', low: '#16060d', top: '#1d0716', rim: '#5c1526', lamp: .95, stars: 1 },
].map(k => ({ ...k, sun: new T.Vector3(...k.sun).normalize(), glow: color(k.glow), high: color(k.high), low: color(k.low), top: color(k.top), rim: color(k.rim) }));

export async function build({ scene, renderer, data, keys }) {
  const names = coupleArabic(data.couple), latin = data.couple.map(p => p.name);
  const [light] = await Promise.all([lightTexture('/assets/scenes/karpet-light.webp'), ...['900 40px Kufam', '400 40px Lalezar', '400 40px Rakkas'].map(f => document.fonts.load(f, 'سلمى Salma').catch(() => null))]);
  const shared = Object.fromEntries(Object.entries({ uLight: light, uSkyHigh: color('#fff'), uSkyLow: color('#fff'), uLampColor: color('#ffbc88'), uLampPower: 0, uHaze: color('#fff'), uHazeRange: new T.Vector2(26, 150), uTime: 0 }).map(([k, value]) => [k, { value }]));
  const kit = buildCity(), spots = kit.lamps, sun = new T.DirectionalLight('#fff', 3), R = random(12);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.radius = 2.2; Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 }); scene.add(sun, sun.target);

  // --- the town
  const plaster = litMaterial(shared, { baked: true, edit: `float grain=hash(floor(vWorld.xy*37.)+floor(vWorld.z*37.));float wash=sin(vWorld.x*.9+vWorld.y*.35)*sin(vWorld.z*.8+vWorld.y*.6)*.5+sin(vWorld.x*2.7+vWorld.z*3.1+vWorld.y)*.22;diffuseColor.rgb*=1.+wash*.05+(grain-.5)*.045*(1.-smoothstep(6.,16.,vFar));if(vUp>.9){vec2 g=vWorld.xz/1.16;vec2 e=abs(fract(g)-.5);vec2 w=fwidth(g);float j=max(smoothstep(.5-.012-w.x,.5,e.x),smoothstep(.5-.012-w.y,.5,e.y));vec2 n=abs(fract(g+.5)-.5);float gem=1.-smoothstep(.12,.12+max(w.x,w.y),n.x+n.y);float show=1.-smoothstep(.12,.5,max(w.x,w.y));diffuseColor.rgb*=1.-(j*.16*(1.-gem)+gem*.3)*show;diffuseColor.rgb*=1.+(hash(floor(g))-.5)*.07*show;}` });
  const town = kitMeshes(kit, plaster, { skip: [9] }), reach = { 0: [30, -4], 1: [0, -24], 2: [-23, -64], 3: [-47, -63], 4: [-61, -95], 5: [-93, -113], 6: [-111, -128], 7: [-126, -151], 8: [-150, -240] }; scene.add(...town);
  const greens = new T.Mesh(palms(PALMS.map(([x, z, h, k]) => [x, z, h, k])), litMaterial(shared, { vertexColors: true, side: T.DoubleSide, sky: .85, lamp: .16, vertexHeader: 'uniform float uTime;', vertex: `float sway=smoothstep(2.4,6.5,position.y);transformed.x+=sin(uTime*.9+position.z*.6)*.05*sway;transformed.y+=sin(uTime*1.7+position.x*1.9+position.z)*.03*sway;` }));
  { const p = greens.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < -140) p.setY(i, p.getY(i) + UPPER); } greens.castShadow = greens.receiveShadow = true; greens.frustumCulled = false; scene.add(greens);

  // --- sky
  const heaven = { ...shared, top: { value: color('#fff') }, rim: { value: color('#fff') }, stars: { value: 0 }, sunAt: { value: new T.Vector3(0, 1, 0) }, sunTint: { value: color('#fff') }, moonAt: { value: new T.Vector3(.1, .262, -1).normalize() } };
  const dome = new T.Mesh(new T.SphereGeometry(390, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: heaven,
    vertexShader: `varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `${glsl.noise}uniform vec3 top,rim,sunAt,sunTint,moonAt;uniform float stars,uTime;varying vec3 d;void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 c=mix(rim,top,pow(smoothstep(-.02,.62,h),.72));c+=sunTint*pow(max(0.,dot(n,sunAt)),24.)*.22;
      if(stars>.01&&h>.03){vec2 q=vec2(atan(n.x,-n.z)*34.,asin(n.y)*34.);vec2 g=floor(q),f=fract(q)-.5;float k=hash(g);vec2 o=(vec2(hash(g+7.1),hash(g+3.7))-.5)*.7;float tw=.65+.35*sin(uTime*(1.+k*2.)+k*60.);c+=vec3(1.,.86,.74)*step(.8,k)*smoothstep(.075+.05*fract(k*91.),.0,length(f-o))*tw*stars*smoothstep(.03,.25,h);
        float m=distance(n,moonAt),s=distance(n,normalize(moonAt+vec3(.019,.011,0.)));float disc=smoothstep(.036,.0345,m)*smoothstep(.030,.0315,s);c=mix(c,vec3(1.,.88,.72),disc*smoothstep(.3,.8,stars));c+=vec3(1.,.5,.4)*.12*exp(-m*9.)*stars;}
      gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); dome.renderOrder = -1; dome.frustumCulled = false; scene.add(dome);

  // --- windows, lit one by one in the evening; every wish lights one more over the city
  const panes = kit.windows, far = panes.map((w, i) => i).filter(i => panes[i].o[2] < -150).sort((a, b) => panes[b].o[2] - panes[a].o[2] || Math.abs(panes[a].o[0]) - Math.abs(panes[b].o[0])), rank = new Float32Array(panes.length).fill(-1); far.forEach((i, k) => { rank[i] = k; });
  const wishes = { uWish: { value: 0 }, uPulse: { value: 0 } }, glass = new T.InstancedBufferGeometry(), sheet = new T.PlaneGeometry(1, 1); glass.index = sheet.index; glass.attributes.position = sheet.attributes.position; glass.attributes.uv = sheet.attributes.uv; glass.instanceCount = panes.length;
  for (const [k, n, f] of [['o', 3, w => w.o], ['along', 3, w => w.U.map(v => v * w.w)], ['info', 3, (w, i) => [w.h, w.tint, rank[i]]]]) glass.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(panes.flatMap(f)), n));
  const shutters = new T.Mesh(glass, new T.ShaderMaterial({ uniforms: { ...shared, ...wishes }, side: T.DoubleSide,
    vertexShader: `attribute vec3 o,along,info;varying vec2 q;varying vec3 i;varying float ratio,vFar;void main(){q=uv;i=info;ratio=info.x/length(along);vec4 v=viewMatrix*vec4(o+along*uv.x+vec3(0.,info.x*uv.y,0.),1.);vFar=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float uLampPower,uWish,uPulse,uTime;uniform vec3 uSkyHigh,uHaze;uniform vec2 uHazeRange;varying vec2 q;varying vec3 i;varying float ratio,vFar;void main(){vec2 p=vec2(abs(q.x-.5)*2.,q.y*ratio*2.);float top=ratio*2.-1.35;if(p.y>top&&length(vec2(p.x+.35,(p.y-top)*1.0))>1.35)discard;
      float frame=smoothstep(.78,.84,p.x)+smoothstep(.16,.1,p.y)+(p.y>top?smoothstep(1.12,1.18,length(vec2(p.x+.35,p.y-top))):0.);float bar=max(smoothstep(.1,.05,p.x),smoothstep(.09,.04,abs(fract(p.y*.9)-.5)));frame=clamp(max(frame,bar*.85),0.,1.);
      float on=smoothstep(i.y*.55+.27,i.y*.55+.38,uLampPower);if(i.z>=0.){float mine=step(i.z+.5,uWish);on*=max(step(.3,i.y)*.72,mine*1.25);on+=mine*uPulse*step(uWish-1.5,i.z)*3.;}
      float flick=.94+.06*sin(uTime*(2.+i.y*3.)+i.y*50.);vec3 day=mix(vec3(.17,.02,.03),uSkyHigh*.5,.22+.2*q.y);vec3 warm=mix(vec3(1.,.36,.1),vec3(1.,.74,.38),smoothstep(1.2,.1,distance(p,vec2(0.,.7))))*1.15*flick;
      vec3 c=mix(day,warm,min(on,1.))+warm*max(0.,on-1.)*.6;c=mix(c,mix(uSkyHigh*vec3(.95,.72,.6),vec3(.28,.05,.03),min(1.,on)*.7),frame);gl_FragColor=vec4(c,1.);${glsl.applyHaze.replace('*.92', '*.55')}
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); shutters.frustumCulled = false; scene.add(shutters);

  // --- lamps
  const glowing = litMaterial(shared, { vertexColors: true, side: T.DoubleSide, sky: .7, lamp: .5, vertexHeader: 'attribute float glow;varying float vGlow;', vertex: 'vGlow=glow;', header: 'varying float vGlow;', edit: 'float g=vGlow*min(1.,uLampPower);totalEmissiveRadiance+=vec3(1.,.55,.2)*g*1.5;diffuseColor.rgb*=1.-g*.6;' }), pick = kind => kit.fixtures.filter(f => f.kind === kind);
  const lantern = new Soup().add(lathe([[0, -.42], [.09, -.4], [.17, -.3], [.2, -.24]], 6), '#4b1d14').add(lathe([[.2, -.24], [.235, 0], [.2, .22]], 6), '#ffd9a8', { glow: 1 }).add(lathe([[.24, .2], [.2, .28], [.1, .42], [.04, .5], [.02, .62]], 6), '#4b1d14').add(new T.CylinderGeometry(.008, .008, 1.5, 4), '#3a1512', { at: [0, 1.36, 0] });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832, x = Math.sin(a) * .225, z = Math.cos(a) * .225; lantern.add(new T.CylinderGeometry(.012, .012, .47, 4), '#4b1d14', { at: [x, 0, z] }); }
  scene.add(instances(lantern.build(), glowing, pick('lantern'), (o, f, i) => { o.position.set(...f.p); o.rotation.y = i * .7; }, { shadow: true }));
  const lamp = new Soup().add(lathe([[0, -.42], [.13, -.42], [.1, -.32], [.05, -.24]], 8), '#6b2418').add(lathe([[.1, -.24], [.13, -.05], [.1, .1]], 8), '#ffe0b4', { glow: 1 }).add(lathe([[.13, .1], [.1, .16], [.03, .24], [0, .27]], 8), '#6b2418'); scene.add(instances(lamp.build(), glowing, pick('lamp'), (o, f) => o.position.set(...f.p)));
  const candle = new Soup().add(new T.CylinderGeometry(.055, .055, .26, 10), '#ffe4c8', { at: [0, -.2, 0], glow: .25 }).add(lathe([[0, -.05], [.022, 0], [.016, .05], [0, .12]], 7), '#fff0c8', { glow: 1.4 }); scene.add(instances(candle.build(), glowing, pick('candle'), (o, f) => o.position.set(...f.p)));
  scene.add(instances(new Soup().add(new T.SphereGeometry(.075, 8, 6), '#ffe4c0', { glow: 1.3 }).build(), glowing, pick('bulb'), (o, f) => o.position.set(...f.p)));
  const wires = new Soup(); for (const [z, h, x] of STRINGS) wires.add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new T.Vector3(-x + 2 * x * i / 12, h + .1 - Math.sin(Math.PI * i / 12) * .85, z))), 26, .012, 4), '#3a1512'); scene.add(new T.Mesh(wires.build(), glowing));
  const halo = size => o => ({ p: o.p, k: size, seed: R() }), halos = glowPoints([...pick('lantern').map(halo(1.25)), ...pick('lamp').map(halo(.8)), ...pick('candle').map(halo(.42)), ...pick('bulb').map(halo(.5))], shared, { size: 1.9, strength: .42 }); scene.add(halos);

  // --- water
  const water = new T.ShaderMaterial({ uniforms: { ...heaven }, vertexShader: `varying vec3 w;varying float vFar;void main(){vec4 a=modelMatrix*vec4(position,1.);w=a.xyz;vec4 v=viewMatrix*a;vFar=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `${glsl.noise}uniform vec3 top,rim,uSkyHigh,uHaze,uLampColor;uniform vec2 uHazeRange;uniform float uTime,uLampPower,stars;varying vec3 w;varying float vFar;void main(){vec3 e=normalize(cameraPosition-w);float a=sin(w.x*3.1+uTime*.8)+sin(w.z*2.7-uTime*.6)+sin((w.x+w.z)*5.3+uTime*1.1)*.5;vec3 n=normalize(vec3(cos(w.x*3.1+uTime*.8)*.05+cos((w.x+w.z)*5.3+uTime*1.1)*.03,1.,cos(w.z*2.7-uTime*.6)*.05));float f=pow(1.-max(0.,dot(e,n)),3.);vec3 r=reflect(-e,n);
      vec3 deep=mix(vec3(.0,.27,.24),vec3(.012,.44,.38),.5+.25*a)*(uSkyHigh*1.9+.04);vec3 sky=mix(rim,top,smoothstep(0.,.7,r.y));vec3 c=mix(deep,sky,.05+.42*f);c+=uLampColor*min(1.,uLampPower)*pow(max(0.,.5+.5*sin(w.z*2.6+a*.7)),9.)*.2*(.4+f);c+=vec3(1.,.95,.85)*(1.-stars)*smoothstep(.93,1.,sin(w.x*5.+a*2.6+uTime*.4)*sin(w.z*7.-a*2.2))*.22;gl_FragColor=vec4(c,1.);${glsl.applyHaze}
#include <colorspace_fragment>
}` }); for (const [x, z, w, l] of POOLS) { const m = new T.Mesh(new T.PlaneGeometry(w, l), water); m.rotation.x = -Math.PI / 2; m.position.set(x, .27, z); scene.add(m); }

  // --- the rug
  const COLUMNS = 4, ROWS = Math.ceil(LENGTH * KNOTS / COLUMNS) + 2, word = (text, font, rows) => ({ rows, mask(w, h) { const [c, x] = canvas(w, h); let size = rows * 4 * (font === 'Lalezar' ? 1 : 1.02); const set = () => { x.font = `${font === 'Kufam' ? 900 : 400} ${size}px ${font}`; }; set(); const wide = x.measureText(text).width; if (wide > w) { size *= w / wide; set(); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2); const d = x.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h); for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3]; return out; } });
  const panels = [{ at: 1.6, lines: [...(names ? names.map(n => word(n, 'Lalezar', 44)) : []), word(latin[0].toUpperCase(), 'Kufam', 20), word(`& ${latin[1].toUpperCase()}`, 'Kufam', 20)] }], day = new Intl.DateTimeFormat('id-ID', { timeZone: data.timeZone, day: 'numeric', month: 'long' }).format(new Date(data.date)), year = new Intl.DateTimeFormat('id-ID', { timeZone: data.timeZone, year: 'numeric' }).format(new Date(data.date));
  panels.push({ at: 7, lines: [word(day.toUpperCase(), 'Kufam', 18), word(year, 'Kufam', 24)] });
  data.events.slice(0, 2).forEach((event, i) => { const clock = new Intl.DateTimeFormat('id-ID', { timeZone: data.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(event.start)); panels.push({ at: rugAt(.03, i ? -69.5 : -32.5), lines: [word(event.title.split(' ')[0].toUpperCase(), 'Kufam', 18), word(clock.replace(':', '.'), 'Kufam', 26)] }); });
  if (names) panels.push({ at: rugAt(UPPER + .03, -137), lines: [word('شكرًا', 'Lalezar', 48)] });
  const cells = weave(ROWS * COLUMNS, panels), pixels = new Uint8Array(WIDE * COLUMNS * ROWS * 4), yarn = YARN.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  for (let r = 0; r < ROWS * COLUMNS; r++) { const c = Math.floor(r / ROWS), y = r - c * ROWS; for (let x = 0; x < WIDE; x++) { const o = (y * WIDE * COLUMNS + c * WIDE + x) * 4, k = yarn[cells[r * WIDE + x]]; pixels[o] = k[0]; pixels[o + 1] = k[1]; pixels[o + 2] = k[2]; pixels[o + 3] = 255; } }
  const cloth = new T.DataTexture(pixels, WIDE * COLUMNS, ROWS); cloth.colorSpace = T.SRGBColorSpace; cloth.magFilter = T.LinearFilter; cloth.minFilter = T.LinearMipmapLinearFilter; cloth.generateMipmaps = true; cloth.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); cloth.needsUpdate = true;
  const weaveUniforms = { uCloth: { value: cloth }, uFront: { value: 1 } }, knot = `vec2 cell=vec2(vRug.x*${WIDE}.,vRug.y*${KNOTS}.);vec2 fw=max(fwidth(cell),vec2(1e-4));vec2 near=floor(cell+.5);vec2 px=near+clamp((cell-near)/fw,-.5,.5);float col=floor(clamp(cell.y,0.,${ROWS * COLUMNS - 1}.)/${ROWS}.);vec2 size=vec2(${WIDE * COLUMNS}.,${ROWS}.);vec2 st=vec2(clamp(px.x,.5,${WIDE - .5})+col*${WIDE}.,clamp(px.y-col*${ROWS}.,.5,${ROWS}.-.5));
      diffuseColor.rgb=textureGrad(uCloth,st/size,dFdx(cell)/size,dFdy(cell)/size).rgb;float close=1.-smoothstep(.22,.62,max(fw.x,fw.y));vec2 id=floor(cell),k=fract(cell);diffuseColor.rgb*=.95+.09*hash(vec2(id.y,3.));diffuseColor.rgb*=mix(.9,(.9+.2*hash(id))*(.5+.5*smoothstep(0.,.3,k.y)*smoothstep(1.,.7,k.y))*(.72+.28*smoothstep(0.,.16,k.x)*smoothstep(1.,.84,k.x)),close);`;
  const rugMaterial = (baked, extra = '', options = {}) => litMaterial(shared, { baked, header: 'uniform sampler2D uCloth;uniform float uFront;varying vec2 vRug;', vertexHeader: 'attribute vec2 rug;varying vec2 vRug;', vertex: 'vRug=rug;', edit: extra + knot, sky: .82, lamp: .2, ...options, userData: { uniforms: weaveUniforms } });
  const flat = zoneGeometry(kit.zones.find(z => z.id === 9)), onRug = p => [p[0] / RUG.width + .5, rugAt(p[1], p[2])], rugUV = g => { const p = g.attributes.position, out = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) out.set(onRug([p.getX(i), p.getY(i), p.getZ(i)]), i * 2); g.setAttribute('rug', new T.BufferAttribute(out, 2)); }; rugUV(flat);
  const rug = new T.Mesh(flat, rugMaterial(true, 'if(vRug.y>uFront)discard;', { vertexColors: false })); rug.receiveShadow = true; scene.add(rug);
  const TURNS = 150, roll = new T.Group(), spool = new T.BufferGeometry(), at = new Float32Array((TURNS + 1) * 2 * 3), normals = new Float32Array(at.length), uvs = new Float32Array((TURNS + 1) * 2 * 2), order = []; for (let i = 0; i < TURNS; i++) { const a = i * 2; order.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  spool.setAttribute('position', new T.BufferAttribute(at, 3)); spool.setAttribute('normal', new T.BufferAttribute(normals, 3)); spool.setAttribute('rug', new T.BufferAttribute(uvs, 2)); spool.setIndex(order);
  const wound = new T.Mesh(spool, rugMaterial(false, '', { side: T.DoubleSide })); wound.castShadow = wound.receiveShadow = true; wound.frustumCulled = false; wound.material.shadowSide = T.DoubleSide;
  const [spiral, sx] = canvas(256, 256); sx.fillStyle = '#5e0a0f'; sx.fillRect(0, 0, 256, 256); sx.lineWidth = 5; for (const [shift, ink] of [[0, '#1d1112'], [5, '#e9cdb8']]) { sx.strokeStyle = ink; sx.beginPath(); for (let a = 0; a < 6.283 * 11; a += .1) { const r = 126 - a / 6.283 * 11 - shift; if (r > 0) sx.lineTo(128 + Math.sin(a) * r, 128 + Math.cos(a) * r); } sx.stroke(); }
  const lid = litMaterial(shared, { map: canvasTexture(spiral), side: T.DoubleSide, sky: .6, lamp: .2 }), lids = [-1, 1].map(s => { const m = new T.Mesh(new T.CylinderGeometry(1, 1, .001, 40, 1).rotateZ(Math.PI / 2), lid); m.position.x = s * (RUG.width / 2 - .012); return m; }); roll.add(wound, ...lids); scene.add(roll);
  const threads = new Soup(); threads.add(new T.CylinderGeometry(.011, .008, .36, 5).rotateX(Math.PI / 2), '#f3e2d0', { at: [0, 0, .18] });
  scene.add(instances(threads.build(), litMaterial(shared, { vertexColors: true, sky: .85, lamp: .1 }), Array.from({ length: 62 }), (o, _, i) => { o.position.set((i + .5) / 62 * RUG.width - RUG.width / 2, .02, RUG.start - .01); o.rotation.y = (R() - .5) * .34; o.scale.z = .85 + R() * .3; }, { shadow: true }));
  const cords = [-.07, .07].map((x, i) => { const m = new T.Mesh(new T.TorusGeometry(1, .06, 8, 48).rotateY(Math.PI / 2), litMaterial(shared, { color: '#f0dcc6', sky: .8, lamp: .1 })); m.castShadow = true; m.userData = { x, side: i ? 1 : -1 }; scene.add(m); return m; });
  let rolled = -1; const point = new T.Vector3();
  function unroll(front, untied) {
    weaveUniforms.uFront.value = front; const left = LENGTH - front, radius = Math.max(.06, Math.min(.43 + left * .0009, Math.sqrt(.035 * left / Math.PI + .006))); let z, y;
    if (front <= STEPS_FROM) { z = RUG.start - front; y = 0; } else if (front < STEPS_TO) { const t = (front - STEPS_FROM) / (STEPS_TO - STEPS_FROM); z = STAIR.z - t * STAIR.steps * STAIR.run; y = t * UPPER + .24 * Math.min(1, t * 9, (1 - t) * 9); } else { z = STAIR.z - STAIR.steps * STAIR.run - (front - STEPS_TO); y = UPPER; }
    roll.visible = left > .05; roll.position.set(0, y + .035, z); point.set(0, y + radius, z); if (Math.abs(front - rolled) < .0005) return false; rolled = front;
    rollProfile(radius, Math.min(left, radius * 6.4)).forEach(([a, u, na, nu, s], i) => { for (let e = 0; e < 2; e++) { const o = (i * 2 + e) * 3; at[o] = (e - .5) * RUG.width; at[o + 1] = u; at[o + 2] = -a; normals[o] = 0; normals[o + 1] = nu; normals[o + 2] = -na; uvs[(i * 2 + e) * 2] = e; uvs[(i * 2 + e) * 2 + 1] = front + s; } });
    for (const k of ['position', 'normal', 'rug']) spool.attributes[k].needsUpdate = true; lids.forEach(m => { m.scale.set(1, radius * .985, radius * .985); m.position.y = radius; });
    return true;
  }
  function tie(t) { const e = smooth(0, 1, t), r = .625; cords.forEach(m => { m.scale.setScalar(r * (1 + .16 * e)); m.position.set(m.userData.x + m.userData.side * (2.15 * e), mix(.6, .05, e) + Math.sin(Math.PI * clamp(t)) * .35, RUG.start - 1 + e * .35); m.rotation.z = m.userData.side * e * Math.PI / 2; }); }

  // --- lettering: greeting on the ground, names above the gate
  const paint = (letters, width, hex, place) => { const m = new T.Mesh(new T.PlaneGeometry(width, width / letters.ratio), litMaterial(shared, { color: hex, alphaMap: letters.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, sky: .8, lamp: .5 })); m.receiveShadow = true; place(m); scene.add(m); return m; };
  if (names) paint(lettering(['أهلًا وسهلًا'], { font: '400 $px Rakkas', size: 420, rtl: true }), 2.95, '#b4161c', m => { m.rotation.x = -Math.PI / 2; m.position.set(.05, .03, 19.95); });
  const gate = names ? lettering([names.join(' ')], { font: '400 $px Lalezar', size: 420, rtl: true }) : lettering([latin.join(' & ')], { font: '900 $px Kufam', size: 260 }); { const w = Math.min(5.5, 1.75 * gate.ratio); paint(gate, w, '#ffe3cf', m => m.position.set(0, 7.55, .03)); }

  // --- portraits and gallery
  const pictures = [], hang = ({ w, h, position, turn, src, crop, plain, initial }) => {
    const group = new T.Group(), line = arch(w, h, plain ? { pointed: .3 } : undefined).reverse(), outer = offsetOutline(line, -.17), rim = archShape(outer.map(([x, y]) => [x, y])); rim.holes.push(new T.Path(line.map(p => new T.Vector2(...p))));
    const picture = new T.Mesh(new T.ShapeGeometry(archShape(line)), photoMaterial(shared, { warm: '#ffeee2', idle: plain ? '#a81a1d' : '#7d1014' })); picture.position.z = .03; const box = { x: -w / 2, y: 0, w, h };
    const frame = new T.Mesh(new T.ExtrudeGeometry(rim, { depth: .13, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 2, curveSegments: 1 }), litMaterial(shared, { color: plain ? '#a81a1d' : PAINT.plaster, sky: .7, lamp: .42 })); frame.castShadow = frame.receiveShadow = true; group.add(picture, frame);
    if (initial) { const l = lettering([initial.text], { font: initial.font, size: 420, rtl: initial.rtl }); const m = new T.Mesh(new T.PlaneGeometry(1, 1 / l.ratio), litMaterial(shared, { color: PAINT.pale, alphaMap: l.texture, transparent: true, depthWrite: false, sky: .7, lamp: .5 })); const k = Math.min(w * .7, h * .42 * l.ratio); m.scale.setScalar(k); m.position.set(0, h * .47, .06); group.add(m); picture.userData.initial = m; }
    group.position.set(...position); group.rotation.y = turn; scene.add(group); pictures.push(picture); picture.userData.load = () => { picture.userData.load = null; loadPhoto(picture, box, src, crop); }; if (!src) picture.userData.load = null; return group;
  };
  PORTRAITS.forEach(({ p, side }, i) => { const person = data.couple[i]; hang({ w: 2.7, h: 4.05, position: [p[0] + side * .045, 1.5, p[2]], turn: -side * Math.PI / 2, src: data.sections.couplePhoto === false ? '' : person.portrait?.src, crop: person.portrait, initial: names ? { text: person.nameArabic.trim(), font: '400 $px Lalezar', rtl: true } : { text: person.name, font: '900 $px Kufam' } }); });
  const photos = data.sections.gallery === false ? [] : data.gallery.slice(0, GALLERY.z.length); photos.forEach((photo, i) => hang({ w: 1.72, h: 2.3, plain: true, position: [GALLERY.x + .12, GALLERY.y - 1.05, GALLERY.z[i]], turn: -Math.PI / 2, src: photo.src, crop: { x: 50, y: 50, zoom: 1 } }));

  // --- a few pigeons over the square by day
  const flock = Array.from({ length: 11 }, () => [R() * 6.283, 5 + R() * 5, R() * 2.4, .85 + R() * .3]), wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.16, 0, 0, .2, -.46, 0, .02, 0, 0, .2, 0, 0, -.16, .46, 0, .02], 3)); wing.computeVertexNormals();
  const birds = new T.InstancedMesh(wing, new T.ShaderMaterial({ uniforms: shared, side: T.DoubleSide, vertexShader: `uniform float uTime;varying float vFar;void main(){vec3 p=position;float s=instanceMatrix[3].x*2.+instanceMatrix[3].z;p.y+=abs(p.x)*sin(uTime*11.+s)*.75;vec4 v=modelViewMatrix*instanceMatrix*vec4(p,1.);vFar=-v.z;gl_Position=projectionMatrix*v;}`, fragmentShader: `uniform vec3 uHaze;uniform vec2 uHazeRange;varying float vFar;void main(){gl_FragColor=vec4(1.,.9,.83,1.);${glsl.applyHaze}
#include <colorspace_fragment>
}` }), flock.length); birds.frustumCulled = false; scene.add(birds); const body = new T.Object3D();

  // --- the walk
  const Y = UPPER, more = data.events.length;
  const rail = [
    { stop: 'sampul', p: [.5, 6.6, 23.9], look: [.1, 0, 18.4], drift: 0, shift: 0 }, { p: [.25, 4.7, 21.5] },
    { stop: 'salam', p: [0, 3.1, 15.6], look: [0, 3.7, 0], drift: 1.4, shift: .42 }, { p: [0, 1.9, 5] }, { p: [-.2, 1.72, -2] },
    { stop: 'mempelai-0', p: [-2.6, 1.9, -12], look: [6, 1.9, -12], drift: .5, shift: .06 }, { p: [-.4, 1.75, -15.2] },
    { stop: 'mempelai-1', p: [2.6, 1.9, -18], look: [-6, 1.9, -18], drift: .5, shift: .06 }, { p: [.5, 1.75, -22.4] },
    { stop: 'acara-0', p: [0, 1.85, -26.8], look: [0, 3, -48], drift: 1.6, shift: .3 }, { p: [0, 1.75, -40] },
    { stop: 'hitung', p: [0, 1.75, -49.4], look: [0, 1.9, -62], drift: 1, shift: .7 }, { p: [0, 1.75, -57] },
    ...Array.from({ length: Math.max(1, more - 1) }, (_, i) => ({ stop: `acara-${i + 1}`, p: [0, 1.85, -63.6 - i * 2.2], look: [0, 2.9, -84], drift: 1.6 })),
    { stop: 'cerita', p: [0, 1.85, -78.6], look: [0, 3.4, -94], drift: 1.8 }, { p: [0, 1.95, -83.4] }, { p: [0, Y * .5 + 1.85, -88.8] }, { p: [-.1, Y + 1.75, -94] },
    ...GALLERY.z.slice(0, Math.max(1, photos.length)).map((z, i) => ({ stop: `galeri-${i}`, p: [-1.9, Y + 1.7, z], look: [3.4, Y + 1.7, z], drift: .2, shift: .8 })), { p: [-.2, Y + 1.75, -110.6] },
    { stop: 'hadir', p: [0, Y + 1.75, -114.2], look: [0, Y + 1.8, -127], drift: 3 }, { p: [0, Y + 1.75, -124] },
    { stop: 'ucapan', p: [0, Y + 1.8, -129.4], look: [0, Y + 1.7, -150], drift: 2.4 }, { stop: 'hadiah', p: [0, Y + 1.85, -135.6], look: [-.8, Y + 1.9, -150], drift: 1 }, { p: [0, Y + 2.8, -139] },
    { stop: 'penutup', p: [0, Y + 5.6, -142.6], look: [0, Y + 5.6, -170], drift: .6, shift: .3 },
  ];
  const hours = hoursFor(keys, data.events, data.timeZone), shadowAt = new T.Vector3(1e3, 0, 0), shadowSun = new T.Vector3(), direction = new T.Vector3(), focus = new T.Vector3(); let hourNow = -1, wish = 0, wanted = 0, flowers = 1, front = 1, birdsOn = true;
  const state = { hour: hours[0], night: 0 };
  function daylight(hour) {
    let i = 0; while (i < DAY.length - 2 && DAY[i + 1].h <= hour) i++; const a = DAY[i], b = DAY[i + 1], t = clamp((hour - a.h) / (b.h - a.h)); hourNow = hour;
    direction.copy(a.sun).lerp(b.sun, t).normalize(); sun.color.copy(a.glow).lerp(b.glow, t); sun.intensity = mix(a.power, b.power, t); shared.uSkyHigh.value.copy(a.high).lerp(b.high, t); shared.uSkyLow.value.copy(a.low).lerp(b.low, t); heaven.top.value.copy(a.top).lerp(b.top, t); heaven.rim.value.copy(a.rim).lerp(b.rim, t); shared.uHaze.value.copy(heaven.rim.value).lerp(heaven.top.value, .22);
    shared.uLampPower.value = mix(a.lamp, b.lamp, t); heaven.stars.value = mix(a.stars, b.stars, t); heaven.sunAt.value.copy(direction); heaven.sunTint.value.copy(sun.color).multiplyScalar(sun.intensity / 4); halos.visible = shared.uLampPower.value > .02; state.night = heaven.stars.value;
  }
  daylight(hours[0]); unroll(1, 0); tie(0);
  return {
    rail, state, hours, openSeconds: 2.6,
    setWishes(count) { wanted = Math.min(far.length, count); if (!wish) wish = wanted; },
    simplify() { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; },
    update({ dt, time, value, opening, camera, moving, reduced }) {
      shared.uTime.value = reduced ? 0 : time; const i = Math.min(hours.length - 1, Math.floor(value)), hour = mix(hours[i], hours[Math.min(hours.length - 1, i + 1)], smooth(.05, .95, value - i)); if (Math.abs(hour - hourNow) > .002) daylight(hour); state.hour = hour;
      const { x, y, z } = camera.position, along = RUG.start - z + (z < STAIR.z ? clamp((STAIR.z - z) / (STAIR.steps * STAIR.run)) * UPPER : 0), lead = 9.5, open = smooth(.18, 1, opening), want = Math.min(LENGTH, mix(1, Math.max(8.6, along + lead), open)); front = reduced ? want : front + (want - front) * Math.min(1, dt * 5); const turned = unroll(front, opening); tie(clamp(opening / .22)); cords.forEach(m => { m.visible = z > 0; });
      for (const mesh of town) { const [a, b] = reach[mesh.userData.zone]; mesh.visible = z > b - 1 && z < a + (mesh.userData.zone === 8 ? 62 : 92); } shutters.visible = true; dome.position.copy(camera.position);
      for (const p of pictures) { if (p.userData.load && Math.abs(p.parent.position.z - z) < 34) p.userData.load(); if (p.userData.fade && p.material.uniforms.ready.value < 1) { p.material.uniforms.ready.value = Math.min(1, p.material.uniforms.ready.value + dt * 2); if (p.userData.initial) p.userData.initial.material.opacity = 1 - p.material.uniforms.ready.value; } p.material.uniforms.bright.value = mix(1, .74, state.night); }
      if (wish < wanted) { wish = Math.min(wanted, wish + 1); wishes.uPulse.value = 1; } wishes.uWish.value = wish; wishes.uPulse.value = Math.max(0, wishes.uPulse.value - dt * .5);
      birds.visible = !reduced && state.night < .3 && z > -46; if (birds.visible) { flock.forEach(([a, r, lift, k], n) => { const t = time * .32 * k + a; body.position.set(Math.cos(t) * r * 1.3, 11.5 + lift + Math.sin(t * 2) * .5, -38 + Math.sin(t) * r); body.rotation.set(0, -t, .25); body.updateMatrix(); birds.setMatrixAt(n, body.matrix); }); birds.instanceMatrix.needsUpdate = true; }
      // The shadow follows the guest in coarse steps so it does not have to be redrawn every frame.
      camera.getWorldDirection(focus); focus.y = 0; focus.normalize().multiplyScalar(11).add(camera.position); focus.y = z < -92 ? UPPER : 0;
      const refresh = focus.distanceTo(shadowAt) > 3.2 || direction.distanceTo(shadowSun) > .012 || turned; if (refresh) { if (focus.distanceTo(shadowAt) > 3.2 || direction.distanceTo(shadowSun) > .012) { shadowAt.copy(focus); shadowSun.copy(direction); } sun.target.position.copy(shadowAt); sun.position.copy(shadowAt).addScaledVector(shadowSun, 42); sun.target.updateMatrixWorld(); }
      return refresh && sun.intensity > .02;
    },
  };
}
