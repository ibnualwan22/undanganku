# Aset template undangan

## Logo Aksara Invitation

- File proyek: `public/assets/logo.svg` (nama lengkap) dan `public/assets/favicon.svg` (huruf A untuk ikon tab).
- Hurufnya digambar khusus untuk merek ini, seluruhnya vektor, dan tidak memakai font lain. Bentuk A-nya diambil dari *sa* bentuk pasangan di kata "aksara" yang ditulis dengan huruf Jawa: lengkung, palang, dan ayunan di kirinya.
- Beranda dan admin memanggilnya dengan `<use href="/assets/logo.svg#logo"/>`, jadi warnanya mengikuti warna teks di tempatnya.

## Ilustrasi Sunset Bloom

- File proyek: `public/assets/sunset-bloom.webp` (sekitar 470 KB).
- Dibuat menggunakan tool bawaan `image_gen` dengan latar transparan; dikonversi dari PNG ke WebP menggunakan FFmpeg dengan alpha dipertahankan.
- Aset merupakan file bawaan template dan ikut build. Foto/dekorasi milik pasangan tetap dapat diunggah melalui admin ke Cloudinary.
- Prompt final:

> Use case: stylized-concept. Asset type: transparent decorative watercolor botanical illustration for the Sunset Bloom wedding invitation website. Primary request: a joyful lush garden floral spray in terracotta orange, apricot, golden yellow and buttery cream. Include orange cosmos, yellow and peach dahlias, cream garden roses, tiny golden wildflowers and flowing olive green leaves. Fine art hand-painted watercolor and gouache on transparent background with rich warm pigments, elegant detailed botanical wedding stationery. Portrait composition, flowers concentrated in lower left and middle, a few long leafy stems extend upward and outward, organic airy silhouette with transparent gaps. Entire arrangement within frame with generous clear margins, no cropped tips. Celebratory and warm, sophisticated not cartoonish. Actual transparent background; no paper rectangle, no backdrop, no pot or vase, no ribbon, no text or lettering, no border, no shadows, no people. Suitable for mirroring at corners and framing a cream wedding invitation.

## Ilustrasi bunga

- File proyek: `public/assets/floral-watercolor.png`.
- Dibuat dengan tool bawaan `image_gen`, bukan CLI/API fallback.
- Latar transparan asli dipertahankan. Aset disalin ke workspace dari hasil generator; tidak bergantung pada folder gambar hasil generasi.
- Prompt final:

> Use case: stylized-concept. Asset type: decorative botanical illustration for a sophisticated Indonesian wedding invitation website called Floral Reverie. Create a fine-art watercolor floral arrangement isolated on a truly transparent background, portrait composition. An airy asymmetrical bouquet with creamy white garden roses, dusty pale blush peonies, a few tiny ivory blossoms, long flowing sage and olive eucalyptus branches and delicate wispy stems. The arrangement flows diagonally from the lower-left, with graceful tall branches extending upward and toward the right. Generous gaps of transparency between leaves. Subtle hand-painted paper and pigment texture in petals, detailed botanical leaves, soft natural muted colors, refined antique botanical stationery aesthetic. Flowers concentrated in lower left and middle left; avoid a solid dense mass, leave the right edge very airy. Organic silhouettes, entire arrangement in frame with margin, no clipped leaves. No vase, no ribbon, no text, no letters, no border, no shadows, no background color, no mockup, no people. One single exquisite ornamental floral spray, suitable to mirror and rotate around a clean ivory invitation.

## Foto contoh

Foto stok dari Unsplash, disimpan lokal untuk pratinjau:

- `wedding-garden.jpg`: https://images.unsplash.com/photo-1519741497674-611481863552
- `wedding-moment.jpg`: https://images.unsplash.com/photo-1523438885200-e635ba2c371e
- `wedding-details.jpg`: https://images.unsplash.com/photo-1511285560929-80b456fea0bc

Ketentuan sumber: https://unsplash.com/license. Foto-foto ini adalah referensi suasana, tidak menunjukkan identitas Nadine atau Arga. Ganti dengan foto milik pelanggan ketika membuat undangan sungguhan.

## Font

Cormorant Garamond dan DM Sans dari Google Fonts, disimpan sebagai TTF lokal. Berlisensi SIL Open Font License; salinan lisensi berada di `public/assets/fonts/`.

- https://github.com/google/fonts/tree/main/ofl/cormorantgaramond
- https://github.com/google/fonts/tree/main/ofl/dmsans

## Ikon dan musik

Ikon SVG garis sederhana ditulis di dalam proyek. Musik berupa arpeggio original yang disintesis dengan Web Audio; tidak memakai rekaman komersial.
## Potret contoh Monochrome Vows

Dibuat menggunakan tool bawaan image_gen. Kedua orang adalah model fiktif untuk preview, bukan pelanggan atau orang dalam gambar referensi pengguna. PNG sumber dikonversi ke WebP 800 × 1200 dengan FFmpeg; gabungan aset sekitar 96 KB.

- public/assets/monochrome-groom.webp
- public/assets/monochrome-bride.webp

Prompt final pria:

> Use case: photorealistic-natural. Asset type: fictional sample portrait for an Indonesian black and white wedding invitation website, not an actual client. Fine art fashion editorial portrait, vertical 2:3 composition, chest-up, face centered and facing camera with a gentle composed expression, entire head visible with 10 percent headroom, realistic natural skin texture, soft directional studio lighting, rich true black and white photography, seamless light gray background. No text, no letters, no watermark, no frame, no props, no flowers. Subject: a fictional Indonesian man around 28, short neatly styled dark hair, wearing a white formal mandarin-collar wedding shirt.

Prompt final wanita:

> Use case: photorealistic-natural. Asset type: fictional sample portrait for an Indonesian black and white wedding invitation website, not an actual client. Fine art fashion editorial portrait, vertical 2:3 composition, chest-up, face centered and facing camera with a gentle composed expression, entire head visible with 10 percent headroom, realistic natural skin texture, soft directional studio lighting, rich true black and white photography, seamless light gray background. No text, no letters, no watermark, no frame, no props, no flowers. Subject: a fictional Indonesian woman around 27, wearing a neat white hijab and a simple white long sleeve wedding blouse.

## Adegan Karpet Sadu dan Tirai Maroon

Bangunan, karpet, tirai, lampu, dan ornamen dibuat dari kode di `src/scene-*.js`; tidak ada model 3D atau tekstur pihak ketiga. Motif karpet disusun sendiri dari bentuk geometris tenun Sadu. Gambar di `public/assets/scenes/` dihasilkan dari adegan yang sama lewat `tools/scene/`. Potret contoh memakai model fiktif Monochrome Vows.

- Three.js 0.188.0, lisensi MIT (`public/assets/vendor/THREE-LICENSE.txt`): https://github.com/mrdoob/three.js
- Font dari Google Fonts, berlisensi SIL Open Font License, dipotong ke huruf yang diperlukan dan disimpan sebagai WOFF2: Kufam, Alegreya Sans, Aref Ruqaa, Lalezar, Rakkas, dan Amiri. `aksara-sans-*.woff2` adalah potongan IBM Plex Sans Arabic yang dinamai ulang, karena lisensinya melindungi nama "Plex" untuk versi yang diubah. Salinan lisensi ada di `public/assets/fonts/`.

## Taman Melati

Sembilan lukisan cat air dibuat pengguna dengan aplikasi AI pembuat gambar dari prompt di bawah, lalu dipotong dengan `tools/taman/cut.py` menjadi 28 komponen, gebyok beserta dua daun pintu, dan latar taman (`public/assets/taman/`, sekitar 1,2 MB). Lukisan aslinya disimpan pengguna, tidak di repo. Sebelum menjual undangan, pastikan aplikasi yang dipakai mengizinkan penggunaan komersial. Bayangan daun, dinding kapur, lantai, dan benang ronce dibuat dari kode.

Font judul: IM Fell Great Primer Italic oleh Igino Marini, SIL Open Font License (`public/assets/fonts/imfell-OFL.txt`).

1. **Bunga utama (persegi)**

   > Hand-painted botanical watercolor with fine pencil outlines, like a vintage herbarium plate. Soft light from the upper left. Palette: ivory white, butter yellow, dusty pink, sage and deep green. Six separate flower heads in two rows: two white frangipani with yellow centers, two white moth orchids, one yellow champaca, one dusty pink rose. Flower heads only, no stems, no leaves. Each one complete, not cropped, not touching another, with wide empty space around it. Background: one flat solid pure blue (#0047FF), no gradient, no texture, no shadows on it. No blue in the flowers. No text, no border. Square image, high resolution.

2. **Melati kecil dan kelopak (persegi)**

   > Same painting style, light and palette as the first image. Ten small separate items in neat rows: three open white jasmine sambac flowers seen from different angles, three closed jasmine buds, two loose jasmine petals, two loose frangipani petals. Each one complete, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no shadows, no gradient. No text. Square image, high resolution.

3. **Daun dan tangkai (persegi)**

   > Same painting style, light and palette as the first image. Six separate items: two long gently curved stems with leaves along them, one thin jasmine vine with small leaves, one fern frond, two large single tropical leaves. No flowers. Every stem starts at the bottom and grows upward. Each one complete, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no shadows, no gradient. No text. Square image, high resolution.

4. **Ronce melati (tegak 3:4)**

   > Same painting style, light and palette as the first image. Three separate Javanese wedding jasmine garlands (ronce melati), short, medium and long, each hanging perfectly straight down. Strings of white jasmine buds, ending in a small tassel with one red rosebud and yellow champaca. Each one complete, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no shadows, no gradient. No text. Portrait 3:4, high resolution.

5. **Gebyok, pintu tertutup (tegak 9:16)**

   > Same painting style and light as the first image. A Javanese gebyok, a carved teak wood wall with one closed double door in the center, rich floral relief carving, warm brown wood with subtle worn gold. Exact front view, perfectly symmetrical, flat, no perspective. The whole gebyok is visible and not cropped. Flat solid pure blue background (#0047FF) around it, no floor, no shadows. No people, no text. Portrait 9:16, high resolution.

6. **Gebyok, pintu terbuka (langsung setelah gambar 5)**

   > Edit the previous image. Remove only the two door panels and fill the empty doorway with the same flat solid pure blue (#0047FF). Keep every other part of the gebyok exactly the same: same size, same position, same carving, same colors.

7. **Taman latar belakang (tegak 9:16)**

   > Same painting style and palette as the first image. A quiet tropical Javanese garden in early morning mist: a small open joglo pavilion in the middle distance, a stone path leading to it from the bottom center, a still pond, tall pale trees on both sides. Soft, faded, low contrast. The upper center is light and calm, with empty space for text. The painting fills the whole image. No people, no animals, no large flowers in the foreground, no text. Portrait 9:16, high resolution.

8. **Semak bagian depan (persegi)**

   > Same painting style, light and palette as the first image. Three separate garden plants: one wide low jasmine shrub with small white flowers, one tall cluster of banana leaves and ferns, one small frangipani tree in a clay pot. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no ground, no shadows, no gradient. No text. Square image, high resolution.

9. **Kupu-kupu (persegi)**

   > Same painting style and light as the first image. Three separate butterflies seen from directly above, wings fully open and symmetrical, bodies pointing straight up. Colors: cream, soft brown and dusty pink. Each one complete, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no shadows, no gradient. No text. Square image, high resolution.

## Hanami

Sepuluh lukisan dibuat pengguna dengan aplikasi AI pembuat gambar dari prompt di bawah, lalu dipotong dengan `tools/hanami/cut.py` menjadi bunga, ranting, tanaman, benda, rumah teh, dan tiga latar (`public/assets/hanami/`, sekitar 1,8 MB; tamu mengunduh latar sore dan malam setelah halaman tampil). Lukisan aslinya disimpan pengguna, tidak di repo. Sebelum menjual undangan, pastikan aplikasi yang dipakai mengizinkan penggunaan komersial.

Hasilnya bergaya cat air bergaris tinta. Untuk gaya itu, kalimat pertama prompt 1 diganti dengan `Hand-painted Japanese watercolor with fine ink outlines.`

Pintu kertas, langit, matahari, bulan, pasir, kertas sobek, gulungan, tirai noren, amplop, bingkai kayu, cap inisial, dan benang bangau dibuat dari kode.

Font dari Google Fonts, berlisensi SIL Open Font License, dipotong ke huruf yang diperlukan: Shippori Mincho B1 (`shippori-OFL.txt`) dan Zen Kaku Gothic New (`zenkakugothic-OFL.txt`), keduanya di `public/assets/fonts/`.

1. **Bunga sakura (persegi)**

   > Japanese woodblock print in the style of early 20th century shin-hanga prints: fine dark ink outlines, flat layered colors with soft gradients, subtle washi paper grain. Soft light from the upper left. Palette: pale cherry pink, rice-paper cream, vermilion red, moss green, warm brown, ink black. Six separate items in two rows: two full round clusters of cherry blossoms, two single large cherry blossoms seen from the front, one single blossom seen from the side, one cluster of pink buds just opening. Flowers only, no branches, no leaves. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no texture, no shadows. No blue in the flowers. No text, no border. Square image, high resolution.

2. **Bunga kecil dan kelopak (persegi)**

   > Same style, light and palette as the first image. Twelve small separate items in neat rows: four small single cherry blossoms seen from different angles, three closed pink buds on short stalks, five loose cherry petals in different poses. Each one complete, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no shadows, no gradient. No blue in the items. No text. Square image, high resolution.

3. **Ranting sakura (persegi)**

   > Same style, light and palette as the first image. Four separate cherry branches with blossoms, buds and a few small bronze leaves: one long branch growing from left to right, one long weeping branch hanging straight down, one branch growing up from the bottom and curving to the right, one short twig growing upward. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no shadows, no gradient. No blue in the branches. No text. Square image, high resolution.

4. **Tanaman taman (persegi)**

   > Same style, light and palette as the first image. Six separate Japanese garden plants seen from the front at eye level: one round clipped azalea bush with pink flowers, one low garden pine with cloud-shaped branches, one clump of thin bamboo with leaves, one group of moss-covered rocks with grass, one large fern, one clump of iris leaves with two white irises. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no ground, no shadows, no gradient. No blue in the plants. No text. Square image, high resolution.

5. **Depan rumah teh (tegak 9:16)**

   > Same style, light and palette as the first image. The front of an old Japanese wooden tea house: dark wooden posts, cream plaster walls, a low gray tiled roof, one wooden step. In the center, one tall wide open doorway, about half the width of the house, filled completely with the same flat solid pure blue (#0047FF). No doors, no curtains, no lanterns, no signs. Exact front view, perfectly symmetrical, flat, no perspective. The whole house front is visible and not cropped. Flat solid pure blue background (#0047FF) around it, no ground, no shadows. No people, no text. Portrait 9:16, high resolution.

6. **Jalan sakura, pagi (tegak 9:16)**

   > Same style and palette as the first image. A Japanese garden in early morning mist: a stone path from the bottom center, tall cherry trees in full bloom on both sides, fallen petals on the path, a low bamboo fence, one pale snow-capped mountain far away. Soft, low contrast. The upper center is light and calm, with empty space for text. The picture fills the whole image. No people, no animals, no torii gate, no temple, no shrine, no pagoda, no text. Portrait 9:16, high resolution.

7. **Jembatan merah, sore (tegak 9:16)**

   > Same style and palette as the first image. The same garden in golden late afternoon: a red arched wooden bridge over a still pond in the middle distance, cherry trees on both banks, petals floating on the water, soft peach sky. Low contrast. The upper center is light and calm, with empty space for text. The picture fills the whole image. No people, no animals, no torii gate, no temple, no shrine, no pagoda, no text. Portrait 9:16, high resolution.

8. **Rumah teh, malam (tegak 9:16)**

   > Same style as the first image. The same garden at night: a small wooden tea house in the middle distance with warm light behind its paper windows, softly glowing cherry trees on both sides, small stone lanterns along a path that leads from the bottom center, deep indigo sky with a pale full moon and a few stars. The upper center is dark and calm, with empty space for text. The picture fills the whole image. No people, no animals, no torii gate, no temple, no shrine, no pagoda, no text. Portrait 9:16, high resolution.

9. **Lentera dan payung (persegi)**

   > Same style, light and palette as the first image. Five separate items: one round red paper lantern, one tall cream paper lantern, one gray stone garden lantern, one open vermilion Japanese paper umbrella seen exactly from above as a perfect circle, one open folding fan with a simple cherry blossom pattern. Lanterns are not lit. No writing or symbols on any item. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no shadows, no gradient. No blue in the items. No text. Square image, high resolution.

10. **Bangau kertas dan koi (persegi)**

   > Same style, light and palette as the first image. Six separate items: three origami paper cranes seen from the side, one pink, one cream, one vermilion; three koi fish seen from directly above, bodies straight, heads pointing straight up, white with orange-red patches. Each one complete, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no water, no shadows, no gradient. No blue in the items. No text. Square image, high resolution.

## Sungai Nil

Sepuluh lukisan dibuat pengguna dengan aplikasi AI pembuat gambar dari prompt di bawah, lalu dipotong dengan `tools/nil/cut.py` menjadi teratai, papirus, kurma, perahu, burung, lampion, dan tiga latar (`public/assets/nil/`, sekitar 1,8 MB; tamu mengunduh latar senja dan malam setelah halaman tampil). Lukisan aslinya disimpan pengguna, tidak di repo. Sebelum menjual undangan, pastikan aplikasi yang dipakai mengizinkan penggunaan komersial.

Kain layar, tongkat kayu, bingkai cincin nama, jendela kisi, pita teratai, ubin hitung mundur, tali, serta riak dan pantulan air dibuat dari kode.

Font dari Google Fonts, berlisensi SIL Open Font License, dipotong ke huruf yang diperlukan dan disimpan di `public/assets/fonts/`:

- **Nil Pahat** (`nil-pahat.woff2`) adalah Metamorphous dengan bentuk huruf "u" yang diganti, karena aslinya terbaca seperti "v". Namanya diubah karena nama aslinya dilindungi lisensi (`metamorphous-OFL.txt`).
- **Quattrocento** untuk teks (`quattrocento-OFL.txt`).
- Tanda hieroglif di `src/nil-glyphs.js` diambil dari Noto Sans Egyptian Hieroglyphs (`noto-hieroglyphs-OFL.txt`).

1. **Teratai (persegi)**

   > Hand-painted watercolor and gouache with fine sepia ink outlines, like a page from an old Nile travel sketchbook. Warm soft light from the upper left. Palette: papyrus gold, warm sand, reed green, soft lotus pink, ivory white, terracotta. Six separate items in two rows: one fully open pink water lily seen from the front, one fully open white water lily seen from the front, one half-open pink water lily, one closed pink bud on a short stem, one round floating lily leaf seen at a low angle, one group of three overlapping lily leaves seen at a low angle. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no water, no gradient, no shadows. No blue or turquoise in the items. No text, no border. Square image, high resolution.

2. **Papirus dan alang-alang (persegi)**

   > Same style, light and palette as the first image. Five separate items: one tall single papyrus stem with a full feathery round head, one tall single papyrus stem leaning to the right, one dense clump of seven papyrus stems of different heights, one dense low clump of green river reeds, one clump of cattails. Stems grow straight up from the bottom. Each one complete from base to tip, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no water, no ground, no gradient, no shadows. No blue or turquoise in the plants. No text. Square image, high resolution.

3. **Kurma dan tanaman tepi sungai (persegi)**

   > Same style, light and palette as the first image. Six separate plants seen from the front at eye level: one tall date palm with hanging clusters of dates, one shorter date palm leaning slightly to the left, one group of two young palms growing together, one long palm frond curving to the right, one flowering pink oleander bush, one acacia branch with small yellow flowers growing from left to right. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no ground, no gradient, no shadows. No blue or turquoise in the plants. No text. Square image, high resolution.

4. **Lembar papirus kosong (tegak 9:16)**

   > Same style and light as the first image. One blank sheet of ancient papyrus paper, tall portrait shape, light golden color, visible woven horizontal and vertical fibers, slightly frayed uneven edges, a little darker near the edges, light and clean in the middle. Exact front view, perfectly flat, not rolled, not tilted. The whole sheet is visible and not cropped. Completely empty: no writing, no drawings, no symbols. Flat solid pure blue background (#0047FF) around it, no gradient, no shadows. Portrait 9:16, high resolution.

5. **Perahu (persegi)**

   > Same style, light and palette as the first image. Three separate items: one traditional Nile felucca seen exactly from the side, sailing to the right, with one tall triangular ivory sail; the same felucca seen from the side with its sail rolled up; and the empty front end of a wooden boat as seen by a passenger sitting inside it, the pointed bow in the center pointing away and upward, symmetrical, with two short wooden sides and a coil of rope. No people, no water. Each one complete, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue or turquoise in the items. No text. Square image, high resolution.

6. **Sungai pagi (tegak 9:16)**

   > Same style as the first image. The Nile river in soft early morning light, seen from a small boat: calm pale green water from the bottom center into the distance, papyrus and palm groves on both banks, light mist, pale gold sky. The horizon is a little below the middle of the picture. Soft, low contrast. The upper center is light and calm open sky, with empty space for text. The picture fills the whole image. No people, no boats, no animals, no text, no symbols. Portrait 9:16, high resolution.

7. **Piramida saat matahari terbenam (tegak 9:16)**

   > Same style as the first image. The Nile river at sunset, seen from a small boat: golden reflections on calm water from the bottom center into the distance, three pyramids far away beyond the desert bank, date palms on both sides, warm apricot and terracotta sky with a low sun. The horizon is a little below the middle of the picture, at the same height as in the previous picture. Low contrast. The upper center is light and calm, with empty space for text. The picture fills the whole image. No people, no boats, no animals, no text, no symbols. Portrait 9:16, high resolution.

8. **Kairo lama, malam (tegak 9:16)**

   > Same style as the first image. The riverside of old Cairo at night, seen from a small boat: dark calm water from the bottom center leading to wide stone steps in the middle distance, old sand-colored houses with carved wooden lattice bay windows on both sides, warm light in the windows and golden reflections on the water, deep indigo sky with many stars and a thin crescent moon. The horizon is a little below the middle of the picture, at the same height as in the previous picture. The upper center is dark and calm, with empty space for text. The picture fills the whole image. No people, no boats, no animals, no hanging lanterns, no text, no symbols. Portrait 9:16, high resolution.

9. **Lampion fanus (persegi)**

   > Same style, light and palette as the first image. Five separate items: three different traditional Egyptian fanous lanterns made of pierced brass with colored glass panels in amber, ruby red and green, each with a ring on top for hanging; one small clay oil lamp without a flame; one small letter rolled up and tied with a terracotta ribbon. The lanterns are not lit. No writing or symbols on any item. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue or turquoise in the items. No text. Square image, high resolution.

10. **Burung (persegi)**

   > Same style, light and palette as the first image. Five separate items: the same white egret flying to the right seen from the side, once with wings raised high and once with wings lowered; the same hoopoe bird with an orange crest and black and white wings flying to the right seen from the side, once with wings raised high and once with wings lowered; one hoopoe standing, seen from the side, with its crest open. Nothing in their beaks. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no ground, no gradient, no shadows. No blue or turquoise in the birds. No text. Square image, high resolution.

## Kelir

Lima belas gambar dibuat pengguna dengan aplikasi AI pembuat gambar dari prompt di bawah, lalu dipotong dengan `tools/kelir/cut.py` menjadi badan dan lengan wayang, gunungan, gong, bonang, lampu blencong, lontar, melati, bingkai, tiga latar, panggung, awan, rangkaian bunga, satwa, dan kereta (`public/assets/kelir/`, sekitar 2,3 MB). Gambar aslinya disimpan pengguna, tidak di repo. Sebelum menjual undangan, pastikan aplikasi yang dipakai mengizinkan penggunaan komersial.

Yang diubah saat memotong: garis tebal di atas bibir Shinta menjadi bibir, mahkota Shinta menjadi jamang rendah karena aslinya sama dengan mahkota Rama, tongkat yang menutupi pintu gunungan dihapus, dan bulan dipisahkan dari gambar gunung supaya bisa terbit di belakang tokoh. Sayap Garuda, sayap burung, dan roda kereta dipisahkan dari badannya supaya bisa bergerak, dan dari tiang panggung diambil satu petak yang bisa diulang.

Kelapa, bambu, pisang, padi, kertas bertepi awan, dan kain kelir dibuat dari kode (`tools/kelir/kertas.py`).

- **Kelir** (`kelir.woff2`) untuk judul digambar khusus untuk proyek ini (`tools/kelir/bentuk.py`); bukan turunan font lain. Isinya huruf Latin tanpa tanda aksen dan sedikit tanda baca. Angka dan tanda lain memakai Quattrocento.
- **Quattrocento** untuk teks (`quattrocento-OFL.txt`).

1. **Tokoh pria (tegak 9:16)**

   > Authentic Javanese wayang kulit leather shadow puppet, finely carved and perforated buffalo hide, in the classic Surakarta style. Only a few colors: ivory, antique gold, sogan brown and dark brown. One refined noble male knight: very slender body, exact flat side profile facing right, head slightly bowed, long narrow eye, thin pointed nose. [He wears a tall ornate crown with a garuda ornament at the back of the head.] Batik cloth around the waist, bracelets. Both long thin arms hang down, held clearly away from the body so they do not overlap it. Hundreds of fine cut-out holes through which the background is visible. The whole puppet is visible from crown to feet, not cropped. No control rods. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the puppet. No text. Portrait 9:16, high resolution.

2. **Tokoh wanita, Shinta (tegak 9:16)**

   > Same wayang kulit style, carving and colors as the first image. One refined noble female puppet, Dewi Shinta: slender body, exact flat side profile facing left, head gently bowed, long narrow eye, thin pointed nose, golden diadem, long dark hair falling down her back. She wears a covered bodice with a long decorated shawl and a long batik skirt with a trailing end. Both long thin arms hang down, held clearly away from the body so they do not overlap it. Fine cut-out holes through which the background is visible. The whole puppet is visible from head to feet, not cropped. No control rods. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the puppet. No text. Portrait 9:16, high resolution.

3. **Bagian tokoh pria (persegi)**

   > The same male puppet as in the first image, taken apart into separate pieces for animation, same style, colors and size. Five separate pieces: the complete body with head and legs but without any arms; two upper arms; two forearms with hands, one hand with fingers pointing down, one hand with the thumb raised politely. Each arm piece is straight and vertical, with a small round joint at each end. Each one complete, not cropped, not touching another, wide empty space around it. No control rods. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the pieces. No text. Square image, high resolution.

4. **Bagian tokoh wanita (persegi)**

   > The same female puppet as in the second image, taken apart into separate pieces for animation, same style, colors and size. Five separate pieces: the complete body with head, bodice, shawl and skirt but without any arms; two upper arms; two forearms with hands, one hand with fingers pointing down, one hand gently raised. Each arm piece is straight and vertical, with a small round joint at each end. Each one complete, not cropped, not touching another, wide empty space around it. No control rods. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the pieces. No text. Square image, high resolution.

5. **Gunungan (tegak 9:16)**

   > Same wayang kulit style, carving and colors as the first image. One Javanese gunungan (kayon), tall pointed leaf shape, perfectly symmetrical, exact front view: a tree of life with many branches and leaves, two small birds, and a small Javanese joglo house with closed doors and steps at the bottom. No giants, no faces, no monsters, no human figures. Very fine cut-out holes through which the background is visible. One straight handle at the bottom. The whole piece is visible, not cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the piece. No text. Portrait 9:16, high resolution.

6. **Ukiran sudut dan hiasan (persegi)**

   > Same carved leather style and colors as the first image. Five separate ornaments made of Javanese curling leaves and vines: one large corner ornament for the bottom left corner, one long horizontal border strip, one small symmetrical crest, one empty upright oval frame, one single golden leaf. No animals, no faces. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the ornaments. No text. Square image, high resolution.

7. **Benda pertunjukan (persegi)**

   > Same style and colors as the first image. Five separate items seen from the front: one hanging brass oil lamp for a shadow play (blencong), not lit; one large bronze gong hanging in a carved wooden stand; one pair of small bronze gamelan kettles on a carved wooden frame; one hanging string of white jasmine buds; one small rolled palm-leaf letter tied with a brown ribbon. No writing, no faces, no figures on any item. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the items. No text. Square image, high resolution.

8. **Pendopo, malam (tegak 9:16)**

   > Layered paper-cut landscape in warm sogan brown, dark brown, ivory and antique gold, fine paper texture, soft depth between the layers. A Javanese village at night: one open joglo pavilion with warm lamp light in the middle distance, coconut palms and banana trees on both sides, a path leading from the bottom center, deep brown sky with small stars. The horizon is a little below the middle. The upper center is dark and calm, with empty space for text. The picture fills the whole image. No people, no animals, no temples, no clouds, no text. Portrait 9:16, high resolution.

9. **Gunung, tengah malam (tegak 9:16)**

   > Same layered paper-cut style, colors and horizon height as the previous picture. One large quiet volcano under a big pale full moon, misty forest hills in several layers, a calm river from the bottom center into the distance, bamboo on both sides. Deep brown and muted gold. The upper center is calm, with empty space for text. The picture fills the whole image. No people, no animals, no buildings, no clouds, no text. Portrait 9:16, high resolution.

10. **Sawah, fajar (tegak 9:16)**

   > Same layered paper-cut style and horizon height as the previous picture. Terraced rice fields at sunrise with two distant mountains, a low warm sun, a path from the bottom center, coconut palms on both sides. Light ivory, soft peach and warm brown. The upper center is light and calm, with empty space for text. The picture fills the whole image. No people, no animals, no buildings, no clouds, no text. Portrait 9:16, high resolution.

11. **Bingkai panggung (tegak 9:16)**

   > One grand carved wooden stage frame for a Javanese shadow play, exact front view, perfectly symmetrical. Two slim carved pillars at the far left and far right, and a wide carved arch of curling Javanese leaves across the top. Dark sogan wood with antique gold details, and gathered deep maroon cloth with gold fringe draped under the arch. Everything inside the frame is completely empty and shows only the background color. The whole frame is visible, not cropped. No puppets, no people, no faces, no animals. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the frame. No text. Portrait 9:16, high resolution.

12. **Awan satuan (persegi)**

   > Five separate paper-cut clouds in Javanese mega mendung batik style, each with a clearly different shape: one large wide cloud, one tall billowing cloud, one small round cloud, one long thin cloud with a trailing tail, and one group of two overlapping clouds. Each cloud is made of four or five stacked paper layers, ivory on the outside turning to warm gold and sogan brown in the center, with smooth clean curves, elegant spiral curls and a thin gold line on every edge. Crisp and elegant, not fluffy, not realistic. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the clouds. No text. Square image, high resolution.

13. **Lautan awan (mendatar 16:9)**

   > Three separate long horizontal banks of clouds, same paper-cut mega mendung style as the previous picture, placed one above another with wide empty space between them. The top bank is light ivory, the middle bank is warm gold, the bottom bank is dark sogan brown. Each bank spans almost the full width, with a rich wavy top edge full of spiral curls and a flat straight bottom edge. Each has a different outline. A thin gold line on every paper edge. Each one complete, not cropped, not touching another. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the clouds. No text. Landscape 16:9, high resolution.

14. **Rangkaian bunga dan daun (persegi)**

   > Four separate dense plant arrangements in the same layered paper-cut style, thin gold edges: one large lush group for a bottom left corner with banana leaves, ferns, lotus flowers and buds; one large lush group for a bottom right corner with a different arrangement of palm leaves, roses, champaca and jasmine; one low wide group of lotus flowers and leaves; one single open lotus flower. In each group the leaves and flowers overlap closely with no gaps. Ivory, antique gold, sogan brown, muted maroon petals and a little muted olive green. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the plants. No text. Square image, high resolution.

15. **Satwa dan kereta kencana (persegi)**

   > Five separate figures in finely carved wayang kulit leather, exact side view, same style and colors as the first wayang picture: one golden deer standing and facing right; one majestic mythical bird with wide open wings and a long tail, flying to the right; one peacock with a long folded tail facing left; one small songbird in flight; one golden royal carriage with a carved roof, pulled by one white horse, facing right, no people in it. Fine cut-out holes, thin golden outlines. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the figures. No text. Square image, high resolution.

## Kampung Hajatan

Tujuh belas gambar dibuat pengguna dengan aplikasi AI pembuat gambar dari prompt di bawah, lalu dipotong dengan `tools/kampung/potong.py` menjadi enam tokoh (empat arah), petugas dan penjual, bangunan, perabot, tanaman, satwa, dan motif tanah (`public/assets/kampung/`, sekitar 1,6 MB, ditambah gambar katalog). Alat itu juga menyamakan ukuran pixelnya dan membuat topeng baju, supaya satu tokoh bisa berganti enam warna. Gambar aslinya disimpan pengguna, tidak di repo. Sebelum menjual undangan, pastikan aplikasi yang dipakai mengizinkan penggunaan komersial.

- **Jersey 10** dan **Jersey 15** untuk semua teks (`jersey-OFL.txt`).
- Musik bawaan (saron dan rebana) dan bunyi kecilnya dibuat dari kode (`src/kampung.js`, `src/peta-suara.js`).

Tokoh nomor 3 sampai 6 dibuat dengan melampirkan gambar nomor 1 dan menambahkan kalimat ini di awal promptnya:

> Use the attached picture as the exact reference for style, body shape, head size and pixel size. Same chibi proportions as the attached man: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs, about two and a half heads tall. Not tall, not slim, not realistic.

1. **Pria berbatik (persegi)**

   > Highly detailed 16-bit style pixel art for a mobile adventure game, crisp square pixels, no blur, rich shading, warm late-afternoon light from the upper left, thin dark plum-brown outlines, camera looking slightly down from the front. Sprite sheet of ONE character: a friendly young Javanese man, black peci cap, long-sleeved brown sogan batik shirt with a clear parang pattern, dark trousers, brown sandals. Cute proportions, head about one third of the height. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen from behind. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Arms slightly away from the body. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows, no grid lines. No blue in the character. No text. Square image, high resolution.

2. **Wanita berkebaya (persegi)**

   > Use the attached picture as the exact reference for style, body shape, head size and pixel size. Same chibi proportions as the attached man: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs, about two and a half heads tall. Not tall, not slim, not realistic. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark plum-brown outlines, warm light from the upper left. Sprite sheet of ONE character: a friendly young Javanese Muslim woman, peach hijab covering her hair and neck, loose modest long-sleeved rose kebaya with small flower pattern and a gold brooch, long brown batik jarik skirt, simple sandals. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows, no grid lines. No blue in the character. No text. Square image, high resolution.

3. **Bapak berbeskap (persegi)**

   > Same pixel art style, pixel size, proportions, light and 3 by 3 sprite sheet layout as the first picture, but a different character: a kind middle-aged Javanese man with a thin moustache, brown batik blangkon headdress, black beskap jacket with gold buttons, red and gold waist sash, long brown batik jarik with kawung pattern, black slippers. Exactly nine full-body figures. Row 1 front, row 2 side facing right, row 3 behind. Column 1 standing, column 2 left foot forward, column 3 right foot forward. Same size in every cell, wide empty space between figures, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows, no grid lines. No blue in the character. No text. Square image, high resolution.

4. **Ibu bergamis (persegi)**

   > Same pixel art style, pixel size, proportions, light and 3 by 3 sprite sheet layout as the first picture, but a different character: a cheerful Indonesian Muslim woman in a loose olive green gamis dress down to the ankles, wide cream hijab covering the chest, small brown handbag, simple shoes. Exactly nine full-body figures. Row 1 front, row 2 side facing right, row 3 behind. Column 1 standing, column 2 left foot forward, column 3 right foot forward. Same size in every cell, wide empty space between figures, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows, no grid lines. No blue in the character. No text. Square image, high resolution.

5. **Mempelai dan panitia (mendatar 16:9)**

   > Same pixel art style, pixel size, proportions and light as the first picture. Six different full-body characters standing in one row, all seen from the front, feet on the same line: a Javanese groom in ivory beskap with gold trim, blangkon, jasmine necklace and batik jarik; a Javanese Muslim bride in ivory kebaya and ivory hijab, golden crown with trembling gold flowers, long jasmine garland over one shoulder, batik jarik; a female wedding receptionist in green kebaya and gold hijab holding a small tray of gifts; a male wedding receptionist in maroon beskap and blangkon, hands folded politely; an elderly Muslim marriage official with white beard, glasses, black peci, white koko shirt and sarong, holding a book; a smiling village woman in purple hijab and cooking apron holding a steaming pot. Wide empty space between them, nothing touching, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the characters. No text. Landscape 16:9, high resolution.

6. **Grup rebana, penjual, dan anak-anak (mendatar 16:9)**

   > Same pixel art style, pixel size, proportions and light as the first picture. Eight separate full-body characters, seen from the front, in two rows. Top row: three Muslim men in white koko shirts, green sarongs and white caps sitting cross-legged, each playing a round rebana frame drum; one male singer in the same clothes standing with a microphone. Bottom row: a meatball soup seller with a small towel on his shoulder; a female iced dawet seller in an orange hijab; a playful little boy in a white cap; a playful little girl in a pink hijab. Wide empty space between them, nothing touching, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the characters. No text. Landscape 16:9, high resolution.

7. **Pelaminan joglo (persegi)**

   > Same pixel art style, pixel size and light as the first picture, same camera looking slightly down from the front. One grand open Javanese joglo pavilion used as a wedding stage: tall layered terracotta joglo roof, carved teak pillars with gold details, a richly carved gebyok wall inside, two red and gold royal chairs, hanging jasmine garlands, large flower arrangements, a kembar mayang on each side, a low stone platform with three steps in front and a red carpet on the steps. Highly detailed. Empty, no people. Complete, not cropped, straight front view, symmetrical. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the building. No text. Square image, high resolution.

8. **Masjid kampung (persegi)**

   > Same pixel art style, pixel size, light and camera as the previous picture. One small traditional Javanese village mosque: three-tiered pyramid roof with terracotta tiles and a golden ornament on top, cream walls, green carved wooden doors and windows, an open front porch with wooden pillars, a large bedug drum on the porch, woven mats, stone steps, flower pots. Highly detailed. Empty, no people. Complete, not cropped, straight front view. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the building. No text, no writing. Square image, high resolution.

9. **Gapura janur dan umbul-umbul (persegi)**

   > Same pixel art style, pixel size, light and camera as the previous picture. Four separate objects: one wide Javanese wedding gate of carved wood and bamboo that people can walk through, decorated with woven yellow-green young coconut leaves, banana plants with fruit, sugar cane and flowers, with one blank wooden name board on top; one tall curved penjor bamboo pole with hanging janur; one tall narrow festive banner flag in maroon and gold; one blank wooden notice board on two legs with a small roof and flowers. Highly detailed. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the objects. No text. Square image, high resolution.

10. **Meja tamu, stan galeri, meja kado (persegi)**

   > Same pixel art style, pixel size, light and camera as the previous picture. Four separate objects: one long wedding reception table with batik cloth, a large open guest book, a pen, flowers and a small bowl of souvenirs; one wide wooden photo gallery stand with a small tiled roof, string lights, flowers and six empty picture frames with plain cream inside; one table with a pile of wrapped gifts and a carved wooden envelope box; one garden path sign with three small wooden story boards decorated with flowers, plain cream inside. Highly detailed. No people, no photos. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the objects. No text. Square image, high resolution.

11. **Panggung rebana, gubukan, pohon ucapan (persegi)**

   > Same pixel art style, pixel size, light and camera as the previous picture. Four separate objects: one low wooden music stage with a green and gold cloth backdrop, carpet and two loudspeakers, empty; one wooden meatball soup stall with a striped red and cream awning, a steaming pot and bowls; one wooden iced dawet stall with a striped green and cream awning, clay jars and glasses; one large old shady tree with many small blank cream paper notes hanging on strings from its branches and a round stone bench around the trunk. Highly detailed. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the objects. No text. Square image, high resolution.

12. **Rumah dan tanaman (persegi)**

   > Same pixel art style, pixel size, light and camera as the previous picture. Eight separate objects: one Javanese limasan village house with terracotta roof and wooden walls; one smaller village house with woven bamboo walls and a kitchen chimney; one tall coconut palm; one banana plant group; one bamboo clump; one round mango tree; one flowering bush in red and white; one straight section of low bamboo fence. Highly detailed. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the objects. No text. Square image, high resolution.

13. **Perabot, kendaraan, hewan (persegi)**

   > Same pixel art style, pixel size, light and camera as the previous picture. Ten separate objects: one round guest table with cream cloth, flowers and drinks; one wedding chair with a gold ribbon seen from the front; the same chair seen from behind; one colorful Indonesian becak pedicab; one parked motorbike; one old stone well; one tall garden lamp post; one brown hen; one small orange cat sitting; one white duck. Highly detailed. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the objects. No text. Square image, high resolution.

14. **Motif tanah (persegi)**

   > Same pixel art style, pixel size and colors as the previous pictures. Six ground textures seen straight from above, arranged as six equal squares in 3 columns and 2 rows, separated by white lines: short green grass with tiny flowers; warm packed earth with a few small stones; old stone paving with grass in the gaps; red brick village path; flooded rice field with neat rows of young rice plants; red wedding carpet with gold border pattern. Each texture fills its whole square evenly from edge to edge, no objects, no shadows, no perspective, even light, suitable for seamless tiling. No text. Square image, high resolution.

15. **Pria tanpa peci (persegi)**

   > Use the attached picture as the exact reference for style, body shape, head size and pixel size. Same chibi proportions as the attached man: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark plum-brown outlines, warm light from the upper left. Sprite sheet of ONE character: a friendly young Indonesian man with short neat black hair, no hat, thin round glasses, long-sleeved maroon batik shirt with a cream pattern, khaki trousers, brown loafers. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows, no grid lines. No blue in the character. No text. Square image, high resolution.

16. **Wanita tanpa hijab (persegi)**

   > Use the attached picture as the exact reference for style, body shape, head size and pixel size. Same chibi proportions as the attached woman: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark plum-brown outlines, warm light from the upper left. Sprite sheet of ONE character: a friendly young Indonesian woman with black hair in a neat low bun with a small white jasmine flower, loose modest long-sleeved pistachio green kebaya with a gold brooch, long brown batik jarik skirt, simple sandals. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows, no grid lines. No blue in the character. No text. Square image, high resolution.

17. **Tenda hajatan dan perlengkapan (persegi)**

   > Use the attached picture as the exact reference for style, viewing angle, outline and pixel size. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, dark outlines, warm light from the upper left, seen from the front and slightly from above. Four separate objects in a 2 by 2 grid. Top left: a wide Indonesian village wedding tent (terop), open at the front, four tall slim poles, cream and gold fabric roof with draped cloth and hanging warm light bulbs, completely empty inside, no back wall, the opening taller than the roof. Top right: a large Indonesian congratulation flower board (papan bunga) on wooden legs, thick border of red, white and yellow flowers, empty plain cream center. Bottom left: a long buffet table with batik cloth, metal chafing dishes, stacked plates, rice, fruit and a small tumpeng. Bottom right: a low table with Javanese wedding gifts (seserahan) in decorated clear boxes with ribbons and flowers. Wide empty space between objects, nothing touching, nothing cropped. Flat solid pure blue background (#0047FF), no gradient, no shadows. No blue in the objects. No people. No text. Square image, high resolution.

## Pesta Istana

Tujuh belas gambar dibuat pengguna dengan aplikasi AI pembuat gambar dari prompt di bawah, lalu dipotong dengan `tools/istana/potong.py` menjadi enam tokoh (empat arah), putri dan pangeran, pengurus istana, bangunan, perabot, tanaman, satwa, dan motif tanah (`public/assets/istana/`, sekitar 1,9 MB, ditambah gambar katalog). Tembok istana disusun dari kode dengan warna batu kastelnya. Gambar aslinya disimpan pengguna, tidak di repo. Sebelum menjual undangan, pastikan aplikasi yang dipakai mengizinkan penggunaan komersial.

- **Jacquard 24** untuk nama pasangan dan judul papan, dari Google Fonts, SIL Open Font License (`jacquard-OFL.txt`). **Jersey 10** dan **Jersey 15** untuk semua teks lain (`jersey-OFL.txt`).
- Musik bawaan (harpa dan biola), terompet pembuka, dan bunyi kecilnya dibuat dari kode (`src/istana.js`).

Latarnya magenta, bukan biru, karena atap kastelnya biru. Gambar pria berbatik dari Kampung Hajatan dilampirkan di setiap prompt sebagai acuan ukuran dan bentuk chibi; mulai nomor 10, kastel nomor 9 ikut dilampirkan.

1. **Bangsawan muda**

   > Use the attached picture as the exact reference for style, body shape, head size, pixel size and light, but with completely different clothes. Same chibi proportions: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Sprite sheet of ONE character: a friendly young nobleman with neat short black hair, no hat, knee-length royal blue coat with gold trim and gold buttons, white collar, cream trousers, brown boots. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows, no grid lines. No pink, purple or magenta in the character. No text. Square image, high resolution.

2. **Putri berhijab**

   > Use the attached picture as the exact reference for style, body shape, head size, pixel size and light, but with completely different clothes. Same chibi proportions: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Sprite sheet of ONE character: a friendly young Muslim noblewoman, cream hijab covering her hair and neck with a thin gold circlet over it, loose modest long-sleeved emerald green ball gown down to the ankles with gold embroidery, gold shoes. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows, no grid lines. No pink, purple or magenta in the character. No text. Square image, high resolution.

3. **Bangsawan sepuh**

   > Use the attached picture as the exact reference for style, body shape, head size, pixel size and light, but with completely different clothes. Same chibi proportions: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Sprite sheet of ONE character: a kind older duke with grey hair, a grey moustache and short grey beard, a flat black velvet hat with one white feather, knee-length crimson red velvet robe with a white fur collar and gold belt, dark trousers, black boots. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows, no grid lines. No pink, purple or magenta in the character. No text. Square image, high resolution.

4. **Ibu bangsawan berhijab lebar**

   > Use the attached picture as the exact reference for style, body shape, head size, pixel size and light, but with completely different clothes. Same chibi proportions: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Sprite sheet of ONE character: a cheerful middle-aged Muslim duchess, wide soft white hijab covering the chest with a small gold brooch, loose modest dusty blue gown down to the ankles with gold embroidery on the hem and sleeves, a small gold purse, simple shoes. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows, no grid lines. No pink, purple or magenta in the character. No text. Square image, high resolution.

5. **Ksatria**

   > Use the attached picture as the exact reference for style, body shape, head size, pixel size and light, but with completely different clothes. Same chibi proportions: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Sprite sheet of ONE character: a friendly young knight with wavy brown hair, no helmet, no weapon, polished silver armor with gold edges, a crimson red tabard with a plain gold border over the chest and a short crimson red cape on the back. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows, no grid lines. No pink, purple or magenta in the character. No text. Square image, high resolution.

6. **Putri tanpa hijab**

   > Use the attached picture as the exact reference for style, body shape, head size, pixel size and light, but with completely different clothes. Same chibi proportions: an oversized round head that takes almost half of the total height, big eyes, a short small body, short arms and short legs. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Sprite sheet of ONE character: a friendly young noblewoman with long black hair in a neat braid and a small gold tiara, modest high-necked long-sleeved teal ball gown down to the ankles with a gold belt, gold shoes. Exactly nine full-body figures in a 3 by 3 grid, same character, same size and same clothes in every cell. Row 1: seen from the front. Row 2: seen from the side, facing right. Row 3: seen exactly from behind, not turned to the side. In every row: column 1 standing still, column 2 walking with the left foot forward, column 3 walking with the right foot forward. Feet in each row on the same line. Wide empty space between figures, nothing touching, nothing cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows, no grid lines. No pink, purple or magenta in the character. No text. Square image, high resolution.

7. **Pangeran, putri, dan pengurus istana (mendatar 16:9)**

   > Use the attached picture as the exact reference for style, body shape, head size, pixel size and light, but with completely different clothes. Same chibi proportions: an oversized round head that takes almost half of the total height, big eyes, a short small body. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Six different full-body characters standing in one row, all seen from the front, feet on the same line: a prince in an ivory royal uniform with gold epaulettes, a royal blue sash and a small gold crown; a Muslim princess bride in a loose modest ivory gown with gold embroidery, ivory hijab, gold crown and a long sheer veil; the same princess bride without hijab, with black hair in a low bun, high-necked long-sleeved ivory gown, gold crown and a long sheer veil; a male royal scribe with round glasses and a dark green robe, holding an open book and a white quill; a female court attendant in a gold hijab and royal blue dress holding a tray of white roses; an elderly Muslim marriage official with a white beard, white turban and long cream robe, holding a closed book. Wide empty space between them, nothing touching, nothing cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the characters. No text. Landscape 16:9, high resolution.

8. **Pengawal, pemusik, juru masak, anak-anak (mendatar 16:9)**

   > Use the attached picture as the exact reference for style, body shape, head size, pixel size and light, but with completely different clothes. Same chibi proportions: an oversized round head that takes almost half of the total height, big eyes, a short small body. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Eight separate full-body characters, seen from the front, in two rows. Top row: a palace guard in a royal blue uniform and silver helmet with an open face, standing straight and holding a tall ceremonial banner pole; a royal herald in a red and gold tunic blowing a long golden trumpet with a plain blue cloth hanging from it; a woman in a white hijab and green gown sitting and playing a golden harp; a man in a dark blue coat standing and playing a violin. Bottom row: a man in a brown and gold robe sitting and playing an oud; a smiling royal cook in a white hat and apron holding a covered silver dish; a playful little boy in a page costume with a small red cape; a playful little girl in a cream hijab and yellow dress holding a flower basket. Wide empty space between them, nothing touching, nothing cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the characters. No text. Landscape 16:9, high resolution.

9. **Kastel dan singgasana**

   > Use the attached picture as the exact reference for style, outline, pixel size and light. Highly detailed 16-bit style pixel art for a mobile adventure game, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left, seen straight from the front and slightly from above. One grand original fairy-tale castle for a royal wedding, symmetrical: ivory stone walls, tall towers with royal blue cone roofs and plain gold flags, arched windows with warm light, climbing white roses. In the middle at ground level a very wide open arched hall, taking up nearly half of the castle width, and inside it two large golden thrones with crimson velvet side by side, drapes, chandeliers and big white flower arrangements. A low stone platform with four wide steps in front and a red carpet with gold borders on the steps. Empty, no people. Complete, not cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the building. No text. Square image, high resolution.

10. **Masjid istana**

   > Use the attached pictures as the exact reference for style, outline, pixel size, light, camera and building materials. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left, seen straight from the front and slightly from above. One small elegant royal mosque in a fairy-tale kingdom: ivory stone walls, one large royal blue dome with gold ribs and a golden crescent on top, two slim minarets with small blue domes, tall pointed arches with fine geometric tiles, carved wooden doors, an open front porch with marble columns and hanging brass lanterns, stone steps, white rose bushes. Empty, no people. Complete, not cropped, symmetrical. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the building. No text, no writing. Square image, high resolution.

11. **Gerbang, panji, maklumat, lengkung mawar**

   > Use the attached pictures as the exact reference for style, outline, pixel size, light, camera and materials. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left, seen straight from the front and slightly from above. Four separate objects in a 2 by 2 grid. Top left: one wide castle gate that people can walk through, two round ivory stone towers with royal blue cone roofs, an open arch with a raised golden gate, ivy and white roses, and one blank wooden name board above the arch. Top right: one tall narrow royal banner on a gold pole, royal blue with gold borders, no emblem. Bottom left: one royal proclamation board, a large blank cream parchment scroll fixed on an ivory stone and wood stand with a small blue roof and flowers. Bottom right: one garden arch covered with white and red roses. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the objects. No text. Square image, high resolution.

12. **Meja juru tulis, dinding lukisan, peti harta, buku dongeng**

   > Use the attached pictures as the exact reference for style, outline, pixel size, light, camera and materials. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left, seen straight from the front and slightly from above. Four separate objects in a 2 by 2 grid. Top left: one long royal reception desk with a royal blue and gold cloth, a very large open guest book, a white quill in an ink pot, a red wax seal and white flowers. Top right: one wide freestanding ivory stone gallery wall with marble columns, a small blue tiled roof, brass lamps and six ornate gold picture frames, plain cream inside. Bottom left: one large open wooden treasure chest with gold fittings, filled with wrapped gifts and gold coins, beside a small carved letter box. Bottom right: one giant open storybook standing upright on a carved stone pedestal, thick gold-edged pages, both pages plain blank cream, a red ribbon bookmark and small flowers around the base. No people, no photos. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the objects. No text. Square image, high resolution.

13. **Paviliun musik, pohon harapan, air mancur, kue**

   > Use the attached pictures as the exact reference for style, outline, pixel size, light, camera and materials. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left, seen straight from the front and slightly from above. Four separate objects in a 2 by 2 grid. Top left: one wide open marble music pavilion with slim columns, a royal blue domed roof with gold details, a low round stage with a red carpet, empty inside, the opening taller than the roof. Top right: one large ancient magical tree with a thick twisted trunk, leaves in soft green and white blossoms, many small golden lanterns and small blank cream paper notes hanging on strings, and a round marble bench around the trunk. Bottom left: one large three-tier marble fountain with flowing clear water and a round basin. Bottom right: one very tall white and gold wedding cake with seven tiers and white sugar roses on a round table with a cream cloth. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the objects. No text. Square image, high resolution.

14. **Tenda perjamuan dan hidangan**

   > Use the attached pictures as the exact reference for style, outline, pixel size, light, camera and materials. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left, seen straight from the front and slightly from above. Four separate objects in a 2 by 2 grid. Top left: one wide royal feast tent, open at the front, four tall slim gold poles, ivory and royal blue striped fabric roof with gold fringe, small plain flags and hanging warm lanterns, completely empty inside, no back wall, the opening taller than the roof. Top right: one long royal banquet table with a white and gold cloth, roast chicken, bread, fruit towers, cheese, candelabra and golden goblets. Bottom left: one small pastry and tea cart with a striped blue and cream awning, cakes, tarts and a silver teapot. Bottom right: one large royal congratulation board on a gold stand, thick wreath border of white and red roses with a small gold crown on top, empty plain cream center. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the objects. No text. Square image, high resolution.

15. **Rumah dan taman**

   > Use the attached pictures as the exact reference for style, outline, pixel size, light, camera and materials. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left, seen straight from the front and slightly from above. Eight separate objects: one cozy fairy-tale cottage bakery with timber walls, a blue tiled roof and a brick oven chimney; one small round stone tower house with a blue cone roof and ivy; one tall slim cypress tree; one large round leafy oak tree; one round topiary in a marble pot; one rose bush with white and red roses; one straight section of low clipped green hedge; one straight section of low ivory marble balustrade. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the objects. No text. Square image, high resolution.

16. **Perabot, kereta kuda, satwa**

   > Use the attached pictures as the exact reference for style, outline, pixel size, light, camera and materials. Highly detailed 16-bit style pixel art, crisp square pixels, no blur, thin dark brown outlines, warm light from the upper left. Ten separate objects: one round guest table with a cream cloth, white flowers and golden goblets; one gold wedding chair with a royal blue cushion seen from the front; the same chair seen from behind; one round white and gold royal carriage with two white horses harnessed in front, seen from the side, facing right; one empty silver knight armor standing on a stone base; one tall ornate gold and black garden lamp post; one white swan swimming, side view; one small sitting white cat with a blue ribbon; one cute small green baby dragon flying, side view facing right, wings up; the same baby dragon in the same size, wings down. No people. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, purple or magenta in the objects. No text. Square image, high resolution.

17. **Motif tanah (tanpa latar magenta)**

   > Same pixel art style, pixel size and colors as the attached pictures. Six ground textures seen straight from above, arranged as six equal squares in 3 columns and 2 rows, separated by white lines: short lush green lawn with tiny white flowers; pale sandstone garden gravel with a few small stones; light ivory cobblestone street with a little grass in the gaps; polished marble palace tiles in cream and soft grey; calm blue moat water with gentle ripples and a few lily pads; red royal carpet with a gold border pattern. Each texture fills its whole square evenly from edge to edge, no objects, no shadows, no perspective, even light, suitable for seamless tiling. No text. Square image, high resolution.

## Photobox

Tirai digambar dengan shader di browser, sedangkan bingkai dan stiker berupa CSS dan SVG yang ditulis untuk proyek ini. Tidak ada gambar dari luar.

- `public/assets/photobox/tirai.webp` dan `sampul.webp` dipotret dari desainnya sendiri.
- `public/assets/photobox/sesi/*.webp` adalah satu sesi foto pasangan fiktif. Pemilik proyek membuatnya dengan AI sebagai empat gambar (satu potret besar dan tiga lembar berisi enam foto); setiap foto dipotong dari lembarnya. Pasangan ini tidak nyata, dan fotonya hanya dipakai di demo (`src/photobox-contoh.js`).
- Huruf: **Gasoek One**, **Yusei Magic**, **Familjen Grotesk**, dan **DSEG7**, semuanya berlisensi SIL Open Font License dan dipangkas ke huruf Latin. Teks lisensinya ada di samping setiap font (`*-OFL.txt`).

## Truntum

Semua gambar dibuat pemilik proyek dengan AI memakai prompt di bawah, lalu dipotong dan dikemas oleh `tools/truntum/` (lihat README di sana). Tidak ada model 3D. Nama berkas asalnya mengikuti urutan prompt.

- `public/assets/truntum/*.webp` adalah komponen, latar, kain, dan garis pembatas. `*-garis.webp` dan `*-waktu.webp` adalah garis canting dan urutan munculnya, dihitung dari gambar yang sama.
- `public/assets/truntum/foto/*.webp` adalah foto pasangan fiktif yang juga dipakai Photobox, kali ini berbusana Jawa. Hanya dipakai di demo (`src/truntum-contoh.js`).
- `public/assets/truntum/sampul.webp` dipotret dari desainnya sendiri.
- Huruf: **Charmonman** (nama dan judul), **Overlock** (isi), dan **Noto Sans Javanese** (sapaan aksara Jawa, hanya hurufnya yang dipakai). Semuanya berlisensi SIL Open Font License; teks lisensinya ada di `public/assets/fonts/*-OFL.txt`.

### Prompt

1. **Joglo (mendatar 3:2)**

   > Fine hand-drawn batik tulis illustration from Central Java, museum quality. Every shape is drawn with thin ivory wax-resist outlines and filled with tiny dots and fine parallel lines (isen-isen). Natural dye colors that have soaked into cotton, with slight uneven shading that gives soft depth. Limited palette: deep indigo blue, ivory, sogan brown, young coconut leaf yellow-green, a touch of brick red. Not flat vector, not cartoon, no glitter, no metallic gold. Subject: one grand Javanese joglo pavilion (pendopo), exact front view, perfectly symmetrical, tall stepped joglo roof with carved ridge, open sides, four main carved pillars, wide stone steps in front, empty inside. The whole building is visible, not cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows, no ground. No pink, magenta or purple in the building. No people. No text. Landscape 3:2, high resolution.

2. **Gapura janur (tegak 9:16)**

   > Same batik tulis style, outlines and colors as the first image. One tall Javanese wedding gate frame seen exactly from the front, perfectly symmetrical: two slim carved wooden posts and a carved wooden top beam with a gentle curved arch, decorated with woven young coconut leaves (janur), curled janur fringes and small jasmine flowers. The decoration stays close to the frame. The large opening in the middle is completely empty and filled with the background color. The frame reaches the left, right and top edges of the image. Flat solid pure magenta background (#FF00FF), also inside the opening, no gradient, no shadows. No pink, magenta or purple in the gate. No people. No text. Portrait 9:16, high resolution.

3. **Tuwuhan (tegak 9:16)**

   > Same batik tulis style, outlines and colors as the first image. One Javanese tuwuhan arrangement for a wedding gate, standing upright on the ground: a banana plant with one large ripe bunch of bananas, two purple-free brown sugarcane stalks, a cluster of young green coconuts, hanging rice ears, banyan leaves and other leaves tied together at the base with batik cloth. Full, lush and rich in detail. The whole arrangement is visible from top to bottom, not cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the plants. No text. Portrait 9:16, high resolution.

4. **Pemandangan (persegi)**

   > Same batik tulis style, outlines and colors as the first image. Five separate landscape pieces: one wide Javanese volcano with ridges and forest at its foot; one large full round moon with soft texture; one long low cloud; one smaller cloud; one wide row of dense tropical trees and coconut palms with a flat bottom edge. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the pieces. No people, no buildings. No text. Square image, high resolution.

5. **Hiasan upacara (persegi)**

   > Same batik tulis style, outlines and colors as the first image. Three separate Javanese wedding ornaments, exact front view: one tall kembar mayang, a symmetrical bouquet of woven young coconut leaves shaped into birds, fans and curls, with areca flowers, standing in a small brass vase; one tall royal ceremonial umbrella (payung agung) with three tiers on a long straight pole; one hanging Javanese robyong lamp with glass drops and a straight chain going up. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the ornaments. No people. No text. Square image, high resolution.

6. **Rangkaian bunga (mendatar 3:2)**

   > Same batik tulis style, outlines and colors as the first image. Two separate lush flower arrangements: one wide low arrangement with a flat bottom edge, higher on the left side; one corner arrangement for the bottom left corner. Both are dense and layered, with large white magnolia flowers, white jasmine, ivory and brick red roses, yellow-green ylang-ylang, buds, indigo leaves and yellow-green leaves. Each one complete, not cropped, not touching the other, wide empty space between them. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the flowers. No vase. No text. Landscape 3:2, high resolution.

7. **Bunga dan daun satuan (persegi)**

   > Same batik tulis style, outlines and colors as the first image. Ten separate plant pieces, each on its own: one open magnolia flower, one magnolia bud, one brick red rose, one ivory rose, one jasmine flower, one ylang-ylang flower, one long leafy branch, one branch with small buds, one large broad leaf, one curved fern. Seen from the front, full of fine detail. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the pieces. No text. Square image, high resolution.

8. **Ronce melati (persegi)**

   > Same batik tulis style, outlines and colors as the first image. Four separate Javanese jasmine garlands (ronce melati): one long straight vertical garland of tightly strung jasmine buds; one garland hanging in a soft U-shaped curve between two ends; one short thick tassel of jasmine buds with a magnolia bud at the tip; one small round woven jasmine medallion. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the garlands. No text. Square image, high resolution.

9. **Burung kepodang (persegi)**

   > Same batik tulis style, outlines and colors as the first image. The same golden yellow Javanese oriole bird (kepodang) with a dark indigo band across the eye and dark indigo wing tips, in four separate poses: perched and facing right; perched and facing left with the head tilted; flying in side view with both wings raised; flying in side view with both wings lowered. No branches. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the birds. No text. Square image, high resolution.

10. **Bingkai foto (persegi)**

   > Same batik tulis style, outlines and colors as the first image. Two separate empty photo frames, exact front view, perfectly symmetrical: one upright oval frame of carved Javanese teak with curling leaf ornaments and a small crest at the top; one upright rectangular 3:4 frame of carved Javanese teak with detailed corners and slim sides. The openings are completely empty and filled with the background color. Each one complete, not cropped, not touching the other, wide empty space around it. Flat solid pure magenta background (#FF00FF), also inside the openings, no gradient, no shadows. No pink, magenta or purple in the frames. No text. Square image, high resolution.

11. **Kain sindur (mendatar 3:2)**

   > Same batik tulis style, outlines and colors as the first image. One long Javanese sindur cloth, brick red with a wavy ivory white border, draped like a theater swag: tied at the top left and top right corners, hanging in deep soft folds in the middle, with loose ends falling down on both sides. Exact front view, symmetrical, rich fold detail. The whole cloth is visible, not cropped. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the cloth. No flowers. No text. Landscape 3:2, high resolution.

12. **Loro Blonyo (persegi)**

   > Same batik tulis style, outlines and colors as the first image. Two separate traditional Javanese Loro Blonyo wedding statues made of painted wood, exact front view, sitting politely on the floor, with calm gentle smiling faces and lowered eyes: the groom sits cross-legged, wearing a closed dark indigo Javanese jacket, batik cloth and a blangkon; the bride kneels, wearing a long-sleeved dark indigo velvet kebaya that covers her shoulders and chest, batik cloth, jasmine garlands and a traditional hair bun with flowers. Hands resting on their laps. Each statue complete, not cropped, not touching the other, wide empty space between them. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the statues. No text. Square image, high resolution.

13. **Benda adat (persegi)**

   > Same batik tulis style, outlines and colors as the first image. Six separate items: one large clay water jar filled with floating flowers; one coconut shell water dipper with a wooden handle; one brass tray with neatly arranged betel leaves and areca nut; one carved wooden wedding gift box with a closed lid and a jasmine garland on top; one small roll of batik cloth tied with a cord; one canting, the Javanese batik pen with a small copper bowl and a bamboo handle, lying diagonally with the spout pointing to the lower left. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the items. No people. No text. Square image, high resolution.

14. **Latar sampul, di balik gapura (tegak 9:16)**

   > Same batik tulis style, outlines and colors as the first image, but very pale and soft, as if seen through morning mist. A full background scene: a quiet Javanese garden in the early morning, a stone path in the middle leading to a distant joglo pavilion, tall tropical trees and coconut palms on both sides, light mist on the ground. Mostly ivory and pale indigo, low contrast. The middle and upper part is calm and almost empty, because text will be placed there. The scene fills the whole image to every edge. No frame, no border, no people. No text. Portrait 9:16, high resolution.

15. **Latar pembuka, langit dan padang (tegak 9:16)**

   > Same batik tulis style, outlines and colors as the first image. A full background scene with lots of empty space: the upper two thirds is an ivory morning sky with very faint curling batik cloud lines; the lower third is a misty Javanese meadow with a calm pond, soft grass and a few small stones. No moon, no mountain, no building, no large trees, because they will be added later. Low contrast and calm. The scene fills the whole image to every edge. No frame, no border, no people. No text. Portrait 9:16, high resolution.

16. **Latar malam (tegak 9:16)**

   > Same batik tulis style, outlines and colors as the first image. A full night background scene: a Javanese garden in deep indigo blue, dark layered trees on both sides, small clay oil lamps glowing warm along a stone path at the bottom, tiny white truntum flowers scattered in the sky like stars. The middle and upper part is calm and dark, because light text will be placed there. The scene fills the whole image to every edge. No moon, no building, no frame, no border, no people. No text. Portrait 9:16, high resolution.

17. **Latar terang untuk isi undangan (tegak 9:16)**

   > Same batik tulis style and colors as the first image. A flat piece of ivory cotton cloth seen straight from above, with fine visible weave and a very faint, evenly spaced pattern of small truntum star flowers in slightly darker ivory. Extremely low contrast, almost plain, because text will be placed on it. Even lighting over the whole cloth, no folds, no wrinkles, no shadows. The cloth fills the whole image to every edge. No frame, no border. No text. Portrait 9:16, high resolution.

18. **Kain truntum indigo (persegi)**

   > Real Javanese hand-drawn batik tulis cloth with the classic truntum pattern, seen straight from above: small ivory star-shaped flowers with fine radiating petals and dots, evenly repeated in a regular grid on a deep indigo background, with a few sogan brown details. All flowers have the same size and the same spacing. Even lighting, no folds, no wrinkles, no shadows, no perspective. The pattern fills the whole image to every edge. No frame, no border. No text. Square image, high resolution.

19. **Kain sidomukti (persegi)**

   > Real Javanese hand-drawn batik tulis cloth with the classic sidomukti pattern, seen straight from above: a regular diagonal diamond grid, each diamond holding a small traditional motif such as a pavilion, a pair of wings, a flower or curling leaves, in sogan brown, ivory and deep indigo with very fine dots and lines. All diamonds have the same size. Even lighting, no folds, no wrinkles, no shadows, no perspective. The pattern fills the whole image to every edge. No frame, no border. No text. Square image, high resolution.

20. **Garis pembatas antarbagian (mendatar 3:2, latar magenta)**

   > Same batik tulis style, outlines and colors as the first image. Four separate long horizontal border strips, stacked with wide empty space between them, each one perfectly straight and reaching from the left edge to the right edge of the image: a batik edge with a row of tall tumpal triangles pointing up; a carved Javanese teak beam with curling leaves; a hanging fringe of woven young coconut leaves; a low row of dense small flowers and leaves with a flat bottom edge. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the strips. No people. No text. Landscape 3:2, high resolution.

21. **Potret dan foto berdua (tegak 2:3)**

   > Use the same couple as in the attached photo. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Elegant Javanese pre-wedding photo session, real photography, soft natural window light, warm calm colors, in a traditional joglo house with carved teak. The woman wears an ivory hijab, a long-sleeved moss green lace kebaya that covers her fully, and a brown batik skirt. The man wears a dark indigo beskap jacket, a blangkon and a brown batik cloth. Photo 1: the woman alone, half body, looking at the camera with a soft smile, face centered. Photo 2: the man alone, half body, looking at the camera with a soft smile, face centered. Photo 3: both sitting side by side on a carved wooden bench. Photo 4: both standing in front of a carved wooden door. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

22. **Momen berdua (tegak 2:3)**

   > Same couple, same clothes, same light and same place as the previous image. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Photo 1: both walking slowly through a joglo garden, laughing. Photo 2: both sitting on the joglo steps, looking at each other. Photo 3: a close-up of their hands holding a string of white jasmine, with the batik cloth visible. Photo 4: both seen from behind, looking at the garden from between the joglo pillars. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

## Priangan

Semua gambar dibuat pemilik proyek dengan AI memakai prompt di bawah, lalu dipotong dan dikemas oleh `tools/priangan/` (lihat README di sana). Tidak ada model 3D. Nama lembar asalnya mengikuti urutan prompt.

- `public/assets/priangan/*.webp` adalah komponen, latar, kain, dan garis pembatas. `*-garis.webp` dan `*-waktu.webp` adalah jahitan dan urutan benang mengisi, dihitung dari gambar yang sama.
- `public/assets/priangan/foto/*.webp` adalah pasangan fiktif berbusana Sunda. Pasangan ini tidak nyata, dan fotonya hanya dipakai di demo (`src/priangan-contoh.js`).
- `public/assets/priangan/sampul.webp` dipotret dari desainnya sendiri.
- Huruf: **Elsie Swash Caps** (nama dan judul), **Proza Libre** (isi), dan **Noto Sans Sundanese** (sapaan aksara Sunda, hanya hurufnya yang dipakai). Semuanya berlisensi SIL Open Font License; teks lisensinya ada di `public/assets/fonts/*-OFL.txt`.

### Prompt

1. **Imah julang ngapak (mendatar 3:2)**

   > Fine embroidery from Tasikmalaya, West Java, photographed straight from above like a textile in a museum catalogue. Every shape is completely filled with visible stitches in matte cotton and silk thread: satin stitch, long and short stitch, stem stitch outlines and tiny French knots. The thread direction follows each form, the stitches are slightly raised, and soft even daylight shows every thread. Limited palette: deep tea leaf green, soft sage, ivory, turmeric yellow, terracotta brick, warm bamboo brown, a little dusty sky blue. Real thread texture, not flat vector, not painted, not cartoon, no beads, no sequins, no glitter. Subject: one traditional Sundanese house on low stilts, exact front view, symmetrical, with a julang ngapak roof: a steep central roof and two wide lower roof wings spreading to the left and right like a bird opening its wings, dark palm-fibre thatch, crossed bamboo tips shaped like an X at the ridge, woven bamboo walls, a small front porch and a short wooden ladder. The whole house is visible, not cropped. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No ground. No pink, magenta or purple in the house. No people. No text. Landscape 3:2, high resolution.

2. **Kujang (persegi 1:1)**

   > Use the attached photo of a real kujang as the exact shape reference. Copy its silhouette faithfully: the pointed curved tip, the small notches on the back of the blade, the bulge near the base, and the same number of small round holes. Not a keris, not a sickle, not a dagger. Two separate real objects, photographed straight from above in soft even daylight, like heirlooms in a museum catalogue. Object 1, large: one complete ceremonial kujang, side view, standing upright with the handle at the bottom and the tip at the top, dark steel blade with fine flowing pamor lines, a thin brass ring, a carved dark wooden handle. Object 2, small: a flat brass brooch with exactly the same blade silhouette, without a handle. The holes are cut all the way through and show the background color. Clean and dignified. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the objects. No sheath, no hands, no people. No text. Square image, high resolution.

3. **Gunung, matahari, curug (mendatar 3:2)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Six separate landscape pieces: one wide low mountain with a long flat top like an upside-down boat, with ridges and forest at its foot; one large full round sun in turmeric and ivory thread; one long low band of mist; one smaller cloud; one tall narrow waterfall between two mossy rock walls; one wide row of dense bamboo groves and pine trees with a flat bottom edge. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the pieces. No people, no buildings. No text. Landscape 3:2, high resolution.

4. **Gunung, hutan, kebun teh, dan sawah (mendatar 3:2)**

   > Same Tasikmalaya embroidery threads, lighting and colors as the first image, but without any patch border: no beige outline, no stitched edge around the shapes, no bare fabric visible. Four separate long horizontal landscape strips, stacked with wide empty space between them. Every strip is completely filled with stitches, runs off the left edge and the right edge of the image, and has a natural uneven silhouette on top and a flat bottom edge. Strip 1: a distant mountain range with one long flat-topped mountain in the middle, shaped like an upside-down boat, its slopes falling gently into low hills on both sides. Strip 2: a dense forest of bamboo groves and pine trees, with dark foliage filling every gap between the trunks. Strip 3: rolling tea hills with neat curved rows of tea bushes. Strip 4: terraced rice fields with young green rice, thin lines of water, and a few stones and ferns in front. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the strips. No people, no buildings. No text. Landscape 3:2, high resolution.

5. **Payung geulis (persegi 1:1)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Three separate paper umbrellas from Tasikmalaya (payung geulis), decorated with hand-painted flowers, all shown as embroidery: one open umbrella seen exactly from above as a perfect circle with thin bamboo ribs and a ring of flowers; one open umbrella in side view, upright, with a straight bamboo handle; one closed umbrella standing upright. Ivory, terracotta and turmeric with sage leaves. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the umbrellas. No people. No text. Square image, high resolution.

6. **Angklung (mendatar 3:2)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Two separate pieces: one Sundanese angklung in exact front view, a slim bamboo frame holding three upright bamboo tubes of different heights, tied with rattan, with small hanging loops at the top; one long straight horizontal bamboo pole wrapped with dark palm-fibre rope near both ends, reaching from the left edge to the right edge of the image. The openings between the tubes and the frame are empty and show the background color. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the pieces. No people. No text. Landscape 3:2, high resolution.

7. **Ki Lengser dan pengiring (persegi 1:1)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Three separate full-body figures from a Sundanese wedding welcome procession, walking and facing slightly to the right, with kind and dignified faces: Ki Lengser, a cheerful old man with white hair and a white beard, a loose black cotton shirt and trousers, a batik head cloth and a sarong over one shoulder, one open hand inviting the guests forward; a young man in an ivory closed jacket, batik cloth and batik head cloth, holding a tall ceremonial umbrella on a long pole; a young woman in an ivory hijab, a long-sleeved terracotta kebaya that covers her fully and a long batik skirt, carrying a brass tray of flowers. Natural proportions, natural hands. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the figures. No text. Square image, high resolution.

8. **Merak ngibing (mendatar 3:2)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Two separate peacocks dancing toward each other, full body, side view: the left one faces right with its tail raised in a wide open fan; the right one faces left with its neck gracefully curved and its long folded tail sweeping down to the ground. Deep green, dusty sky blue, ivory and turmeric feathers, every feather eye stitched in detail. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the birds. No branches, no ground. No text. Landscape 3:2, high resolution.

9. **Japati (persegi 1:1)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. The same white dove with soft sage shading in four separate poses: standing and facing right; standing and facing left with the head tilted; flying in side view with both wings raised; flying in side view with both wings lowered. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the doves. No branches. No text. Square image, high resolution.

10. **Siger, bendo, dan melati (persegi 1:1)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Four separate wedding accessories, exact front view: one siger, the Sundanese bridal crown, in matte antique golden thread with a tall pointed centre and five small flower pins standing above it; one bendo, the folded batik head cloth of a Sundanese groom, with one jewelled brooch in the middle; one long straight vertical garland of tightly strung jasmine buds; one jasmine garland hanging in a soft U-shaped curve between two ends. No heads, no mannequins. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the accessories. No text. Square image, high resolution.

11. **Perlengkapan upacara (persegi 1:1)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Six separate items: one wide brass bowl (bokor) filled with yellow rice, coins, wrapped candies and flowers; one slim clay water jug (kendi) with a spout; one egg on a small clay dish with a few flowers; one small bundle of seven thin palm-leaf sticks tied with thread; one square woven bamboo gift box with a closed lid and an embroidered ribbon; one neat stack of two folded batik cloths. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the items. No people. No text. Square image, high resolution.

12. **Isi sawer (persegi 1:1)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Six separate small items of equal size in a tidy 3 by 2 grid: one round old brass coin with a plain flower pattern and no numbers; one candy wrapped in turmeric yellow paper with twisted ends; one small round heap of yellow rice; one folded betel leaf; one slice of turmeric root; one open jasmine flower. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the items. No text. Square image, high resolution.

13. **Rangkaian bunga (mendatar 3:2)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Two separate lush flower arrangements: one wide low arrangement with a flat bottom edge, higher on the left side; one corner arrangement for the bottom left corner. Both are dense and layered, with white moon orchids, jasmine, tuberose, turmeric yellow and terracotta peacock flowers with long fine stamens, small white tea blossoms, tea leaves, ferns and bamboo leaves. Each one complete, not cropped, not touching the other, wide empty space between them. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the flowers. No vase. No text. Landscape 3:2, high resolution.

14. **Bunga dan daun satuan (persegi 1:1)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Ten separate plant pieces, each on its own: one white moon orchid flower, one cluster of peacock flowers in turmeric and terracotta, one open jasmine flower, one tuberose stem with buds, one tea blossom with two leaves, one ivory rose, one tea sprig with young shoots, one bamboo branch with leaves, one curved fern, one broad leaf. Seen from the front, full of fine stitches. Each one complete, not cropped, not touching another, wide empty space around it. Every embroidery is a cut-out patch with a clean, crisp outer edge: no fabric around it, no loose threads. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the pieces. No text. Square image, high resolution.

15. **Bingkai foto (persegi 1:1)**

   > Real objects photographed straight from above in the same soft daylight and the same colors as the first image. Two separate empty photo frames, exact front view, symmetrical: one upright oval wooden embroidery hoop with a small brass screw at the top, its rim wrapped in a narrow embroidered band of tiny flowers and leaves; one upright rectangular 3:4 frame of finely woven bamboo with slim polished bamboo sides, tied at the four corners with dark palm-fibre rope. The openings are completely empty and show the background color. Each one complete, not cropped, not touching the other, wide empty space around it. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the frames. No text. Square image, high resolution.

16. **Kain penutup sampul (tegak 9:16)**

   > Same Tasikmalaya embroidery, lighting and colors as the first image. A flat piece of deep tea green cotton cloth with a visible fine weave, seen straight from above, filling the whole image to every edge. One wide vertical band of dense embroidery runs along the right edge from top to bottom: jasmine, tea leaves, peacock flowers and small curling vines in ivory, sage, turmeric and terracotta, ending in a neat straight hem exactly at the right edge of the image. The rest of the cloth is plain and calm, because text will be placed there. Even lighting, no folds, no wrinkles, no shadows, no perspective. No magenta background. No text. Portrait 9:16, high resolution.

17. **Latar pembuka (tegak 9:16)**

   > Same Tasikmalaya embroidery style as the first image, but very pale and soft, as if seen through morning mist. A full background scene with lots of empty space: the upper two thirds is an ivory morning sky with very faint stitched cloud lines; the lower third is a misty Priangan valley with soft grass, a calm stream and a few stones. No sun, no mountain, no building, no large trees, because they will be added later. Low contrast and calm. The scene fills the whole image to every edge. No frame, no border, no people, no magenta. No text. Portrait 9:16, high resolution.

18. **Latar malam (tegak 9:16)**

   > Same Tasikmalaya embroidery style and colors as the first image. A full night background scene in very deep tea green: layered bamboo groves and pine trees on both sides, small woven bamboo lanterns glowing warm along a stone path at the bottom, tiny ivory stitched stars and a few fireflies. The middle and upper part is calm and dark, because light text will be placed there. The scene fills the whole image to every edge. No moon, no building, no frame, no border, no people, no magenta. No text. Portrait 9:16, high resolution.

19. **Kain gading (tegak 9:16)**

   > Same lighting as the first image. A flat piece of ivory linen seen straight from above, with a fine visible weave and a very faint, evenly spaced pattern of tiny embroidered jasmine flowers in almost the same ivory. Extremely low contrast, almost plain, because text will be placed on it. Even lighting over the whole cloth, no folds, no wrinkles, no shadows. The cloth fills the whole image to every edge. No frame, no border, no magenta. No text. Portrait 9:16, high resolution.

20. **Kain hijau bertabur melati (persegi 1:1)**

   > Same Tasikmalaya embroidery, lighting and colors as the first image. A deep tea green cotton cloth seen straight from above with small ivory embroidered jasmine flowers, each with two tiny sage leaves, evenly repeated in a regular grid. All flowers have the same size and the same spacing. Even lighting, no folds, no wrinkles, no shadows, no perspective. The pattern fills the whole image to every edge. No frame, no border, no magenta. No text. Square image, high resolution.

21. **Batik rereng Garut (persegi 1:1)**

   > Real hand-drawn batik cloth from Garut, West Java, with a classic diagonal rereng pattern, seen straight from above: regular parallel diagonal bands filled with small curling leaves and flowers, in soft warm cream yellow, sage green, terracotta and dark brown with very fine lines and dots. All bands have the same width. Even lighting, no folds, no wrinkles, no shadows, no perspective. The pattern fills the whole image to every edge. No frame, no border, no magenta. No text. Square image, high resolution.

22. **Garis pembatas (mendatar 3:2)**

   > Same Tasikmalaya embroidery style, thread texture, lighting and colors as the first image. Four separate long horizontal border strips, stacked with wide empty space between them, each one perfectly straight and reaching from the left edge to the right edge of the image: a hanging ivory cutwork lace edge with even scallops, its small holes showing the background color; a smooth bamboo pole with evenly spaced dark palm-fibre rope ties; a band of dense embroidered jasmine vine on deep tea green cloth with straight edges; a low row of dense small flowers and tea leaves with a flat bottom edge. Flat solid pure magenta background (#FF00FF), no gradient, no shadows. No pink, magenta or purple in the strips. No people. No text. Landscape 3:2, high resolution.

23. **Potret dan foto berdua (tegak 2:3)**

   > Use the same couple as in the attached photo. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Elegant Sundanese wedding portrait session, real photography, soft natural daylight, warm calm colors, on the veranda of a traditional bamboo house in the highlands of West Java. The woman wears an ivory hijab with a golden Sundanese siger crown, long jasmine strands, a long-sleeved ivory lace kebaya that covers her fully, and a brown batik skirt. The man wears an ivory closed jacket, a batik bendo head cloth, a jasmine necklace and a brown batik cloth. Photo 1: the woman alone, half body, looking at the camera with a soft smile, face centered, clear space above the crown. Photo 2: the man alone, half body, looking at the camera with a soft smile, face centered, clear space above the head. Photo 3: both sitting side by side on a bamboo bench. Photo 4: both standing in front of a woven bamboo wall. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

24. **Momen berdua (tegak 2:3)**

   > Same couple, same clothes and same light as the previous image. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Photo 1: both walking slowly between rows of tea bushes, laughing. Photo 2: both sharing one open hand-painted paper umbrella, looking at each other. Photo 3: a close-up of their hands holding a small brass bowl of yellow rice and flowers, with the batik cloth visible. Photo 4: both seen from behind, looking at misty tea hills from the veranda. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

## Suntiang

Semua gambar dibuat pemilik proyek dengan AI memakai prompt di bawah, lalu dipotong dan dikemas oleh `tools/suntiang/` (lihat README di sana). Tidak ada model 3D. Latarnya biru, bukan magenta, karena desainnya merah marun.

- `public/assets/suntiang/*.webp` adalah komponen, latar, kain, dan garis pembatas. `*-garis.webp` dan `*-waktu.webp` adalah benang lungsi dan urutan benang pakan, dihitung dari gambar yang sama.
- Suntiang utuh dari prompt 2 tidak dipakai karena kembangnya tidak simetris. Suntiang di undangan disusun dari kembang satuan (prompt 7); dari prompt 2 hanya saluaknya yang dipakai.
- `public/assets/suntiang/foto/*.webp` adalah pasangan fiktif berbusana Minang. Pasangan ini tidak nyata, dan fotonya hanya dipakai di demo (`src/suntiang-contoh.js`).
- `public/assets/suntiang/sampul.webp` dipotret dari desainnya sendiri.
- Huruf: **Kurale** (nama dan judul) dan **Rosario** (isi), dari Google Fonts, dipotong ke huruf Latin. Keduanya berlisensi SIL Open Font License; teks lisensinya ada di `public/assets/fonts/kurale-OFL.txt` dan `rosario-OFL.txt`.

### Prompt

1. **Rumah gadang (mendatar 3:2)**

   > Handwoven songket from Pandai Sikek, West Sumatra, photographed straight from above like a textile in a museum catalogue. The whole picture is woven on a loom: fine horizontal threads of matte antique gold and colored silk run through a deep maroon silk ground, curves are built from tiny weaving steps, and plain areas carry small geometric songket patterns. Every thread is visible, the gold has a soft warm sheen, and the daylight is soft and even. Limited palette: deep maroon, brick red, lacquer black, antique gold, ivory, a little dark leaf green. Real woven texture, not embroidery, not flat vector, not painted, not pixel art, not cartoon, no beads, no sequins, no glitter. Subject: one traditional Minangkabau rumah gadang, exact front view, symmetrical: a long black palm-fibre roof whose ridge dips in the middle and sweeps up on both sides into tall slender pointed horns (gonjong), three on the left and three on the right; long wooden walls on low stilts, leaning slightly outward, covered with carved panels in red, black and gold; a row of small windows; one roofed staircase in the middle with its own small pair of horns. The whole house is visible, not cropped. Every woven piece is cut out neatly along its shape with a thin woven gold edge: no cloth around it, no loose threads. Flat solid pure blue background (#0000FF), no gradient, no shadows. No ground. No blue or purple in the house. No people. No text. Landscape 3:2, high resolution.

2. **Suntiang dan saluak (persegi 1:1)**

   > Use the attached photo of a real suntiang as the exact shape reference. Real objects in warm antique gold and brass, photographed straight from the front like heirlooms in a museum catalogue, in the same soft daylight and colors as the first image. The metal reflects only warm light, never blue. Two separate objects, symmetrical. Object 1, large: one complete Minangkabau bridal suntiang, a wide half-circle crown like an open fan, built from rows of golden flowers: small flowers in the lower rows, larger layered flowers above them, a pair of small golden peacocks near the middle, and tall trembling flowers on thin stems along the top edge, with long golden pendants hanging down at the left and right ends. The inner half-circle where the face would be is empty and shows the background color. Object 2, smaller: one saluak, the pleated head cloth of a Minangkabau groom, made of maroon and gold songket with a row of stiff pointed folds along the front. No heads, no mannequins. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the objects. No text. Square image, high resolution.

3. **Gunung, ngarai, pepohonan, sawah (mendatar 3:2)**

   > Same handwoven songket threads, lighting and colors as the first image, but without any gold cut-out edge around the shapes. Four separate long horizontal landscape strips, stacked with wide empty space between them. Every strip is completely filled with weaving, runs off the left edge and the right edge of the image, and has a natural uneven silhouette on top and a flat bottom edge. Strip 1: two distant volcanoes side by side in soft maroon and dusty rose gold, their slopes falling into low hills. Strip 2: a wide canyon with steep pale ivory and gold cliffs, dark plants growing along the edges. Strip 3: a dense row of coconut palms, areca palms and broad trees in dark leaf green and black, with foliage filling every gap between the trunks. Strip 4: terraced rice fields with ripe golden rice, thin lines of ivory water, and a few stones and ferns in front. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the strips. No people, no buildings. No text. Landscape 3:2, high resolution.

4. **Matahari, awan, rangkiang (mendatar 3:2)**

   > Same handwoven songket style, thread texture, lighting and colors as the first image. Four separate pieces: one large full round sun in gold thread with a fine songket star pattern inside and short rays; one long low cloud with softly curled ends in ivory and gold; one smaller cloud of the same kind; one Minangkabau rice barn (rangkiang), exact front view, a small tall house on four slim legs with a black roof that sweeps up into two pointed horns, and walls carved in red, black and gold. Each one complete, not cropped, not touching another, wide empty space around it. Every woven piece is cut out neatly along its shape with a thin woven gold edge: no cloth around it, no loose threads. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the pieces. No people, no ground. No text. Landscape 3:2, high resolution.

5. **Itiak pulang patang (mendatar 3:2)**

   > Same handwoven songket style, thread texture, lighting and colors as the first image. The same brown village duck in three separate walking poses, side view, all facing right and all the same size: left foot forward, standing upright with both feet together, right foot forward. Next to them two small ducklings, also walking to the right. Warm brown, ivory and gold feathers, calm and natural, not comical. Each one complete, not cropped, not touching another, wide empty space around it. Every woven piece is cut out neatly along its shape with a thin woven gold edge: no cloth around it, no loose threads. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the ducks. No water, no ground. No text. Landscape 3:2, high resolution.

6. **Burung balam (persegi 1:1)**

   > Same handwoven songket style, thread texture, lighting and colors as the first image. The same spotted dove, with a soft brown back, a pale rose chest and a small speckled patch on its neck, in four separate poses: standing and facing right; standing and facing left with the head tilted; flying in side view with both wings raised; flying in side view with both wings lowered. Each one complete, not cropped, not touching another, wide empty space around it. Every woven piece is cut out neatly along its shape with a thin woven gold edge: no cloth around it, no loose threads. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the doves. No branches. No text. Square image, high resolution.

7. **Kembang suntiang (persegi 1:1)**

   > Real objects in warm antique gold and brass, photographed straight from the front like heirlooms in a museum catalogue, in the same soft daylight and colors as the first image. The metal reflects only warm light, never blue. Use the same golden crown flowers as in the suntiang image. Seven separate small golden ornaments, each on its own: one small round five-petal flower; one larger layered flower with fine filigree petals and a tiny red stone in the center; one tall flower on a thin straight stem with small hanging leaves; one round open sun-shaped flower seen exactly from the front; one small golden peacock standing in side view, facing right; one small golden butterfly seen from above; one long vertical pendant made of linked golden leaves and flowers. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the ornaments. No text. Square image, high resolution.

8. **Talempong (mendatar 3:2)**

   > Real objects in warm antique gold and brass, photographed straight from the front like heirlooms in a museum catalogue, in the same soft daylight and colors as the first image. The metal reflects only warm light, never blue. Three separate objects: one bronze talempong, a small round Minangkabau gong with a raised round knob in the center and a deep rim, seen from the front and slightly from above; one short wooden mallet with its head wrapped in maroon cord; one very long low wooden instrument rack, perfectly straight, carved with Minangkabau leaf ornaments in red, black and gold, with two thin maroon cords stretched along its top, reaching from the left edge to the right edge of the image, with nothing on it. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the objects. No people. No text. Landscape 3:2, high resolution.

9. **Carano, dalamak, payuang, marawa (persegi 1:1)**

   > Real objects in warm antique gold and brass, photographed straight from the front like heirlooms in a museum catalogue, in the same soft daylight and colors as the first image. The metal reflects only warm light, never blue. Four separate objects: one carano, a round brass bowl on a tall foot, neatly filled with a ring of fresh green betel leaves, areca nuts, gambier and a tiny brass lime pot; one dalamak, a small maroon velvet cloth with gold thread embroidery and gold fringe, draped as if it covers a round bowl, with nothing visible under it; one tall ceremonial umbrella in golden yellow cloth with a long fringe, open, side view, upright on a long straight pole; one tall narrow vertical marawa banner on a slim curved bamboo pole, with three long vertical stripes in black, red and golden yellow, black next to the pole. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the objects. No people. No text. Square image, high resolution.

10. **Tari piring (persegi 1:1)**

   > Same handwoven songket style, thread texture, lighting and colors as the first image. Three separate full-body figures dancing the Minangkabau plate dance, graceful and dignified, with kind faces, each holding one white plate flat on each open palm: a young man in a loose black and gold shirt, wide trousers, a short songket cloth around the waist and a maroon head cloth, in a low steady stance; a young woman in the middle in a long loose maroon and gold baju kuruang that covers her fully, a long songket skirt, and a gold horn-shaped tingkuluak head cloth over a veil that covers her hair and neck, arms gently raised; another young man in maroon and gold, turning with one arm high. Natural proportions, natural hands. Each one complete, not cropped, not touching another, wide empty space around it. Every woven piece is cut out neatly along its shape with a thin woven gold edge: no cloth around it, no loose threads. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the figures. No text. Square image, high resolution.

11. **Makan bajamba dan hantaran (persegi 1:1)**

   > Real objects in warm antique gold and brass, photographed straight from the front like heirlooms in a museum catalogue, in the same soft daylight and colors as the first image. The metal reflects only warm light, never blue. Six separate items: one large round brass tray on a low foot with a mound of white rice in the middle and small dishes of rendang, vegetables and red chili around it, seen slightly from above; one wide cone-shaped food cover (tudung saji) in red, black and gold; one slim brass water jug with a handle; one small woven pandan pouch with gold embroidery; one carved wooden gift box in red and gold with a closed lid; one neat stack of two folded maroon and gold songket cloths. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the items. No people. No text. Square image, high resolution.

12. **Motif songket (persegi 1:1)**

   > Same handwoven songket style, thread texture, lighting and colors as the first image. Six separate small songket motifs of equal size in a tidy 3 by 2 grid, each one woven only in gold thread with open gaps between the threads: a tall stepped triangle like a bamboo shoot (pucuak rabuang); a square of interlaced diagonal bands (saluak laka); a row of three curling S shapes (itiak pulang patang); an eight-petal flower inside a diamond; the round star-shaped base of a mangosteen (tampuak manggih); two curling fern shoots facing each other (kaluak paku). Exactly symmetrical and clean. Each motif is cut out along its own shape and the gaps show the background color. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the motifs. No text. Square image, high resolution.

13. **Rangkaian bunga (mendatar 3:2)**

   > Same handwoven songket style, thread texture, lighting and colors as the first image. Two separate lush flower arrangements: one wide low arrangement with a flat bottom edge, higher on the left side; one corner arrangement for the bottom left corner. Both are dense and layered, with deep red roses, ivory jasmine, white champak, golden ylang-ylang, a few golden filigree flowers like those on a bridal crown, betel leaves, and croton leaves in red, gold and dark green. Each one complete, not cropped, not touching another, wide empty space around it. Every woven piece is cut out neatly along its shape with a thin woven gold edge: no cloth around it, no loose threads. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the flowers. No vase. No text. Landscape 3:2, high resolution.

14. **Bunga dan daun satuan (persegi 1:1)**

   > Same handwoven songket style, thread texture, lighting and colors as the first image. Ten separate plant pieces, each on its own: one deep red rose, one ivory rose, one open jasmine flower, one white champak flower, one golden ylang-ylang flower, one golden filigree flower like those on a bridal crown, one hanging cluster of areca palm blossoms, one heart-shaped betel leaf, one long croton leaf in red, gold and dark green, one curled young fern shoot. Seen from the front, full of fine threads. Each one complete, not cropped, not touching another, wide empty space around it. Every woven piece is cut out neatly along its shape with a thin woven gold edge: no cloth around it, no loose threads. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the pieces. No text. Square image, high resolution.

15. **Bingkai foto (persegi 1:1)**

   > Real wooden objects photographed straight from the front in the same soft daylight and the same colors as the first image. Two separate empty photo frames, exact front view, symmetrical, carved like the walls of a rumah gadang with curling leaves and ferns, painted in brick red, lacquer black and antique gold: one upright oval frame; one upright rectangular 3:4 frame whose top edge dips in the middle and sweeps up into a small pointed horn at each corner. The openings are completely empty and show the background color. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the frames. No text. Square image, high resolution.

16. **Tabir pelaminan (tegak 9:16)**

   > Real textile photographed straight from the front in the same soft daylight and the same colors as the first image. One single tall curtain from a Minangkabau wedding dais, hanging on the left side of the image from the top edge to the bottom edge: deep maroon velvet with rich gold thread embroidery of curling leaves and flowers and small round mirrors, a gold fringe along its right edge, gathered and tied to the left with a thick gold cord and tassel at two thirds of its height, so the right side opens in one long graceful curve. The folds are deep and natural. The curtain covers the left third of the image, the rest is empty. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the curtain. No frame, no people. No text. Portrait 9:16, high resolution.

17. **Garis pembatas (mendatar 3:2)**

   > Same handwoven songket style, thread texture, lighting and colors as the first image. Four separate long horizontal border strips, stacked with wide empty space between them, each one perfectly straight, evenly repeating, and reaching from the left edge to the right edge of the image: a hanging row of tongue-shaped maroon velvet panels (lidah-lidah) with gold embroidery and small gold tassels, straight on top; a carved wooden beam in red, black and gold with a repeating row of curling S shapes; a songket band with a row of tall gold stepped triangles on maroon, straight on both edges; a low row of dense red roses, jasmine and croton leaves with a flat bottom edge. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the strips. No people. No text. Landscape 3:2, high resolution.

18. **Latar sampul (tegak 9:16)**

   > Same handwoven songket style and colors as the first image. A full background scene with lots of empty space: an evening sky that changes slowly from deep maroon at the top to a soft gold glow near the bottom, with a few very faint woven cloud lines; at the very bottom a low dark ridge of hills. The middle is calm, because light text will be placed there. The scene fills the whole image to every edge. No sun, no building, no trees, no frame, no border, no people, no blue. No text. Portrait 9:16, high resolution.

19. **Latar pembuka (tegak 9:16)**

   > Same handwoven songket style as the first image, but very pale and soft, as if seen through morning mist. A full background scene with lots of empty space: the upper two thirds is an ivory and pale gold morning sky with very faint woven cloud lines; the lower third is a misty highland meadow with soft grass, a narrow stream and a few stones. No sun, no mountain, no building, no large trees, because they will be added later. Low contrast and calm. The scene fills the whole image to every edge. No frame, no border, no people, no blue. No text. Portrait 9:16, high resolution.

20. **Latar malam (tegak 9:16)**

   > Same handwoven songket style and colors as the first image. A full night background scene in very deep maroon, almost black: areca palms and broad trees on both sides, small brass oil lamps glowing warm along a stone path at the bottom, tiny gold woven stars and a few fireflies. The middle and upper part is calm and dark, because light text will be placed there. The scene fills the whole image to every edge. No moon, no building, no frame, no border, no people, no blue. No text. Portrait 9:16, high resolution.

21. **Kain gading (tegak 9:16)**

   > Same lighting as the first image. A flat piece of ivory silk seen straight from above, with a fine visible weave and a very faint, evenly spaced songket pattern of tiny eight-petal flowers in almost the same ivory. Extremely low contrast, almost plain, because text will be placed on it. Even lighting over the whole cloth, no folds, no wrinkles, no shadows. The cloth fills the whole image to every edge. No frame, no border, no blue. No text. Portrait 9:16, high resolution.

22. **Kain songket marun (persegi 1:1)**

   > Real handwoven Minangkabau songket cloth seen straight from above: a regular diagonal grid of small diamonds in antique gold thread on deep maroon silk, each diamond holding one small eight-petal flower. All diamonds have exactly the same size and spacing. The gold is matte and the cloth is quiet, not shiny. Even lighting, no folds, no wrinkles, no shadows, no perspective. The pattern fills the whole image to every edge. No frame, no border, no blue. No text. Square image, high resolution.

23. **Potret dan foto berdua (tegak 2:3)**

   > Use the same couple as in the attached photo. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Elegant Minangkabau wedding portrait session, real photography, soft natural daylight, warm calm colors, on the wooden veranda of a carved traditional house in the highlands of West Sumatra. The woman wears an ivory hijab that covers her hair and neck, a wide golden suntiang crown of many small flowers, a loose long-sleeved maroon velvet baju kuruang with gold embroidery that covers her fully, and a maroon and gold songket skirt. The man wears a maroon velvet jacket with gold embroidery over a white shirt, a pleated songket saluak head cloth, a songket cloth around the waist and dark trousers. Photo 1: the woman alone, half body, looking at the camera with a soft smile, face centered, clear space above the crown. Photo 2: the man alone, half body, looking at the camera with a soft smile, face centered, clear space above the head. Photo 3: both sitting side by side on a carved wooden bench. Photo 4: both standing in front of a carved red and gold wooden wall. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

24. **Momen berdua (tegak 2:3)**

   > Same couple, same clothes and same light as the previous image. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Photo 1: both walking slowly along a path between golden rice fields, laughing. Photo 2: both standing under one golden yellow ceremonial umbrella with a fringe, looking at each other. Photo 3: a close-up of their hands holding a small brass bowl of betel leaves and jasmine, her fingertips colored with red henna, the songket cloth visible. Photo 4: both seen from behind, looking at a misty green valley from the yard of a traditional house. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

## Palang Pintu

Semua gambar dibuat pemilik proyek dengan AI memakai prompt di bawah, lalu dipotong dan dikemas oleh `tools/palang-pintu/` (lihat README di sana). Tidak ada model 3D. Latarnya biru, karena catnya merah, kuning, dan hijau.

- `public/assets/palang-pintu/*.webp` adalah komponen, latar, dinding, tegel, dan garis pembatas. `*-garis.webp` dan `*-waktu.webp` adalah garis gergaji dan urutan catnya, dihitung dari gambar yang sama.
- Jawara muda yang memberi salam menghadap ke kiri di prompt 7, jadi pemilik proyek membuatnya sekali lagi menghadap ke kanan. Kain di bahunya dicat ulang supaya sama dengan dua pose lainnya.
- Kusen dan daun pintu (`kusen`, `daun-*`), daun pintu masjid, serta roda opelet dipotong dari gambar utuhnya, supaya bisa bergerak sendiri.
- `public/assets/palang-pintu/foto/*.webp` adalah pasangan fiktif berbusana Betawi. Pasangan ini tidak nyata, dan fotonya hanya dipakai di demo (`src/palang-pintu-contoh.js`).
- `public/assets/palang-pintu/sampul.webp` dipotret dari desainnya sendiri.
- Huruf: **Milonga** (nama dan judul) dan **Rambla** (isi), dari Google Fonts, dipotong ke huruf Latin. Keduanya berlisensi SIL Open Font License; teks lisensinya ada di `public/assets/fonts/milonga-OFL.txt` dan `rambla-OFL.txt`.

### Prompt

1. **Rumah kebaya (mendatar 3:2)**

   > Hand-carved and hand-painted wooden folk art from an old Betawi house in Jakarta, photographed straight from the front like an object in a museum catalogue. The whole piece is built from flat layers of teak, sawn into clean shapes and stacked a few millimetres deep; the details are carved in low relief and then painted by hand in matte house paint. Fine brush strokes, small chisel marks and slightly worn paint along the edges are visible, so real wood shows through here and there. Very fine detail in every part. Soft even daylight. Limited palette: turmeric yellow, pale jade green like the shell of a salted duck egg, deep leaf green, chili red, cream white, a touch of warm pink, dark teak brown. Real painted wood: not plastic, not glossy, not clay, not a 3D render, not flat vector, not cartoon, not paper, not pixel art. Subject: one traditional Betawi rumah kebaya, exact front view, symmetrical: a wide red-brown clay tile roof whose front slope folds lower over the terrace; a long eave trim of hanging pointed triangles (gigi balang) in yellow and green; an open front terrace with four slim wooden posts and a low carved railing (langkan) that is open in the middle; behind it a turmeric yellow plank wall with one double louvred door in the middle and two tall louvred windows on each side, all jade green with cream lines; three low steps with patterned cement tiles. The whole house is visible, not cropped. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No ground. No blue or purple in the house. No people. No text. Landscape 3:2, high resolution.

2. **Ondel-ondel (persegi 1:1)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Two separate Betawi ondel-ondel, the giant festival puppets of Jakarta, full figure, exact front view, both the same height. Left: the male, with a red face, thick black eyebrows and moustache, calm round eyes, a dark leaf green jacket with cream buttons, and a checked cloth across his chest. Right: the female, with a cream white face, red lips, a small red ornament on her forehead, a turmeric yellow kebaya with small carved flowers and a chili red sash across her chest. Both have a wide barrel-shaped body in a long patterned cloth that reaches the ground, arms hanging down, dark palm-fibre hair, a carved golden crown, and a big round fan of many long thin kembang kelapa sticks rising from the crown, wrapped in fringed paper in red, yellow, green, cream and warm pink. Friendly and dignified, not scary, not comical. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the puppets. No text. Square image, high resolution.

3. **Jakarta, atap, pohon, kali (mendatar 3:2)**

   > Same painted wooden style, lighting and colors as the first image, but without any cream cut-out edge around the shapes. Four separate long horizontal landscape strips, stacked with wide empty space between them. Every strip is completely filled, runs off the left edge and the right edge of the image, and has a natural uneven silhouette on top and a flat bottom edge. Strip 1: the far skyline of Jakarta, with the National Monument (Monas) in the middle and simple modern towers beside it, in pale jade and pale yellow like in morning haze. Strip 2: a crowded row of old red-brown clay tile roofs with treetops between them. Strip 3: a dense row of coconut palms, rambutan trees full of red fruit, star fruit trees and banana plants, with foliage filling every gap between the trunks. Strip 4: a calm green river in front of a low grassy bank with taro leaves, a few stones and small flowers. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the strips. No people, no vehicles. No text. Landscape 3:2, high resolution.

4. **Matahari, awan, layangan, opelet (mendatar 3:2)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Five separate pieces: one large full round sun in turmeric yellow with short carved rays and a carved flower inside; one long low cloud with softly curled ends in cream and pale jade; one smaller cloud of the same kind; one diamond-shaped kite in red, yellow and green with a long ribbon tail; one opelet, the small old Jakarta minibus from the 1950s with a rounded front and a wooden passenger cabin with open side windows, exact side view, driving to the right, painted jade green and cream, decorated for a wedding with garlands of red and cream flowers along the roof, two whole round wheels, empty inside. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the pieces. No people, no road, no brand, no number plate. No text. Landscape 3:2, high resolution.

5. **Elang bondol (persegi 1:1)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. The same brahminy kite, the mascot bird of Jakarta, with chestnut brown wings and body and a white head and chest, calm and gentle, in four separate poses: perched with folded wings, facing right; perched with folded wings, facing left with the head turned; flying in side view to the right with both wings raised; flying in side view to the right with both wings lowered. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the birds. No branches. No text. Square image, high resolution.

6. **Pintu, palang, papan nama (persegi 1:1)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Three separate pieces, exact front view, symmetrical. Piece 1, tall and large: one pair of Betawi wooden front doors, both closed and meeting exactly in the middle, each with louvres in the upper half and one carved flower panel in the lower half, jade green with cream and turmeric yellow lines, with a simple carved door frame and a row of flower fretwork above. Piece 2, long and thin: one heavy straight wooden bar for barring a door, chili red with yellow carved flowers at both ends. Piece 3, wide 4:3: one empty wooden signboard with a carved leaf-and-flower border in green, red and yellow, two short chains on its top edge, and a large completely plain cream centre. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the pieces. No text. Square image, high resolution.

7. **Dua jawara (persegi 1:1)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Six separate full-body figures of two Betawi silat masters, in two rows of three, all the same height, kind faces, natural proportions, natural hands, no weapons. Top row, the same young man three times, always facing right, in a loose cream sadariah shirt, loose black trousers, a green belt, a black peci cap and a checked sarong over one shoulder: 1. low silat stance with both hands open; 2. stepping forward with one open palm pushed out; 3. standing upright with a small bow and his right hand on his chest. Bottom row, the same older man with a grey moustache three times, always facing left, in a loose chili red shirt, loose black trousers, a yellow belt and a black peci cap, in the same three poses. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the figures. No text. Square image, high resolution.

8. **Petasan dan kembang api (persegi 1:1)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Seven separate pieces: one long vertical string of small red paper firecrackers hanging straight down; three round fireworks bursts seen from the front, each made of thin carved rays and dots, one mostly yellow, one mostly red, one mostly jade green; three small triangular paper flags in red, yellow and green. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the pieces. No smoke, no glow. No text. Square image, high resolution.

9. **Tanjidor (mendatar 3:2)**

   > Real objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and warm colors as the first image. Metal reflects only warm light, never blue. The instruments of a tanjidor, the old Betawi brass band. Five separate objects: one tuba standing upright with its bell up; one trombone standing upright; one cornet standing upright on its bell; one large wooden side drum with a cream skin seen from the front, painted jade green with yellow lines and laced with cream rope; one wooden drum mallet with a round felt head. The brass is old, warm and softly worn. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the objects. No people. No text. Landscape 3:2, high resolution.

10. **Masjid kecil dan sirih nanas (persegi 1:1)**

   > Real objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and warm colors as the first image. Metal reflects only warm light, never blue. Three separate objects: one miniature mosque as carried in a Betawi wedding procession, about knee high, made of painted wood in cream, turmeric yellow and leaf green, exact front view, symmetrical, with one round dome, four slim corner towers, small windows of yellow paper and one closed double door in the middle; one sirih nanas, a ripe pineapple standing in a brass bowl, wrapped in neat cones of fresh betel leaves with red roses between them; one small round brass tray with two gold wedding rings on a cream cushion. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the objects. No people. No text. Square image, high resolution.

11. **Kerak telor dan bir pletok (persegi 1:1)**

   > Real objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and warm colors as the first image. Metal reflects only warm light, never blue. Seven separate items: one round clay charcoal stove with orange glowing embers, seen from the front; one small black iron wok with a wooden handle to the right, seen from the front and slightly from above, with a golden kerak telor omelette inside; the same wok turned upside down with the omelette still sticking to it, handle to the right; one round finished kerak telor on a piece of banana leaf, topped with toasted coconut and fried shallots; one small woven palm-leaf hand fan; one clear glass of deep red bir pletok with a stick of lemongrass; one enamel plate of nasi uduk with a sliced omelette, crackers and red chili. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the items. No people, no smoke. No text. Square image, high resolution.

12. **Roti buaya dan hantaran (persegi 1:1)**

   > Real objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and warm colors as the first image. Metal reflects only warm light, never blue. Five separate items: one large crocodile-shaped bread (roti buaya), golden brown and freshly baked, side view, facing right, with neat rows of dough scales, a curved tail and a sweet simple face; one slightly smaller crocodile-shaped bread of the same kind, side view, facing left, with one tiny baby crocodile bread on its back; one wooden sie, a large square gift box with a closed lid, painted red and gold with carved flowers; one jung, a small wooden model boat filled with fresh tropical fruit; one neat stack of three folded Betawi batik cloths in yellow, green and red with a row of tall bamboo-shoot triangles. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the items. No people. No text. Square image, high resolution.

13. **Kepala ondel-ondel dan kembang kelapa (persegi 1:1)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Use the same two ondel-ondel as in the second image. Seven separate pieces. Two large busts, exact front view: the male and the female, only head, golden crown and shoulders, with nothing standing on top of the crown. Five single kembang kelapa sticks, each one long, thin, straight and vertical, wrapped in short fringed paper that gets fuller toward the top, with a bare thin lower end: one red, one yellow, one green, one cream, one warm pink. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the pieces. No text. Square image, high resolution.

14. **Siangko dan alpie (persegi 1:1)**

   > Use the attached photo of a real Betawi bride and groom as the exact shape reference. Real objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and warm colors as the first image. Metal reflects only warm light, never blue. Two separate objects, symmetrical, exact front view. Object 1, large: one siangko, the golden crown of a Betawi bride, a wide rounded band of fine gold filigree with small golden phoenixes, many trembling golden flowers on thin stems along the top, and two bundles of thin gold bead strings hanging down at the left and right ends. The space below the crown where the face would be is empty and shows the background color. Object 2, smaller: one alpie, the tall round turban of a Betawi groom, wound from white and gold cloth, with three strands of white jasmine hanging down on its left side. No heads, no mannequins. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the objects. No text. Square image, high resolution.

15. **Rangkaian bunga (mendatar 3:2)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Two separate lush flower arrangements: one wide low arrangement with a flat bottom edge, higher on the left side; one corner arrangement for the bottom left corner. Both are dense and layered, with red hibiscus, cream roses, jasmine, yellow champak, warm pink bougainvillea, cream frangipani, taro leaves, betel leaves, palm leaves and a few short colorful kembang kelapa sticks. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the flowers. No vase. No text. Landscape 3:2, high resolution.

16. **Bunga, daun, buah satuan (persegi 1:1)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Ten separate plant pieces, each on its own: one red hibiscus, one cream rose, one open jasmine flower, one yellow champak flower, one small cluster of warm pink bougainvillea, one cream frangipani flower, one heart-shaped betel leaf, one large taro leaf, one short curved palm leaf, one small rambutan twig with three red fruits and two leaves. Seen from the front, finely carved and painted. Each one complete, not cropped, not touching another, wide empty space around it. Every wooden piece is sawn out neatly along its own shape with a thin cream-painted edge: no board behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the pieces. No text. Square image, high resolution.

17. **Bingkai foto (persegi 1:1)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Two separate empty photo frames, exact front view, symmetrical: one upright oval frame, carved with leaves and flowers in jade green, turmeric yellow and chili red; one upright rectangular frame with a 2:3 opening, shaped like a small house front, with a low gable on top, a row of small hanging gigi balang triangles under the gable, slim carved posts at both sides and a small carved railing at the bottom. The openings are completely empty and show the background color. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the frames. No text. Square image, high resolution.

18. **Garis pembatas (mendatar 3:2)**

   > Same hand-carved and hand-painted wooden folk-art style, brush strokes, lighting and colors as the first image. Four separate long horizontal border strips, stacked with wide empty space between them, each one perfectly straight, evenly repeating, and reaching from the left edge to the right edge of the image: a hanging gigi balang trim of pointed triangles with a small round hole in each one, yellow and green, straight on top; a low terrace railing (langkan) with a row of carved flat posts in green, yellow and red between two straight beams, with open gaps that show the background color; a flat band of old Betawi cement floor tiles in cream, jade green and red, straight on both edges; a low row of dense hibiscus, jasmine, bougainvillea and taro leaves with a flat bottom edge. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue or purple in the strips. No people. No text. Landscape 3:2, high resolution.

19. **Dinding papan (tegak 9:16)**

   > Same lighting as the first image. A flat old house wall of wide vertical teak planks, painted by hand in one quiet matte cream color, seen straight from the front. Soft brush strokes, thin gaps between the planks and a few tiny worn spots. Very low contrast, almost plain, because text will be placed on it. Even lighting over the whole wall, no shadows, no nails, no objects. The wall fills the whole image to every edge. No frame, no border, no blue. No text. Portrait 9:16, high resolution.

20. **Latar pembuka (tegak 9:16)**

   > Same painted wooden style as the first image, but very pale and soft, as if seen through morning mist. A full background scene with lots of empty space: the upper two thirds is a cream and pale turmeric yellow morning sky painted on smooth wooden planks, with a few very faint cloud lines; the lower third is a misty village yard with soft grass, a narrow earth path and a few low plants. No sun, no building, no large trees, no river, because they will be added later. Low contrast and calm. The scene fills the whole image to every edge. No frame, no border, no people, no blue. No text. Portrait 9:16, high resolution.

21. **Latar malam (tegak 9:16)**

   > Same painted wooden style and colors as the first image. A full night background scene in very deep leaf green, almost black: coconut palms and banana plants on both sides, strings of small warm light bulbs hanging in gentle curves near the very top, a few small oil lamps glowing along a tiled path at the bottom. The middle and upper part is calm and dark, because light text will be placed there. The scene fills the whole image to every edge. No moon, no building, no frame, no border, no people, no blue. No text. Portrait 9:16, high resolution.

22. **Tegel (persegi 1:1)**

   > Real old Betawi cement floor tiles seen straight from above: a regular square grid of identical tiles, each with one eight-petal flower and four corner leaves in pale jade green, soft yellow and a little faded red on cream. All tiles have exactly the same size and spacing. Matte, slightly worn, quiet and low in contrast. Even lighting, no perspective, no shadows. The pattern fills the whole image to every edge. No frame, no border, no blue. No text. Square image, high resolution.

23. **Potret dan foto berdua (tegak 2:3)**

   > Use the same couple as in the attached photo. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Elegant Betawi wedding portrait session, real photography, soft natural daylight, warm clear colors, on the terrace of an old Betawi house in Jakarta with yellow plank walls and green louvred doors. The woman wears an ivory hijab that covers her hair and neck, a golden siangko crown with small trembling flowers and no face veil, a loose long-sleeved chili red tuaki blouse with gold sequin embroidery that covers her fully, and a wide floor-length red and gold skirt. The man wears a long white gown under a long open chili red robe with gold embroidery, a sash across his chest, and a tall white and gold alpie turban with three strands of jasmine on one side. Photo 1: the woman alone, half body, looking at the camera with a soft smile, face centered, clear space above the crown. Photo 2: the man alone, half body, looking at the camera with a soft smile, face centered, clear space above the turban. Photo 3: both sitting side by side on a carved wooden bench on the terrace. Photo 4: both standing in front of the closed green louvred doors. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

24. **Momen berdua (tegak 2:3)**

   > Same couple, same clothes and same light as the previous image. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Photo 1: both walking in a narrow green village lane, laughing, with two ondel-ondel puppets softly blurred behind them. Photo 2: both sitting in an old green opelet minibus with open wooden windows, looking at each other. Photo 3: a close-up of their hands holding a small crocodile-shaped bread together, her fingertips colored with red henna, the embroidered sleeves visible. Photo 4: both seen from behind on the terrace, looking at a yard with coconut palms in the late afternoon light. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

## Walasuji

Semua gambar dibuat pemilik proyek dengan AI memakai prompt di bawah, lalu dipotong dan dikemas oleh `tools/walasuji/` (lihat README di sana). Tidak ada model 3D. Latarnya biru, karena warnanya magenta, koral, dan hijau.

- `public/assets/walasuji/*.webp` adalah komponen, latar, kain, dan garis pembatas.
- `layar-1` sampai `layar-7` dan `lambung` dipotong dari satu gambar pinisi, lalu dibalik supaya haluannya ke kanan. `gulungan` dan `tiang` dipotong dari lontar gulungnya.
- `latar-malam` diterangkan ke arah plum, karena gambarnya hampir hitam.
- `public/assets/walasuji/foto/*.webp` adalah pasangan fiktif berbusana Bugis-Makassar. Pasangan ini tidak nyata, dan fotonya hanya dipakai di demo (`src/walasuji-contoh.js`).
- `public/assets/walasuji/sampul.webp` dipotret dari desainnya sendiri.
- Huruf: **Fondamento** (nama dan judul), **Gudea** (isi), dan **Noto Sans Buginese** (aksara Lontara), dari Google Fonts. Ketiganya berlisensi SIL Open Font License; teks lisensinya ada di `public/assets/fonts/fondamento-OFL.txt`, `gudea-OFL.txt`, dan `notosansbuginese-OFL.txt`.

### Prompt

1. **Kapal pinisi (tegak 2:3)**

   > Handmade textile art from South Sulawesi silk, photographed straight from the front like an object in a museum catalogue. Everything is built from many cut pieces of real silk organza and fine plain-woven silk, laid over each other so that the colors grow deeper wherever two layers overlap; every piece is hemmed by hand with one thin gold thread. The fine weave, the soft sheen and small natural folds of the cloth are clearly visible. Very fine detail in every part. Soft even daylight. Limited palette: bright magenta, warm coral, saffron yellow, sea green, leaf green, cream, pale gold, and very dark reddish plum for lines and wood. Real silk: not paper, not felt, not embroidery, not watercolor, not plastic, not a 3D render, not flat vector, not cartoon. Subject: one traditional South Sulawesi pinisi schooner, exact side view, sailing to the right, shown twice, one above the other with wide empty space between them, both exactly the same size and shape. The ship has a long, low, dark plum hull with a gold line along it, a raised pointed bow with a long bowsprit, two masts with the front one taller, a small low deckhouse and thin gold ropes. Top ship: all seven sails open and full of wind, each sail in its own color: three triangular jibs in front in saffron, coral and cream, two very large main sails in magenta and sea green, and two small triangular topsails above them in pale gold and leaf green. Bottom ship: the same ship with every sail removed, only the bare masts, booms and ropes. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No water. No blue, violet or purple in the ships. No people, no flag. No text. Portrait 2:3, high resolution.

2. **Gerbang walasuji (tegak 2:3)**

   > Same lighting, colors and level of detail as the first image. One tall walasuji, the ceremonial wedding gate of the Bugis and Makassar people, exact front view, perfectly symmetrical, standing free. It is made of real split bamboo strips crossed diagonally over and under each other into an open lattice of even diamond shapes, tied with thin gold cord. Two wide lattice pillars at the left and right, joined at the top by a wide lattice beam, and above it a low triangular gable in three stepped tiers. Young yellow-green coconut leaves are folded into neat hanging fringes along the beam and the gable. Bunches of magenta, saffron and sea green silk, small gold beads and jasmine decorate the corners and the feet of the pillars. The opening in the middle is very large, about two thirds of the width, completely empty, and shows the background color; the small diamond gaps in the lattice show the background color too. The whole gate is visible, not cropped. Flat solid pure blue background (#0000FF), no gradient, no shadows. No ground, no curtain. No blue, violet or purple in the gate. No people. No text. Portrait 2:3, high resolution.

3. **Karst, nipah, ombak (mendatar 3:2)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Four separate long horizontal landscape strips, stacked with wide empty space between them. Every strip is completely filled, runs off the left edge and the right edge of the image, and has a natural uneven silhouette on top and a flat bottom edge. Strip 1: the steep rounded limestone towers of Rammang-Rammang in many overlapping layers of pale sea green and pale cream silk, like in morning haze. Strip 2: a dense bank of nipah palms and coconut palms in leaf green and saffron, with leaves filling every gap. Strip 3: a wide sea wave made of many long flowing layers of sea green silk with small curled crests. Strip 4: a lower front wave in lighter sea green and cream silk with soft foam edges in gold thread. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the strips. No people, no boats. No text. Landscape 3:2, high resolution.

4. **Matahari, awan, perahu, lentera (mendatar 3:2)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Seven separate pieces: one large full round sun made of overlapping circles of saffron, coral and pale gold silk; one long low cloud with softly curled ends in cream and pale coral silk; one smaller cloud of the same kind; one thin crescent moon in pale gold silk; one small old wooden fishing boat with an outrigger and one triangular coral sail, exact side view, sailing to the right; one round hanging lantern of saffron silk with a gold tassel; one tall hanging lantern of magenta silk with a gold tassel. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the pieces. No people, no water, no glow. No text. Landscape 3:2, high resolution.

5. **Kupu-kupu Bantimurung (persegi 1:1)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Six separate butterflies, inspired by the butterflies of Bantimurung in South Sulawesi, with fine dark plum veins on their silk wings. Top row, three butterflies seen exactly from above with both wings fully open, perfectly symmetrical, head pointing up: one large birdwing with dark plum front wings and golden yellow hind wings; one dark plum swallowtail with a bright sea green band on each wing; one cream butterfly with coral wing tips. Bottom row, the same three butterflies in exact side view, wings closed and raised, facing right. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the butterflies. No flowers. No text. Square image, high resolution.

6. **Tirai dan kain nama (persegi 1:1)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Three separate pieces, exact front view. Piece 1, tall: one long silk curtain hanging straight down from a straight top edge, in soft vertical folds, woven in the large plaid of a Bugis lipa sabbe sarong in magenta, coral and saffron with thin gold lines, with a wide gold border along its right edge. Piece 2, tall: the mirror image of piece 1, with the gold border along its left edge. Piece 3, wide 3:2: one hanging silk banner with a thin gold rod along the top, a narrow plaid border in magenta and gold, short gold tassels along the bottom edge, and a large completely plain cream centre. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the pieces. No text. Square image, high resolution.

7. **Payung dan bendera (mendatar 3:2)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Eight separate pieces. Two ceremonial wedding umbrellas, open, seen exactly from the side, standing upright on long thin gold poles, with a deep curved silk canopy, a wide gold border and a long gold fringe: one magenta, one saffron. Four small vertical hanging banners of the same size and shape, each hanging from a short gold rod, twice as tall as wide, with a swallowtail bottom edge, a thin gold hem and a completely plain surface: one magenta, one coral, one sea green, one dark plum. One long horizontal flag attached to a short vertical gold rod on its left side, flying to the right in soft waves, with a swallowtail end, a narrow plaid border and a completely plain cream centre. One long string of small triangular silk pennants in all colors, hanging in one gentle curve. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the pieces. No text. Landscape 3:2, high resolution.

8. **Gandrang, puik-puik, kecapi (mendatar 3:2)**

   > Real handmade objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and the same colors as the first image. Metal reflects only warm light, never blue. Six separate objects: one gandrang, a large barrel-shaped Makassar drum lying on its side in front view, dark wood with two skin heads and tight rattan lacing; one curved wooden drum stick; one puik-puik, a small wooden oboe with a flared bell and thin silver discs hanging from it, standing upright; one Bugis kecapi, a long two-stringed lute shaped like a slim boat with a curved prow, carved and painted in dark plum and gold, lying horizontally; one round bronze gong with a raised centre, hanging on a short cord; one pair of short thin iron ringing sticks tied together with a red cord. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the objects. No people. No text. Landscape 3:2, high resolution.

9. **Bosara dan kue (persegi 1:1)**

   > Real handmade objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and the same colors as the first image. Metal reflects only warm light, never blue. Seven separate items: one bosara, the round footed serving tray of the Bugis and Makassar people, dark woven palm leaf with a gold rim, filled with neat rows of traditional small cakes in green, yellow, white and brown; one tall dome-shaped bosara cover, made of magenta silk with rows of gold trim and a small gold knob on top, exactly wide enough to cover the tray; one empty bosara tray of the same size; two barongko, soft banana puddings folded in fresh green banana leaf and closed with a small stick; one piece of sikaporo, a steamed cake with one yellow layer and one green layer; one small porcelain plate with golden round fried cakes dusted with sugar; one tall glass of saraba, a creamy light brown ginger drink. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the items. No people, no steam. No text. Square image, high resolution.

10. **Hantaran (persegi 1:1)**

   > Real handmade objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and the same colors as the first image. Metal reflects only warm light, never blue. Five separate items: one box-shaped walasuji carrier, a wide low basket of split bamboo lattice with diamond openings on four short legs, filled with a young coconut, a pineapple, bananas, a small jackfruit and oranges, decorated with magenta and gold silk; one neat stack of four folded lipa sabbe silk sarongs, each with a different plaid in magenta, saffron, sea green and coral with gold lines; one single folded lipa sabbe sarong in magenta and gold plaid; one small round gold tray with two plain gold wedding rings on a cream silk cushion; one small dark wooden box with a closed lid, gold corners and a gold flower. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the items. No people. No text. Square image, high resolution.

11. **Mappacci (persegi 1:1)**

   > Real handmade objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and the same colors as the first image. Metal reflects only warm light, never blue. The things used in mappacci, the henna night of the Bugis people. Eight separate items: one long rectangular pillow with seven neatly folded plaid silk sarongs stacked on top of it, all in magenta, saffron, sea green, coral and gold, seen from the front; one young rolled banana leaf, light green, standing upright; one small brass bowl with fresh green henna paste; one brass bowl full of white popped rice; one lit cream candle in a small brass holder; one single fresh jackfruit leaf, flat, seen from above; one single small henna twig with a few leaves; one flat round brass tray without decoration, seen exactly from above. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the items. No people, no hands. No text. Square image, high resolution.

12. **Lontar gulung (mendatar 3:2)**

   > Real handmade objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and the same colors as the first image. Metal reflects only warm light, never blue. The objects of an old Bugis palm-leaf manuscript that is wound on two reels and read like a cassette tape. Three separate objects: one wooden reading frame, exact front view, symmetrical: a low dark wooden base with two upright round spools, one at the left end and one at the right end, both wound with thick rolls of narrow golden palm-leaf strip, and nothing between the two spools, so that the wide space between them shows the background color; one single long straight strip of pale golden palm leaf, perfectly horizontal, about ten times longer than high, completely blank, with fine leaf fibres and slightly worn edges; one small iron writing knife with a carved wooden handle. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the objects. No writing, no letters. No text. Landscape 3:2, high resolution.

13. **Kipas Pakarena (persegi 1:1)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Five separate folding fans of the Makassar pakarena dance, exact front view, perfectly symmetrical, handles pointing straight down, each one fully open in a wide half circle, with thin gold ribs, sheer silk with fine folds, and a gold border with small beads: one very large in magenta; two medium ones in saffron and sea green; two smaller ones in coral and cream. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the fans. No people, no hands. No text. Square image, high resolution.

14. **Saloko dan songkok (persegi 1:1)**

   > Use the attached photo of a real Bugis-Makassar bride and groom as the exact shape reference. Real handmade objects photographed straight from the front like heirlooms in a museum catalogue, in the same soft even daylight and the same colors as the first image. Metal reflects only warm light, never blue. Two separate objects, symmetrical, exact front view. Object 1, large: one saloko, the golden crown of a Bugis-Makassar bride, a high curved band of finely worked gold with many pinang goyang, small golden flowers on thin trembling stems, standing up behind it like the tail of a peacock, and small gold drops at both ends. The space below the crown where the face would be is empty and shows the background color. Object 2, smaller: one songkok recca, the round cap of a Bugis groom, finely woven from dark palm fibre with a wide band of woven gold thread. No heads, no mannequins. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the objects. No text. Square image, high resolution.

15. **Rangkaian bunga (mendatar 3:2)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Two separate lush flower arrangements: one wide low arrangement with a flat bottom edge, higher on the left side; one corner arrangement for the bottom left corner. Both are dense and layered, with magenta orchids, coral hibiscus, cream jasmine, saffron champak, cream frangipani, nipah leaves, young coconut leaves folded into fringes, betel leaves and fern leaves, all made of silk. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the flowers. No vase. No text. Landscape 3:2, high resolution.

16. **Bunga dan daun satuan (persegi 1:1)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Ten separate plant pieces, each on its own: one magenta moth orchid flower, one coral hibiscus, one open cream jasmine flower, one saffron champak flower, one cream frangipani flower, one short spray of three small magenta orchids, one heart-shaped betel leaf, one long fern leaf, one short nipah palm leaf, one young coconut leaf folded into a neat zigzag fringe. Seen from the front, made of layered silk with gold hems. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the pieces. No text. Square image, high resolution.

17. **Bingkai foto (persegi 1:1)**

   > Same lighting, colors and level of detail as the second image. Two separate empty photo frames, exact front view, symmetrical: one upright rectangular frame with a 3:4 opening, shaped like the front of a Bugis noble house, with a triangular gable in three stepped tiers on top, slim pillars of diamond bamboo lattice at both sides, a low lattice railing at the bottom and small bunches of magenta and saffron silk at the corners; one upright oval frame of finely worked gold with small beads, wrapped here and there in magenta silk, with silk orchids at the bottom. The openings are completely empty and show the background color. Each one complete, not cropped, not touching another, wide empty space around it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the frames. No text. Square image, high resolution.

18. **Garis pembatas (mendatar 3:2)**

   > Same handmade silk collage style, layered sheer silk, thin gold hems, lighting and colors as the first image. Four separate long horizontal border strips, stacked with wide empty space between them, each one perfectly straight, evenly repeating, and reaching from the left edge to the right edge of the image: a low fence of split bamboo lattice with even diamond openings that show the background color, between two straight bamboo rails; a hanging gold trim with a row of small round gold coins and drops, straight on top; a flat band of lipa sabbe silk with a small plaid in magenta, saffron and sea green with gold lines, straight on both edges; a low row of dense silk orchids, jasmine, betel leaves and nipah leaves with a flat bottom edge. The silk overlaps silk only: the blue background never shows through the cloth, and every outer edge is clean and sharp. No board or paper behind it. Flat solid pure blue background (#0000FF), no gradient, no shadows. No blue, violet or purple in the strips. No people. No text. Landscape 3:2, high resolution.

19. **Kain dasar (tegak 9:16)**

   > Same lighting as the first image. One large sheet of very pale, almost white sea green silk, hanging flat and seen straight from the front. A fine visible weave, a very faint large plaid of thin pale gold lines, and a few long soft folds. Very low contrast, almost plain, because text will be placed on it. Even lighting over the whole cloth, no shadows, no objects. The cloth fills the whole image to every edge. No frame, no border. No text. Portrait 9:16, high resolution.

20. **Laut pagi (tegak 9:16)**

   > Same handmade silk collage style as the first image, but very pale and soft, as if seen through morning mist. A full background scene with lots of empty space: the upper two thirds is a morning sky of long horizontal layers of cream, pale saffron and pale coral silk; the lower third is a calm sea of pale sea green silk layers. The line between sky and sea is straight and level. No sun, no boats, no islands, no waves with crests, because they will be added later. Low contrast and calm. The scene fills the whole image to every edge. No frame, no border, no people. No text. Portrait 9:16, high resolution.

21. **Laut malam (tegak 9:16)**

   > Same handmade silk collage style as the first image. A full night background scene in very dark reddish plum, almost black: a night sky of long layered silk with tiny scattered gold beads as stars near the very top, dark limestone towers at both sides, and a calm dark sea at the bottom with thin gold thread reflections. The middle and upper part is calm and dark, because light text will be placed there. The scene fills the whole image to every edge. No moon, no boats, no lanterns, no buildings, no frame, no border, no people, no blue. No text. Portrait 9:16, high resolution.

22. **Laut senja (tegak 9:16)**

   > Same handmade silk collage style as the first image. A full sunset background scene: the upper two thirds is a glowing sky of many long horizontal layers of magenta, coral and saffron silk, darker at the top and brightest just above the horizon; the lower third is a sea of dark plum and coral silk layers with thin gold thread reflections. The line between sky and sea is straight and level. No sun, no boats, no islands, because they will be added later. The upper part is calm, because light text will be placed there. The scene fills the whole image to every edge. No frame, no border, no people, no blue. No text. Portrait 9:16, high resolution.

23. **Lipa sabbe (persegi 1:1)**

   > A real handwoven Bugis lipa sabbe silk cloth seen straight from above, perfectly flat and straight: a regular large plaid in magenta, coral and a little saffron, with thin sea green and gold lines, and tiny woven gold flowers inside every second square. All squares have exactly the same size and spacing. Fine silk weave and soft sheen, rich but calm. Even lighting, no perspective, no folds, no shadows. The pattern fills the whole image to every edge. No frame, no border, no blue. No text. Square image, high resolution.

24. **Potret dan foto berdua (tegak 2:3)**

   > Use the same couple as in the attached photo. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Elegant Bugis-Makassar wedding portrait session, real photography, soft natural daylight, fresh clear colors, on the wooden terrace of a large stilt house in South Sulawesi with bamboo lattice and silk curtains. The woman wears an ivory hijab that covers her hair and neck, a golden saloko crown with small trembling golden flowers and no face veil, a loose long-sleeved magenta baju bodo that is fully lined and opaque with gold edges, gold necklaces and wide gold bracelets, and a floor-length silk sarong in magenta and gold plaid. The man wears a closed sea green jas tutu jacket with gold buttons, a silk sarong in magenta and gold plaid over long trousers, and a dark songkok recca cap with a wide gold band. No weapons. Photo 1: the woman alone, half body, looking at the camera with a soft smile, face centered, clear space above the crown. Photo 2: the man alone, half body, looking at the camera with a soft smile, face centered, clear space above the cap. Photo 3: both sitting side by side on a low carved wooden bench. Photo 4: both standing on the wooden front stairs of the house. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.

25. **Momen berdua (tegak 2:3)**

   > Same couple, same clothes and same light as the previous image. A contact sheet of four separate photographs in a 2 by 2 grid with thin white gaps, each photograph upright 2:3. Photo 1: both walking on a wooden jetty, laughing, with a large wooden pinisi schooner softly blurred behind them. Photo 2: both sitting in a small wooden boat on a calm green river between limestone towers and nipah palms, looking at each other. Photo 3: a close-up of their hands holding a folded plaid silk sarong together, her fingertips colored with henna, the gold bracelets visible. Photo 4: both seen from behind on a beach, looking at a pinisi schooner on the horizon at sunset. Natural hands, natural skin texture, no text, no watermark. Portrait 2:3, high resolution.
