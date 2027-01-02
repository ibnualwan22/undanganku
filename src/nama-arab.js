import { stretch } from './arabic.js';
import { escapeHTML as esc } from './utils.js';

const TATWEEL = '\u0640', ZWJ = '\u200D';

/** A name whose middle stroke grows while the last letters move out to the left. The joiners keep the letters' joined shapes. */
export function namaArab(name) {
  const plain = name.trim(), long = stretch(plain, 1), at = long.indexOf(TATWEEL);
  if (at < 0) return `<span class="ar-nama ar-nama-utuh" dir="rtl" lang="ar">${esc(plain)}</span>`;
  return `<span class="ar-nama" dir="rtl" lang="ar"><span class="ar-sr">${esc(plain.replaceAll(TATWEEL, ''))}</span><span class="ar-nama-isi" aria-hidden="true"><span>${esc(long.slice(0, at))}${ZWJ}</span><span class="ar-tarik">${TATWEEL}</span><span class="ar-ujung">${ZWJ}${esc(long.slice(at + 1))}</span></span></span>`;
}
