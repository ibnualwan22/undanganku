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
export function createGuide({ host, slides, reduced, timeOf, valueAt, onStop }) {
  const forced = new URLSearchParams(location.search).get('scene'), last = slides.length - 1, length = timeOf(last);
  // `read[i]` is how far the guest has read slide i. `look` is where a mouse or a sideways drag points.
  const guide = { value: 0, opened: false, snap: true, forced, read: slides.map(() => 0), look: { yaw: 0, pitch: 0, wantYaw: 0, wantPitch: 0 }, ratio: Math.min(devicePixelRatio || 1, forced === 'low' ? 1 : 2) };
  let marks = [], here = 0, speed = 0, cut = null, tween = null, stop = -1, before = 0, quiet = 0, calm = 0, slow = 0, counted = 0;

  // Each slide rests while it is read; the page between two slides is the walk.
  guide.measure = () => { const y = scrollY, view = innerHeight; guide.marks = marks = slides.map(({ el }) => { const r = el.getBoundingClientRect(), top = r.top + y, to = Math.max(top + 1, top + r.height - view); return { from: top, to, long: clamp((to - top) / (view * .4)) }; }); };
  // Where the page is: slide, how far it has been read, and how far along the walk to the next one.
  function locate() {
    if (!guide.opened) return [0, 0, 0]; const y = scrollY; let i = 0; while (i < marks.length - 1 && y >= marks[i + 1].from - 1) i++;
    const m = marks[i], next = marks[i + 1]; return y <= m.to || !next ? [i, clamp((y - m.from) / (m.to - m.from)), 0] : [i, 1, clamp((y - m.to) / Math.max(1, next.from - m.to))];
  }
  const brisk = gap => 1 + Math.max(0, gap - 5) * .35, lasts = gap => gap < 5 ? gap : 5 + Math.log(brisk(gap)) / .35;
  guide.goTo = (index, seconds) => {
    guide.measure(); index = clamp(index, 0, last); const from = scrollY, to = marks[index].from; clearTimeout(settle); if (reduced.matches) { tween = null; scrollTo({ top: to, behavior: 'instant' }); return; }
    // Far away in the menu: cut like a film and walk in, instead of racing past everything.
    if (Math.abs(index - guide.value) > 2.3 && !seconds) { tween = null; cut = { index, t: 0 }; host.dataset.cut = ''; return; }
    const gap = Math.abs(timeOf(index) - here); tween = { index, from, to, t: 0, d: seconds || Math.max(.9, lasts(gap) + .5), rate: seconds ? Math.max(.2, gap / Math.max(.05, seconds - 1)) : 0 };
  };
  const cancel = () => { tween = null; };
  // A flick that stops half-way is finished as a walk to the slide it was heading for.
  let settle = 0, touching = false, scrolled = scrollY, heading = 1;
  const finish = () => { if (tween || cut || touching || !guide.opened || reduced.matches || forced === 'manual') return; const [i, , f] = locate(); if (f > 0) guide.goTo(f < .02 || f < .98 && heading < 0 ? i : i + 1); };
  addEventListener('scroll', () => { if (scrollY !== scrolled) heading = scrollY - scrolled; scrolled = scrollY; if (tween || cut) return; clearTimeout(settle); settle = setTimeout(finish, 130); }, { passive: true });
  addEventListener('wheel', cancel, { passive: true }); addEventListener('touchstart', () => { touching = true; cancel(); clearTimeout(settle); }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) addEventListener(type, () => { touching = false; clearTimeout(settle); settle = setTimeout(finish, 160); }, { passive: true }); addEventListener('keydown', cancel);
  guide.open = () => { guide.opened = true; guide.measure(); };
  // Looking around: move the mouse, or drag sideways with a finger. Vertical drags stay native scrolling.
  let grab = null; const { look } = guide; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { look.wantYaw = -(e.clientX / innerWidth - .5) * .16; look.wantPitch = -(e.clientY / innerHeight - .5) * .07; } else if (grab) { look.wantYaw = clamp((e.clientX - grab) / innerWidth * .75, -.38, .38); } }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') grab = e.clientX; }, { passive: true }); for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { if (grab !== null) { grab = null; look.wantYaw = 0; } }, { passive: true });

  // Moves `value` on by `real` seconds. `snap` tells the scene to jump there instead of gliding.
  guide.advance = (dt, real) => {
    if (cut && (cut.t += real) > .3) { const end = timeOf(cut.index), way = Math.sign(cut.index - guide.value); guide.measure(); scrollTo({ top: marks[cut.index].from, behavior: 'instant' }); here = clamp(end - way * 1.9, timeOf(cut.index - 1), timeOf(cut.index + 1)); speed = way * .8; guide.snap = true; cut = null; delete host.dataset.cut; }
    if (tween) { tween.t += real / tween.d; const t = clamp(tween.t); scrollTo({ top: mix(tween.from, tween.to, t * t * (3 - 2 * t)), behavior: 'instant' }); }
    const [slide, seen, part] = locate(), start = timeOf(slide), end = timeOf(slide + 1), { read, snap } = guide; read.forEach((r, i) => { const want = (marks[i]?.long || 0) * (i < slide ? 1 : i === slide ? seen : 0); read[i] = snap || reduced.matches ? want : r + (want - r) * (1 - Math.exp(-dt * 3)); });
    // A finger leads the camera directly. Once it lets go, the camera already walks to the slide ahead.
    const free = part > .02 && part < .98 && !touching && forced !== 'manual', goal = tween ? timeOf(tween.index) : cut ? here : free ? heading < 0 ? start : end : mix(start, end, part * part * (3 - 2 * part));
    if (tween?.t >= 1) tween = null;
    if (reduced.matches) { here = timeOf(slide + Math.round(part)); speed = 0; guide.snap = true; }
    // Small fixed steps, so a phone that draws few frames still arrives on time.
    else for (let n = Math.ceil(real * 240), h = real / n; n > 0; n--) { const gap = goal - here, limit = tween?.rate || brisk(Math.abs(gap)), want = clamp(gap * 2.2, -limit, limit); let push = (want - speed) * (1 - Math.exp(-h * 8.8)); if (want * speed >= 0 && Math.abs(want) > Math.abs(speed)) push = clamp(push, -2.4 * limit * h, 2.4 * limit * h); speed += push; here += speed * h; if (Math.abs(goal - here) < 2e-4 && Math.abs(speed) < 1e-3) { here = goal; speed = 0; } }
    here = clamp(here, 0, length); guide.value = valueAt(here); if (Math.abs(guide.value - Math.round(guide.value)) < 1e-6) guide.value = Math.round(guide.value);
    guide.speed = speed; const nearest = Math.round(guide.value); if (nearest !== stop) { stop = nearest; onStop?.(stop); }
    const ease = 1 - Math.exp(-dt * 3); look.yaw += (look.wantYaw - look.yaw) * ease; look.pitch += (look.wantPitch - look.pitch) * ease;
    guide.looking = Math.abs(look.wantYaw - look.yaw) > .001 || Math.abs(look.wantPitch - look.pitch) > .001;
  };
  guide.jump = value => { here = timeOf(value); guide.value = value; speed = 0; tween = cut = null; guide.snap = true; };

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
    if (guide.ratio <= floor) { calm = 1 / 36; return false; } guide.ratio = Math.max(floor, guide.ratio * (average > .03 ? .7 : .84)); return true;
  };
  return guide;
}
