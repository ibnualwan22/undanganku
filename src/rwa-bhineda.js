import { ATLAS } from './rwa-bhineda-atlas.js';
import { aksaraBali } from './aksara-bali.js';
import { alatDari } from './gulir.js';
import { naik } from './naik.js';

// Rwa Bhineda: a Balinese wedding told as a painting on cloth. Two opposites that need each other run through all of it:
// night and dawn, the leak and the barong, the two halves of the split gate, the two of them. Pieces rise quietly into
// place, and then a light runs over whatever is gold. A couple can leave the leak out (`sections.leak`).
const FOLDER = '/assets/rwa-bhineda/', alat = alatDari(FOLDER, ATLAS), { hias, bunga, burung } = alat;
const src = name => `${FOLDER}${name}.webp`;
const emas = name => ATLAS[name][2] ? `<i class="rb-emas" style="--emas:url('${src(`${name}-emas`)}')"></i>` : '';
const k = (name, at = {}) => alat.k(name, { ...at, isi: (at.isi || '') + emas(name) });
const pita = (name, at, more = {}) => k(name, { w: 130, ...at, ...more });
/** A part of a drawing that moves by itself. Its place is given in hundredths of the whole drawing. */
const bagian = (name, [x, y, w, h], cls) => `<img src="${src(name)}" alt="" class="${cls}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" decoding="async"/>`;
const dalam = (html, cls = '') => `<span class="rb-dalam ${cls}">${html}</span>`;

const leak = at => k('leak', { isi: dalam(bagian('lidah', [44.14, 51.76, 11.62, 44.25], 'rb-lidah'), 'rb-atas'), ...at });
const barong = at => k('barong', { isi: dalam(bagian('rahang', [38.77, 53.49, 22.19, 7.51], 'rb-rahang') + bagian('taring', [39.98, 49.53, 20.03, 5.7], 'rb-taring'), 'rb-atas'), ...at });
const penjor = at => k('penjor', { isi: dalam(bagian('sampian', [82.33, 17.66, 17.36, 28.3], 'rb-sampian'), 'rb-atas'), gerak: 'ayun', ...at });
const legong = at => k('legong', { isi: dalam(bagian('legong-badan', [0, 0, 100, 100], 'rb-badan')) + dalam(bagian('mata', [45.09, 27.93, 19.23, 4.3], 'rb-mata') + bagian('iris', [45.09, 27.93, 19.23, 4.3], 'rb-iris'), 'rb-kepala'), ...at });
const KAKI = [[10.73, 80.73, 15.25, 18.06], [28.81, 80.73, 14.27, 15.74], [57.71, 80.73, 17.73, 18.9], [75.44, 82.03, 16.13, 15.18]];
const berjalan = at => k('barong-utuh', { isi: dalam(KAKI.map((box, i) => bagian(`kaki-${i + 1}`, box, `rb-kaki rb-kaki-${i + 1}`)).join('')), masuk: 'arak', ...at });
const api = (kind, at) => k(`api-${kind}`, { masuk: 'nyala', gerak: 'api', cls: 'rb-api', ...at });

// The roofs of a meru come down one after another, the lowest first. Where each roof ends, in hundredths of the height.
const ATAP = { 'meru-11': [9.8, 14.2, 19, 24.2, 29.9, 36.1, 42.9, 50.3, 57.8, 67.1, 77.9], 'meru-7': [14.5, 21, 28.8, 37.4, 47.3, 58.2, 75.5], 'meru-3': [26.4, 41, 66.6] };
const meru = (name, at) => { const cuts = [0, ...ATAP[name], 100]; return k(name, { masuk: 'susun', lama: 900 + cuts.length * 170, isi: cuts.slice(1).map((end, i) => `<img src="${src(name)}" alt="" class="rb-susun" style="clip-path:inset(${cuts[i]}% -5% ${(100 - end).toFixed(1)}% -5%);--i:${cuts.length - 2 - i}" decoding="async"/>`).join(''), ...at }); };
const kokokan = at => burung({ w: 13, ...at });
const kawanan = (cls, many) => `<span class="rb-kawanan ${cls}" aria-hidden="true">${Array.from({ length: many }, (_, i) => `<span style="--i:${i}">${['naik', 'datar', 'turun'].map(pose => `<img src="${src(`burung-${pose}`)}" alt="" loading="lazy" decoding="async"/>`).join('')}</span>`).join('')}</span>`;
const asap = '<svg class="rb-asap" viewBox="0 0 40 90" aria-hidden="true"><path d="M20 90c-9-14 8-22 0-36s7-20 0-34 4-14 1-20"/><path d="M20 90c8-13-8-24 1-37s-8-19 0-31"/></svg>';

const BINGKAI = {
  // The two of them in an angkul-angkul, the gate of a Balinese house; each of them under the headdress of the wedding day.
  berdua: photo => hias('gl-bingkai gl-bingkai-persegi', k('persegi', { b: 6, w: 96, isi: photo, lama: 2300 }), k('sudut', { x: 14, b: -3, w: 38, setelah: '.k-persegi' }), k('sudut', { x: 86, b: -3, w: 38, cermin: true, setelah: '.k-persegi' }), kokokan({ x: 15, b: 113.5, dari: 1, setelah: '.k-persegi' }), kokokan({ x: 85, b: 113.5, dari: -1, setelah: '.k-persegi' })),
  pertama: photo => hias('gl-bingkai gl-bingkai-oval rb-gelungan', k('oval', { b: 2, w: 70, isi: photo, lama: 2200 }), k('gelungan', { x: 50, t: 0, w: 82, lama: 2500, setelah: '.k-oval' })),
  kedua: photo => hias('gl-bingkai gl-bingkai-oval rb-udeng', k('oval', { b: 2, w: 70, isi: photo, lama: 2200 }), k('udeng', { x: 50, t: 0, w: 47, lama: 2100, setelah: '.k-oval' })),
};

const alas = (name = 'kembang', b = -5) => pita(name, { b, cls: 'rb-alas' });
const ACARA = [
  // The ceremony: two tedung open over the gebogan, incense burns by the canang, and the gong is struck.
  () => hias('gl-pentas rb-upacara', k('tedung-putih', { x: 20, b: 13, w: 46, masuk: 'payung', gerak: 'ayun', setelah: '.rb-alas' }), k('tedung-merah', { x: 80, b: 13, w: 46, masuk: 'payung', gerak: 'ayun', setelah: '.rb-alas' }), k('gong', { x: 50, b: 13, w: 42, setelah: '.rb-alas', cls: 'rb-gong', isi: dalam('<i></i><i></i>', 'rb-gema') }), k('panggul', { x: 62, b: 10, w: 11, setelah: '.k-gong', cls: 'rb-panggul' }), k('gebogan', { x: 25, b: 11, w: 23, setelah: '.rb-alas' }), k('gebogan-dua', { x: 77, b: 11, w: 23, setelah: '.rb-alas' }), k('dupa', { x: 9, b: 11, w: 7, setelah: '.rb-alas', isi: asap }), k('canang', { x: 50, b: 9, w: 17, setelah: '.rb-alas' }), k('bokor', { x: 92, b: 11, w: 14, setelah: '.rb-alas' }), alas()),
  // The reception: a legong dancer whose eyes dart from side to side, with two dancers behind her.
  () => hias('gl-pentas rb-tari', k('legong-tari', { x: 15, b: 20, w: 34, gerak: 'tari', setelah: '.k-untai' }), k('baris', { x: 85, b: 20, w: 34, gerak: 'tari', setelah: '.k-untai' }), legong({ x: 50, b: 13, w: 74, lama: 2500, setelah: '.k-untai' }), k('untai', { x: 50, b: -5, w: 112, lama: 2100 })),
  // A third party: the barong comes along with its music.
  () => hias('gl-pentas rb-gamelan', k('tedung-merah', { x: 26, b: 16, w: 40, masuk: 'payung', gerak: 'ayun', setelah: '.rb-alas' }), k('tedung-putih', { x: 74, b: 16, w: 40, masuk: 'payung', gerak: 'ayun', setelah: '.rb-alas' }), k('gangsa', { x: 50, b: 14, w: 64, setelah: '.rb-alas' }), k('kendang', { x: 18, b: 9, w: 31, setelah: '.rb-alas' }), k('gebogan', { x: 86, b: 10, w: 19, setelah: '.rb-alas' }), alas()),
];

// Where the frangipani drift on the lake: small far away, larger near the shore. Spread evenly, yet never in rows.
const JEPUN = Array.from({ length: 36 }, (_, i) => { const far = ((i * .618 + .37) % 1) ** .8, x = 5 + ((i * .4142 + .21) % 1) * 90; return [x, 5 + far * 82, 4.6 + far * 8.4, (i * 67) % 360]; });
const jepun = i => { const [x, y, w, turn] = JEPUN[i % JEPUN.length]; return `<i class="rb-jepun" style="--x:${x.toFixed(1)};--y:${y.toFixed(1)};--w:${w.toFixed(1)};--a:${turn}deg;--d:${-(i * 1.7 % 6).toFixed(1)}s;z-index:${Math.round(y)}"></i>`; };

const pena = '<svg class="gl-canting rb-pena" viewBox="0 0 80 80" aria-hidden="true"><path d="M5 76 54 27l8 8L11 77Z" fill="#c9973a"/><path d="M54 27c6-12 14-18 22-23-3 9-6 19-14 31Z" fill="#fff8e6"/><path d="M57 31C63 21 69 13 76 4" fill="none" stroke="#b9a583" stroke-width="1.6"/><path d="m5 76 3-7 4 4Z" fill="#2b1d14"/></svg>';

// The wooden board says who is coming, and the kulkul is struck for every name.
function papan(page, diam) {
  const board = page.querySelector('.rb-tulisan'), form = page.querySelector('#rsvp-form'), scene = board?.closest('.gl-hias'); if (!board || !form) return;
  const OPEN = 'Kami tunggu'; let now = OPEN, timer = 0;
  const fit = text => { board.textContent = text; board.style.setProperty('--panjang', Math.max(11, text.length)); }; fit(OPEN);
  const wanted = () => { const name = form.elements.name.value.trim().replace(/\s+/g, ' ').slice(0, 32); return form.elements.attendance.value === 'yes' && name ? name : OPEN; };
  const knock = () => {
    if (wanted() === now) return; now = wanted(); if (diam()) { fit(now); return; } clearTimeout(timer);
    delete scene.dataset.pukul; void scene.offsetWidth; scene.dataset.pukul = ''; setTimeout(() => fit(now), 620); timer = setTimeout(() => { delete scene.dataset.pukul; }, 2100);
  };
  // The answer is given further down, so the kulkul waits until the guest can see it again.
  let seen = false; new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) knock(); }, { threshold: .5 }).observe(scene); form.addEventListener('change', () => { if (seen) knock(); });
}

/** What lives on by itself: the jaw of the barong and the tiles of the countdown beat together, and the board with names. */
function hidup(page, { diam }) {
  papan(page, diam);
  // The tail of the kite reaches down to the trees at the end of the story, however long that is.
  const story = page.querySelector('.gl-cerita'), kite = story?.querySelector('.rb-layangan'), field = story?.querySelector('.rb-ladang');
  if (kite && field) new ResizeObserver(() => { if (story.offsetHeight) kite.style.setProperty('--panjang', `${Math.round(field.getBoundingClientRect().top - kite.getBoundingClientRect().top)}px`); }).observe(story);
  for (const number of page.querySelectorAll('.gl-angka [data-count]')) {
    let before = number.textContent; const tile = number.parentElement;
    new MutationObserver(() => { if (number.textContent === before) return; before = number.textContent; if (!diam() && tile.closest('.tampak')) tile.animate([{ transform: 'none' }, { transform: 'translateY(3px)', offset: .25 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }); }).observe(number, { childList: true, characterData: true, subtree: true });
  }
}
function pukul(el) {
  const jaw = el.querySelector('.rb-rahang'); jaw?.animate([{ transform: 'none' }, { transform: 'translateY(-50%)', offset: .28 }, { transform: 'translateY(-44%)', offset: .42 }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' });
}

// The two halves of the gate rise as one: the first waits for the second.
let menunggu = null;
const berdua = () => { if (menunggu) { menunggu(); menunggu = null; return; } return new Promise(done => { menunggu = done; setTimeout(done, 1500); }); };

const sisi = (cls, html) => html.replace(/class="k /g, `class="k ${cls} `);
const langit = name => `<img src="${src(name)}" alt="" loading="lazy"/>`;

export const desain = {
  kata: {
    buka: 'Buka undangan', sambut: 'Kami menikah', cerita: 'Cerita kami', galeri: 'Foto kami', hitung: 'Menuju hari itu',
    hadir: ['Bisa datang?', 'Kalau bisa, kulkul kami pukul dan namamu kami tulis di papan.'], hadiah: 'Tanda kasih',
    ucapan: ['Doa untuk kami', 'Setiap doa menghanyutkan sekuntum jepun di danau ini.'], penutup: 'Matur suksma',
  },
  latar: { hitung: langit('latar-malam'), acara: langit('latar-malam'), penutup: langit('latar-senja') },
  kain: { kolom: 12, baris: 1, batas: JEPUN.length, bunga: jepun },
  // The parts of a drawing come in together with it, so all of them have to be there first.
  gambar: async (holder, image, time) => {
    const parts = [...holder.querySelectorAll('.rb-dalam img')]; parts.forEach(part => { part.loading = 'eager'; });
    if (parts.length) await Promise.race([Promise.all(parts.map(part => part.decode().catch(() => {}))), new Promise(done => setTimeout(done, 2500))]);
    try { if (!image.complete || !image.naturalWidth) await image.decode(); } catch {} if (holder.closest('.rb-gapura')) await berdua(); holder.dataset.mulai = ''; return naik(holder, image, time);
  },
  lamaBuka: 2950, tundaIsi: 620, tundaNama: 1900, pukul, hidup,
  hiasan: data => {
    const ada = data.sections.leak !== false;
    return {
      // Night. The split gate is closed; the leak and the barong look over its two shoulders with the full moon between them.
      sampul: () => `<div class="rb-depan"><div class="rb-malam rb-kiri" aria-hidden="true"><img src="${src('latar-malam')}" alt=""/></div><div class="rb-malam rb-malam-kanan rb-kanan" aria-hidden="true"><img src="${src('latar-malam')}" alt=""/></div>${hias('rb-garis rb-belakang', k('bulan', { x: 50, b: 61, w: 48, segera: true, lama: 2000, cls: 'rb-bulan' }), ada ? api('tegak', { x: 9, b: 96, w: 9, segera: true }) : '', ada ? api('datar', { x: 90, b: 98, w: 12, segera: true }) : '', ada ? k('tangan', { x: 3, b: 57, w: 15, segera: true, gerak: 'lambai', cls: 'rb-tangan rb-intip', setelah: '.k-leak' }) : '', ada ? leak({ x: 23, b: 44, w: 41, segera: true, lama: 2400, cls: 'rb-intip' }) : '', barong({ x: 79, b: 42, w: 38, segera: true, lama: 2400, cls: 'rb-kanan rb-barong' }))}${hias('rb-garis rb-gapura', '<span class="rb-cahaya"></span>', k('candi', { x: 30, b: 0, w: 40.2, lama: 2200, segera: true, cls: 'rb-kiri' }), k('candi', { x: 70, b: 0, w: 40.2, cermin: true, lama: 2200, segera: true, cls: 'rb-kanan' }))}${hias('rb-garis rb-muka', k('tangga', { x: 50, b: -17, w: 40, segera: true, cls: 'rb-tangga' }), ...['kiri', 'kanan'].map((side, i) => sisi(`rb-${side}`, k(i ? 'tedung-merah' : 'tedung-putih', { x: i ? 95 : 5, b: -2, w: 31, masuk: 'payung', gerak: 'ayun', segera: true }) + k('dwarapala', { x: i ? 82 : 18, b: -7, w: 18, cermin: Boolean(i), segera: true }) + k('sudut', { x: i ? 83 : 17, b: -51.5, w: 37, cermin: Boolean(i), segera: true }))))}</div>${pena}`,
      salam: '<p class="rb-salam" data-masuk="naik">Om Swastyastu</p>',
      // Morning behind the gate: the village at the foot of Gunung Agung. The temple is built up while the guest scrolls.
      pembuka: () => `<div class="gl-pemandangan" aria-hidden="true"><img class="gl-tanah" src="${src('latar-pagi')}" alt=""/>${k('matahari', { x: 79, b: 107, w: 25, lapis: -12, gerak: 'hanyut' })}${k('awan', { x: 12, b: 121, w: 46, masuk: 'geser', gerak: 'hanyut', lapis: 8 })}${k('awan-kecil', { x: 66, b: 101, w: 34, masuk: 'geser', gerak: 'hanyut', lapis: 6, cermin: true })}${kawanan('rb-kawanan-satu', 3)}${pita('gunung', { b: 72, w: 175, lapis: 5, lama: 2500 })}${pita('desa', { b: 56, w: 150, lapis: 3.5, lama: 2400 })}${meru('meru-11', { x: 70, b: 48, w: 23, saat: .03, lapis: 1 })}${meru('meru-7', { x: 27, b: 48, w: 21, saat: .1, lapis: 1 })}${meru('meru-3', { x: 88, b: 46, w: 21, saat: .17, lapis: 1 })}${k('bale', { x: 9, b: 46, w: 15, saat: .15, lapis: 1 })}${k('kori', { x: 49, b: 42, w: 32, lama: 2300, lapis: 0 })}${pita('sawah', { b: 23, w: 150, lapis: -2, lama: 2200 })}${penjor({ x: 16, b: 14, w: 44, saat: .22, lapis: -4, lama: 2400 })}${penjor({ x: 84, b: 14, w: 44, cermin: true, saat: .27, lapis: -4, lama: 2400 })}${pita('semak', { b: -3, w: 150, lapis: -6, lama: 2300 })}${kokokan({ x: 36, b: 29, dari: 1, saat: .33, setelah: '.k-semak' })}${kokokan({ x: 67, b: 31, w: 11, dari: -1, saat: .38, setelah: '.k-semak' })}${k('sudut', { x: 19, b: -5, w: 50, saat: .06, lapis: -11 })}${k('sudut', { x: 81, b: -5, w: 50, cermin: true, saat: .09, lapis: -11 })}</div>`,
      ayat: '<span class="gl-ayat-bunga rb-ayat" aria-hidden="true"></span>',
      atap: hias('gl-atap rb-atap', pita('janur', { t: -1 })),
      bingkai: (name, photo) => BINGKAI[name](photo),
      bawahNama: person => { const text = aksaraBali(person.fullName); return text ? `<p class="rb-aksara" lang="ban" aria-hidden="true" data-masuk="tulis">${text}</p>` : ''; },
      dan: hias('rb-sepasang', k('bulan', { x: 36, b: 0, w: 27 }), k('matahari', { x: 64, b: 0, w: 27 })),
      // A janggan, the longest kite of Bali: its tail hangs down behind every chapter, and the reel stands in the field below.
      atasCerita: () => `${hias('rb-layangan', '<div class="rb-ekor"><span></span></div>', k('awan', { x: 6, b: 22, w: 40, masuk: 'geser', gerak: 'hanyut' }), k('awan-kecil', { x: 95, b: 8, w: 32, masuk: 'geser', gerak: 'hanyut', cermin: true }), k('janggan', { x: 50, b: 0, w: 72, lama: 2500, cls: 'rb-janggan' }))}`,
      ranting: i => { const left = i % 2, X = x => left ? 100 - x : x, small = i % 2 ? 'pecukan' : 'bebean'; return `${i ? '<div class="rb-sela"></div>' : ''}${hias('gl-ranting', k(i % 2 ? 'awan-kecil' : 'awan', { x: X(96), t: i ? 30 : 34, w: 30, masuk: 'geser', gerak: 'hanyut', cermin: !left }), k(small, { x: X(89), t: i ? 4 : 6, w: small === 'bebean' ? 22 : 14, gerak: 'terbang', putar: left ? 9 : -9, cls: 'rb-kecil' }))}`; },
      layar: hias('gl-tirai-janur rb-janur', pita('janur', { t: -1 })),
      // Barong and leak, face to face without a winner. The jaw of the barong snaps shut on every second.
      hitung: hias(`rb-topeng${ada ? '' : ' rb-sendiri'}`, ...(ada ? [api('tegak', { x: 50, b: 62, w: 13 }), api('datar', { x: 93, b: 75, w: 14 }), leak({ x: 74, b: 9, w: 53, lama: 2500, setelah: '.rb-alas', gerak: 'napas' }), barong({ x: 27, b: 5, w: 52, ikut: 'seconds', lama: 2500, setelah: '.rb-alas', gerak: 'napas' })] : [barong({ x: 50, b: 5, w: 64, ikut: 'seconds', lama: 2500, setelah: '.rb-alas', gerak: 'napas' })]), alas()),
      acara: i => ACARA[i % ACARA.length](),
      hadir: hias('gl-meja rb-kulkul', k('pemukul', { x: 29, t: 26, w: 4.4, setelah: '.k-ukir', cls: 'rb-pemukul', isi: '<i class="rb-tali"></i>' }), k('kulkul', { x: 16, t: 8, w: 15.5, setelah: '.k-ukir', cls: 'rb-gantung' }), k('papan', { x: 66, t: 9, w: 61, setelah: '.k-ukir', cls: 'rb-papan', isi: '<b class="rb-tulisan">Kami tunggu</b>' }), pita('ukir', { t: -5, w: 112 })),
      bawahHadir: `<div class="rb-jalan" aria-hidden="true">${hias('rb-arak', pita('gunung', { b: 33, w: 170 }), pita('sawah', { b: 12, w: 150 }), k('umbul', { x: 10, b: 13, w: 16, gerak: 'ayun', setelah: '.k-sawah' }), k('umbul', { x: 90, b: 13, w: 16, cermin: true, gerak: 'ayun', setelah: '.k-sawah' }), k('tedung-merah', { x: 40, b: 16, w: 42, masuk: 'arak', gerak: 'ayun', setelah: '.k-sawah' }), berjalan({ x: 52, b: 9, w: 68, setelah: '.k-sawah' }), alas('kembang', 0))}</div>`,
      hadiah: hias('gl-meja rb-bingkisan', k('kain-lipat', { x: 15, b: 13, w: 28, setelah: '.k-ukir' }), k('cincin', { x: 78, b: 13, w: 34, setelah: '.k-ukir' }), k('keben', { x: 46, b: 10, w: 42, setelah: '.k-ukir' }), k('tutup', { x: 46, b: 33.4, w: 44, setelah: '.k-ukir', cls: 'rb-tutup' }), pita('ukir', { b: -7, w: 112 })),
      kainAtas: hias('rb-danau', pita('gunung', { b: 84, w: 165 }), '<span class="rb-air"></span>', k('ulun-danu', { x: 50, b: 72, w: 72, lama: 2500, cls: 'rb-pantul', isi: dalam(`<img src="${src('ulun-danu')}" alt="" class="rb-cermin" loading="lazy" decoding="async"/>`) }), kawanan('rb-kawanan-dua', 2), pita('semak', { b: -10, w: 150, cls: 'rb-tepi' })),
      // Evening on the other side of the gate. Its two halves come back and stand on both sides of the sea.
      penutup: `<p class="rb-santi" data-masuk="naik" lang="sa">Om Shanti, Shanti, Shanti, Om</p>${hias('gl-pentas rb-pulang', k('tanah-lot', { x: 50, b: 50, w: 66, lama: 2500 }), `<span class="rb-jukung" data-masuk="layar" data-lama="1400"><img src="${src('jukung')}" alt="" loading="lazy" decoding="async"/></span>`, pita('ombak', { b: 32, w: 150, gerak: 'arus', cls: 'rb-senja' }), pita('ombak', { b: 18, w: 170, gerak: 'arus', cermin: true, cls: 'rb-senja' }), k('candi', { x: 6, b: 4, w: 44, masuk: 'pulang', lama: 2600, setelah: '.k-untai', cls: 'rb-kiri' }), k('candi', { x: 94, b: 4, w: 44, masuk: 'pulang', lama: 2600, cermin: true, setelah: '.k-untai', cls: 'rb-kanan' }), k('untai', { x: 50, b: -6, w: 112, lama: 2300 }))}`,
      kaki: { mempelai: hias('gl-kaki rb-kaki-poleng', pita('poleng', { b: -7 })), cerita: hias('rb-ladang', '<svg class="rb-benang" viewBox="0 0 100 80"><path d="M47 62C54 40 86 34 104 -8"/></svg>', pita('desa', { b: 26, w: 150 }), pita('sawah', { b: 8, w: 150 }), k('gulungan', { x: 47, b: 12, w: 36, setelah: '.k-sawah' }), pita('semak', { b: -9, w: 150 })), galeri: '', acara: '', hadiah: '', ucapan: hias('gl-kaki rb-kaki-poleng', pita('poleng', { b: -7 })) },
    };
  },
};
