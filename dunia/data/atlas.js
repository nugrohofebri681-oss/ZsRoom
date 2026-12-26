/* ZsRoom · Sprint 2 regional atlas (issue #170, docs/sprint2/ATLAS_REGIONAL.md).
 * 28 exploration zones in four regions (interiors such as Pasar Beringharjo are submaps of their zone, not counted). The layout is INSPIRED by the real places and compressed for play:
 * no 1:1 distances, no simulated long journeys. Every zone is reached from its region hub (the atlas sheet) or by
 * a walking exit / transport node from a neighbouring zone. Sacred places are shown from public paths only.
 *
 * jenis: 'baru' (new zone) | 'bangun-ulang' (rebuilt from an old map / scene, the old one stays as legacy)
 * tahap (pipeline, #170 Review): riset -> blockout -> seni -> playable -> qa -> owner. A zone counts as a region
 * zone only from 'playable' on; a popup alone never does.
 * lama: what is kept from the current game (art, scene, data) - reused, never destroyed.
 */
const ZDUNIA_ATLAS = {
  regions: {
    bali:   { name: 'Bali', icon: '🌺', hub: 'bali-gwk', note: '9 kawasan · selatan dulu (GWK, Uluwatu, Pandawa, Sanur)' },
    jogja:  { name: 'Jogja & sekitarnya', icon: '🏯', hub: 'jogja-malioboro', note: '7 kawasan · Borobudur sebagai trip samping (Jawa Tengah)' },
    sabang: { name: 'Sabang · Pulau Weh', icon: '⛵', hub: 'sabang-iboih', note: '7 kawasan · masuk lewat Balohan' },
    bromo:  { name: 'Bromo–Tengger', icon: '🌄', hub: 'bromo-cemoro-lawang', note: '5 kawasan · jeep dari Cemoro Lawang' },
  },
  zones: {
    // ------------------------------------------------------------------ Bali (9)
    'bali-gwk':        { region: 'bali', name: 'GWK · Ungasan', real: 'Taman Budaya Garuda Wisnu Kencana', jenis: 'baru', wave: 1, tahap: 'blockout',
      isi: ['gerbang & parkir', 'Street Theatre (toko, tari Barong/Legong)', 'lorong tebing kapur', 'Lotus Pond', 'Plaza Garuda', 'Plaza Wisnu & patung GWK', 'Indraloka Garden'], ke: ['bali-uluwatu', 'bali-pandawa', 'bali-kuta'] },
    'bali-uluwatu':    { region: 'bali', name: 'Uluwatu', real: 'tebing & area pertunjukan Kecak (publik)', jenis: 'bangun-ulang', wave: 2, tahap: 'blockout',
      isi: ['gerbang & pinjam sarung', 'jalan hutan (awas kera)', 'jalur tebing', 'pandangan pura dari jalur umum', 'titik senja', 'amfiteater Kecak (penonton)'], lama: 'spot-uluwatu-aside.webp (momen senja, dipertahankan)', ke: ['bali-gwk', 'bali-pandawa'] },
    'bali-pandawa':    { region: 'bali', name: 'Pantai Pandawa', real: 'jalan tebing kapur & patung Pandawa, Desa Kutuh', jenis: 'baru', wave: 2, tahap: 'blockout',
      isi: ['parkir & titik pandang', 'jalan tebing kapur & patung Pandawa', 'pantai & warung', 'sewa kayak', 'jemuran rumput laut'], ke: ['bali-gwk', 'bali-uluwatu'] },
    'bali-sanur':      { region: 'bali', name: 'Sanur', real: 'promenade pantai Sanur', jenis: 'bangun-ulang', wave: 2, tahap: 'blockout',
      isi: ['pantai sunrise & jukung', 'promenade', 'warung layangan', 'pasar seni', 'sewa sepeda & bale', 'warung kopi'], lama: 'S02 Sanur dipakai ulang sebagai sektor pantai tengah; adegan layangan', ke: ['bali-gwk', 'bali-kuta', 'bali-ubud'] },
    'bali-kuta':       { region: 'bali', name: 'Kuta', real: 'promenade & pantai Kuta', jenis: 'baru', wave: 3, tahap: 'blockout',
      isi: ['promenade pantai', 'deretan toko', 'senja'], ke: ['bali-gwk', 'bali-sanur', 'bali-tanah-lot'] },
    'bali-tanah-lot':  { region: 'bali', name: 'Tanah Lot', real: 'titik pandang pantai publik', jenis: 'baru', wave: 4, tahap: 'blockout',
      isi: ['jalur pandang publik', 'suara pasang', 'senja'], ke: ['bali-kuta'] },
    'bali-ubud':       { region: 'bali', name: 'Ubud', real: 'pasar seni, desa, sungai', jenis: 'bangun-ulang', wave: 3, tahap: 'blockout',
      isi: ['pasar seni', 'jalan desa', 'sungai & puzzle pintu air', 'kafe'], lama: 'puzzle tiga pintu air, ubud-aside', ke: ['bali-sanur', 'bali-tegallalang', 'bali-bedugul'] },
    'bali-tegallalang':{ region: 'bali', name: 'Tegallalang', real: 'sawah terasering', jenis: 'baru', wave: 3, tahap: 'blockout',
      isi: ['jalan pematang', 'titik foto'], ke: ['bali-ubud'] },
    'bali-bedugul':    { region: 'bali', name: 'Bedugul', real: 'tepi Danau Beratan (Ulun Danu, publik)', jenis: 'baru', wave: 4, tahap: 'blockout',
      isi: ['tepi danau', 'taman', 'titik foto'], ke: ['bali-ubud'] },
    // ------------------------------------------------------------------ Jogja (7)
    'jogja-malioboro': { region: 'jogja', name: 'Malioboro', real: 'Jl. Malioboro: Tugu → Titik Nol, Pasar Beringharjo, Benteng Vredeburg (luar)', jenis: 'bangun-ulang', wave: 1, tahap: 'blockout',
      isi: ['trotoar & toko', 'Teras Malioboro', 'andong & becak', 'pintu Pasar Beringharjo', 'Benteng Vredeburg (luar)', 'Titik Nol', 'angkringan'], lama: 'angkringan Bu Sari + tiga menu, #167 bakpia (gerbang owner)', ke: ['jogja-beringharjo', 'jogja-keraton', 'jogja-kotagede'] },
    'jogja-beringharjo': { region: 'jogja', name: 'Pasar Beringharjo (dalam)', real: 'interior pasar: batik, jamu, jajanan', jenis: 'baru', wave: 1, tahap: 'blockout', interior: true, induk: 'jogja-malioboro',
      isi: ['lorong batik', 'jamu', 'jajanan & bakpia'], ke: ['jogja-malioboro'] },
    'jogja-keraton':   { region: 'jogja', name: 'Keraton–Taman Sari', real: 'halaman & jalur sejarah publik', jenis: 'baru', wave: 2, tahap: 'blockout', isi: ['Alun-alun Utara & beringin kembar', 'pangkalan andong/becak', 'halaman wisata & pendopo gamelan', 'kampung batik', 'Taman Sari: Gapura Agung, Umbul Pasiraman, menara'], ke: ['jogja-malioboro', 'jogja-kotagede'] },
    'jogja-prambanan': { region: 'jogja', name: 'Prambanan', real: 'taman & pandangan candi', jenis: 'baru', wave: 2, tahap: 'blockout', isi: ['kedatangan & kios (luar gerbang)', 'taman & taman rusa', 'panggung Ramayana', 'halaman luar & gerbang halaman dalam', 'pandangan Candi Sewu'], ke: ['jogja-malioboro', 'jogja-merapi'] },
    'jogja-merapi':    { region: 'jogja', name: 'Merapi–Kaliurang', real: 'rute jeep & pandangan gunung', jenis: 'baru', wave: 3, tahap: 'blockout', isi: ['rute jeep', 'titik pandang'], ke: ['jogja-prambanan'] },
    'jogja-parangtritis': { region: 'jogja', name: 'Parangtritis', real: 'pantai & senja', jenis: 'baru', wave: 4, tahap: 'blockout', isi: ['pantai', 'senja'], ke: ['jogja-keraton'] },
    'jogja-kotagede':  { region: 'jogja', name: 'Kotagede', real: 'gang heritage & kerajinan perak', jenis: 'baru', wave: 3, tahap: 'blockout', isi: ['gang heritage', 'toko kerajinan'], ke: ['jogja-malioboro', 'jogja-keraton'] },
    'jogja-borobudur': { region: 'jogja', name: 'Borobudur (trip samping)', real: 'Magelang, Jawa Tengah - BUKAN di DIY; jalur taman publik', jenis: 'baru', wave: 4, tahap: 'blockout', opsional: true, isi: ['taman', 'pandangan candi'], ke: ['jogja-malioboro'] },
    // ------------------------------------------------------------------ Sabang (7)
    'sabang-balohan':  { region: 'sabang', name: 'Pelabuhan Balohan', real: 'pelabuhan kedatangan', jenis: 'baru', wave: 3, tahap: 'blockout', isi: ['dermaga kapal cepat', 'transportasi'], ke: ['sabang-kota', 'sabang-iboih'] },
    'sabang-kota':     { region: 'sabang', name: 'Kota Sabang', real: 'tepi laut, toko, kuliner', jenis: 'baru', wave: 3, tahap: 'blockout', isi: ['tepi laut', 'toko', 'kuliner'], ke: ['sabang-balohan', 'sabang-anoi-itam', 'sabang-iboih'] },
    'sabang-iboih':    { region: 'sabang', name: 'Iboih', real: 'Desa Wisata Iboih: pantai, kedai, homestay, dermaga ke Rubiah', jenis: 'bangun-ulang', wave: 1, tahap: 'blockout',
      isi: ['pantai', 'deretan kedai', 'homestay di lereng', 'sewa snorkel', 'dermaga ke Rubiah'], lama: 'T1 #153/#164/#165/#168 (kedai & main air), map Sabang lama tetap legacy', ke: ['sabang-rubiah', 'sabang-km0', 'sabang-kota'] },
    'sabang-rubiah':   { region: 'sabang', name: 'Pulau Rubiah', real: 'pulau kecil ±350 m dari Iboih, snorkeling', jenis: 'baru', wave: 2, tahap: 'blockout', isi: ['dermaga & perahu kaca', 'pantai', 'snorkeling dangkal berpemandu', 'warung & sewa alat', 'reruntuhan karantina haji'], ke: ['sabang-iboih'] },
    'sabang-km0':      { region: 'sabang', name: 'Kilometer Nol', real: 'Tugu Kilometer Nol Indonesia', jenis: 'baru', wave: 2, tahap: 'blockout', isi: ['plaza & tugu', 'pagar senja', 'kantor info & sertifikat', 'kios suvenir', 'warung kopi'], ke: ['sabang-iboih'] },
    'sabang-anoi-itam':{ region: 'sabang', name: 'Anoi Itam', real: 'pasir hitam & benteng (pandangan publik)', jenis: 'baru', wave: 4, tahap: 'blockout', isi: ['pantai pasir hitam', 'benteng'], ke: ['sabang-kota', 'sabang-gua-sarang'] },
    'sabang-gua-sarang': { region: 'sabang', name: 'Gua Sarang', real: 'titik pandang tebing publik', jenis: 'baru', wave: 4, tahap: 'blockout', isi: ['titik pandang'], ke: ['sabang-anoi-itam'] },
    // ------------------------------------------------------------------ Bromo (5)
    'bromo-cemoro-lawang': { region: 'bromo', name: 'Cemoro Lawang', real: 'desa basis di bibir kaldera: homestay, warung, jeep', jenis: 'bangun-ulang', wave: 1, tahap: 'blockout',
      isi: ['jalan desa', 'homestay', 'warung teh', 'pangkalan jeep', 'pandangan kaldera'], lama: 'lemari jaket Bromo (maroon/cocoa/windbreaker biru), kedai Bu Rini', ke: ['bromo-penanjakan', 'bromo-lautan-pasir'] },
    'bromo-penanjakan':    { region: 'bromo', name: 'Penanjakan', real: 'titik pandang sunrise ±2.700 mdpl', jenis: 'bangun-ulang', wave: 1, tahap: 'blockout',
      isi: ['parkir jeep', 'tangga', 'dek pandang sunrise', 'warung teh', 'titik foto'], lama: 'panggung sunrise & foto sunrise photo-<set>-1/2 (dipertahankan)', ke: ['bromo-cemoro-lawang'] },
    'bromo-lautan-pasir':  { region: 'bromo', name: 'Lautan Pasir', real: 'Pasir Berbisik, pandangan publik Pura Luhur Poten', jenis: 'bangun-ulang', wave: 2, tahap: 'blockout', isi: ['pemberhentian jeep & warung tenda', 'sewa kuda', 'Pasir Berbisik', 'hati di pasir', 'Pura Luhur Poten (dari luar)'], lama: 'mini-game hati di pasir', ke: ['bromo-cemoro-lawang', 'bromo-kawah', 'bromo-savana'] },
    'bromo-kawah':         { region: 'bromo', name: 'Jalur pandang kawah', real: 'jalur publik (fiksi aman, tanpa akses terlarang)', jenis: 'baru', wave: 4, tahap: 'blockout', isi: ['jalur aman', 'titik pandang'], ke: ['bromo-lautan-pasir'] },
    'bromo-savana':        { region: 'bromo', name: 'Savana Teletubbies', real: 'bukit hijau', jenis: 'baru', wave: 3, tahap: 'blockout', isi: ['bukit hijau', 'piknik', 'foto'], ke: ['bromo-lautan-pasir'] },
  },
};
