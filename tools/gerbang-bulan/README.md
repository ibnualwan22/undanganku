# Gerbang Bulan

Cuts and packs the painted sheets into `public/assets/gerbang-bulan/` and writes `src/gerbang-bulan-atlas.js`.

```sh
python tools/gerbang-bulan/potong.py <folder of sheets> <folder for pieces>
python tools/gerbang-bulan/gambar.py <folder of sheets> <folder of pieces> .
node tools/gerbang-bulan/katalog.cjs http://localhost:4173   # the pictures for the catalogue
```

Needs numpy, pillow and scipy. The sheets are named after their prompts in `docs/assets.md`: `telaga`, `pintu`, `satuan`, `tembok`, `bulan`, `pohon`, `rumpun`, `teratai`, `lampion`, `murai`, `awan`, `koi`, `sabit`, `pita`, `rangkaian`, `pohon-cerita`, `bebek`, `lambang`, `sutra`, `brokat`, `jembatan`, and the photos `foto-berdua`, `foto-perempuan`, `foto-lelaki`, `foto-tawa`, `foto-teh`, `foto-cangkir`.

What is not obvious:

- The paper is blue, because the flowers are red and pink. Only what lies next to it can be partly paper, so the teal feathers of the birds stay whole; along an edge the colour comes from the drawing just inside it.
- The opening of the wall is measured: `GERBANG` in the atlas is its middle and radius. The same ring of stone is cut out as `cincin` for the portraits, with its foot, which the step covers, drawn on from both sides.
- `gunung.webp` is only a mask: the skyline of `telaga.webp`, so the moon can rise from behind the mountains.
- The story tree is a crown, two branches and a straightened stretch of bark that repeats, so a chapter can be as long as it likes. `POHON` in the atlas says where the trunk stands in the crown.
- `angin/*.webp` are maps for `src/angin.js`, as in `tools/gunungan-biru/`.
