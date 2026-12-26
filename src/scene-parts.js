import { T, color, canvas, canvasTexture, photoTexture, glsl } from './scene-engine.js';
import { random, archOutline } from './scene-kit.js';
import { normalizePortrait } from './portraits.js';

// Collects many small shapes into one mesh so each prop costs one draw call.
export class Soup {
  constructor() { this.position = []; this.normal = []; this.color = []; this.glow = []; }
  add(geometry, hex, { at = [0, 0, 0], rotate, scale, glow = 0 } = {}) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry.clone(); if (!g.attributes.normal) g.computeVertexNormals();
    const m = new T.Object3D(); m.position.set(...at); if (rotate) m.rotation.set(...rotate); if (scale) m.scale.set(...[].concat(scale, scale, scale).slice(0, 3)); m.updateMatrix(); g.applyMatrix4(m.matrix);
    const c = color(hex); for (const v of g.attributes.position.array) this.position.push(v); for (const v of g.attributes.normal.array) this.normal.push(v);
    for (let i = 0; i < g.attributes.position.count; i++) { this.color.push(c.r, c.g, c.b); this.glow.push(glow); } g.dispose(); geometry.dispose(); return this;
  }
  build() { const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1]]) g.setAttribute(k, new T.Float32BufferAttribute(this[k], n)); return g; }
}
export const lathe = (points, segments = 16) => new T.LatheGeometry(points.map(p => new T.Vector2(...p)), segments);

export function instances(geometry, material, points, place, { shadow = false } = {}) {
  const mesh = new T.InstancedMesh(geometry, material, Math.max(1, points.length)), o = new T.Object3D(); mesh.count = points.length;
  points.forEach((p, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); place(o, p, i); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }); mesh.instanceMatrix.needsUpdate = true; mesh.castShadow = shadow; mesh.frustumCulled = false; return mesh;
}

export function palms(list, seed = 4) {
  const R = random(seed), soup = new Soup();
  for (const [x, z, h, k] of list) {
    const lean = (R() - .5) * .7, twist = (R() - .5) * .5, path = new T.CatmullRomCurve3([new T.Vector3(x, 0, z), new T.Vector3(x + lean * .2, h * .5, z + twist * .2), new T.Vector3(x + lean, h, z + twist)]);
    soup.add(new T.TubeGeometry(path, 9, .13 * k, 7), '#7a2a20'); soup.add(new T.SphereGeometry(.3 * k, 10, 8), '#6b2a1c', { at: [x + lean, h - .1, z + twist] });
    const v = [], top = new T.Vector3(x + lean, h, z + twist), count = 14;
    for (let i = 0; i < count; i++) {
      const a = i / count * 6.283 + R() * .3, L = (2 + R() * .6) * k, lift = .8 + R() * .7, side = new T.Vector3(-Math.sin(a), 0, Math.cos(a)), at = t => new T.Vector3(top.x + Math.cos(a) * L * t, top.y + lift * k * t - 1.9 * k * t * t, top.z + Math.sin(a) * L * t);
      for (let j = 1; j < 14; j++) { const t = j / 14, p = at(t), q = at(Math.min(1, t + .062)), w = .52 * k * Math.sin(Math.PI * Math.min(1, t * .85 + .12)), out = at(Math.min(1.1, t + .17)); for (const s of [-1, 1]) { const e = out.clone().addScaledVector(side, s * w); e.y -= .22 * k; v.push(p.x, p.y, p.z, q.x, q.y, q.z, e.x, e.y, e.z); } }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); soup.add(g, '#2f7558');
  }
  return soup.build();
}

// Arch-shaped panel (photo) with a raised frame. `outline` is a list of [x, y].
export function archShape(outline) { const s = new T.Shape(); outline.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; }
export function offsetOutline(line, by) {
  const n = line.length; return line.map((p, i) => { const a = line[(i + n - 1) % n], b = line[(i + 1) % n], e = [p[0] - a[0], p[1] - a[1]], f = [b[0] - p[0], b[1] - p[1]], el = Math.hypot(...e) || 1, fl = Math.hypot(...f) || 1, x = -(e[1] / el + f[1] / fl), y = e[0] / el + f[0] / fl, l = Math.hypot(x, y) || 1, k = by / Math.max(.45, l / 2); return [p[0] + x / l * k, p[1] + y / l * k]; });
}
export function arch(w, h, options) { return archOutline(w, h, { wide: 1, pointed: .55, steps: 14, ...options }).filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-4); }

// Fits a photo like CSS `object-fit: cover`, honouring the crop chosen by the couple.
export function fitPhoto(geometry, box, texture, crop) {
  const { width, height } = texture.image, { x, y, zoom } = normalizePortrait(crop, 2), a = box.w / box.h, b = width / height, w = (b > a ? a / b : 1) / zoom, h = (b > a ? 1 : b / a) / zoom, u0 = (1 - w) * x / 100, v0 = (1 - h) * (1 - y / 100), p = geometry.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = u0 + (p.getX(i) - box.x) / box.w * w; uv[i * 2 + 1] = v0 + (p.getY(i) - box.y) / box.h * h; } geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
}
export function photoMaterial(shared, { warm = '#ffffff', idle = '#8d1a1c' } = {}) {
  return new T.ShaderMaterial({ uniforms: { ...shared, map: { value: null }, ready: { value: 0 }, warm: { value: color(warm) }, idle: { value: color(idle) }, bright: { value: 1 } },
    vertexShader: `varying vec2 q;varying float vFar;void main(){q=uv;vec4 v=modelViewMatrix*vec4(position,1.);vFar=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform sampler2D map;uniform float ready,bright;uniform vec3 warm,idle;varying vec2 q;varying float vFar;uniform vec3 uHaze;uniform vec2 uHazeRange;void main(){gl_FragColor=vec4(mix(idle,texture2D(map,q).rgb*warm,ready)*bright,1.);${glsl.applyHaze}
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
}
export async function loadPhoto(mesh, box, src, crop) {
  if (!src) return false; try { const t = await photoTexture(src); fitPhoto(mesh.geometry, box, t, crop); mesh.material.uniforms.map.value = t; mesh.userData.fade = true; return true; } catch { return false; }
}

// One line of lettering as a transparent texture.
export function lettering(lines, { font, size = 200, lineHeight = 1, pad = .12, ink = '#fff', rtl = false } = {}) {
  const [probe, m] = canvas(8, 8); m.font = font.replace('$', size); if (rtl) m.direction = 'rtl';
  const box = lines.map(line => m.measureText(line)), widest = Math.max(...box.map(b => b.actualBoundingBoxLeft + b.actualBoundingBoxRight)), up = box[0].actualBoundingBoxAscent, down = box.at(-1).actualBoundingBoxDescent, w = Math.ceil(widest + size * pad * 2), h = Math.ceil(up + down + (lines.length - 1) * size * lineHeight + size * pad * 2), scale = Math.min(1, 1600 / w), [c, x] = canvas(Math.ceil(w * scale), Math.ceil(h * scale));
  x.scale(scale, scale); x.font = font.replace('$', size); x.fillStyle = ink; if (rtl) x.direction = 'rtl'; x.textAlign = 'left'; lines.forEach((line, i) => { const b = box[i]; x.textAlign = 'center'; const middle = (b.actualBoundingBoxRight - b.actualBoundingBoxLeft) / 2; m.textAlign = 'center'; const cb = m.measureText(line), off = (cb.actualBoundingBoxRight - cb.actualBoundingBoxLeft) / 2; x.fillText(line, w / 2 - off, up + size * pad + i * size * lineHeight); m.textAlign = 'start'; });
  return { canvas: c, texture: canvasTexture(c, { srgb: false, anisotropy: 8 }), ratio: w / h };
}
