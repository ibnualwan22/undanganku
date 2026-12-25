import * as T from '../assets/vendor/three.min.js';
export { T };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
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
    used.forEach((p, i) => { if (p.stop) this.stops.push({ key: p.stop, at: lengths[i * fine], p: new T.Vector3(...p.p), look: new T.Vector3(...p.look).sub(new T.Vector3(...p.p)).normalize(), drift: p.drift ?? .7, shift: p.shift ?? null }); });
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
  // `read[i]` is how far the guest has read slide i; the camera leans in with it.
  pose(value, read) {
    const n = this.stops.length - 1, i = Math.min(n, Math.floor(clamp(value, 0, n))), f = i === n ? 0 : clamp(value - i), a = this.stops[i], b = this.stops[Math.min(n, i + 1)], l = mix(a.at, b.at, f), { p } = this.out;
    this.point(l, p); this.point(Math.min(this.lengths.at(-1), l + 2.4), this.ahead); this.ahead.sub(p);
    // Aim like a camera operator: turn by angle at an even pace, keep facing down the route, and
    // glide sideways past neighbouring pictures instead of looking away and back again.
    const leave = smooth(0, .52, f), arrive = smooth(.42, 1, f), far = Math.hypot(this.ahead.x, this.ahead.z), beside = a.look.dot(b.look) > .8 && b.at - a.at < 6 ? .16 : 1;
    const trust = smooth(.8, 2, far) * (1 - smooth(.3, .7, Math.abs(this.ahead.y) / (far + .01))) * beside, yaw = v => Math.atan2(v.x, -v.z), pitch = v => Math.asin(clamp(v.y, -1, 1));
    const middle = [mix(mix(yaw(a.look), yaw(b.look), f), Math.atan2(this.ahead.x * .4, Math.max(.6, -this.ahead.z)), trust), mix(mix(pitch(a.look), pitch(b.look), f), clamp(this.ahead.y / (far + .01) * .5 - .05, -.3, .3), trust)];
    const [turn, tilt] = [yaw, pitch].map((angle, k) => mix(mix(angle(a.look), middle[k], leave), angle(b.look), arrive));
    if (read) { p.addScaledVector(a.look, a.drift * (read[i] || 0) * (1 - leave)); if (b !== a) p.addScaledVector(b.look, b.drift * (read[i + 1] || 0) * arrive); } this.out.turn = turn; this.out.tilt = tilt; this.out.shift = (a.shift ?? 1) * (1 - leave) + (b.shift ?? 1) * arrive; return this.out;
  }
}

// A camera stabiliser: every value follows its target through a critically damped spring, solved
// exactly for the time that passed, so uneven frame times never reach the picture.
class Steady {
  constructor(size, firmness) { this.w = firmness; this.now = new Float64Array(size); this.goal = new Float64Array(size); this.speed = new Float64Array(size); }
  set(goal) { this.now.set(goal); this.goal.set(goal); this.speed.fill(0); return this.now; }
  follow(goal, dt) {
    const { w, now, speed } = this, e = Math.exp(-w * dt);
    for (let i = 0; i < now.length; i++) { const v = (goal[i] - this.goal[i]) / dt, lag = 2 * v / w, d = now[i] - this.goal[i] + lag, s = speed[i] - v, t = (s + w * d) * dt; now[i] = goal[i] - lag + (d + t) * e; speed[i] = v + (s - w * t) * e; this.goal[i] = goal[i]; }
    return now;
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
  const walk = new Walk(world.rail, keys), stage = { walk, world, camera, renderer, value: 0, opened: false, rise: .3, aside: .34 };
  const pose = { yaw: 0, pitch: 0, wantYaw: 0, wantPitch: 0 }, steady = new Steady(6, 10), read = keys.map(() => 0), forced = new URLSearchParams(location.search).get('scene');
  let marks = [], here = 0, speed = 0, snap = true, cut = null, before = 0, stop = -1, width = 0, height = 0, ratio = Math.min(devicePixelRatio || 1, forced === 'low' ? 1 : 2), slow = 0, counted = 0, quiet = 0, calm = 0, tween = null, lost = false, opening = 0, dirty = true;

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    if (w !== width || Math.abs(h - height) > 0) { width = w; height = h; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = camera.aspect < .75 ? 50 : camera.aspect < 1.2 ? 45 : 41; camera.updateProjectionMatrix(); dirty = true; }
    measure();
  }
  // Each slide rests while it is read; the page between two slides is the walk.
  function measure() { const y = scrollY, view = innerHeight; marks = slides.map(({ el }) => { const r = el.getBoundingClientRect(), top = r.top + y; const to = Math.max(top + 1, top + r.height - view); return { from: top, to, long: clamp((to - top) / (view * .4)) }; }); }
  // Where the page is: slide, how far it has been read, and how far along the walk to the next one.
  function locate() {
    if (!stage.opened) return [0, 0, 0]; const y = scrollY; let i = 0; while (i < marks.length - 1 && y >= marks[i + 1].from - 1) i++;
    const m = marks[i], next = marks[i + 1]; return y <= m.to || !next ? [i, clamp((y - m.from) / (m.to - m.from)), 0] : [i, 1, clamp((y - m.to) / Math.max(1, next.from - m.to))];
  }
  const brisk = gap => 1 + Math.max(0, gap - 5) * .35, lasts = gap => gap < 5 ? gap : 5 + Math.log(brisk(gap)) / .35;
  stage.goTo = (index, seconds) => {
    measure(); index = clamp(index, 0, slides.length - 1); const from = scrollY, to = marks[index].from; clearTimeout(settle); if (reduced.matches) { tween = null; scrollTo({ top: to, behavior: 'instant' }); return; }
    // Far away in the menu: cut like a film and walk in, instead of racing past everything.
    if (Math.abs(index - stage.value) > 2.3 && !seconds) { tween = null; cut = { index, t: 0 }; host.dataset.cut = ''; return; }
    const gap = Math.abs(walk.timeOf(index) - here); tween = { index, from, to, t: 0, d: seconds || Math.max(.9, lasts(gap) + .5), rate: seconds ? Math.max(.2, gap / Math.max(.05, seconds - 1)) : 0 };
  };
  const cancel = () => { tween = null; };
  // A flick that stops half-way is finished as a walk to the slide it was heading for.
  let settle = 0, touching = false, scrolled = scrollY, heading = 1;
  const finish = () => { if (tween || cut || touching || !stage.opened || reduced.matches || forced === 'manual') return; const [i, , f] = locate(); if (f > 0) stage.goTo(f < .02 || f < .98 && heading < 0 ? i : i + 1); };
  addEventListener('scroll', () => { if (scrollY !== scrolled) heading = scrollY - scrolled; scrolled = scrollY; if (tween || cut) return; clearTimeout(settle); settle = setTimeout(finish, 130); }, { passive: true });
  addEventListener('wheel', cancel, { passive: true }); addEventListener('touchstart', () => { touching = true; cancel(); clearTimeout(settle); }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) addEventListener(type, () => { touching = false; clearTimeout(settle); settle = setTimeout(finish, 160); }, { passive: true }); addEventListener('keydown', cancel);
  stage.open = () => { stage.opened = true; measure(); };
  // Looking around: move the mouse, or drag sideways with a finger. Vertical drags stay native scrolling.
  let grab = null; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { pose.wantYaw = -(e.clientX / innerWidth - .5) * .16; pose.wantPitch = -(e.clientY / innerHeight - .5) * .07; } else if (grab) { pose.wantYaw = clamp((e.clientX - grab) / innerWidth * .75, -.38, .38); } }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') grab = e.clientX; }, { passive: true }); for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { if (grab !== null) { grab = null; pose.wantYaw = 0; } }, { passive: true });

  function frame(now) {
    if (stage.stopped) return; requestAnimationFrame(frame); if (lost) return;
    let dt = before ? (now - before) / 1000 : 1; if (forced !== 'manual' && dt < quiet) return; before = now; const real = dt; dt = Math.min(dt, .05); stage.step(dt, now / 1000, real);
  }
  stage.step = (dt, time, real = dt) => {
    real = clamp(real, .001, 1); if (cut && (cut.t += real) > .3) { const end = walk.timeOf(cut.index), way = Math.sign(cut.index - stage.value); measure(); scrollTo({ top: marks[cut.index].from, behavior: 'instant' }); here = clamp(end - way * 1.9, walk.timeOf(cut.index - 1), walk.timeOf(cut.index + 1)); speed = way * .8; snap = true; cut = null; delete host.dataset.cut; }
    if (tween) { tween.t += real / tween.d; const t = clamp(tween.t); scrollTo({ top: mix(tween.from, tween.to, t * t * (3 - 2 * t)), behavior: 'instant' }); }
    const [slide, seen, part] = locate(), start = walk.timeOf(slide), end = walk.timeOf(slide + 1); read.forEach((r, i) => { const want = (marks[i]?.long || 0) * (i < slide ? 1 : i === slide ? seen : 0); read[i] = snap || reduced.matches ? want : r + (want - r) * (1 - Math.exp(-dt * 3)); });
    // A finger leads the camera directly. Once it lets go, the camera already walks to the slide ahead.
    const free = part > .02 && part < .98 && !touching && forced !== 'manual', goal = tween ? walk.timeOf(tween.index) : cut ? here : free ? heading < 0 ? start : end : mix(start, end, part * part * (3 - 2 * part));
    if (tween?.t >= 1) tween = null;
    if (reduced.matches) { here = walk.timeOf(slide + Math.round(part)); speed = 0; snap = true; }
    // Small fixed steps, so a phone that draws few frames still arrives on time.
    else for (let n = Math.ceil(real * 240), h = real / n; n > 0; n--) { const gap = goal - here, limit = tween?.rate || brisk(Math.abs(gap)), want = clamp(gap * 2.2, -limit, limit); let push = (want - speed) * (1 - Math.exp(-h * 8.8)); if (want * speed >= 0 && Math.abs(want) > Math.abs(speed)) push = clamp(push, -2.4 * limit * h, 2.4 * limit * h); speed += push; here += speed * h; if (Math.abs(goal - here) < 2e-4 && Math.abs(speed) < 1e-3) { here = goal; speed = 0; } }
    here = clamp(here, 0, walk.clock.at(-1)); stage.value = walk.valueAt(here); if (Math.abs(stage.value - Math.round(stage.value)) < 1e-6) stage.value = Math.round(stage.value);
    const nearest = Math.round(stage.value); if (nearest !== stop) { stop = nearest; onStop?.(stop, walk.stops[stop]?.key); }
    if (stage.opened) opening = Math.min(1, opening + Math.min(real, .5) / (reduced.matches ? .01 : world.openSeconds || 3));
    const o = walk.pose(stage.value, reduced.matches ? null : read), aim = [o.p.x, o.p.y, o.p.z, o.turn, o.tilt, o.shift], held = snap ? steady.set(aim) : steady.follow(aim, real), pace = Math.hypot(...steady.speed); snap = false;
    const look = 1 - Math.exp(-dt * 3); pose.yaw += (pose.wantYaw - pose.yaw) * look; pose.pitch += (pose.wantPitch - pose.pitch) * look;
    camera.position.set(held[0], held[1], held[2]); camera.rotation.set(held[4] + pose.pitch, pose.yaw - held[3], 0, 'YXZ'); camera.updateMatrixWorld();
    // Lens shift, like an architecture photographer: the subject clears the text while walls stay upright.
    const wide = camera.aspect >= 1, shift = held[5]; camera.updateProjectionMatrix(); camera.projectionMatrix.elements[9] = -(wide ? 0 : stage.rise) * shift; camera.projectionMatrix.elements[8] = wide ? -stage.aside : 0; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const moving = pace > .002 || Math.abs(pose.wantYaw - pose.yaw) > .001 || Math.abs(pose.wantPitch - pose.pitch) > .001; stage.moving = moving;
    onFrame?.(stage.value, opening);
    const refresh = world.update({ dt, time, value: stage.value, stop: walk.stops[Math.min(walk.stops.length - 1, Math.floor(stage.value + .5))]?.key, opening, opened: stage.opened, camera, moving, reduced: reduced.matches });
    if (refresh || dirty) renderer.shadowMap.needsUpdate = true; dirty = false; renderer.render(scene, camera);
    quiet = moving || opening > 0 && opening < 1 ? calm : 1 / 34;
    // Give up resolution before giving up smoothness; a phone that still cannot keep up gets an even 30 pictures a second.
    if (moving && real < .25 && !forced && !calm) { slow += real; if (++counted >= 40) { const average = slow / counted; slow = counted = 0; const floor = average > .027 ? .9 : 1.25; if (average > .0215 && ratio <= floor) calm = 1 / 36; else if (average > .0215) { ratio = Math.max(floor, ratio * (average > .03 ? .7 : .84)); renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); if (ratio < 1.3) world.simplify?.(); } } }
  };
  renderer.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); lost = true; host.dataset.lost = ''; }); renderer.domElement.addEventListener('webglcontextrestored', () => { lost = false; delete host.dataset.lost; dirty = true; });
  addEventListener('resize', resize); const watcher = new ResizeObserver(measure); slides.forEach(({ el }) => watcher.observe(el)); resize();
  stage.measure = measure; stage.hours = world.hours; stage.jump = (value, open = 1) => { here = walk.timeOf(value); stage.value = value; speed = 0; tween = cut = null; snap = true; opening = open; };
  if (forced === 'manual') window.invitationStage = stage; else requestAnimationFrame(frame);
  stage.step(.016, 0); return stage;
}
