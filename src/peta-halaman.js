// The page around a pixel map: title, buttons, conversations, boards, the RSVP form. `dunia` brings the world and its words (kampung.js, istana.js).
import { buatGim } from './peta-gim.js';
import { buatSuara } from './peta-suara.js';
import { bingkai, lemari as buatLemari, pendek, sidik } from './peta-tokoh.js';
import { alamat, daftarTitik, formulir, panel as isiPapan, ucapan as panelUcapan } from './peta-isi.js';
import { countdownTo, createCalendar, escapeHTML as esc, formatDate } from './utils.js';

const IKON = { // 12 by 12 pixels each
  daftar: ['............', '.##.#######.', '.##.#######.', '............', '.##.#######.', '.##.#######.', '............', '.##.#######.', '.##.#######.', '............', '............', '............'],
  suara: ['............', '.....#...#..', '....##....#.', '.####..#..#.', '.####...#.#.', '.####...#.#.', '.####...#.#.', '.####..#..#.', '....##....#.', '.....#...#..', '............', '............'],
  bisu: ['............', '.....#......', '....##.#..#.', '.####..#..#.', '.####...##..', '.####...##..', '.####..#..#.', '....##.#..#.', '.....#......', '............', '............', '............'],
  siang: ['.....##.....', '..#..##..#..', '...#....#...', '....####....', '##.######.##', '##.######.##', '....####....', '...#....#...', '..#..##..#..', '.....##.....', '............', '............'],
  sore: ['............', '.....##.....', '..#..##..#..', '...#....#...', '....####....', '...######...', '...######...', '.##########.', '............', '...######...', '............', '............'],
  malam: ['....###.....', '..###.......', '..##........', '.###........', '.###........', '.###........', '.####.....#.', '..####..###.', '...#######..', '.....###....', '............', '............'],
  tutup: ['............', '.##......##.', '..##....##..', '...##..##...', '....####....', '.....##.....', '....####....', '...##..##...', '..##....##..', '.##......##.', '............', '............'],
  kiri: ['............', '......##....', '.....###....', '....###.....', '...###......', '..###.......', '...###......', '....###.....', '.....###....', '......##....', '............', '............'],
  kanan: ['............', '....##......', '....###.....', '.....###....', '......###...', '.......###..', '......###...', '.....###....', '....###.....', '....##......', '............', '............'],
  centang: ['............', '............', '.........##.', '........###.', '.##....###..', '.###..###...', '..######....', '...####.....', '....##......', '............', '............', '............'],
};
const ikon = nama => `<svg viewBox="0 0 12 11" aria-hidden="true" shape-rendering="crispEdges">${IKON[nama].map((b, y) => [...b.matchAll(/#+/g)].map(m => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1"/>`).join('')).join('')}</svg>`;
const muat = src => new Promise((ya, tidak) => { const im = new Image(); im.onload = () => ya(im); im.onerror = () => tidak(new Error(`Gambar tidak termuat: ${src}`)); im.src = src; });
const tunggu = ms => new Promise(r => setTimeout(r, ms));

/**
 * data: the invitation. mode: 'demo' | 'preview' | 'live'. guest: the name from the personal link, or ''.
 * ambilTamu(): { tamu, total, ucapan } - the guests who said they are coming, and every wish if there are others.
 * kirim(isian): sends the RSVP and throws an Error with a readable message when it did not arrive.
 */
export async function mulaiPeta({ dunia, wadah, data, mode, guest = '', ambilTamu, kirim }) {
  const { JENIS, kata } = dunia, URUT = dunia.URUT, AKAR = new URL(`../assets/${dunia.id}/`, import.meta.url).href;
  const pasangan = data.couple.map(p => p.name).join(' & '), titik = daftarTitik(data, kata), kurangGerak = matchMedia('(prefers-reduced-motion: reduce)'), kunci = `undangan:${data.id}:${dunia.id}`, bolehIsi = data.sections.rsvp || data.sections.wishes;
  let simpanan = {}; try { simpanan = JSON.parse(localStorage.getItem(kunci)) || {}; } catch {}
  const keadaan = { jenis: URUT.includes(simpanan.jenis) ? simpanan.jenis : URUT[0], warna: simpanan.warna | 0, nama: guest || simpanan.nama || '', sudah: new Set(simpanan.sudah || []), isian: simpanan.isian || null, selesai: !!simpanan.selesai, };
  const simpan = () => { try { localStorage.setItem(kunci, JSON.stringify({ ...keadaan, sudah: [...keadaan.sudah] })); } catch {} };

  wadah.innerHTML = `<div class="dunia" data-dunia="${dunia.id}" data-tahap="muat">
    <canvas class="kp-peta" aria-hidden="true"></canvas>
    <div class="kp-muka"><div class="kp-judul"><p>${esc(kata.undangan)}</p><h1 id="cover-title"><span>${esc(data.couple[0].name)}</span> <span><i>&amp;</i> ${esc(data.couple[1].name)}</span></h1><p>${esc(formatDate(data.date, data.timeZone))}</p></div>
      <div class="kp-kartu kp-undang"><p class="kp-untuk">Kepada Yth.<strong>${esc(guest || 'Bapak, Ibu, Saudara')}</strong></p><button type="button" class="kp-tombol kp-tombol-utama kp-masuk" id="open-invitation" disabled><span>${esc(kata.siap)}</span></button><button type="button" class="kp-tautan" data-langsung>Baca tanpa bermain</button></div>
      <div class="kp-kartu kp-pemilih" hidden><h2 tabindex="-1">${esc(kata.pilih)}</h2>${guest ? '' : '<p class="kp-untuk"><label>Nama<input id="kp-nama" maxlength="60" autocomplete="name"/></label></p>'}
        <div class="kp-cermin"><button type="button" class="kp-panah" data-jenis="-1" aria-label="Tokoh sebelumnya">${ikon('kiri')}</button><div><canvas width="56" height="88" aria-hidden="true"></canvas><p aria-live="polite"></p></div><button type="button" class="kp-panah" data-jenis="1" aria-label="Tokoh berikutnya">${ikon('kanan')}</button></div>
        <div class="kp-warna" role="group" aria-label="Warna baju"></div>
        <button type="button" class="kp-tombol kp-tombol-utama kp-masuk" data-mulai>${esc(kata.mulai)}</button></div></div>
    <div class="kp-atas" hidden><button type="button" class="kp-aku" data-tokoh aria-label="Ganti tokoh"><canvas width="88" height="88" aria-hidden="true"></canvas></button><div class="kp-kemajuan"><strong></strong><span></span></div><div class="kp-alat"><button type="button" data-waktu aria-label="Ganti waktu"></button><button type="button" data-suara aria-label="Musik" aria-pressed="false"></button><button type="button" data-daftar aria-label="Daftar isi undangan">${ikon('daftar')}</button></div></div>
    <button type="button" class="kp-lanjut" hidden><span>Berikutnya</span><strong></strong>${ikon('kanan')}</button>
    <div class="kp-tongkat" hidden aria-hidden="true"><svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="var(--tinta)" d="M11 0h10v1h4v2h3v2h2v2h1v4h1v10h-1v4h-1v3h-2v2h-3v1h-4v1H11v-1H7v-1H4v-2H2v-3H1v-4H0V11h1V7h1V5h2V3h3V1h4z"/><path fill="var(--kertas)" d="M15 3h2v1h1v1h1v1h-6V5h1V4h1zM13 26h6v1h-1v1h-1v1h-2v-1h-1v-1h-1zM3 15h1v-1h1v-1h1v6H5v-1H4v-1H3zM26 13h1v1h1v1h1v2h-1v1h-1v1h-1z"/></svg><i></i></div><button type="button" class="kp-aksi" hidden></button>
    <section class="kp-bicara" role="dialog" aria-live="polite" hidden><canvas width="88" height="88" aria-hidden="true"></canvas><div><h2></h2><p></p><div class="kp-jawab"></div></div></section>
    <dialog class="kp-panel" aria-labelledby="kp-judul-panel"><header><h2 id="kp-judul-panel" tabindex="-1"></h2><button type="button" class="kp-silang" aria-label="Tutup">${ikon('tutup')}</button></header><div class="kp-isi"></div></dialog>
    <dialog class="kp-besar" aria-label="Foto"><button type="button" class="kp-silang" aria-label="Tutup foto">${ikon('tutup')}</button><figure><img alt=""/><figcaption></figcaption></figure><div><button type="button" class="kp-panah" data-geser="-1" aria-label="Foto sebelumnya">${ikon('kiri')}</button><span></span><button type="button" class="kp-panah" data-geser="1" aria-label="Foto berikutnya">${ikon('kanan')}</button></div></dialog>
    <div class="kp-kabar" role="status" aria-live="polite"></div></div>`;
  const akar = wadah.querySelector('.dunia'), $ = s => akar.querySelector(s), $$ = s => [...akar.querySelectorAll(s)], panel = $('.kp-panel'), isiPanel = $('.kp-isi'), kotakBicara = $('.kp-bicara'), kanvas = $('.kp-peta'), masuk = $('.kp-masuk'), suara = buatSuara(dunia.suara);
  if ($('#kp-nama')) $('#kp-nama').value = keadaan.nama;

  // ---- pictures and fonts ----
  const nama = { tokoh: 'tokoh', tokohTopeng: 'tokoh-topeng', tempat: 'tempat', wajah: 'wajah', wajahTopeng: 'wajah-topeng', tanah: 'tanah' }, atlas = {};
  try { await Promise.all([...Object.entries(nama).map(async ([k, f]) => { atlas[k] = await muat(`${AKAR}${f}.webp`); }), ...dunia.rias.muat.map(f => document.fonts.load(f))]); }
  catch (error) { masuk.querySelector('span').textContent = 'Muat ulang halaman'; masuk.disabled = false; masuk.onclick = () => location.reload(); console.warn(error); return null; }
  const lemari = buatLemari(atlas, { ...dunia.atlas, JENIS }), foto = (await Promise.all((data.sections.gallery ? data.gallery : []).slice(0, 6).map(f => muat(alamat(f.src)).catch(() => null)))).filter(Boolean);
  const h = new Date(data.events[0].start), bulan = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: data.timeZone }).format(h);
  const ringan = { pasangan, papanAcara: [data.events[0].title, bulan], foto, titik: new Set([...titik.map(t => t.id), ...Object.keys(dunia.peta.TITIK).filter(id => !kata.titik[id])]), cap: new Set(titik.map(t => t.id)), sudah: keadaan.sudah, data };
  let daftarTamu = [], tinggiJudul = 200, dariDaftar = false;
  // Long names shrink until each fits on its line; the very longest may break.
  const pasNama = () => { const h = $('.kp-judul h1'); h.style.fontSize = ''; h.classList.remove('kp-patah'); const ruang = Math.min(h.clientWidth, akar.clientWidth - 24) - 12, lebar = Math.max(...[...h.children].map(s => s.getBoundingClientRect().width)); if (ruang < 40 || lebar <= ruang) return; const asal = parseFloat(getComputedStyle(h).fontSize), baru = Math.max(30, Math.floor(asal * ruang / lebar)); h.style.fontSize = `${baru}px`; h.classList.toggle('kp-patah', baru > asal * ruang / lebar); };
  const ukurJudul = () => { if (akar.dataset.tahap === 'main') return; pasNama(); const r = $('.kp-judul').getBoundingClientRect(); tinggiJudul = innerWidth > innerHeight && innerHeight <= 520 ? 14 : r.bottom + 8; }; ukurJudul(); addEventListener('resize', ukurJudul);

  const gim = buatGim({ dunia, kanvas, atlas, lemari, isi: ringan, kurangGerak, ruangJudul: () => tinggiJudul, peristiwa: {
    dekat(id) { const b = $('.kp-aksi'); b.hidden = !id || panel.open || !kotakBicara.hidden; b.dataset.id = id || ''; b.textContent = id ? kata.aksi[id] || 'Bicara' : ''; },
    buka: id => sapa(id), sapa: id => sapa(id), bunyi: n => suara[n]?.(),
    tamu(t) { gim.bicara(t, t.ucapan || 'Sampai ketemu di hari H!'); suara.buka(); kabari(`${t.nama}${t.jumlah > 1 ? `, datang ${t.jumlah} orang` : ', akan hadir'}`); },
  } });

  // ---- the guest's own look ----
  let kacaFase = 0;
  function cermin() { for (const c of [$('.kp-cermin canvas'), ...$$('[data-aku]')]) { const k = c.getContext('2d'); k.clearRect(0, 0, 56, 88); k.drawImage(lemari.badan(keadaan.jenis, keadaan.warna), bingkai('depan', kacaFase, akar.dataset.tahap === 'muka' && !kurangGerak.matches) * 56, 0, 56, 88, 0, 0, 56, 88); } }
  function rupa() {
    keadaan.warna = Math.min(JENIS[keadaan.jenis].warna.length - 1, keadaan.warna); Object.assign(gim.pemain, { jenis: keadaan.jenis, warna: keadaan.warna, nama: keadaan.nama }); $('.kp-cermin p').textContent = JENIS[keadaan.jenis].nama; cermin();
    $('.kp-warna').innerHTML = JENIS[keadaan.jenis].warna.map((w, i) => `<button type="button" data-warna="${i}" aria-label="Warna ${i + 1}" aria-pressed="${i === keadaan.warna}" style="--a:${w?.[0] || JENIS[keadaan.jenis].asli[0]};--b:${w?.[1] || w?.[0] || JENIS[keadaan.jenis].asli[1]}"></button>`).join('');
    const k = $('.kp-aku canvas').getContext('2d'); k.clearRect(0, 0, 88, 88); k.drawImage(lemari.wajah(keadaan.jenis, keadaan.warna), 0, 0); if (akar.dataset.tahap === 'main') simpan();
  }
  akar.addEventListener('click', e => { const j = e.target.closest('[data-jenis]'), w = e.target.closest('[data-warna]'); if (j) { keadaan.jenis = URUT[(URUT.indexOf(keadaan.jenis) + +j.dataset.jenis + URUT.length) % URUT.length]; keadaan.warna = 0; rupa(); suara.buka(); } if (w) { keadaan.warna = +w.dataset.warna; rupa(); $(`[data-warna="${w.dataset.warna}"]`)?.focus(); } });
  setInterval(() => { if (akar.dataset.tahap === 'muka' && !document.hidden) { kacaFase++; cermin(); } }, 190);

  // ---- little messages ----
  let jamKabar; function kabari(teks) { const k = $('.kp-kabar'); k.textContent = teks; k.dataset.ada = ''; clearTimeout(jamKabar); jamKabar = setTimeout(() => delete k.dataset.ada, 3600); }

  // ---- progress: every place read is one stamp ----
  function kemajuan() {
    const n = titik.filter(t => keadaan.sudah.has(t.id)).length, berikut = titik.find(t => !keadaan.sudah.has(t.id)); $('.kp-kemajuan strong').textContent = pendek(keadaan.nama || 'Tamu'); $('.kp-kemajuan span').innerHTML = `${n} dari ${titik.length}<i> tempat</i>`;
    const l = $('.kp-lanjut'); l.hidden = akar.dataset.tahap !== 'main'; if (berikut) { l.dataset.id = berikut.id; l.querySelector('span').textContent = n ? 'Berikutnya' : 'Mulai dari'; l.querySelector('strong').textContent = berikut.nama; } else { l.dataset.id = 'penutup'; l.querySelector('span').textContent = 'Lengkap'; l.querySelector('strong').textContent = 'Pesan penutup'; }
  }
  function cap(id) { if (keadaan.sudah.has(id) || !ringan.cap.has(id)) return; keadaan.sudah.add(id); simpan(); gim.segarkan(); kemajuan(); suara.cap(); }

  // ---- conversation ----
  let ketikan = 0, akhirBicara = null, kembali = null;
  function gambarWajah(c, siapa) { const k = c.getContext('2d'); k.clearRect(0, 0, 88, 88); c.hidden = !siapa; if (siapa) k.drawImage(lemari.wajah(siapa, 0), 0, 0); }
  async function bicara({ siapa, nama: n, teks }, jawaban) {
    const nomor = ++ketikan, p = kotakBicara.querySelector('p'), pilihan = $('.kp-jawab'); kotakBicara.hidden = false; $('.kp-aksi').hidden = true; kotakBicara.setAttribute('aria-label', n); kotakBicara.querySelector('h2').textContent = n; gambarWajah(kotakBicara.querySelector('canvas'), siapa); gim.jeda(true, .1); $('.kp-tongkat').hidden = true;
    pilihan.innerHTML = jawaban.map((j, i) => `<button type="button" class="kp-tombol ${i ? '' : 'kp-tombol-utama'}">${esc(j.teks)}</button>`).join(''); [...pilihan.children].forEach((b, i) => { b.onclick = () => { tutupBicara(); jawaban[i].aksi?.(); }; }); pilihan.firstElementChild.focus({ preventScroll: true }); akhirBicara = null;
    if (kurangGerak.matches) { p.textContent = teks; return; } const sudah = document.createElement('span'), belum = document.createElement('span'); belum.className = 'kp-belum'; p.replaceChildren(sudah, belum); // the unwritten rest keeps its place, so the box never grows
    akhirBicara = () => { ketikan++; p.textContent = teks; akhirBicara = null; };
    for (let i = 1; i <= teks.length; i++) { if (nomor !== ketikan) return; sudah.textContent = teks.slice(0, i); belum.textContent = teks.slice(i); if (i % 3 === 0) suara.ketik(); await tunggu(/[.,!?]/.test(teks[i - 1]) ? 130 : 22); } akhirBicara = null;
  }
  function tutupBicara() { ketikan++; kotakBicara.hidden = true; akhirBicara = null; lepas(); }
  kotakBicara.addEventListener('click', e => { if (!e.target.closest('button')) akhirBicara?.(); });
  function lepas() { if (panel.open || !kotakBicara.hidden) return; gim.jeda(false); $('.kp-tongkat').hidden = akar.dataset.tahap !== 'main' || !matchMedia('(pointer: coarse)').matches; const d = gim.posisi().dekat, b = $('.kp-aksi'); b.hidden = !d; }

  function sapa(id) {
    suara.buka(); if (id === 'musik') { bicara(kata.musik(musikMenyala), [{ teks: musikMenyala ? 'Jeda musik' : 'Mainkan', aksi: () => musik(!musikMenyala) }, { teks: 'Nanti saja' }]); return; }
    const s = dunia.sapaan(id, { data, guest: keadaan.nama, sudahHadir: !!keadaan.isian }); if (!s) { buka(id); return; }
    bicara(s, s.efek ? [{ teks: s.tombol, aksi: () => { gim.efek(s.efek); suara[s.efek]?.(); } }, { teks: 'Nanti saja' }] : s.lalu ? [{ teks: s.lalu, aksi: () => buka(id) }, { teks: 'Nanti saja' }] : [{ teks: kata.terima }]);
  }

  // ---- boards ----
  let hitung = 0;
  function tampil(judul, html, id) { $('#kp-judul-panel').textContent = judul; isiPanel.innerHTML = html + (dariDaftar && id !== 'daftar' && id !== 'tokoh' ? '<button type="button" class="kp-tombol" data-daftar>Kembali ke daftar isi</button>' : ''); isiPanel.scrollTop = 0; panel.dataset.id = id; $('.kp-aksi').hidden = true; delete $('.kp-kabar').dataset.ada; if (!panel.open) { kembali = document.activeElement; panel.showModal(); } gim.jeda(true, .2); $('.kp-tongkat').hidden = true; $('#kp-judul-panel').focus({ preventScroll: true }); for (const c of isiPanel.querySelectorAll('[data-wajah]')) c.getContext('2d').drawImage(lemari.wajah(c.dataset.wajah, 0), 0, 0); }
  function buka(id) {
    if (id === 'penutup') { penutup(); return; } if (id === 'rsvp') { bukaFormulir(); return; }
    if (id === 'ucapan') { const milikku = keadaan.isian?.message ? [{ nama: `${keadaan.isian.name} (kamu)`, ucapan: keadaan.isian.message }] : []; tampil(kata.titik.ucapan[0], panelUcapan([...milikku, ...daftarUcapan], bolehIsi && !keadaan.isian, kata), id); cap(id); return; }
    const [judul, html] = isiPapan(id, data, kata, dunia.mempelai(data)); tampil(judul, html, id); cap(id); clearInterval(hitung); if (isiPanel.querySelector('[data-hitung]')) { const detik = () => { const c = countdownTo(data.date); for (const b of isiPanel.querySelectorAll('[data-hitung]')) b.textContent = c[b.dataset.hitung]; const t = isiPanel.querySelector('[data-tiba]'); if (t) t.hidden = !c.ended; }; detik(); hitung = setInterval(detik, 1000); }
  }
  panel.addEventListener('close', () => { clearInterval(hitung); dariDaftar = false; lepas(); if (akar.dataset.tahap === 'muka') $('[data-langsung]').focus(); else kembali?.isConnected && !kembali.hidden && kembali.focus({ preventScroll: true }); if (titik.every(t => keadaan.sudah.has(t.id)) && !keadaan.selesai && akar.dataset.tahap === 'main') { keadaan.selesai = true; simpan(); gim.pesta(8); setTimeout(penutup, kurangGerak.matches ? 0 : 2600); } });
  for (const d of $$('dialog')) { d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.querySelector('.kp-silang').addEventListener('click', () => d.close()); }
  function penutup() { tampil(kata.terima, `${data.sections.closing && data.closingText ? `<p class="kp-tengah">${esc(data.closingText)}</p>` : '<p class="kp-tengah">' + esc(kata.pamit) + '</p>'}<p class="kp-tanda">${esc(pasangan)}<span>${esc(formatDate(data.date, data.timeZone))}</span></p>${data.sections.calendar ? '<button type="button" class="kp-tombol" data-kalender>Simpan ke kalender</button>' : ''}<button type="button" class="kp-tombol kp-tombol-utama" data-tutup>${esc(kata.lagi)}</button>`, 'penutup'); }
  function daftar() { dariDaftar = true; tampil('Daftar isi', `<ul class="kp-daftar">${titik.map(t => `<li><button type="button" data-buka="${t.id}"><strong>${esc(t.nama)}</strong><span>${esc(t.ket)}</span>${keadaan.sudah.has(t.id) ? ikon('centang') : ''}</button></li>`).join('')}<li><button type="button" data-buka="penutup"><strong>Penutup</strong><span>Pesan dari kami</span></button></li></ul>`, 'daftar'); }

  // ---- the guest book ----
  function bukaFormulir() { tampil(data.sections.rsvp ? kata.titik.rsvp[0] : 'Tulis ucapan', formulir(data, { nama: keadaan.nama, mode, isian: keadaan.isian, kata }), 'rsvp'); cermin(); }
  isiPanel.addEventListener('change', e => { if (e.target.name === 'attendance') isiPanel.querySelector('[data-jumlah]').hidden = e.target.value !== 'yes'; });
  let nomorKirim = crypto.randomUUID();
  isiPanel.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, galat = f.querySelector('.kp-galat'), tombol = f.querySelector('[type=submit]'), salah = t => { galat.textContent = t; galat.hidden = false; }; galat.hidden = true; const d = new FormData(f), name = String(d.get('name') || '').trim(), attendance = data.sections.rsvp ? d.get('attendance') : 'message', message = String(d.get('message') || '').trim();
    if (!name) { salah('Tulis namamu dulu.'); f.elements.name.focus(); return; } if (!attendance) { salah('Pilih dulu: hadir, belum pasti, atau berhalangan.'); return; } if (!data.sections.rsvp && !message) { salah('Tulis ucapanmu dulu.'); f.elements.message.focus(); return; } if (mode === 'preview') { salah('Ini pratinjau, formulir tidak dikirim.'); return; }
    const isian = { name, attendance, guests: attendance === 'yes' ? +f.querySelector('output').textContent : 0, message, tampil: !!d.get('tampil'), jenis: keadaan.jenis, warna: keadaan.warna }; tombol.disabled = true; const semula = tombol.textContent; tombol.textContent = 'Mengirim…';
    try { await kirim({ ...isian, submissionId: nomorKirim, website: d.get('website') }); } catch (error) { salah(error.message || 'Koneksi bermasalah. Coba lagi, isianmu masih ada.'); tombol.disabled = false; tombol.textContent = semula; return; }
    nomorKirim = crypto.randomUUID(); keadaan.isian = isian; if (!guest) keadaan.nama = name; simpan(); rupa(); kemajuan(); cap('rsvp'); rombongan(); const hadir = attendance === 'yes';
    tampil(kata.terima, `<p class="kp-tengah">${hadir ? `${esc(name)}, namamu sudah tercatat${isian.guests > 1 ? ` untuk ${isian.guests} orang` : ''}.${isian.tampil ? mode === 'live' ? ' Setelah disetujui tuan rumah, tamu lain akan melihatmu di halaman ini.' : ' Tamu lain akan melihatmu di halaman ini.' : ''}` : attendance === 'maybe' ? `Kami tunggu kabarnya, ${esc(name)}. Kapan saja boleh kembali ke buku tamu ini.` : attendance === 'no' ? `Tidak apa-apa, ${esc(name)}. Doamu sudah sampai.` : `Ucapanmu sudah kami terima, ${esc(name)}.`}</p><button type="button" class="kp-tombol kp-tombol-utama" data-tutup>${esc(kata.kembali)}</button>`, 'terkirim');
    panel.addEventListener('close', () => { if (akar.dataset.tahap !== 'main') return; if (hadir) gim.tabur(); if (message) gim.bicara(gim.pemain, message); }, { once: true });
  });
  function rombongan() { const n = keadaan.isian?.attendance === 'yes' ? keadaan.isian.guests - 1 : 0; gim.rombongan(Array.from({ length: Math.max(0, n) }, (_, i) => { const lain = URUT.filter(j => j !== keadaan.jenis), jenis = lain[(sidik(keadaan.nama) + i) % lain.length]; return { jenis, warna: (sidik(keadaan.nama) + i * 2) % JENIS[jenis].warna.length }; })); }

  // ---- clicks inside the boards ----
  akar.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.buka) buka(d.buka); else if ('tutup' in d) panel.close(); else if ('daftar' in d) daftar();
    else if ('ubah' in d) { const o = isiPanel.querySelector('output'); o.textContent = Math.min(5, Math.max(1, +o.textContent + +d.ubah)); }
    else if ('ganti' in d || 'tokoh' in d) pilihTokoh('ganti' in d);
    else if ('salin' in d) { try { await navigator.clipboard.writeText(d.salin); b.textContent = 'Tersalin'; } catch { const r = document.createRange(); r.selectNodeContents(b.parentElement.querySelector('.kp-nomor')); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Tekan lama nomornya untuk menyalin'; } }
    else if ('kalender' in d) { const url = URL.createObjectURL(new Blob([createCalendar(data)], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a'); a.href = url; a.download = `${data.id}.ics`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); b.textContent = 'Berkas kalender diunduh'; }
    else if ('foto' in d) bukaFoto(+d.foto); else if ('geser' in d) bukaFoto(fotoKini + +d.geser);
    else if ('waktu' in d) gantiWaktu(WAKTU[(WAKTU.indexOf(waktuKini) + 1) % 3], true); else if ('suara' in d) musik(!musikMenyala);
  });
  let fotoKini = 0; const besar = $('.kp-besar'); function bukaFoto(i) { const n = data.gallery.length; fotoKini = (i + n) % n; const f = data.gallery[fotoKini], im = besar.querySelector('img'); im.src = alamat(f.src); im.alt = f.alt; besar.querySelector('figcaption').textContent = f.caption; besar.querySelector('span').textContent = `${fotoKini + 1} dari ${n}`; if (!besar.open) besar.showModal(); }
  besar.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); bukaFoto(fotoKini + n); } });
  function pilihTokoh(dariForm) { const kartu = $('.kp-pemilih'), naskah = dariForm && { ...Object.fromEntries(new FormData(isiPanel.querySelector('form'))), jumlah: isiPanel.querySelector('output')?.textContent }; tampil('Pilih tokoh', '<div class="kp-kartu-pindah"></div><button type="button" class="kp-tombol kp-tombol-utama" data-pakai>Pakai tokoh ini</button>', 'tokoh'); const asal = kartu.querySelector('.kp-cermin'), warna = kartu.querySelector('.kp-warna'), wadahnya = isiPanel.querySelector('.kp-kartu-pindah'), jangkar = document.createComment(''); asal.before(jangkar); wadahnya.append(asal, warna);
    const pulang = () => { jangkar.replaceWith(asal, warna); }; isiPanel.querySelector('[data-pakai]').onclick = () => { panel.removeEventListener('close', pulang); pulang(); if (dariForm) { bukaFormulir(); const f = isiPanel.querySelector('form'); f.elements.name.value = naskah.name || ''; if (f.elements.message) f.elements.message.value = naskah.message || ''; f.elements.tampil.checked = !!naskah.tampil; const r = naskah.attendance && f.querySelector(`[value="${naskah.attendance}"]`); if (r) { r.checked = true; f.querySelector('[data-jumlah]').hidden = naskah.attendance !== 'yes'; f.querySelector('output').textContent = naskah.jumlah; } } else panel.close(); }; panel.addEventListener('close', pulang, { once: true }); }

  // ---- light and music ----
  const WAKTU = ['siang', 'sore', 'malam'], jam = new Date().getHours(); let waktuKini = '', musikMenyala = false; const lagu = data.music?.src ? new Audio(alamat(data.music.src)) : null; if (lagu) { lagu.loop = true; lagu.volume = data.music.volume; lagu.preload = 'metadata'; }
  function gantiWaktu(w, kabar) { waktuKini = w; akar.dataset.waktu = w; gim.waktu(w); const b = $('[data-waktu]'); b.innerHTML = ikon(w); if (kabar) kabari(kata.waktu[w]); }
  async function musik(ya) { if (!data.sections.music) return; musikMenyala = ya; try { if (lagu) { if (ya) await lagu.play(); else lagu.pause(); await suara.efekSaja(); } else if (ya) await suara.musikNyala(); else suara.musikMati(); } catch { musikMenyala = false; } gim.musik(musikMenyala); const b = $('[data-suara]'); b.innerHTML = ikon(musikMenyala ? 'suara' : 'bisu'); b.setAttribute('aria-pressed', String(musikMenyala)); b.setAttribute('aria-label', musikMenyala ? 'Matikan musik' : 'Nyalakan musik'); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { lagu?.pause(); suara.musikMati(); } else if (musikMenyala) void musik(true); }); $('[data-suara]').innerHTML = ikon('bisu'); if (!data.sections.music) $('[data-suara]').remove();
  gantiWaktu(simpanan.waktuPaksa || (jam >= 5 && jam < 16 ? 'siang' : jam >= 16 && jam < 18 ? 'sore' : 'malam'));

  // ---- entering ----
  function mulaiMain(langsung) { const n = $('#kp-nama')?.value.trim(); if (n !== undefined) keadaan.nama = n; akar.dataset.tahap = 'main'; rupa(); $('.kp-muka').inert = true; $('.kp-atas').hidden = false; gim.masuk(langsung); if (!langsung) setTimeout(() => suara.masuk?.(), 160); rombongan(); kemajuan(); lepas(); kanvas.focus?.(); if (!langsung) setTimeout(() => kabari(matchMedia('(pointer: coarse)').matches ? 'Ketuk tempat yang ingin dituju' : 'Klik tempat tujuan, atau pakai tombol panah'), (dunia.peta.GERBANG.tunda || 0) * 1000 + 1200); }
  masuk.addEventListener('click', () => { void musik(true); if (simpanan.jenis && (guest || keadaan.nama)) { mulaiMain(false); return; } $('.kp-undang').hidden = true; $('.kp-pemilih').hidden = false; $('.kp-pemilih h2').focus({ preventScroll: true }); }); $('[data-mulai]').addEventListener('click', () => mulaiMain(false)); $('[data-langsung]').addEventListener('click', daftar);
  $('.kp-lanjut').addEventListener('click', e => { const id = e.currentTarget.dataset.id; if (id === 'penutup') penutup(); else gim.pergi(id); }); $('.kp-aksi').addEventListener('click', e => sapa(e.currentTarget.dataset.id));

  // ---- fingers: a short touch walks there, a drag becomes a joystick. keys: arrows, WASD, enter ----
  let jari = null; const tongkat = $('.kp-tongkat'), kenop = tongkat.firstElementChild;
  kanvas.addEventListener('pointerdown', e => { if (akar.dataset.tahap !== 'main') return; akhirBicara?.(); if (jari) return; const r = kanvas.getBoundingClientRect(); jari = { id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp, geser: false }; try { kanvas.setPointerCapture(e.pointerId); } catch {} });
  kanvas.addEventListener('pointermove', e => { if (!jari || jari.id !== e.pointerId) return; const r = kanvas.getBoundingClientRect(), dx = e.clientX - r.left - jari.x, dy = e.clientY - r.top - jari.y, d = Math.hypot(dx, dy); if (!jari.geser && d > 12) { jari.geser = true; tongkat.dataset.pegang = ''; tongkat.hidden = false; tongkat.style.left = `${jari.x}px`; tongkat.style.top = `${jari.y}px`; } if (jari.geser) { const k = Math.min(1, d / 44); gim.arahkan(d ? dx / d * k : 0, d ? dy / d * k : 0); kenop.style.transform = `translate(${dx / (d || 1) * k * 30}px,${dy / (d || 1) * k * 30}px)`; } });
  const angkat = e => { if (!jari || jari.id !== e.pointerId) return; const j = jari; jari = null; if (j.geser) { gim.arahkan(0, 0); delete tongkat.dataset.pegang; tongkat.style.left = tongkat.style.top = kenop.style.transform = ''; lepas(); } else if (e.type === 'pointerup') gim.ketuk(j.x, j.y); }; kanvas.addEventListener('pointerup', angkat); kanvas.addEventListener('pointercancel', angkat);
  const tekan = new Set(), ARAH = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }, papanTombol = () => { let x = 0, y = 0; for (const k of tekan) { x += ARAH[k][0]; y += ARAH[k][1]; } const d = Math.hypot(x, y) || 1; gim.arahkan(x / d, y / d); };
  addEventListener('keydown', e => { if (akar.dataset.tahap !== 'main' || panel.open || besar.open || e.target.closest?.('input,textarea,select')) return; if (!kotakBicara.hidden) { if (e.key === 'Escape') tutupBicara(); return; } if (ARAH[e.code]) { e.preventDefault(); tekan.add(e.code); papanTombol(); } else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button')) { const id = gim.posisi().dekat; if (id) { e.preventDefault(); sapa(id); } } });
  addEventListener('keyup', e => { if (tekan.delete(e.code)) papanTombol(); }); addEventListener('blur', () => { tekan.clear(); gim.arahkan(0, 0); });

  // ---- guests ----
  let daftarUcapan = []; async function perbaruiTamu() { try { const r = await ambilTamu(); daftarTamu = r.tamu; daftarUcapan = r.ucapan || daftarTamu.filter(t => t.ucapan); gim.isiTamu(daftarTamu.map(t => JENIS[t.jenis] ? t : { ...t, jenis: URUT[sidik(t.nama) % 6], warna: sidik(t.nama) % 5 }), r.total); } catch (error) { console.warn('Daftar tamu belum termuat', error); } }
  await perbaruiTamu(); rupa();
  akar.dataset.tahap = 'muka'; gim.mulai(); masuk.disabled = false; masuk.querySelector('span').textContent = kata.masuk;
  return { gim, buka, sapa, daftar, perbaruiTamu, mulaiMain, gantiWaktu };
}
