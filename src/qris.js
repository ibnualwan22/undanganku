// QRIS is a row of fields: two digits for the name, two for the length, then the value. A merchant's printed code
// has no amount. Adding one (field 54) and working out the checksum again gives a code for exactly that amount.
const AMOUNT = '54', TIPS = ['55', '56', '57'], CHECK = '63';

export function checksum(text) {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}
function fields(text) {
  const found = [];
  for (let at = 0; at < text.length;) {
    const head = text.slice(at, at + 4), size = Number(head.slice(2)), value = text.slice(at + 4, at + 4 + size);
    if (!/^\d{4}$/.test(head) || value.length !== size) throw new Error('Kode QRIS terpotong atau rusak. Unggah ulang gambarnya.');
    found.push([head.slice(0, 2), value]); at += 4 + size;
  }
  return found;
}
const write = list => list.map(([id, value]) => id + String(value.length).padStart(2, '0') + value).join('');

/** Reads a printed QRIS. Throws a sentence for the admin when it is something else. */
export function readQris(raw) {
  const text = String(raw ?? '').trim();
  if (!text.startsWith('000201') || text.length > 600) throw new Error('Itu bukan kode QRIS.');
  const list = fields(text), of = id => list.find(([name]) => name === id)?.[1] || '';
  if (list.at(-1)[0] !== CHECK || checksum(text.slice(0, -4)) !== of(CHECK).toUpperCase()) throw new Error('Kode QRIS tidak utuh. Unggah ulang gambarnya.');
  if (of('53') !== '360') throw new Error('Kode QR itu bukan QRIS rupiah.');
  if (of(AMOUNT)) throw new Error('QRIS itu sudah berisi nominal. Pakai QRIS statis, yang biasa dicetak dan ditempel di kasir.');
  return { text, list, merchant: of('59'), city: of('60') };
}
/** The same merchant, asking for exactly this many rupiah. */
export function qrisFor(raw, amount) {
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 99_999_999) throw new Error('Nominal QRIS tidak valid.');
  const kept = readQris(raw).list.filter(([id]) => id !== CHECK && !TIPS.includes(id)).map(([id, value]) => [id, id === '01' ? '12' : value]);
  if (!kept.some(([id]) => id === '01')) kept.splice(1, 0, ['01', '12']);
  // The amount belongs right behind the currency.
  kept.splice(kept.findIndex(([id]) => id === '53') + 1, 0, [AMOUNT, String(amount)]);
  const text = write(kept) + CHECK + '04';
  return text + checksum(text);
}
