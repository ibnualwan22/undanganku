# Lentera Ramadhan

Cuts and packs the illustrated Ramadhan sheets into `public/assets/lentera-ramadhan/` and writes `src/lentera-ramadhan-atlas.js`.

```sh
python tools/lentera-ramadhan/gambar.py <folder-of-sheets> <folder-for-pieces> .
```

The cutter builds on `tools/truntum/potong.py` (magenta `#FF00FF` chroma key) and `tools/walasuji/gambar.py` (`clean`, `even`, `seamless`):
- Separates the hanging lantern (`lentera-gantung`) from `tiang-lentera` right at its chain link so it sways gently on the lamp post.
- Creates a vertical `stik` from the bedug mallet for the hanging `kentongan` board in the RSVP section.
- Generates `*-emas.webp` gold-shimmer masks for 20 gilded pieces so passing light can gleam over their filigree.
- Curves the geometric ribbon strip into `ekor.webp`, a seamlessly repeating vertical wave behind the story section.
- Tiles `kain.webp` vertically and `brokat.webp` in both directions seamlessly.
