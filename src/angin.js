// One breeze for a whole page of plants. Every picture has a small map that says how far each spot is from its root, walking
// along the stem: red is when that spot has grown, green how far the wind can carry it. So a root stands still, a stem bends,
// and the flowers at its end nod last. One hidden WebGL canvas draws every plant; what comes out is copied to where it stands.
const PAD = .13, GUST = 6.2; // room around a picture for what bends out of it; seconds from one gust to the next
let gl = null, gone = false, at = {}, sheet, folder = ''; const plants = new Map();

const VERTEX = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FRAGMENT = `#version 300 es
precision highp float;uniform sampler2D uArt,uMap;uniform vec2 uSize;uniform float uBase,uTime,uGrow,uForce,uSide,uRatio;out vec4 o;
float gust(float t){float p=mod(t,${GUST.toFixed(1)});return smoothstep(0.,1.1,p)*(1.-smoothstep(1.4,3.9,p));}
float breeze(float t){return .34*sin(t*.93)+.2*sin(t*1.71+1.3)+gust(t)*(1.45+.38*sin(t*3.7));}
void main(){
  vec2 uv=vec2(gl_FragCoord.x,uSize.y-gl_FragCoord.y+uBase)/uSize*${(1 + 2 * PAD).toFixed(2)}-${PAD};vec2 far=texture(uMap,clamp(uv,.004,.996)).rg;
  float w=far.g,t=uTime-w*.55,b=breeze(t)*w*(.35+.65*w)*.056*uForce*uSide,f=w*.0025*uForce*(.6+1.5*gust(t));
  vec2 d=vec2(b,abs(b)*.42*w*uRatio)+f*vec2(sin(uTime*2.9+uv.x*17.+uv.y*9.),uRatio*cos(uTime*2.5+uv.x*11.-uv.y*15.));
  vec2 p=uv-d;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.){o=vec4(0.);return;}
  o=texture(uArt,p)*smoothstep(0.,.05,uGrow*1.055-texture(uMap,p).r-.001);
}`;
const load = src => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = fail; image.src = src; });
function texture(unit, image, mip) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, unit === 0); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, unit ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); if (mip) gl.generateMipmap(gl.TEXTURE_2D); for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value); return t; }
function setup() {
  const made = gl.createProgram(); for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader)); gl.attachShader(made, shader); }
  gl.linkProgram(made); gl.useProgram(made); at = Object.fromEntries(['uArt', 'uMap', 'uSize', 'uBase', 'uTime', 'uGrow', 'uForce', 'uSide', 'uRatio'].map(name => [name, gl.getUniformLocation(made, name)])); gl.uniform1i(at.uArt, 0); gl.uniform1i(at.uMap, 1); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0);
}
/** Where the pictures of the design live. False when this browser cannot draw the wind; the pictures then simply stand still. */
export function siapkan(where) {
  folder = where; if (gl || gone) return !gone;
  try { sheet = document.createElement('canvas'); sheet.width = sheet.height = 4; gl = sheet.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw new Error('WebGL2'); setup(); } catch { gone = true; gl = null; return false; }
  sheet.addEventListener('webglcontextlost', event => { event.preventDefault(); }); sheet.addEventListener('webglcontextrestored', () => { setup(); for (const plant of plants.values()) if (plant.images) upload(plant); });
  return true;
}
const upload = plant => { plant.art = texture(0, plant.images[0], true); plant.map = texture(1, plant.images[1], false); };
/** Fetches a plant and its map. */
export function tanam(name) {
  if (!plants.has(name)) { const plant = {}; plants.set(name, plant); plant.ready = Promise.all([load(`${folder}${name}.webp`), load(`${folder}angin/${name}.webp`)]).then(images => { plant.images = images; if (gl && !gl.isContextLost()) upload(plant); return true; }).catch(() => false); }
  return plants.get(name).ready;
}
/**
 * Draws a plant of `w` x `h` pixels at x, y of a 2D canvas. `waktu` in seconds; `letak` 0 to 1 from left to right, because a gust
 * reaches the left of the page first; `tumbuh` 0 to 1; `cermin` for a plant that is mirrored afterwards, so the wind keeps its direction.
 */
export function lukis(pen, name, x, y, w, h, { waktu = 0, letak = .5, tumbuh = 1, kuat = 1, cermin = false } = {}) {
  const plant = plants.get(name); if (!plant?.images || tumbuh <= 0) return; if (!gl || gl.isContextLost() || !plant.art) { pen.drawImage(plant.images[0], x, y, w, h); return; }
  const scale = Math.hypot(pen.getTransform().a, pen.getTransform().b), fit = Math.min(1, plant.images[0].naturalWidth * 1.15 / (w * scale)), wide = Math.max(2, Math.round(w * scale * fit * (1 + 2 * PAD))), tall = Math.max(2, Math.round(h * scale * fit * (1 + 2 * PAD)));
  if (sheet.width < wide + 3 || sheet.height < tall + 3) { sheet.width = Math.max(sheet.width, wide + 3); sheet.height = Math.max(sheet.height, tall + 3); }
  gl.viewport(0, sheet.height - tall, wide, tall); gl.scissor(0, sheet.height - tall - 3, wide + 3, tall + 3); /* and a margin, so nothing of a larger plant shines through at the edge */ gl.clear(gl.COLOR_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, plant.art); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, plant.map);
  gl.uniform2f(at.uSize, wide, tall); gl.uniform1f(at.uBase, sheet.height - tall); gl.uniform1f(at.uTime, waktu + 60 - letak * 1.1); gl.uniform1f(at.uGrow, tumbuh); gl.uniform1f(at.uForce, kuat); gl.uniform1f(at.uSide, cermin ? -1 : 1); gl.uniform1f(at.uRatio, w / h); gl.drawArrays(gl.TRIANGLES, 0, 3);
  pen.drawImage(sheet, 0, 0, wide, tall, x - w * PAD, y - h * PAD, w * (1 + 2 * PAD), h * (1 + 2 * PAD));
}

// The same breeze for what hangs or sits on a plant: a lantern swings with `embus`, a bird rides on its branch with `ayunan`.
const rise = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, gust = t => { const p = t % GUST; return rise(0, 1.1, p) * (1 - rise(1.4, 3.9, p)); };
export const embus = t => .34 * Math.sin(t * .93) + .2 * Math.sin(t * 1.71 + 1.3) + gust(t) * (1.45 + .38 * Math.sin(t * 3.7));
/** How far the spot at u, v (0 to 1) of a plant is carried right now, in parts of its width and height; the options are those of `lukis`. */
export function ayunan(name, u, v, { waktu = 0, letak = .5, kuat = 1, cermin = false } = {}) {
  const plant = plants.get(name); if (!plant?.images || !gl) return [0, 0]; const [art, map] = plant.images; if (!plant.read) { const c = document.createElement('canvas'); c.width = map.naturalWidth; c.height = map.naturalHeight; plant.read = c.getContext('2d', { willReadFrequently: true }); plant.read.drawImage(map, 0, 0); }
  const w = plant.read.getImageData(Math.floor(u * (map.naturalWidth - 1)), Math.floor(v * (map.naturalHeight - 1)), 1, 1).data[1] / 255, b = embus(waktu + 60 - letak * 1.1 - w * .55) * w * (.35 + .65 * w) * .056 * kuat; return [cermin ? -b : b, Math.abs(b) * .42 * w * art.naturalWidth / art.naturalHeight];
}

// ---- plants that stand on the page: each has a canvas of its own, which only lives while it is on screen
const moving = new Set(); let ticking = 0, last = 0, start = 0;
export const jam = () => (performance.now() - (start ||= performance.now())) / 1000;
function tick(now) { if (now - last > 30) { last = now; const time = jam(); for (const plant of moving) plant.step(time, now); } ticking = moving.size ? requestAnimationFrame(tick) : 0; }
/** Lets the picture in `holder` grow from its root and then stand in the wind. Resolves when it is grown. */
export async function tumbuhkan(holder, image, name, { lama = 2200, kuat = 1, cermin = false, langsung = false } = {}) {
  if (!gl || !await tanam(name) || !plants.get(name).art) return false; let canvas = null, pen, born = 0, seen = true, grown; const done = new Promise(resolve => { grown = resolve; });
  const piece = { step(time, now) {
    if (!canvas) return; const box = holder.getBoundingClientRect(), w = canvas.width / (1 + 2 * PAD), h = canvas.height / (1 + 2 * PAD); born ||= now; const u = langsung ? 1 : Math.min(1, (now - born) / lama), tumbuh = u >= 1 ? 1 : 1 - (1 - u) ** 1.7;
    pen.clearRect(0, 0, canvas.width, canvas.height); lukis(pen, name, w * PAD, h * PAD, w, h, { waktu: time, letak: (box.left + box.width / 2) / innerWidth, tumbuh, kuat, cermin }); if (u > .62) grown(true);
  } };
  const muncul = () => { if (canvas || !holder.offsetWidth) return; const scale = Math.min(2, devicePixelRatio || 1); canvas = document.createElement('canvas'); canvas.width = Math.round(holder.offsetWidth * scale * (1 + 2 * PAD)); canvas.height = Math.round(holder.offsetHeight * scale * (1 + 2 * PAD)); pen = canvas.getContext('2d'); canvas.setAttribute('aria-hidden', 'true'); canvas.className = 'angin'; canvas.style.cssText = `position:absolute;left:${-PAD * 100}%;top:${-PAD * 100}%;width:${(1 + 2 * PAD) * 100}%;height:${(1 + 2 * PAD) * 100}%;max-width:none`; piece.step(jam(), performance.now()); holder.append(canvas); holder.classList.add('berangin'); moving.add(piece); ticking ||= requestAnimationFrame(tick); };
  // Out of sight the still picture takes over again and the canvas gives its memory back.
  const rest = () => { moving.delete(piece); if (!canvas || !born) return; holder.classList.remove('berangin'); canvas.remove(); canvas.width = canvas.height = 0; canvas = null; langsung = true; grown(true); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? muncul() : rest(); }, { rootMargin: '12% 0px' }).observe(holder); if (seen) muncul(); return done;
}
