// Sound made on the spot: a soft saron melody with rebana for invitations without their own song, and small game sounds.
const PELOG = [0, 1.25, 2.7, 5.4, 6.85, 8.1, 9.6];
const LAGU = [4, , 3, , 1, , 0, , 1, 3, 4, , 6, , 4, , 3, , 1, , 0, , -3, , 0, 1, 3, , 1, , , , 4, , 6, , 7, , 6, , 4, 3, 4, , 1, , 3, , 0, , 1, , 3, 1, 0, , -3, , 0, , 0, , , ,];
export function buatSuara() {
  let k, utama, musik, timer = 0, langkah = 0, lanjut = 0, main = false;
  const siap = () => { if (k) return true; const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; k = new A(); utama = k.createGain(); utama.gain.value = .5; utama.connect(k.destination); musik = k.createGain(); musik.gain.value = .55; musik.connect(utama); return true; };
  const nada = (f, t, lama, keras, ke = musik, bentuk = 'sine') => { const o = k.createOscillator(), g = k.createGain(); o.type = bentuk; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(keras, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + lama); o.connect(g).connect(ke); o.start(t); o.stop(t + lama + .02); return o; };
  const saron = (n, t, keras) => { const d = ((n % 7) + 7) % 7, f = 311 * 2 ** (Math.floor(n / 7) + PELOG[d] / 12); nada(f, t, 1.5, keras); nada(f * 2.74, t, .5, keras * .22); nada(f * 5.2, t, .16, keras * .1); };
  const rebana = (t, dalam) => { nada(dalam ? 128 : 220, t, dalam ? .22 : .09, dalam ? .32 : .13).frequency.exponentialRampToValueAtTime(dalam ? 74 : 150, t + .12); nada(dalam ? 340 : 1900, t, .04, .035, musik, 'triangle'); };
  const isi = () => { while (lanjut < k.currentTime + .35) { const s = langkah % LAGU.length, n = LAGU[s], b = langkah % 16; if (n !== undefined) saron(n, lanjut, .11); if (s % 16 === 0) saron(n - 7 || -7, lanjut, .09); if ([0, 6, 10].includes(b)) rebana(lanjut, true); else if ([3, 4, 8, 12, 14].includes(b)) rebana(lanjut, false); lanjut += .215; langkah++; } };
  const efek = fn => { if (main && k?.state === 'running') fn(k.currentTime); };
  return {
    async musikNyala() { if (!siap()) return; await k.resume(); main = true; clearInterval(timer); lanjut = k.currentTime + .08; isi(); timer = setInterval(isi, 120); },
    async efekSaja() { if (!siap()) return; await k.resume(); main = true; }, musikMati() { clearInterval(timer); timer = 0; }, diam() { main = false; clearInterval(timer); k?.suspend().catch(() => {}); },
    ketik: () => efek(t => nada(520 + Math.random() * 90, t, .035, .035, utama, 'square')), buka: () => efek(t => { nada(392, t, .1, .07, utama, 'square'); nada(587, t + .07, .14, .06, utama, 'square'); }), cap: () => efek(t => [523, 659, 784, 1047].forEach((f, i) => nada(f, t + i * .075, .26, .07, utama, 'square'))), letus: () => efek(t => { nada(150, t, .5, .16, utama).frequency.exponentialRampToValueAtTime(42, t + .4); }),
  };
}
