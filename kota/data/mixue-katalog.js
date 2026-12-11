/* Mixue catalog — DATA ONLY (P1.2). The game reads this; adding, removing or repricing a product is an edit here,
 * not in the gameplay code (kota/mixue-pesan.js). Schema: docs/lhokseumawe/P1_2_KATALOG_MIXUE.md §2.
 *
 * Source policy (owner decisions P1.2): the Lhokseumawe outlet pages (GoFood Merdeka: blocked by an anti-bot WAF;
 * GrabFood Suzuya: menu served only by an internal API) could not be read, so products come from secondary
 * sources. Round 1 took products named by >= 2 sources. Round 2 (owner: "masukkan menu yang ada, ga harus sama
 * persis, harganya dibuat umum") added real Mixue Indonesia products named by price-list sites / news, with
 * GENERAL prices (status 'umum'): typical national prices rounded to the usual Mixue price steps, not outlet
 * prices. Every product is a real Mixue Indonesia menu item named by at least one source; none is invented.
 * Product art: assets/mixue-hd/produk/<id>.webp — made by Codex (issue, P1.2); until it lands the UI draws a
 * neutral silhouette of the product's `form` marked "gambar menyusul". That silhouette is not final art.
 */
const MIXUE_KATALOG = (() => {
  'use strict';
  return {
  version: 1,
  updated: '2026-12-09',
  currency: 'IDR',
  priceStatus: 'umum',                 // 'umum' = general national price, 'gerai' = verified at a Lhokseumawe outlet
  outlet: 'Mixue Lhokseumawe (Jl. Merdeka / Suzuya) — belum terverifikasi di gerai',

  categories: [
    { id: 'eskrim', name: 'Es Krim', note: 'Soft serve' },
    { id: 'sundae', name: 'Sundae', note: 'Es krim dalam cup' },
    { id: 'shake', name: 'Mi-Shake & Smoothie', note: 'Es krim diblender' },
    { id: 'buah', name: 'Fruit Tea', note: 'Teh buah & teh melati' },
    { id: 'tehsusu', name: 'Milk Tea', note: 'Teh susu + topping' },
    { id: 'tehes', name: 'Ice Cream Tea', note: 'Teh dengan es krim di atas' },
    { id: 'kopi', name: 'Coffee', note: 'Kopi dingin' },
  ],

  // forms drive what Zila holds / what stands on the table and how it is consumed (P1.3, kota/toko/konsumsi.js):
  // tool jilat = lick, sendok = spoon, sedotan = straw; steps = how many licks / spoonfuls / sips;
  // empty: 'cup' leaves packaging for the bin, 'habis' = nothing left (the cone is eaten too)
  forms: {
    cone: { hold: 'hand', act: 'eat', label: 'cone', tool: 'jilat', steps: 4, empty: 'habis' },
    sundae: { hold: 'hand', act: 'eat', label: 'cup sundae + sendok', tool: 'sendok', steps: 5, empty: 'cup' },
    tall: { hold: 'hand', act: 'drink', label: 'gelas tinggi + sedotan', tool: 'sedotan', steps: 5, empty: 'cup' },
    shake: { hold: 'hand', act: 'drink', label: 'gelas shake + sedotan lebar', tool: 'sedotan', steps: 5, empty: 'cup' },
  },

  toppings: [
    // Lhokseumawe blog: extra topping Rp2.000. Topping names = the toppings named in the menu products themselves.
    { id: 'boba', name: 'Boba', price: 2000, src: ['lhok-korea'] },
    { id: 'kelapa', name: 'Coconut Jelly', price: 2000, src: ['lhok-korea'] },
    { id: 'kacang', name: 'Red Bean', price: 2000, src: ['lhok-korea'] },
    { id: 'oat', name: 'Oats', price: 2000, src: ['lhok-korea'] },
  ],

  // [id, name, category, form, price, priceRange|null, sizes|null, toppings allowed, short description, sources, confidence]
  products: [
    p('king-cone', 'Mixue Ice Cream (King Cone)', 'eskrim', 'cone', 8000, null, null, [], 'Soft serve vanila susu di cone renyah.', ['explore', 'menusmixue', 'tempo'], 'tinggi'),
    p('sundae-original', 'Sundae Original', 'sundae', 'sundae', 16000, [8000, 16000], null, ['boba', 'kelapa'], 'Soft serve dalam cup, tanpa saus.', ['horego', 'yummy'], 'sedang'),
    p('boba-sundae', 'Boba Sundae', 'sundae', 'sundae', 16000, [16000, 18000], null, [], 'Sundae dengan boba brown sugar.', ['menusmixue', 'mamikos'], 'tinggi'),
    p('strawberry-sundae', 'Strawberry Mi-Sundae', 'sundae', 'sundae', 16000, [14000, 18000], null, [], 'Sundae dengan selai stroberi.', ['menusmixue', 'pikiran'], 'tinggi'),
    p('mango-sundae', 'Mango Mi-Sundae', 'sundae', 'sundae', 16000, [16000, 18000], null, [], 'Sundae dengan saus mangga.', ['menusmixue', 'mamikos'], 'tinggi'),
    p('choco-sundae', 'Lucky Sundae Chocolate', 'sundae', 'sundae', 18000, null, null, [], 'Sundae dengan saus cokelat.', ['menusmixue', 'mamikos'], 'tinggi'),
    p('oreo-sundae', 'Oreo Mi-Sundae', 'sundae', 'sundae', 18000, [16000, 18000], null, [], 'Sundae dengan remah biskuit cokelat.', ['orami', 'pikiran'], 'sedang'),
    p('coffee-boba-sundae', 'Coffee Boba Sundae', 'sundae', 'sundae', 18000, null, null, [], 'Sundae dengan saus kopi dan boba.', ['tempo', 'horego'], 'sedang'),
    p('berry-bean-sundae', 'Berry Bean Sundae', 'sundae', 'sundae', 16000, [16000, 24000], null, [], 'Sundae dengan selai berry dan kacang merah.', ['tempo', 'foodierate'], 'rendah'),
    p('cookies-sundae', 'Coffee Cookies Sundae', 'sundae', 'sundae', 18000, [16000, 18000], null, [], 'Sundae saus kopi dengan remah cookies.', ['tempo2', 'tribun-lombok', 'menusmixue'], 'sedang'),
    p('taro-cookies-sundae', 'Cookies Sundae Taro', 'sundae', 'sundae', 18000, null, null, [], 'Sundae rasa taro dengan remah cookies (menu baru).', ['kumparan26'], 'umum'),
    p('super-sundae', 'Super Sundae', 'sundae', 'sundae', 18000, null, null, ['boba', 'kelapa'], 'Sundae besar dengan saus dan topping.', ['grab-suzuya'], 'umum'),
    p('strawberry-shake', 'Strawberry Mi-Shake', 'shake', 'shake', 16000, null, null, [], 'Es krim stroberi diblender lembut.', ['mixuemenus', 'foodierate'], 'sedang'),
    p('mocha-shake', 'Mocha Mi-Shake', 'shake', 'shake', 16000, [16000, 18000], null, [], 'Es krim kopi-cokelat diblender.', ['tempo', 'foodierate'], 'sedang'),
    p('creamy-mango-boba', 'Creamy Mango Boba', 'shake', 'shake', 22000, [22000, 24000], null, [], 'Smoothie mangga kental dengan boba.', ['menusmixue', 'menumixue', 'mamikos'], 'tinggi'),
    p('choco-cookies-smoothie', 'Chocolate Cookies Smoothies', 'shake', 'shake', 16000, null, null, [], 'Smoothie es krim cokelat dengan remah cookies.', ['menumixue', 'mixuemenuu'], 'sedang'),
    p('coffee-smoothie', 'Coffee Smoothies with Ice Cream', 'shake', 'shake', 16000, null, null, [], 'Smoothie kopi dengan es krim.', ['tempo'], 'umum'),
    p('kiwi-smoothie', 'Kiwi Smoothies', 'shake', 'shake', 16000, null, null, [], 'Smoothie kiwi segar dengan es krim.', ['mixuemenuu'], 'umum'),
    p('creamy-taro-boba', 'Creamy Taro Boba', 'shake', 'shake', 22000, null, null, [], 'Smoothie taro kental dengan boba (menu baru).', ['kumparan26'], 'umum'),
    p('original-jasmine', 'Original Jasmine Tea', 'buah', 'tall', 12000, [10000, 15000], null, [], 'Teh melati dingin, segar dan ringan.', ['tempo2', 'shopee', 'majoo', 'menusmixue'], 'tinggi'),
    p('lemonade', 'Fresh Squeezed Lemonade', 'buah', 'tall', 10000, [10000, 12000], null, [], 'Lemon peras segar, manis-asam.', ['menusmixue', 'kumparan'], 'tinggi'),
    p('lemon-jasmine', 'Lemon Jasmine Tea', 'buah', 'tall', 12000, null, null, [], 'Teh melati dengan irisan lemon.', ['menusmixue', 'menumixue'], 'tinggi'),
    p('lemon-black-tea', 'Lemon Black Tea', 'buah', 'tall', 14000, null, null, [], 'Teh hitam dengan lemon.', ['grab-suzuya', 'menumakan'], 'sedang'),
    p('peach-earl-grey', 'Peach Earl Grey Tea', 'buah', 'tall', 16000, [16000, 17000], null, [], 'Earl grey dengan potongan persik.', ['menusmixue', 'menumixue'], 'tinggi'),
    p('peach-jasmine', 'Peach Jasmine Tea', 'buah', 'tall', 16000, null, null, [], 'Teh melati dengan persik.', ['kumparan26'], 'umum'),
    p('grape-lemon', 'Grape Lemon Tea', 'buah', 'tall', 16000, null, null, [], 'Teh anggur dengan lemon.', ['kumparan26'], 'umum'),
    p('grape-jelly', 'Grape Jelly Tea', 'buah', 'tall', 18000, null, null, [], 'Teh anggur dengan jeli.', ['kumparan26'], 'umum'),
    p('strawberry-peach-jasmine', 'Strawberry Peach Jasmine Tea', 'buah', 'tall', 20000, null, null, [], 'Teh melati dengan stroberi dan persik.', ['kumparan26'], 'umum'),
    p('passion-jasmine', 'Passion Fruit Jasmine Tea', 'buah', 'tall', 20000, [20000, 22000], null, [], 'Teh melati dengan markisa.', ['menusmixue', 'menumixue', 'kumparan'], 'tinggi'),
    p('hawaiian', 'Hawaiian Fruit Tea', 'buah', 'tall', 22000, [22000, 24000], null, [], 'Teh buah campur tropis.', ['menusmixue', 'menumixue', 'kumparan'], 'tinggi'),
    p('brown-sugar-pearl', 'Brown Sugar Pearl Milk Tea', 'tehsusu', 'tall', 19000, null, [['M', 19000], ['L', 22000]], ['boba', 'kelapa', 'kacang', 'oat'], 'Teh susu dengan boba gula aren.', ['themixue-id', 'menusmixue'], 'sedang'),
    p('pearl-milk-tea', 'Pearl Milk Tea', 'tehsusu', 'tall', 19000, null, [['M', 19000], ['L', 22000]], ['boba', 'kelapa', 'kacang', 'oat'], 'Teh susu klasik dengan boba.', ['mixuemenuu', 'mixue-us'], 'sedang'),
    p('supreme-mixed', 'Supreme Mixed Milk Tea', 'tehsusu', 'tall', 19000, null, [['M', 19000], ['L', 22000]], ['boba', 'kelapa', 'kacang', 'oat'], 'Teh susu dengan campuran topping.', ['themixue-id', 'menusmixue'], 'sedang'),
    p('coconut-jelly-mt', 'Coconut Jelly Milk Tea', 'tehsusu', 'tall', 19000, null, [['M', 19000], ['L', 22000]], ['boba', 'kelapa', 'kacang', 'oat'], 'Teh susu dengan jeli kelapa.', ['themixue-id', 'menusmixue'], 'sedang'),
    p('oats-mt', 'Oats Milk Tea', 'tehsusu', 'tall', 19000, null, [['M', 19000], ['L', 22000]], ['boba', 'kelapa', 'kacang', 'oat'], 'Teh susu dengan oat.', ['themixue-id', 'menusmixue'], 'rendah'),
    p('red-bean-mt', 'Red Bean Milk Tea', 'tehsusu', 'tall', 19000, null, [['M', 19000], ['L', 22000]], ['boba', 'kelapa', 'kacang', 'oat'], 'Teh susu dengan kacang merah.', ['menusmixue', 'mixuemenuu'], 'rendah'),
    p('ic-jasmine', 'Ice Cream Jasmine Tea', 'tehes', 'tall', 13000, [13000, 15000], null, [], 'Teh melati dengan es krim di atasnya.', ['menumixue', 'mamikos', 'pikiran'], 'tinggi'),
    p('ic-earl-grey', 'Ice Cream Earl Grey Tea', 'tehes', 'tall', 13000, [13000, 15000], null, [], 'Earl grey dengan es krim di atasnya.', ['menumixue', 'mamikos', 'pikiran'], 'tinggi'),
    p('americano', 'Americano Coffee', 'kopi', 'tall', 12000, null, null, [], 'Kopi hitam dingin.', ['tempo', 'horego', 'hargaalat'], 'tinggi'),
    p('lemon-americano', 'Lemon Americano', 'kopi', 'tall', 14000, null, null, [], 'Kopi hitam dingin dengan lemon (di beberapa daftar: "Lemon Coffee").', ['grab-suzuya', 'tempo', 'yummy', 'menumakan'], 'tinggi'),
  ],

  // named by a single source only — NOT sold in the game until a second source or the outlet confirms them
  pending: [
    { name: 'Punched Fresh Orange', why: '1 sumber, belum jelas dijual di Indonesia', src: ['menusmixue'] },
    { name: 'Matcha Booyah', why: 'menu kolaborasi terbatas (Free Fire)', src: ['kumparan26'] },
  ],

  sources: {
    'grab-suzuya': 'https://food.grab.com/id/en/restaurant/mixue-suzuya-lhokseumawe-delivery/6-C7DVE3LAAPNZMA',
    explore: 'https://www.explorepublic.com/artikel/mixue-lhokseumawe-es-krim-murah-dengan-rasa-yang-tetap-digemari',
    'lhok-korea': 'https://steemitkorea.com/be-happy/@cahaya05/mixue-es-krim-lezat-di-lhokseumawe',
    menusmixue: 'https://menusmixue.com/mixue-indonesia/',
    menumixue: 'https://menumixue.id/',
    'themixue-id': 'https://themixuemenu.us/mixue-indonesia/',
    mamikos: 'https://mamikos.com/info/menu-mixue-beserta-harganya-gnr/',
    kumparan: 'https://kumparan.com/berita-terkini/menu-mixue-2025-beserta-daftar-harganya-24g5yWrZBJf',
    tempo: 'https://travel.tempo.co/read/1824376/daftar-menu-mixue-lengkap-2024-beserta-harganya',
    horego: 'https://guide.horego.com/menu-mixue/',
    yummy: 'https://www.yummy.co.id/artikel/tips/daftar-menu-mixue-dengan-harga-dan-best-seller-2023',
    hargaalat: 'https://hargaalat.id/harga-menu-mixue/',
    orami: 'https://www.orami.co.id/magazine/menu-mixue',
    pikiran: 'https://cilacap.pikiran-rakyat.com/ragam/pr-2396291288/mixue-lhokseumawe-daftar-harga-ice-cream-mixue-2023-di-kota-lhokseumawe-menu-best-seller?page=all',
    foodierate: 'https://www.foodierate.com/brand/mixue/menus',
    mixuemenus: 'https://mixuemenus.com/',
    mixuemenuu: 'https://mixuemenuu.com/',
    menumakan: 'https://menumakan.id/mixue/',
    'mixue-us': 'https://join.mixueusfranchise.com/menu',
    tempo2: 'https://www.tempo.co/gaya-hidup/daftar-menu-mixue-lengkap-2024-beserta-harganya-95157',
    'tribun-lombok': 'https://lombok.tribunnews.com/2025/01/07/daftar-menu-mixue-terbaru-bulan-januari-2025-coffee-cookies-sundae-dan-boba-sundae-jadi-favorit',
    kumparan26: 'https://kumparan.com/kabar-harian/menu-mixue-terbaru-2026-beserta-harga-dan-variannya-28aARwCcRFM',
    shopee: 'https://shopee.co.id/inspirasi-shopee/menu-mixue/',
    majoo: 'https://majoo.id/solusi/detail/update-menu-mixue-2026-harga-terbaru-dan-favorit-pelanggan',
  },
  };
  function p(id, name, category, form, price, priceRange, sizes, toppings, desc, src, confidence) {
    return { id, name, category, form, price, priceRange, sizes: sizes && sizes.map(([id, price]) => ({ id, price })), toppings, desc, src, confidence,
      art: 'assets/mixue-hd/produk/' + id + '.webp' };
  }
})();
