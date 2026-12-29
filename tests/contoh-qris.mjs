// A static QRIS in the shape of a printed one, for the tests.
import { checksum } from '../src/qris.js';
export const field = (id, value) => id + String(value.length).padStart(2, '0') + value;
export const seal = body => body + '6304' + checksum(body + '6304');
// Belongs to nobody: the merchant number is made up, so no bank can pay it.
export const SAMPLE = seal(field('00', '01') + field('01', '11') + field('26', field('00', 'COM.CONTOH.WWW') + field('01', '936009140000000000')) + field('51', field('00', 'ID.CO.QRIS.WWW') + field('02', 'ID1020000000000') + field('03', 'UMI')) + field('52', '7399') + field('53', '360') + field('58', 'ID') + field('59', 'AKSARA CONTOH') + field('60', 'KEDIRI') + field('61', '64100') + field('62', field('07', 'A01')));
