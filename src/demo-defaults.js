import { normalizePortrait, portraitDemoAssets, isFramed } from './portraits.js';
import { invitation } from './invitation.js';
import { findTemplate, getTemplate } from './templates.js';
import { HELAT } from './helat.js';
import { ADAT } from './lamiang-adat.js';

const DEFAULT_SECTIONS = {
  quote: true, couplePhoto: true, countdown: true, calendar: true, map: true,
  story: true, gallery: true, music: true, rsvp: true, wishes: true,
  gifts: false, closing: true, hieroglyphs: true, leak: true, rites: true, xi: true,
};

/** Build the built-in demo payload for a design, used by /demo/:id and the template editor. */
export async function buildDefaultDemo(templateId) {
  const template = findTemplate(templateId) || getTemplate();
  const data = structuredClone(invitation);
  data.id = `demo-${template.id}`;
  data.demo = true;
  data.templateId = template.id;
  data.decoration = template.decoration;
  data.couple[0].name = 'Nadine';
  data.couple[0].fullName = 'Nadine Putri';
  data.couple[1].name = 'Arga';
  data.couple[1].fullName = 'Arga Pratama';
  data.closingText = 'Terima kasih telah menjadi bagian dari perjalanan kami. Doa dan kehadiranmu adalah kebahagiaan bagi kami.';
  data.giftIntro = 'Doa dan kehadiranmu adalah hadiah terindah. Jika ingin berbagi tanda kasih, kamu dapat mengirimkannya melalui rekening berikut.';

  if (template.id === 'champagne-vows') {
    data.sections = { gifts: true };
    data.giftIntro = 'Contoh tampilan rekening. Nomor di bawah adalah data simulasi, bukan untuk pembayaran.';
    data.accounts = [
      { bank: 'BCA', number: '0000000000', holder: 'CONTOH REKENING', qr: '' },
      { bank: 'Mandiri', number: '0000000000', holder: 'CONTOH REKENING', qr: '' },
    ];
  }
  if (['immersive', 'peta', 'gulir'].includes(template.layout)) {
    Object.assign(data.couple[0], { name: 'Salma', nameArabic: 'سلمى', fullName: 'Salma Azzahra', family: 'Putri pertama\nBapak Yusuf Hidayat & Ibu Halimah', portrait: { src: portraitDemoAssets[0], x: 50, y: 36, zoom: 1 } });
    Object.assign(data.couple[1], { name: 'Faris', nameArabic: 'فارس', fullName: 'Faris Ramadhan', family: 'Putra kedua\nBapak Hasan Basri & Ibu Aminah', portrait: { src: portraitDemoAssets[1], x: 50, y: 36, zoom: 1 } });
    data.gallery.forEach((photo, index) => { photo.caption = ['Buket yang ia rangkai sendiri.', 'Taman, sebelum tamu datang.', 'Sore itu, semua orang ikut merayakan.'][index] || photo.caption; });
    Object.assign(data.events[1], { start: '2027-06-20T18:30:00+07:00', end: '2027-06-20T21:00:00+07:00' });
    data.quote = 'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. (QS. Ar-Rum: 21)';
    data.introduction = 'Dengan memohon rahmat Allah, kami mengundangmu hadir di hari pernikahan kami.';
    data.closingText = 'Kehadiran dan doamu sudah lebih dari cukup bagi kami. Sampai jumpa di hari itu.';
    data.sections = { gifts: true };
    data.giftIntro = 'Contoh tampilan rekening. Nomor di bawah hanya simulasi, bukan untuk pembayaran.';
    data.accounts = [{ bank: 'BSI', number: '0000000000', holder: 'CONTOH REKENING', qr: '' }];
  }
  if (template.sheets) {
    const { contoh, potretContoh } = await import('./photobox-contoh.js');
    Object.assign(data, structuredClone(contoh));
    data.couple.forEach((person, index) => { person.portrait = structuredClone(potretContoh[index]); });
  }
  if (template.layout === 'gulir') {
    const { contoh, potretContoh } = await import(`./${template.id}-contoh.js`);
    Object.assign(data, structuredClone(contoh));
    data.couple.forEach((person, index) => { person.portrait = structuredClone(potretContoh[index]); });
  }
  if (template.layout === 'acara') {
    const { contoh } = await import(`./${template.id}-contoh.js`);
    Object.assign(data, structuredClone(contoh));
  }
  if (template.layout === 'portrait') {
    data.couple[0].name = 'Alya';
    data.couple[0].fullName = 'Alya Putri';
    data.couple[1].name = 'Raka';
    data.couple[1].fullName = 'Raka Pratama';
    data.couple[0].portrait = { src: portraitDemoAssets[0], x: 8, y: 42, zoom: 1.05 };
    data.couple[1].portrait = { src: portraitDemoAssets[1], x: 92, y: 42, zoom: 1.05 };
  }

  const framed = isFramed(template.layout);
  data.couple.forEach((person, index) => {
    person.portrait = normalizePortrait(person.portrait, index, framed);
  });
  data.sections = { ...DEFAULT_SECTIONS, ...data.sections };
  data.couplePhoto ??= data.gallery?.[0]?.src || '';
  data.coverPhoto ??= '';
  data.decoration ??= template.decoration || '';
  data.accounts ??= [];
  data.music ??= { src: '', volume: 0.4, name: '' };
  data.events = (data.events || []).map(event => ({ mapEmbed: '', ...event }));
  data.sampleWishes ??= [];
  if (template.id === 'lamiang') data.rites ??= ADAT;
  if (template.layout === 'acara') data.helat = { ...structuredClone(HELAT), ...data.helat };
  else delete data.helat;
  return data;
}

/** Built-in asset URLs referenced by a design's default demo, allowed as stock media during template edits. */
export function collectDemoMediaUrls(demo) {
  if (!demo || typeof demo !== 'object') return [];
  const urls = new Set();
  const add = value => { if (typeof value === 'string' && value.trim()) urls.add(value.trim()); };
  add(demo.coverPhoto);
  add(demo.couplePhoto);
  add(demo.decoration);
  add(demo.music?.src);
  for (const person of demo.couple || []) add(person?.portrait?.src);
  for (const photo of demo.gallery || []) add(photo?.src);
  for (const item of demo.story || []) add(item?.photo);
  for (const account of demo.accounts || []) add(account?.qr);
  return [...urls];
}
