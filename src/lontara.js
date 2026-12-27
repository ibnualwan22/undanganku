// Latin names in the Bugis-Makassar script. Lontara writes syllables: a consonant carries an “a” unless a vowel sign
// stands with it, and what closes a syllable is left out, just as in the old manuscripts.
const LETTER = { ngk: 'ᨃ', mp: 'ᨇ', nr: 'ᨋ', nc: 'ᨏ', ng: 'ᨂ', ny: 'ᨎ', k: 'ᨀ', g: 'ᨁ', p: 'ᨄ', b: 'ᨅ', m: 'ᨆ', t: 'ᨈ', d: 'ᨉ', n: 'ᨊ', c: 'ᨌ', j: 'ᨍ', y: 'ᨐ', r: 'ᨑ', l: 'ᨒ', w: 'ᨓ', s: 'ᨔ', h: 'ᨖ' };
const SIGN = { a: '', i: 'ᨗ', u: 'ᨘ', e: 'ᨙ', o: 'ᨚ', ə: 'ᨛ' }, FOREIGN = [[/kh|q/g, 'k'], [/sy|x|z/g, 's'], [/gh/g, 'g'], [/dh/g, 'd'], [/th/g, 't'], [/ph|f/g, 'p'], [/v/g, 'w'], [/ck/g, 'k']];
export function lontara(text) {
  const words = String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z]+/).filter(Boolean);
  return words.map(word => {
    for (const [from, to] of FOREIGN) word = word.replace(from, to);
    // A short “e” (as in Tenri) stands before two consonants; an open one (as in Dewi) has its own sign.
    word = word.replace(/(?<!n)([b-df-hj-np-tv-z])\1/g, '$1').replace(/e(?=(?!n[gy](?:[aiueo]|$))[b-df-hj-np-tv-z]{2})/g, 'ə'); let out = '';
    for (let at = 0; at < word.length;) {
      const [, start, vowel] = word.slice(at).match(/^(ngk|mp|nr|nc|ng|ny|[b-df-hj-np-tv-z])?([aiueoə])?/); const step = (start || '').length + (vowel || '').length;
      if (vowel) { out += (start ? LETTER[start] : 'ᨕ') + SIGN[vowel]; at += step; } else at += start && start.length > 1 && !/^n[gy]$/.test(start) ? 1 : Math.max(1, step);
    }
    return out;
  }).filter(Boolean).join(' ');
}
