// Small helpers for couple names written in Arabic letters. Names are typed by the
// couple in the admin page; nothing here guesses a spelling.
const LETTER = /[\u0621-\u064A\u066E-\u06D3]/, TATWEEL = '\u0640';
const NO_JOIN_AFTER = /[\u0621-\u0625\u0627\u0629\u062F-\u0632\u0648\u0649\u0671-\u0673\u0688-\u0699\u06C0-\u06C9\u06CF\u06D2\u06D3]/;
const ALEF = /[\u0622\u0623\u0625\u0627\u0671]/;
export const ARABIC_NAME = /^[\u0621-\u065F\u0670-\u06D3\u200C\u200D '\u2019.-]+$/;
export const isArabic = value => typeof value === 'string' && LETTER.test(value) && ARABIC_NAME.test(value.trim());

// "Salma" and "wa Faris": in Arabic the word "and" is attached to the second name.
export const withWaw = name => `و${name.trim()}`;

// Lengthens one connection between letters, the way calligraphers fill a line.
export function stretch(name, amount = 4) {
  const chars = [...name], letters = chars.map((c, i) => [c, i]).filter(([c]) => LETTER.test(c) || c === ' ');
  let best = -1;
  for (let k = 0; k < letters.length - 1; k++) {
    const [a, i] = letters[k], [b, next] = letters[k + 1];
    if (a === ' ' || b === ' ' || NO_JOIN_AFTER.test(a) || a === 'ل' && ALEF.test(b)) continue;
    if (/لله|الله/.test(name) && a === 'ل') continue;
    if (chars.slice(i + 1, next).some(c => c === TATWEEL)) return name;
    best = next;
  }
  return best < 0 ? name : [...chars.slice(0, best), ...TATWEEL.repeat(amount), ...chars.slice(best)].join('');
}

export function coupleArabic(couple) {
  const names = couple.map(person => (person.nameArabic || '').trim());
  return names.length === 2 && names.every(isArabic) ? [names[0], withWaw(names[1])] : null;
}

