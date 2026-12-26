# Aset template undangan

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
