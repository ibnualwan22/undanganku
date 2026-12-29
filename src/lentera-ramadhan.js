import { ATLAS } from './lentera-ramadhan-atlas.js';
import { alatDari } from './gulir.js';
import { naik } from './naik.js';

// Lentera Ramadhan: a Ramadhan wedding told as an illuminated miniature painting on warm parchment.
// Two moments hold the whole page together: the lantern-lit night outside the closed mosque gate, and the calm dawn inside.
// Pieces rise quietly into place, gold filigree catches a passing gleam, and every wish lights a floating water lamp or jasmine on the reflecting pool.
const FOLDER = '/assets/lentera-ramadhan/', alat = alatDari(FOLDER, ATLAS), { hias, bunga, burung } = alat;
const src = name => `${FOLDER}${name}.webp`;
const emas = name => ATLAS[name][2] ? `<i class="lr-emas" style="--emas:url('${src(`${name}-emas`)}')"></i>` : '';
const k = (name, at = {}) => alat.k(name, { ...at, isi: (at.isi || '') + emas(name) });
const pita = (name, at, more = {}) => k(name, { w: 130, ...at, ...more });
/** A moving subpart positioned in hundredths of its parent illustration. */
const bagian = (name, [x, y, w, h], cls) => `<img src="${src(name)}" alt="" class="${cls}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" decoding="async"/>`;
const dalam = (html, cls = '') => `<span class="lr-dalam ${cls}">${html}</span>`;

// Curved lamp post with its brass lantern separated at the chain link so it sways gently in the dawn breeze.
const tiang = at => k('tiang-lentera', { isi: dalam(bagian('lentera-gantung', [51.32, 16.25, 43.77, 34.57], 'lr-lentera-ayun'), 'lr-atas'), gerak: 'ayun', ...at });

// Minaret tiers stack upward one balcony at a time, lowest first.
const TINGKAT = { 'menara-tinggi': [16, 30, 46, 63, 75, 86], 'menara-sedang': [18, 30, 47, 66, 82] };
const menara = (name, at) => {
  const cuts = [0, ...TINGKAT[name], 100];
  return k(name, {
    masuk: 'susun', lama: 900 + cuts.length * 170,
    isi: cuts.slice(1).map((end, i) => `<img src="${src(name)}" alt="" class="lr-susun" style="clip-path:inset(${cuts[i]}% -5% ${(100 - end).toFixed(1)}% -5%);--i:${cuts.length - 2 - i}" decoding="async"/>`).join(''),
    ...at,
  });
};

const merpati = at => burung({ w: 13, ...at });
const kawanan = (cls, many) => `<span class="lr-kawanan ${cls}" aria-hidden="true">${Array.from({ length: many }, (_, i) => `<span style="--i:${i}">${['naik', 'datar', 'turun'].map(pose => `<img src="${src(`burung-${pose}`)}" alt="" loading="lazy" decoding="async"/>`).join('')}</span>`).join('')}</span>`;
const asap = '<svg class="lr-asap" viewBox="0 0 40 90" aria-hidden="true"><path d="M20 90c-9-14 8-22 0-36s7-20 0-34 4-14 1-20"/><path d="M20 90c8-13-8-24 1-37s-8-19 0-31"/></svg>';

const BINGKAI = {
  // The couple in a carved Islamic mihrab frame perched with two white doves; each portrait crowned by tiara and songkok.
  berdua: photo => hias('gl-bingkai gl-bingkai-persegi',
    k('persegi', { b: 6, w: 80, isi: photo, lama: 2300 }),
    k('sudut', { x: 14, b: -3, w: 36, setelah: '.k-persegi' }),
    k('sudut', { x: 86, b: -3, w: 36, cermin: true, setelah: '.k-persegi' }),
    merpati({ x: 24, b: 124.2, w: 14, dari: 1, setelah: '.k-persegi' }),
    merpati({ x: 76, b: 124.2, w: 14, dari: -1, setelah: '.k-persegi' }),
  ),
  pertama: photo => hias('gl-bingkai gl-bingkai-oval lr-mahkota',
    k('oval', { b: 2, w: 68, isi: photo, lama: 2200 }),
    k('mahkota', { x: 50, t: 0, w: 54, lama: 2400, setelah: '.k-oval' }),
  ),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval lr-songkok',
    k('oval', { b: 2, w: 68, isi: photo, lama: 2200 }),
    k('songkok', { x: 50, t: 0, w: 44, lama: 2100, setelah: '.k-oval' }),
  ),
};

const alas = (name = 'kembang', b = -5) => pita(name, { b, cls: 'lr-alas' });
const ACARA = [
  // Akad Nikah: ceremonial umbrellas, open illuminated Qur'an, fragrant bukhur with drifting smoke, brass rings tray, and glowing oil lamps.
  () => hias('gl-pentas lr-akad',
    k('payung-hijau', { x: 18, b: 12, w: 40, masuk: 'payung', gerak: 'ayun', setelah: '.lr-alas' }),
    k('payung-krem', { x: 82, b: 12, w: 40, masuk: 'payung', gerak: 'ayun', setelah: '.lr-alas' }),
    k('fanus', { x: 50, b: 56, w: 16, gerak: 'gantung', cls: 'k-menyala', setelah: '.lr-alas' }),
    k('quran', { x: 50, b: 13, w: 38, lama: 2300, setelah: '.lr-alas' }),
    k('bukhur', { x: 15, b: 11, w: 16, setelah: '.lr-alas', isi: asap }),
    k('cincin', { x: 84, b: 11, w: 25, setelah: '.lr-alas' }),
    k('pelita-kanan', { x: 31, b: 9, w: 15, setelah: '.lr-alas', cls: 'lr-nyala' }),
    k('pelita-kiri', { x: 69, b: 9, w: 15, setelah: '.lr-alas', cls: 'lr-nyala' }),
    alas(),
  ),
  // Walimatul 'Ursy: Arabian dallah coffee & dates, oud, rebana tambourines, and hanging star & teardrop lanterns over floral border.
  () => hias('gl-pentas lr-walimah',
    k('lentera-bintang', { x: 22, b: 54, w: 18, gerak: 'gantung', cls: 'k-menyala', setelah: '.lr-alas' }),
    k('lentera-tetes', { x: 78, b: 52, w: 13, gerak: 'gantung', cls: 'k-menyala', setelah: '.lr-alas' }),
    k('gambus', { x: 18, b: 13, w: 23, gerak: 'ayun', setelah: '.lr-alas' }),
    k('rebana', { x: 82, b: 12, w: 29, gerak: 'ayun', setelah: '.lr-alas' }),
    k('dallah', { x: 50, b: 12, w: 38, lama: 2400, setelah: '.lr-alas' }),
    alas(),
  ),
  // Additional gathering: ceremonial umbrellas, gambus, rebana, and dallah.
  () => hias('gl-pentas lr-jamuan',
    k('payung-krem', { x: 24, b: 14, w: 38, masuk: 'payung', gerak: 'ayun', setelah: '.lr-alas' }),
    k('payung-hijau', { x: 76, b: 14, w: 38, masuk: 'payung', gerak: 'ayun', setelah: '.lr-alas' }),
    k('gambus', { x: 22, b: 11, w: 22, setelah: '.lr-alas' }),
    k('dallah', { x: 50, b: 12, w: 36, setelah: '.lr-alas' }),
    k('rebana', { x: 80, b: 11, w: 27, setelah: '.lr-alas' }),
    alas(),
  ),
];

// Up to 36 floating wishes on the courtyard reflecting pool: alternating glowing brass water lamps (pelita-air) and white jasmine (melati).
const PELITA = Array.from({ length: 36 }, (_, i) => {
  const far = ((i * .618 + .37) % 1) ** .8;
  const x = 6 + ((i * .4142 + .21) % 1) * 88;
  return [x, 8 + far * 78, 5.4 + far * 9.2, (i * 53) % 360, i % 3 === 1];
});
const pelita = i => {
  const [x, y, w, turn, isFlower] = PELITA[i % PELITA.length];
  return `<i class="lr-apung${isFlower ? ' lr-melati' : ''}" style="--x:${x.toFixed(1)};--y:${y.toFixed(1)};--w:${w.toFixed(1)};--a:${isFlower ? turn : 0}deg;--d:${-(i * 1.7 % 6).toFixed(1)}s;z-index:${Math.round(y)}"></i>`;
};

const pena = '<svg class="gl-canting lr-pena" viewBox="0 0 80 80" aria-hidden="true"><path d="M5 76 54 27l8 8L11 77Z" fill="#d9a848"/><path d="M54 27c6-12 14-18 22-23-3 9-6 19-14 31Z" fill="#fbf3df"/><path d="M57 31C63 21 69 13 76 4" fill="none" stroke="#9e7a3c" stroke-width="1.6"/><path d="m5 76 3-7 4 4Z" fill="#17382e"/></svg>';

// The wooden hanging board welcomes arriving guests; when they confirm attendance, the kentongan is struck and their name appears.
function papan(page, diam) {
  const board = page.querySelector('.lr-tulisan'), form = page.querySelector('#rsvp-form'), scene = board?.closest('.gl-hias');
  if (!board || !form) return;
  const OPEN = 'Ahlan wa Sahlan';
  let now = OPEN, timer = 0;
  const fit = text => { board.textContent = text; board.style.setProperty('--panjang', Math.max(13, text.length)); };
  fit(OPEN);
  const wanted = () => {
    const name = form.elements.name.value.trim().replace(/\s+/g, ' ').slice(0, 32);
    return form.elements.attendance.value === 'yes' && name ? name : OPEN;
  };
  const knock = () => {
    if (wanted() === now) return;
    now = wanted();
    if (diam()) { fit(now); return; }
    clearTimeout(timer);
    delete scene.dataset.pukul;
    void scene.offsetWidth;
    scene.dataset.pukul = '';
    setTimeout(() => fit(now), 620);
    timer = setTimeout(() => { delete scene.dataset.pukul; }, 2100);
  };
  let seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) knock(); }, { threshold: .5 }).observe(scene);
  form.addEventListener('change', () => { if (seen) knock(); });
}

/** Living details: the RSVP kentongan board, the flowing story ribbon length, and countdown tile beats. */
function hidup(page, { diam }) {
  papan(page, diam);
  const story = page.querySelector('.gl-cerita'), top = story?.querySelector('.lr-medalion'), field = story?.querySelector('.lr-ladang');
  if (top && field) {
    new ResizeObserver(() => {
      if (story.offsetHeight) top.style.setProperty('--panjang', `${Math.round(field.getBoundingClientRect().top - top.getBoundingClientRect().top)}px`);
    }).observe(story);
  }
  for (const number of page.querySelectorAll('.gl-angka [data-count]')) {
    let before = number.textContent;
    const tile = number.parentElement;
    new MutationObserver(() => {
      if (number.textContent === before) return;
      before = number.textContent;
      if (!diam() && tile.closest('.tampak')) tile.animate([{ transform: 'none' }, { transform: 'translateY(3px)', offset: .25 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
    }).observe(number, { childList: true, characterData: true, subtree: true });
  }
}

// Every second ticks with the mallet striking the mosque bedug and releasing a warm golden sound ripple.
function pukul(el, body) {
  const stage = el.closest('.lr-bedug'), mallet = stage?.querySelector('.lr-pemukul-bedug .k-gerak');
  mallet?.animate([
    { transform: 'rotate(8deg)' },
    { transform: 'rotate(24deg)', offset: .18 },
    { transform: 'rotate(-16deg)', offset: .38 },
    { transform: 'rotate(11deg)', offset: .68 },
    { transform: 'rotate(8deg)' },
  ], { duration: 640, easing: 'ease-out' });
  body.animate([
    { transform: 'none' },
    { transform: 'translateX(-2.2%) scale(1.015, .99)', offset: .38 },
    { transform: 'translateX(1.1%)', offset: .62 },
    { transform: 'none' },
  ], { duration: 540, easing: 'ease-out' });
  for (const [i, ring] of [...el.querySelectorAll('.lr-gema i')].entries()) {
    ring.animate([
      { opacity: .88, transform: 'scale(.65)' },
      { opacity: 0, transform: 'scale(2.05)' },
    ], { duration: 860, delay: 210 + i * 160, easing: 'ease-out' });
  }
}

// Both halves of the split mosque gate rise in lockstep.
let menunggu = null;
const berdua = () => { if (menunggu) { menunggu(); menunggu = null; return; } return new Promise(done => { menunggu = done; setTimeout(done, 1500); }); };

const sisi = (cls, html) => html.replace(/class="k /g, `class="k ${cls} `);
const langit = name => `<img src="${src(name)}" alt="" loading="lazy"/>`;

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari bahagia',
    hadir: ['Konfirmasi kehadiran', 'Jika berkenan hadir, kentongan kami tabuh dan namamu kami tulis di papan.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Setiap doa menyalakan pelita atau melati di atas kolam serambi ini.'], penutup: 'Terima kasih',
  },
  latar: { hitung: langit('latar-malam'), acara: langit('latar-malam'), penutup: langit('latar-senja') },
  kain: { kolom: 12, baris: 1, batas: PELITA.length, bunga: pelita },
  gambar: async (holder, image, time) => {
    const parts = [...holder.querySelectorAll('.lr-dalam img')];
    parts.forEach(part => { part.loading = 'eager'; });
    if (parts.length) await Promise.race([Promise.all(parts.map(part => part.decode().catch(() => {}))), new Promise(done => setTimeout(done, 2500))]);
    try { if (!image.complete || !image.naturalWidth) await image.decode(); } catch {}
    if (holder.closest('.lr-gapura')) await berdua();
    holder.dataset.mulai = '';
    return naik(holder, image, time);
  },
  lamaBuka: 2950, tundaIsi: 620, tundaNama: 1900, pukul, hidup,
  hiasan: () => ({
    // Night: the split mosque archway is closed beneath the crescent moon and glowing fanous lanterns.
    sampul: () => `<div class="lr-depan"><div class="lr-malam lr-kiri" aria-hidden="true"><img src="${src('latar-malam')}" alt=""/></div><div class="lr-malam lr-malam-kanan lr-kanan" aria-hidden="true"><img src="${src('latar-malam')}" alt=""/></div>${hias('lr-garis lr-belakang',
      k('hilal', { x: 50, b: 78, w: 32, segera: true, lama: 2000, cls: 'lr-hilal' }),
      k('fanus', { x: 10, b: 56, w: 18, segera: true, gerak: 'gantung', cls: 'lr-kiri k-menyala' }),
      k('fanus', { x: 90, b: 56, w: 18, cermin: true, segera: true, gerak: 'gantung', cls: 'lr-kanan k-menyala' }),
    )}${hias('lr-garis lr-gapura',
      '<span class="lr-cahaya"></span>',
      k('gerbang', { x: 32.5, b: 0, w: 35.2, lama: 2200, segera: true, cls: 'lr-kiri' }),
      k('gerbang', { x: 67.5, b: 0, w: 35.2, cermin: true, lama: 2200, segera: true, cls: 'lr-kanan' }),
    )}${hias('lr-garis lr-muka',
      k('tangga', { x: 50, b: -15, w: 46, segera: true, cls: 'lr-tangga' }),
      ...['kiri', 'kanan'].map((side, i) => sisi(`lr-${side}`,
        k(i ? 'payung-krem' : 'payung-hijau', { x: i ? 95 : 5, b: -2, w: 30, masuk: 'payung', gerak: 'ayun', segera: true })
        + k(i ? 'pohon-jeruk' : 'pohon-zaitun', { x: i ? 84 : 16, b: -7, w: 17, segera: true })
        + k(i ? 'pelita-kiri' : 'pelita-kanan', { x: i ? 76 : 24, b: -12, w: 14, segera: true, cls: 'lr-nyala' })
        + k('sudut', { x: i ? 83 : 17, b: -48, w: 36, cermin: Boolean(i), segera: true })
      )),
    )}</div>${pena}`,
    salam: '<p class="lr-salam" data-masuk="naik">Assalamu’alaikum Warahmatullahi Wabarakatuh</p>',
    // Dawn behind the archway: hills, palm village, stacking minarets, emerald-domed mosque, oasis gardens, and swaying lamp posts.
    pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${src('latar-pagi')}" alt=""/>${
      k('matahari', { x: 79, b: 108, w: 24, lapis: -12, gerak: 'hanyut' })
    }${k('awan', { x: 13, b: 120, w: 44, masuk: 'geser', gerak: 'hanyut', lapis: 8 })
    }${k('awan-kecil', { x: 66, b: 102, w: 32, masuk: 'geser', gerak: 'hanyut', lapis: 6, cermin: true })
    }${kawanan('lr-kawanan-satu', 3)
    }${pita('bukit', { b: 73, w: 168, lapis: 5, lama: 2500 })
    }${pita('desa', { b: 58, w: 150, lapis: 3.5, lama: 2400 })
    }${menara('menara-tinggi', { x: 72, b: 48, w: 15.5, saat: .03, lapis: 1 })
    }${menara('menara-sedang', { x: 26, b: 48, w: 14.5, saat: .1, lapis: 1 })
    }${menara('menara-sedang', { x: 89, b: 46, w: 12.5, cermin: true, saat: .17, lapis: 1 })
    }${k('riwaq', { x: 11, b: 46, w: 23, saat: .15, lapis: 1 })
    }${k('gapura-kecil', { x: 83, b: 44, w: 13, saat: .2, lapis: 1 })
    }${k('masjid', { x: 50, b: 42, w: 35, lama: 2300, lapis: 0 })
    }${pita('taman', { b: 24, w: 150, lapis: -2, lama: 2200 })
    }${tiang({ x: 14, b: 11, w: 30, saat: .22, lapis: -4, lama: 2400 })
    }${tiang({ x: 86, b: 11, w: 30, cermin: true, saat: .27, lapis: -4, lama: 2400 })
    }${pita('semak', { b: -2, w: 150, lapis: -6, lama: 2300 })
    }${merpati({ x: 36, b: 28, dari: 1, saat: .33, setelah: '.k-semak' })
    }${merpati({ x: 67, b: 30, w: 11, dari: -1, saat: .38, setelah: '.k-semak' })
    }${k('sudut', { x: 19, b: -5, w: 48, saat: .06, lapis: -11 })
    }${k('sudut', { x: 81, b: -5, w: 48, cermin: true, saat: .09, lapis: -11 })
    }</div>`,
    ayat: '<span class="gl-ayat-bunga lr-ayat" aria-hidden="true"></span>',
    atap: hias('gl-atap lr-atap', pita('rumbai', { t: -1 })),
    bingkai: (name, photo) => BINGKAI[name](photo),
    dan: hias('lr-sepasang', k('hilal', { x: 35, b: 0, w: 26 }), k('bintang', { x: 65, b: 0, w: 26 })),
    // Hanging crescent-star chandelier at the top of the story, with a flowing emerald-gold geometric ribbon weaving behind every chapter.
    atasCerita: () => hias('lr-medalion',
      '<div class="lr-ekor"><span></span></div>',
      k('awan', { x: 8, b: 22, w: 38, masuk: 'geser', gerak: 'hanyut' }),
      k('awan-kecil', { x: 94, b: 10, w: 30, masuk: 'geser', gerak: 'hanyut', cermin: true }),
      k('medalion', { x: 50, b: 0, w: 46, lama: 2400, cls: 'lr-gantung-atas' }),
    ),
    ranting: i => {
      const left = i % 2, X = x => left ? 100 - x : x, small = i % 2 ? 'lentera-tetes' : 'lentera-bintang';
      return `${i ? '<div class="lr-sela"></div>' : ''}${hias('gl-ranting',
        k(i % 2 ? 'awan-kecil' : 'awan', { x: X(95), t: i ? 28 : 32, w: 28, masuk: 'geser', gerak: 'hanyut', cermin: !left }),
        k(small, { x: X(88), t: i ? 2 : 4, w: small === 'lentera-bintang' ? 19 : 13, gerak: 'terbang', putar: left ? 6 : -6, cls: 'lr-kecil' }),
      )}`;
    },
    layar: hias('gl-tirai-janur lr-rumbai', pita('rumbai', { t: -1 })),
    // Countdown under the starry sky: grand mosque bedug struck every second with echo rings, flanked by lanterns and rebana.
    hitung: hias('lr-bedug',
      k('fanus', { x: 12, b: 46, w: 18, gerak: 'gantung', cls: 'k-menyala', setelah: '.lr-alas' }),
      k('lentera-bulat', { x: 88, b: 50, w: 17, gerak: 'gantung', cls: 'k-menyala', setelah: '.lr-alas' }),
      k('ketupat', { x: 88, b: 22, w: 13, gerak: 'gantung', setelah: '.lr-alas' }),
      k('rebana', { x: 17, b: 9, w: 26, setelah: '.lr-alas' }),
      k('bedug', { x: 48, b: 10, w: 52, ikut: 'seconds', lama: 2500, setelah: '.lr-alas', gerak: 'napas', cls: 'lr-bedug-utama', isi: dalam('<i></i><i></i>', 'lr-gema') }),
      k('pemukul', { x: 74, b: 23, w: 26, setelah: '.k-bedug', cls: 'lr-pemukul-bedug' }),
      alas(),
    ),
    acara: i => ACARA[i % ACARA.length](),
    hadir: hias('gl-meja lr-kentongan',
      k('stik', { x: 28, t: 22, w: 6.4, setelah: '.k-ukir', cls: 'lr-stik', isi: '<i class="lr-tali"></i>' }),
      k('kentongan', { x: 15.5, t: 7, w: 14, setelah: '.k-ukir', cls: 'lr-gantung' }),
      k('papan', { x: 65, t: 8, w: 61, setelah: '.k-ukir', cls: 'lr-papan', isi: '<b class="lr-tulisan">Ahlan wa Sahlan</b>' }),
      pita('ukir', { t: -4, w: 112 }),
    ),
    // Ramadhan lantern procession walking along the village road below the RSVP form.
    bawahHadir: `<div class="lr-jalan" aria-hidden="true">${hias('lr-arak',
      pita('bukit', { b: 34, w: 168 }),
      pita('taman', { b: 13, w: 150 }),
      k('ketupat', { x: 10, b: 38, w: 13, gerak: 'gantung', setelah: '.k-taman' }),
      k('ketupat', { x: 90, b: 38, w: 13, cermin: true, gerak: 'gantung', setelah: '.k-taman' }),
      k('payung-hijau', { x: 22, b: 14, w: 36, masuk: 'arak', gerak: 'ayun', setelah: '.k-taman' }),
      k('pawai-1', { x: 35, b: 9, w: 27, masuk: 'arak', cls: 'lr-pawai lr-pawai-1', setelah: '.k-taman' }),
      k('pawai-2', { x: 56, b: 9, w: 27, masuk: 'arak', cls: 'lr-pawai lr-pawai-2', setelah: '.k-taman' }),
      k('pawai-3', { x: 77, b: 9, w: 27, masuk: 'arak', cls: 'lr-pawai lr-pawai-3', setelah: '.k-taman' }),
      alas('kembang', 0),
    )}</div>`,
    hadiah: hias('gl-meja lr-bingkisan',
      k('kain-lipat', { x: 15, b: 12, w: 28, setelah: '.k-ukir' }),
      k('cincin', { x: 80, b: 12, w: 30, setelah: '.k-ukir' }),
      k('peti', { x: 47, b: 10, w: 39, setelah: '.k-ukir' }),
      k('tutup', { x: 47, b: 34.5, w: 37.5, setelah: '.k-ukir', cls: 'lr-tutup' }),
      pita('ukir', { b: -6, w: 112 }),
    ),
    kainAtas: hias('lr-danau',
      pita('bukit', { b: 84, w: 165 }),
      '<span class="lr-air"></span>',
      k('masjid-kolam', { x: 50, b: 70, w: 68, lama: 2500, cls: 'lr-pantul', isi: dalam(`<img src="${src('masjid-kolam')}" alt="" class="lr-cermin" loading="lazy" decoding="async"/>`) }),
      kawanan('lr-kawanan-dua', 2),
      pita('semak', { b: -9, w: 150, cls: 'lr-tepi' }),
    ),
    // Maghrib dusk on the other side of the archway: coastal mosque, sailing Arabian dhow, and both halves of the gate returning.
    penutup: `<p class="lr-doa" data-masuk="naik">Jazakumullahu Khairan Katsiran</p>${hias('gl-pentas lr-pulang',
      k('masjid-laut', { x: 50, b: 50, w: 64, lama: 2500 }),
      `<span class="lr-dhow" data-masuk="layar" data-lama="1400"><img src="${src('dhow')}" alt="" loading="lazy" decoding="async"/></span>`,
      pita('ombak', { b: 32, w: 150, gerak: 'arus', cls: 'lr-senja' }),
      pita('ombak', { b: 18, w: 170, gerak: 'arus', cermin: true, cls: 'lr-senja' }),
      k('gerbang', { x: 7, b: 4, w: 38, masuk: 'pulang', lama: 2600, setelah: '.k-untai', cls: 'lr-kiri' }),
      k('gerbang', { x: 93, b: 4, w: 38, masuk: 'pulang', lama: 2600, cermin: true, setelah: '.k-untai', cls: 'lr-kanan' }),
      k('untai', { x: 50, b: -10, w: 96, lama: 2300 }),
    )}`,
    kaki: {
      mempelai: hias('gl-kaki lr-kaki-zelij', pita('zelij', { b: -6 })),
      cerita: hias('lr-ladang',
        pita('desa', { b: 27, w: 150 }),
        pita('taman', { b: 9, w: 150 }),
        bunga('zaitun', 20, { b: 14 }, 22, { setelah: '.k-taman' }),
        bunga('tangkai-melati', 80, { b: 16 }, 16, { setelah: '.k-taman' }),
        bunga('mawar', 71, { b: 10 }, 13, { setelah: '.k-taman' }),
        k('lampu-kitab', { x: 48, b: 11, w: 36, setelah: '.k-taman' }),
        pita('semak', { b: -8, w: 150 }),
      ),
      galeri: '', acara: '', hadiah: '',
      ucapan: hias('gl-kaki lr-kaki-zelij', pita('zelij', { b: -6 })),
    },
  }),
};
