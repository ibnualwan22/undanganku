import * as T from '../assets/vendor/three.min.js';
import { Steady, clamp, createGuide, mix, smooth } from './slide-walk.js';
export { T };

export { clamp, mix, smooth };
export const color = hex => new T.Color(hex);

const noise = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
export const glsl = {
  noise,
  haze: `uniform vec3 uHaze;uniform vec2 uHazeRange;varying float vFar;`,
  applyHaze: `gl_FragColor.rgb=mix(gl_FragColor.rgb,uHaze,smoothstep(uHazeRange.x,uHazeRange.y,vFar)*.92);`,
};

// Lambert surface lit by one live sun plus the baked sky/lamp atlas. `edit` can change the colour.
export function litMaterial(shared, { baked = false, edit, vertex = '', header = '', vertexHeader = '', sky = .8, lamp = .22, late = '', ...options } = {}) {
  const material = new T.MeshLambertMaterial({ vertexColors: baked, ...options });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, shared, options.userData?.uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nvarying float vFar;varying vec3 vWorld;varying float vUp;${baked ? 'attribute vec2 light;varying vec2 vLight;' : ''}${vertexHeader}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvUp=normal.y;${baked ? 'vLight=light;' : ''}${vertex}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvFar=-mvPosition.z;vWorld=(modelMatrix*vec4(transformed,1.)).xyz;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${noise}${glsl.haze}varying vec3 vWorld;varying float vUp;uniform vec3 uSkyHigh,uSkyLow,uLampColor;uniform float uLampPower;${baked ? 'uniform sampler2D uLight;varying vec2 vLight;' : ''}${header}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${baked ? 'vec2 lightAt=vec2(vLight.x,vLight.y*.5);float sky=texture2D(uLight,lightAt).r;sky*=sky;float lamp=texture2D(uLight,lightAt+vec2(0.,.5)).r;lamp*=lamp*4.;lamp/=1.+lamp*.42;' : `float sky=${sky.toFixed(3)};float lamp=${lamp.toFixed(3)};`}${edit || ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(mix(uSkyLow,uSkyHigh,sky)+uLampColor*uLampPower*lamp);${late}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${glsl.applyHaze}`);
  };
  material.customProgramCacheKey = () => [baked, edit, vertex, header, vertexHeader, sky, lamp, late].join('|');
  return material;
}

export function kitMeshes(kit, material, { skip = [], shadow = () => true } = {}) {
  return kit.zones.filter(zone => !skip.includes(zone.id)).map(zone => {
    const mesh = new T.Mesh(zoneGeometry(zone), material); mesh.castShadow = shadow(zone.id); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.userData.zone = zone.id; return mesh;
  });
}
export function zoneGeometry(zone) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(zone.position, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(zone.normal, 3)); g.setAttribute('color', new T.Float32BufferAttribute(zone.color, 3)); g.setAttribute('light', new T.Float32BufferAttribute(zone.uv, 2)); g.setIndex(zone.index); return g;
}
export async function lightTexture(url) {
  const t = await new T.TextureLoader().loadAsync(url); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }
export function canvasTexture(c, { srgb = true, anisotropy = 4 } = {}) { const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = anisotropy; return t; }
// Couple photos may live on Cloudinary, which allows cross-origin reads. A photo that fails keeps its placeholder.
export async function photoTexture(src) { const t = await new T.TextureLoader().setCrossOrigin('anonymous').loadAsync(src); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

// Soft light around lamps and flames: one instanced quad per light, always facing the guest.
export function glowPoints(points, shared, { size = 1.6, strength = .5, tint = '#ffb066', flicker = .12, always = 0 } = {}) {
  const plane = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = plane.index; g.attributes.position = plane.attributes.position; g.attributes.uv = plane.attributes.uv;
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(points.flatMap((o, i) => [...o.p, o.k ?? 1])), 4)); g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(points.map((o, i) => o.seed ?? (i * .618) % 1)), 1)); g.instanceCount = points.length;
  const material = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...shared, tint: { value: color(tint) }, size: { value: size }, strength: { value: strength }, always: { value: always }, flicker: { value: flicker } },
    vertexShader: `attribute vec4 at;attribute float seed;uniform float size,uTime,uLampPower,always,flicker;varying vec2 q;varying float k;varying float vFar;void main(){q=uv*2.-1.;float on=smoothstep(seed*.45,seed*.45+.4,max(uLampPower,always));k=on*(1.-flicker*(.5+.5*sin(uTime*(5.+seed*4.)+seed*40.)*sin(uTime*2.3+seed*17.)));vec4 v=modelViewMatrix*vec4(at.xyz,1.);v.xy+=position.xy*size*at.w;v.z+=.12;vFar=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform vec3 tint;uniform float strength;varying vec2 q;varying float k;varying float vFar;void main(){float d=length(q);float a=pow(max(0.,1.-d),2.6);gl_FragColor=vec4(tint*a*strength*k*(1.-smoothstep(55.,110.,vFar)),1.);}` });
  const mesh = new T.Mesh(g, material); mesh.frustumCulled = false; mesh.renderOrder = 5; return mesh;
}

// The walk: stops are joined by one curve; `stop + fraction` is a position on it.
export class Walk {
  constructor(points, active) {
    const used = points.filter(p => !p.stop ? !p.only || active.includes(p.only) : active.includes(p.stop));
    this.curve = new T.CatmullRomCurve3(used.map(p => new T.Vector3(...p.p)), false, 'centripetal');
    this.stops = []; const n = used.length - 1, fine = 60, lengths = [0]; let last = this.curve.getPoint(0);
    for (let i = 1; i <= n * fine; i++) { const p = this.curve.getPoint(i / (n * fine)); lengths.push(lengths.at(-1) + p.distanceTo(last)); last = p; }
    this.lengths = lengths;
    used.forEach((p, i) => { if (p.stop) this.stops.push({ key: p.stop, at: lengths[i * fine], p: new T.Vector3(...p.p), look: new T.Vector3(...p.look).sub(new T.Vector3(...p.p)).normalize(), drift: p.drift ?? .7, shift: p.shift ?? null, gaze: p.gaze ?? null }); });
    this.stops.sort((a, b) => a.at - b.at); this.out = { p: new T.Vector3(), turn: 0, tilt: 0, shift: 1 }; this.ahead = new T.Vector3(); this.pace();
  }
  // How long every bit of the route takes: long corridors are walked briskly and turns are taken slowly.
  pace() {
    const steps = 90, spread = 11; this.steps = steps; this.clock = [0]; const from = new T.Vector3();
    for (let i = 0; i < this.stops.length - 1; i++) {
      const brisk = clamp(this.distance(i) / 2.9, 1.3, 9), cost = []; let o = this.pose(i), turn = o.turn, tilt = o.tilt; from.copy(o.p);
      for (let k = 1; k <= steps; k++) { o = this.pose(i + Math.min(k / steps, 1 - 1e-9)); cost.push(Math.hypot(o.p.distanceTo(from) / brisk, Math.hypot(o.turn - turn, o.tilt - tilt) / 1.12)); from.copy(o.p); turn = o.turn; tilt = o.tilt; }
      const total = Math.max(1.6, cost.reduce((a, b) => a + b, 0)), even = cost.map((_, k) => { let sum = 0, n = 0; for (let j = Math.max(0, k - spread); j <= Math.min(steps - 1, k + spread); j++) { sum += cost[j]; n++; } return sum / n + total / steps * .12; }), scale = total / even.reduce((a, b) => a + b, 0);
      for (const c of even) this.clock.push(this.clock.at(-1) + c * scale);
    }
  }
  timeOf(value) { const x = clamp(value, 0, this.stops.length - 1) * this.steps, i = Math.min(this.clock.length - 1, Math.floor(x)); return mix(this.clock[i], this.clock[Math.min(this.clock.length - 1, i + 1)], x - i); }
  valueAt(time) { const c = this.clock; let a = 0, b = c.length - 1; if (time >= c[b]) return b / this.steps; while (b - a > 1) { const m = a + b >> 1; c[m] <= time ? a = m : b = m; } return (a + clamp((time - c[a]) / (c[b] - c[a] || 1))) / this.steps; }
  point(l, target) { let a = 0, b = this.lengths.length - 1; while (b - a > 1) { const m = a + b >> 1; this.lengths[m] <= l ? a = m : b = m; } const f = (l - this.lengths[a]) / (this.lengths[b] - this.lengths[a] || 1); return this.curve.getPoint((a + clamp(f)) / (this.lengths.length - 1), target); }
  distance(i) { return this.stops[Math.min(i + 1, this.stops.length - 1)].at - this.stops[i].at; }
  // `read[i]` is how far the guest has read slide i; the camera leans in with it. A stop with `gaze` is
  // reached without looking down the route, as from a seat that carries the guest; the number tells after
  // which part of the way the head starts to turn.
  pose(value, read) {
    const n = this.stops.length - 1, i = Math.min(n, Math.floor(clamp(value, 0, n))), f = i === n ? 0 : clamp(value - i), a = this.stops[i], b = this.stops[Math.min(n, i + 1)], l = mix(a.at, b.at, f), { p } = this.out;
    this.point(l, p); this.point(Math.min(this.lengths.at(-1), l + 2.4), this.ahead); this.ahead.sub(p);
    // Aim like a camera operator: turn by angle at an even pace, keep facing down the route, and
    // glide sideways past neighbouring pictures instead of looking away and back again.
    const leave = smooth(0, .52, f), arrive = smooth(.42, 1, f), far = Math.hypot(this.ahead.x, this.ahead.z), beside = a.look.dot(b.look) > .8 && b.at - a.at < 6 ? .16 : 1;
    const trust = smooth(.8, 2, far) * (1 - smooth(.3, .7, Math.abs(this.ahead.y) / (far + .01))) * beside, yaw = v => Math.atan2(v.x, -v.z), pitch = v => Math.asin(clamp(v.y, -1, 1));
    const middle = [mix(mix(yaw(a.look), yaw(b.look), f), Math.atan2(this.ahead.x * .4, Math.max(.6, -this.ahead.z)), trust), mix(mix(pitch(a.look), pitch(b.look), f), clamp(this.ahead.y / (far + .01) * .5 - .05, -.3, .3), trust)];
    const [turn, tilt] = [yaw, pitch].map((angle, k) => b.gaze !== null && b !== a ? mix(angle(a.look), angle(b.look), smooth(b.gaze, 1, f)) : mix(mix(angle(a.look), middle[k], leave), angle(b.look), arrive));
    if (read) { p.addScaledVector(a.look, a.drift * (read[i] || 0) * (1 - leave)); if (b !== a) p.addScaledVector(b.look, b.drift * (read[i + 1] || 0) * arrive); } this.out.turn = turn; this.out.tilt = tilt; this.out.shift = (a.shift ?? 1) * (1 - leave) + (b.shift ?? 1) * arrive; return this.out;
  }
}

// Shadows move with the guest in whole pixels of the shadow picture, so their edges do not shimmer.
const across = new T.Vector3(), above = new T.Vector3();
export function aimSun(sun, centre, direction, away) {
  const { camera, mapSize } = sun.shadow, texel = (camera.right - camera.left) / mapSize.x; across.set(0, 1, 0).cross(direction).normalize(); above.crossVectors(direction, across);
  sun.target.position.copy(centre); for (const axis of [across, above]) { const at = centre.dot(axis); sun.target.position.addScaledVector(axis, Math.round(at / texel) * texel - at); }
  sun.position.copy(sun.target.position).addScaledVector(direction, away); sun.target.updateMatrixWorld();
}

export async function createStage({ host, build, data, slides, reduced, onStop, onFrame }) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = T.NeutralToneMapping; renderer.outputColorSpace = T.SRGBColorSpace;
  host.append(renderer.domElement);
  const camera = new T.PerspectiveCamera(50, 1, .12, 420), scene = new T.Scene(), keys = slides.map(slide => slide.key);
  let world; try { world = await build({ scene, renderer, camera, data, keys }); } catch (error) { renderer.dispose(); renderer.domElement.remove(); throw error; }
  const walk = new Walk(world.rail, keys), stage = createGuide({ host, slides, reduced, timeOf: value => walk.timeOf(value), valueAt: time => walk.valueAt(time), onStop: stop => onStop?.(stop, walk.stops[stop]?.key) });
  Object.assign(stage, { walk, world, camera, renderer, rise: .3, aside: .34, hours: world.hours });
  const steady = new Steady(6, 10), { look } = stage; let width = 0, height = 0, opening = 0, dirty = true, sharpen = false;

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    if (w !== width || Math.abs(h - height) > 0) { width = w; height = h; renderer.setPixelRatio(stage.ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = camera.aspect < .75 ? 50 : camera.aspect < 1.2 ? 45 : 41; camera.updateProjectionMatrix(); dirty = true; }
    stage.measure();
  }
  stage.step = (dt, time, real = dt) => {
    real = clamp(real, .001, 1); stage.advance(dt, real);
    if (stage.opened) opening = Math.min(1, opening + Math.min(real, .5) / (reduced.matches ? .01 : world.openSeconds || 3));
    const o = walk.pose(stage.value, reduced.matches ? null : stage.read), aim = [o.p.x, o.p.y, o.p.z, o.turn, o.tilt, o.shift], held = stage.snap ? steady.set(aim) : steady.follow(aim, real); stage.snap = false;
    camera.position.set(held[0], held[1], held[2]); camera.rotation.set(held[4] + look.pitch, look.yaw - held[3], 0, 'YXZ'); camera.updateMatrixWorld();
    // Lens shift, like an architecture photographer: the subject clears the text while walls stay upright.
    const wide = camera.aspect >= 1, shift = held[5]; camera.updateProjectionMatrix(); camera.projectionMatrix.elements[9] = -(wide ? 0 : stage.rise) * shift; camera.projectionMatrix.elements[8] = wide ? -stage.aside : 0; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const moving = stage.moving = Math.hypot(...steady.speed) > .002 || stage.looking;
    onFrame?.(stage.value, opening);
    const refresh = world.update({ dt, time, value: stage.value, stop: walk.stops[Math.min(walk.stops.length - 1, Math.floor(stage.value + .5))]?.key, opening, opened: stage.opened, camera, moving, reduced: reduced.matches });
    // A new size empties the canvas, so it is applied just before drawing and only while standing still.
    if (sharpen && !moving) { sharpen = false; renderer.setPixelRatio(stage.ratio); renderer.setSize(width, height, false); if (stage.ratio < 1.3) world.simplify?.(); }
    if (refresh || dirty) renderer.shadowMap.needsUpdate = true; dirty = false; renderer.render(scene, camera);
    if (stage.pace(moving, moving || opening > 0 && opening < 1, real)) sharpen = true;
  };
  renderer.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); stage.lost = true; host.dataset.lost = ''; }); renderer.domElement.addEventListener('webglcontextrestored', () => { stage.lost = false; delete host.dataset.lost; dirty = true; });
  addEventListener('resize', resize); const watcher = new ResizeObserver(stage.measure); slides.forEach(({ el }) => watcher.observe(el)); resize();
  const { jump } = stage; stage.jump = (value, open = 1) => { jump(value); opening = open; };
  stage.run(stage.step); stage.step(.016, 0); return stage;
}
