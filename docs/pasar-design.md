# Pasar Malam

> Dalam pengerjaan. Adegan 3D-nya sudah jadi dan belum masuk katalog. Lukisan pengunjung, pedagang, satwa komidi putar, dan latar menunggu gambar dari pengguna (prompt di bawah).

Tamu masuk lewat gerbang saat matahari baru terbenam, naik bianglala sampai seluruh pasar terlihat dari atas, lalu turun dan berjalan di antara kios sampai malam. Teksnya tercetak di karcis kertas.

## Perjalanan tamu

| Slide | Tempat | Yang terjadi |
| --- | --- | --- |
| Sampul | Gerbang, senja | Nama pasangan di papan gerbang, bianglala masih gelap di belakangnya |
| Nyalakan lampunya | | Lampu menyala beruntun dari gerbang sampai ujung pasar |
| Pembuka | Di bawah bianglala | Kabin berputar pelan dan berhenti menunggu tamu |
| Mempelai | Peron | Potret ada di pintu kabin; bianglala maju satu kabin untuk mempelai kedua |
| Akad | Naik | Tamu duduk di kabin; masjid terlihat di kejauhan |
| Hitung mundur | Puncak | Seluruh pasar dari atas |
| Resepsi | Turun | Tenda resepsi di sisi lain lapangan |
| Cerita | Layar tancap | Film tentang mereka berdua |
| Galeri | Komidi putar | Komidi putar maju satu foto di setiap slide |
| Kehadiran | Loket | |
| Ucapan | Lorong lampion | Setiap ucapan menyalakan satu lampion (56 tempat) |
| Hadiah | Kios lempar gelang | |
| Penutup | Ujung lorong | Tamu menoleh, dan bianglala terlihat utuh di atas pasar |

## Cara kerja

- `src/scene-pasar.js` membangun seluruh pasar dari kode dan memakai kamera yang sama dengan [desain 3D lain](immersive-design.md) (`src/scene-engine.js`).
- Selama tamu naik, sudut bianglala dihitung dari letak kamera, jadi kabin selalu tepat di sekitar tamu. Perhentian dengan `gaze` membuat pandangan tetap lurus ke pasar sampai kabinnya ditinggalkan.
- Lampu tidak dihitung satu per satu. Setiap lampu melukis kolam cahaya di satu peta tanah (`poolMap`), dan semua benda membaca peta itu.
- `src/pasar.css` memberi bentuk karcis dan huruf Chango (SIL Open Font License, `chango-OFL.txt`).

## Yang belum

- Mengganti orang-orangan, kuda, dan kios kosong dengan lukisan; menambah masjid, tenda resepsi, pepohonan, dan kampung di kejauhan.
- Musik, *reduced motion*, gambar diam untuk perangkat tanpa WebGL, layar lebar, admin, katalog, dan tes.

## Prompt gambar

Latar magenta dipakai supaya gambarnya mudah dipotong. Gambar nomor 1 menentukan gaya; mulai nomor 2, gambar itu dilampirkan.

**1. Pengunjung, dari depan** (lanskap 3:2, tanpa lampiran)

```text
Flat gouache poster illustration, matte opaque paint with visible dry brush texture, bold simple shapes, no outlines, limited palette of warm red, mustard yellow, cream, teal, deep blue, coral and brown. Warm lamp light from above. Indonesian visitors at a village night fair, seen straight from the front at eye level, full body, walking toward the viewer. Exactly six separate groups in a grid of 3 columns and 2 rows, all people the same scale, feet fully visible: 1) father in a batik shirt with a small child on his shoulders, 2) mother in a wide hijab and long dress holding a girl's hand, 3) two teenage boys sharing a snack, 4) two young women in hijabs and long skirts holding cotton candy, 5) an old man in a sarong and black peci with his wife in a hijab, 6) a young couple, woman in a hijab, holding fair tickets. Modest everyday clothes, small calm faces. Wide empty space between groups, nothing touching or cropped. Plain flat pure magenta #FF00FF background, no ground, no shadows on the background, no text.
```

**2. Pengunjung, dari belakang** (lanskap 3:2, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture, palette, light and scale of people. Indonesian visitors at a village night fair, seen straight from behind at eye level, full body, walking away or looking up at the lights. Exactly six separate groups in a grid of 3 columns and 2 rows, same scale, feet fully visible: 1) mother in a wide hijab with two children, 2) father carrying a sleeping toddler, 3) three friends side by side, one in a hijab, 4) an old couple, man in a sarong and black peci, woman in a hijab, 5) a boy pointing up beside his older sister in a hijab, 6) a young couple, woman in a hijab, holding a balloon. Wide empty space between groups, nothing touching or cropped. Plain flat pure magenta #FF00FF background, no ground, no shadows, no text.
```

**3. Pedagang dan dagangannya** (lanskap 3:2, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture, palette and light. Six Indonesian night fair food and toy sellers, each seen straight from the front, only from the waist up, standing behind a row of their goods. No table, no tent: the goods end in a straight horizontal bottom edge. Grid of 3 columns and 2 rows, same scale, every group equally wide: 1) cotton candy seller in a hijab with a spinning candy machine and bags of coral and cream cotton candy, 2) martabak seller with a large round pan and stacked folded martabak, 3) grilled corn seller with a charcoal grill and rows of corn, 4) shaved ice seller in a hijab with colourful syrup bottles and glass bowls, 5) toy seller with small tin boats, wooden toys and paper pinwheels, 6) fritter seller with a wok and trays of golden fritters. Friendly calm faces, modest clothes and aprons. Wide empty space between groups. Plain flat pure magenta #FF00FF background, no shadows on it, no text.
```

**4. Satwa komidi putar** (lanskap 3:2, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture, palette and light. Six carved and painted wooden carousel animals, each seen exactly from the side, facing right, legs in a gallop pose, with a decorated saddle and no pole and no rider. Grid of 3 columns and 2 rows, same length, nothing cropped: 1) cream horse with a red saddle, 2) teal horse with a mustard saddle, 3) deep blue horse with a coral saddle, 4) brown deer with gold antlers, 5) red and gold rooster, 6) cream elephant with a teal cloth. Folk ornament of simple flowers and leaves on the saddles. Wide empty space between them. Plain flat pure magenta #FF00FF background, no ground, no shadows, no text.
```

**5. Lukisan panel** (lanskap 3:2, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture and palette. Six hand-painted wooden fairground panels like those on old Indonesian travelling carnival rides, each a flat rectangle seen exactly from the front, twice as wide as tall, painted right up to its edges with a thin cream border. Grid of 2 columns and 3 rows: 1) a peacock, 2) two goldfish among waves, 3) a volcano with rice fields and a rising sun, 4) a big bouquet of roses and jasmine, 5) a sailing pinisi ship, 6) a crescent moon and stars above palm trees. Bold symmetrical compositions. Each panel has one main ground colour: red, teal, deep blue, mustard, coral, dark blue. Even gaps between the panels. Plain flat pure magenta #FF00FF background, no shadows, no text.
```

**6. Loket karcis** (potret 4:5, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture, palette and light. The front of a small wooden ticket booth at an Indonesian night fair, seen exactly from the front at eye level. A friendly woman in a mustard hijab sits behind the counter window with rolls of paper tickets, a cash tin and a small desk lamp. Red and cream painted boards, teal window frame, scalloped awning, a little vase with jasmine on the counter. The booth fills most of the picture and is fully visible. Plain flat pure magenta #FF00FF background, no ground, no shadows, no text, blank signs only.
```

**7. Rak hadiah lempar gelang** (persegi 1:1, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture, palette and light. The prize wall of a ring toss game at an Indonesian night fair, seen exactly from the front, filling the whole square picture edge to edge. Four wooden shelves on a dark teal cloth wall, full of prizes: teddy bears, dolls, enamel mugs, thermos flasks, clay piggy banks shaped like roosters, wrapped gifts with ribbons, alarm clocks, glass jars of sweets, bottles standing in rows with coloured rings around their necks. A string of small round bulbs along each shelf. Tidy, rich and warm. No people, no text, no letters, no brand labels.
```

**8. Masjid kampung** (persegi 1:1, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture and palette. A small Indonesian village mosque at dusk with its lights on, seen from the front and slightly from above, as from a high viewpoint. White walls, a teal dome, one slim minaret on the right, a wide front porch with arches glowing in warm yellow light, a few simple shrubs along the wall. Whole building visible with empty space around it. Plain flat pure magenta #FF00FF background, no ground, no sky, no people, no text, no Arabic writing.
```

**9. Tenda resepsi** (lanskap 3:2, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture, palette and light. A large open wedding reception tent on a field at night, seen from the front and slightly from above, as from a high viewpoint. Cream and red draped roof with scalloped edges, strings of warm bulbs, inside a small wedding stage with flower arrangements and two empty chairs, rows of round tables with white cloths in front, janur palm-leaf decorations at both entrance posts. Whole tent visible with empty space around it. Plain flat pure magenta #FF00FF background, no sky, no people, no text.
```

**10. Pepohonan** (lanskap 3:2, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture and palette. Six separate clumps of Indonesian trees at night, dark blue-green leaves with a little warm lamp light on the lower side, each seen exactly from the front with the trunks ending in a straight bottom edge. Grid of 3 columns and 2 rows: 1) one huge banyan tree with hanging roots, 2) a group of four coconut palms of different heights, 3) a group of mango trees, 4) a clump of banana plants, 5) a dense bamboo grove, 6) low mixed bushes with white flowers. Full rounded groups, never a single thin plant. Wide empty space between them. Plain flat pure magenta #FF00FF background, no ground, no text.
```

**11. Kampung di kejauhan** (selebar mungkin, 16:9 atau 21:9, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint, dry brush texture and palette. A very wide distant view of an Indonesian village at dusk, seen from far away at eye level: terraced rice fields, small houses with clay tile roofs and tiny warm lit windows, coconut palms, a small mosque minaret, and behind them two layers of blue mountains and one volcano. Everything sits in a low horizontal band, dark blue-violet with tiny warm lights, hazy toward the mountains. The left and right edges have the same height so the picture can repeat. Above the mountains the sky is plain flat pure magenta #FF00FF, with no clouds, no moon and no stars. No people, no text.
```

**12. Film layar tancap** (potret 2:3, lampirkan gambar 1)

```text
Use the attached picture as the exact style reference: same flat gouache paint and dry brush texture, but in the soft faded colours of an old film: cream, dusty teal, brown and warm orange. Two separate wide pictures stacked one above the other with a thin cream gap, each 3 wide by 2 tall and painted right up to its edges. Both show the same scene: a newlywed Indonesian couple seen from behind, sitting side by side in a ferris wheel cabin with modest space between them, looking at a big full moon over a fair full of lights. In the top picture the bride wears a white hijab and long white dress. In the bottom picture the bride has dark hair in a low bun with jasmine flowers and a long-sleeved white dress. The groom wears a cream suit and a black peci in both. No faces visible, no text.
```
