import { ATLAS } from './kaligrafi-arab-atlas.js';
import { arabicMonogram, formatDateArabic, isArabic, toEasternArabic } from './arabic.js';
import { bankLogo } from './banks.js';
import { batik, prepare } from './batik.js';
import { cropStyle, normalizePortrait, portraitStyle } from './portraits.js';
import { escapeHTML as esc } from './utils.js';

// Kaligrafi Arab: faithful interactive web adaptation of the reference luxury Arabic editorial video
// (black smoke monogram cover -> gold-veined marble + multi-drop wet sumi-ink splatters + stroke-drawn calligraphy &
// wire-gold magnolias -> rising silver-pearl dome full Arabic RTL invitation -> asymmetric black velvet Save THE Date
// wave with diagonal silk light sheen -> full-screen panning black & gold road map + wet white-ink splash QR code ->
// seamless Aksara chapters [optional portraits, RTL story tree, gallery, RSVP, gifts, wishing branch] ->
// diagonal white watercolor ink-explosion finale with top-right monogram, QS. Ar-Rum: 21, and 3D gold wax seal).
const FOLDER = '/assets/kaligrafi-arab/';
const src = name => `${FOLDER}${name}.webp`;

export const DOA_ARAB = [
  'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ.',
  'اللَّهُمَّ أَلِّفْ بَيْنَ قُلُوبِهِمَا وَارْزُقْهُمَا السَّكِينَةَ وَالمَوَدَّةَ وَالرَّحْمَةَ.',
  'أَلْفُ مَبْرُوكٍ لِلْعَرُوسَيْنِ، جَعَلَ اللَّهُ حَيَاتَكُمَا عَامِرَةً بِالبَرَكَةِ وَالهَنَاءِ.',
  'رَبَّنَا هَبْ لَهُمَا مِنْ أَزْوَاجِهِمَا وَذُرِّيَّاتِهِمَا قُرَّةَ أَعْيُنٍ وَاجْعَلْهُمَا لِلْمُتَّقِينَ إِمَامًا.',
  'دَامَتْ دِيَارُكُمَا عَامِرَةً بِالأَفْرَاحِ، وَبَارَكَ اللَّهُ لَكُمَا فِي كُلِّ خُطْوَةٍ.',
];

// ---- Small markup helpers
const paragraph = value => esc(value).replace(/\n/g, '<br>');
const chevronUp = (cls = 'ka-chev') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/><path d="m6 20 6-6 6 6"/></svg>`;
// The small "and" between the names: a looped drop with the letter waw curled up inside it.
const arabicAmpSVG = `<svg class="ka-arab-amp" viewBox="6 0 42 78" fill="none" aria-hidden="true"><g stroke="url(#ka-emas)" stroke-linecap="round" stroke-linejoin="round"><path d="M21 21C23 15 24 11 22 8C20 5 17 3 15 1.5C12 7 12 14 16 19C25 27 42 36 42.5 53C42.800 63 36 69 28.500 74.500" stroke-width="3.400"/><path d="M19 25C14 34 12 44 12.500 52C13 60 17 64 22 64C30 64 33 58 33 52C33 45 30 41.500 26 42C23 42.400 23 49 26 50" stroke-width="4"/></g></svg>`;
const EMAS = '<svg class="ka-sr" width="0" height="0" aria-hidden="true"><defs><linearGradient id="ka-emas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9d8a5c"/><stop offset=".5" stop-color="#d8c797"/><stop offset="1" stop-color="#8d7a4e"/></linearGradient><linearGradient id="ka-perak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f8f8f"/><stop offset=".5" stop-color="#ececec"/><stop offset="1" stop-color="#9a9a9a"/></linearGradient></defs></svg>';
// Line icons as in the video, drawn stroke by stroke when they come into view.
const IKON = {
  cincin: ['0 0 64 64', '<circle cx="24" cy="31" r="16"/><circle cx="24" cy="31" r="12"/><circle cx="40" cy="43" r="16"/><circle cx="40" cy="43" r="12"/><path d="M17 4H31L34 8L24 16L14 8ZM14 8H34M20 8L24 16L28 8"/>'],
  rumah: ['0 0 64 52', '<path d="M4 22L32 5L60 22M4 22L7 26L32 11L57 26L60 22M11 25V48H53V25M26 48V36A6 6 0 0 1 38 36V48"/>'],
};
const ikon = (name, cls) => `<svg class="ka-ikon ${cls}" viewBox="${IKON[name][0]}" fill="none" stroke="url(#ka-emas)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" data-ka-reveal>${IKON[name][1].replaceAll('<circle', '<circle pathLength="1"').replaceAll('<path', '<path pathLength="1"')}</svg>`;

// The map: streets on a sheet much larger than the screen. The view travels over them and stops at the venue (x 560, y 1180).
const JALAN = [
  ['M-40 190C120 250 170 330 250 300C310 275 330 330 400 350C560 395 700 430 980 560', 15], ['M250 300L190 560L110 760L40 1000', 11], ['M330 -40L300 150L270 292', 11], ['M640 -40L560 230L525 385L450 640L381 808', 12],
  ['M980 250L820 480L700 760L600 1010L470 1320L400 1680L320 2140', 15], ['M110 760C260 800 300 760 380 810C480 870 560 850 700 900L980 1010', 12], ['M-40 900L180 960L380 1040L600 1130L980 1290', 12], ['M-40 1120L160 1180L330 1260L520 1330L760 1440L980 1540', 13],
  ['M-40 1400L200 1470L400 1540L700 1680L980 1800', 11], ['M180 960L90 1290L20 1680', 11], ['M330 1040L250 1230L180 1470L40 2140', 10], ['M700 1172L640 1390L585 1632L520 2140', 10], ['M850 965L800 1200L740 1432L690 1676L600 2140', 11], ['M-40 1720L180 1790L380 1860L560 1920L980 2060', 14],
  ['M60 400L150 430M40 470L210 500', 8], ['M450 640L560 680L590 760L700 760', 9], ['M560 230L700 290L820 480', 9], ['M260 560L330 590L318 660L240 640', 8], ['M800 1200L900 1235M640 1390L500 1322', 8], ['M700 90L760 130L740 200L690 190', 8],
];
const GEDUNG = [[205, 410], [610, 300], [470, 760], [780, 620], [250, 870], [700, 1070], [430, 1130], [660, 1275], [300, 1380], [520, 1470], [840, 1330], [130, 1090], [470, 1700], [780, 1590], [480, 1820], [800, 1880], [640, 2000], [250, 1640]];
const petaSVG = `<svg class="ka-roads-svg" viewBox="0 0 940 2120" fill="none" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${[['#5f5138', 3], ['#a3906a', 0]].map(([color, more]) => `<g stroke="${color}">${JALAN.map(([d, w]) => `<path d="${d}" stroke-width="${w + more}"/>`).join('')}</g>`).join('')}</g>${GEDUNG.map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-15-10L0-22L15-10V-5H12V16H-12V-5H-15Z" fill="#a3906a"/><path d="M-7-3H-1V3H-7ZM1-3H7V3H1ZM-7 6H-1V12H-7ZM1 6H7V12H1Z" fill="#141311"/></g>`).join('')}</svg>`;
const balaiSVG = '<svg class="ka-balai" viewBox="0 0 64 52" fill="url(#ka-perak)" aria-hidden="true"><path d="M4 16L32 3L60 16V20H4ZM8 22H15V42H8ZM20 22H27V42H20ZM37 22H44V42H37ZM49 22H56V42H49ZM5 44H59V47H5ZM2 48H62V51H2Z"/></svg>';
const bokehDust = (count = 20, cls = 'ka-dust') => `<span class="${cls}" aria-hidden="true">${Array.from({ length: count }, (_, i) => {
  const x = (6 + (i * 41.3) % 88).toFixed(1);
  const y = (4 + (i * 29.7) % 88).toFixed(1);
  const s = (1.8 + (i % 4) * 1.4).toFixed(1);
  const d = (-(i * 0.65)).toFixed(1);
  const o = (0.35 + (i % 3) * 0.22).toFixed(2);
  return `<i style="--x:${x}%;--y:${y}%;--s:${s}px;--d:${d}s;--o:${o}"></i>`;
}).join('')}</span>`;

/** One piece drawn line-by-line by src/batik.js. Keeps :scope > img as the piece's own image. */
const k = (name, { cls = '', lama = 1900, cermin = false, isi = '', segera = false, style = '' } = {}) => {
  const [width, height] = ATLAS[name];
  return `<span class="ka-piece k-${name}${cermin ? ' ka-flip' : ''}${cls ? ` ${cls}` : ''}" style="--r:${width}/${height}${style ? `;${style}` : ''}" data-ka-draw="batik" data-lama="${lama}"><span class="k-isi">${isi}<img src="${src(name)}" alt="" width="${width}" height="${height}"${segera ? '' : ' loading="lazy"'} decoding="async"/></span></span>`;
};

const namaArabAtauLatin = person => {
  const ar = (person?.nameArabic || '').trim();
  return isArabic(ar) ? ar : (person?.name || '');
};

function dateParts(iso, timeZone = 'Asia/Jakarta') {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return { day: '25', ord: 'TH', month: 'APRIL', year: '2027', full: '25 APRIL 2027' };
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone }).formatToParts(d).map(p => [p.type, p.value]));
  const num = Number(parts.day) || 1;
  const ord = num % 100 >= 11 && num % 100 <= 13 ? 'TH' : ({ 1: 'ST', 2: 'ND', 3: 'RD' }[num % 10] || 'TH');
  const month = (parts.month || 'APRIL').toUpperCase();
  const year = parts.year || '2027';
  return { day: String(num), ord, month, year, full: `${num} ${month} ${year}` };
}

function time24(iso, timeZone = 'Asia/Jakarta') {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '08:00';
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone }).format(d);
}

// 36 blooming golden wire-line blossoms nestled directly along the wishing branch twigs
const JENIS_MEKAR = ['magnolia', 'kuncup-3', 'setangkai'];
const BRANCH_ANCHORS = [
  [24, 52], [38, 36], [53, 45], [68, 34], [81, 40], [45, 68],
  [17, 56], [31, 24], [49, 28], [62, 58], [75, 25], [88, 31],
];
const BUNGA_DOA = Array.from({ length: 36 }, (_, i) => {
  const [bx, by] = BRANCH_ANCHORS[i % BRANCH_ANCHORS.length];
  const ring = Math.floor(i / BRANCH_ANCHORS.length);
  const dx = ring ? ((i % 2 ? 1 : -1) * (3.5 + ring * 2.2)) : 0;
  const dy = ring ? (((i % 3) - 1) * (4.5 + ring * 2.0)) : 0;
  const w = 13.5 + (i % 3) * 2.4;
  const rot = ((i * 37) % 34) - 17;
  return [Math.max(10, Math.min(90, bx + dx)), Math.max(14, Math.min(86, by + dy)), w, rot, JENIS_MEKAR[i % JENIS_MEKAR.length]];
});

const bungaDoa = i => {
  const [x, y, w, rot, kind] = BUNGA_DOA[i % BUNGA_DOA.length];
  return `<i class="ka-mekar ka-mekar-${kind}" data-doa="${i}" role="button" tabindex="0" aria-label="عرض الدعاء رقم ${toEasternArabic(i + 1)}" style="--x:${x.toFixed(1)};--y:${y.toFixed(1)};--w:${w.toFixed(1)};--a:${rot}deg;--d:${-(i * 1.3 % 5).toFixed(1)}s;z-index:${Math.round(y)}"></i>`;
};

function dressWish(item, i) {
  return `<article class="wish ka-wish" data-wish-index="${i}"><img class="ka-wish-segel" src="${src('segel-bintang')}" alt="" width="46" height="46" loading="lazy" decoding="async"/><div class="ka-wish-isi"><div class="wish-heading"><h3>${esc(item.name)}</h3><span class="ka-wish-no" aria-hidden="true">${toEasternArabic(i + 1)}</span></div><p dir="auto">${esc(item.message)}</p></div></article>`;
}

// ---- The story runs down one thin stem on the right, with a twig or a flower for every chapter.
const storyBranch = i => `<span class="ka-tangkai" data-ka-reveal aria-hidden="true"></span>${k(i % 2 ? 'setangkai' : 'dahan-doa', { cls: 'ka-cabang', cermin: true, lama: 2000 })}`;

// ---- Full 1:1 Video-Faithful Markup
function markup({ data, icon, guest, demo }) {
  const s = data.sections, zone = data.timeZone;
  const [bride, groom] = data.couple;
  const arBride = namaArabAtauLatin(bride), arGroom = namaArabAtauLatin(groom);
  const mono = arabicMonogram(data.couple);
  const dp = dateParts(data.date, zone);
  const arDate = formatDateArabic(data.date, zone);
  const events = data.events || [];
  const mainEvent = events[0] || { title: 'عقد الزواج', start: data.date, end: data.date, venue: 'بيت العروسة', address: data.location || '' };
  const mapPlace = encodeURIComponent(mainEvent.mapQuery || `${mainEvent.venue} ${mainEvent.address}`);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${mapPlace}`;

  // Parse introduction lines cleanly for Slide 3 Pearl Dome (line 1: host family, line 2: invite phrase)
  const introLines = (data.introduction || '').split('\n').map(l => l.trim()).filter(Boolean);
  const domeHost = introLines[0] || (bride.family || '').replace(/\n/g, ' ');
  const domeInvite = introLines[1] || 'ندعوك لحضور حفل الزفاف';
  const domeAddress = data.location || mainEvent.address.replace(/\n/g, '، ');

  // Quote & citation for Scene 6 Finale (QS. Ar-Rum: 21)
  const [, quoteBody, quoteCite] = (data.quote || '').match(/^([^]*\S)\s*\(([^()]*)\)\s*$/) || [0, data.quote || '', ''];

  // Optional couple portraits & couplePhoto (only render frames when photos exist)
  const hasBerdua = Boolean(s.couplePhoto && data.couplePhoto);
  const hasPortraits = data.couple.some(p => p.portrait?.src);
  const showProfiles = hasBerdua || hasPortraits || Boolean(bride.fullName || groom.fullName);

  const framePhoto = (frameName, place, srcUrl, alt, style = '', crop = '') => srcUrl
    ? `<div class="ka-frame ka-frame-${frameName}${place === 'berdua' ? ' ka-frame-berdua' : ''}">${k(frameName, {
      cls: 'ka-frame-art', lama: 2100,
      isi: `<span class="ka-foto"${style ? ` style="${style}"` : ''}><img data-tempat="${place}" src="${esc(srcUrl)}" alt="${esc(alt)}" loading="lazy" decoding="async"${crop ? ` style="${crop}"` : ''}/></span>`,
    })}${k('magnolia', { cls: 'ka-frame-blossom-l', lama: 1700 })}${k('kuncup-3', { cls: 'ka-frame-blossom-r', cermin: true, lama: 1700 })}</div>`
    : '';

  const addressLines = (mainEvent.address || data.location || '').toUpperCase().split(/\n/).map(v => v.trim()).filter(Boolean);
  const hasGuestParam = guest && guest !== data.defaultGuest;
  const manyGallery = (data.gallery || []).length > 1;

  return `<main class="ka-page">${EMAS}
    <!-- SLIDE 1: Minimalist Obsidian Smoke Cover + Intertwined Gold Monogram (00:00 - 00:03.7) -->
    <section class="ka-cover cover" id="cover" aria-labelledby="cover-title">
      <img class="ka-cover-bg" src="${src('latar-sampul')}" alt="" decoding="async" fetchpriority="high"/>
      <div class="ka-cover-art" aria-hidden="true">
        ${k('ranting-atas', { cls: 'ka-cover-tr', lama: 1500, segera: true })}
        ${k('ranting-bawah', { cls: 'ka-cover-bl', lama: 1500, segera: true })}
        ${k('hero-tengah', { cls: 'ka-cover-bl2', lama: 1700, segera: true })}
      </div>
      <div class="cover-content ka-cover-content">
        <h1 id="cover-title" class="ka-sr">${esc(bride.name)} &amp; ${esc(groom.name)}</h1>
        <div class="ka-monogram-wrap">
          <canvas class="ka-monogram-canvas" data-monogram="cover" data-a="${esc(mono.letters[0])}" data-b="${esc(mono.letters[1])}" data-ar="${mono.arabic ? '1' : '0'}" width="460" height="380" aria-hidden="true"></canvas>
          <span class="ka-monogram-fallback" aria-hidden="true" dir="${mono.arabic ? 'rtl' : 'ltr'}"><b>${esc(mono.letters[0])}</b><i>${esc(mono.letters[1])}</i></span>
        </div>
        <p class="ka-cover-guest"${hasGuestParam ? '' : ' hidden'}>Kepada Yth. <strong id="guest-name">${esc(guest)}</strong></p>
        <button type="button" class="ka-open-btn" id="open-invitation"><span>Open Invitation</span><i class="ka-btn-glint" aria-hidden="true"></i></button>
        <button type="button" class="ka-cover-chev-btn" aria-label="Buka undangan">${chevronUp('ka-chev ka-chev-cover')}</button>
      </div>
    </section>

    <div id="invitation-content" hidden>
      <!-- SLIDE 2: Black Gold-Veined Marble -> Multi-Drop Wet Sumi-Ink Splatter -> Stacked Calligraphy & Gold Wire Flowers (00:04 - 00:12.5) -->
      <section class="ka-sec ka-hero" data-bagian="pembuka" aria-label="Pasangan Mempelai">
        <div class="ka-hero-back" aria-hidden="true"><img class="ka-hero-marble" src="${src('marmer')}" alt="" decoding="async"/><canvas class="ka-hero-ink"></canvas><i class="ka-hero-ink-still"></i></div>
        <div class="ka-hero-names">
          <div class="ka-cal-stack" dir="${isArabic(arBride) ? 'rtl' : 'ltr'}" data-muat>
            <span class="ka-cal-line ka-cal-1">${esc(arBride)}</span>
            <span class="ka-cal-row"><span class="ka-cal-amp" aria-hidden="true">${arabicAmpSVG}</span><span class="ka-cal-line ka-cal-2">${esc(arGroom)}</span></span>
          </div>
          <p class="ka-hero-latin" dir="ltr">${esc(bride.name.toUpperCase())} &amp; ${esc(groom.name.toUpperCase())}</p>
          <p class="ka-hero-date" dir="ltr">${esc(dp.full)}</p>
        </div>
        <div class="ka-hero-flowers" aria-hidden="true">
          ${k('ranting-atas', { cls: 'ka-hf-sprig-top', cermin: true, lama: 1800 })}
          ${k('sudut-kiri', { cls: 'ka-hf-left', lama: 2300 })}
          ${k('hero-tengah', { cls: 'ka-hf-mid', lama: 2000 })}
          ${k('sudut-kanan', { cls: 'ka-hf-right', lama: 2300 })}
          ${k('dahan-doa', { cls: 'ka-hf-low', lama: 1900 })}
        </div>
      </section>

      <!-- SLIDE 3: Seamless Rising Silver-Pearl Arch Dome + Full Arabic RTL Invitation (00:12.3 - 00:20.3) -->
      <section class="ka-sec ka-dome" data-bagian="undangan" dir="rtl" lang="ar" aria-label="نص الدعوة">
        ${bokehDust(26, 'ka-dust ka-dust-dome')}
        <div class="ka-dome-shell" data-ka-reveal>
          <div class="ka-sheen-clip" aria-hidden="true"><span class="ka-silk-sheen ka-silk-pearl"></span></div>
          <div class="ka-dome-body">
            <div class="ka-dome-flower" aria-hidden="true">${k('setangkai', { cls: 'ka-dome-stem', lama: 1500 })}</div>
            <p class="ka-dome-basmalah" data-ka-reveal>بسم الله الرحمن الرحيم</p>
            ${domeHost ? `<p class="ka-dome-line" data-ka-reveal>${esc(domeHost)}</p>` : ''}
            ${domeInvite ? `<p class="ka-dome-line" data-ka-reveal>${esc(domeInvite)}</p>` : ''}
            <h2 class="ka-dome-couple" data-ka-reveal><span>${esc(arBride)}</span><i dir="ltr">&amp;</i><span>${esc(arGroom)}</span></h2>
            ${mainEvent.venue ? `<p class="ka-dome-venue" data-ka-reveal>في ${esc(mainEvent.venue)}</p>` : ''}
            ${domeAddress ? `<p class="ka-dome-addr" data-ka-reveal>${esc(domeAddress)}</p>` : ''}
            <p class="ka-dome-date" data-ka-reveal>سيكون ذلك يوم ${esc(arDate)}</p>
          </div>
        </div>
      </section>

      <!-- SLIDE 4: Asymmetric Black Velvet Wave: Save THE Date + 2-Column Schedule + Silk Sheen (00:20.3 - 00:31.3) -->
      <section class="ka-sec ka-savedate" id="acara" data-bagian="acara" aria-labelledby="savedate-title">
        <div class="ka-sd-top" aria-hidden="true">
          ${k('ranting-bawah', { cls: 'ka-sd-peek ka-sd-peek-1', lama: 1900 })}
          ${k('hero-tengah', { cls: 'ka-sd-peek ka-sd-peek-2', lama: 1900 })}
          ${k('kuncup-3', { cls: 'ka-sd-peek ka-sd-peek-3', lama: 2200 })}
          ${k('sudut-kanan', { cls: 'ka-sd-peek ka-sd-peek-4', lama: 2400 })}
          <svg class="ka-wave-curve" viewBox="0 0 100 52" preserveAspectRatio="none"><path d="M0 9C14 1 36-2 54 5C74 13 90 27 100 43V52H0Z" fill="#0e0e0e"/></svg>
        </div>
        <div class="ka-sd-body">
          <div class="ka-sheen-clip" aria-hidden="true"><span class="ka-silk-sheen"></span></div>
          <h2 id="savedate-title" class="ka-sd-script" data-ka-reveal dir="ltr">
            <span class="ka-sd-save">Save</span>
            <span class="ka-sd-the">THE</span>
            <span class="ka-sd-date">Date</span>
          </h2>
          ${ikon('cincin', 'ka-sd-rings')}
          <p class="ka-sd-eyebrow" data-ka-reveal dir="ltr">WEDDING CEREMONY</p>
          <div class="ka-sd-datebar" data-ka-reveal dir="ltr">
            <span class="ka-sd-month">${esc(dp.month)}</span>
            <span class="ka-sd-day">${esc(dp.day)}<sup>${esc(dp.ord)}</sup></span>
            <span class="ka-sd-year">${esc(dp.year)}</span>
          </div>
          <div class="ka-sd-events" data-ka-reveal>
            ${events.map(e => `<div class="ka-sd-ev"><h3 dir="auto">${esc(e.title)}</h3><p dir="ltr"><small>AT</small> ${esc(time24(e.start, zone))}</p></div>`).join('')}
          </div>
          ${ikon('rumah', 'ka-sd-house')}
          <p class="ka-sd-addr-label" data-ka-reveal dir="ltr">ADDRESS</p>
          <p class="ka-sd-addr" data-ka-reveal dir="ltr">${addressLines.map((l, i) => i && i === addressLines.length - 1 ? `<b>${esc(l)}</b>` : `<span>${esc(l)}</span>`).join('')}</p>
          ${s.countdown ? `<div class="countdown ka-countdown" role="timer" aria-label="Hitung mundur menuju pernikahan" dir="ltr" data-ka-reveal>${[['days', 'DAYS'], ['hours', 'HRS'], ['minutes', 'MIN'], ['seconds', 'SEC']].map(([u, l]) => `<div><span data-count="${u}">00</span><small>${l}</small></div>`).join('')}</div><p id="countdown-ended" class="countdown-ended" hidden>Hari bahagia telah tiba. Barakallahu lakuma.</p>` : ''}
          ${s.calendar ? `<p class="ka-sd-cal" data-ka-reveal><button type="button" class="ka-pill-btn" id="save-calendar">${icon('calendar')}<span>Save to Calendar</span></button></p>` : ''}
          ${demo ? '<p class="ka-subtle">Tanggal dan tempat di atas merupakan contoh pratinjau.</p>' : ''}
          <div class="ka-sd-chev" aria-hidden="true">${chevronUp('ka-chev ka-chev-gold')}</div>
        </div>
      </section>

      <!-- SLIDE 5: Full-Screen Panning Black & Gold Road Map + Compass + Wet White-Ink Splash QR (00:31.6 - 00:47.3) -->
      <section class="ka-sec ka-map-scene" data-bagian="peta" aria-label="Peta Lokasi Acara">
        <div class="ka-map-bg-flowers" aria-hidden="true">
          <img class="ka-map-wm-1" src="${src('magnolia')}" alt="" loading="lazy" decoding="async"/>
          <img class="ka-map-wm-2" src="${src('sudut-kiri')}" alt="" loading="lazy" decoding="async"/>
        </div>
        <div class="ka-compass" aria-hidden="true" dir="ltr">
          <span class="ka-c-n">N</span><span class="ka-c-e">E</span><span class="ka-c-s">S</span><span class="ka-c-w">W</span>
          ${k('kompas', { cls: 'ka-compass-art', lama: 1600 })}
        </div>
        <div class="ka-map-stage">
          <div class="ka-map-pan">
            ${petaSVG}
            <div class="ka-map-dest">
              <span class="ka-map-dest-title">Lokasi Acara</span>${balaiSVG}
              <strong dir="auto">${esc(mainEvent.venue)}</strong>
              
            </div>
          </div>
        </div>
        <div class="ka-qr-splash">
          <div class="ka-qr-card">
            <canvas class="ka-peta-qr" width="144" height="144" data-qr-url="${esc(mapUrl)}" aria-label="QR Lokasi ${esc(mainEvent.venue)}"></canvas>
            <canvas class="ka-qr-ink" aria-hidden="true"></canvas>
          </div>
          <a class="ka-pill-btn ka-map-btn" href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer">${icon('pin')}<span>Open Google Maps</span></a>
        </div>
        ${s.map && mainEvent.mapEmbed ? `<details class="ka-embed-map"><summary>Lihat peta interaktif di sini</summary><iframe src="${esc(mainEvent.mapEmbed)}" title="Peta ${esc(mainEvent.title)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></details>` : ''}
      </section>

      <!-- AKSARA CHAPTERS: Optional Couple Portraits, RTL Story Tree, Gallery, RSVP, Gift & Wishing Branch -->
      ${showProfiles ? `<section class="ka-sec ka-profiles" id="mempelai" data-bagian="mempelai" dir="rtl" lang="ar" aria-label="العروسان">
        <div class="ka-wrap">
          <p class="ka-eyebrow-lat" dir="ltr" data-ka-reveal>The Bride &amp; Groom</p>
          <p class="ka-eyebrow-ar" data-ka-reveal>العروسان</p>
          ${hasBerdua ? framePhoto('bingkai-kubah', 'berdua', data.couplePhoto, `Foto ${bride.name} dan ${groom.name}`, '', cropStyle(data.coupleCrop)) : ''}
          <div class="ka-couple-grid">
            ${data.couple.map((p, i) => `<div class="ka-person ka-person-${i}" data-ka-reveal>${framePhoto('bingkai-kubah', `potret-${i}`, p.portrait?.src, `Potret ${p.name}`, portraitStyle(normalizePortrait(p.portrait, i, true)))}<h3>${esc(p.fullName)}</h3>${p.family ? `<p class="ka-family">${paragraph(p.family)}</p>` : ''}</div>${i ? '' : `<div class="ka-star-sep" aria-hidden="true">${k('dahan-doa', { lama: 1800 })}</div>`}`).join('')}
          </div>
        </div>
      </section>` : ''}

      ${s.story && data.story.length ? `<section class="ka-sec ka-story" data-bagian="cerita" dir="rtl" lang="ar" aria-labelledby="ka-story-title">
        <div class="ka-wrap">
          <p class="ka-eyebrow-lat" dir="ltr" data-ka-reveal>Our Story</p>
          <h2 id="ka-story-title" class="ka-sec-title" data-ka-reveal>قصتنا</h2>
          <ol class="ka-babak">
            ${data.story.map((item, i) => `<li>${storyBranch(i)}<article class="ka-story-card" data-ka-reveal>${item.photo ? `<span class="ka-foto-babak"><img data-tempat="cerita-${i}" style="${cropStyle(item)}" src="${esc(item.photo)}" alt="" loading="lazy" decoding="async"/></span>` : ''}${item.year ? `<span class="ka-tahun">${esc(toEasternArabic(item.year))}</span>` : ''}<h3>${esc(item.title)}</h3><p>${paragraph(item.text)}</p></article></li>`).join('')}
          </ol>
        </div>
      </section>` : ''}

      ${s.gallery && data.gallery.length ? `<section class="ka-sec ka-gallery" id="galeri" data-bagian="galeri" dir="rtl" lang="ar" aria-labelledby="ka-gal-title">
        <div class="ka-wrap">
          <p class="ka-eyebrow-lat" dir="ltr" data-ka-reveal>Our Moments</p>
          <h2 id="ka-gal-title" class="ka-sec-title" data-ka-reveal>ذكرياتنا</h2>
        </div>
        <div class="gl-layar ka-layar" id="gl-layar" role="group" aria-roledescription="korsel" aria-label="Foto kami" dir="ltr">
          <div class="ka-layar-top" aria-hidden="true">${k('kuncup-3', { lama: 2000 })}</div>
          <div class="gl-slide-wadah">${data.gallery.map((g, i) => `<button type="button" class="gl-slide" data-gallery="${i}" aria-label="Perbesar foto ${i + 1}: ${esc(g.alt)}"${i ? ' inert' : ' data-aktif'}><img data-tempat="galeri-${i}" style="${cropStyle(g)}" src="${esc(g.src)}" alt="${esc(g.alt)}"${i > 1 ? ' loading="lazy"' : ''} decoding="async"/></button>`).join('')}</div>
          ${manyGallery ? `<button type="button" class="gl-jeda" aria-pressed="false" aria-label="Hentikan pergantian foto">${icon('pause')}</button>` : ''}
        </div>
        <div class="ka-wrap">
          ${manyGallery ? `<div class="gl-kecil ka-thumbs" aria-label="Pilih foto" dir="ltr">${data.gallery.map((g, i) => `<button type="button" data-ke="${i}" aria-label="Tampilkan foto ${i + 1}"${i ? '' : ' aria-current="true"'}><img data-tempat="galeri-${i}" style="${cropStyle(g)}" src="${esc(g.src)}" alt="" loading="lazy" decoding="async"/><i></i></button>`).join('')}</div>` : ''}
          <p class="gl-keterangan ka-caption" aria-live="off">${esc(data.gallery[0].caption)}</p>
          ${demo ? '<p class="ka-subtle">صور تجريبية للعرض، تُستبدل لاحقًا بصور العروسين.</p>' : ''}
        </div>
      </section>` : ''}

      ${s.rsvp || s.wishes ? `<section class="ka-sec ka-rsvp" id="rsvp" data-bagian="hadir" dir="rtl" lang="ar" aria-labelledby="rsvp-title">
        <svg class="ka-pearl-cap" viewBox="0 0 480 96" preserveAspectRatio="none" aria-hidden="true"><path d="M0,78 Q240,-18 480,78 L480,98 L0,98 Z" fill="#dcdcda"/></svg>
        <div class="ka-pearl-inner">
          <div class="ka-wrap">
            <div class="ka-head-flower" aria-hidden="true">${k('setangkai', { cls: 'ka-head-stem', lama: 1500 })}</div>
            <p class="ka-eyebrow-lat ka-eyebrow-dark" dir="ltr" data-ka-reveal>Kindly Reply</p>
            <h2 id="rsvp-title" class="ka-sec-title ka-title-dark" data-ka-reveal>تأكيد الحضور والدعاء</h2>
            <p class="ka-lead-dark" data-ka-reveal>يسعدنا تأكيد حضوركم وتلقي دعواتكم المباركة لتكتمل فرحتنا.</p>
            <form id="rsvp-form" class="ka-form-card" data-ka-reveal>
              <h3 class="ka-sr">تأكيد الحضور</h3>
              <div class="demo-notice"><p>نموذج تجريبي؛ تُحفظ البيانات في هذا المتصفح فقط ولا تُرسل للعروسين.</p></div>
              <div class="field"><label for="name">الاسم الكامل</label><input id="name" name="name" autocomplete="name" maxlength="100" required value="${guest === data.defaultGuest ? '' : esc(guest)}"/></div>
              <div class="field"><label for="attendance">هل ستشرفوننا بالحضور؟</label><select id="attendance" name="attendance" required><option value="" disabled selected>اختر الإجابة</option><option value="yes">نعم، سأحضر بإذن الله</option><option value="no">أعتذر، لن أتمكن من الحضور</option><option value="maybe">لم يتأكد الأمر بعد</option></select></div>
              <div class="field" id="guest-count-field" hidden><label for="guest-count">عدد الحضور (شاملًا لكم)</label><select id="guest-count" name="guests" disabled>${[1, 2, 3, 4, 5].map(n => `<option value="${n}">${toEasternArabic(n)} ${n === 1 ? 'شخص' : 'أشخاص'}</option>`).join('')}</select></div>
              <div class="field"><label for="message">الدعاء والتهنئة <small>(اختياري)</small></label><textarea id="message" name="message" rows="3" maxlength="1000"></textarea><button type="button" class="ka-pilih-doa">+ اختر دعاءً مباركًا</button></div>
              <button class="ka-pill-btn ka-pill-dark ka-submit-btn" type="submit"><span>حفظ التأكيد التجريبي</span></button>
              <p class="form-feedback" id="form-feedback" role="status" aria-live="polite" tabindex="-1"></p>
            </form>
          </div>
        </div>
      </section>` : ''}

      ${s.gifts && data.accounts.length ? `<section class="ka-sec ka-gifts" id="hadiah" data-bagian="hadiah" dir="rtl" lang="ar" aria-labelledby="gift-title">
        <div class="ka-wrap">
          <img class="ka-gift-seal" src="${src('segel-cincin')}" alt="" width="110" height="110" loading="lazy" decoding="async"/>
          <p class="ka-eyebrow-lat ka-eyebrow-dark" dir="ltr" data-ka-reveal>Wedding Gift</p>
          <h2 id="gift-title" class="ka-sec-title ka-title-dark" data-ka-reveal>هدية المودة</h2>
          ${data.giftIntro ? `<p class="ka-lead-dark" data-ka-reveal>${paragraph(data.giftIntro)}</p>` : ''}
          <div class="ka-rekening">${data.accounts.map(a => `<article class="ka-bank-card" data-ka-reveal>${bankLogo(a.bank)}<h3${bankLogo(a.bank) ? ' class="ka-sr"' : ''}>${esc(a.bank)}</h3><p class="ka-nomor" dir="ltr">${esc(a.number)}</p><p class="ka-holder">باسم ${esc(a.holder)}</p>${a.qr ? `<img class="gl-qr" src="${esc(a.qr)}" alt="QR rekening ${esc(a.holder)}" loading="lazy" width="165" height="165"/>` : ''}<button type="button" class="ka-pill-btn ka-pill-dark" data-copy-account="${esc(a.number)}">${icon('copy')}<span>نسخ رقم الحساب</span></button></article>`).join('')}</div>
        </div>
      </section>` : ''}

      ${s.wishes ? `<section class="ka-sec ka-wishes" data-bagian="ucapan" dir="rtl" lang="ar" aria-labelledby="ka-wishes-title">
        <div class="ka-wrap">
          <p class="ka-eyebrow-lat" dir="ltr" data-ka-reveal>Blessings</p>
          <h2 id="ka-wishes-title" class="ka-sec-title" data-ka-reveal>دعواتكم المباركة</h2>
          <p class="ka-lead-light" data-ka-reveal>كل دعوة تُزهر وردة ذهبية على غصن المودة وتُختم بشمع الذهب.</p>
          <div class="ka-branch-stage">
            <div class="ka-branch-art" aria-hidden="true">${k('dahan-doa', { cls: 'ka-branch-piece', lama: 1900 })}</div>
            <div class="ka-garden" id="gl-kain" aria-hidden="true"></div>
          </div>
          <div class="wishes-section ka-wish-wrap">
            <div id="wishes-list" tabindex="0" role="region" aria-label="Daftar ucapan"></div>
            <p class="subtle-note ka-subtle">الدعوات التجريبية تظهر في هذا المتصفح فقط.</p>
            <button type="button" class="ka-link-btn clear-demo" id="clear-demo" hidden>مسح البيانات التجريبية في هذا المتصفح</button>
          </div>
        </div>
      </section>` : ''}

      <!-- FINAL SLIDE: Diagonal White Watercolor Ink-Explosion + Top-Right Monogram + QS. Ar-Rum: 21 + 3D Gold Wax Seal (00:47.6 - 00:59.0) -->
      ${s.closing || data.quote ? `<section class="ka-sec ka-finale" data-bagian="penutup" aria-label="آية وختام">
        ${bokehDust(24, 'ka-dust ka-dust-finale')}
        <canvas class="ka-finale-ink" aria-hidden="true"></canvas>
        <div class="ka-finale-ink-still" aria-hidden="true"></div>
        <div class="ka-finale-monogram">
          <canvas class="ka-monogram-canvas" data-monogram="finale" data-a="${esc(mono.letters[0])}" data-b="${esc(mono.letters[1])}" data-ar="${mono.arabic ? '1' : '0'}" width="280" height="240" aria-hidden="true"></canvas>
          <span class="ka-monogram-fallback ka-mono-sm" aria-hidden="true" dir="${mono.arabic ? 'rtl' : 'ltr'}"><b>${esc(mono.letters[0])}</b><i>${esc(mono.letters[1])}</i></span>
        </div>
        <div class="ka-finale-verse" dir="rtl" lang="ar">
          ${data.quote ? `<blockquote>${paragraph(quoteBody)}</blockquote>${quoteCite ? `<cite>${esc(quoteCite)}</cite>` : ''}` : `<blockquote>${paragraph(data.closingText || 'شكرًا لحضوركم ودعواتكم المباركة.')}</blockquote>`}
        </div>
        <img class="ka-finale-seal" src="${src('segel-cincin')}" alt="" width="110" height="110" loading="lazy" decoding="async"/>
        <a class="ka-replay-link" href="#cover" aria-label="Ulangi dari awal">${chevronUp('ka-chev ka-chev-bronze')}</a>
      </section>` : ''}
    </div>
  </main>`;
}

// ---- Canvas Engines: Monogram, Multi-Drop Hero Ink, White-Ink QR Splash, Diagonal White-Ink Finale
let maskPromise = null, pearlPromise = null;
const loadImg = url => new Promise((resolve, reject) => {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = url;
});

function getInkMask(w = 320, h = 568) {
  maskPromise ??= loadImg(src('tinta-mask')).then(img => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    const luma = new Uint8Array(w * h);
    for (let i = 0; i < luma.length; i++) luma[i] = data[i * 4];
    return { luma, w, h, img };
  });
  maskPromise.catch(() => { maskPromise = null; });
  return maskPromise;
}

function getPearlPaper() {
  pearlPromise ??= loadImg(src('mutiara'));
  pearlPromise.catch(() => { pearlPromise = null; });
  return pearlPromise;
}

// ع ر monogram traced from the reference video's cover (00:03) and scaled into the 460 x 380 design space.
const MONO_AIN_SVG = 'M336 35 L330 34 L321 35 L315 36 L310 40 L304 45 L300 50 L291 67 L289 72 L287 80 L287 87 L289 94 L292 100 L296 105 L301 109 L307 112 L311 116 L311 117 L300 126 L289 136 L283 144 L274 158 L271 164 L265 179 L264 187 L261 194 L259 205 L258 211 L258 227 L259 228 L259 232 L262 243 L266 253 L272 261 L281 270 L292 276 L299 278 L305 279 L318 279 L331 278 L339 275 L346 272 L354 268 L362 263 L365 259 L369 257 L375 252 L375 250 L377 248 L380 246 L383 244 L386 238 L391 234 L398 224 L404 214 L406 211 L408 206 L412 201 L414 197 L416 188 L419 184 L419 182 L418 181 L417 181 L415 182 L413 187 L408 192 L405 199 L404 201 L400 204 L397 207 L395 212 L393 213 L390 214 L386 218 L384 222 L368 232 L359 238 L349 242 L337 246 L326 248 L312 248 L307 248 L298 245 L292 242 L285 237 L278 230 L274 223 L271 214 L270 207 L269 199 L270 194 L272 186 L277 177 L280 173 L288 162 L301 149 L303 148 L307 144 L319 136 L328 131 L331 128 L337 126 L341 125 L350 122 L356 118 L364 116 L371 113 L374 110 L378 108 L389 93 L390 89 L392 88 L392 87 L391 86 L387 87 L373 92 L364 95 L357 97 L349 97 L339 96 L328 92 L318 88 L310 82 L306 78 L304 73 L302 67 L302 63 L303 60 L305 58 L308 57 L314 55 L320 55 L324 56 L329 57 L341 60 L352 69 L354 73 L356 78 L358 79 L360 80 L361 79 L362 76 L362 70 L364 64 L364 56 L363 51 L358 44 L354 41 L344 37 Z';
const MONO_RA_SVG = 'M266 86 L262 84 L257 82 L252 82 L244 82 L236 84 L228 87 L226 89 L221 91 L216 95 L205 105 L203 107 L200 110 L198 113 L195 116 L194 118 L190 122 L184 133 L183 135 L178 145 L177 148 L172 157 L169 167 L169 170 L165 181 L163 187 L148 234 L147 240 L142 255 L139 263 L131 283 L126 295 L117 308 L112 314 L106 320 L97 326 L92 327 L88 328 L84 327 L80 325 L78 324 L71 317 L68 312 L63 303 L57 286 L52 261 L49 236 L48 215 L47 213 L44 213 L42 215 L41 219 L41 236 L42 252 L44 270 L49 293 L53 303 L61 320 L67 329 L74 336 L77 338 L83 341 L87 343 L94 346 L109 346 L117 344 L125 341 L131 337 L137 330 L145 319 L152 304 L159 283 L165 260 L180 212 L191 182 L195 174 L202 160 L208 151 L208 150 L218 137 L224 130 L235 123 L244 119 L253 117 L259 117 L269 118 L277 123 L278 123 L281 121 L282 118 L282 116 L281 110 L278 101 L273 93 Z';

/** Paints the intertwined 2-letter metallic champagne-gold calligraphic monogram (ع ر) with stroke reveal + glint. */
async function paintMonogram(canvas, instant = false) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const a = canvas.dataset.a || 'ع', b = canvas.dataset.b || 'ر', ar = canvas.dataset.ar === '1';
  const useSignaturePaths = ar && a === 'ع' && b === 'ر' && typeof Path2D === 'function';
  if (!useSignaturePaths) {
    await Promise.race([
      Promise.all([
        document.fonts.load('700 180px "Aksara Khat"', `${a}${b}`).catch(() => {}),
        document.fonts.ready,
      ]),
      new Promise(done => setTimeout(done, 2200)),
    ]);
  }
  const W = canvas.width, H = canvas.height;
  const family = ar ? "'Aksara Khat',serif" : "'Pinyon Script',cursive";
  const sizeA = Math.round(W * 0.42), sizeB = Math.round(W * (ar ? 0.44 : 0.42));
  const ainPath = useSignaturePaths ? new Path2D(MONO_AIN_SVG) : null;
  const raPath = useSignaturePaths ? new Path2D(MONO_RA_SVG) : null;

  const drawGlyphs = (pA, pB, glint) => {
    ctx.clearRect(0, 0, W, H);
    const grad = ctx.createLinearGradient(W * 0.16, H * 0.14, W * 0.84, H * 0.86);
    grad.addColorStop(0, '#856b3d');
    grad.addColorStop(0.28, '#d6bd86');
    grad.addColorStop(0.52, '#fff5d6');
    grad.addColorStop(0.76, '#b89a61');
    grad.addColorStop(1, '#7a6034');

    const paintPath = (path2d, x0, x1, prog) => {
      if (prog <= 0) return;
      ctx.save();
      ctx.scale(W / 460, H / 380);
      ctx.beginPath();
      const span = x1 - x0;
      ctx.rect(x1 - span * prog, 0, span * prog, 380);
      ctx.clip();
      ctx.shadowColor = 'rgba(0,0,0,0.62)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = grad;
      ctx.fill(path2d);
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = 'rgba(255,246,216,0.36)';
      ctx.stroke(path2d);
      ctx.restore();
    };

    const paintOne = (ch, cx, cy, sz, rot, prog) => {
      if (prog <= 0) return;
      ctx.save();
      ctx.beginPath();
      if (ar) ctx.rect(W * (1 - prog), 0, W * prog, H);
      else ctx.rect(0, 0, W * prog, H);
      ctx.clip();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.font = `${ar ? 700 : 400} ${sz}px ${family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.62)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = grad;
      ctx.fillText(ch, 0, 0);
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = 'rgba(255,246,216,0.34)';
      ctx.strokeText(ch, 0, 0);
      ctx.restore();
    };

    if (useSignaturePaths) {
      paintPath(ainPath, 252, 425, pA);
      paintPath(raPath, 35, 288, pB);
    } else {
      paintOne(a, W * (ar ? 0.64 : 0.36), H * 0.44, sizeA, 0, pA);
      paintOne(b, W * (ar ? 0.35 : 0.64), H * 0.54, sizeB, 0, pB);
    }

    if (glint > 0 && glint < 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      const gx = -W * 0.3 + glint * W * 1.6;
      const shine = ctx.createLinearGradient(gx - 55, 0, gx + 55, H);
      shine.addColorStop(0, 'rgba(255,250,235,0)');
      shine.addColorStop(0.5, 'rgba(255,250,232,0.72)');
      shine.addColorStop(1, 'rgba(255,250,235,0)');
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  };

  canvas.parentElement?.classList.add('ka-mono-ready');
  if (instant) { drawGlyphs(1, 1, 0); return; }
  let t0 = 0;
  const ease = v => v * v * (3 - 2 * v);
  const step = now => {
    t0 ||= now;
    const dt = now - t0;
    const pA = ease(Math.max(0, Math.min(1, dt / 560)));
    const pB = ease(Math.max(0, Math.min(1, (dt - 380) / 620)));
    const glint = Math.max(0, Math.min(1, (dt - 1020) / 720));
    drawGlyphs(pA, pB, glint);
    if (dt < 1800) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Slide 2 (00:04.5 - 00:07.5): 6 staggered wet sumi-ink drops landing & blooming over the gold-veined marble. */
async function runHeroInk(canvas, instant = false) {
  if (!canvas) return;
  let mask;
  try { mask = await getInkMask(260, 462); } catch { return; }
  const W = 260, H = 462;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const frame = ctx.createImageData(W, H), px = frame.data;
  const { luma, w: mw, h: mh } = mask;

  // First a smoky grey-charcoal wash mid-left (00:04.667), then 5 wet sumi-ink drops retaining rich brush cloudiness.
  const DROPS = [
    { cx: 0.26, cy: 0.46, r: 0.66, delay: 200, dur: 1150, shade: [68, 68, 68], alpha: 0.58, rot: 0.0 },
    { cx: 0.24, cy: 0.50, r: 0.72, delay: 540, dur: 1350, shade: [20, 20, 20], alpha: 0.78, rot: 1.4 },
    { cx: 0.16, cy: 0.20, r: 0.64, delay: 760, dur: 1250, shade: [28, 28, 28], alpha: 0.74, rot: 2.7 },
    { cx: 0.60, cy: 0.34, r: 0.70, delay: 1000, dur: 1300, shade: [14, 14, 14], alpha: 0.80, rot: 4.1 },
    { cx: 0.44, cy: 0.74, r: 0.78, delay: 1220, dur: 1300, shade: [22, 22, 22], alpha: 0.82, rot: 5.2 },
    { cx: 0.82, cy: 0.78, r: 0.72, delay: 1440, dur: 1250, shade: [18, 18, 18], alpha: 0.80, rot: 0.8 },
  ];

  // Paper/watercolor grain map so settled sumi-ink preserves cloudy smoky brush washes (matching 00:12 of video)
  const washGrain = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const sy = Math.min(mh - 1, Math.round((y / (H - 1)) * (mh - 1)));
    for (let x = 0; x < W; x++) {
      const sx = Math.min(mw - 1, Math.round((x / (W - 1)) * (mw - 1)));
      washGrain[y * W + x] = luma[sy * mw + sx] / 255;
    }
  }

  // Precompute rotated/offset mask sample field per drop for silky 60fps compositing
  const fields = DROPS.map(d => {
    const f = new Float32Array(W * H);
    const cos = Math.cos(d.rot), sin = Math.sin(d.rot);
    for (let y = 0; y < H; y++) {
      const dy = (y / H - d.cy) / d.r;
      for (let x = 0; x < W; x++) {
        const dx = (x / W - d.cx) / (d.r * 1.15);
        const rx = dx * cos - dy * sin, ry = dx * sin + dy * cos;
        const sx = Math.max(0, Math.min(mw - 1, Math.round((rx * 0.5 + 0.5) * (mw - 1))));
        const sy = Math.max(0, Math.min(mh - 1, Math.round((ry * 0.5 + 0.5) * (mh - 1))));
        const dist = Math.hypot(dx, dy);
        f[y * W + x] = dist > 1.25 ? 2 : Math.min(1.4, (luma[sy * mw + sx] / 255) * 0.68 + dist * 0.52);
      }
    }
    return f;
  });

  const paintAt = dt => {
    px.fill(0);
    for (let kIdx = 0; kIdx < DROPS.length; kIdx++) {
      const d = DROPS[kIdx], raw = (dt - d.delay) / d.dur;
      if (raw <= 0) continue;
      const p = Math.min(1, raw), ease = p * p * (3 - 2 * p);
      const reach = ease * 1.06, soft = 0.18, f = fields[kIdx];
      const [sr, sg, sb] = d.shade;
      for (let i = 0, j = 0; i < f.length; i++, j += 4) {
        const m = f[i];
        if (m >= reach) continue;
        const g = washGrain[i];
        const a = Math.min(1, (reach - m) / soft) * d.alpha * (0.82 + 0.18 * (1 - g));
        if (a <= 0.01) continue;
        const lift = g * 20;
        const rCol = sr + lift, gCol = sg + lift, bCol = sb + lift;
        const curA = px[j + 3] / 255;
        const outA = a + curA * (1 - a);
        if (outA > 0) {
          px[j] = (rCol * a + px[j] * curA * (1 - a)) / outA;
          px[j + 1] = (gCol * a + px[j + 1] * curA * (1 - a)) / outA;
          px[j + 2] = (bCol * a + px[j + 2] * curA * (1 - a)) / outA;
          px[j + 3] = Math.min(255, Math.round(outA * 255));
        }
      }
    }
    ctx.putImageData(frame, 0, 0);
  };

  if (instant) { paintAt(4000); return; }
  let t0 = 0;
  const step = now => {
    t0 ||= now;
    const dt = now - t0;
    paintAt(dt);
    if (dt < 2850) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Slide 5 (00:39.6 - 00:41.0): Wet white ink-splatter reveal over the live Google Maps QR code. */
async function revealQrInk(box, instant = false) {
  const maskCanvas = box.querySelector('.ka-qr-ink');
  if (!maskCanvas || instant) { box.dataset.qrReady = ''; return; }
  let mask;
  try { mask = await getInkMask(260, 462); } catch { box.dataset.qrReady = ''; return; }
  const S = 144;
  maskCanvas.width = S; maskCanvas.height = S;
  const ctx = maskCanvas.getContext('2d');
  const frame = ctx.createImageData(S, S), px = frame.data;
  const { luma, w: mw, h: mh } = mask;
  box.dataset.qrReady = '';
  let t0 = 0;
  const step = now => {
    t0 ||= now;
    const raw = Math.min(1, (now - t0) / 1050);
    const p = raw * raw * (3 - 2 * raw), reach = p * 1.18, soft = 0.14;
    for (let y = 0; y < S; y++) {
      const sy = Math.round((y / S) * (mh - 1));
      for (let x = 0; x < S; x++) {
        const sx = Math.round((x / S) * (mw - 1));
        const m = luma[sy * mw + sx] / 255;
        const idx = (y * S + x) * 4;
        const hide = Math.max(0, Math.min(1, (m - reach + soft) / soft));
        px[idx] = 11; px[idx + 1] = 11; px[idx + 2] = 11;
        px[idx + 3] = Math.round(hide * 255);
      }
    }
    ctx.putImageData(frame, 0, 0);
    if (raw < 1) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, S, S);
  };
  requestAnimationFrame(step);
}

/** Final Slide (00:47.6 - 00:59.0): High-res diagonal bright silver-pearl watercolor ink explosion from bottom-left. */
async function runFinaleInk(canvas, instant = false) {
  if (!canvas) return;
  let mask, pearl;
  try { [mask, pearl] = await Promise.all([getInkMask(320, 568), getPearlPaper()]); } catch { return; }
  const W = 320, H = 568;
  canvas.width = W; canvas.height = H;
  const tmp = document.createElement('canvas');
  tmp.width = W; tmp.height = H;
  const tctx = tmp.getContext('2d', { willReadFrequently: true });
  tctx.drawImage(pearl, 0, 0, W, H);
  const pearlPx = tctx.getImageData(0, 0, W, H).data;
  const { luma } = mask;

  // Diagonal front from bottom-left up toward (x=0, y=0.22) .. (x=1, y=0.45), leaving upper-right pure black ink!
  const field = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      // Diagonal distance from bottom-left (0, 1) skewed so upper-right stays > 1.0 (pure black)
      const diag = (1 - ny) * 0.86 + nx * 0.17;
      const sx = Math.min(W - 1, Math.max(0, Math.round(x * 0.92 + W * 0.04)));
      const sy = Math.min(H - 1, Math.max(0, Math.round(y * 0.92 + H * 0.04)));
      const inkNoise = luma[sy * W + sx] / 255;
      // Combine sharp feathery watercolor noise with diagonal gradient
      field[y * W + x] = diag * 0.84 + inkNoise * 0.42 - 0.16;
    }
  }

  const ctx = canvas.getContext('2d');
  const out = ctx.createImageData(W, H), px = out.data;
  const paintAt = p => {
    // At the end the edge runs below the monogram, from about 30% at the left to 40% at the right.
    const reach = p * 0.7;
    const soft = 0.085;
    for (let i = 0, j = 0; i < field.length; i++, j += 4) {
      const m = field[i];
      if (m >= reach) { px[j + 3] = 0; continue; }
      const alpha = Math.min(1, (reach - m) / soft);
      // Slight cool silver-pearl lift on mutiara.webp + charcoal feathery edge along ink boundary
      const edge = alpha < 0.65 ? (1 - alpha / 0.65) * 0.55 : 0;
      // The relief of the paper stays faint, so the verse is easy to read on it.
      const pr = 226 + (pearlPx[j] - 226) * .34, pg = 226 + (pearlPx[j + 1] - 226) * .34, pb = 224 + (pearlPx[j + 2] - 226) * .34;
      px[j] = Math.round(pr * (1 - edge) + 28 * edge);
      px[j + 1] = Math.round(pg * (1 - edge) + 28 * edge);
      px[j + 2] = Math.round(pb * (1 - edge) + 30 * edge);
      px[j + 3] = Math.round(alpha * 255);
    }
    ctx.putImageData(out, 0, 0);
  };

  if (instant) { paintAt(1); return; }
  let t0 = 0;
  const step = now => {
    t0 ||= now;
    const raw = Math.min(1, (now - t0) / 1650);
    const p = 1 - Math.pow(1 - raw, 3);
    paintAt(p);
    if (raw < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---- Live Controller (compatible with src/main.js & src/foto-langsung.js)
function start({ data, reduced, quiet = false }) {
  const page = document.querySelector('.ka-page');
  const cover = page.querySelector('#cover');
  const content = document.querySelector('#invitation-content');
  const links = [...document.querySelectorAll('.mobile-nav a')];
  const still = () => reduced.matches || quiet;
  let opened = false, heroStarted = false, wishes = 0, shownWishes = 0;

  document.body.dataset.gulir = '';
  document.documentElement.classList.add('gulir');

  // Preload ink mask & pearl paper immediately
  void getInkMask();
  void getPearlPaper();

  // ---- Line-by-line gold botanical drawer using src/batik.js
  const drawn = new WeakSet();
  const drawPiece = el => {
    if (!el || drawn.has(el)) return;
    drawn.add(el);
    el.dataset.ada = '';
    const holder = el.querySelector('.k-isi'), img = holder?.querySelector(':scope > img');
    if (still() || !holder || !img) { el.classList.add('jadi'); return; }
    void batik(holder, img, Number(el.dataset.lama) || 1900).then(() => el.classList.add('jadi'));
  };

  // ---- Cover load sequence: draw corner wire-gold leaves + intertwined gold monogram
  const coverMonogram = cover.querySelector('.ka-monogram-canvas');
  void paintMonogram(coverMonogram, still());
  cover.querySelectorAll('[data-ka-draw]').forEach(el => drawPiece(el));
  setTimeout(() => { cover.dataset.siap = ''; }, still() ? 0 : 420);

  // Double chevron click or swipe-up on cover opens the invitation
  cover.querySelector('.ka-cover-chev-btn')?.addEventListener('click', () => cover.querySelector('#open-invitation')?.click());
  let swipeY = null;
  cover.addEventListener('touchstart', e => { swipeY = e.touches[0]?.clientY ?? null; }, { passive: true });
  cover.addEventListener('touchend', e => {
    if (swipeY != null && swipeY - (e.changedTouches[0]?.clientY ?? swipeY) > 45) cover.querySelector('#open-invitation')?.click();
    swipeY = null;
  }, { passive: true });

  // ---- Gallery carousel (swipe, auto-advance, pause, thumbnails)
  const screen = page.querySelector('.gl-layar'), slides = [...page.querySelectorAll('.gl-slide')];
  let slide = 0, timer = 0, playing = !still(), inView = false, held = false;
  const thumbs = [...page.querySelectorAll('.gl-kecil button')], caption = page.querySelector('.gl-keterangan'), pause = page.querySelector('.gl-jeda');
  function planSlide() {
    clearTimeout(timer);
    const run = playing && inView && !held && slides.length > 1 && !document.hidden && !document.body.classList.contains('dialog-open');
    screen?.toggleAttribute('data-jalan', run);
    if (run) timer = setTimeout(() => turnSlide(slide + 1), 4600);
  }
  async function turnSlide(to, by = 1) {
    to = (to + slides.length) % slides.length;
    if (to === slide) { planSlide(); return; }
    const from = slides[slide], next = slides[to], image = next.querySelector('img');
    image.loading = 'eager';
    try { await Promise.race([image.decode(), new Promise(done => setTimeout(done, 2500))]); } catch {}
    slides.forEach(el => { el.removeAttribute('data-keluar'); el.toggleAttribute('data-aktif', el === next); el.inert = el !== next; });
    from.setAttribute('data-keluar', '');
    screen.style.setProperty('--arah', by);
    slide = to;
    thumbs.forEach((el, i) => i === to ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current'));
    if (caption) { caption.style.opacity = 0; setTimeout(() => { caption.textContent = data.gallery[to].caption; caption.style.opacity = 1; }, 220); }
    planSlide();
  }
  if (screen) {
    const syncPlay = () => { pause?.setAttribute('aria-pressed', String(!playing)); pause?.setAttribute('aria-label', playing ? 'Hentikan pergantian foto' : 'Jalankan pergantian foto'); };
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; planSlide(); }, { threshold: 0.35 }).observe(screen);
    syncPlay();
    pause?.addEventListener('click', () => { playing = !playing; syncPlay(); planSlide(); });
    thumbs.forEach(el => el.addEventListener('click', () => turnSlide(Number(el.dataset.ke), Number(el.dataset.ke) < slide ? -1 : 1)));
    let fromPt = null, moved = false;
    const wrap = screen.querySelector('.gl-slide-wadah');
    wrap.addEventListener('pointerdown', e => { fromPt = { x: e.clientX, y: e.clientY }; moved = false; held = true; planSlide(); });
    const release = e => {
      if (!fromPt) return;
      const dx = e.clientX - fromPt.x, dy = e.clientY - fromPt.y;
      fromPt = null; held = false;
      if (e.type === 'pointerup' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { moved = true; turnSlide(slide + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
      else planSlide();
    };
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    wrap.addEventListener('dragstart', e => e.preventDefault());
    wrap.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    document.addEventListener('visibilitychange', planSlide);
    document.querySelector('#gallery-dialog')?.addEventListener('close', () => setTimeout(planSlide));
  }

  // ---- Interactive Wishing Branch + Wax Seal Stamping
  const garden = page.querySelector('#gl-kain'), wishList = page.querySelector('#wishes-list');
  let gardenSeen = false;
  const bloom = () => {
    if (!garden) return;
    const many = Math.min(BUNGA_DOA.length, Math.max(12, Math.ceil((wishes + 1) / 6) * 6));
    while (garden.children.length < many) garden.insertAdjacentHTML('beforeend', bungaDoa(garden.children.length));
    if (!gardenSeen) return;
    const lit = Math.min(many, wishes);
    [...garden.children].forEach((el, i) => {
      const on = i < lit;
      if (on && !el.hasAttribute('data-mekar')) el.style.setProperty('--tunda', `${still() ? 0 : Math.max(0, i - shownWishes) * 150}ms`);
      el.toggleAttribute('data-mekar', on);
    });
    shownWishes = lit;
  };
  if (garden) {
    new IntersectionObserver(([e], self) => { if (e.isIntersecting) { gardenSeen = true; bloom(); self.disconnect(); } }, { threshold: 0.25 }).observe(garden);
    const focusWish = el => {
      const item = el?.closest('.ka-mekar[data-mekar]');
      if (!item || !wishList) return;
      const target = wishList.querySelector(`[data-wish-index="${item.dataset.doa}"]`);
      if (!target) return;
      target.scrollIntoView({ behavior: still() ? 'instant' : 'smooth', block: 'nearest' });
      target.classList.remove('ka-wish-sorot');
      void target.offsetWidth;
      target.classList.add('ka-wish-sorot');
      setTimeout(() => target.classList.remove('ka-wish-sorot'), 2000);
    };
    garden.addEventListener('click', e => focusWish(e.target));
    garden.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focusWish(e.target); } });
  }

  // Wax-seal press animation on newly submitted wish + Arabic prayer picker
  const form = page.querySelector('#rsvp-form');
  if (form && wishList) {
    let freshSubmit = false;
    form.addEventListener('submit', () => { if (form.querySelector('#message')?.value.trim()) freshSubmit = true; });
    new MutationObserver(() => {
      if (!freshSubmit) return;
      freshSubmit = false;
      const newest = wishList.querySelector('.ka-wish');
      if (newest && !still()) { newest.dataset.capBaru = ''; setTimeout(() => { delete newest.dataset.capBaru; }, 1600); }
    }).observe(wishList, { childList: true });
  }
  const pickBtn = page.querySelector('.ka-pilih-doa'), msgBox = page.querySelector('#message');
  if (pickBtn && msgBox) {
    let idx = 0, lastPrayer = '';
    pickBtn.addEventListener('click', () => {
      const prayer = DOA_ARAB[idx++ % DOA_ARAB.length];
      const cur = msgBox.value.trim();
      const base = lastPrayer && cur.endsWith(lastPrayer) ? cur.slice(0, -lastPrayer.length).trimEnd() : cur;
      msgBox.value = base ? `${base}\n\n${prayer}` : prayer;
      lastPrayer = prayer;
      msgBox.dispatchEvent(new Event('input', { bubbles: true }));
      msgBox.focus();
    });
  }

  // ---- Live QR Code hydration for Slide 5 Map
  async function hydrateQr() {
    const qrCanvas = page.querySelector('canvas.ka-peta-qr[data-qr-url]');
    if (!qrCanvas) return;
    try {
      const { default: qrcode } = await import('/assets/vendor/qrcode.js');
      const code = qrcode(0, 'M');
      code.addData(qrCanvas.dataset.qrUrl, 'Byte');
      code.make();
      const count = code.getModuleCount(), pad = 2, cell = Math.max(2, Math.floor(144 / (count + pad * 2))), size = cell * (count + pad * 2);
      qrCanvas.width = size; qrCanvas.height = size;
      const ctx = qrCanvas.getContext('2d');
      ctx.fillStyle = '#f8f7f2'; ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#111110';
      for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (code.isDark(y, x)) ctx.fillRect((x + pad) * cell, (y + pad) * cell, cell, cell);
    } catch {}
  }

  // ---- Scroll observers for reveals, batik gold-line art, panning map, QR splash, and white-ink finale
  const revealObs = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      revealObs.unobserve(e.target);
      if (e.target.hasAttribute('data-ka-draw')) drawPiece(e.target);
      else e.target.dataset.ada = '';
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.14 });

  const preloadObs = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      preloadObs.unobserve(e.target);
      const img = e.target.querySelector('.k-isi > img');
      if (img) { img.loading = 'eager'; prepare(img.src).catch(() => {}); }
    }
  }, { rootMargin: '85% 0px' });

  let mapTriggered = false, finaleTriggered = false;
  const startScenes = () => {
    void hydrateQr();
    const hero = page.querySelector('.ka-hero');
    if (hero && !heroStarted) {
      heroStarted = true;
      hero.dataset.play = '';
      void runHeroInk(hero.querySelector('.ka-hero-ink'), still());
      const flowerDelay = still() ? 0 : 2600;
      setTimeout(() => { hero.querySelectorAll('[data-ka-draw]').forEach(drawPiece); }, flowerDelay);
    }

    const targets = [...content.querySelectorAll('[data-ka-reveal], [data-ka-draw]')].filter(el => !el.closest('.ka-hero'));
    if (still()) {
      targets.forEach(el => { if (el.hasAttribute('data-ka-draw')) drawPiece(el); else el.dataset.ada = ''; });
    } else {
      targets.forEach(el => {
        revealObs.observe(el);
        if (el.hasAttribute('data-ka-draw')) preloadObs.observe(el);
      });
    }

    // Slide 5 Map pan + wet white-ink QR splash
    const mapScene = page.querySelector('.ka-map-scene');
    if (mapScene) {
      const fireMap = () => {
        if (mapTriggered) return;
        mapTriggered = true;
        mapScene.dataset.pan = '';
        const qrBox = mapScene.querySelector('.ka-qr-card');
        setTimeout(() => { if (qrBox) void revealQrInk(qrBox, still()); }, still() ? 0 : 1400);
      };
      if (still()) fireMap();
      else new IntersectionObserver(([e], self) => { if (e.isIntersecting) { fireMap(); self.disconnect(); } }, { threshold: 0.28 }).observe(mapScene);
    }

    // Final Slide: Diagonal White Watercolor Ink Explosion + Monogram + Verse + Wax Seal
    const finale = page.querySelector('.ka-finale');
    if (finale) {
      const fireFinale = () => {
        if (finaleTriggered) return;
        finaleTriggered = true;
        finale.dataset.bloom = '';
        void runFinaleInk(finale.querySelector('.ka-finale-ink'), still());
        setTimeout(() => { void paintMonogram(finale.querySelector('.ka-monogram-canvas'), still()); }, still() ? 0 : 950);
      };
      if (still()) fireFinale();
      else new IntersectionObserver(([e], self) => { if (e.isIntersecting) { fireFinale(); self.disconnect(); } }, { threshold: 0.28 }).observe(finale);
    }

    // Mobile nav active section highlighting
    const secs = [...content.querySelectorAll('.ka-sec')];
    const syncNav = () => {
      let cur = secs[0];
      for (const el of secs) if (el.getBoundingClientRect().top < innerHeight * 0.45) cur = el;
      const key = cur?.dataset.bagian || '';
      document.body.dataset.bagian = key;
      const navId = { pembuka: '', undangan: '', acara: 'acara', peta: 'acara', mempelai: 'mempelai', cerita: 'mempelai', galeri: 'galeri', hadir: 'rsvp', hadiah: 'rsvp', ucapan: 'rsvp', penutup: '' }[key];
      links.forEach(a => {
        const on = Boolean(navId) && a.hash === `#${navId}`;
        a.classList.toggle('active', on);
        on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
      });
    };
    addEventListener('scroll', syncNav, { passive: true });
    syncNav();
  };

  // The names are as large as the page allows, and a long month gives a little too.
  const fit = () => {
    const names = page.querySelector('[data-muat]'), month = page.querySelector('.ka-sd-month'); if (!names?.offsetWidth) return; names.style.setProperty('--muat', 1);
    names.style.setProperty('--muat', Math.min(1, page.clientWidth * .8 / names.scrollWidth).toFixed(3)); if (month) { month.style.removeProperty('--muat-bulan'); month.parentElement.style.setProperty('--muat-bulan', Math.min(1, 7.5 / month.textContent.length).toFixed(2)); }
  };
  addEventListener('resize', fit); void document.fonts.ready.then(fit);

  return {
    async open(target) {
      if (target === '#cover') {
        cover.inert = false;
        delete cover.dataset.buka;
        delete cover.dataset.tutup;
        content.hidden = true;
        window.scrollTo(0, 0);
        document.body.classList.remove('invitation-open');
        document.querySelector('.mobile-nav').hidden = true;
        cover.querySelector('#open-invitation')?.focus({ preventScroll: true });
        return;
      }
      const first = !opened;
      opened = true;
      content.hidden = false;
      document.body.classList.add('invitation-open');
      document.querySelector('.mobile-nav').hidden = false;
      const wasOnCover = !cover.hasAttribute('data-tutup');
      fit();
      if (wasOnCover) {
        window.scrollTo(0, 0);
        cover.inert = true;
        cover.dataset.buka = '';
        if (first) startScenes();
        setTimeout(() => { cover.dataset.tutup = ''; }, still() ? 0 : 950);
      }
      const el = target && target !== '#invitation-content' ? document.querySelector(target) : null;
      if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: still() || wasOnCover ? 'instant' : 'smooth' }));
      else if (!wasOnCover) window.scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' });
    },
    wishes(count) { wishes = count; bloom(); },
  };
}

export const desain = {
  markup,
  start,
  dressWish,
};
