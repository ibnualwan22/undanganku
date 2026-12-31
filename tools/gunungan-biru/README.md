# Gunungan Biru

Cuts and packs the painted sheets into `public/assets/gunungan-biru/` and writes `src/gunungan-biru-atlas.js`.

```sh
python tools/gunungan-biru/potong.py <folder of sheets> <folder for pieces>
python tools/gunungan-biru/gambar.py <folder of sheets> <folder of pieces> .
node tools/gunungan-biru/katalog.cjs http://localhost:4173   # the pictures for the catalogue
```

Needs numpy, pillow and scipy. The sheets are named after their prompts in `docs/assets.md`: `latar`, `gunungan`, `satuan`, `bingkai`, `pohon`, `rumpun`, `semak`, `kupu`, `sabit`, `pita`, `rangkaian`, `pohon-cerita`, `merak`, `lambang`, `kertas`, `kain`, `danau`, and the photos `foto-berdua`, `foto-salma`, `foto-faris`, `foto-tawa`, `foto-duduk`, `foto-buket`.

What is not obvious:

- `potong.py` looks up every colour along an edge in two scales, blue and gold, by its lightness. That is what takes the pink of the magenta paper out of thin twigs.
- The jambs of the porcelain gate are stretched by 207 pixels, so that the panel with the peacocks fits its opening without being squeezed. `GERBANG` in the atlas holds the opening and where the panel lies.
- The story tree is cut into lengths that all begin and end with the same trunk, at the same place and width. `cerita-batang` is a straightened stretch of its bark that repeats, so a chapter can be as long as it likes.
- `angin/*.webp` are maps for `src/angin.js`: red is when a spot has grown, green how far the wind carries it. Both are the walking distance from the root, inside the plant.
