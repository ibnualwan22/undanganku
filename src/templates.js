import { judulHelat } from './helat.js';

export const DEFAULT_TEMPLATE_ID = 'floral-reverie';
/** An invitation made to order. It is sold and listed like a design, but has none until somebody has made it. */
export const CUSTOM = { id: 'custom', name: 'Custom', category: 'Dibuat khusus', letters: 'DM Sans', short: 'Kami rancang dari tema, warna, dan cerita kalian sendiri.', preview: '' };

// Only ready templates can create or render an invitation. Planned concepts
// remain visible in the catalogue without pretending to have a working preview.
// The front page uses `letters` (the design's own typeface, declared in src/home.css), `short`, and the cover in
// public/assets/katalog/ID.webp. `group` (a key of `groups`) is only where a design starts out: the admin arranges
// categories and prices under Katalog. `tier` once was the price group; shops that still have the two old prices
// take the price of each design from it (see server/shop.mjs).
export const groups = { adat: 'Adat Nusantara', bunga: 'Bunga & taman', arab: 'Arab & Mesir', foto: 'Foto', jelajah: 'Bisa dijelajahi' };

export const templates = [
  {
    id: DEFAULT_TEMPLATE_ID,
    tier: 'klasik',
    group: 'bunga', letters: 'Cormorant', short: 'Bunga cat air dengan hijau sage yang tenang.',
    name: 'Floral Reverie',
    description: 'Bunga cat air, ivory hangat, dan hijau sage. Romantis dan tenang.',
    category: 'Floral', status: 'ready',
    palette: ['#f8f6ef', '#50624b', '#d9b8af'],
    decoration: '/assets/floral-watercolor.png',
    preview: '/demo/floral-reverie',
  },
  {
    id: 'sunset-bloom',
    tier: 'klasik',
    group: 'bunga', letters: 'Cormorant', short: 'Bunga jingga dan terakota, hangat seperti sore.',
    name: 'Sunset Bloom',
    description: 'Bunga taman yang rimbun, terracotta, jingga, dan kuning lembut. Hangat dan penuh perayaan.',
    category: 'Floral', status: 'ready',
    palette: ['#fff3d9', '#a3472d', '#e6ad49'],
    decoration: '/assets/sunset-bloom.webp',
    preview: '/demo/sunset-bloom',
  },
  {
    id: 'monochrome-vows', tier: 'klasik', name: 'Monochrome Vows', layout: 'portrait', status: 'ready', category: 'Portrait',
    group: 'foto', letters: 'Cormorant', short: 'Potret hitam putih yang tegas.',
    description: 'Potret separuh wajah, hitam-putih, dan tipografi editorial. Intim, tegas, dan sinematik.',
    palette: ['#111111', '#ffffff', '#999999'], decoration: '',
    preview: '/demo/monochrome-vows',
  },
  {
    id: 'champagne-vows', tier: 'klasik', name: 'Champagne Vows', layout: 'portrait', status: 'ready', category: 'Portrait',
    group: 'foto', letters: 'Cormorant', short: 'Potret lembut dengan aksen emas.',
    description: 'Potret separuh wajah, ivory, charcoal, dan aksen champagne gold. Hangat, anggun, dan personal.',
    palette: ['#f5f0e5', '#282725', '#c5a86b'], decoration: '',
    preview: '/demo/champagne-vows',
  },
  {
    id: 'karpet-sadu', name: 'Karpet Sadu', layout: 'immersive', status: 'ready', category: 'Arab 3D', arabic: true,
    group: 'arab', letters: 'Kufam', short: 'Karpet tenun digelar menyusuri kota merah.',
    description: 'Karpet tenun digelar menyusuri kota merah, dari pagi sampai malam. Kamera berjalan di setiap slide.',
    palette: ['#ea6147', '#b4161c', '#1f8f86'], decoration: '', poster: '/assets/scenes/karpet-art.webp',
    preview: '/demo/karpet-sadu',
  },
  {
    id: 'tirai-maroon', name: 'Tirai Maroon', layout: 'immersive', status: 'ready', category: 'Arab 3D', arabic: true,
    group: 'arab', letters: 'Aref Ruqaa', short: 'Tirai beludru terbuka ke pelaminan berlilin.',
    description: 'Tirai beludru terbuka satu per satu: pelaminan, ruang akad, jamuan, dan ratusan lilin.',
    palette: ['#4d0817', '#f0d3bb', '#c9a274'], decoration: '', poster: '/assets/scenes/tirai-art.webp',
    preview: '/demo/tirai-maroon',
  },
  {
    id: 'taman-melati', name: 'Taman Melati', layout: 'immersive', status: 'ready', category: 'Floral',
    group: 'bunga', letters: 'IM Fell', short: 'Pintu gebyok terbuka ke taman yang sedang mekar.',
    description: 'Pintu gebyok terbuka ke taman tropis. Tangkai tumbuh, bunga mekar satu per satu, dan setiap doa menambah satu melati.',
    palette: ['#f6eedc', '#24483a', '#e0a94a'], decoration: '', poster: '/assets/taman/sampul.webp',
    preview: '/demo/taman-melati',
  },
  {
    id: 'hanami', name: 'Hanami', layout: 'immersive', status: 'ready', category: 'Floral',
    group: 'bunga', letters: 'Shippori', short: 'Jalan sakura dari pagi sampai malam berlampion.',
    description: 'Pintu kertas bergeser ke jalan sakura: pagi di taman, sore di jembatan merah, malam berlampion. Setiap doa menjadi satu bangau kertas.',
    palette: ['#f5dfd6', '#b03427', '#2f3d69'], decoration: '', poster: '/assets/hanami/sampul.webp',
    preview: '/demo/hanami',
  },
  {
    id: 'taman-riyadh', name: 'Taman Riyadh', layout: 'immersive', status: 'ready', category: 'Arab',
    group: 'arab', letters: 'Aref Ruqaa', short: 'Gerbang ukir, lentera kuningan, mawar Damaskus.',
    description: 'Gerbang ukir Andalusia terbuka ke halaman taman Arab berkabut pagi. Lentera kuningan berayun, mawar Damaskus mekar, dan setiap doa menambah satu melati.',
    palette: ['#f4ead6', '#6e3d1e', '#b6843d'], decoration: '', poster: '/assets/riyadh/sampul.webp',
    preview: '/demo/taman-riyadh',
  },
  {
    id: 'sungai-nil', name: 'Sungai Nil', layout: 'immersive', status: 'ready', category: 'Mesir',
    group: 'arab', letters: 'Nil Pahat', short: 'Naik perahu melewati teratai dan piramida.',
    description: 'Tamu naik perahu: teratai di pagi hari, piramida saat senja, lalu tepi Kairo lama yang berlampion. Nama kalian tertulis dalam hieroglif, dan setiap doa menyalakan satu fanus.',
    palette: ['#efd9a4', '#17404a', '#a3431a'], decoration: '', poster: '/assets/nil/sampul.webp',
    preview: '/demo/sungai-nil',
  },
  {
    id: 'kelir', name: 'Kelir', layout: 'immersive', status: 'ready', category: 'Wayang',
    group: 'adat', letters: 'Kelir', short: 'Rama dan Shinta berlakon di atas awan.',
    description: 'Gunungan berputar dan kelir terbuka: Rama dan Shinta berlakon di atas awan, dari malam di pendopo sampai fajar di sawah. Setiap doa menumbuhkan satu daun emas di gunungan.',
    palette: ['#f3e3bf', '#574334', '#c98f4a'], decoration: '', poster: '/assets/kelir/sampul.webp',
    preview: '/demo/kelir',
  },
  {
    id: 'kampung', name: 'Kampung Hajatan', layout: 'peta', status: 'ready', category: 'Interaktif',
    group: 'jelajah', letters: 'Jersey 15', short: 'Tamu berjalan di kampung hajatan, seperti gim pixel.',
    description: 'Undangan yang bisa dijelajahi seperti gim pixel. Tamu memilih tokoh, berjalan di kampung Jawa, menemui mempelai di pelaminan, dan mengisi buku tamu. Yang akan hadir ikut muncul di peta bersama nama dan ucapannya.',
    palette: ['#5f7d2e', '#8a2c3c', '#f8ebcd'], decoration: '', poster: '/assets/kampung/sampul.webp',
    preview: '/demo/kampung',
  },
  {
    id: 'istana', name: 'Pesta Istana', layout: 'peta', status: 'ready', category: 'Interaktif',
    group: 'jelajah', letters: 'Jacquard 24', short: 'Tamu masuk kastel dan menghadap singgasana.',
    description: 'Dongeng kerajaan yang bisa dijelajahi. Tamu menjadi bangsawan, putri, atau ksatria, masuk lewat gerbang kastel, menghadap putri dan pangeran di singgasana, lalu mengisi buku tamu. Yang akan hadir ikut muncul bersama nama dan ucapannya, dan malam hari seekor naga kecil menemani berkeliling.',
    palette: ['#2f57bd', '#e2ad48', '#fbf3dc'], decoration: '', poster: '/assets/istana/sampul.webp',
    preview: '/demo/istana', brideChoice: true,
  },
  {
    id: 'photobox', name: 'Photobox', layout: 'immersive', status: 'ready', category: 'Galeri foto', sheets: true,
    group: 'foto', letters: 'Gasoek', short: 'Foto kalian tercetak lembar demi lembar, sampai 30 foto.',
    description: 'Tirai studio terbuka, hitungan 3-2-1, lalu foto kalian keluar tercetak lembar demi lembar. Grid-nya selalu rapi untuk 8 sampai 30 foto, dan setiap doa ditempel dengan bingkai pilihan tamunya.',
    palette: ['#d8362a', '#f4c64e', '#4f8fd8'], decoration: '', poster: '/assets/photobox/sampul.webp',
    preview: '/demo/photobox',
  },
  {
    id: 'truntum', name: 'Truntum', layout: 'gulir', status: 'ready', category: 'Adat Jawa',
    group: 'adat', letters: 'Charmonman', short: 'Gapura janur dan joglo tergambar seperti batik tulis.',
    description: 'Pernikahan adat Jawa di atas kain batik tulis. Setiap kali digulir, gapura janur, joglo, kembar mayang, dan lampu pendopo tergambar garisnya dulu, lalu warnanya meresap. Foto kalian berganti sendiri di satu layar besar.',
    palette: ['#16264a', '#f5ecd8', '#8a4a26'], decoration: '', poster: '/assets/truntum/sampul.webp',
    preview: '/demo/truntum',
  },
  {
    id: 'priangan', name: 'Priangan', layout: 'gulir', status: 'ready', category: 'Adat Sunda',
    group: 'adat', letters: 'Elsie Swash', short: 'Kujang, kebun teh, dan merak terjahit seperti bordir.',
    description: 'Pernikahan adat Sunda bergaya bordir Tasikmalaya. Sampulnya dua lembar kain yang dikunci sepasang kujang. Setiap kali digulir, gunung, kebun teh, imah julang ngapak, angklung, payung geulis, dan merak terjahit benang demi benang.',
    palette: ['#1f4a34', '#f3ecdb', '#a8432a'], decoration: '', poster: '/assets/priangan/sampul.webp',
    preview: '/demo/priangan',
  },
  {
    id: 'suntiang', name: 'Suntiang', layout: 'gulir', status: 'ready', category: 'Adat Minang',
    group: 'adat', letters: 'Kurale', short: 'Rumah gadang dan kembang suntiang di atas songket.',
    description: 'Pernikahan adat Minang di atas songket Pandai Sikek. Tabir pelaminan tersingkap, kembang suntiang mekar satu per satu di belakang rumah gadang, dan benang emas menenun setiap komponen: carano, payung kuning, penari piring, talempong, sampai barisan itiak pulang patang.',
    palette: ['#76151f', '#f1e8d6', '#d9a54a'], decoration: '', poster: '/assets/suntiang/sampul.webp',
    preview: '/demo/suntiang',
  },
  {
    id: 'palang-pintu', name: 'Palang Pintu', layout: 'gulir', status: 'ready', category: 'Adat Betawi',
    group: 'adat', letters: 'Milonga', short: 'Dua jawara beradu jurus sebelum pintunya terbuka.',
    description: 'Pernikahan adat Betawi dari kayu ukir yang dicat tangan. Dua jawara menjaga pintu yang dipalang: setelah berbalas pantun dan beradu jurus, pintunya terbuka. Setiap komponen digergaji lalu dicat warna demi warna: rumah kebaya, roti buaya, tanjidor, ondel-ondel, kerak telor, sampai opelet pengantin.',
    palette: ['#1f5a42', '#f0e4cb', '#e0a12a'], decoration: '', poster: '/assets/palang-pintu/sampul.webp',
    preview: '/demo/palang-pintu',
  },
  {
    id: 'walasuji', name: 'Walasuji', layout: 'gulir', status: 'ready', category: 'Adat Bugis-Makassar',
    group: 'adat', letters: 'Fondamento', short: 'Tirai sutra tertiup angin, lalu pinisi berlayar.',
    description: 'Pernikahan adat Bugis-Makassar dari sutra tipis berlapis. Angin meniup tirai gerbang walasuji, lalu pinisi mengembangkan tujuh layarnya satu per satu. Setiap komponen naik lembut ke tempatnya, dan nama tamu yang hadir dikibarkan di tiang kapal.',
    palette: ['#a3145c', '#e7ede3', '#e9a92f'], decoration: '', poster: '/assets/walasuji/sampul.webp',
    preview: '/demo/walasuji',
  },
  {
    id: 'rwa-bhineda', name: 'Rwa Bhineda', layout: 'gulir', status: 'ready', category: 'Adat Bali',
    group: 'adat', letters: 'Yatra One', short: 'Leak dan barong menjaga candi, dari malam ke pagi.',
    description: 'Pernikahan adat Bali seperti lukisan Ubud: malam dan pagi, leak dan barong, dua belahan candi bentar. Gerbangnya terbelah lalu pagi terbuka, atap meru tersusun satu per satu, mata penari legong melirik, dan nama tamu yang hadir ditulis di papan saat kulkul dipukul.',
    palette: ['#96241a', '#f1e6cd', '#c9973a'], decoration: '', poster: '/assets/rwa-bhineda/sampul.webp',
    preview: '/demo/rwa-bhineda',
  },
  {
    id: 'ragi-hotang', name: 'Ragi Hotang', layout: 'gulir', status: 'ready', category: 'Adat Batak Toba',
    group: 'adat', letters: 'Amarante', short: 'Rumah bolon dan Danau Toba berdiri seperti buku pop-up.',
    description: 'Pernikahan adat Batak Toba seperti buku pop-up di tepi Danau Toba. Ulos disingkap, lalu danau, rumah bolon, dan kampungnya berdiri satu per satu dari kertas berlapis. Ulos diselimutkan ke foto kalian, taganing dipukul setiap detik, dan beras ditaburkan untuk tamu yang hadir.',
    palette: ['#94231c', '#f1ede4', '#1c5a78'], decoration: '', poster: '/assets/ragi-hotang/sampul.webp',
    preview: '/demo/ragi-hotang',
  },
  {
    id: 'lamiang', name: 'Lamiang', layout: 'gulir', status: 'ready', category: 'Adat Dayak Ngaju',
    group: 'adat', letters: 'Spirax', short: 'Gapura, huma betang, dan sungai dirangkai dari manik.',
    description: 'Pernikahan adat Dayak Ngaju yang seluruhnya dirangkai dari manik. Pesilat memutus tiga benang di gapura, sepasang tingang hinggap di atap huma betang, dan setiap gambar terisi butir demi butir. Dua untaian dari foto kalian bertemu di satu lamiang merah, menyusuri sungai, lalu menjadi kalung di penutup.',
    palette: ['#8c1712', '#171514', '#e9a916'], decoration: '', poster: '/assets/lamiang/sampul.webp',
    preview: '/demo/lamiang',
  },
  {
    id: 'lentera-ramadhan', name: 'Lentera Ramadhan', layout: 'gulir', status: 'ready', category: 'Ramadhan',
    group: 'arab', letters: 'Aref Ruqaa', short: 'Gerbang masjid, lentera fanus, bedug, dan kolam doa.',
    description: 'Pernikahan bernuansa Ramadhan bergaya lukisan miniatur: malam berlentera di luar gerbang masjid dan fajar subuh di baliknya. Gerbang terbelah, menara tersusun bertingkat, bedug ditabuh setiap detik, nama tamu yang hadir ditulis di papan saat kentongan dipukul, dan setiap doa menyalakan pelita atau melati di atas kolam serambi.',
    palette: ['#144d3e', '#f3ead6', '#c9993c'], decoration: '', poster: '/assets/lentera-ramadhan/sampul.webp',
    preview: '/demo/lentera-ramadhan',
  },
  {
    id: 'kaligrafi-arab', name: 'Kaligrafi Arab', layout: 'gulir', status: 'ready', category: 'Arab', arabic: true,
    group: 'arab', letters: 'Aref Ruqaa', short: 'Tinta merembes, bunga emas tergambar, dan kaligrafi Arab.',
    description: 'Undangan bernuansa Arab penuh (RTL) di atas marmer hitam berurat emas dan kubah kertas mutiara. Sampul monogram kaligrafi terbuka lewat rembesan tinta basah, bunga magnolia garis emas tergambar ujung demi ujung, dilengkapi kartu peta berkompas dengan QR otomatis, dan setiap doa memekarkan bunga emas serta dicap segel lilin emas.',
    palette: ['#101010', '#eceae4', '#d4b475'], decoration: '', poster: '/assets/kaligrafi-arab/sampul.webp',
    preview: '/demo/kaligrafi-arab',
  },
  {
    id: 'amplop-renda', name: 'Amplop Renda', layout: 'gulir', status: 'ready', category: 'Arab', arabic: true,
    group: 'arab', letters: 'Instrument Serif', short: 'Amplop renda terbuka, lalu nama Arab kalian memanjang.',
    description: 'Undangan vintage bernuansa Arab dengan warna krem dan cokelat. Segel lilin terangkat, amplop rendanya terbuka, dan kartunya naik. Sesudahnya ada ayat di hutan ukiran, nampan perak dengan foto polaroid, bingkai oval antik, gedung yang tergambar seperti sketsa pena, dan cerita cinta di atas taplak rajut.',
    palette: ['#ebe3d6', '#b39a82', '#3b271b'], decoration: '', poster: '/assets/amplop-renda/sampul.webp',
    preview: '/demo/amplop-renda',
  },
  {
    id: 'malam-henna', name: 'Malam Henna', layout: 'gulir', status: 'ready', category: 'Arab', arabic: true,
    group: 'arab', letters: 'Instrument Serif', short: 'Henna menggambar dirinya, lalu mekar jadi undangan.',
    description: 'Undangan bernuansa Arab berwarna maroon, emas, dan krem. Henna tergambar sendiri di kertas, lalu mekar memenuhi layar. Sesudahnya ada ayat di antara ukiran emas, nampan kuningan yang ditata satu per satu, bingkai lengkung, lentera untuk tiap acara, dan cerita cinta di sepanjang sulur yang tumbuh.',
    palette: ['#f3e7d3', '#d2ab68', '#4a101c'], decoration: '', poster: '/assets/malam-henna/sampul.webp',
    preview: '/demo/malam-henna',
  },
  {
    id: 'gunungan-biru', name: 'Gunungan Biru', layout: 'gulir', status: 'ready', category: 'Floral',
    group: 'bunga', letters: 'IM Fell', short: 'Foto kalian masuk ke gunungan, lalu pintunya terbuka.',
    description: 'Lukisan porselen biru dan emas. Foto kalian masuk ke dalam gunungan, sepasang merak menutup pintunya, pohon emas dan anggrek tumbuh, lalu pintunya terbuka ke air terjun yang mengalir. Halaman sesudahnya tenang, dengan anggrek yang bergoyang kena angin.',
    palette: ['#16325f', '#f3f6f8', '#c99c58'], decoration: '', poster: '/assets/gunungan-biru/sampul.webp',
    preview: '/demo/gunungan-biru',
  },
  {
    id: 'gerbang-bulan', name: 'Gerbang Bulan', layout: 'gulir', status: 'ready', category: 'Tionghoa',
    group: 'adat', letters: 'Viaoda Libre', short: 'Pintu burung hong terbuka, lalu nama kalian ada di bulan.',
    description: 'Pernikahan Tionghoa Peranakan di taman malam, dengan warna burgundy, giok, dan emas. Foto kalian masuk ke gerbang bulan, sepasang burung hong menutup pintunya, lampion menyala, lalu pintunya terbuka ke telaga teratai dan bulan terbit membawa nama kalian. Sesudahnya ada pohon plum untuk cerita, kolam koi untuk doa, dan jembatan bulan saat fajar.',
    palette: ['#6d1623', '#143c36', '#d9b166'], decoration: '', poster: '/assets/gerbang-bulan/sampul.webp',
    preview: '/demo/gerbang-bulan',
  },
  {
    id: 'garden-celebration', name: 'Garden Celebration', status: 'planned',
    description: 'Burgundy, coral, peach, dan ivory dengan aksen emas. Meriah dan elegan.',
    palette: ['#6c253b', '#df876e', '#f7ebdb'],
  },
  {
    id: 'satu-kain', name: 'Satu Kain', layout: 'acara', status: 'khusus', category: 'Acara',
    description: 'Dibuat untuk Muwadda’ah Anfa’. Satu kain batik yang selesai dalam satu malam: bunga angkatan dilukis, pohon mekar, kain digelar menuju bintang, lalu kembang api dari motif yang sama.',
    palette: ['#041659', '#f0f1f3', '#ebae07'], decoration: '', poster: '/assets/katalog/satu-kain.webp',
    preview: '/demo/satu-kain',
  },
  {
    id: 'lilac-romance', name: 'Lilac Romance', status: 'planned',
    description: 'Ungu, mauve, dan pink dengan rangkaian bunga bertingkat. Romantis dan lembut.',
    palette: ['#695179', '#bc92b4', '#f6e7ee'],
  },
];

export const availableTemplates = templates.filter(template => template.status === 'ready');
/** Designs made for one client. They work like any other, but only the office can choose them and no list offers them. */
export const exclusiveTemplates = templates.filter(template => template.status === 'khusus');
const usable = [...availableTemplates, ...exclusiveTemplates];
/** What something sold is called: a design, or an invitation made to order. */
export const findOffer = id => id === CUSTOM.id ? CUSTOM : findTemplate(id);
export function findTemplate(id) { return usable.find(template => template.id === id); }
export function getTemplate(id) { return findTemplate(id) || findTemplate(DEFAULT_TEMPLATE_ID); }

export function decorationForTemplate(currentDecoration, nextTemplateId) {
  // A custom upload or an explicitly removed decoration belongs to the couple.
  return currentDecoration == null || availableTemplates.some(template => template.decoration && template.decoration === currentDecoration)
    ? getTemplate(nextTemplateId).decoration : currentDecoration;
}
/** What an invitation is called in lists: the couple, or the name of the event. */
export const sebutan = draft => getTemplate(draft.templateId).layout === 'acara' ? judulHelat(draft.helat) : draft.couple.map(person => person.name).join(' & ');
