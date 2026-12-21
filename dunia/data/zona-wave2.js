/* ZsRoom · Sprint 2 wave-2 zones: walkable BLOCKOUTS (Wave 2 Regional Expansion). Same format, engine, camera, NPC
 * system, inventory, ZAdegan and art pipeline as wave 1 (dunia/dunia.js header, docs/sprint2/KONTRAK_ZONA_WAVE1.md):
 * nothing is rebuilt. This file only ADDS eight zones to ZDUNIA_ZONA (loaded after zona-wave1.js, so the shared helpers
 * DUDUK / DUDUK_VERB / TEH_MANIS are in scope). Contracts for Codex: docs/sprint2/KONTRAK_ZONA_WAVE2.md and
 * docs/sprint2/kontrak/<zone>.json (generated from this data by tools/dunia/kontrak-zona.cjs).
 * Layouts are inspired by the real places and compressed for play (1 u = 1 px of the master painting, Zila ≈ 95 u,
 * 110 u/s). Sacred places (Pura Luhur Uluwatu, Prambanan's inner yard, Pura Luhur Poten, the Keraton's inner palace)
 * are painted and seen from public paths only: no walking inside, no trade there.
 * Once a zone's master is integrated its tiles replace `ground`; walk / solids / props / spots / exits stay the contract
 * and follow the painting (Claude adjusts the data at integration, as in wave 1).
 */
Object.assign(ZDUNIA_ZONA, {
  // ====================================================================== BALI · Sanur (east coast, sunrise)
  // Geometry traced FROM the Sanur S02 painting (art/submissions/sanur-s02, 1536x1024, 1 u = 1 px, placed at 0,0 unchanged):
  // sea + sunrise north of the foam line, wet sand with three carved lamps and the left bamboo rail, the warung layangan
  // in the west, the flower garden in the east, then the open paving promenade (kite mat, payung, bench, beached jukung)
  // and foreground flowers in the bottom corners. Pasar seni / sewa sepeda / warung kopi move to the southern extension
  // sector S03 (KONTRAK_ZONA_WAVE2.md §1, #206 / #234): y 1024-1920, painted below the untouched S02.
  'bali-sanur': {
    world: { w: 1536, h: 1920 }, dasar: '#e2c08e',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 1536, h: 470, warna: '#8fc6d8', label: 'Laut · sunrise · tiga jukung', tinta: 'rgba(20,60,80,.5)', besar: 26 },
      { bentuk: 'rect', x: 0, y: 470, w: 1536, h: 110, warna: '#efdcae', label: 'Pasir basah & kering', besar: 18 },
      { bentuk: 'rect', x: 0, y: 580, w: 1536, h: 444, warna: '#d9b27c', label: 'Promenade paving (S02)', besar: 24 },
      { bentuk: 'rect', x: 0, y: 1024, w: 1536, h: 896, warna: '#d6ad78', label: 'S03: pasar seni, sepeda, kopi, parkir', besar: 24 },
    ],
    walk: [[244, 500, 456, 100], [700, 515, 550, 85], [1250, 565, 286, 35], [0, 600, 1536, 284], [330, 884, 876, 362], [116, 1034, 1310, 575], [35, 1468, 1458, 262], [560, 1700, 380, 218]],
    solids: [],
    props: [
      { label: 'Warung layangan', x: 10, y: 560, w: 224, h: 40, tinggi: 234, warna: '#c89a5a', atap: '#8a6a3a' },
      { label: 'Pagar bambu', x: 240, y: 506, w: 144, h: 16, tinggi: 30, warna: '#a07a4a' },
      { label: 'Lampu batu', x: 400, y: 506, w: 36, h: 18, tinggi: 122, warna: '#7a6a5a' },
      { label: 'Lampu batu', x: 948, y: 542, w: 36, h: 18, tinggi: 122, warna: '#7a6a5a' },
      { label: 'Lampu batu', x: 1192, y: 527, w: 36, h: 18, tinggi: 122, warna: '#7a6a5a' },
      { label: 'Taman bunga', x: 1252, y: 520, w: 280, h: 40, tinggi: 90, warna: '#6f9a5a' },
      { label: 'Alas layangan', x: 724, y: 650, w: 88, h: 39, tinggi: 0, warna: '#c8925a', tembus: true },
      { label: 'Payung', x: 1280, y: 690, w: 20, h: 14, tinggi: 148, warna: '#c8a060' },
      { label: 'Bangku', x: 1100, y: 718, w: 96, h: 26, tinggi: 28, warna: '#6d5845' },
      { label: 'Jukung', x: 1050, y: 890, w: 296, h: 50, tinggi: 70, warna: '#e7e2d6' },
      // S03 (art/dunia/bali-sanur, #234): footprints at the painted feet (revisi/geometri-usulan.json, checked on the painting)
      { label: 'Kios seni', x: 34, y: 1326, w: 270, h: 39, tinggi: 150, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios seni', x: 350, y: 1331, w: 209, h: 47, tinggi: 150, warna: '#c4955f', atap: '#5b3a2a' },
      { label: 'Rak sepeda', x: 632, y: 1327, w: 288, h: 43, tinggi: 90, warna: '#5a7a8a' },
      { label: 'Warung kopi', x: 1102, y: 1328, w: 379, h: 54, tinggi: 200, warna: '#c79a6a', atap: '#5b3a2a' },
      { label: 'Meja kopi', x: 1023, y: 1404, w: 135, h: 32, tinggi: 50, warna: '#8a6a4a' },
      { label: 'Meja kopi', x: 1231, y: 1464, w: 159, h: 44, tinggi: 50, warna: '#8a6a4a' },
      { label: 'Motor', x: 118, y: 1676, w: 65, h: 40, tinggi: 70, warna: '#c0504d' },
      { label: 'Motor', x: 246, y: 1674, w: 62, h: 47, tinggi: 70, warna: '#c0504d' },
      { label: 'Taksi', x: 1095, y: 1667, w: 135, h: 71, tinggi: 90, warna: '#e0b030' },
      { label: 'Lentera', x: 471, y: 1720, w: 46, h: 40, tinggi: 110, warna: '#7a6a5a' },
      { label: 'Lentera', x: 959, y: 1720, w: 53, h: 40, tinggi: 110, warna: '#7a6a5a' },
    ],
    spots: [
      { id: 'sunrise', name: 'Bibir pantai · sunrise', verb: 'Lihat', x: 540, y: 515, w: 300, h: 40,
        lines: ['Mataharinya naik dari laut.. jingga terus kuning. Pagi di Sanur tenang kali.', 'Perahu-perahu jukungnya kayak siluet kecil. Cantik.'] },
      { id: 'warung', name: 'Warung layangan', verb: 'Lihat', x: 20, y: 600, w: 210, h: 40,
        lines: ['Layangannya warna-warni! Ada yang bentuk ikan juga.'] },
      { id: 'layangan', name: 'Layangan', verb: 'Lihat', x: 722, y: 689, w: 92, h: 40,
        lines: ['Anginnya pas buat naikin layangan pagi-pagi.', 'Benangnya panjang kali.. pegangin gulungannya yaa.'] },
      { id: 'bangku', name: 'Bangku promenade', verb: DUDUK_VERB, x: 1100, y: 718, w: 96, h: 30,
        act: DUDUK(1148, 760, 42, ['Duduk dulu lihat orang lari pagi.. damai kali.']) },
      { id: 'jukung', name: 'Jukung', verb: 'Lihat', x: 1060, y: 940, w: 280, h: 40,
        lines: ['Perahu jukung, cadiknya dua kayak sayap. Dicat biru putih, ada matanya di depan.'] },
      { id: 'pasar-seni', name: 'Pasar seni', verb: 'Lihat', x: 245, y: 1396, w: 380, h: 40,
        lines: ['Ada kain pantai, gelang, lukisan kecil.. lihat-lihat aja dulu yaa.'] },
      { id: 'sepeda', name: 'Sewa sepeda', verb: 'Lihat', x: 644, y: 1370, w: 270, h: 45,
        lines: ['Sepeda buat keliling jalur pantai. Nanti yaa, sekarang jalan kaki dulu.'] },
      { id: 'kopi', name: 'Warung kopi', verb: 'Mampir', x: 1212, y: 1400, w: 240, h: 50,
        lines: ['Kopi Bali satu yaa.. wangi kali.', 'Pagi-pagi ngopi lihat laut, enak hidup hehe.'] },
      { id: 'taman', name: 'Taman bunga', verb: 'Lihat', x: 1260, y: 565, w: 260, h: 35, opsional: true,
        lines: ['Bunga kamboja.. wangi kali kena angin pagi.'] },
    ],
    exits: [
      { id: 'gwk', name: 'Parkir · taksi ke GWK', verb: 'Pergi', x: 578, y: 1840, w: 348, h: 55, to: 'bali-gwk', entry: 'papan', via: 'motor' },
      { id: 'kuta', name: 'Jalan ke Kuta', verb: 'Pergi', x: 0, y: 640, w: 60, h: 220, to: 'bali-kuta', entry: 'timur', via: 'motor' },
      { id: 'ubud', name: 'Jalan ke Ubud', verb: 'Pergi', x: 1476, y: 610, w: 60, h: 220, to: 'bali-ubud', via: 'motor' },
    ],
    entries: { parkir: { x: 752, y: 1790, dir: 'up' }, barat: { x: 110, y: 760, dir: 'right' }, timur: { x: 1400, y: 660, dir: 'left' } },  // timur = arriving from Ubud (wave 3)
    npcs: [
      { id: 'layangan', name: 'Bli Wayan', warna: '#7a5a3a', route: [[620, 770], [900, 770]], speed: 30,
        lines: ['Layangan, Gek? Pagi begini anginnya dari laut, pas sekali.', 'Suksma, sudah mampir.'] },
      { id: 'nelayan', name: 'Pak Nyoman', warna: '#4a6a7a', route: [[1000, 850], [1400, 850]], speed: 25,
        lines: ['Jukung ini baru pulang melaut. Ikannya sudah dijual di pantai tadi subuh.'] },
      { id: 'sepeda', name: 'Penyewa sepeda', warna: '#5a7a8a', route: [[640, 1440], [900, 1440]], speed: 30,
        lines: ['Sepedanya per jam, Mbak. Jalur pantainya panjang, sampai ke utara.'] },
    ],
  },

  // ====================================================================== BALI · Uluwatu (cliff, Kecak at sunset)
  // From the south: parking and the gate (sarong / sash loan, as visitors do there) -> forest path -> the cliff walk with
  // a railing over the ocean -> west viewpoint towards the temple on its promontory (painted, not walkable: public view
  // only) -> the Kecak amphitheatre in the north-east (stone tiers around a round stage, the sea behind).
  // REUSE: the old senja moment spot-uluwatu-aside.webp stays the scene for the sunset viewpoint.
  'bali-uluwatu': {
    world: { w: 3000, h: 2600 }, dasar: '#c9bfa0',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 3000, h: 400, warna: '#7fa6c4', label: 'Samudra Hindia · senja di barat', tinta: 'rgba(20,40,70,.5)', besar: 30 },
      { bentuk: 'rect', x: 0, y: 400, w: 300, h: 1300, warna: '#7fa6c4' },
      { bentuk: 'rect', x: 120, y: 120, w: 700, h: 500, warna: '#b9ab86', label: 'Pura di tanjung (dilihat dari jalur umum)', tinta: 'rgba(70,50,30,.55)', besar: 18 },
      { bentuk: 'rect', x: 300, y: 700, w: 1800, h: 400, warna: '#d2c4a0', label: 'Jalur tebing', besar: 24 },
      { bentuk: 'elips', x: 1900, y: 380, w: 960, h: 780, warna: '#cdbf9b', garis: '#9a8a6a', label: 'Amfiteater Kecak · arena pasir di tengah', besar: 22 },
      { bentuk: 'rect', x: 1100, y: 1100, w: 400, h: 820, warna: '#9fb27e', label: 'Jalan hutan', besar: 20 },
      { bentuk: 'rect', x: 700, y: 1900, w: 1600, h: 660, warna: '#a9a396', label: 'Gerbang & parkir', tinta: 'rgba(255,255,255,.55)', besar: 24 },
    ],
    walk: [[300, 700, 1800, 410], [1900, 400, 960, 760], [1100, 1100, 400, 820], [1250, 1900, 300, 320], [700, 2200, 1600, 360]],
    solids: [[2360, 610, 40, 30], [1990, 860, 360, 40], [2420, 860, 360, 40], [1990, 960, 360, 40], [2420, 960, 360, 40]],
    props: [
      { label: 'Gapura', x: 1250, y: 1880, w: 300, h: 20, tinggi: 260, warna: '#a08a6a', tembus: true },
      { label: 'Loket sarung', x: 1560, y: 1880, w: 150, h: 50, tinggi: 200, warna: '#a08a6a', atap: '#5a4a3a' },
      { label: 'Pagar tebing', x: 300, y: 690, w: 1600, h: 20, tinggi: 70, warna: '#8a7a5a', tembus: true },
      { label: 'Papan: awas kera', x: 1520, y: 1300, w: 60, h: 30, tinggi: 120, warna: '#7a5a3a' },
      { label: 'Bangku batu', x: 520, y: 760, w: 180, h: 45, tinggi: 28, warna: '#8a8070' },
      { x: 1050, y: 1300, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 1520, y: 1600, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 2200, y: 1120, w: 40, h: 30, tinggi: 240, bentuk: 'pohon', warna: '#4f6a4a' },
      { label: 'Jeep / mobil', x: 800, y: 2380, w: 330, h: 70, tinggi: 120, warna: '#6a6a7a' },
    ],
    spots: [
      { id: 'sarung', name: 'Loket & pinjam sarung', verb: 'Lihat', x: 1400, y: 1935, w: 150, h: 50,
        lines: ['Masuk sini pakai kain dan selendang dulu, tanda hormat. Ikatannya dibantu ibu petugas.'] },
      { id: 'kera', name: 'Papan: awas kera', verb: 'Baca', x: 1480, y: 1332, w: 140, h: 50, opsional: true,
        lines: ['Awas kera.. kacamata sama HP dipegang kuat-kuat yaa. Mereka pintar ngambil, hehe.'] },
      { id: 'tebing', name: 'Pagar tebing', verb: 'Lihat', x: 900, y: 712, w: 700, h: 50,
        lines: ['Tebingnya tinggi kali.. ombaknya putih pecah di bawah sana.', 'Anginnya kencang, pegangan pagar yaa.'] },
      { id: 'pura', name: 'Pandangan ke pura', verb: 'Lihat', x: 320, y: 712, w: 400, h: 50,
        lines: ['Puranya di ujung tanjung, di atas laut. Kita lihat dari jalur ini aja, pelan-pelan dan sopan.'] },
      { id: 'senja', name: 'Titik senja', verb: 'Lihat', x: 520, y: 805, w: 180, h: 50,
        lines: ['Mataharinya turun ke laut.. langitnya ungu-oranye. Momen kayak gini pengen disimpan lama.'] },
      { id: 'kecak', name: 'Tari Kecak', verb: 'Nonton', x: 2200, y: 1010, w: 360, h: 50,
        lines: ['Cak-cak-cak! Puluhan penari duduk melingkar, suaranya bergemuruh tanpa gamelan.', 'Ceritanya Ramayana.. merinding dengarnya, Masya Allah.'] },
      { id: 'panggung', name: 'Obor Kecak', verb: 'Lihat', x: 2330, y: 645, w: 100, h: 40, opsional: true,
        lines: ['Di tengah arena ada obor besar. Kalau gelap nanti apinya jadi pusat cerita.'] },
    ],
    exits: [
      { id: 'gwk', name: 'Motor ke GWK', verb: 'Pergi', x: 1900, y: 2470, w: 300, h: 80, to: 'bali-gwk', entry: 'papan', via: 'motor' },
      { id: 'pandawa', name: 'Motor ke Pandawa', verb: 'Pergi', x: 1400, y: 2470, w: 300, h: 80, to: 'bali-pandawa', entry: 'parkir', via: 'motor' },
    ],
    entries: { parkir: { x: 1650, y: 2300, dir: 'up' } },
    npcs: [
      { id: 'petugas', name: 'Ibu petugas sarung', warna: '#7a5a6a', route: [[1300, 2000], [1500, 2000]], speed: 25,
        lines: ['Kainnya dililit begini, Gek, selendangnya diikat di pinggang. Suksma.'] },
      { id: 'pemandu', name: 'Pemandu', warna: '#4a6a6a', route: [[700, 900], [1700, 900]], speed: 35,
        lines: ['Pertunjukan Kecak mulai sebelum matahari terbenam. Duduknya di undakan batu, ya.'] },
    ],
  },

  // ====================================================================== BALI · Pantai Pandawa (Desa Kutuh)
  // From the south: cliff-top parking and the viewpoint -> the road cut through the limestone hill, with the Pandawa
  // statues in niches on both cliff walls -> the beach: warung tents, umbrellas, kayak rental, seaweed drying racks
  // (the village's seaweed farming) -> the turquoise sea to the north.
  'bali-pandawa': {
    world: { w: 2800, h: 3000 }, dasar: '#e5dcc6',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2800, h: 600, warna: '#7cc8cf', label: 'Laut toska', tinta: 'rgba(20,60,70,.5)', besar: 30 },
      { bentuk: 'rect', x: 150, y: 600, w: 2500, h: 520, warna: '#f1e6c8', label: 'Pantai Pandawa', besar: 26 },
      { bentuk: 'rect', x: 0, y: 1120, w: 1200, h: 1480, warna: '#ddd6c2', label: 'Tebing kapur', tinta: 'rgba(90,80,60,.45)', besar: 22 },
      { bentuk: 'rect', x: 1600, y: 1120, w: 1200, h: 1480, warna: '#ddd6c2', label: 'Tebing kapur', tinta: 'rgba(90,80,60,.45)', besar: 22 },
      { bentuk: 'rect', x: 1200, y: 1120, w: 400, h: 1480, warna: '#b8b0a0', label: 'Jalan tebing', besar: 20 },
      { bentuk: 'rect', x: 500, y: 2600, w: 1800, h: 350, warna: '#a7a39a', label: 'Parkir & titik pandang', tinta: 'rgba(255,255,255,.55)', besar: 22 },
    ],
    walk: [[150, 600, 2500, 530], [1200, 1120, 400, 1490], [500, 2600, 1800, 350]],
    solids: [],
    props: [
      { label: 'Warung tenda', x: 450, y: 980, w: 300, h: 80, tinggi: 200, warna: '#c79a6a', atap: '#b84a3a' },
      { label: 'Warung tenda', x: 850, y: 980, w: 300, h: 80, tinggi: 200, warna: '#c79a6a', atap: '#3a7a8a' },
      { label: 'Payung & kursi', x: 1350, y: 720, w: 160, h: 60, tinggi: 150, warna: '#d8b070' },
      { label: 'Payung & kursi', x: 1650, y: 760, w: 160, h: 60, tinggi: 150, warna: '#7ab0c8' },
      { label: 'Rak kayak', x: 2150, y: 660, w: 260, h: 60, tinggi: 80, warna: '#d8604a' },
      { label: 'Jemuran rumput laut', x: 1900, y: 1000, w: 180, h: 60, tinggi: 60, warna: '#7a9a5a' },
      { label: 'Patung Pandawa (ceruk)', x: 1170, y: 1350, w: 30, h: 160, tinggi: 260, warna: '#bcb3a0', tembus: true },
      { label: 'Patung Pandawa (ceruk)', x: 1600, y: 1650, w: 30, h: 160, tinggi: 260, warna: '#bcb3a0', tembus: true },
      { label: 'Patung Pandawa (ceruk)', x: 1170, y: 1950, w: 30, h: 160, tinggi: 260, warna: '#bcb3a0', tembus: true },
      { label: 'Patung Pandawa (ceruk)', x: 1600, y: 2250, w: 30, h: 160, tinggi: 260, warna: '#bcb3a0', tembus: true },
      { label: 'Pagar pandang', x: 900, y: 2600, w: 1000, h: 20, tinggi: 70, warna: '#8a7a5a', tembus: true },
      { label: 'Mobil', x: 600, y: 2820, w: 330, h: 70, tinggi: 120, warna: '#6a6a7a' },
    ],
    spots: [
      { id: 'pandang', name: 'Titik pandang tebing', verb: 'Lihat', x: 1150, y: 2620, w: 500, h: 50,
        lines: ['Dari atas, jalannya turun membelah tebing kapur sampai ke laut. Lautnya toska kali!'] },
      { id: 'patung-1', name: 'Patung Yudistira & Bima', verb: 'Lihat', x: 1210, y: 1420, w: 120, h: 60,
        lines: ['Patung-patungnya di ceruk tebing, besar-besar.. kayak menjaga jalan ke pantai.'] },
      { id: 'patung-2', name: 'Patung Arjuna', verb: 'Lihat', x: 1470, y: 1720, w: 120, h: 60,
        lines: ['Arjuna dengan busurnya. Tebing putihnya bikin patungnya makin kelihatan gagah.'] },
      { id: 'patung-3', name: 'Patung Nakula & Sadewa', verb: 'Lihat', x: 1210, y: 2020, w: 120, h: 60, opsional: true,
        lines: ['Si kembar Nakula Sadewa.. ada juga patung Dewi Kunti, ibunya.'] },
      { id: 'warung', name: 'Warung kelapa muda', verb: 'Mampir', x: 470, y: 1062, w: 640, h: 50,
        lines: ['Kelapa muda satu yaa Bu, pakai sedotan.. segar kali habis jalan panas-panas.'] },
      { id: 'kayak', name: 'Sewa kayak', verb: 'Lihat', x: 2150, y: 722, w: 260, h: 50,
        lines: ['Kayaknya warna-warni. Kalau ombak tenang boleh dayung di pinggir, pakai pelampung yaa.'] },
      { id: 'rumput-laut', name: 'Jemuran rumput laut', verb: 'Lihat', x: 1900, y: 1062, w: 180, h: 50,
        lines: ['Dulu warga sini petani rumput laut. Masih ada yang jemur di pantai, wanginya laut banget.'] },
      { id: 'pantai', name: 'Bibir pantai', verb: 'Main air', x: 700, y: 610, w: 600, h: 50,
        lines: ['Airnya jernih dan ombaknya kecil di pinggir.. kaki aja dulu yaa, hehe.'] },
    ],
    exits: [
      { id: 'gwk', name: 'Motor ke GWK', verb: 'Pergi', x: 1900, y: 2860, w: 300, h: 80, to: 'bali-gwk', entry: 'papan', via: 'motor' },
      { id: 'uluwatu', name: 'Motor ke Uluwatu', verb: 'Pergi', x: 1500, y: 2860, w: 300, h: 80, to: 'bali-uluwatu', entry: 'parkir', via: 'motor' },
    ],
    entries: { parkir: { x: 1400, y: 2760, dir: 'up' } },
    npcs: [
      { id: 'kayak', name: 'Bli Kadek (kayak)', warna: '#3a7a8a', route: [[1950, 800], [2450, 800]], speed: 35,
        lines: ['Kayak, Gek? Ombak lagi tenang, saya dampingi di pinggir saja.'] },
      { id: 'petani', name: 'Pak Ketut', warna: '#6a7a4a', route: [[1850, 1090], [2250, 1090]], speed: 22,
        lines: ['Rumput lautnya dijemur sampai kering, baru dijual. Dulu hampir semua warga Kutuh begini.'] },
    ],
  },

  // ====================================================================== JOGJA · Keraton – Taman Sari
  // From the north (the road from Malioboro / Titik Nol): Alun-alun Utara with the two fenced banyans and the andong /
  // becak stand -> the Pagelaran front -> east: the public tour courtyard with the pendopo where gamelan is played (seen
  // from the courtyard; the inner palace stays closed) -> west: the kampung lane with batik-painting workshops ->
  // Taman Sari: the Gapura Agung and the Umbul Pasiraman bathing pools, the tower, the way to Sumur Gumuling (later).
  'jogja-keraton': {
    world: { w: 3200, h: 3000 }, dasar: '#d6cdb6',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 3200, h: 140, warna: '#9a958a', label: 'Jalan dari Titik Nol', tinta: 'rgba(255,255,255,.55)', besar: 20 },
      { bentuk: 'rect', x: 300, y: 140, w: 2900, h: 860, warna: '#cfc6a4', label: 'Alun-alun Utara', besar: 30 },
      { bentuk: 'rect', x: 1000, y: 1000, w: 1200, h: 150, warna: '#b8a27a', label: 'Pagelaran', besar: 22 },
      { bentuk: 'rect', x: 1800, y: 1150, w: 1200, h: 700, warna: '#ddd2b6', label: 'Halaman wisata Keraton', besar: 24 },
      { bentuk: 'rect', x: 300, y: 1000, w: 300, h: 1300, warna: '#cbbd9e', label: 'Kampung Taman', besar: 20 },
      { bentuk: 'rect', x: 700, y: 2080, w: 1600, h: 820, warna: '#e0d6bd', label: 'Taman Sari · Umbul Pasiraman', besar: 24 },
    ],
    walk: [[2060, 960, 740, 880], [1080, 520, 880, 580], [2040, 180, 1160, 400], [540, 160, 540, 460], [1980, 2120, 300, 800], [600, 2120, 300, 740], [980, 2100, 1000, 140], [340, 960, 180, 760], [900, 2500, 260, 380], [1820, 1460, 240, 360], [1080, 160, 560, 120], [520, 960, 560, 120], [1160, 2520, 820, 80], [1160, 2800, 820, 80], [320, 1720, 120, 520], [2800, 1520, 220, 280], [2800, 900, 200, 220], [1240, 2060, 980, 40], [140, 1140, 200, 180], [980, 1100, 420, 80], [2960, 580, 140, 220], [440, 2100, 160, 180], [1400, 2240, 100, 280], [1840, 2600, 140, 200], [500, 620, 160, 160], [1960, 520, 80, 320], [1280, 1980, 320, 80], [2180, 920, 620, 40], [1480, 2880, 500, 40], [1080, 280, 80, 240], [1640, 180, 400, 40], [1960, 960, 100, 160], [140, 1600, 100, 160], [640, 2860, 260, 60], [360, 160, 180, 80], [1000, 620, 80, 180], [840, 900, 240, 60], [2060, 1840, 340, 40], [1900, 1380, 160, 80], [2660, 160, 540, 20], [300, 880, 40, 260], [1780, 1540, 40, 260], [2280, 2180, 40, 260], [400, 140, 500, 20], [1500, 280, 160, 60], [520, 1400, 40, 240], [1040, 1940, 60, 160], [900, 2120, 80, 120], [1500, 2240, 480, 20], [1020, 140, 420, 20], [2040, 580, 60, 140], [300, 1680, 20, 420], [2800, 1120, 100, 80], [2800, 1440, 100, 80], [1520, 500, 360, 20], [660, 620, 120, 60], [740, 1080, 340, 20], [1960, 220, 80, 80], [280, 260, 20, 320], [1020, 1180, 300, 20], [2100, 2000, 100, 60], [480, 780, 140, 40], [2240, 900, 280, 20], [1400, 1100, 280, 20], [1980, 2100, 280, 20], [2920, 140, 260, 20], [440, 120, 240, 20], [1640, 220, 120, 40], [1160, 280, 80, 60], [3100, 580, 40, 120], [3020, 1600, 40, 120], [240, 1680, 60, 80], [2800, 1800, 120, 40], [440, 2020, 60, 80], [1160, 2500, 240, 20], [580, 2600, 20, 220], [2060, 2920, 220, 20], [2960, 800, 100, 40], [1760, 1100, 200, 20], [880, 1100, 100, 40], [1960, 1340, 100, 40], [2120, 1880, 200, 20], [1600, 2020, 100, 40], [300, 220, 60, 60], [2100, 580, 60, 60], [660, 940, 180, 20], [520, 1080, 60, 60], [320, 1320, 20, 180], [1880, 1820, 180, 20], [1560, 340, 80, 40], [520, 460, 20, 160], [460, 700, 40, 80], [3000, 940, 20, 160], [1760, 1600, 20, 160], [360, 2240, 80, 40], [680, 2920, 160, 20], [280, 840, 20, 140], [120, 1160, 20, 140], [560, 1460, 20, 140], [280, 1840, 20, 140], [1340, 2880, 140, 20], [3040, 120, 120, 20], [1840, 160, 120, 20], [1900, 220, 60, 40], [1600, 380, 20, 120], [1780, 460, 60, 40], [2900, 580, 60, 40], [660, 680, 60, 40], [2040, 720, 40, 60], [340, 920, 60, 40], [1400, 1120, 60, 40], [1100, 1200, 120, 20], [2800, 1200, 60, 40], [2900, 1480, 60, 40], [120, 1620, 20, 120], [440, 1720, 60, 40], [1300, 1940, 60, 40], [540, 2280, 60, 40], [2280, 2440, 20, 120], [1760, 2920, 120, 20]],   // traced from the final painting (#230)
    solids: [[1300, 450, 160, 160], [1740, 450, 160, 160], [900, 2250, 500, 250], [1500, 2250, 500, 250], [1150, 2600, 700, 180]],
    props: [
      { label: 'Pagelaran', x: 1000, y: 1000, w: 1200, h: 150, tinggi: 300, warna: '#c8a878', atap: '#6a4a3a' },
      { label: 'Pendopo gamelan', x: 2100, y: 1300, w: 600, h: 250, tinggi: 260, warna: '#d8b88a', atap: '#7a5a3a' },
      { label: 'Loket keraton', x: 2620, y: 1160, w: 220, h: 60, tinggi: 200, warna: '#c8a878', atap: '#5a4a3a' },
      { label: 'Pangkalan andong', x: 2550, y: 230, w: 420, h: 80, tinggi: 130, warna: '#8a6a4a', tembus: true },
      { label: 'Bengkel batik', x: 80, y: 1200, w: 220, h: 140, tinggi: 220, warna: '#c4955f', atap: '#6a3a2a', pintu: 1270 },
      { label: 'Bengkel batik', x: 80, y: 1650, w: 220, h: 140, tinggi: 220, warna: '#b07d55', atap: '#5b3a2a', pintu: 1720 },
      { label: 'Gapura Agung', x: 1000, y: 2000, w: 140, h: 80, tinggi: 320, warna: '#d8c8a0' },
      { label: 'Gapura Agung', x: 1260, y: 2000, w: 140, h: 80, tinggi: 320, warna: '#d8c8a0' },
      { label: 'Menara Taman Sari', x: 2050, y: 2120, w: 200, h: 100, tinggi: 280, warna: '#d6c6a0' },
    ],
    spots: [
      { id: 'beringin', name: 'Beringin kembar', verb: 'Lihat', x: 1470, y: 620, w: 260, h: 50,
        lines: ['Dua beringin di tengah alun-alun, dipagari. Katanya dulu tempat rakyat menunggu menghadap raja.'] },
      { id: 'andong', name: 'Pangkalan andong', verb: 'Lihat', x: 2550, y: 400, w: 420, h: 50,   // in front of the parked andongs (y 345)
        lines: ['Kudanya lagi istirahat.. ada becak juga. Mau keliling kota pelan-pelan enak naik andong.'] },
      { id: 'pagelaran', name: 'Pagelaran', verb: 'Lihat', x: 1000, y: 1150, w: 360, h: 40, opsional: true,
        lines: ['Pendopo besar di depan keraton. Tiangnya banyak, atapnya bertingkat.'] },
      { id: 'loket', name: 'Loket keraton', verb: 'Lihat', x: 2620, y: 1222, w: 220, h: 50,
        lines: ['Masuk ke halaman wisata lewat sini. Dalamnya tempat tinggal Sultan, jadi kita ikut jalur tamu aja.'] },
      { id: 'gamelan', name: 'Pendopo gamelan', verb: 'Nonton', x: 2150, y: 1640, w: 500, h: 50,
        lines: ['Gamelannya pelan dan dalam.. kayak bikin hati adem.', 'Penabuhnya duduk bersila rapi, semua kompak.'] },
      { id: 'batik', name: 'Bengkel batik', verb: 'Lihat', x: 305, y: 1260, w: 120, h: 80,
        lines: ['Mereka lagi nyanting, lilinnya ditiup dulu biar nggak netes. Sabar kali.'] },
      { id: 'gapura', name: 'Gapura Agung', verb: 'Lihat', x: 1140, y: 2085, w: 120, h: 60,
        lines: ['Gapuranya penuh ukiran bunga dan burung. Ini pintu masuk Taman Sari.'] },
      { id: 'kolam', name: 'Umbul Pasiraman', verb: 'Lihat', x: 1200, y: 2505, w: 500, h: 50,
        lines: ['Kolam pemandian keluarga raja dulu.. airnya biru, dindingnya krem. Sejuk lihatnya.'] },
      { id: 'menara', name: 'Menara Taman Sari', verb: 'Lihat', x: 2050, y: 2222, w: 200, h: 50, opsional: true,
        lines: ['Dari menara ini dulu raja melihat ke kolam. Sekarang kita cukup lihat dari bawah.'] },
      { id: 'gumuling', name: 'Lorong ke Sumur Gumuling', verb: 'Lihat', x: 2250, y: 2820, w: 60, h: 80, opsional: true,
        lines: ['Lorong ke Sumur Gumuling.. nanti yaa, jalannya lagi disiapin.'] },
    ],
    exits: [
      { id: 'malioboro', name: 'Andong ke Malioboro', verb: 'Naik', x: 1450, y: 140, w: 300, h: 60, to: 'jogja-malioboro', entry: 'selatan', via: 'andong' },
      { id: 'kotagede', name: 'Becak ke Kotagede', verb: 'Pergi', x: 3100, y: 600, w: 100, h: 200, to: 'jogja-kotagede', via: 'andong' },
      // Wave 4: the road south to Parangtritis leaves from the south edge of the Taman Sari plaza
      { id: 'parangtritis', name: 'Jalan ke Parangtritis', verb: 'Pergi', x: 1480, y: 2870, w: 500, h: 50, to: 'jogja-parangtritis', entry: 'utara', via: 'motor' },
    ],
    entries: { utara: { x: 1600, y: 280, dir: 'down' }, timur: { x: 3000, y: 700, dir: 'left' }, selatan: { x: 1720, y: 2830, dir: 'up' } },  // timur = arriving from Kotagede (wave 3), selatan = from Parangtritis (wave 4)
    npcs: [
      { id: 'abdi', name: 'Abdi dalem', warna: '#3a4a6a', route: [[1900, 1700], [2900, 1700]], speed: 22,
        lines: ['Monggo, Mbak. Pelan-pelan nggih, ikuti jalur tamu.', 'Gamelan ini dimainkan setiap pagi untuk tamu.'] },
      { id: 'pembatik', name: 'Bu Sri (pembatik)', warna: '#7a4a4a', route: [[400, 1300], [400, 1700]], speed: 22,
        lines: ['Canting ini isinya lilin panas, Mbak. Motifnya digambar dulu pakai pensil.'] },
      { id: 'pemandu', name: 'Pemandu Taman Sari', warna: '#4a5a6a', route: [[900, 2160], [1950, 2160]], speed: 30,
        lines: ['Taman Sari dulu taman air raja. Kolam yang ini untuk putri-putri keraton.'] },
    ],
  },

  // ====================================================================== JOGJA · Prambanan (park, golden afternoon)
  // From the south: arrival, souvenir kiosks OUTSIDE the gate, ticket gate -> park lawns with the deer enclosure (east)
  // and the open-air Ramayana stage (west) -> the outer courtyard around the raised inner yard with the three towering
  // main temples (painted; seen from the courtyard and the inner-yard gate, not walked inside; no trade in the yard).
  'jogja-prambanan': {
    world: { w: 3400, h: 3000 }, dasar: '#cfd3a8',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 3400, h: 200, warna: '#f0d6a8', label: 'Langit sore', tinta: 'rgba(90,60,40,.45)', besar: 24 },
      { bentuk: 'rect', x: 500, y: 200, w: 2400, h: 1200, warna: '#d6ccae', label: 'Halaman luar candi', besar: 24 },
      { bentuk: 'rect', x: 800, y: 350, w: 1800, h: 750, warna: '#a89a7a', label: 'Halaman dalam · candi utama (dilihat, tidak dimasuki)', tinta: 'rgba(255,255,255,.6)', besar: 22 },
      { bentuk: 'rect', x: 600, y: 1400, w: 2400, h: 1200, warna: '#9fc27e', label: 'Taman', besar: 26 },
      { bentuk: 'rect', x: 100, y: 1700, w: 500, h: 700, warna: '#c9b48e', label: 'Panggung Ramayana', besar: 20 },
      { bentuk: 'rect', x: 300, y: 2600, w: 2800, h: 350, warna: '#a7a39a', label: 'Kedatangan & loket', tinta: 'rgba(255,255,255,.55)', besar: 24 },
    ],
    walk: [[500, 220, 2360, 1120], [1660, 1560, 400, 1380], [100, 1780, 340, 560], [560, 1340, 1300, 140], [340, 2820, 1320, 100], [2180, 1340, 700, 160], [640, 1480, 60, 1200], [2060, 2040, 80, 900], [2780, 1500, 200, 280], [460, 2520, 180, 300], [440, 2020, 200, 220], [1160, 1480, 700, 60], [2140, 2880, 980, 40], [800, 2520, 220, 140], [2880, 1880, 60, 380], [1580, 180, 480, 40], [1600, 2020, 60, 320], [2860, 800, 40, 440], [2840, 2820, 280, 60], [580, 1480, 60, 260], [2420, 1500, 360, 40], [700, 1480, 60, 240], [400, 2920, 360, 40], [2140, 2820, 220, 60], [500, 180, 320, 40], [380, 2660, 80, 160], [2700, 2920, 320, 40], [2520, 180, 300, 40], [460, 220, 40, 300], [700, 2020, 20, 600], [140, 1740, 280, 40], [2140, 2140, 40, 280], [200, 2340, 180, 60], [960, 2780, 260, 40], [2860, 240, 40, 200], [1520, 1540, 400, 20], [2680, 1540, 100, 80], [2980, 1580, 40, 200], [2940, 2140, 80, 100], [720, 2500, 80, 100], [1780, 2940, 340, 20], [2900, 1780, 80, 80], [440, 1860, 40, 160], [80, 2020, 20, 280], [640, 2680, 40, 140], [480, 2960, 140, 40], [1860, 1340, 80, 60], [2820, 2120, 60, 80], [1640, 2340, 20, 240], [320, 2740, 60, 80], [1600, 2740, 60, 80], [2140, 2740, 60, 80], [2060, 200, 220, 20], [2060, 1940, 40, 100], [600, 2240, 40, 100], [2360, 2860, 200, 20], [1400, 200, 180, 20], [480, 1140, 20, 180], [2120, 1340, 60, 60], [2880, 1440, 60, 60], [820, 2500, 180, 20], [2900, 2800, 180, 20], [520, 1340, 40, 80], [2740, 1620, 40, 80], [620, 1860, 20, 160], [1640, 1860, 20, 160], [440, 2240, 40, 80], [480, 2500, 160, 20], [1420, 2480, 40, 80], [760, 2920, 160, 20], [820, 200, 140, 20], [2380, 200, 140, 20], [480, 520, 20, 140], [2900, 940, 20, 140], [1020, 2760, 140, 20], [1520, 2920, 140, 20], [2140, 2920, 140, 20], [1960, 140, 60, 40], [2860, 440, 20, 120], [760, 1480, 60, 40], [1960, 1540, 120, 20], [2560, 1540, 120, 20], [1600, 1560, 60, 40], [2060, 1560, 60, 40], [560, 1600, 20, 120], [3020, 1620, 20, 120], [80, 1800, 20, 120], [2200, 2780, 60, 40], [1660, 1520, 400, 60]],   // traced from the final painting (#232); last rect = plaza-corridor neck
    solids: [[800, 350, 1800, 750]],
    props: [
      { label: 'Kios suvenir', x: 400, y: 2620, w: 300, h: 80, tinggi: 190, warna: '#c4955f', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 760, y: 2620, w: 300, h: 80, tinggi: 190, warna: '#b07d55', atap: '#5b3a2a' },
      { label: 'Loket', x: 1380, y: 2560, w: 120, h: 50, tinggi: 200, warna: '#a08a6a', atap: '#5a4a3a' },
      { label: 'Gapura', x: 1520, y: 2560, w: 360, h: 20, tinggi: 240, warna: '#a08a6a', tembus: true },
      { label: 'Loket', x: 1900, y: 2560, w: 120, h: 50, tinggi: 200, warna: '#a08a6a', atap: '#5a4a3a' },
      { label: 'Pagar taman rusa', x: 2400, y: 1800, w: 500, h: 400, tinggi: 60, warna: '#8a7a5a' },
      { label: 'Panggung Ramayana', x: 150, y: 1750, w: 400, h: 200, tinggi: 120, warna: '#b89a70' },
      { x: 900, y: 1700, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 2000, y: 1600, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 1300, y: 2300, w: 40, h: 30, tinggi: 240, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 2700, y: 2400, w: 40, h: 30, tinggi: 240, bentuk: 'pohon', warna: '#4f6a4a' },
    ],
    spots: [
      { id: 'loket', name: 'Gerbang & loket', verb: 'Lihat', x: 1550, y: 2612, w: 300, h: 50,
        lines: ['Tiketnya sudah. Dari gerbang ini candinya kelihatan menjulang di ujung taman.'] },
      { id: 'kios', name: 'Kios suvenir', verb: 'Lihat', x: 420, y: 2702, w: 620, h: 50,
        lines: ['Ada miniatur candi, kaos, sama gantungan kunci. Dagangnya di luar gerbang, rapi.'] },
      { id: 'candi', name: 'Gerbang halaman dalam', verb: 'Lihat', x: 1500, y: 1110, w: 400, h: 50,
        lines: ['Candi Siwa paling tinggi di tengah, diapit Brahma dan Wisnu. Megah kali, runcing-runcing kayak tunas.', 'Kita lihat dari sini aja yaa, pelan dan sopan.'] },
      { id: 'relief', name: 'Relief di pagar candi', verb: 'Lihat', x: 2620, y: 700, w: 250, h: 80, opsional: true,
        lines: ['Kata pemandu, relief di candi utama menceritakan Ramayana, dibaca searah jarum jam.'] },
      { id: 'sewu', name: 'Pandangan ke Candi Sewu', verb: 'Lihat', x: 2620, y: 220, w: 250, h: 80, opsional: true,
        lines: ['Jauh di utara ada Candi Sewu, kompleks candi Buddha. Nanti kalau sempat ke sana yaa.'] },
      { id: 'rusa', name: 'Taman rusa', verb: 'Lihat', x: 2905, y: 1880, w: 60, h: 300,
        lines: ['Rusanya lucu kali, matanya bulat. Jangan dikasih makan sembarangan yaa.'] },
      { id: 'ramayana', name: 'Panggung Ramayana', verb: 'Nonton', x: 200, y: 1952, w: 300, h: 50,
        lines: ['Penarinya lagi latihan sendratari Ramayana.. Sinta, Rama, sama Hanoman. Gerakannya halus kali.'] },
      { id: 'taman', name: 'Bangku taman', verb: 'Lihat', x: 1500, y: 1500, w: 300, h: 50, opsional: true,
        lines: ['Duduk sebentar di bawah pohon, lihat candi berubah warna kena matahari sore.'] },
    ],
    exits: [
      { id: 'malioboro', name: 'Bus ke Malioboro', verb: 'Pergi', x: 2600, y: 2860, w: 400, h: 80, to: 'jogja-malioboro', entry: 'utara', via: 'motor' },
      { id: 'merapi', name: 'Jeep ke Merapi', verb: 'Pergi', x: 2100, y: 2860, w: 400, h: 80, to: 'jogja-merapi', via: 'jeep' },
    ],
    entries: { kedatangan: { x: 1700, y: 2780, dir: 'up' } },
    npcs: [
      { id: 'pemandu', name: 'Mas Bayu (pemandu)', warna: '#4a5a6a', route: [[700, 1250], [2700, 1250]], speed: 30,
        lines: ['Candi ini dibangun abad kesembilan, Mbak. Yang tengah setinggi 47 meter.', 'Kalau mau, saya ceritakan reliefnya sambil jalan keliling.'] },
      { id: 'petugas', name: 'Petugas taman', warna: '#5a6a4a', route: [[800, 2850], [1500, 2850]], speed: 28,
        lines: ['Jalurnya ikuti papan, ya. Taman rusa ada di sebelah timur.'] },
      { id: 'penari', name: 'Penari Ramayana', warna: '#8a4a5a', route: [[250, 2050], [500, 2050]], speed: 20,
        lines: ['Kami latihan untuk pentas malam. Nonton nanti, ya, Mbak!'] },
    ],
  },

  // ====================================================================== SABANG · Pulau Rubiah (snorkeling island)
  // Reached by boat from Iboih (±350 m). Clear reef water to the north with a buoy-marked shallow snorkel area; the
  // jetty where the boats (and the glass-bottom boat) tie up; a white beach with warung and the snorkel-gear stand; a
  // short forest path to the old hajj-quarantine ruins (colonial era, history only).
  'sabang-rubiah': {
    world: { w: 2800, h: 2000 }, dasar: '#ecdfbd',
    lajur: [[0, 0, 2800, 640]],         // water: boats only
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2800, h: 700, warna: '#5fc0c8', label: 'Taman laut · terumbu karang', tinta: 'rgba(10,60,70,.5)', besar: 30 },
      { bentuk: 'rect', x: 300, y: 450, w: 900, h: 220, warna: '#8fd8d8', garis: '#e0a040', tebal: 4, label: 'Zona snorkel dangkal (pelampung)', tinta: 'rgba(10,60,70,.55)', besar: 16 },
      { bentuk: 'rect', x: 1900, y: 300, w: 140, h: 420, warna: '#a07a50', label: 'Dermaga', besar: 16 },
      { bentuk: 'rect', x: 200, y: 700, w: 2400, h: 600, warna: '#f4ead0', label: 'Pantai Rubiah', besar: 26 },
      { bentuk: 'rect', x: 1100, y: 1300, w: 250, h: 400, warna: '#7a9a5a', label: 'Jalan hutan', besar: 16 },
      { bentuk: 'rect', x: 800, y: 1650, w: 900, h: 260, warna: '#8aa86a', label: 'Reruntuhan karantina haji', besar: 18 },
    ],
    // walk traced from the installed painting (#228): sand and jetty, eroded 20 u off foliage; jetty kept from the contract
    walk: [[1900, 300, 140, 420], [740, 700, 2020, 300], [1420, 1560, 700, 440], [620, 1160, 1780, 160], [640, 1320, 780, 180], [1760, 1000, 700, 160], [1200, 1000, 460, 160], [20, 1140, 600, 120], [1180, 1720, 240, 280], [500, 700, 240, 260], [720, 1000, 200, 160], [1240, 1520, 800, 40], [2120, 1560, 100, 320], [500, 1700, 160, 200], [2040, 1320, 360, 60], [40, 700, 460, 40], [2420, 1460, 340, 40], [600, 1540, 80, 160], [1240, 1480, 180, 60]],   // last rect: sand neck south of the beach (between the bush strip and the ruin forest)
    solids: [],
    props: [
      { label: 'Warung', x: 400, y: 1050, w: 360, h: 90, tinggi: 200, warna: '#c79a6a', atap: '#3a6a7a' },
      { label: 'Sewa alat snorkel', x: 900, y: 1050, w: 320, h: 90, tinggi: 190, warna: '#5a8aa0', atap: '#2a4a5a' },
      { label: 'Bale pantai', x: 2150, y: 1050, w: 260, h: 110, tinggi: 170, warna: '#b08a5a', atap: '#6a4a2a' },
      { label: 'Ayunan', x: 2450, y: 780, w: 120, h: 40, tinggi: 180, warna: '#7a5a3a' },
      { label: 'Reruntuhan', x: 950, y: 1660, w: 500, h: 90, tinggi: 160, warna: '#9a9080' },
      { x: 300, y: 900, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f7a4a' },
      { x: 1700, y: 1150, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f7a4a' },
      { x: 2550, y: 1200, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f7a4a' },
    ],
    spots: [
      { id: 'dermaga', name: 'Ujung dermaga', verb: 'Lihat', x: 1900, y: 410, w: 140, h: 60,
        lines: ['Airnya bening kali, ikan-ikannya kelihatan dari atas dermaga!'] },
      { id: 'snorkel', name: 'Snorkeling (dangkal)', verb: 'Lihat', x: 500, y: 710, w: 600, h: 50,
        lines: ['Di dalam pelampung kuning itu dangkal dan aman. Pakai pelampung dan bareng pemandu yaa.', 'Karangnya warna-warni.. ada ikan badut!'] },
      { id: 'kaca', name: 'Perahu kaca', verb: 'Lihat', x: 1760, y: 640, w: 140, h: 60,
        lines: ['Perahu yang lantainya kaca.. bisa lihat karang tanpa basah. Seru kali!'] },
      { id: 'alat', name: 'Sewa alat snorkel', verb: 'Lihat', x: 920, y: 1142, w: 280, h: 50,
        lines: ['Masker, snorkel, fin, sama pelampung. Dicoba dulu biar pas di muka.'] },
      { id: 'warung', name: 'Warung', verb: 'Mampir', x: 420, y: 1142, w: 320, h: 50,
        lines: ['Mie Aceh sama es kelapa, Kak.. habis main air laparnya luar biasa hehe.'] },
      { id: 'bale', name: 'Bale pantai', verb: 'Lihat', x: 2150, y: 1162, w: 260, h: 50, opsional: true,
        lines: ['Berteduh di bale dulu.. anginnya sepoi, ombaknya pelan.'] },
      { id: 'ayunan', name: 'Ayunan', verb: 'Main', x: 2430, y: 822, w: 160, h: 50,
        lines: ['Ayunan menghadap laut lepas.. kakinya hampir kena air. Bahagia kali.'] },
      { id: 'reruntuhan', name: 'Reruntuhan karantina haji', verb: 'Lihat', x: 1180, y: 1762, w: 240, h: 50,
        lines: ['Dulu, zaman Belanda, jemaah haji dikarantina di pulau ini. Tinggal dindingnya, ditumbuhi akar.'] },
    ],
    exits: [
      { id: 'iboih', name: 'Perahu ke Iboih', verb: 'Naik', x: 1900, y: 300, w: 140, h: 40, to: 'sabang-iboih', entry: 'dermaga', via: 'perahu' },
    ],
    entries: { dermaga: { x: 1970, y: 560, dir: 'down' } },
    npcs: [
      { id: 'perahu', name: 'Bang Rizal (perahu)', warna: '#4a6a7a', route: [[2100, 760], [2140, 800]], speed: 15,
        lines: ['Perahu balik ke Iboih tiap sebentar, Kak. Panggil saja kalau sudah puas.'] },
      { id: 'pemandu', name: 'Pemandu snorkel', warna: '#3a7a8a', route: [[560, 800], [1150, 800]], speed: 30,
        lines: ['Masker dirapatkan dulu, Kak. Napas pelan lewat mulut, jangan injak karang ya.'] },
      { id: 'kak-nur', name: 'Kak Ani (warung)', warna: '#7a4a6a', route: [[450, 1180], [720, 1180]], speed: 22,
        lines: ['Mie Aceh-nya pedas sedang, Kak. Mau pakai telur?'] },
    ],
  },

  // ====================================================================== SABANG · Tugu Kilometer Nol (north-west cape)
  // A forest road from the parking to the cape: the plaza with the white Kilometer Nol monument, railing viewpoints over
  // the Indian Ocean (the last sunset of Indonesia), the info office (certificate), souvenir kiosks and a coffee warung.
  'sabang-km0': {
    world: { w: 2600, h: 2200 }, dasar: '#c8c6a6',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2600, h: 500, warna: '#6aa0c0', label: 'Samudra Hindia · ujung barat Indonesia', tinta: 'rgba(20,40,70,.5)', besar: 28 },
      { bentuk: 'rect', x: 0, y: 500, w: 500, h: 900, warna: '#6aa0c0' },
      { bentuk: 'rect', x: 500, y: 500, w: 1700, h: 800, warna: '#e2ddd0', label: 'Plaza Kilometer Nol', besar: 26 },
      { bentuk: 'rect', x: 2200, y: 800, w: 400, h: 400, warna: '#d6c4a4', label: 'Warung kopi', besar: 18 },
      { bentuk: 'rect', x: 300, y: 1390, w: 2000, h: 200, warna: '#cfc6b0', label: 'Deretan kios', besar: 20 },
      { bentuk: 'rect', x: 1600, y: 1590, w: 300, h: 350, warna: '#8f8a80', label: 'Jalan hutan', besar: 16 },
      { bentuk: 'rect', x: 1100, y: 1900, w: 1300, h: 260, warna: '#a7a39a', label: 'Parkir', tinta: 'rgba(255,255,255,.55)', besar: 22 },
    ],
    // walk traced from the installed painting (#227): paving south of the railing, eroded 20 u off planting
    walk: [[180, 540, 2100, 540], [340, 1360, 1600, 540], [980, 1900, 1500, 300], [680, 1080, 1400, 140], [2280, 840, 320, 520], [1940, 1740, 520, 160], [0, 640, 180, 400], [20, 1520, 320, 220], [260, 1080, 240, 280], [1940, 1240, 160, 340], [1220, 1220, 340, 140], [2280, 540, 280, 140], [220, 2040, 180, 160], [2180, 1080, 100, 280], [1640, 1220, 140, 140], [340, 1900, 320, 60], [220, 1380, 120, 140], [2040, 1680, 280, 60], [2500, 680, 100, 160], [2480, 2000, 100, 160], [820, 1220, 100, 140]],
    solids: [[1150, 640, 300, 220]],
    props: [
      { label: 'Tugu Kilometer Nol', x: 1150, y: 640, w: 300, h: 220, tinggi: 640, warna: '#eeeeea' },
      { label: 'Pagar pandang', x: 500, y: 495, w: 1700, h: 20, tinggi: 70, warna: '#8a7a5a', tembus: true },
      { label: 'Kios suvenir', x: 500, y: 1300, w: 340, h: 90, tinggi: 190, warna: '#c4955f', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 900, y: 1300, w: 340, h: 90, tinggi: 190, warna: '#b07d55', atap: '#5b3a2a' },
      { label: 'Kantor info & sertifikat', x: 1500, y: 1290, w: 420, h: 100, tinggi: 220, warna: '#d8d0c0', atap: '#3a6a5a', pintu: 1710 },
      { label: 'Warung kopi', x: 2230, y: 800, w: 260, h: 90, tinggi: 200, warna: '#c79a6a', atap: '#5b3a2a' },
      { label: 'Meja', x: 2300, y: 1020, w: 90, h: 50, tinggi: 40, warna: '#8a6a4a' },
      { x: 560, y: 1250, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 2100, y: 1250, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 1950, y: 1700, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
    ],
    spots: [
      { id: 'tugu', name: 'Tugu Kilometer Nol', verb: 'Lihat', x: 1150, y: 862, w: 300, h: 50,
        lines: ['Ini dia, Kilometer Nol Indonesia! Dari sini ke Merauke jauh kali yaa.'] },
      { id: 'foto', name: 'Titik foto tugu', verb: 'Foto', x: 1050, y: 1050, w: 500, h: 60,
        lines: ['Satu foto di depan tugu.. biar ada bukti sampai ujung barat Indonesia hehe.'] },
      { id: 'senja', name: 'Pagar senja', verb: 'Lihat', x: 700, y: 512, w: 700, h: 50,
        lines: ['Katanya ini matahari terbenam terakhir di Indonesia.. lautnya luas, nggak ada ujung.'] },
      { id: 'sertifikat', name: 'Kantor info & sertifikat', verb: 'Lihat', x: 1560, y: 1392, w: 300, h: 50,
        lines: ['Di sini bisa minta sertifikat sudah sampai Kilometer Nol. Namaku ditulis rapi, hehe.'] },
      { id: 'kios', name: 'Kios suvenir', verb: 'Lihat', x: 520, y: 1392, w: 700, h: 50,
        lines: ['Kaos KM0, gantungan kunci rencong, kopi Sabang.. lihat dulu yaa.'] },
      { id: 'kopi', name: 'Warung kopi', verb: 'Mampir', x: 2240, y: 892, w: 240, h: 50,
        lines: ['Kopi Sabang satu, Bang.. di ujung negeri ngopi dulu.'] },
    ],
    exits: [
      { id: 'iboih', name: 'Motor ke Iboih', verb: 'Pergi', x: 1900, y: 2080, w: 400, h: 80, to: 'sabang-iboih', entry: 'timur', via: 'motor' },
    ],
    entries: { parkir: { x: 1700, y: 1980, dir: 'up' } },
    npcs: [
      { id: 'petugas', name: 'Petugas info', warna: '#3a6a5a', route: [[1550, 1480], [1850, 1480]], speed: 22,
        lines: ['Sertifikatnya pakai nama lengkap, Kak. Ditandatangani petugas dinas pariwisata.'] },
      { id: 'fotografer', name: 'Bang Fikri (foto)', warna: '#5a5a6a', route: [[800, 1150], [1700, 1150]], speed: 28,
        lines: ['Mau difoto, Kak? Berdiri agak ke kiri, biar tugunya masuk semua.'] },
    ],
  },

  // ====================================================================== BROMO · Lautan Pasir & Pasir Berbisik
  // Inside the Tengger caldera after sunrise: the jeep stop with warung tents and the horse riders; the open sand sea and
  // the Pasir Berbisik dunes (the wind "whispers" over the ripples; the old heart-in-the-sand moment returns here); Pura
  // Luhur Poten seen from outside its wall; the path towards the crater stairs (bromo-kawah, later) and the jeep to the
  // savanna (later). The caldera walls and Bromo / Batok are the painted backdrop.
  'bromo-lautan-pasir': {
    world: { w: 3600, h: 2400 }, dasar: '#b9ad98',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 3600, h: 480, warna: '#cfc0b0', label: 'Dinding kaldera · Bromo berasap · Batok', tinta: 'rgba(80,60,60,.5)', besar: 28 },
      { bentuk: 'rect', x: 100, y: 480, w: 3400, h: 1880, warna: '#a89e8c', label: 'Lautan Pasir', tinta: 'rgba(60,50,40,.35)', besar: 40 },
      { bentuk: 'rect', x: 1300, y: 900, w: 1300, h: 900, warna: '#b9ae98', label: 'Pasir Berbisik', besar: 26 },
      { bentuk: 'rect', x: 2500, y: 300, w: 700, h: 350, warna: '#8a7a6a', label: 'Pura Luhur Poten (dari luar)', tinta: 'rgba(255,255,255,.6)', besar: 18 },
      { bentuk: 'rect', x: 100, y: 1800, w: 1200, h: 560, warna: '#9a9282', label: 'Pemberhentian jeep', tinta: 'rgba(255,255,255,.55)', besar: 22 },
    ],
    walk: [[100, 650, 3400, 1710], [3200, 480, 300, 200]],
    solids: [[2500, 300, 700, 350], [700, 1100, 200, 120], [2900, 1500, 260, 140]],
    props: [
      { label: 'Tembok pura', x: 2500, y: 600, w: 700, h: 50, tinggi: 200, warna: '#7a6a5a' },
      { label: 'Warung tenda', x: 200, y: 1820, w: 320, h: 80, tinggi: 190, warna: '#b56a5a', atap: '#4a2a2a' },
      { label: 'Warung tenda', x: 600, y: 1820, w: 320, h: 80, tinggi: 190, warna: '#5a6a8a', atap: '#2a3a4a' },
      { label: 'Jeep', x: 250, y: 2150, w: 330, h: 70, tinggi: 120, warna: '#4f6a4a' },
      { label: 'Jeep', x: 700, y: 2200, w: 330, h: 70, tinggi: 120, warna: '#6a3a3a' },
      { label: 'Batu', x: 700, y: 1100, w: 200, h: 120, tinggi: 90, warna: '#6a6058' },
      { label: 'Batu', x: 2900, y: 1500, w: 260, h: 140, tinggi: 100, warna: '#6a6058' },
    ],
    spots: [
      { id: 'jeep', name: 'Pemberhentian jeep', verb: 'Lihat', x: 250, y: 2100, w: 330, h: 50,
        lines: ['Jeepnya berjejer di pasir, debunya beterbangan kalau ada yang lewat.'] },
      { id: 'warung', name: 'Warung tenda', verb: 'Mampir', x: 220, y: 1902, w: 680, h: 50,
        lines: ['Bakso anget sama teh panas, Bu.. di tengah pasir dingin begini nikmat kali.'] },
      { id: 'kuda', name: 'Sewa kuda', verb: 'Lihat', x: 1100, y: 1700, w: 260, h: 60,
        lines: ['Kudanya dituntun Bapak Tengger sampai dekat tangga kawah. Nanti yaa, aku jalan dulu.'] },
      { id: 'berbisik', name: 'Pasir Berbisik', verb: 'Dengar', x: 1700, y: 1200, w: 500, h: 60,
        lines: ['Sst.. anginnya lewat di atas pasir, bunyinya kayak bisikan. Pantas namanya Pasir Berbisik.'] },
      { id: 'hati', name: 'Hati di pasir', verb: 'Gambar', x: 2050, y: 1550, w: 300, h: 80,
        lines: ['Gambar hati kecil di pasir.. nggak simetris tapi gapapa, yang penting dibuat sendiri hehe.'] },
      { id: 'poten', name: 'Pura Luhur Poten', verb: 'Lihat', x: 2600, y: 660, w: 500, h: 50,
        lines: ['Pura umat Hindu Tengger di tengah lautan pasir. Kita lihat dari luar tembok aja yaa.'] },
      { id: 'bromo', name: 'Pandangan Bromo', verb: 'Lihat', x: 1500, y: 660, w: 600, h: 50,
        lines: ['Bromo berasap pelan, Batok di sebelahnya kayak kerucut bergaris. Dari bawah sini besar kali.'] },
    ],
    exits: [
      { id: 'cemoro', name: 'Jeep ke Cemoro Lawang', verb: 'Naik', x: 1050, y: 2260, w: 300, h: 90, to: 'bromo-cemoro-lawang', entry: 'jeep', via: 'jeep' },
      { id: 'kawah', name: 'Jalan ke tangga kawah', verb: 'Pergi', x: 3200, y: 480, w: 300, h: 90, to: 'bromo-kawah', entry: 'bawah', via: 'jalan' },
      { id: 'savana', name: 'Jeep ke Savana', verb: 'Pergi', x: 1450, y: 2260, w: 300, h: 90, to: 'bromo-savana', via: 'jeep' },
    ],
    entries: { jeep: { x: 1250, y: 2120, dir: 'up' }, kawah: { x: 3350, y: 760, dir: 'down' } },  // kawah = walking down from the crater path (wave 4)
    npcs: [
      { id: 'sopir', name: 'Pak Sopir Jeep', warna: '#5a5a4a', route: [[300, 2050], [1000, 2050]], speed: 30,
        lines: ['Jam sembilan kita lanjut ke Savana, ya, Mbak. Puas-puasin foto dulu.'] },
      { id: 'kuda', name: 'Pak Sutrisno (kuda)', warna: '#7a5a4a', route: [[1150, 1650], [1700, 1650]], speed: 25,
        lines: ['Kuda, Mbak? Saya tuntun pelan sampai dekat tangga kawah.', 'Namanya Si Belang, jinak kok.'] },
    ],
  },
});
