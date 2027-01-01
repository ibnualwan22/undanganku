# Gerbang Bulan

Cuts and packs the Gongbi & Shanshui sheets into `public/assets/gerbang-bulan/` and writes `src/gerbang-bulan-atlas.js`.

```sh
python tools/gerbang-bulan/potong.py <folder of sheets> <folder for pieces>
python tools/gerbang-bulan/gambar.py <folder of sheets> <folder of pieces> .
node tools/gerbang-bulan/katalog.cjs http://localhost:4173
```

- `potong.py` separates the Gongbi illustrations from their pure `#0000FF` backdrop while keeping the full-bleed crimson courtyard Moon Gate wall (`bingkai`) edge-to-edge.
- `gambar.py` computes the circular Moon Gate opening and paired-phoenix sliding door bounds (`GERBANG`), aligns the four sections and repeating bark of the plum-blossom story tree (`cerita-*`), wraps `pita.webp` and `kain.webp` seamlessly, crops the demo studio photos, and generates 16 `angin/*.webp` growth-and-wind maps for `src/angin.js`.
