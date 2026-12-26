// Sungai Nil: the guest sits in a boat. A papyrus sheet rolls up, the reeds part, and every swipe rows one
// slide further: lilies in the morning, pyramids at sunset, the quay of old Cairo by lantern light.
// This is its theme: the river and its light, the boat, the birds and the lanterns. garden.js does the
// travelling and growing, nil-sets.js says what stands where, nil-papers.js makes the papers.
import { BANKS, FRAME, RIG } from './nil-atlas.js';
import { cloths, framePapers } from './nil-papers.js';
import { gatePlants, passing, placeOf, plant, shadows, viewOf } from './nil-sets.js';
import { clamp, mix, smooth } from './slide-walk.js';

const { PI, sin, cos, abs, max, min, exp } = Math, out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, ease = t => t * t * (3 - 2 * t);
const WARM = [1, .66, .28], HORIZON = .64;

// A clay lamp burns with a real flame: a soft outer one, a bright inner one, and light on whatever is near.
function flame({ painter, shine, flicker, wind, time, gust, still }, x, y, h, common, on = 1) {
  if (on <= .02) return; const live = flicker(time, x * .1), lean = still() ? 0 : wind(time * 1.6, x * .03) * .1 - gust * .5, tall = h * (.88 + .16 * live) * on, lit = { ...common, flat: 1, fog: 0, own: 1, turn: lean, bend: lean * .5 };
  shine(x, y - h * .35, h * 5.4, common.alpha, on * live * .5, WARM); shine(x, y - h * .35, h * 1.9, common.alpha, on * live * .7, WARM);
  painter.add('api', { x, y, w: h * .62, h: tall, ...lit, tint: [1, .56, .14], alpha: common.alpha * .95 }); painter.add('api', { x, y: y - h * .03, w: h * .34, h: tall * .66, ...lit, tint: [1, .9, .58] });
}
const lamp = (kit, x, y, w, common, on) => { const flip = common.flip || 1, { ratio } = kit.painter.parts.pelita; kit.painter.add('pelita', { x, y, w, ...common, own: max(common.own || 0, on * .45) }); flame(kit, x + w * .43 * flip, y - w * ratio * .56, w * .3, common, on); };

// A bird in flight: the far wing, the body, the near wing. Two pictures per wing, one raised and one lowered.
function flier({ painter }, name, x, y, w, { flip = 1, turn = 0, beat = 1 }, common) {
  const side = beat > 0 ? 'atas' : 'bawah', open = .22 + .78 * abs(beat), c = cos(turn), s = sin(turn);
  const wing = far => { const part = `${name}-${side}${far}`, [dx, dy, share] = RIG[name][side + far], a = dx * w * flip, b = dy * w; painter.add(part, { x: x + a * c - b * s, y: y + a * s + b * c, w: share * w, h: share * w * painter.parts[part].ratio * open, ...common, flip, turn, light: far ? -.06 : 0 }); };
  wing('-jauh'); painter.add(name, { x, y, w, ...common, flip, turn }); wing('');
}
const beating = (time, speed, seed = 0) => { const v = sin(time * speed + seed); return v > 0 ? v ** .8 : -((-v) ** .7) * .85; };

const draw = {
  // Lily pads with whatever floats on them.
  apung(item, kit) {
    const { painter, t, x, y, w, near, common, time, still, blow, night } = kit, k = w / 118, dip = still() ? 0 : sin(time * .9 + item.x * .05) * 1.1 * near, g = out(t), drift = blow * 1.6 * near;
    painter.add('riak', { x: x + drift, y: y + 3 * near, w: w * 1.16, h: w * .3, ...common, flip: 1, flat: 1, own: 1, tint: [1, .98, .92], alpha: common.alpha * .26 * t });
    painter.add(item.s, { x: x + drift, y: y + dip * .4, w: w * (.5 + .5 * g), ...common, alpha: common.alpha * min(1, t * 3) });
    for (const [s, dx, up, size, start, flip] of item.on) {
      const own = clamp((t - start * .6) / (1 - start * .6)); if (!own) continue; const px = x + drift + dx * k, py = y + dip - up * k, look = { ...common, flip };
      if (s === 'pelita') lamp(kit, px, py + 6 * k, size * k, { ...look, alpha: common.alpha * min(1, own * 2) }, own * night);
      else painter.add(s, { x: px, y: py, w: size * k * max(0, back(own)), ...look, turn: (1 - out(own)) * -.5 * flip + blow * .03, own: common.own + .2 * night, grow: min(1, own * 1.6) });
    }
  },
  // A felucca crossing behind the lilies, with its reflection.
  layar(item, kit) {
    const { painter, set, camera, y, near, common, time, still, W } = kit, w = item.w * near, long = W + item.w * 2.2, gone = still() ? item.every * (item.way > 0 ? .72 : .66) : max(0, set.t - item.at) + item.every * .16, at = gone % item.every / item.every, x0 = -item.w * 1.1 + (item.way > 0 ? at : 1 - at) * long, x = camera.eye[0] + (x0 - camera.eye[0]) * near, { uv, ratio } = painter.parts[item.s], rock = still() ? 0 : sin(time * .8 + item.w) * .012, common2 = { ...common, flip: item.way };
    painter.add(item.s, { x, y: y - 2 * near, w, h: w * ratio * .72, uv: [uv[0], uv[3], uv[2], uv[1]], pivot: [.5, .07], turn: -rock, flutter: .02, blur: 1.6, ...common2, alpha: common.alpha * .24 });
    painter.add(item.s, { x, y, w, turn: rock, ...common2 }); painter.add('riak', { x, y: y + 1, w: w * .98, h: w * .07, ...common2, flat: 1, own: 1, tint: [1, .97, .9], alpha: common.alpha * .5 });
  },
  // An egret crosses the sky now and then.
  burung(item, kit) {
    const { set, camera, near, common, time, still } = kit; if (still() || set.t < item.at) return; const at = (set.t - item.at) % item.every / item.for; if (at > 1) return;
    const [tx, ty] = item.to, x0 = mix(item.x, tx, at), y0 = mix(item.y, ty, at) - sin(at * PI) * 26 + sin(time * 1.3) * 3, { eye } = camera, flip = Math.sign(tx - item.x), glide = smooth(.45, .52, at) * smooth(.72, .62, at), beat = mix(beating(time, 10.5), .55, glide);
    flier(kit, item.s, eye[0] + (x0 - eye[0]) * near, eye[1] + (y0 - eye[1]) * near - beat * 2.4, item.w * near, { flip, turn: -.06 * flip, beat }, { ...common, flip });
  },
  // Startled from the reeds when the sheet rolls up.
  lepas(item, kit) {
    const { set, camera, near, common, time, still, x, y } = kit; if (still() || set.freed === undefined) return; const at = clamp((time - set.freed - item.at) / item.for); if (at <= 0 || at >= 1) return;
    const go = at ** 1.35, dx = (item.to[0] - item.x) * go, dy = (item.to[1] - item.y) * go ** .8, size = item.w * near ** .4 * (.8 + .5 * at); flier(kit, item.s, x + dx, y + dy + sin(at * 9 + item.at * 5) * 5, size, { flip: 1, turn: -.3 * (1 - at), beat: beating(time, 14, item.at * 7) }, { ...common, flip: 1, alpha: min(1, at * 7) });
  },
  // The hoopoe brings the letter, lets go of it above the paper, and settles on the rod to listen.
  hudhud(item, kit) {
    const { painter, set, near, common, time, still, x, y, w, W, H } = kit, T = still() ? 99 : set.open, spot = (px, py) => [x + (px - item.x) * near, y + (py - item.y) * near], drop = [item.mid, item.roll[1] - 40], from = [W + 90, H * .02], leave = .95;
    if (T < leave + .3) { // the letter, first in its claws, then falling into place
      const fall = clamp((T - leave) / .2), k = ease(clamp(T / leave)), [px, py] = spot(mix(from[0], drop[0], out(clamp(T / leave))), mix(from[1], drop[1], k) + 25 * (w / near / 78)); const [ex, ey] = spot(item.mid, item.roll[1] + 6);
      painter.add('surat', { x: mix(px, ex, fall), y: mix(py, ey, fall * fall), w: w * .92, turn: .12 * (1 - fall) - .36 * fall, ...common, flip: 1, alpha: common.alpha * smooth(leave + .3, leave + .18, T) });
    }
    if (T < leave + .75) {
      const near1 = T < leave, k = near1 ? T / leave : (T - leave) / .75, a = near1 ? from : drop, b = near1 ? drop : [item.x, item.y - 34], e = near1 ? out(k) : ease(k), [px, py] = spot(mix(a[0], b[0], e), mix(a[1], b[1], near1 ? ease(k) : k) - (near1 ? sin(k * PI) * -8 : sin(k * PI) * 30)), flip = near1 ? -1 : 1;
      flier(kit, 'terbang', px, py, w * 1.12, { flip, turn: (near1 ? .1 : -.16) * flip * -1, beat: beating(time, 21) }, common); return;
    }
    const s = T - leave - .75, hop = clamp((s - .9) / .28), dip = s < .3 ? sin(s / .3 * PI) * 3 : -sin(hop * PI) * 7, nod = still() ? 0 : max(0, sin(time * .7 + 1) - .82) * .5; painter.add('hudhud', { x, y: y + dip * near, w, ...common, flip: hop > .5 ? -1 : 1, turn: nod * (hop > .5 ? -1 : 1) });
  },
  pelita(item, kit) { const { t, x, y, w, common } = kit; lamp(kit, x, y, w * (.8 + .2 * out(t)), { ...common, alpha: common.alpha * min(1, t * 2.4), own: .55 }, smooth(.45, 1, t)); },
  // Ropes of lanterns across the street. The couple lit the first few; every wish lights one more.
  untai(item, kit) {
    const { painter, shine, flicker, wind, still, t, x, y, near, common, time, gust, shown, camera } = kit, alpha = common.alpha * (1 - smooth(10, 90, camera.read)); if (alpha <= 0) return;
    const u = item.u * near, kinds = ['fanus-merah', 'fanus-kuning', 'fanus-hijau'], look = { ...common, alpha }, move = i => still() ? 0 : wind(time * .7, i * 1.9) * .6 + gust, spots = [], drop = 1 - out(clamp(t * 1.5));
    item.ropes.forEach(([top, tilt, sag, n], r) => {
      const at = v => { const c = 4 * v * (1 - v); return [x + v * item.w * near, y + (top + tilt * v + sag * c) * u + move(r) * 2.4 * c * u - drop * 120 * u]; }, parts = 26;
      for (let i = 0; i < parts; i++) { const [ax, ay] = at(i / parts), [bx, by] = at((i + 1) / parts); painter.add('polos', { x: ax, y: ay, w: Math.hypot(bx - ax, by - ay) + 1, h: 1.5 * u, pivot: [0, .5], turn: Math.atan2(by - ay, bx - ax), ...look, flat: 1, fog: 0, own: .8, tint: [.62, .5, .36] }); }
      for (let i = 0; i < n; i++) spots.push([at((i + .5 + (r % 2 ? .12 : -.06)) / n), r, i, abs(i + .5 - n / 2) + r * .4]);
    });
    // They light up from the middle outwards.
    spots.map((spot, i) => [...spot, i]).sort((a, b) => a[3] - b[3] || a[4] - b[4]).forEach(([[px, py], r, i], order) => {
      const s = kinds[(i + r * 2) % 3], first = order < item.first, on = first ? smooth(.5 + order * .06, .7 + order * .06, t) : clamp(item.first + shown - order), turn = move(r * 3 + i * 1.3) * .055, w = 25 * u, { ratio } = painter.parts[s], power = on * flicker(time, i * 3 + r) * (1 + .8 * sin(min(1, on) * PI) * (first ? 0 : 1)), cx = px - sin(turn) * w * ratio * .55, cy = py + cos(turn) * w * ratio * .55;
      painter.add(s, { x: px, y: py - 1, w, turn, ...look, own: max(.08, on), light: on * .16 }); shine(cx, cy, w * 3.4, alpha, power * .62, WARM); shine(cx, cy, w * 1.25, alpha, power * .6, s === 'fanus-hijau' ? [.75, 1, .45] : s === 'fanus-merah' ? [1, .4, .22] : WARM);
    });
  },
  // Reeds at the poles. They lean out of the way as the sheet goes up.
  sibak(item, kit) {
    const { painter, camera, t, x, y, w, near, blow, common } = kit, open = item.part * camera.open, grow = 1 - (1 - t) ** 2; painter.add(item.s, { x: x + open * 34 * near, y, w: w * (.9 + .1 * grow), bend: blow * .05 + open * .34, turn: open * .12, flutter: .008, grow, ...common });
  },
};

// Two poles in the water, a beam lashed across, and the sheet that hangs from it. The sheet itself is ordinary
// HTML; here it only gets its length and its distance, in step with the painted roll.
function drawFrame({ painter, piece, wind, still, look, time, W, H, night, gust, gate, set, push, doors, read }) {
  const { cover, u, sheet } = gate, scale = exp(push * (cover ? 2.5 : -1.9)), eye = [W / 2, H * HORIZON], alpha = cover ? 1 - smooth(.42, .72, push) : 1 - smooth(.62, .95, push), el = cloths[cover ? 'sampul' : 'penutup'];
  if (el) {
    const left = 1 - doors, clip = left > .999 ? '' : `inset(-20px -30px ${((1 - left) * 100).toFixed(2)}% -30px)`, move = scale === 1 ? '' : `scale(${scale.toFixed(4)})`; if (el.dataset.clip !== clip) { el.dataset.clip = clip; el.style.clipPath = clip; el.style.visibility = left < .002 ? 'hidden' : ''; }
    if (el.dataset.move !== move) { el.dataset.move = move; el.style.transformOrigin = `${eye[0] - sheet.x}px ${eye[1] - sheet.y + read}px`; el.style.transform = move; }
  }
  if (alpha <= 0) return; if (cover && doors > .06) set.freed ??= time; if (cover && doors === 0) set.freed = undefined;
  const at = (x, y) => [eye[0] + (x - eye[0]) * scale - look.yaw * 18, eye[1] + (y - read - eye[1]) * scale + look.pitch * 18], blur = cover ? min(2, push * 3) : 0, l = gate.x - gate.w / 2, r = gate.x + gate.w / 2, base = gate.y + gate.h, k = u * scale, common = { alpha, blur, fog: cover ? 0 : clamp(push * .8) }, own = night * .24;
  painter.eye.splice(0, 2, ...eye);
  for (const [i, x] of [l, r].entries()) { // the poles, their reflection and the rings around their feet
    const [px, top] = at(x, gate.y - (24 + i * 7) * u), [, foot] = at(x, base), long = foot - top; painter.add('tiang', { x: px, y: foot, w: long * .3, h: 15 * k, turn: PI / 2, ...common, alpha: alpha * .22, blur: 2.4, flutter: .015 });
    painter.add('tiang', { x: px, y: top, w: long + 3 * k, h: 15 * k, turn: PI / 2 + (i ? .006 : -.005), flip: 1, ...common, own }); painter.add('riak', { x: px, y: foot + 2 * k, w: 62 * k, h: 15 * k, ...common, flat: 1, own: .8, tint: [1, .98, .92], alpha: alpha * .5 });
  }
  const thick = mix(10, 28, doors ** .7) * k, [cx, cy] = at(W / 2, sheet.y + sheet.h * (1 - doors)), sway = still() ? 0 : wind(time * .7, 2) * .0016 * (1 + gust); // the roll gathers what has gone up
  painter.add('gulung', { x: cx, y: cy + thick * .2 + 4, w: (sheet.w + 14 * u) * scale, h: thick, turn: sway, ...common, flat: 1, fog: 0, own: 1, tint: [.16, .1, .04], alpha: alpha * .22, blur: 2.5 }); painter.add('gulung', { x: cx, y: cy + thick * .2, w: (sheet.w + 12 * u) * scale, h: thick, turn: sway, ...common, own: night * .8 });
  const [bx, by] = at(gate.x, gate.y); painter.add('palang', { x: bx, y: by, w: (gate.w + 58 * u) * scale, h: 14 * k, ...common, own }); for (const [i, x] of [l, r].entries()) { const [px, py] = at(x, gate.y); painter.add('tali', { x: px, y: py, w: 27 * k, turn: i ? .1 : -.06, ...common, own }); }
  const camera = { f: 0, gate: scale, push: cover ? push : 0, open: cover ? ease(clamp(doors)) : 0, blur, alpha, eye, real: 0, read: 0 }; for (const item of set.items) piece(item, set, camera, time, -read);
}

// The bow of the boat, always ahead of the guest. It dips under the edge when a long paper needs the room.
let sunk = 0, wake = 0;
function front(kit) {
  const { painter, still, time, W, H, tall, floor, night, real, value, foot, speed } = kit, wide = W >= H, w = wide ? min(400, W * .4, H * .5) : min(W * .9, H * .42, 420), h = w * painter.parts.haluan.ratio, rest = floor + (wide ? 10 : 16 - 24 * smooth(.2, .9, value)) - h, need = foot ? clamp(foot + 34 - rest, 0, h + 70) : 0, calm = 1 - clamp(abs(speed) * 2.4), swell = still() ? 0 : sin(time * .95) * 1.5 * calm;
  sunk = still() ? need : sunk + ((need > h * .34 ? h + 70 : need) - sunk) * (1 - exp(-real * (need > sunk ? 3.2 : 2.6))); wake += (clamp(speed * 1.2, -.4, 1) - wake) * (1 - exp(-real * 3)); const y = rest + h + sunk + swell - (still() ? 0 : wake * 5), top = y - h, turn = still() ? 0 : sin(time * .68) * .006 * calm; if (top > tall + 20) return 1;
  painter.eye.splice(0, 2, W / 2, H * HORIZON); painter.add('haluan', { x: W / 2, y: y + 6, w: w * 1.03, turn, flat: 1, own: 1, tint: [.05, .1, .12], alpha: .24, blur: 3.4 }); painter.add('haluan', { x: W / 2, y, w, turn });
  const lw = w * .088, lx = W / 2 + turn * h, ly = top + h * .345, on = night * kit.flicker(time, 4), { ratio } = painter.parts['fanus-kuning']; // a lantern stands on the foredeck
  painter.add('cahaya', { x: lx, y: ly, w: lw * 1.7, h: lw * .5, flat: 1, own: 1, tint: [.1, .05, .02], alpha: .36 }); painter.add('fanus-kuning', { x: lx, y: ly, w: lw, pivot: [.5, .97], turn, own: max(.12, on), light: on * .14 }); kit.shine(lx, ly - lw * ratio * .4, lw * 6.4, 1, on * .6, WARM); kit.shine(lx, ly - lw * ratio * .4, lw * 1.5, 1, on * .7, WARM);
  return clamp(top / tall, 0, 1);
}

export const theme = {
  folder: '/assets/nil/', plants: { ...BANKS, picture: 'tepian.webp' }, growth: 'tumbuh.webp', building: { ...FRAME, picture: 'tiang.webp' },
  // `shade` is the light on every plant, `mist` what they fade into, `dusk` the light on the way there.
  places: [
    { picture: 'pagi.webp', mist: [.93, .935, .86], shade: [1, 1, 1], dusk: [1, 1, 1], night: 0 },
    { picture: 'senja.webp', mist: [.985, .85, .73], shade: [1, .94, .86], dusk: [1.02, .92, .84], night: .35 },
    { picture: 'malam.webp', mist: [.09, .13, .24], shade: [.5, .54, .7], dusk: [.46, .44, .68], night: 1 },
  ],
  // Palms and reeds stir on the banks; the river runs towards the boat, faster while it moves. By place:
  // light through the mist, gold under the sun, windows that light up one by one and tremble in the water.
  paint: `const vec3 LAMPS[9]=vec3[9](vec3(.145,.385,.072),vec3(.905,.44,.06),vec3(.262,.465,.042),vec3(.795,.485,.042),vec3(.352,.485,.03),vec3(.692,.505,.03),vec3(.42,.482,.028),vec3(.597,.525,.026),vec3(.472,.515,.022));
      float level(float place){return place<.5?.636:place<1.5?.684:.692;}
      float below(vec2 p,float place){float x=p.x;
        if(place<.5)return p.y-max(mix(.852,.688,smoothstep(.27,.46,x)),mix(.64,.778,smoothstep(.62,.95,x)));
        if(place<1.5)return p.y-max(mix(.8,.688,smoothstep(.2,.43,x)),mix(.688,.772,smoothstep(.62,1.,x)))-smoothstep(.4,.2,x)*smoothstep(.83,.9,p.y)*.3;
        return p.y-mix(.742,.7,smoothstep(.15,.24,x));}
      vec3 garden(sampler2D art,vec2 p,float place,float still){
        float wet=smoothstep(0.,.028,below(p,place)),e=max(p.y-level(place),0.),n=0.,m=0.;vec2 q=p;bool night=place>1.5;
        if(!night&&wet<1.){float side=abs(p.x-.5),leaf=smoothstep(.12,.3,side)*smoothstep(.17,.27,p.y)*(1.-wet);if(place>.5)leaf*=1.-smoothstep(.575,.6,p.y)*smoothstep(.72,.7,p.y)*smoothstep(.42,.36,side);
          q+=(vec2(noise(p*vec2(9.,15.)+uTime*.27),noise(p*vec2(9.,15.)+9.-uTime*.23))-.5)*.0032*leaf*still;}
        if(wet>0.){float s=log(e+.035)*15.-uGo.x*9.-uTime*.24,k=(p.x-.5)/(e+.07);n=noise(vec2(k*2.6+uTime*.1,s));m=noise(vec2(k*4.6-uTime*.13+5.,s*1.7+3.));
          q+=vec2(n+m-1.,(n-.5)*.55)*(.0012+e*.02)*wet*(.55+.45*still);}
        vec3 c=texture(art,clamp(q,.002,.998),uBlur).rgb;float g=smoothstep(.62,.95,n*.62+m*.6)*wet*(.4+.6*still);
        if(place<.5)return c+vec3(1.,.98,.88)*g*.17;
        if(!night){float sun=p.x-.612;return c+vec3(1.,.8,.52)*g*(.12+.4*exp(-sun*sun/.011));}
        float bright=max(c.r,max(c.g,c.b));vec2 moon=(p-vec2(.236,.114))*vec2(1.,1.8);c*=1.+step(p.y,.36)*step(.05,length(moon))*smoothstep(.4,.75,bright)*(noise(p*90.+uTime*.9)-.35)*.9;
        float gold=max(c.r-c.b,0.),all=smoothstep(0.,1.,uLamp);c*=mix(1.,mix(.42,1.,all)*(1.+(n-.42)*1.5),wet*smoothstep(.06,.3,gold));c+=vec3(.42,.5,.72)*g*.13;
        for(int i=0;i<9;i++){vec3 l=LAMPS[i];vec2 d=(p-l.xy)*vec2(1.,1.35);float near=exp(-dot(d,d)/(l.z*l.z)),on=smoothstep(float(i),float(i)+.9,uLamp*10.),live=.95+.05*sin(uTime*(3.+float(i)*.7)+float(i)*2.);c*=mix(1.,mix(.34,1.,on),near);c+=vec3(1.,.55,.2)*near*on*.11*live;}
        return c;}
      vec3 haze(float place){return place<.5?vec3(.955,.955,.9):place<1.5?vec3(.99,.87,.75):vec3(.085,.125,.23);}
      vec3 air(vec3 c,vec2 s){float day=1.-mix(min(uPlace.x,1.),min(uPlace.y,1.),uMix),dark=mix(step(1.5,uPlace.x),step(1.5,uPlace.y),uMix),m=cloud(vec2(s.x*2.-uTime*.013,s.y*3.4))*smoothstep(.42,.57,s.y)*(1.-smoothstep(.62,.8,s.y))*day;
        c=mix(c,mix(haze(uPlace.x),haze(uPlace.y),uMix),clamp(m*.4+uMist,0.,1.));
        float d=s.y-uGo.z;if(d>0.&&uGo.z<.995){float run=min(abs(uGo.y)*1.5,1.),x=abs((s.x-.5)*uScreen.x/uScreen.y),edge=x-d*1.22-.004,n=noise(vec2(edge*62.,d*34.-uGo.x*30.-uTime*1.1)),wide=.02+d*(.12+.42*run),l=smoothstep(-.012,.006,edge)*(1.-smoothstep(wide*.35,wide,edge));
          c=mix(c,mix(vec3(1.,.99,.95),vec3(.5,.6,.78),dark),l*smoothstep(.42,.78,n)*(.3+.5*run)*smoothstep(0.,.02,d)*smoothstep(.95,.88,uGo.z));}
        return c;}`,
  wall: 'void main(){o=vec4(0.);}', // out here there is no wall
  haze: .36, // how much mist lies over the water halfway between two slides of the same place
  waits: true, // what is fixed to a paper appears after the paper has opened
  gate: {
    // The frame is built around the sheet, wherever the page has put it.
    fit({ W, H, wide, cover, sheet }) { const u = wide ? 1.18 : min(1.12, max(.8, W / 390)), y = sheet.y - 1, w = min(sheet.w + 44 * u, W - 26), bottom = sheet.y + sheet.h, base = max(bottom + (cover ? 34 : 44) * u, H * (cover ? wide ? .74 : HORIZON + .055 : wide ? .83 : .735)); // the poles stand in the river, not on its bank
      const button = base + min(66 * u, max(32, H * .066)); return { x: W / 2, y, w, h: base - y, u, sheet, foot: cover ? button + 4 : bottom + 14 * u, button }; },
    draw: drawFrame,
  },
  draw, front,
  passed(s, kit) { if (s !== 'pelita') return; const { x, y, w, alpha, common, night } = kit; flame(kit, x + w * .43 * common.flip, y - w * kit.painter.parts.pelita.ratio * .56, w * .3, { ...common, alpha }, night); },
  lane: wide => wide ? [.7, .33] : [.645, .33], // where the river lies, far away and close by
  own: { bloom: .34, stem: .24, lantern: .3, pelita: .5, hudhud: .5, burung: .3, apung: .16 },
  petals: { own: .9, parts: ['cahaya'], size: [4, 5], fog: .85, calm: 9, rush: 1.15, drift: -9, tint: i => [[1, .9, .62], [1, .97, .85], [1, .82, .48]][i % 3] },
  rain: () => ({ most: 8, rate: 1.1 }),
  framePapers, plant, passing, gatePlants, shadows, viewOf, placeOf,
};
