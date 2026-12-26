// Draws the painted designs: a living background and, above the text, every plant as its own piece.
// The pictures and the two theme-specific bits of shader come from the theme (taman.js, hanami.js, nil.js, kelir.js).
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
async function picture(src) { const image = new Image(); image.src = src; await image.decode(); return image; }
function texture(gl, image) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  return t;
}
function context(canvas, alpha) { const gl = canvas.getContext('webgl2', { alpha, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 tidak tersedia.'); return gl; }

// The paintings: one place, or several that dissolve into each other. Leaves stir, water ripples and mist
// drifts, all by moving where the paint is read. `paint` is the theme's own `vec3 garden(art, p, place, still)`
// and `vec3 air(c, s)`: the haze, which hangs in front of the screen and so never moves with the painting.
// `beyond`: how much sky and ground the theme paints itself above and below a picture, as shares of its height.
export async function createBackdrop(canvas, { folder, places, paint, beyond = [0, 0] }) {
  const gl = context(canvas, false), images = [await picture(folder + places[0].picture)], size = [images[0].naturalWidth, images[0].naturalHeight * (1 + beyond[0] + beyond[1])], art = []; let shader;
  const setup = () => {
    shader = program(gl, `void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`, `uniform sampler2D uArt,uOther;uniform vec4 uView,uNext;uniform vec3 uDusk;uniform vec2 uScreen,uPlace;uniform float uTime,uMist,uWarm,uMix,uLamp,uBlur;uniform vec3 uGo;out vec4 o;${NOISE}${paint}
      void main(){vec2 s=vec2(gl_FragCoord.x,uScreen.y-gl_FragCoord.y)/uScreen-.5;float still=1.-clamp(uBlur*.65,0.,1.);
        vec3 c=uMix<1.?garden(uArt,uView.xy+s*uView.zw,uPlace.x,still)*uDusk:vec3(0.);if(uMix>0.)c=mix(c,garden(uOther,uNext.xy+s*uNext.zw,uPlace.y,still),uMix);
        c=air(c,s+.5);c*=mix(vec3(1.),vec3(1.03,.985,.9),uWarm);c+=(hash(gl_FragCoord.xy)-.5)*.006;o=vec4(c,1.);}`);
    images.forEach((image, i) => { art[i] = texture(gl, image); });
  };
  setup();
  // The other places are far off; they arrive while the guest is still reading the cover.
  const rest = Promise.all(places.slice(1).map(async ({ picture: name }, i) => { const image = await picture(folder + name); images[i + 1] = image; if (!gl.isContextLost()) art[i + 1] = texture(gl, image); })).catch(error => console.warn('Sebagian latar belum termuat.', error));
  // `view`: centre x, centre y, width and height of the visible part, all as shares of the painting.
  // `go`: slides travelled, how fast, and where the front of the boat is (Sungai Nil).
  // `next` is where the guest is walking to, blended in by `blend`; `place` says which painting each one is.
  const draw = ({ view, next = view, blend = 0, place: [a, b = a] = [0], dusk = [1, 1, 1], lamp = 1, blur = 0, go = [0, 0, 1], time, mist, warm }) => {
    const { at, made } = shader; gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(made); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, art[b] || art[0]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, art[a] || art[0]); gl.uniform1i(at.uArt, 0); gl.uniform1i(at.uOther, 1);
    gl.uniform4f(at.uView, ...view); gl.uniform4f(at.uNext, ...next); gl.uniform2f(at.uPlace, art[a] ? a : 0, art[b] ? b : 0); gl.uniform3f(at.uDusk, ...dusk); gl.uniform1f(at.uLamp, lamp); gl.uniform1f(at.uMix, blend); gl.uniform1f(at.uBlur, blur); gl.uniform3f(at.uGo, ...go); gl.uniform2f(at.uScreen, canvas.width, canvas.height); gl.uniform1f(at.uTime, time); gl.uniform1f(at.uMist, mist); gl.uniform1f(at.uWarm, warm); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { gl, canvas, size, draw, setup, rest };
}

// Every plant is a small grid of points, so stems bend instead of turning like a card. A second,
// grey picture says when each spot of a plant appears: from its root along the stem to the leaf tips.
const COLUMNS = 6, ROWS = 12, FLOATS = 24, ROOM = 420;
export async function createPainter(canvas, { folder, plants, growth, building, wall: scenery }) {
  const gl = context(canvas, true), images = await Promise.all([plants.picture, growth, building.picture].map(name => picture(folder + name))), data = new Float32Array(ROOM * FLOATS); let piece, wall, art, grow, wood, grid, buffer, wallGrid;
  const setup = () => {
    piece = program(gl, `layout(location=0)in vec2 aQ;layout(location=1)in vec4 aUv;layout(location=2)in vec4 aBox;layout(location=3)in vec4 aTurn;layout(location=4)in vec4 aLife;layout(location=5)in vec4 aTint;layout(location=6)in vec4 aMore;
      uniform vec2 uScreen,uEye;uniform float uTime;out vec2 vUv;out vec4 vTint;out vec4 vLife;out vec2 vMore;
      void main(){vec2 pivot=aTurn.xy;vec2 l=(aQ-pivot)*aBox.zw;float h=pivot.y-aQ.y,away=abs(h);
        float bend=aLife.x*(.55*h*h+.45*away*away*away);l.y+=bend*bend*away*aBox.w*.45*sign(h);l.x+=bend*aBox.w+aLife.y*aBox.z*sin(uTime*1.9+aBox.x*.05+aQ.y*4.5+aQ.x*2.6)*away;
        l.x*=aMore.x;float z=l.x*sin(aTurn.w);l.x*=cos(aTurn.w);
        float c=cos(aTurn.z),s=sin(aTurn.z);l=mat2(c,s,-s,c)*l;vec2 p=aBox.xy+l;float w=1.-z/900.;p=uEye+(p-uEye)/w;
        vec2 g=p/uScreen*2.-1.;gl_Position=vec4(g.x*w,-g.y*w,0.,w);vUv=mix(aUv.xy,aUv.zw,aQ);vTint=aTint;vLife=vec4(aLife.zw,aMore.yz);vMore=vec2(aMore.w,0.);}`,
      `uniform sampler2D uArt,uGrow;uniform vec3 uShade;in vec2 vUv;in vec4 vTint;in vec4 vLife;in vec2 vMore;out vec4 o;
      void main(){vec4 c=texture(uArt,vUv,min(vLife.z,1.2)-.35);float t=texture(uGrow,vUv).r;float a=smoothstep(0.,.07,vLife.x*1.09-t)*vLife.y;
        float kind=floor(vLife.w+.5),own=clamp((vLife.w-kind)/.4,0.,1.);if(kind>3.5)c.rgb=mix(c.rgb,vTint.rgb*c.a*(.62+.42*dot(c.rgb,vec3(.3,.59,.11))/max(c.a,.001)),vTint.a);else if(kind>2.5)c.rgb=vTint.rgb*c.a*pow(clamp(c.rgb/max(c.a,.001),0.,1.),vec3(.78,1.06,1.42));else if(kind>.5)c=vec4(vTint.rgb,1.)*c.a;if(kind<1.5)c.rgb*=mix(uShade,vec3(1.),own);if(kind<.5)c.rgb=mix(c.rgb,vTint.rgb*c.a,vTint.a);c.rgb*=1.+vMore.x;if(kind>1.5&&kind<2.5)c.a=0.;o=c*a;}`);
    wall = program(gl, `uniform vec2 uScreen;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`,
      `uniform vec2 uScreen,uEye;uniform vec4 uDoor;uniform vec3 uSun;uniform float uScale,uFloor,uLight,uAlpha,uPixel,uTime,uNight;out vec4 o;${NOISE}${scenery}`);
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
  const parts = {}; for (const [sheet, { size, parts: list }] of [[0, plants], [1, building]]) for (const [name, [x, y, w, h, px, py]] of Object.entries(list)) parts[name] = { sheet, uv: [x / size[0], y / size[1], (x + w) / size[0], (y + h) / size[1]], ratio: h / w, pivot: [px, py] };
  let used = 0, runs = [], width = 1, height = 1; const eye = [0, 0], shade = [1, 1, 1];
  const painter = {
    gl, canvas, parts, setup, eye, shade,
    begin(w, h) { width = w; height = h; used = 0; runs = []; },
    // One piece, in CSS pixels. Order is depth: later pieces lie on top. `shade` is the light of the hour for
    // every piece; `own` is how much a piece keeps its own (a lit lantern). `flat` 1 is one colour, 2 adds light,
    // 3 dyes grey paper in `tint`, with warm shadows, whatever the hour; 4 is haze that keeps the drawing: coloured
    // paper turns to `tint` by the amount of `fog`.
    add(name, { x, y, w, h = w * parts[name].ratio, pivot = parts[name].pivot, uv = parts[name].uv, turn = 0, spin = 0, bend = 0, flutter = 0, grow = 1, alpha = 1, tint = [1, 1, 1], fog = 0, flip = 1, blur = 0, flat = 0, light = 0, own = 0 }) {
      if (used >= ROOM || alpha <= .003 || grow <= 0) return; const { sheet } = parts[name], reach = Math.hypot(w, h);
      if (x < -reach || x > width + reach || y < -reach || y > height + reach) return;
      const run = runs.at(-1); if (run?.sheet !== sheet || run.eye[0] !== eye[0] || run.eye[1] !== eye[1]) runs.push({ sheet, from: used, count: 0, eye: [...eye] }); runs.at(-1).count++;
      data.set([...uv, x, y, w, h, pivot[0], pivot[1], turn, spin, bend, flutter, grow, alpha, ...tint, fog, flip, blur, flat + own * .4, light], used++ * FLOATS);
    },
    wall(options) { runs.push({ wall: options, eye: [...eye] }); },
    draw(time) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!runs.length) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, used * FLOATS);
      for (const run of runs) {
        if (run.wall) { const { door, scale, floor, light, alpha, time: now = 0, night = 0, sun = [0, 0, 0] } = run.wall, { at, made } = wall; gl.useProgram(made); gl.bindVertexArray(wallGrid); gl.uniform2f(at.uScreen, width, height); gl.uniform1f(at.uPixel, canvas.height / height); gl.uniform2f(at.uEye, ...run.eye); gl.uniform4f(at.uDoor, ...door); gl.uniform1f(at.uScale, scale); gl.uniform1f(at.uFloor, floor); gl.uniform1f(at.uLight, light); gl.uniform1f(at.uAlpha, alpha); gl.uniform1f(at.uTime, now); gl.uniform1f(at.uNight, night); gl.uniform3f(at.uSun, ...sun); gl.drawArrays(gl.TRIANGLES, 0, 3); continue; }
        const { at, made } = piece; gl.useProgram(made); gl.bindVertexArray(grid); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); for (let i = 0; i < 6; i++) gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, FLOATS * 4, (run.from * FLOATS + i * 4) * 4);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, run.sheet ? null : grow); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, run.sheet ? wood : art); gl.uniform1i(at.uArt, 0); gl.uniform1i(at.uGrow, 1); gl.uniform3f(at.uShade, ...shade);
        gl.uniform2f(at.uScreen, width, height); gl.uniform2f(at.uEye, ...run.eye); gl.uniform1f(at.uTime, time); gl.drawElementsInstanced(gl.TRIANGLES, COLUMNS * ROWS * 6, gl.UNSIGNED_SHORT, 0, run.count);
      }
      gl.bindVertexArray(null);
    },
    get count() { return used; },
  };
  return painter;
}
