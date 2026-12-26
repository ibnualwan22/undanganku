// The guests of the kingdom: six people, each in several colours.
// Per person: how it is called and its colours [gown or coat, headscarf]; the first entry is the picture as it was drawn, `asli` its colours on the button.
export const JENIS = {
  bangsawan: { asli: ['#2a4fd0', '#1f3a9a'], nama: 'Bangsawan Muda', warna: [null, ['#b03a44'], ['#3a8060'], ['#7350a8'], ['#c8953a'], ['#4a5068']] },
  putri: { asli: ['#1f7a5c', '#f4ecd6'], nama: 'Putri Berhijab', warna: [null, ['#c06080', '#f2dcd6'], ['#4a6ec4', '#e6e8f4'], ['#8c5cae', '#eee0ec'], ['#c48c3c', '#f6ecd0'], ['#a03a46', '#ecd4b0']] },
  sepuh: { asli: ['#8a1f28', '#6a141c'], nama: 'Bangsawan Sepuh', warna: [null, ['#2f5298'], ['#3c7048'], ['#6c4c80'], ['#94702c'], ['#48484f']] },
  ibunda: { asli: ['#6f8fae', '#f2ebda'], nama: 'Ibu Bangsawan', warna: [null, ['#9c566e', '#f2dcdc'], ['#558866', '#e4ecd6'], ['#b8924e', '#f6ecd0'], ['#6660a0', '#dedef2'], ['#aa5444', '#f0dac0']] },
  ksatria: { asli: ['#c8262e', '#9aa2ae'], nama: 'Ksatria', warna: [null, ['#2f5cc0'], ['#33834f'], ['#e0a632'], ['#7350a8'], ['#4a4f5c']] },
  jelita: { asli: ['#1d8c88', '#136866'], nama: 'Putri Berkepang', warna: [null, ['#c85672'], ['#5678cc'], ['#d49c3e'], ['#8f5eb6'], ['#7d9c4c']] },
};
export const URUT = Object.keys(JENIS);
