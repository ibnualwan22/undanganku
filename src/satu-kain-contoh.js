// What the demo of Satu Kain shows. Place and photos are stand-ins until the class sends its own.
import { ANFA } from './helat.js';
export const TEMPAT_CONTOH = 'Nama tempat acara';
export const contoh = {
  helat: ANFA,
  date: '2027-01-16T18:30:00+07:00', timeZone: 'Asia/Jakarta', timeZoneLabel: 'WIB', location: '',
  events: [{ title: 'Muwadda’ah Anfa’', subtitle: '', start: '2027-01-16T18:30:00+07:00', end: '2027-01-16T22:30:00+07:00', venue: TEMPAT_CONTOH, address: 'Alamat lengkap', mapQuery: '' }],
  gallery: [1, 2, 3].map(n => ({ src: `/assets/satu-kain/contoh-${n}.webp`, alt: `Tempat foto angkatan ${n}`, caption: '' })),
  story: [], accounts: [], couplePhoto: '', coverPhoto: '',
  sections: { countdown: false, calendar: true, map: true, gallery: true, music: true, closing: true, story: false, rsvp: false, wishes: false, gifts: false },
};
