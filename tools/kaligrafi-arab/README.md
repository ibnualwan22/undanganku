# Kaligrafi Arab

Cuts and packs the black-and-gold Arabic calligraphy sheets into `public/assets/kaligrafi-arab/`, generates `public/assets/katalog/kaligrafi-arab.webp`, and writes `src/kaligrafi-arab-atlas.js`.

```sh
python tools/kaligrafi-arab/potong.py <folder-of-sheets> <folder-for-pieces>
python tools/kaligrafi-arab/gambar.py <folder-of-sheets> <folder-for-pieces> .
```

- `potong.py` removes the pure `#FF00FF` chroma backdrop with warm champagne-gold rim de-fringing so thin 2px gold lines remain clean on dark obsidian (`#101010`), extracting 33 pieces across 7 sheets.
- `gambar.py` slices the RTL vertical magnolia story tree (`pohon-cerita`) into right-aligned segments (`cerita-pucuk`, `cerita-dahan`, `cerita-ruas`, `cerita-akar`) plus a seamless repeating trunk (`cerita-batang`), creates `-garis.webp` and `-waktu.webp` maps tuned for metallic gold ink strokes (`src/batik.js`), packs `marmer.webp`, `mutiara.webp`, `tinta-mask.webp`, crops the 2×2 demo couple photo sheets, and renders `sampul.webp` & `public/assets/katalog/kaligrafi-arab.webp`.
