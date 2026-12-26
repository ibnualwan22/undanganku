// Sound made on the spot: the world's own melody for invitations without a song, and small game sounds.
// lagu(nada): { tempo, ketuk(step, time) } plays one step of the melody; efek(nada): more sounds of that world, each (time, k) => …
export function buatSuara({ lagu, efek: khas = () => ({}) }) {
  let k, utama, musik, timer = 0, langkah = 0, lanjut = 0, main = false;
  const siap = () => { if (k) return true; const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; k = new A(); utama = k.createGain(); utama.gain.value = .5; utama.connect(k.destination); musik = k.createGain(); musik.gain.value = .55; musik.connect(utama); return true; };
  const nada = (f, t, lama, keras, ke = musik, bentuk = 'sine') => { const o = k.createOscillator(), g = k.createGain(); o.type = bentuk; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(keras, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + lama); o.connect(g).connect(ke); o.start(t); o.stop(t + lama + .02); return o; };
  let irama; const isi = () => { irama ||= lagu(nada, () => musik); while (lanjut < k.currentTime + .35) { irama.ketuk(langkah, lanjut); lanjut += irama.tempo; langkah++; } };
  const efek = fn => { if (main && k?.state === 'running') fn(k.currentTime); };
  const lain = khas(nada, () => utama);
  return {
    ...Object.fromEntries(Object.entries(lain).map(([n, f]) => [n, () => efek(f)])),
    async musikNyala() { if (!siap()) return; await k.resume(); main = true; clearInterval(timer); lanjut = k.currentTime + .08; isi(); timer = setInterval(isi, 120); },
    async efekSaja() { if (!siap()) return; await k.resume(); main = true; }, musikMati() { clearInterval(timer); timer = 0; }, diam() { main = false; clearInterval(timer); k?.suspend().catch(() => {}); },
    ketik: () => efek(t => nada(520 + Math.random() * 90, t, .035, .035, utama, 'square')), buka: () => efek(t => { nada(392, t, .1, .07, utama, 'square'); nada(587, t + .07, .14, .06, utama, 'square'); }), cap: () => efek(t => [523, 659, 784, 1047].forEach((f, i) => nada(f, t + i * .075, .26, .07, utama, 'square'))), letus: () => efek(t => { nada(150, t, .5, .16, utama).frequency.exponentialRampToValueAtTime(42, t + .4); }),
  };
}
