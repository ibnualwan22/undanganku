// Computes sky occlusion and lamp light for a 3D invitation and stores both as one
// greyscale WebP (sky on top, lamps below). Usage: node bake.mjs karpet|tirai [quality]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFile, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { cpus } from 'node:os';
import { BufferGeometry, BufferAttribute, Ray, Vector3, DoubleSide } from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const root = resolve(import.meta.dirname, '../..');
const scenes = {
  karpet: { module: 'src/scene-karpet-city.js', build: 'buildCity', out: 'karpet-light', receiverOnly: [9], bounce: .55, sky: true },
  tirai: { module: 'src/scene-tirai-hall.js', build: 'buildHall', out: 'tirai-light', receiverOnly: [], bounce: .6, sky: false },
};
const LAMP_MAX = 4, REACH = 15;

async function prepare(name) {
  const config = scenes[name], kit = (await import(resolve(root, config.module)))[config.build](), { width: W, height: H } = kit;
  const pos = new Float32Array(W * H * 3), nor = new Float32Array(W * H * 3), used = new Uint8Array(W * H);
  const position = [], uv = [], index = [];
  for (const c of kit.charts) {
    const base = position.length / 3;
    if (!config.receiverOnly.includes(c.zone)) { for (const v of c.p) position.push(v); for (const v of c.uv) uv.push(v); for (const i of c.ix) index.push(i + base); }
    const px = i => [c.uv[i * 2] * W - .5, c.uv[i * 2 + 1] * H - .5];
    for (let t = 0; t < c.ix.length; t += 3) {
      const id = [c.ix[t], c.ix[t + 1], c.ix[t + 2]], [a, b, d] = id.map(px), area = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]); if (Math.abs(area) < 1e-9) continue;
      const x0 = Math.max(c.px, Math.floor(Math.min(a[0], b[0], d[0]) - .5)), x1 = Math.min(c.px + c.tw - 1, Math.ceil(Math.max(a[0], b[0], d[0]) + .5)), y0 = Math.max(c.py, Math.floor(Math.min(a[1], b[1], d[1]) - .5)), y1 = Math.min(c.py + c.th - 1, Math.ceil(Math.max(a[1], b[1], d[1]) + .5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const k = y * W + x; let w1 = ((x - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (y - a[1])) / area, w2 = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area, w0 = 1 - w1 - w2;
        const inside = w0 >= -1e-4 && w1 >= -1e-4 && w2 >= -1e-4; if (!inside && (used[k] || Math.min(w0, w1, w2) < -.35)) continue; if (used[k] === 2) continue;
        w0 = Math.max(0, w0); w1 = Math.max(0, w1); w2 = Math.max(0, w2); const s = w0 + w1 + w2, w = [w0 / s, w1 / s, w2 / s];
        for (let q = 0; q < 3; q++) { pos[k * 3 + q] = w[0] * c.p[id[0] * 3 + q] + w[1] * c.p[id[1] * 3 + q] + w[2] * c.p[id[2] * 3 + q]; nor[k * 3 + q] = w[0] * c.n[id[0] * 3 + q] + w[1] * c.n[id[1] * 3 + q] + w[2] * c.n[id[2] * 3 + q]; }
        used[k] = inside ? 2 : 1;
      }
    }
  }
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3)); geometry.setIndex(new BufferAttribute(new Uint32Array(index), 1));
  const source = Uint32Array.from(index), bvh = new MeshBVH(geometry, { maxLeafSize: 6 });
  return { config, kit, W, H, pos, nor, used, bvh, source: geometry.index.array, uv: new Float32Array(uv), position: geometry.attributes.position.array };
}

if (!isMainThread) {
  const { name, part, parts, rays, shared } = workerData, s = await prepare(name), { W, H, pos, nor, used, bvh } = s;
  const lampA = new Float32Array(shared.lampA), skyA = new Float32Array(shared.skyA), lampB = new Float32Array(shared.lampB), skyB = new Float32Array(shared.skyB), direct = new Float32Array(shared.direct);
  const ray = new Ray(new Vector3(), new Vector3()), lamps = s.kit.lamps, mine = [];
  for (let k = 0; k < W * H; k++) if (used[k] && (k * 2654435761 >>> 0) % parts === part) mine.push(k);
  const hash = n => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); n = Math.imul(n ^ n >>> 12, 0x297a2d39); return ((n ^ n >>> 15) >>> 0) / 4294967296; };
  const start = k => { ray.origin.set(pos[k * 3] + nor[k * 3] * .025, pos[k * 3 + 1] + nor[k * 3 + 1] * .025, pos[k * 3 + 2] + nor[k * 3 + 2] * .025); };
  const lookup = (hit, map) => { const f = hit.faceIndex * 3, a = s.source[f], b = s.source[f + 1], c = s.source[f + 2], P = s.position, v0x = P[b * 3] - P[a * 3], v0y = P[b * 3 + 1] - P[a * 3 + 1], v0z = P[b * 3 + 2] - P[a * 3 + 2], v1x = P[c * 3] - P[a * 3], v1y = P[c * 3 + 1] - P[a * 3 + 1], v1z = P[c * 3 + 2] - P[a * 3 + 2], vx = hit.point.x - P[a * 3], vy = hit.point.y - P[a * 3 + 1], vz = hit.point.z - P[a * 3 + 2]; const d00 = v0x * v0x + v0y * v0y + v0z * v0z, d01 = v0x * v1x + v0y * v1y + v0z * v1z, d11 = v1x * v1x + v1y * v1y + v1z * v1z, d20 = vx * v0x + vy * v0y + vz * v0z, d21 = vx * v1x + vy * v1y + vz * v1z, den = d00 * d11 - d01 * d01 || 1, v = (d11 * d20 - d01 * d21) / den, w = (d00 * d21 - d01 * d20) / den, u = 1 - v - w; const x = Math.round((u * s.uv[a * 2] + v * s.uv[b * 2] + w * s.uv[c * 2]) * W - .5), y = Math.round((u * s.uv[a * 2 + 1] + v * s.uv[b * 2 + 1] + w * s.uv[c * 2 + 1]) * H - .5); return map[y * W + x] || 0; };
  const gather = (count, k, seed, visit) => { const n = [nor[k * 3], nor[k * 3 + 1], nor[k * 3 + 2]], l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l; const t = Math.abs(n[1]) < .9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]], tl = Math.hypot(...t); t[0] /= tl; t[1] /= tl; t[2] /= tl; const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]], r0 = hash(k + seed), r1 = hash(k * 3 + seed + 7); for (let i = 0; i < count; i++) { const e = (i + r0) / count, p = 6.28318 * (i * .61803399 + r1), r = Math.sqrt(e), z = Math.sqrt(1 - e), x = Math.cos(p) * r, y = Math.sin(p) * r; ray.direction.set(t[0] * x + b[0] * y + n[0] * z, t[1] * x + b[1] * y + n[1] * z, t[2] * x + b[2] * y + n[2] * z); visit(bvh.raycastFirst(ray, DoubleSide), ray.direction); } };
  const barrier = () => new Promise(done => { parentPort.once('message', done); parentPort.postMessage('step'); });
  for (const k of mine) { // lamps, seen as small spheres
    start(k); let sum = 0;
    for (let i = 0; i < lamps.length; i++) { const L = lamps[i], dx = L.p[0] - ray.origin.x, dy = L.p[1] - ray.origin.y, dz = L.p[2] - ray.origin.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > REACH * REACH) continue; const d = Math.sqrt(d2), cos = (dx * nor[k * 3] + dy * nor[k * 3 + 1] + dz * nor[k * 3 + 2]) / d; if (cos <= 0) continue; const E = L.i * cos / (d2 + .35) * (1 - (d / REACH) ** 4); if (E < .002) continue; let seen = 0; const samples = E > .05 ? 6 : 3; for (let q = 0; q < samples; q++) { const h = hash(k * 13 + i * 71 + q), g = hash(k * 7 + i * 31 + q * 5) * 6.283, zz = h * 2 - 1, rr = Math.sqrt(1 - zz * zz) * L.r * 1.7; const tx = dx + Math.cos(g) * rr, ty = dy + zz * L.r * 1.7, tz = dz + Math.sin(g) * rr, tl = Math.hypot(tx, ty, tz); ray.direction.set(tx / tl, ty / tl, tz / tl); const hit = bvh.raycastFirst(ray, DoubleSide); if (!hit || hit.distance > tl - L.r * .8 - .12) seen++; } sum += E * seen / samples; }
    direct[k] = sum * 2.6;
  }
  await barrier();
  for (const k of mine) { start(k); let sky = 0, lamp = 0; gather(rays, k, 0, (hit, d) => { if (!hit) sky += d.y > -.02 ? 1 : .35; else { lamp += lookup(hit, direct); if (!s.config.sky) sky += Math.min(1, hit.distance / 7) * .8; } }); skyA[k] = sky / rays; lampA[k] = lamp / rays * s.config.bounce; }
  await barrier();
  const again = Math.ceil(rays / 2);
  for (const k of mine) { start(k); let sky = 0, lamp = 0; gather(again, k, 991, hit => { if (hit) { sky += lookup(hit, skyA); lamp += lookup(hit, lampA); } }); skyB[k] = skyA[k] + sky / again * s.config.bounce; lampB[k] = direct[k] + lampA[k] + lamp / again * s.config.bounce; }
  parentPort.postMessage('done');
} else {
  const name = process.argv[2], rays = Number(process.argv[3] || 96); if (!scenes[name]) throw new Error('Pilih karpet atau tirai.');
  console.time('bake'); const s = await prepare(name), { W, H, used, kit } = s, size = W * H * 4, parts = Math.max(1, Math.min(8, cpus().length));
  const shared = Object.fromEntries(['direct', 'skyA', 'lampA', 'skyB', 'lampB'].map(key => [key, new SharedArrayBuffer(size)]));
  await new Promise((finish, fail) => { let waiting = 0, done = 0; const workers = Array.from({ length: parts }, (_, part) => { const w = new Worker(new URL(import.meta.url), { workerData: { name, part, parts, rays, shared } }); w.on('error', fail); w.on('message', m => { if (m === 'step') { if (++waiting === parts) { waiting = 0; workers.forEach(o => o.postMessage('go')); } } else if (++done === parts) { workers.forEach(o => o.terminate()); finish(); } }); return w; }); });
  // smooth inside each chart, then let the borders bleed outwards
  const finish = map => {
    let out = new Float32Array(map); for (let pass = 0; pass < 2; pass++) { const src = out; out = new Float32Array(src); for (const c of kit.charts) for (let y = c.py; y < c.py + c.th; y++) for (let x = c.px; x < c.px + c.tw; x++) { const k = y * W + x; if (!used[k]) continue; let sum = src[k] * 2, n = 2; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = x + dx, Yy = y + dy, q = Yy * W + X; if (X < c.px || Yy < c.py || X >= c.px + c.tw || Yy >= c.py + c.th || !used[q]) continue; const f = Math.abs(src[q] - src[k]) < .12 + src[k] * .25 ? 1 : .15; sum += src[q] * f; n += f; } out[k] = sum / n; } }
    const filled = Uint8Array.from(used, v => v ? 1 : 0); for (let pass = 0; pass < 5; pass++) { const known = Uint8Array.from(filled); for (const c of kit.charts) for (let y = c.py; y < c.py + c.th; y++) for (let x = c.px; x < c.px + c.tw; x++) { const k = y * W + x; if (known[k]) continue; let sum = 0, n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = x + dx, Yy = y + dy, q = Yy * W + X; if (X >= c.px && Yy >= c.py && X < c.px + c.tw && Yy < c.py + c.th && known[q]) { sum += out[q]; n++; } } if (n) { out[k] = sum / n; filled[k] = 1; } } } return out;
  };
  const sky = finish(new Float32Array(shared.skyB)), lamp = finish(new Float32Array(shared.lampB)), bytes = Buffer.alloc(W * H * 2); let peak = 0;
  for (let k = 0; k < W * H; k++) { bytes[k] = Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, sky[k])))); bytes[W * H + k] = Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, lamp[k] / LAMP_MAX)))); peak = Math.max(peak, lamp[k]); }
  const pgm = resolve(root, 'public/assets/scenes', s.config.out + '.pgm'), webp = pgm.replace('.pgm', '.webp'); await writeFile(pgm, Buffer.concat([Buffer.from(`P5\n${W} ${H * 2}\n255\n`), bytes]));
  const result = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', pgm, '-c:v', 'libwebp', '-quality', '90', '-compression_level', '6', webp], { stdio: 'inherit' }); await rm(pgm); if (result.status) process.exit(result.status);
  console.timeEnd('bake'); console.log(`${s.config.out}.webp ${W}×${H * 2}, lampu tertinggi ${peak.toFixed(2)}`);
}
