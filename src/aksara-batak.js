// Latin names in the Toba Batak script. Every letter carries an “a” unless a vowel sign stands with it, and a pangolat takes
// that “a” away again. Toba writes k with the letter for h, and a last ng is a small stroke above (hamisaran).
const LETTER = { ng: 'ᯝ', ny: 'ᯠ', h: 'ᯂ', k: 'ᯂ', b: 'ᯅ', p: 'ᯇ', n: 'ᯉ', w: 'ᯋ', g: 'ᯎ', j: 'ᯐ', d: 'ᯑ', r: 'ᯒ', m: 'ᯔ', t: 'ᯖ', s: 'ᯘ', y: 'ᯛ', l: 'ᯞ' };
const SIGN = { a: '', i: 'ᯪ', u: 'ᯮ', e: 'ᯩ', o: 'ᯬ' }, ALONE = { a: 'ᯀ', i: 'ᯤ', u: 'ᯥ', e: 'ᯀᯩ', o: 'ᯀᯬ' }, HAMISARAN = 'ᯰ', PANGOLAT = '᯲';
const FOREIGN = [[/kh|q|ck/g, 'k'], [/sy|sh/g, 's'], [/x/g, 'ks'], [/z/g, 'j'], [/ph|f|v/g, 'p'], [/c/g, 's'], [/([bdgt])h/g, '$1']];
export function aksaraBatak(text) {
  const words = String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z]+/).filter(Boolean);
  return words.map(word => {
    // A doubled letter is written once, and an h that closes a syllable is not written at all.
    for (const [from, to] of FOREIGN) word = word.replace(from, to); word = word.replace(/(?<!n)([b-df-hj-np-tv-z])\1/g, '$1').replace(/h(?![aiueo])/g, ''); let out = '', open = false;
    for (let at = 0; at < word.length;) {
      const [, start = '', vowel = ''] = word.slice(at).match(/^(ng|ny|[b-df-hj-np-tv-z])?([aiueo])?/); at += Math.max(1, start.length + vowel.length);
      if (vowel) out += start ? LETTER[start] + SIGN[vowel] : ALONE[vowel]; else if (start) out += open && start === 'ng' ? HAMISARAN : LETTER[start] + PANGOLAT;
      open = Boolean(vowel);
    }
    return out;
  }).filter(Boolean).join(' ');
}
