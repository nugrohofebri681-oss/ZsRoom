/* ZsRoom · Sprint 2 wave-4 zones: walkable BLOCKOUTS (Wave 4 preparation, roadmap #170): the last regional renovation
 * wave of Sprint 2. Same format, engine, camera, NPC system, inventory, ZAdegan and art pipeline as waves 1-3
 * (dunia/dunia.js header, KONTRAK_ZONA_WAVE1..3.md): nothing is rebuilt. This file only ADDS seven zones to ZDUNIA_ZONA
 * (loaded after zona-wave3.js). Contract for Codex: docs/sprint2/KONTRAK_ZONA_WAVE4.md and docs/sprint2/kontrak/<zone>.json.
 * Every zone closes an exit that until now answered "nanti yaa.." in a playable zone: Kuta -> Tanah Lot, Ubud -> Bedugul,
 * Keraton -> Parangtritis, Malioboro -> Borobudur (side trip, Magelang), Kota Sabang -> Anoi Itam -> Gua Sarang,
 * Lautan Pasir -> crater path. Layouts are inspired by the real places and compressed for play (1 u = 1 px of the master
 * painting, Zila ≈ 95 u, 110 u/s).
 * Safe and respectful public access: sacred places (Pura Tanah Lot and Pura Batu Bolong on their rocks, Pura Ulun Danu
 * Beratan, Candi Borobudur, the Bromo crater where the Tengger people bring their offerings) are SEEN from public paths
 * only: no walking inside, no trade there, no climbing. Dangerous edges (Parangtritis surf, the Gua Sarang cliff, the
 * crater rim) are fenced or marked and the walkable floor stops before them.
 * Once a master is integrated its tiles replace `ground`; geometry is traced again from the painting, as in waves 2-3.
 */
Object.assign(ZDUNIA_ZONA, {
  // ====================================================================== BALI · Tanah Lot (public coastal viewpoint)
  // North: the Indian Ocean with Pura Tanah Lot on its rock and Pura Batu Bolong on its arch, seen from the clifftop park
  // behind a low fence (the temples are for worship: no access in the game). Middle: the souvenir market lane. South:
  // the entrance gate (candi bentar), parking and the road east to Kuta.
  'bali-tanah-lot': {
    world: { w: 2800, h: 2000 }, dasar: '#cdbf98',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2800, h: 560, warna: '#4f8fb0', label: 'Samudra Hindia', tinta: 'rgba(255,255,255,.6)', besar: 30 },
      { bentuk: 'rect', x: 0, y: 560, w: 2800, h: 140, warna: '#6a6258', label: 'Karang & ombak (tidak dilalui)', tinta: 'rgba(255,255,255,.6)', besar: 16 },
      { bentuk: 'rect', x: 0, y: 700, w: 2800, h: 320, warna: '#9cc27a', label: 'Taman tebing · titik pandang', besar: 24 },
      { bentuk: 'rect', x: 200, y: 1020, w: 2400, h: 500, warna: '#d9c39c', label: 'Lorong pasar suvenir', besar: 22 },
      { bentuk: 'rect', x: 0, y: 1520, w: 2800, h: 480, warna: '#a7a39a', label: 'Gerbang & parkir', tinta: 'rgba(255,255,255,.55)', besar: 20 },
    ],
    // traced from the final painting (#265): lawn + cliff path behind the fence (y 700-1060, behind the north kiosk bodies),
    // the paving strips in front of the north row (y 1140-1200) and the south row (y 1440-1520), the central corridor
    // (x 1250-1540, geometri-usulan celahLorongTengahX) and the west / east paving margins, the plaza and the steps down to
    // the parking (pijakanParkirY 1580-1680). The lane behind the south kiosks (occluded up to y 1430) is not floor.
    walk: [[100, 700, 2600, 360], [40, 1000, 260, 520], [2500, 1000, 260, 520], [1250, 1000, 290, 520], [300, 1140, 2200, 60],
      [300, 1440, 2200, 80], [100, 1520, 2700, 420]],
    solids: [],
    props: [
      { label: 'Pura Tanah Lot di batu karang (dilihat dari taman)', x: 1050, y: 140, w: 520, h: 320, tinggi: 320, warna: '#7a6a5a', atap: '#3a2e24' },
      { label: 'Pura Batu Bolong (dilihat dari taman)', x: 250, y: 380, w: 300, h: 170, tinggi: 200, warna: '#7a6a5a', atap: '#3a2e24' },
      { label: 'Pagar tebing', x: 100, y: 690, w: 2600, h: 20, tinggi: 40, warna: '#8a7a6a' },
      { label: 'Kios suvenir', x: 320, y: 1060, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 640, y: 1060, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 960, y: 1060, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 1580, y: 1060, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 1900, y: 1060, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 2220, y: 1060, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios kain', x: 320, y: 1350, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios kain', x: 640, y: 1350, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios kain', x: 960, y: 1350, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios kelapa', x: 1580, y: 1350, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios kelapa', x: 1900, y: 1350, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 2220, y: 1350, w: 280, h: 90, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Candi bentar', x: 1200, y: 1470, w: 80, h: 50, tinggi: 220, warna: '#8a5a4a' },
      { label: 'Candi bentar', x: 1520, y: 1470, w: 80, h: 50, tinggi: 220, warna: '#8a5a4a' },
      { label: 'Warung kopi', x: 2300, y: 1540, w: 320, h: 80, tinggi: 170, warna: '#b98a5a', atap: '#6a3a2a' },
      { x: 200, y: 880, w: 40, h: 30, tinggi: 220, bentuk: 'pohon', warna: '#5a7a4a' },
      { x: 2600, y: 880, w: 40, h: 30, tinggi: 220, bentuk: 'pohon', warna: '#5a7a4a' },
    ],
    spots: [
      { id: 'pandang', name: 'Titik pandang Pura Tanah Lot', verb: 'Lihat', x: 1050, y: 710, w: 520, h: 45,
        lines: ['Puranya berdiri di atas batu karang.. kita lihat dari sini aja yaa, itu tempat sembahyang.', 'Nanti pas senja langitnya oranye semua di belakang pura.'] },
      { id: 'batu-bolong', name: 'Pura Batu Bolong', verb: 'Lihat', x: 250, y: 710, w: 320, h: 45, opsional: true,
        lines: ['Karangnya bolong kayak jembatan.. cantik, dilihat dari tepi aja.'] },
      { id: 'pasar', name: 'Pasar suvenir', verb: 'Mampir', x: 640, y: 1145, w: 560, h: 45,
        lines: ['Ada kain pantai sama gantungan kunci.. satu buat kenang-kenangan yaa.'] },
      { id: 'kelapa', name: 'Es kelapa muda', verb: 'Mampir', x: 1600, y: 1445, w: 560, h: 45,
        lines: ['Kelapa muda dingin.. pas kali habis jalan panas-panas.'] },
      { id: 'kopi', name: 'Warung kopi Bali', verb: 'Mampir', x: 2300, y: 1622, w: 320, h: 45,
        lines: ['Kopi Bali satu, gulanya sedikit aja yaa.'] },
    ],
    exits: [
      { id: 'kuta', name: 'Jalan ke Kuta', verb: 'Pergi', x: 2740, y: 1600, w: 60, h: 200, to: 'bali-kuta', entry: 'barat', via: 'motor' },
    ],
    entries: { parkir: { x: 2560, y: 1760, dir: 'left' } },
    npcs: [
      { id: 'pemandu', name: 'Bli Wayan (pemandu)', warna: '#5a4a3a', route: [[700, 900], [2300, 900]], speed: 26,
        lines: ['Pura di karang itu untuk yang sembahyang, Kak. Dari taman ini pemandangannya paling bagus.'] },
      { id: 'pedagang', name: 'Mbok Ketut (kain)', warna: '#8a5a4a', route: [[400, 1485], [1100, 1485]], speed: 22,
        lines: ['Kainnya tenun sendiri, Kak. Lihat-lihat dulu boleh.'] },
    ],
  },

  // ====================================================================== BALI · Bedugul (Danau Beratan, public garden)
  // North: Lake Beratan in the mountain mist, the meru of Pura Ulun Danu Beratan standing on the water, seen from the lake
  // garden; the temple courtyard (north-east) is walled: worship only, the game shows only its gate from outside.
  // Middle: lawns and a bench. South: the Candikuning strawberry and fruit stalls, parking and the road west to Ubud.
  'bali-bedugul': {
    world: { w: 2800, h: 2000 }, dasar: '#b8c8a0',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2800, h: 620, warna: '#6f9fb4', label: 'Danau Beratan', tinta: 'rgba(255,255,255,.6)', besar: 30 },
      { bentuk: 'rect', x: 0, y: 620, w: 2800, h: 560, warna: '#9cc27a', label: 'Taman tepi danau', besar: 24 },
      { bentuk: 'rect', x: 200, y: 1180, w: 2400, h: 420, warna: '#d9c39c', label: 'Pasar buah & stroberi Candikuning', besar: 20 },
      { bentuk: 'rect', x: 0, y: 1600, w: 2800, h: 400, warna: '#a7a39a', label: 'Parkir & jalan ke Ubud', tinta: 'rgba(255,255,255,.55)', besar: 20 },
    ],
    // traced from the final painting (#266): the lake garden from the balustrade (y 640), lawns and paths, the market
    // frontage and the parking; the two curbed flower islands around the strawberry kiosks are solid (paving gap between
    // them at x 690-860); the paved gap to the road west is at y 1540-1620 (hedge beds north and south of it)
    walk: [[100, 640, 2600, 1300], [0, 1540, 110, 80]],
    solids: [[140, 1180, 550, 220], [860, 1180, 580, 220]],
    lajur: [[100, 290, 1100, 230]],
    props: [
      { label: 'Meru Pura Ulun Danu di danau (dilihat dari taman)', x: 1250, y: 180, w: 500, h: 320, tinggi: 340, warna: '#7a6a5a', atap: '#3a2e24' },
      { label: 'Tembok pura (area sembahyang)', x: 2000, y: 600, w: 700, h: 260, tinggi: 170, warna: '#8a6a5a', atap: '#4a3a2a' },
      { label: 'Pagar danau', x: 100, y: 630, w: 1900, h: 20, tinggi: 40, warna: '#8a7a6a' },
      { label: 'Gerbang taman kecil', x: 1270, y: 730, w: 80, h: 150, tinggi: 160, warna: '#8a7a6a' },
      { label: 'Bangku taman', x: 880, y: 900, w: 170, h: 40, tinggi: 40, warna: '#8a6a4a' },
      { label: 'Kios stroberi', x: 320, y: 1260, w: 330, h: 110, tinggi: 160, warna: '#c86a6a', atap: '#6a3a2a' },
      { label: 'Kios stroberi', x: 920, y: 1260, w: 320, h: 110, tinggi: 160, warna: '#c86a6a', atap: '#6a3a2a' },
      { label: 'Pasar buah', x: 1470, y: 1260, w: 690, h: 110, tinggi: 180, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Warung jagung bakar', x: 2200, y: 1270, w: 360, h: 100, tinggi: 170, warna: '#b98a5a', atap: '#6a3a2a' },
      { x: 300, y: 1000, w: 40, h: 30, tinggi: 300, bentuk: 'pohon', warna: '#3f5a3a' },
      { x: 1700, y: 1000, w: 40, h: 30, tinggi: 300, bentuk: 'pohon', warna: '#3f5a3a' },
      { x: 2600, y: 1100, w: 40, h: 30, tinggi: 300, bentuk: 'pohon', warna: '#3f5a3a' },
    ],
    spots: [
      { id: 'danau', name: 'Tepi Danau Beratan', verb: 'Lihat', x: 400, y: 660, w: 700, h: 45,
        lines: ['Danaunya tenang banget.. kabutnya turun pelan-pelan.', 'Dingin yaa di sini, jaketnya dipakai.'] },
      { id: 'meru', name: 'Pura Ulun Danu Beratan', verb: 'Lihat', x: 1250, y: 660, w: 500, h: 45,
        lines: ['Pura di atas air itu tempat sembahyang.. kita lihat dari taman aja yaa, jangan masuk.'] },
      { id: 'gerbang', name: 'Gerbang pura (dari luar)', verb: 'Lihat', x: 2050, y: 870, w: 600, h: 45, opsional: true,
        lines: ['Di dalam itu buat yang mau sembahyang.. kita cukup sampai sini aja.'] },
      { id: 'stroberi', name: 'Kios stroberi', verb: 'Mampir', x: 320, y: 1402, w: 1100, h: 40,
        lines: ['Stroberinya merah-merah.. beli satu kotak buat dimakan berdua yaa.'] },
      { id: 'pasar', name: 'Pasar buah Candikuning', verb: 'Mampir', x: 1500, y: 1375, w: 640, h: 45,
        lines: ['Ada markisa sama jeruk Bali.. semua segar dari kebun atas.'] },
      { id: 'jagung', name: 'Jagung bakar', verb: 'Mampir', x: 2210, y: 1375, w: 340, h: 45,
        lines: ['Jagung bakar manis pedas.. pas buat udara dingin gini.'] },
    ],
    exits: [
      { id: 'ubud', name: 'Jalan ke Ubud', verb: 'Pergi', x: 0, y: 1540, w: 60, h: 80, to: 'bali-ubud', entry: 'timur', via: 'motor' },
    ],
    entries: { parkir: { x: 240, y: 1640, dir: 'right' } },
    npcs: [
      { id: 'pemandu', name: 'Bli Made (pemandu)', warna: '#5a4a3a', route: [[400, 1080], [1800, 1080]], speed: 24,
        lines: ['Pura di danau itu untuk upacara air subak, Kak. Dari taman ini boleh foto, ke dalam hanya untuk yang sembahyang.'] },
      { id: 'pedagang', name: 'Mbok Nyoman (stroberi)', warna: '#8a5a4a', route: [[400, 1490], [1100, 1490]], speed: 22,
        lines: ['Stroberi petik pagi, Kak. Manis, nggak asam.'] },
    ],
  },

  // ====================================================================== JOGJA · Parangtritis (beach & sunset)
  // North: the road from Jogja, parking and a row of seafood warungs. Middle: the wide grey sand where andong and horses
  // wait; the Gumuk Pasir dunes are seen to the west. South: the strong surf of the Indian Ocean: red flags, no swimming;
  // the walkable floor stops at the flag line.
  'jogja-parangtritis': {
    world: { w: 3000, h: 2000 }, dasar: '#c8b898',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 3000, h: 400, warna: '#a7a39a', label: 'Jalan dari Jogja · parkir', tinta: 'rgba(255,255,255,.55)', besar: 20 },
      { bentuk: 'rect', x: 0, y: 400, w: 3000, h: 300, warna: '#d6c4a4', label: 'Deretan warung seafood', besar: 20 },
      { bentuk: 'rect', x: 0, y: 700, w: 3000, h: 800, warna: '#b8aa90', label: 'Pantai pasir', besar: 30 },
      { bentuk: 'rect', x: 0, y: 1500, w: 3000, h: 500, warna: '#5f8fa8', label: 'Ombak besar · dilarang berenang', tinta: 'rgba(255,255,255,.6)', besar: 24 },
    ],
    // traced from the final painting (#269): the whole dry sand from the road to the public limit y 1410 on the land side
    // of the red flags (geometri-usulan batasPublikUsulanMaksY); wet sand and surf stay closed
    walk: [[100, 150, 2800, 1260]],
    solids: [],
    props: [
      { label: 'Warung seafood', x: 160, y: 470, w: 540, h: 100, tinggi: 170, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Warung seafood', x: 780, y: 470, w: 520, h: 100, tinggi: 170, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Warung seafood', x: 1680, y: 445, w: 530, h: 100, tinggi: 170, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Warung seafood', x: 2290, y: 445, w: 520, h: 100, tinggi: 170, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Gazebo', x: 2470, y: 905, w: 220, h: 103, tinggi: 160, warna: '#8a6a4a', atap: '#5a3a2a' },
      { label: 'Bendera merah', x: 600, y: 1440, w: 20, h: 20, tinggi: 120, warna: '#c84a3a', tembus: true },
      { label: 'Bendera merah', x: 1500, y: 1440, w: 20, h: 20, tinggi: 120, warna: '#c84a3a', tembus: true },
      { label: 'Bendera merah', x: 2400, y: 1440, w: 20, h: 20, tinggi: 120, warna: '#c84a3a', tembus: true },
      { label: 'Pos SAR', x: 1960, y: 1170, w: 310, h: 160, tinggi: 170, warna: '#c86a4a', atap: '#7a3a2a' },
    ],
    spots: [
      { id: 'ombak', name: 'Tepi ombak (jangan berenang)', verb: 'Lihat', x: 900, y: 1362, w: 900, h: 45,
        lines: ['Ombaknya besar banget.. benderanya merah, kita di pasir aja yaa.', 'Nanti mataharinya turun pas di depan sini.'] },
      { id: 'warung', name: 'Warung seafood', verb: 'Mampir', x: 800, y: 575, w: 500, h: 45,
        lines: ['Pesan undur-undur goreng sama es teh yaa.'] },
      { id: 'andong', name: 'Andong pantai', verb: 'Lihat', x: 250, y: 1010, w: 300, h: 45,
        lines: ['Keliling pantai naik andong.. pelan-pelan sambil lihat laut.'] },
      { id: 'gumuk', name: 'Gumuk pasir (dari jauh)', verb: 'Lihat', x: 100, y: 720, w: 400, h: 45, opsional: true,
        lines: ['Gumuk pasirnya kayak gurun kecil.. jauh di sana.'] },
      { id: 'gazebo', name: 'Gazebo', verb: 'Lihat', x: 2470, y: 1012, w: 220, h: 45,
        lines: ['Duduk sebentar di gazebo.. anginnya kencang tapi enak.'] },
    ],
    exits: [
      { id: 'keraton', name: 'Jalan ke Kota Jogja', verb: 'Pergi', x: 1300, y: 150, w: 400, h: 50, to: 'jogja-keraton', entry: 'selatan', via: 'motor' },
    ],
    entries: { utara: { x: 1500, y: 300, dir: 'down' } },
    npcs: [
      { id: 'kusir', name: 'Pak Harjo (andong)', warna: '#5a4a3a', route: [[300, 1200], [1200, 1200]], speed: 24,
        lines: ['Andong keliling pantai, Mbak? Kudanya sudah biasa di pasir.'] },
      { id: 'sar', name: 'Mas Joko (SAR)', warna: '#c86a4a', route: [[1500, 1385], [2700, 1385]], speed: 26,
        lines: ['Jangan berenang ya, Mbak. Ombak Parangtritis kuat dan arusnya menarik ke tengah.'] },
    ],
  },

  // ====================================================================== JOGJA · Borobudur (side trip, Magelang)
  // NOT in DIY: a side trip from Malioboro. North: the temple on its hill, seen from the park (the monument can only be
  // climbed with a quota, a guide and special sandals, so the game keeps to the park). Middle: the lawn with bodhi trees
  // and a photo point. West: the museum. East: the long souvenir lane to the exit. South: parking.
  'jogja-borobudur': {
    world: { w: 3000, h: 2400 }, dasar: '#a9c98e',
    ground: [
      { bentuk: 'rect', x: 600, y: 0, w: 1800, h: 800, warna: '#8a9a7a', label: 'Bukit & Candi Borobudur (dilihat dari taman)', tinta: 'rgba(255,255,255,.6)', besar: 24 },
      { bentuk: 'rect', x: 0, y: 800, w: 3000, h: 620, warna: '#9fc27e', label: 'Taman', besar: 28 },
      { bentuk: 'rect', x: 100, y: 1420, w: 800, h: 480, warna: '#d6c4a4', label: 'Museum', besar: 20 },
      { bentuk: 'rect', x: 2100, y: 1420, w: 800, h: 480, warna: '#d9c39c', label: 'Lorong suvenir', besar: 20 },
      { bentuk: 'rect', x: 0, y: 1900, w: 3000, h: 500, warna: '#a7a39a', label: 'Parkir', tinta: 'rgba(255,255,255,.55)', besar: 20 },
    ],
    // traced from the final painting (#271): the park lawn inside the conservation fence (the lawn hidden behind the
    // museum roof is not floor), the open stone plaza, the souvenir alcove between the two kiosks (reached from the
    // plaza; the garden path behind it ends at a stone wall, y 1695) and the lower plaza / parking
    walk: [[100, 820, 2800, 370], [740, 1190, 2160, 230], [100, 1190, 30, 230], [100, 1420, 1965, 480], [2065, 1695, 835, 205], [100, 1900, 2800, 420]],
    solids: [[100, 865, 340, 190], [2700, 865, 200, 200], [1100, 940, 160, 118], [1650, 940, 155, 128], [1230, 1075, 80, 75], [820, 910, 190, 90], [860, 1300, 300, 110], [2660, 1100, 240, 120], [1885, 1330, 200, 90], [2065, 1330, 835, 365], [100, 1960, 120, 360]],
    props: [
      { label: 'Candi Borobudur (dilihat dari taman)', x: 900, y: 100, w: 1200, h: 680, tinggi: 400, warna: '#8a7f70', atap: '#5a5045' },
      { label: 'Pagar taman', x: 100, y: 805, w: 2800, h: 60, tinggi: 40, warna: '#8a7a6a' },
      { label: 'Pagar taman (gerbang tengah)', x: 1180, y: 805, w: 660, h: 135, tembus: false, tinggi: 40, warna: '#8a7a6a' },
      { label: 'Museum Karmawibhangga', x: 130, y: 1420, w: 610, h: 314, tinggi: 200, warna: '#c8b498', atap: '#6a4a3a' },
      { label: 'Rumah jaga kecil', x: 1885, y: 1450, w: 180, h: 370, tinggi: 160, warna: '#d8ccb8', atap: '#7a4a3a' },
      { label: 'Pot tanaman', x: 2325, y: 1790, w: 45, h: 40, tinggi: 50, warna: '#8a8478' },
      { label: 'Kios suvenir', x: 2075, y: 1695, w: 255, h: 185, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Kios suvenir', x: 2655, y: 1695, w: 245, h: 181, tinggi: 160, warna: '#b98a5a', atap: '#6a3a2a' },
      { x: 180, y: 1030, w: 60, h: 30, tinggi: 300, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 2820, y: 1035, w: 60, h: 30, tinggi: 300, bentuk: 'pohon', warna: '#4f6a4a' },
    ],
    spots: [
      { id: 'candi', name: 'Pandang Candi Borobudur', verb: 'Lihat', x: 1200, y: 942, w: 600, h: 45,
        lines: ['Candinya besar kali.. stupanya bertingkat-tingkat.', 'Naik ke atas harus pakai kuota dan pemandu, jadi kita lihat dari taman dulu yaa.'] },
      { id: 'museum', name: 'Museum Karmawibhangga', verb: 'Lihat', x: 320, y: 1740, w: 260, h: 45,
        lines: ['Di museum ada cerita relief candinya.. pelan-pelan bacanya.'] },
      { id: 'suvenir', name: 'Lorong suvenir', verb: 'Mampir', x: 2350, y: 1840, w: 280, h: 45,
        lines: ['Miniatur stupa kecil.. buat ditaruh di meja kamar.'] },
      { id: 'bodhi', name: 'Pohon bodhi', verb: 'Lihat', x: 110, y: 1080, w: 260, h: 45, opsional: true,
        lines: ['Teduh di bawah pohon ini.. adem.'] },
      { id: 'foto', name: 'Titik foto taman', verb: 'Foto', x: 2300, y: 900, w: 400, h: 45,
        lines: ['Satu foto dengan candi di belakang.. senyum yaa.'] },
    ],
    exits: [
      { id: 'malioboro', name: 'Pulang ke Malioboro', verb: 'Pergi', x: 1300, y: 2260, w: 400, h: 60, to: 'jogja-malioboro', entry: 'utara' },
    ],
    entries: { parkir: { x: 1500, y: 2100, dir: 'up' } },
    npcs: [
      { id: 'pemandu', name: 'Mas Arif (pemandu)', warna: '#5a4a3a', route: [[800, 1240], [2300, 1240]], speed: 26,
        lines: ['Kalau mau naik ke candi, harus daftar kuota dan pakai sandal khusus, Mbak. Dari taman ini juga kelihatan jelas.'] },
      { id: 'pedagang', name: 'Bu Narti (suvenir)', warna: '#8a5a4a', route: [[2390, 1740], [2600, 1740]], speed: 20,
        lines: ['Miniatur stupa, Mbak, oleh-oleh dari Magelang.'] },
    ],
  },

  // ====================================================================== SABANG · Anoi Itam (black sand & old fort)
  // North: the clear sea over the black volcanic sand. South-west: the WWII Japanese fort (Benteng Jepang) on the grass,
  // a public historic site seen from outside. South: the coast road west to Kota Sabang and east to Gua Sarang, a rujak
  // warung. Women in Aceh wear the hijab (KONTRAK_ZONA_WAVE2.md §0).
  'sabang-anoi-itam': {
    world: { w: 2800, h: 2000 }, dasar: '#a9b890',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2800, h: 500, warna: '#3f9fb8', label: 'Laut jernih', tinta: 'rgba(255,255,255,.6)', besar: 30 },
      { bentuk: 'rect', x: 0, y: 500, w: 2800, h: 450, warna: '#4a4644', label: 'Pantai pasir hitam', tinta: 'rgba(255,255,255,.7)', besar: 26 },
      { bentuk: 'rect', x: 0, y: 950, w: 2800, h: 600, warna: '#9fb87e', label: 'Bukit rumput · Benteng Jepang', besar: 22 },
      { bentuk: 'rect', x: 0, y: 1550, w: 2800, h: 450, warna: '#a7a39a', label: 'Jalan pesisir', tinta: 'rgba(255,255,255,.55)', besar: 20 },
    ],
    // traced from the final painting (#270), beach from geometri-usulan walkReplace (checked on the painting: the steps
    // follow the dry black-sand line, wet sand and surf stay closed), the grassy hill with its gravel paths, the upper
    // road west to Kota Sabang (y 1320-1440; the lower road meets the sea at the west edge) and the gravel road east to
    // Gua Sarang (y 1680-1880); the rocky grass in the south-west corner is not floor
    walk: [[100, 820, 2600, 778], [420, 760, 2280, 130], [870, 690, 1830, 140], [1230, 620, 1470, 130], [1650, 555, 1050, 140],
      [0, 1320, 100, 130], [25, 1500, 575, 130], [600, 1540, 2200, 360]],
    solids: [],
    props: [
      { label: 'Benteng Jepang (dilihat dari luar)', x: 270, y: 1040, w: 520, h: 240, tinggi: 160, warna: '#8a8478', atap: '#5a564e' },
      { label: 'Meriam tua', x: 890, y: 1120, w: 150, h: 80, tinggi: 60, warna: '#4a4844' },
      { label: 'Batu karang', x: 1370, y: 650, w: 80, h: 35, tinggi: 70, warna: '#3a3634' },
      { label: 'Batu karang', x: 2510, y: 660, w: 160, h: 100, tinggi: 70, warna: '#3a3634' },
      { label: 'Pondok pantai', x: 2170, y: 640, w: 290, h: 91, tinggi: 160, warna: '#8a6a4a', atap: '#5a3a2a' },
      { label: 'Lapak rujak kecil', x: 1190, y: 1400, w: 300, h: 80, tinggi: 150, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Bangku lapak', x: 1170, y: 1430, w: 110, h: 40, tinggi: 35, warna: '#8a6a4a' },
      { label: 'Bunker kecil', x: 1620, y: 1230, w: 420, h: 120, tinggi: 90, warna: '#8a8478' },
      { label: 'Papan arah', x: 990, y: 1350, w: 90, h: 40, tinggi: 120, warna: '#6a4a3a' },
      { label: 'Papan arah', x: 2400, y: 1600, w: 60, h: 40, tinggi: 120, warna: '#6a4a3a' },
      { label: 'Warung rujak & kelapa', x: 1620, y: 1600, w: 520, h: 98, tinggi: 170, warna: '#b98a5a', atap: '#6a3a2a' },
      { x: 1490, y: 1030, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 2600, y: 1200, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
    ],
    spots: [
      { id: 'pasir', name: 'Pasir hitam', verb: 'Lihat', x: 520, y: 790, w: 580, h: 55,
        lines: ['Pasirnya hitam berkilau.. beda kali sama pasir Iboih.'] },
      { id: 'laut', name: 'Laut biru jernih', verb: 'Lihat', x: 1650, y: 610, w: 400, h: 45, opsional: true,
        lines: ['Airnya bening sampai kelihatan batu di bawah.'] },
      { id: 'benteng', name: 'Benteng Jepang', verb: 'Lihat', x: 300, y: 1285, w: 480, h: 45,
        lines: ['Benteng peninggalan Perang Dunia II.. kita lihat dari luar aja yaa, dindingnya sudah tua.'] },
      { id: 'pondok', name: 'Pondok pantai', verb: 'Lihat', x: 2200, y: 735, w: 250, h: 45,
        lines: ['Duduk di pondok sambil dengar ombak.. tenang kali.'] },
      { id: 'rujak', name: 'Warung rujak & kelapa', verb: 'Mampir', x: 1700, y: 1700, w: 400, h: 45,
        lines: ['Rujak Aceh pedas manis.. satu bungkus berdua yaa.'] },
    ],
    exits: [
      { id: 'kota', name: 'Jalan ke Kota Sabang', verb: 'Pergi', x: 0, y: 1320, w: 60, h: 120, to: 'sabang-kota', entry: 'selatan', via: 'motor' },
      { id: 'gua', name: 'Jalan ke Gua Sarang', verb: 'Pergi', x: 2740, y: 1680, w: 60, h: 200, to: 'sabang-gua-sarang', entry: 'barat', via: 'motor' },
    ],
    entries: { barat: { x: 220, y: 1385, dir: 'right' }, timur: { x: 2580, y: 1780, dir: 'left' } },
    npcs: [
      { id: 'nelayan', name: 'Pak Usman (nelayan)', warna: '#5a4a3a', route: [[450, 900], [1200, 900]], speed: 22,
        lines: ['Pasir hitam ini dari gunung api, Kak. Panas kalau siang, pakai sandal ya.'] },
      { id: 'rujak', name: 'Kak Nur (rujak)', warna: '#8a5a4a', route: [[1300, 1800], [2200, 1800]], speed: 20,
        lines: ['Rujaknya pakai buah segar, Kak. Mau pedas sedang?'] },
    ],
  },

  // ====================================================================== SABANG · Gua Sarang (cliff viewpoint)
  // North: the sea and the swallow-nest caves under the cliff, seen from a fenced wooden deck. A steep fenced stair leads
  // down to the deck from the clifftop. South: the clifftop with a coffee warung, a gazebo and the road west to Anoi Itam.
  'sabang-gua-sarang': {
    world: { w: 2600, h: 2000 }, dasar: '#a9b890',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2600, h: 700, warna: '#3f8fa8', label: 'Laut · gua sarang burung di bawah tebing', tinta: 'rgba(255,255,255,.6)', besar: 24 },
      { bentuk: 'rect', x: 700, y: 700, w: 1200, h: 220, warna: '#a07a5a', label: 'Dek pandang (berpagar)', tinta: 'rgba(255,255,255,.6)', besar: 18 },
      { bentuk: 'rect', x: 1150, y: 920, w: 300, h: 380, warna: '#9a8a7a', label: 'Tangga', besar: 16 },
      { bentuk: 'rect', x: 0, y: 1300, w: 2600, h: 700, warna: '#9fb87e', label: 'Puncak tebing · warung', besar: 22 },
    ],
    // traced from the final painting (#267): the wide boardwalk deck inside its railing (y 640-910) with the small west
    // landing, the fenced middle stair (x 1185-1410, geometri-usulan tanggaTengahX), the clifftop plaza (rock and sea west
    // of x 300 north of the path, the stone wall south-west), the dirt path leaving west at y 1620-1710 (exit)
    walk: [[660, 640, 1900, 270], [420, 750, 240, 80], [1185, 900, 225, 420], [500, 1300, 2000, 600], [300, 1300, 200, 410],
      [0, 1620, 300, 90]],
    solids: [],
    props: [
      { label: 'Tebing & Gua Sarang (dilihat dari dek)', x: 200, y: 200, w: 2200, h: 350, tinggi: 300, warna: '#6a625a' },
      { label: 'Pagar dek', x: 660, y: 600, w: 1900, h: 30, tinggi: 40, warna: '#8a6a4a' },
      { label: 'Pagar tebing', x: 100, y: 1290, w: 1050, h: 20, tinggi: 40, warna: '#8a6a4a' },
      { label: 'Pagar tebing', x: 1450, y: 1290, w: 1050, h: 20, tinggi: 40, warna: '#8a6a4a' },
      { label: 'Warung kopi tebing', x: 300, y: 1320, w: 450, h: 100, tinggi: 170, warna: '#b98a5a', atap: '#6a3a2a' },
      { label: 'Gazebo', x: 1900, y: 1350, w: 250, h: 120, tinggi: 160, warna: '#8a6a4a', atap: '#5a3a2a' },
      { label: 'Meja warung', x: 760, y: 1355, w: 80, h: 45, tinggi: 40, warna: '#8a6a4a' },
      { label: 'Kedai kecil', x: 1340, y: 1450, w: 200, h: 90, tinggi: 150, warna: '#8a6a4a', atap: '#5a3a2a', tembus: false },
      { label: 'Meja kedai', x: 1560, y: 1440, w: 200, h: 55, tinggi: 40, warna: '#8a6a4a' },
      { label: 'Pot bunga tinggi', x: 2160, y: 1560, w: 70, h: 270, tinggi: 120, warna: '#6a5a4a' },
      { x: 600, y: 1750, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 2200, y: 1800, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
    ],
    spots: [
      { id: 'gua', name: 'Gua Sarang (dari dek)', verb: 'Lihat', x: 900, y: 645, w: 800, h: 45,
        lines: ['Guanya di bawah tebing.. dilihat dari dek ini aja yaa, ombaknya keras.'] },
      { id: 'tangga', name: 'Tangga ke dek', verb: 'Lihat', x: 1180, y: 1100, w: 240, h: 45, opsional: true,
        lines: ['Pegangan pagarnya yaa, tangganya agak curam.'] },
      { id: 'warung', name: 'Warung kopi tebing', verb: 'Mampir', x: 300, y: 1425, w: 450, h: 45,
        lines: ['Kopi Sabang sambil lihat laut dari atas.. enak kali.'] },
      { id: 'gazebo', name: 'Gazebo tebing', verb: 'Lihat', x: 1900, y: 1475, w: 250, h: 45,
        lines: ['Anginnya sejuk di sini.. lautnya biru sampai jauh.'] },
    ],
    exits: [
      { id: 'anoi', name: 'Jalan ke Anoi Itam', verb: 'Pergi', x: 0, y: 1620, w: 60, h: 90, to: 'sabang-anoi-itam', entry: 'timur', via: 'motor' },
    ],
    entries: { barat: { x: 230, y: 1665, dir: 'right' } },
    npcs: [
      { id: 'penjaga', name: 'Bang Rizal (penjaga dek)', warna: '#5a5a6a', route: [[800, 860], [1600, 860]], speed: 22,
        lines: ['Jangan lewat pagar ya, Kak. Tebingnya licin kalau habis hujan.'] },
      { id: 'warung', name: 'Kak Ainun (warung)', warna: '#8a5a4a', route: [[420, 1580], [1000, 1580]], speed: 20,
        lines: ['Kopinya dari Ulee Kareng, Kak. Mau pakai susu?'] },
    ],
  },

  // ====================================================================== BROMO · Jalur pandang kawah (crater path)
  // North: the smoking Bromo crater, seen from the rim behind a railing (the crater is where the Tengger people bring
  // their Yadnya Kasada offerings: nothing is thrown in, no walking past the railing). Middle: the long concrete stair.
  // South: the sandy slope where horses wait, a tent warung and the path back to the Sea of Sand.
  'bromo-kawah': {
    world: { w: 2400, h: 2400 }, dasar: '#9a9088',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2400, h: 500, warna: '#5a524c', label: 'Kawah Bromo (asap belerang)', tinta: 'rgba(255,255,255,.6)', besar: 28 },
      { bentuk: 'rect', x: 300, y: 500, w: 1800, h: 200, warna: '#8a8078', label: 'Bibir kawah (berpagar)', tinta: 'rgba(255,255,255,.6)', besar: 18 },
      { bentuk: 'rect', x: 1050, y: 700, w: 300, h: 700, warna: '#a8a098', label: 'Tangga kawah', besar: 18 },
      { bentuk: 'rect', x: 0, y: 1400, w: 2400, h: 500, warna: '#a89a88', label: 'Lereng pasir', besar: 22 },
      { bentuk: 'rect', x: 0, y: 1900, w: 2400, h: 500, warna: '#b8aa98', label: 'Pemberhentian kuda', besar: 20 },
    ],
    // traced from the final painting (#268): the rim path in front of the railing (y 590-700, pagarKawahY 530-585), the
    // long stair between its rails from the top (y 640) to its foot (y 1900, geometri-usulan kakiTanggaY) widening in
    // perspective, the dark-sand plaza at the foot of the stair and the path south; the rocky slopes are not floor
    walk: [[100, 590, 2200, 110], [1210, 640, 200, 300], [1170, 940, 280, 450], [1150, 1390, 330, 510], [100, 1890, 2200, 410],
      [1000, 2300, 400, 100]],
    solids: [],
    props: [
      { label: 'Kawah Bromo (dilihat dari balik pagar)', x: 300, y: 80, w: 1800, h: 400, tinggi: 0, warna: '#4a443e' },
      { label: 'Pagar bibir kawah', x: 0, y: 530, w: 2400, h: 55, tinggi: 40, warna: '#8a7a6a' },
      { label: 'Batu', x: 700, y: 1550, w: 200, h: 80, tinggi: 90, warna: '#6a625a' },
      { label: 'Tambatan kuda', x: 840, y: 1930, w: 160, h: 30, tinggi: 70, warna: '#7a5a3a' },
      { label: 'Warung tenda', x: 1651, y: 1975, w: 373, h: 54, tinggi: 170, warna: '#c8a878', atap: '#8a6a4a' },
    ],
    spots: [
      { id: 'kawah', name: 'Bibir kawah (di balik pagar)', verb: 'Lihat', x: 700, y: 595, w: 1000, h: 45,
        lines: ['Asapnya naik pelan.. baunya belerang. Kita di balik pagar aja yaa.', 'Jangan lempar apa-apa ke kawah, itu tempat sesajen warga Tengger.'] },
      { id: 'tangga', name: 'Tangga kawah', verb: 'Lihat', x: 1170, y: 1880, w: 280, h: 40,
        lines: ['Dua ratusan anak tangga.. pelan-pelan aja, istirahat kalau capek.'] },
      { id: 'poten', name: 'Pura Luhur Poten (dari jauh)', verb: 'Lihat', x: 1780, y: 650, w: 300, h: 40, opsional: true,
        lines: ['Pura di lautan pasir kelihatan kecil dari sini..'] },
      { id: 'kuda', name: 'Tambatan kuda', verb: 'Lihat', x: 780, y: 1975, w: 320, h: 45,
        lines: ['Kudanya istirahat dulu.. kasihan, naik turun terus.'] },
      { id: 'warung', name: 'Warung tenda', verb: 'Mampir', x: 1680, y: 2035, w: 330, h: 45,
        lines: ['Teh panas sama tahu goreng.. hangat lagi badannya.'] },
    ],
    exits: [
      { id: 'pasir', name: 'Turun ke Lautan Pasir', verb: 'Pergi', x: 1000, y: 2340, w: 400, h: 60, to: 'bromo-lautan-pasir', entry: 'kawah', via: 'jalan' },
    ],
    entries: { bawah: { x: 1200, y: 2270, dir: 'up' } },
    npcs: [
      { id: 'kuda', name: 'Pak Sutar (kuda)', warna: '#5a4a3a', route: [[300, 2100], [700, 2100]], speed: 22,
        lines: ['Naik kuda sampai bawah tangga, Mbak? Dari situ jalan kaki ke bibir kawah.'] },
      { id: 'warga', name: 'Bu Darmi (warung)', warna: '#6a5a4a', route: [[1500, 2200], [2100, 2200]], speed: 20,
        lines: ['Di atas anginnya kencang, Mbak. Maskernya dipakai, asapnya belerang.'] },
    ],
  },
});
