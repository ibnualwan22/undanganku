// The walk between slides, shared by the 3D scenes and the painted garden. It turns scrolling into
// one steady movement: `value` is the slide number plus how far along the way to the next one.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// A camera stabiliser: every value follows its target through a critically damped spring, solved
// exactly for the time that passed, so uneven frame times never reach the picture.
export class Steady {
  constructor(size, firmness) { this.w = firmness; this.now = new Float64Array(size); this.goal = new Float64Array(size); this.speed = new Float64Array(size); }
  set(goal) { this.now.set(goal); this.goal.set(goal); this.speed.fill(0); return this.now; }
  follow(goal, dt) {
    const { w, now, speed } = this, e = Math.exp(-w * dt);
    for (let i = 0; i < now.length; i++) { const v = (goal[i] - this.goal[i]) / dt, lag = 2 * v / w, d = now[i] - this.goal[i] + lag, s = speed[i] - v, t = (s + w * d) * dt; now[i] = goal[i] - lag + (d + t) * e; speed[i] = v + (s - w * t) * e; this.goal[i] = goal[i]; }
    return now;
  }
}

// `timeOf(value)` is how many seconds of walking lie before a point of the route, `valueAt` the reverse.
// With `even`, a walk is one curve from start to stop, eased at both ends, instead of a chase.
export function createGuide({ host, slides, reduced, timeOf, valueAt, onStop, even = false }) {
  const forced = new URLSearchParams(location.search).get('scene'), last = slides.length - 1, length = timeOf(last);
  // `read[i]` is how far the guest has read slide i. `look` is where a mouse or a sideways drag points.
  const guide = { value: 0, opened: false, snap: true, forced, read: slides.map(() => 0), look: { yaw: 0, pitch: 0, wantYaw: 0, wantPitch: 0 }, ratio: Math.min(devicePixelRatio || 1, forced === 'low' ? 1 : 2) };
  let marks = [], here = 0, speed = 0, cut = null, tween = null, stop = -1, before = 0, quiet = 0, calm = 0, slow = 0, counted = 0, hand = null, glide = null;

  // Each slide rests while it is read; the page between two slides is the walk. A slide may hold still
  // inside a longer `way`, whose empty ends are the walk before and after it.
  guide.measure = () => { const y = scrollY, view = innerHeight; guide.marks = marks = slides.map(({ el, way }) => { const top = way ? way.getBoundingClientRect().top + y + (parseFloat(getComputedStyle(way, '::before').height) || 0) : el.getBoundingClientRect().top + y, to = Math.max(top + 1, top + el.offsetHeight - view); return { from: top, to, long: clamp((to - top) / (view * .4)) }; }); };
  // Where the page is: slide, how far it has been read, and how far along the walk to the next one.
  function locate() {
    if (!guide.opened) return [0, 0, 0]; const y = scrollY; let i = 0; while (i < marks.length - 1 && y >= marks[i + 1].from - 1) i++;
    const m = marks[i], next = marks[i + 1]; return y <= m.to || !next ? [i, clamp((y - m.from) / (m.to - m.from)), 0] : [i, 1, clamp((y - m.to) / Math.max(1, next.from - m.to))];
  }
  const brisk = gap => 1 + Math.max(0, gap - 5) * .35, lasts = gap => gap < 5 ? gap : 5 + Math.log(brisk(gap)) / .35;
  // `foot` arrives at the end of a long slide, for a guest who walks back.
  guide.goTo = (index, seconds, foot) => {
    guide.measure(); index = clamp(index, 0, last); const from = scrollY, to = foot ? marks[index].to : marks[index].from; clearTimeout(settle); glide = null; if (reduced.matches) { tween = null; scrollTo({ top: to, behavior: 'instant' }); return; }
    // Far away in the menu: cut like a film and walk in, instead of racing past everything.
    if (Math.abs(index - guide.value) > 2.3 && !seconds) { tween = null; cut = { index, t: 0 }; host.dataset.cut = ''; return; }
    const gap = Math.abs(timeOf(index) - here); tween = { index, from, to, t: 0, d: seconds || (even ? .9 + lasts(gap) * .78 : Math.max(.9, lasts(gap) + .5)), rate: seconds ? Math.max(.2, gap / Math.max(.05, seconds - 1)) : 0, start: here, push: speed, end: timeOf(index) };
  };
  const cancel = () => { tween = glide = null; };
  // A page scrolled by other means, such as the keyboard, is finished as a walk to the slide it was heading for.
  let settle = 0, touching = false, scrolled = scrollY, heading = 1; const typing = () => document.activeElement?.matches('input,select,textarea');
  const finish = () => { if (tween || cut || touching || !guide.opened || reduced.matches || forced === 'manual') return; const [i, , f] = locate(); if (f <= 0 || scrollY - marks[i].to < 1.5 || typing() && f < .3) return; const back = f < .02 || f < .98 && heading < 0; guide.goTo(back ? i : i + 1, undefined, back); };
  addEventListener('scroll', () => { if (scrollY !== scrolled) heading = scrollY - scrolled; scrolled = scrollY; if (tween || cut) return; clearTimeout(settle); settle = setTimeout(finish, 130); }, { passive: true });
  addEventListener('keydown', event => { if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(event.key) && !typing()) cancel(); });

  // One swipe is one slide. The browser's own momentum could carry a quick flick past several
  // slides, so the page follows the finger here and the walk begins when the finger lets go.
  const { look } = guide, page = top => scrollTo({ top, behavior: 'instant' }), nearest = () => { if (tween || cut) return (tween || cut).index; const [i, , f] = locate(); return i + (f > .5 ? 1 : 0); };
  const inside = (target, way) => { for (let el = target; el && el !== document.body; el = el.parentElement) { const room = el.scrollHeight - el.clientHeight; if (room > 2 && (way > 0 ? el.scrollTop < room - 1 : el.scrollTop > 1) && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el; } return null; };
  const step = (index, way) => { if (index + way >= 0 && index + way <= last) { guide.goTo(index + way, undefined, way < 0); return true; } return false; };
  const blocked = target => !guide.opened || target.closest?.('dialog');
  addEventListener('touchstart', event => {
    glide = null; clearTimeout(settle); if (event.touches.length > 1 || blocked(event.target)) { if (hand) release(); hand = null; touching = false; return; }
    const { clientX: x, clientY: y } = event.touches[0]; hand = { x, y, now: y, target: event.target, axis: '', trail: [] }; touching = true;
  }, { passive: true });
  addEventListener('touchmove', event => {
    if (!hand || event.touches.length > 1) return; const { clientX: x, clientY: y } = event.touches[0], across = x - hand.x, along = y - hand.y;
    if (!hand.axis) {
      if (Math.max(Math.abs(across), Math.abs(along)) < 8) return;
      if (Math.abs(across) > Math.abs(along) * 1.3) hand.axis = 'x';
      else { const way = along < 0 ? 1 : -1; if (!tween && !cut) guide.measure(); const index = nearest(), m = marks[index], box = inside(hand.target, way); Object.assign(hand, { axis: 'y', y, box, index, from: box ? box.scrollTop : scrollY, reads: !box && (way > 0 ? m.to - scrollY : scrollY - m.from) > 12 }); }
    }
    if (event.cancelable) event.preventDefault(); hand.now = y; const time = event.timeStamp; hand.trail.push([time, y]); while (hand.trail.length > 2 && time - hand.trail[0][0] > 90) hand.trail.shift();
    if (hand.axis === 'x') { look.wantYaw = clamp((x - hand.x) / innerWidth * .75, -.38, .38); return; }
    if (tween || cut) return; const goal = hand.from + hand.y - y; if (hand.box) { hand.box.scrollTop = goal; return; }
    const { index, reads } = hand, m = marks[index], lead = reads || reduced.matches ? 0 : .22; page(clamp(goal, index ? mix(m.from, marks[index - 1].to, lead) : m.from, index < last ? mix(m.to, marks[index + 1].from, lead) : m.to));
  }, { passive: false });
  const release = () => {
    const { axis, trail, box, index, reads, y, now } = hand; look.wantYaw = 0; if (axis !== 'y') return;
    const [t0, y0] = trail[0], [t1, y1] = trail.at(-1), flick = t1 > t0 ? (y0 - y1) / (t1 - t0) * 1000 : 0, moved = y - now, way = Math.abs(flick) > 140 ? Math.sign(flick) : Math.abs(moved) > 56 ? Math.sign(moved) : 0;
    // Mid-walk a swipe back turns around at once; a swipe on is taken up once the next slide is close.
    if (tween || cut) { if (tween && way && (way !== Math.sign(tween.end - tween.start) || Math.abs(guide.value - tween.index) < .4)) step(tween.index, way); return; }
    if (box || reads) { glide = { box, index, speed: flick }; return; }
    const m = marks[index], out = scrollY > m.to + 1 ? 1 : scrollY < m.from - 1 ? -1 : 0; if ((!way || out && way !== out || !step(index, way)) && out) guide.goTo(index, undefined, out > 0);
  };
  for (const type of ['touchend', 'touchcancel']) addEventListener(type, () => { if (hand) release(); hand = null; touching = false; }, { passive: true });
  // A wheel or trackpad keeps sending movement long after the push; only a new push counts again.
  let wheeled = -1e4, spent = false, pushed = 0;
  addEventListener('wheel', event => {
    if (event.ctrlKey || blocked(event.target)) return; const by = event.deltaY * (event.deltaMode ? 32 : 1), way = Math.sign(by), fresh = event.timeStamp - wheeled > 170; wheeled = event.timeStamp; if (!way || inside(event.target, way)) return; event.preventDefault();
    if (fresh) { spent = false; pushed = 0; } if (tween || cut) { spent = true; return; }
    guide.measure(); const index = nearest(), m = marks[index], aim = glide?.aim ?? scrollY; if ((way > 0 ? m.to - aim : aim - m.from) > 2) { glide = { index, aim: clamp(aim + by, m.from, m.to) }; spent = true; return; }
    pushed += by; if (!spent && Math.abs(pushed) >= 24) { spent = true; step(index, way); }
  }, { passive: false });
  function coast(real) {
    const { box, index, aim } = glide, at = box ? box.scrollTop : scrollY, from = box ? 0 : marks[index].from, to = box ? box.scrollHeight - box.clientHeight : marks[index].to; let next;
    if (aim !== undefined) { next = mix(at, aim, 1 - Math.exp(-real * 13)); if (Math.abs(aim - next) < .6) { next = aim; glide = null; } }
    else { glide.place = clamp((glide.place ?? at) + glide.speed * real, from, to); glide.speed *= Math.exp(-real / .34); next = glide.place; if (Math.abs(glide.speed) < 14 || next === from || next === to) glide = null; }
    if (box) box.scrollTop = next; else page(next);
  }
  guide.open = () => { guide.opened = true; document.documentElement.dataset.walk = ''; guide.measure(); };
  // Looking around: move the mouse, or drag sideways with a finger.
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { look.wantYaw = -(e.clientX / innerWidth - .5) * .16; look.wantPitch = -(e.clientY / innerHeight - .5) * .07; } }, { passive: true });

  // Moves `value` on by `real` seconds. `snap` tells the scene to jump there instead of gliding.
  guide.advance = (dt, real) => {
    if (cut && (cut.t += real) > .3) { const end = timeOf(cut.index), way = Math.sign(cut.index - guide.value); guide.measure(); scrollTo({ top: marks[cut.index].from, behavior: 'instant' }); here = clamp(end - way * (even ? 1.25 : 1.9), timeOf(cut.index - 1), timeOf(cut.index + 1)); speed = way * .8; guide.snap = true; const { index } = cut, top = marks[index].from; if (even) tween = { index, from: top, to: top, t: 0, d: 2, start: here, push: speed, end }; cut = null; delete host.dataset.cut; }
    if (glide) coast(real);
    if (tween) { tween.t += real / tween.d; const t = clamp(tween.t); scrollTo({ top: mix(tween.from, tween.to, t * t * (3 - 2 * t)), behavior: 'instant' }); }
    const [slide, seen, part] = locate(), start = timeOf(slide), end = timeOf(slide + 1), { read, snap } = guide; read.forEach((r, i) => { const want = (marks[i]?.long || 0) * (i < slide ? 1 : i === slide ? seen : 0); read[i] = snap || reduced.matches ? want : r + (want - r) * (1 - Math.exp(-dt * 3)); });
    // A finger leads the camera directly. Once it lets go, the camera already walks to the slide ahead.
    const free = part > .02 && part < .98 && !touching && forced !== 'manual', goal = tween ? timeOf(tween.index) : cut ? here : free ? heading < 0 ? start : end : mix(start, end, part * part * (3 - 2 * part));
    const walk = even && tween; if (tween?.t >= 1) tween = null;
    if (reduced.matches) { here = timeOf(slide + Math.round(part)); speed = 0; guide.snap = true; }
    else if (walk) { // minimum jerk: no sudden start, no sudden stop, and it takes over whatever speed there was
      const t = clamp(walk.t), way = walk.end - walk.start, cap = Math.abs(way), v = way ? clamp(walk.push * walk.d, way > 0 ? -.6 * cap : -1.6 * cap, way > 0 ? 1.6 * cap : .6 * cap) : 0, c = 10 * way - 6 * v, d = 8 * v - 15 * way, e = 6 * way - 3 * v; here = walk.start + t * (v + t * t * (c + t * (d + t * e))); speed = (v + t * t * (3 * c + t * (4 * d + t * 5 * e))) / walk.d;
    }
    // Small fixed steps, so a phone that draws few frames still arrives on time.
    else for (let n = Math.ceil(real * 240), h = real / n; n > 0; n--) { const gap = goal - here, limit = tween?.rate || brisk(Math.abs(gap)), want = clamp(gap * 2.2, -limit, limit); let push = (want - speed) * (1 - Math.exp(-h * 8.8)); if (want * speed >= 0 && Math.abs(want) > Math.abs(speed)) push = clamp(push, -2.4 * limit * h, 2.4 * limit * h); speed += push; here += speed * h; if (Math.abs(goal - here) < 2e-4 && Math.abs(speed) < 1e-3) { here = goal; speed = 0; } }
    here = clamp(here, 0, length); guide.value = valueAt(here); if (Math.abs(guide.value - Math.round(guide.value)) < 1e-6) guide.value = Math.round(guide.value);
    guide.speed = speed; const closest = Math.round(guide.value); if (closest !== stop) { stop = closest; onStop?.(stop); }
    const ease = 1 - Math.exp(-dt * 3); look.yaw += (look.wantYaw - look.yaw) * ease; look.pitch += (look.wantPitch - look.pitch) * ease;
    guide.looking = Math.abs(look.wantYaw - look.yaw) > .001 || Math.abs(look.wantPitch - look.pitch) > .001;
  };
  guide.jump = value => { here = timeOf(value); guide.value = value; speed = 0; tween = cut = glide = null; guide.snap = true; };

  // The clock. `step(dt, seconds, real)` draws one picture.
  guide.run = step => {
    const frame = now => {
      if (guide.stopped) return; requestAnimationFrame(frame); if (guide.lost) return;
      const real = before ? (now - before) / 1000 : 1; if (real < quiet) return; before = now; step(Math.min(real, .05), now / 1000, real);
    };
    if (forced === 'manual') window.invitationStage = guide; else requestAnimationFrame(frame);
  };
  // Give up resolution before giving up smoothness; a phone that still cannot keep up gets an even 30
  // pictures a second. Returns true when `ratio` changed.
  guide.pace = (moving, busy, real) => {
    quiet = busy ? calm : 1 / 34; if (!moving || real >= .25 || forced || calm) return false;
    slow += real; if (++counted < 40) return false; const average = slow / counted, floor = average > .027 ? .9 : 1.25; slow = counted = 0; if (average <= .0215) return false;
    if (guide.ratio <= floor) { calm = 1 / 38; return false; } guide.ratio = Math.max(floor, guide.ratio * (average > .03 ? .7 : .84)); return true;
  };
  return guide;
}
