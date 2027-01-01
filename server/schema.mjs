import { isFramed, normalizePortrait, portraitDemoAssets } from '../src/portraits.js';
import { URUT as VILLAGERS } from '../src/kampung-tokoh.js';
import { URUT as COURTIERS } from '../src/istana-tokoh.js';
import { ARABIC_NAME } from '../src/arabic.js';
import { invitation } from '../src/invitation.js';
import { ADAT } from '../src/lamiang-adat.js';
import { isFrame } from '../src/photobox-bingkai.js';
import { shownPhotos, validPlan } from '../src/photobox-susunan.js';
import { contoh as contohAcara } from '../src/satu-kain-contoh.js';
import { availableTemplates, DEFAULT_TEMPLATE_ID, findTemplate, getTemplate } from '../src/templates.js';

export const sectionsDefault = { quote: true, couplePhoto: true, countdown: true, calendar: true, map: true, story: true, gallery: true, music: true, rsvp: true, wishes: true, gifts: false, closing: true, hieroglyphs: true, leak: true, rites: true, xi: true };
const FIGURES = [...VILLAGERS, ...COURTIERS];
export class AppError extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
const text = (value, max = 2000) => String(value ?? '').trim().slice(0, max);
const required = (value, label, max) => { const result = text(value, max); if (!result) throw new AppError(`${label} wajib diisi.`); return result; };
const arabicName = value => { const result = text(value, 40); if (result && !ARABIC_NAME.test(result)) throw new AppError('Nama Arab hanya boleh berisi huruf Arab. Kosongkan jika tidak dipakai.'); return result; };
const array = (value, max) => Array.isArray(value) ? value.slice(0, max) : [];

function validateTemplate(id = DEFAULT_TEMPLATE_ID) {
  const template = findTemplate(id);
  if (!template) throw new AppError('Desain undangan belum tersedia. Pilih template yang siap digunakan.');
  return template;
}

export function newInvitation(id, templateId) {
  const template = validateTemplate(templateId);
  return { ...structuredClone(invitation), id, templateId: template.id, demo: false, sections: { ...sectionsDefault }, coverPhoto: '', couplePhoto: invitation.gallery[0].src, decoration: template.decoration, music: { src: '', name: '', volume: 0.4 }, accounts: [], giftIntro: 'Doa dan kehadiranmu adalah hadiah terindah. Jika ingin berbagi tanda kasih, kamu dapat mengirimkannya melalui rekening berikut.', closingText: 'Terima kasih telah menjadi bagian dari perjalanan kami. Doa dan kehadiranmu adalah kebahagiaan bagi kami.', events: invitation.events.map(event => ({ ...event, mapEmbed: '' })), ...(template.layout === 'acara' ? eventStart() : {}) };
}
/** An event starts with the words of the class it was designed for; place and photos are still to come. */
const eventStart = () => { const { helat, date, timeZone, timeZoneLabel, events, sections } = structuredClone(contohAcara); return { helat, date, timeZone, timeZoneLabel, events: events.map(event => ({ ...event, mapEmbed: '' })), gallery: [], couplePhoto: '', story: [], closingText: '', giftIntro: '', sections: { ...sectionsDefault, ...sections } }; };
export const isEvent = draft => getTemplate(draft?.templateId).layout === 'acara';
/** What an event says instead of the names of a couple. */
function eventWords(input = {}) {
  const line = value => text(value, 60), saying = value => text(value, 400);
  return { sapaan: line(input.sapaan) || contohAcara.helat.sapaan, atas: line(input.atas), nama: required(input.nama, 'Nama utama acara', 40), bawah: line(input.bawah), judul: [required(input.judul?.[0], 'Judul acara', 60), line(input.judul?.[1])], makna: saying(input.makna), kalimat: [saying(input.kalimat?.[0]), saying(input.kalimat?.[1])], jejak: saying(input.jejak), sifat: line(input.sifat), undang: array(input.undang, 6).map(item => ({ nama: required(item?.nama, 'Nama pihak yang mengundang', 80), ket: text(item?.ket, 160) })) };
}

export function mapEmbedURL(value) {
  const raw = text(value, 12000);
  if (!raw) return '';
  const src = raw.startsWith('<') ? raw.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1] : raw;
  if (!src) throw new AppError('Tempel kode iframe atau URL embed Google Maps yang valid.');
  let url;
  try { url = new URL(src.replace(/&amp;/g, '&')); } catch { throw new AppError('URL peta tidak valid.'); }
  if (url.protocol !== 'https:' || !['www.google.com', 'google.com', 'maps.google.com'].includes(url.hostname) || url.username || url.password || url.port || !(url.pathname === '/maps/embed' || url.pathname.startsWith('/maps/embed/'))) throw new AppError('Gunakan Google Maps → Bagikan → Sematkan peta → Salin HTML. Tautan lokasi biasa belum merupakan embed.');
  return url.href;
}

// The place a couple gave a photo inside its frame. Photos nobody moved keep no numbers at all.
const crop = photo => Object.fromEntries([['x', 0, 100], ['y', 0, 100], ['zoom', 1, 3]].filter(([key]) => typeof photo?.[key] === 'number' && Number.isFinite(photo[key])).map(([key, min, max]) => [key, Math.min(max, Math.max(min, photo[key]))]));
const placed = (input, key) => { const at = crop(input[key]); return Object.keys(at).length ? { [key]: at } : {}; };

export function validateInvitation(input, id, assets = [], extraStock = []) {
  if (!input || typeof input !== 'object') throw new AppError('Isi undangan tidak valid.');
  const template = validateTemplate(input.templateId);
  const media = (value, kind = 'image') => {
    const url = text(value, 2000);
    if (!url) return '';
    const stock = kind === 'image' && [...availableTemplates.map(template => template.decoration),...portraitDemoAssets,'/assets/wedding-garden.jpg','/assets/wedding-moment.jpg','/assets/wedding-details.jpg',...extraStock].includes(url);
    const extraAudio = kind === 'audio' && extraStock.includes(url);
    if (!stock && !extraAudio && !assets.some(asset => asset.url === url && asset.kind === kind)) throw new AppError('Media harus diunggah melalui halaman admin terlebih dahulu.');
    return url;
  };
  const date = (value, label) => {
    const result = text(value, 40);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(result) || !Number.isFinite(Date.parse(result))) throw new AppError(`${label} tidak valid. Pilih tanggal dan waktu lengkap.`);
    return result;
  };
  const timeZone = ['Asia/Jakarta','Asia/Makassar','Asia/Jayapura'].includes(input.timeZone) ? input.timeZone : 'Asia/Jakarta';
  // An event has no couple. The fields stay filled so that the design can still be changed to a wedding.
  const event = template.layout === 'acara', named = (value, label, max, fallback) => event ? text(value, max) || fallback : required(value, label, max);
  const couple = array(input.couple, 2).map((person,index) => ({ name: named(person?.name, 'Nama panggilan mempelai', 40, ['Mempelai Wanita','Mempelai Pria'][index]), fullName: named(person?.fullName, 'Nama lengkap mempelai', 150, ['Nama lengkap mempelai wanita','Nama lengkap mempelai pria'][index]), nameArabic: arabicName(person?.nameArabic), family: text(person?.family, 500), portrait: { ...normalizePortrait(person?.portrait,index,isFramed(template.layout)), src: media(person?.portrait?.src) } }));
  if (couple.length !== 2) throw new AppError('Lengkapi kedua mempelai.');
  const events = array(input.events, event ? 1 : 8).map(event => {
    const start = date(event?.start, 'Waktu mulai acara'), end = date(event?.end, 'Waktu selesai acara');
    if (Date.parse(end) <= Date.parse(start)) throw new AppError('Waktu selesai acara harus setelah waktu mulai.');
    return { title: required(event.title, 'Nama acara', 100), subtitle: text(event.subtitle,100), start, end, venue: required(event.venue, 'Nama tempat', 200), address: text(event.address,500), mapQuery: text(event.mapQuery,500), mapEmbed: mapEmbedURL(event.mapEmbed) };
  });
  if (!events.length) throw new AppError('Tambahkan setidaknya satu acara.');
  const sections = Object.fromEntries(Object.entries(sectionsDefault).map(([key, value]) => [key, typeof input.sections?.[key] === 'boolean' ? input.sections[key] : value]));
  const accounts = array(input.accounts, 8).map(account => ({ bank: required(account?.bank, 'Nama bank',80), holder: required(account?.holder,'Nama pemilik rekening',150), number: required(account?.number,'Nomor rekening',40).replace(/[ -]/g,''), qr: media(account?.qr) }));
  if (accounts.some(account => !/^\d{5,30}$/.test(account.number))) throw new AppError('Nomor rekening harus berupa 5–30 digit.');
  const volume = Number(input.music?.volume ?? 0.4);
  return { id, demo: false, templateId: template.id, couple, ...(event || input.helat ? { helat: eventWords(input.helat || contohAcara.helat) } : {}), brideFigure: input.brideFigure === 'hair' ? 'hair' : 'hijab', date: event ? events[0].start : date(input.date, 'Tanggal pernikahan'), timeZone, timeZoneLabel: {'Asia/Jakarta':'WIB','Asia/Makassar':'WITA','Asia/Jayapura':'WIT'}[timeZone], location: text(input.location,200), defaultGuest: text(input.defaultGuest,100) || 'Tamu Undangan', quote: text(input.quote,1500), introduction: text(input.introduction,2500), closingText: text(input.closingText,2500), giftIntro: text(input.giftIntro,1500), rites: text(input.rites ?? ADAT,1500), sections, coverPhoto: media(input.coverPhoto), couplePhoto: media(input.couplePhoto), ...placed(input, 'coverCrop'), ...placed(input, 'coupleCrop'), decoration: media(input.decoration), music: { src: media(input.music?.src,'audio'), name: text(input.music?.name,200), volume: Number.isFinite(volume) ? Math.min(1,Math.max(0,volume)) : 0.4 }, events, story: array(input.story,12).map(item => ({ year: text(item?.year,40), title: required(item?.title,'Judul cerita',150), text: text(item?.text,2500), ...(item?.photo ? { photo: media(item.photo), ...crop(item) } : {}) })), gallery: array(input.gallery,30).map(photo => ({ src: media(photo?.src), alt: text(photo?.alt,200), caption: text(photo?.caption,250), ...crop(photo) })).filter(photo => photo.src), ...(validPlan(input.galleryPlan) ? { galleryPlan: input.galleryPlan } : {}), accounts };
}

export function validateSampleWishes(list) {
  return array(list, 20)
    .map(item => ({ name: text(item?.name, 80), message: text(item?.message, 500) }))
    .filter(item => item.name && item.message);
}

export function publicInvitation(input) {
  const result = structuredClone(input), s = result.sections;
  if (!s.gallery) result.gallery = [];
  // Photos beyond the chosen package are spares, for the couple's eyes only.
  if (getTemplate(result.templateId).sheets) result.gallery = shownPhotos(result);
  if (!s.couplePhoto) result.couplePhoto = '';
  if (!s.story) result.story = [];
  if (!s.music) result.music = { src: '', name: '', volume: 0 };
  if (!s.gifts) { result.accounts = []; result.giftIntro = ''; }
  if (!s.map) result.events = result.events.map(event => ({ ...event, mapEmbed: '' }));
  if (!s.quote) { result.quote = ''; result.introduction = ''; }
  if (!s.closing) result.closingText = '';
  if (isEvent(result)) { for (const key of ['couplePhoto', 'coverPhoto']) result[key] = ''; Object.assign(result, { story: [], accounts: [], giftIntro: '', quote: '', introduction: '' }); s.rsvp = s.wishes = false; } else delete result.helat;
  if (!s.rites || getTemplate(result.templateId).id !== 'lamiang') delete result.rites;
  return result;
}

export function validateResponse(input, sections) {
  const name = required(input?.name, 'Nama', 100);
  const attendance = sections.rsvp ? input?.attendance : 'message';
  if (!['yes','no','maybe','message'].includes(attendance) || (sections.rsvp && attendance === 'message')) throw new AppError('Pilih konfirmasi kehadiran.');
  const guests = attendance === 'yes' ? Number(input?.guests) : 0;
  if (!Number.isInteger(guests) || guests < 0 || guests > 5 || (attendance === 'yes' && guests < 1)) throw new AppError('Jumlah tamu tidak valid.');
  const message = sections.wishes ? text(input?.message,1000) : '';
  if (!sections.rsvp && !message) throw new AppError('Tuliskan ucapan terlebih dahulu.');
  // Only a guest who is coming and asked for it is drawn on the map. A printed frame belongs to the message itself.
  const wanted = isFrame(input?.figure?.kind) ? message && input.figure : attendance === 'yes' && input?.figure;
  if (wanted && (!FIGURES.includes(wanted.kind) && !isFrame(wanted.kind) || !Number.isInteger(wanted.color) || wanted.color < 0 || wanted.color > 5)) throw new AppError('Tokoh tidak valid. Pilih ulang tokohmu.');
  return { name, attendance, guests, message, ...(wanted ? { figure: { kind: wanted.kind, color: wanted.color } } : {}) };
}

/** Guests other visitors may see on the map: attending, willing, and approved by the host. One place per name, newest first. */
export function mapGuests(record) {
  const byName = new Map();
  for (const item of record.responses) if (item.visible && item.figure && !isFrame(item.figure.kind) && item.attendance === 'yes') { const key = item.name.toLocaleLowerCase('id'); byName.delete(key); byName.set(key, item); }
  const shown = [...byName.values()].reverse();
  return { total: shown.reduce((sum, item) => sum + item.guests, 0), guests: shown.slice(0, 60).map(item => ({ name: item.name, message: record.published.sections.wishes ? item.message : '', guests: item.guests, figure: item.figure })) };
}
