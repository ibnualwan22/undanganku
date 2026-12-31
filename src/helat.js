// An event that is not a wedding: what it is called and what it says. Plain data, read by the page, the editor and
// the server alike. A design with `layout: 'acara'` shows `helat` where the others show the couple.
export const HELAT = {
  sapaan: 'Kepada yang kami hormati',
  atas: 'Nama acara', nama: 'Nama angkatan', bawah: 'Tahun angkatan',
  judul: ['Judul pertama,', 'judul kedua'],
  makna: 'Tuliskan arti dari judul acara di sini.',
  kalimat: ['Kalimat pertama tentang acara ini.', 'Kalimat kedua tentang acara ini.'],
  jejak: 'Tuliskan cerita singkat yang mengantar tamu ke hari acara.',
  sifat: '',
  undang: [{ nama: 'Nama pihak', ket: 'Keterangan' }],
};
/** The words of Anfa', as the class wrote them. */
export const ANFA = {
  sapaan: 'Kepada yang kami hormati',
  atas: 'Muwadda’ah', nama: 'Anfa’', bawah: 'Mutakhorrijin 2026',
  judul: ['More than crowd,', 'after hours'],
  makna: 'Bukan sekadar kerumunan, tetapi tentang cerita yang terus hidup melampaui waktu.',
  kalimat: ['Sebuah perhelatan istimewa, bukan sekadar pertemuan.', 'Sebuah perayaan, bukan sekadar perpisahan.'],
  jejak: 'Di antara riuhnya kebersamaan dan jejak perjalanan yang telah dilalui, ada malam yang dipersiapkan untuk menjadi lebih dari sekadar kenangan.',
  sifat: 'Exclusive Outdoor',
  undang: [{ nama: 'Segenap Mustahiq', ket: 'Purna maupun Non-Purna Anfa’' }, { nama: 'Segenap Saudara', ket: 'Purna maupun Non-Purna Anfa’' }],
};
export const judulHelat = (helat = HELAT) => [helat.atas, helat.nama, helat.bawah].filter(Boolean).join(' ');
/** Anfa' brought its own logo and emblem; every other name is set in type and gets the star. */
export const punyaLogo = nama => String(nama ?? '').toLowerCase().replace(/[^a-z]/g, '') === 'anfa';

const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jum’at', 'Sabtu'], BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
/** The date in words. After sunset the next day has begun: the evening of the 16th is "Sabtu malam Ahad". */
export function waktuHelat(date, timeZone = 'Asia/Jakarta') {
  const part = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).formatToParts(new Date(date)).map(({ type, value }) => [type, value]));
  const day = new Date(Date.UTC(part.year, part.month - 1, part.day)).getUTCDay();
  return { tanggal: String(+part.day), bulan: BULAN[part.month - 1], tahun: part.year, hari: +part.hour >= 18 ? `${HARI[day]} malam ${HARI[(day + 1) % 7]}` : HARI[day], jam: `${part.hour}.${part.minute}` };
}
