// The cloth of the photo booth, drawn by one small shader: the backdrop of a slide, the next backdrop
// being pulled across it on its rail, and the two halves in front of the booth, with the couple's names
// printed on them. Everything is folded, lit and shaded from the same description of the cloth.
const VERTEX = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;uniform float uPixel,uTime,uDraw,uOpen,uHem,uRush,uFlash,uSway,uFold;uniform vec3 uBack,uNext,uDoor,uInk;uniform sampler2D uNames;uniform vec4 uBox;
out vec4 o;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// Height of the cloth. x is measured along the cloth itself, so gathering it brings the folds closer.
float cloth(vec2 m,float seed){
  float fall=m.y/uSize.y,x=m.x/uFold+seed+.55*(noise(vec2(m.x*.011+seed*3.1,fall*.9+seed))-.5)+.16*(noise(vec2(m.x*.02+seed,fall*2.4-uTime*.06))-.5)+sin(uTime*.55+m.x*.012+fall*2.2)*(.02+uRush*.12)*fall;
  float each=noise(vec2(x*.83+seed*9.,2.)),fold=sin(x*6.2832-1.2);
  return fold*(.72+.5*each)+.24*sin(x*12.566+each*4.+fall*1.4)*(.4+.6*fall)+.2*noise(vec2(x*1.7,fall*5.+seed));
}
// \`deep\`: how strongly the folds stand out; a gathered curtain is much deeper than a drawn one.
vec3 lit(vec3 dye,vec2 m,float seed,float gather,out float slope){
  float deep=mix(1.75,.62,clamp(gather,0.,1.)),h=cloth(m,seed),hx=cloth(m+vec2(1.6,0.),seed),hy=cloth(m+vec2(0.,5.),seed);slope=(hx-h)*deep;
  vec3 n=normalize(vec3(-(hx-h)*deep*4.6/max(gather,.22)*.62,-(hy-h)*1.1,1.));
  float face=dot(n,normalize(vec3(-.52,-.3,.8))),low=smoothstep(-1.15,.75,h),fall=m.y/uSize.y;
  float light=clamp(.36+.72*face,0.,1.3)*mix(1.-.34*deep,1.04,low);
  // Pinched into pleats where it hangs from the rail, and darker towards the floor.
  light*=1.-.2*smoothstep(.55,1.1,fall);light*=.86+.14*smoothstep(0.,.05,fall+(h*.012));
  float weave=noise(vec2(m.x*2.6,m.y*.55))*.5+noise(vec2(m.x*.6,m.y*2.9))*.5;
  vec3 shade=dye*dye*mix(vec3(.5,.42,.55),vec3(.9),.25),c=mix(shade,dye,smoothstep(.12,.92,light));
  c+=dye*max(light-.86,0.)*.62+vec3(1.,.97,.9)*pow(max(face,0.),14.)*.075;return c*(1.+(weave-.5)*.085);
}
void main(){
  vec2 s=vec2(gl_FragCoord.x,uSize.y*uPixel-gl_FragCoord.y)/uPixel;float slope;vec3 c;
  // 1. The backdrop that hangs there, and 2. the next one, pulled in from the right.
  float edge=uSize.x*(1.-uDraw)-6.*sin(s.y*.012+uTime*.9)*uDraw*(1.-uDraw)*4.-uDraw*8.;
  if(uDraw>0.&&s.x>edge){float w=max(uSize.x-edge,1.),g=clamp(w/uSize.x,.02,1.);c=lit(uNext,vec2((s.x-edge)/g,s.y),3.7,g,slope);
    float hem=s.x-edge;c*=mix(.72,1.,smoothstep(0.,2.2,hem))*mix(1.12,1.,smoothstep(3.,13.,hem));c=mix(c,c*.82,smoothstep(1.3,.2,abs(hem-14.))*(1.-smoothstep(.97,1.,uDraw)));}
  else{c=lit(uBack,s,1.3,1.,slope);if(uDraw>0.)c*=1.-.5*exp(-(edge-s.x)/26.)*smoothstep(0.,.05,uDraw);}
  // 3. The booth itself: two halves that open to the sides, and the lit floor under their hem.
  if(uOpen<1.){
    float half_=uSize.x*.5*(1.-uOpen)*1.012-uOpen*26.,right=step(uSize.x*.5,s.x),x=mix(s.x,uSize.x-s.x,right),lean=5.*sin(s.y*.009+uTime*.8+right*2.)*sin(3.14159*uOpen);
    float w=half_+lean,g=clamp(w/(uSize.x*.5),.04,1.),in_=w-x;
    if(in_>0.){
      float mx=x/g;vec2 m=vec2(mix(mx,uSize.x-mx,right),s.y);float lift=cloth(m,7.1)*3.4,hem=uHem+lift;
      if(s.y<hem){
        vec3 d=lit(uDoor,m,7.1,g,slope);vec2 q=(m+vec2(slope*15.,lift*.35)-uBox.xy)/uBox.zw;
        if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float ink=texture(uNames,q).a;float keep=dot(d,vec3(.333))/max(dot(uDoor,vec3(.333)),.01);d=mix(d,uInk*clamp(.34+.72*keep,0.,1.12),ink*.965);}
        float seam=in_;d*=mix(.62,1.,smoothstep(0.,2.4,seam))*mix(1.1,1.,smoothstep(3.,12.,seam));
        float foot=hem-s.y;d*=mix(.66,1.,smoothstep(0.,2.5,foot));d=mix(d,d*.8,smoothstep(1.2,.2,abs(foot-15.)));
        // The flash inside shines through the cloth.
        vec2 f=(s-vec2(uSize.x*.5,uHem*.62))/vec2(uSize.x*.62,uHem*.42);d+=(uDoor*1.15+.16)*uFlash*exp(-dot(f,f)*1.5);
        c=d;
      }else{
        float down=(s.y-uHem)/max(uSize.y-uHem,1.),skirting=smoothstep(.34,.355,down);vec3 wall=vec3(.93,.885,.80),floor_=vec3(.78,.70,.60)*(1.-.12*noise(vec2(s.x*.06,s.y*.9)));
        c=mix(wall,floor_,skirting)*mix(1.,.86,smoothstep(.3,.36,down)*(1.-smoothstep(.36,.46,down)));c*=mix(.42,1.,smoothstep(0.,30.,s.y-hem));c*=.86+.14*exp(-pow((s.x/uSize.x-.5)*2.,2.)*1.6);c+=vec3(.5,.48,.44)*uFlash*(1.-.4*down);
      }
    }else c*=1.-.55*exp(in_/30.)*smoothstep(0.,.08,1.-uOpen);
  }
  c+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*.013;o=vec4(c,1.);
}`;

export function createCurtain(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2 tidak tersedia.');
  let at = {}, names = null, texture = null;
  const paint = () => { if (!names || !texture) return; gl.bindTexture(gl.TEXTURE_2D, texture); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, names); gl.generateMipmap(gl.TEXTURE_2D); };
  const setup = () => {
    const made = gl.createProgram(); for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader)); gl.attachShader(made, shader); }
    gl.linkProgram(made); if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(made)); gl.useProgram(made);
    at = {}; for (let i = 0; i < gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(made, i); at[name] = gl.getUniformLocation(made, name); }
    texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture); for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); paint();
  };
  setup();
  const draw = ({ size: [w, h], pixel, time, back, next = back, draw: drawn = 0, open = 1, door = back, ink = [1, .96, .88], hem = h, rush = 0, flash = 0, box = [0, 0, 1, 1], fold = 58 }) => {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(at.uSize, w, h); gl.uniform1f(at.uPixel, pixel); gl.uniform1f(at.uTime, time); gl.uniform1f(at.uDraw, drawn); gl.uniform1f(at.uOpen, open); gl.uniform1f(at.uHem, hem); gl.uniform1f(at.uRush, rush); gl.uniform1f(at.uFlash, flash); gl.uniform1f(at.uFold, fold);
    gl.uniform3f(at.uBack, ...back); gl.uniform3f(at.uNext, ...next); gl.uniform3f(at.uDoor, ...door); gl.uniform3f(at.uInk, ...ink); gl.uniform4f(at.uBox, ...box); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { gl, draw, setup, setNames(picture) { names = picture; paint(); } };
}
