// Draws the painted garden: a living background and, above the text, every plant as its own piece.
import { FLOWERS, GATE } from './taman-atlas.js';

const FOLDER = '/assets/taman/';
const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float cloud(vec2 p){return noise(p)*.55+noise(p*2.13+7.)*.3+noise(p*4.4+3.)*.15;}`;

function program(gl, vertex, fragment) {
  const made = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) { const shader = gl.createShader(type); gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader)); gl.attachShader(made, shader); }
  gl.linkProgram(made); if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(made));
  const at = {}; for (let i = 0; i < gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(made, i); at[name] = gl.getUniformLocation(made, name); }
  return { made, at };
}
async function picture(name) { const image = new Image(); image.src = FOLDER + name; await image.decode(); return image; }
function texture(gl, image) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  return t;
}
function context(canvas, alpha) { const gl = canvas.getContext('webgl2', { alpha, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 tidak tersedia.'); return gl; }

// The garden painting. Leaves stir, the pond ripples and mist drifts, all by moving where the paint is read.
export async function createBackdrop(canvas) {
  const gl = context(canvas, false), image = await picture('taman.webp'), size = [image.naturalWidth, image.naturalHeight]; let shader, tex;
  const setup = () => {
    shader = program(gl, `void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`, `uniform sampler2D uArt;uniform vec4 uView,uNext;uniform vec2 uScreen;uniform float uTime,uMist,uWarm,uMix,uBlur;out vec4 o;${NOISE}
      vec3 paint(vec2 p,float still){
        float pond=smoothstep(.715,.745,p.y)*(1.-smoothstep(.86,.9,p.y))*smoothstep(.42,.56,p.x-(p.y-.72)*-.35);
        float crown=(1.-smoothstep(.34,.6,p.y))*(1.-smoothstep(.12,.34,abs(p.x-.5)*-1.+.5));
        vec2 q=p;q.x+=(sin(p.y*120.+uTime*1.1)+sin(p.y*62.-uTime*.8))*.0008*pond*still;q.y+=sin(p.x*36.+uTime*.9)*.0004*pond*still;
        q+=(vec2(noise(p*10.+uTime*.28),noise(p*10.+9.-uTime*.24))-.5)*.0028*crown*still;
        return texture(uArt,clamp(q,.002,.998),uBlur).rgb;}
      void main(){vec2 s=vec2(gl_FragCoord.x,uScreen.y-gl_FragCoord.y)/uScreen-.5;float still=1.-clamp(uBlur*.65,0.,1.);
        vec3 c=uMix<1.?paint(uView.xy+s*uView.zw,still):vec3(0.);if(uMix>0.)c=mix(c,paint(uNext.xy+s*uNext.zw,still),uMix);
        float mist=cloud(vec2((s.x+.5)*2.2-uTime*.014,(s.y+.5)*3.2))*smoothstep(.22,.5,s.y+.5)*(1.-smoothstep(.6,.88,s.y+.5));
        c=mix(c,vec3(.965,.95,.89),clamp(mist*.42+uMist,0.,1.));c*=mix(vec3(1.),vec3(1.03,.985,.9),uWarm);c+=(hash(gl_FragCoord.xy)-.5)*.006;o=vec4(c,1.);}`);
    tex = texture(gl, image);
  };
  setup();
  // `view`: centre x, centre y, width and height of the visible part, all as shares of the painting.
  // `next` is a second place, blended in by `blend` while the guest walks there.
  const draw = ({ view, next = view, blend = 0, blur = 0, time, mist, warm }) => { const { at, made } = shader; gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(made); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform4f(at.uView, ...view); gl.uniform4f(at.uNext, ...next); gl.uniform1f(at.uMix, blend); gl.uniform1f(at.uBlur, blur); gl.uniform2f(at.uScreen, canvas.width, canvas.height); gl.uniform1f(at.uTime, time); gl.uniform1f(at.uMist, mist); gl.uniform1f(at.uWarm, warm); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return { gl, canvas, size, draw, setup };
}

// Every plant is a small grid of points, so stems bend instead of turning like a card. A second,
// grey picture says when each spot of a plant appears: from its root along the stem to the leaf tips.
const COLUMNS = 6, ROWS = 12, FLOATS = 24, ROOM = 420;
export async function createPainter(canvas) {
  const gl = context(canvas, true), images = await Promise.all(['bunga.webp', 'tumbuh.webp', 'gebyok.webp'].map(picture)), data = new Float32Array(ROOM * FLOATS); let piece, wall, art, grow, wood, grid, buffer, wallGrid;
  const setup = () => {
    piece = program(gl, `layout(location=0)in vec2 aQ;layout(location=1)in vec4 aUv;layout(location=2)in vec4 aBox;layout(location=3)in vec4 aTurn;layout(location=4)in vec4 aLife;layout(location=5)in vec4 aTint;layout(location=6)in vec4 aMore;
      uniform vec2 uScreen,uEye;uniform float uTime;out vec2 vUv;out vec4 vTint;out vec4 vLife;out vec2 vMore;
      void main(){vec2 pivot=aTurn.xy;vec2 l=(aQ-pivot)*aBox.zw;float h=pivot.y-aQ.y,away=abs(h);
        float bend=aLife.x*(.55*h*h+.45*away*away*away);l.y+=bend*bend*away*aBox.w*.45*sign(h);l.x+=bend*aBox.w+aLife.y*aBox.z*sin(uTime*1.9+aBox.x*.05+aQ.y*4.5+aQ.x*2.6)*away;
        l.x*=aMore.x;float z=l.x*sin(aTurn.w);l.x*=cos(aTurn.w);
        float c=cos(aTurn.z),s=sin(aTurn.z);l=mat2(c,s,-s,c)*l;vec2 p=aBox.xy+l;float w=1.-z/900.;p=uEye+(p-uEye)/w;
        vec2 g=p/uScreen*2.-1.;gl_Position=vec4(g.x*w,-g.y*w,0.,w);vUv=mix(aUv.xy,aUv.zw,aQ);vTint=aTint;vLife=vec4(aLife.zw,aMore.yz);vMore=vec2(aMore.w,0.);}`,
      `uniform sampler2D uArt,uGrow;in vec2 vUv;in vec4 vTint;in vec4 vLife;in vec2 vMore;out vec4 o;
      void main(){vec4 c=texture(uArt,vUv,min(vLife.z,1.2)-.35);float t=texture(uGrow,vUv).r;float a=smoothstep(0.,.07,vLife.x*1.09-t)*vLife.y;
        if(vLife.w>.5)c=vec4(vTint.rgb,1.)*c.a;else c.rgb=mix(c.rgb,vTint.rgb*c.a,vTint.a);c.rgb*=1.+vMore.x;o=c*a;}`);
    wall = program(gl, `uniform vec2 uScreen;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`,
      `uniform vec2 uScreen,uEye;uniform vec4 uDoor;uniform float uScale,uFloor,uLight,uAlpha,uPixel;out vec4 o;${NOISE}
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
        c+=(hash(gl_FragCoord.xy)-.5)*.012;o=vec4(c,1.)*uAlpha;}`);
    [art, grow, wood] = images.map(image => texture(gl, image));
    const points = [], order = []; for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLUMNS; x++) points.push(x / COLUMNS, y / ROWS);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLUMNS; x++) { const i = y * (COLUMNS + 1) + x; order.push(i, i + 1, i + COLUMNS + 1, i + 1, i + COLUMNS + 2, i + COLUMNS + 1); }
    grid = gl.createVertexArray(); gl.bindVertexArray(grid);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
    buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribDivisor(i + 1, 1); }
    gl.bindVertexArray(null); wallGrid = gl.createVertexArray(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };
  setup();
  const parts = {}; for (const [sheet, { size, parts: list }] of [[0, FLOWERS], [1, GATE]]) for (const [name, [x, y, w, h, px, py]] of Object.entries(list)) parts[name] = { sheet, uv: [x / size[0], y / size[1], (x + w) / size[0], (y + h) / size[1]], ratio: h / w, pivot: [px, py] };
  let used = 0, runs = [], width = 1, height = 1; const eye = [0, 0];
  const painter = {
    gl, canvas, parts, setup, eye,
    begin(w, h) { width = w; height = h; used = 0; runs = []; },
    // One piece, in CSS pixels. Order is depth: later pieces lie on top.
    add(name, { x, y, w, h = w * parts[name].ratio, pivot = parts[name].pivot, uv = parts[name].uv, turn = 0, spin = 0, bend = 0, flutter = 0, grow = 1, alpha = 1, tint = [1, 1, 1], fog = 0, flip = 1, blur = 0, flat = 0, light = 0 }) {
      if (used >= ROOM || alpha <= .003 || grow <= 0) return; const { sheet } = parts[name], reach = Math.hypot(w, h);
      if (x < -reach || x > width + reach || y < -reach || y > height + reach) return;
      const run = runs.at(-1); if (run?.sheet !== sheet || run.eye[0] !== eye[0] || run.eye[1] !== eye[1]) runs.push({ sheet, from: used, count: 0, eye: [...eye] }); runs.at(-1).count++;
      data.set([...uv, x, y, w, h, pivot[0], pivot[1], turn, spin, bend, flutter, grow, alpha, ...tint, fog, flip, blur, flat, light], used++ * FLOATS);
    },
    wall(options) { runs.push({ wall: options, eye: [...eye] }); },
    draw(time) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!runs.length) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, used * FLOATS);
      for (const run of runs) {
        if (run.wall) { const { door, scale, floor, light, alpha } = run.wall, { at, made } = wall; gl.useProgram(made); gl.bindVertexArray(wallGrid); gl.uniform2f(at.uScreen, width, height); gl.uniform1f(at.uPixel, canvas.height / height); gl.uniform2f(at.uEye, ...run.eye); gl.uniform4f(at.uDoor, ...door); gl.uniform1f(at.uScale, scale); gl.uniform1f(at.uFloor, floor); gl.uniform1f(at.uLight, light); gl.uniform1f(at.uAlpha, alpha); gl.drawArrays(gl.TRIANGLES, 0, 3); continue; }
        const { at, made } = piece; gl.useProgram(made); gl.bindVertexArray(grid); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); for (let i = 0; i < 6; i++) gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, FLOATS * 4, (run.from * FLOATS + i * 4) * 4);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, run.sheet ? null : grow); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, run.sheet ? wood : art); gl.uniform1i(at.uArt, 0); gl.uniform1i(at.uGrow, 1);
        gl.uniform2f(at.uScreen, width, height); gl.uniform2f(at.uEye, ...run.eye); gl.uniform1f(at.uTime, time); gl.drawElementsInstanced(gl.TRIANGLES, COLUMNS * ROWS * 6, gl.UNSIGNED_SHORT, 0, run.count);
      }
      gl.bindVertexArray(null);
    },
    get count() { return used; },
  };
  return painter;
}
