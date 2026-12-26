// The booth of Photobox. Scrolling pulls the next backdrop across, and its edge pushes the print of the
// slide before it off the screen; then the next print drops in and its photos light up one by one.
// The prints are ordinary HTML (photobox-isi.js); only the cloth is drawn (photobox-tirai.js).
import { latar, WARNA } from './photobox-bingkai.js';
import { createCurtain } from './photobox-tirai.js';
import { clamp, createGuide, smooth } from './slide-walk.js';

const WALK = 1.55, ARRIVE = k => k === 1 ? -.42 : -.27; // seconds between two slides, and how close a slide is when its print drops
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), COLOUR = Object.fromEntries(Object.entries(WARNA).map(([name, hex]) => [name, rgb(hex)]));
const wait = ms => new Promise(done => setTimeout(done, ms));

/** The names, as large as the cloth allows: both lines fill it, unless one name is much shorter. */
export function layNames([first, second], width, height, measure) {
  const lines = [first, `& ${second}`].map(text => ({ text, ...measure(text) })), fit = lines.map(line => Math.min(width / line.w, height * .46 / (line.up + line.down))), least = Math.min(...fit);
  let y = 0; return lines.map((line, i) => { const size = Math.min(fit[i], least * 1.3), top = y + line.up * size, x = 0; y = top + line.down * size + height * .055; return { text: line.text, size, x, y: top, left: line.left * size, bottom: top + line.down * size, w: line.w * size }; });
}

// A camera shutter, made on the spot: two short clicks of noise.
function shutter() {
  const Sound = window.AudioContext || window.webkitAudioContext; if (!Sound) return; const sound = new Sound(), noise = sound.createBuffer(1, sound.sampleRate * .08, sound.sampleRate), wave = noise.getChannelData(0); for (let i = 0; i < wave.length; i++) wave[i] = (Math.random() * 2 - 1) * (1 - i / wave.length) ** 5;
  [[0, 2600, .3], [.075, 1500, .2]].forEach(([at, tone, loud]) => { const click = sound.createBufferSource(), filter = sound.createBiquadFilter(), gain = sound.createGain(); click.buffer = noise; filter.type = 'bandpass'; filter.frequency.value = tone; filter.Q.value = .8; gain.gain.value = loud; click.connect(filter).connect(gain).connect(sound.destination); click.start(sound.currentTime + at); }); setTimeout(() => sound.close().catch(() => {}), 600);
}

export async function createBooth({ host, page, slides, reduced, onStop, data, quiet }) {
  const canvas = document.createElement('canvas'), cloth = createCurtain(canvas), keys = slides.map(s => s.key), last = slides.length - 1, colours = latar(keys).map(name => COLOUR[name]);
  const flash = document.createElement('div'), digit = document.createElement('div'); flash.className = 'pb-kilat'; digit.className = 'pb-angka'; for (const el of [flash, digit]) { el.setAttribute('aria-hidden', 'true'); page.append(el); }
  await Promise.race([document.fonts.load('80px Gasoek', 'Aa&'), wait(2500)]); host.append(canvas);
  const stage = createGuide({ host, slides, reduced, timeOf: value => clamp(value, 0, last) * WALK, valueAt: time => time / WALK, even: true, onStop }), prints = slides.map(({ el }) => ({ el, body: el.querySelector('.pb-isi,.cover-content'), here: null, x: '', half: 0 })), { look } = stage, closes = keys[last] === 'penutup';
  let W = 0, H = 0, tall = 0, box = [0, 0, 1, 1], light = 0, pulse = 2.2, sharpen = false, clock = 0, empty = true, before = 0, rush = 0;

  function letter() {
    const pen = document.createElement('canvas').getContext('2d'), wide = W / H >= 1, room = wide ? Math.min(W * .52, 720) : W - 44, high = H * (wide ? .46 : .3), measure = text => { pen.font = '100px Gasoek'; const m = pen.measureText(text); return { w: (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 100, up: m.actualBoundingBoxAscent / 100, down: Math.max(0, m.actualBoundingBoxDescent) / 100, left: m.actualBoundingBoxLeft / 100 }; };
    const lines = layNames(data.couple.map(p => p.name), room, high, measure), bottom = lines.at(-1).bottom, top = wide ? H * .16 : Math.max(58, H * .085), k = Math.min(devicePixelRatio || 1, 2), pad = 10; box = [(W - room) / 2 - pad, top - pad, room + pad * 2, bottom + pad * 2];
    const art = pen.canvas; art.width = Math.round(box[2] * k); art.height = Math.round(box[3] * k); pen.scale(k, k); pen.fillStyle = '#fff'; for (const line of lines) { pen.font = `${line.size}px Gasoek`; pen.fillText(line.text, pad + (wide ? (room - line.w) / 2 : 0) + line.left, pad + line.y); }
    cloth.setNames(art); page.style.setProperty('--nama', `${Math.round(top + bottom)}px`);
  }
  function layout() {
    const w = host.clientWidth, h = slides[0].el.offsetHeight || innerHeight, full = host.clientHeight; if (!w || !full) return; const resized = w !== W || h !== H; W = w; H = h; tall = full;
    const k = Math.min(stage.ratio, 1.5), cw = Math.round(W * k), ch = Math.round(tall * k); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; empty = true; } if (resized) letter();
    prints.forEach(print => { print.el.style.setProperty('--h', `${print.el.offsetHeight}px`); print.half = print.body.offsetWidth / 2; }); stage.measure();
  }
  // Pictures are fetched two slides ahead, so a print never drops in empty.
  let fetched = -1; const fetchAhead = i => { if (i <= fetched) return; fetched = i; slides.slice(0, i + 3).forEach(({ el }) => el.querySelectorAll('img[loading=lazy]').forEach(img => { img.loading = 'eager'; })); };

  stage.step = (dt, time, real = dt) => {
    clock = time; if (sharpen) { sharpen = false; layout(); } stage.advance(dt, real); const { value } = stage, i = Math.min(last, Math.floor(value + 1e-6)), f = i === last ? 0 : value - i, shut = closes && i >= last - 1 && last > 1, door = i === 0 || shut, drawn = door ? 0 : smooth(.02, .9, f), edge = W * (1 - drawn);
    const moving = f > .001 && f < .999, speed = Math.abs(value - before) / Math.max(dt, .001); before = value; if (value > .6 && !stage.entered) { stage.entered = true; page.dataset.masuk = ''; } rush += (Math.min(1, speed) - rush) * (1 - Math.exp(-dt * 4)); if (stage.opened) fetchAhead(i);
    prints.forEach((print, k) => {
      const d = value - k, cover = k === 0, here = cover ? d < .3 : d > ARRIVE(k) && d < .999 && stage.opened, ahead = !cover && (d <= ARRIVE(k) || !stage.opened);
      if (here !== print.here || ahead !== print.ahead) { print.here = here; print.ahead = ahead; print.el.toggleAttribute('data-here', here); print.el.toggleAttribute('data-belum', ahead); print.el.inert = !here && !cover || cover && stage.opened && d > .5; }
      if (!here && !(d > 0 && d < 1.2)) return;
      let x = 0, y = 0, turn = 0; if (d > 0) { if (cover) y = -H * .5 * smooth(0, .4, d); else if (shut && k === last - 1) y = -tall * 1.1 * smooth(.02, .62, d); else { x = Math.min(0, W * (1 - smooth(.02, .9, d)) - W / 2 - print.half - 16); turn = x / W * 7; } }
      const pose = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${turn.toFixed(2)}deg)`; if (print.x !== pose) { print.x = pose; print.body.style.transform = pose; }
    });
    // Prints tilt a little towards the mouse or a sideways drag.
    const tilt = `${(look.yaw * 26).toFixed(2)}deg`; if (stage.tilt !== tilt) { stage.tilt = tilt; page.style.setProperty('--miring', tilt); }
    // Now and then somebody inside has their picture taken.
    if (i === 0 && !moving && !stage.opened && !reduced.matches && (pulse -= real) < 0) { pulse = 4.4; light = .62; } light = Math.max(0, light * Math.exp(-dt * 6.5) - .002);
    const open = i === 0 ? smooth(.04, .74, f) : shut ? 1 - smooth(.16, .92, i === last ? 1 : f) : 1, back = colours[i === 0 ? 1 : shut ? Math.min(i, last - 1) : i] || colours[1] || COLOUR.mentega, cover = i === 0;
    cloth.draw({ size: [W, tall], pixel: canvas.width / W, time: reduced.matches ? 2 : time, back, next: colours[Math.min(last, i + 1)], draw: drawn, open, door: COLOUR.tomat, ink: [1, .965, .89], hem: H - (cover ? 84 : 128), rush, flash: light, box, fold: W / H >= 1 ? 82 : 60 }); empty = false;
    if (stage.pace(moving, moving || rush > .02 || light > .02, real)) sharpen = true;
  };

  const { open, jump } = stage;
  // 3, 2, 1, flash. A tap during the count takes the picture at once.
  async function count() {
    let skip = false; const hurry = () => { skip = true; }, pause = async ms => { const end = performance.now() + ms; while (!skip && performance.now() < end) await wait(40); }; await wait(60); addEventListener('pointerdown', hurry); page.dataset.hitung = ''; await pause(380);
    for (const n of [3, 2, 1]) { if (skip) break; digit.textContent = n; digit.getAnimations?.().forEach(a => a.cancel()); digit.animate([{ opacity: 0, transform: 'scale(1.7)' }, { opacity: 1, transform: 'scale(1)', offset: .22 }, { opacity: 1, transform: 'scale(.97)', offset: .74 }, { opacity: 0, transform: 'scale(.8)' }], { duration: 760, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }); await pause(740); }
    removeEventListener('pointerdown', hurry); digit.textContent = ''; light = 1; if (!quiet) try { shutter(); } catch { /* no sound on this device */ } flash.animate([{ opacity: 0 }, { opacity: .94, offset: .08 }, { opacity: .9, offset: .2 }, { opacity: 0 }], { duration: 950, easing: 'ease-out' }); await wait(180); delete page.dataset.hitung;
  }
  stage.open = target => { layout(); fetchAhead(1); if (reduced.matches || stage.forced === 'manual' || target > 1) { open(); return; } return count().then(() => { layout(); open(); }); };
  stage.jump = (value, opened = 1) => { jump(value); if (opened) stage.opened = true; prints.forEach(print => { print.here = null; print.x = ''; }); };
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); stage.lost = true; host.dataset.lost = ''; }); canvas.addEventListener('webglcontextrestored', () => { cloth.setup(); stage.lost = false; delete host.dataset.lost; });
  const refit = () => { layout(); if (empty) stage.step(.001, clock, .001); }, watcher = new ResizeObserver(refit); slides.forEach(({ el }) => watcher.observe(el)); addEventListener('resize', refit); layout(); document.fonts.ready.then(() => { letter(); refit(); });
  Object.assign(stage, { layout, prints, cloth, world: { setWishes() {} } }); stage.run(stage.step); stage.step(.016, 0, .016); return stage;
}
