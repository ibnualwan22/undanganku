// Latin names in the Balinese script. Every consonant carries an “a” unless a vowel sign stands with it; a consonant
// without a vowel hangs the next one below it (gantungan), and a last r, h or ng becomes a small sign of its own.
const LETTER = { ng: 'ᬗ', ny: 'ᬜ', h: 'ᬳ', n: 'ᬦ', c: 'ᬘ', r: 'ᬭ', k: 'ᬓ', d: 'ᬤ', t: 'ᬢ', s: 'ᬲ', w: 'ᬯ', l: 'ᬮ', m: 'ᬫ', g: 'ᬕ', b: 'ᬩ', p: 'ᬧ', j: 'ᬚ', y: 'ᬬ' };
const SIGN = { a: '', i: 'ᬶ', u: 'ᬸ', e: 'ᬾ', o: 'ᭀ', ə: 'ᭂ' }, ALONE = { a: 'ᬅ', i: 'ᬇ', u: 'ᬉ', e: 'ᬏ', o: 'ᬑ', ə: 'ᬅᭂ' }, END = { ng: 'ᬂ', r: 'ᬃ', h: 'ᬄ' }, SHORT = { r: 'ᬋ', l: 'ᬍ' }, ADEG = '᭄';
const FOREIGN = [[/dny/g, 'jny'], [/kh|q/g, 'k'], [/sy|sh/g, 's'], [/x/g, 'ks'], [/z/g, 'j'], [/([bdgtkpc])h/g, '$1'], [/f/g, 'p'], [/v/g, 'w'], [/ck/g, 'k']];
// Everyday Balinese names whose first “e” is the short one, which Latin spelling does not show.
const KNOWN = { gede: 'gəde', ketut: 'kətut', sekar: 'səkar', semara: 'səmara', kerta: 'kərta', nengah: 'nəngah', dewa: 'dewa' };
export function aksaraBali(text) {
  const words = String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z]+/).filter(Boolean);
  return words.map(word => {
    word = KNOWN[word] || word; for (const [from, to] of FOREIGN) word = word.replace(from, to);
    // A short “e” (as in Lestari) stands before two consonants, and two vowels in a row are joined by y or w.
    word = word.replace(/(?<!n)([b-df-hj-np-tv-z])\1/g, '$1').replace(/e(?=(?!n[gy](?:[aiueo]|$))[b-df-hj-np-tv-z]{2})/g, 'ə').replace(/i(?=[aueo])/g, 'iy').replace(/u(?=[aieo])/g, 'uw'); let out = '', open = false;
    for (let at = 0; at < word.length;) {
      const [, start = '', vowel = ''] = word.slice(at).match(/^(ng|ny|[b-df-hj-np-tv-z])?([aiueoə])?/); at += Math.max(1, start.length + vowel.length);
      if (vowel) out += !start ? ALONE[vowel] : vowel === 'ə' && SHORT[start] ? SHORT[start] : LETTER[start] + SIGN[vowel]; else if (start) out += open && END[start] ? END[start] : LETTER[start] + ADEG;
      open = Boolean(vowel);
    }
    return out;
  }).filter(Boolean).join(' ');
}
