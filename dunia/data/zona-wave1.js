/* ZsRoom · Sprint 2 wave-1 zones: walkable BLOCKOUTS (issue #170). Format: dunia/dunia.js header.
 * Units are game units (the bedroom is 1536×1024, Zila stands ≈ 95 tall (feet to hair top, as in Bedroom V2 / Mixue), walks 110 u/s): a 3000-unit plaza is about
 * half a minute on foot. Layouts follow the research in docs/sprint2/ATLAS_REGIONAL.md (sources listed there), compressed
 * for play. Shapes and labels are placeholders for Codex's HD art (contracts in docs/sprint2/KONTRAK_ZONA_WAVE1.md); once a
 * zone's art is integrated its `tiles` replace `ground`, while walk / solids / props footprints / spots stay the contract.
 * Sacred places: public paths and viewpoints only, no shops or food inside worship areas.
 */
// B1 (#171): the sweet-tea scene at the Bromo warungs when its art is playable (inti/bromo-b1.js); else the lines
const TEH_MANIS = () => typeof ZBromoB1 === 'object' && !!ZBromoB1.buka();
const ZDUNIA_ZONA = {
  // ====================================================================== BALI · GWK (flagship, v2)
  // A full exploration area, south to north (compressed from the real park, docs/sprint2/ATLAS_REGIONAL.md §7):
  // arrival (drop-off, ticket gate, three signposts to the next zones) -> Street Theatre (souvenir row west, food court
  // with seating east, Barong/Legong stage) -> winding corridor between quarried limestone cliffs -> Lotus Pond lawn
  // (pond, photo point) with the Amfiteater (west wing) and Plaza Garuda (east wing) -> Indraloka Garden (north-west:
  // gardens, bale bengong to rest, photo point) -> grand stairs -> Plaza Wisnu with the GWK monument towering out of view.
  'bali-gwk': {
    world: { w: 3400, h: 3200 }, dasar: '#c9c1a6',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 3400, h: 140, warna: '#b9d6e6' },
      // arrival
      { bentuk: 'rect', x: 1150, y: 2820, w: 1100, h: 360, warna: '#a7a39a', label: 'Kedatangan · drop-off', besar: 26 },
      { bentuk: 'rect', x: 1150, y: 2780, w: 1100, h: 40, warna: '#8d8a84' },
      // Street Theatre
      { bentuk: 'rect', x: 650, y: 2250, w: 2100, h: 530, warna: '#d8c7a4', label: 'Street Theatre', tinta: 'rgba(60,40,40,.28)', besar: 44 },
      // limestone corridor (winding): cliffs drawn as pale rock masses on both sides
      { bentuk: 'rect', x: 1100, y: 1480, w: 1000, h: 770, warna: '#e8e0cf', garis: '#bfb39a', tebal: 6 },
      { bentuk: 'rect', x: 1560, y: 1900, w: 240, h: 360, warna: '#cbbf9f' },
      { bentuk: 'rect', x: 1360, y: 1700, w: 440, h: 200, warna: '#cbbf9f', label: 'Lorong tebing kapur', besar: 20 },
      { bentuk: 'rect', x: 1360, y: 1480, w: 240, h: 230, warna: '#cbbf9f' },
      // Lotus Pond lawn + wings
      { bentuk: 'rect', x: 700, y: 900, w: 2000, h: 590, warna: '#9fbf7e' },
      { bentuk: 'elips', x: 1350, y: 1000, w: 700, h: 300, warna: '#7fb2c4', garis: '#5b8fa3', label: 'Lotus Pond', tinta: 'rgba(20,50,70,.55)', besar: 28 },
      { bentuk: 'rect', x: 200, y: 950, w: 500, h: 600, warna: '#d6c8aa', label: 'Amfiteater', besar: 24 },
      { bentuk: 'rect', x: 260, y: 1180, w: 380, h: 26, warna: '#bfae8a' }, { bentuk: 'rect', x: 260, y: 1260, w: 380, h: 26, warna: '#bfae8a' },
      { bentuk: 'rect', x: 260, y: 1340, w: 380, h: 26, warna: '#bfae8a' },
      { bentuk: 'rect', x: 2700, y: 950, w: 550, h: 500, warna: '#d9cfb8', label: 'Plaza Garuda', besar: 24 },
      // Indraloka Garden (north-west)
      { bentuk: 'rect', x: 300, y: 380, w: 900, h: 520, warna: '#a9c98e', label: 'Indraloka Garden', besar: 24 },
      { bentuk: 'elips', x: 420, y: 520, w: 200, h: 110, warna: '#e7a3b4' }, { bentuk: 'elips', x: 820, y: 720, w: 220, h: 110, warna: '#f1c27d' },
      // stairs + Plaza Wisnu
      { bentuk: 'rect', x: 1560, y: 640, w: 280, h: 260, warna: '#cfc6b0', label: 'Tangga', besar: 20 },
      { bentuk: 'rect', x: 1000, y: 140, w: 1400, h: 500, warna: '#ddd4be' },
    ],
    walk: [
      [1150, 2780, 1100, 370],                           // arrival
      [650, 2250, 2100, 540],                            // Street Theatre
      [1560, 1890, 240, 370], [1360, 1700, 440, 200], [1360, 1480, 240, 230],   // corridor (S-bend)
      [700, 900, 2000, 590],                             // Lotus Pond lawn
      [200, 950, 510, 600],                              // Amfiteater
      [2690, 950, 560, 500],                             // Plaza Garuda
      [300, 380, 900, 530], [1190, 820, 60, 90],         // Indraloka Garden + its link to the lawn
      [1560, 630, 280, 280],                             // stairs
      [1000, 140, 1400, 500],                            // Plaza Wisnu
    ],
    solids: [[1350, 1020, 700, 260],                      // the pond
      [260, 1180, 380, 26], [260, 1260, 380, 26], [260, 1340, 380, 26]],   // amphitheatre seat tiers (walk between)
    props: [
      // arrival
      { label: 'Gerbang & loket', x: 1450, y: 2800, w: 200, h: 60, tinggi: 230, warna: '#e3d2b4', atap: '#a0522d' },
      { label: 'Gerbang & loket', x: 1750, y: 2800, w: 200, h: 60, tinggi: 230, warna: '#e3d2b4', atap: '#a0522d' },
      { label: 'Papan arah', x: 2120, y: 2960, w: 40, h: 30, tinggi: 170, warna: '#7a5a3c' },
      // Street Theatre: souvenirs west, food court east, stage north
      { label: 'Toko suvenir', x: 700, y: 2290, w: 330, h: 90, tinggi: 230, warna: '#ecd9b8', atap: '#8b4a2b', pintu: 165 },
      { label: 'Kain & ukiran', x: 700, y: 2520, w: 260, h: 80, tinggi: 200, warna: '#e8cfa8', atap: '#8b4a2b', pintu: 130 },
      { label: 'Kedai kopi & es kelapa', x: 2350, y: 2290, w: 360, h: 90, tinggi: 230, warna: '#f0dcc0', atap: '#7a4a2a', pintu: 180 },
      { label: 'Meja', x: 2380, y: 2520, w: 110, h: 50, tinggi: 40, warna: '#9a7552' },
      { label: 'Meja', x: 2560, y: 2600, w: 110, h: 50, tinggi: 40, warna: '#9a7552' },
      { label: 'Panggung tari', x: 1300, y: 2270, w: 520, h: 120, tinggi: 60, warna: '#b98a5a' },
      { x: 1100, y: 2700, w: 40, h: 30, tinggi: 220, bentuk: 'pohon', warna: '#6f9a5a' },
      { x: 2200, y: 2700, w: 40, h: 30, tinggi: 220, bentuk: 'pohon', warna: '#6f9a5a' },
      // Lotus lawn
      { x: 800, y: 1420, w: 40, h: 30, tinggi: 210, bentuk: 'pohon', warna: '#5f8f4e' },
      { x: 2560, y: 1420, w: 40, h: 30, tinggi: 210, bentuk: 'pohon', warna: '#5f8f4e' },
      { x: 1000, y: 960, w: 40, h: 30, tinggi: 200, bentuk: 'pohon', warna: '#6f9a5a' },
      { x: 2380, y: 960, w: 40, h: 30, tinggi: 200, bentuk: 'pohon', warna: '#6f9a5a' },
      { label: 'Panggung amfiteater', x: 300, y: 990, w: 300, h: 90, tinggi: 55, warna: '#a8805a' },
      { label: 'Patung Garuda', x: 2900, y: 1010, w: 160, h: 90, tinggi: 420, bentuk: 'patung', warna: '#5f8f7a' },
      // Indraloka
      { label: 'Bale bengong', x: 950, y: 440, w: 160, h: 110, tinggi: 170, warna: '#b5895a', atap: '#6b4a2b' },
      { label: 'Kios Indraloka', x: 340, y: 760, w: 200, h: 70, tinggi: 170, warna: '#f1e0c6', atap: '#7a4a2a' },
      { x: 700, y: 480, w: 40, h: 30, tinggi: 230, bentuk: 'pohon', warna: '#4f8a4e' },
      { x: 360, y: 440, w: 40, h: 30, tinggi: 210, bentuk: 'pohon', warna: '#5f9a5a' },
      { x: 1120, y: 760, w: 40, h: 30, tinggi: 200, bentuk: 'pohon', warna: '#6f9a5a' },
      // Plaza Wisnu: the monument (podium + figure) towers above the camera
      { label: 'Monumen Garuda Wisnu Kencana', x: 1450, y: 170, w: 500, h: 180, tinggi: 1500, bentuk: 'patung', warna: '#5f8f7a', alas: '#c8bba0' },
    ],
    spots: [
      { id: 'loket', name: 'Gerbang & loket', verb: 'Lihat', x: 1450, y: 2860, w: 500, h: 40,
        lines: ['Tiketnya udah dicap, siap masuk!', 'Dari sini udah kelihatan puncak patungnya. Gede kali..'] },
      { id: 'tari', name: 'Tari Barong & Legong', verb: 'Nonton', x: 1300, y: 2390, w: 520, h: 50,
        lines: ['Waa, Barongnya keren kali.. gerakannya kayak hidup gitu.', 'Penarinya senyum terus, matanya juga ikut nari hehe.'] },
      { id: 'suvenir', name: 'Toko suvenir', verb: 'Lihat', x: 700, y: 2380, w: 330, h: 50,
        lines: ['Ada kain pantai, gantungan kunci, sama miniatur patung.', 'Lihat-lihat dulu yaa, belanjanya nanti hehe.'] },
      { id: 'ukiran', name: 'Kain & ukiran', verb: 'Lihat', x: 700, y: 2600, w: 260, h: 50, opsional: true,
        lines: ['Ukirannya halus kali, ada bunga kamboja di pinggirnya.'] },
      { id: 'kedai', name: 'Kedai kopi & es kelapa', verb: 'Mampir', x: 2350, y: 2380, w: 360, h: 50,
        lines: ['Es kelapa satu yaa.. seger kali siang-siang gini.', 'Duduk dulu bentar, kakiku minta istirahat hehe.'] },
      { id: 'meja', name: 'Meja kedai', verb: 'Duduk', x: 2370, y: 2570, w: 140, h: 40, opsional: true,
        lines: ['Adem di bawah payung.. lihat orang lalu-lalang aja udah seneng.'] },
      { id: 'tebing', name: 'Tebing kapur', verb: 'Lihat', x: 1360, y: 1760, w: 440, h: 80,
        lines: ['Dindingnya tinggi kali, dulu ini bukit kapur yang dipahat.', 'Bekas potongannya lurus-lurus gitu.. adem jalan di sini, kena bayangan tebing.'] },
      { id: 'lotus', name: 'Lotus Pond', verb: 'Lihat', x: 1350, y: 1290, w: 700, h: 50,
        lines: ['Kolamnya tenang, ada bunga teratai kecil-kecil.', 'Rumputnya luas.. enak kali kalau duduk sore di sini.'] },
      { id: 'foto-lotus', name: 'Titik foto Lotus Pond', verb: 'Foto', x: 1650, y: 1380, w: 100, h: 60,
        lines: ['Satu foto dulu.. tebing kapurnya jadi bingkai, cakep!'] },
      { id: 'amfiteater', name: 'Amfiteater', verb: 'Lihat', x: 300, y: 1080, w: 300, h: 60,
        lines: ['Kalau sore di sini ada pertunjukan. Duduk di tangga batunya kayak nonton konser hehe.'] },
      { id: 'garuda', name: 'Patung Garuda', verb: 'Lihat', x: 2860, y: 1100, w: 240, h: 60,
        lines: ['Garudanya gagah kali, sayapnya kayak mau terbang.'] },
      { id: 'bale', name: 'Bale bengong', verb: 'Istirahat', x: 950, y: 550, w: 160, h: 50,
        lines: ['Selonjoran bentar di bale.. anginnya sepoi-sepoi, ngantuk deh hehe.'] },
      { id: 'indraloka', name: 'Kios Indraloka', verb: 'Mampir', x: 340, y: 830, w: 200, h: 50,
        lines: ['Es teh dulu biar nggak gosong kena matahari Bali hehe.'] },
      { id: 'foto-indraloka', name: 'Titik foto Indraloka', verb: 'Foto', x: 560, y: 620, w: 120, h: 80, opsional: true,
        lines: ['Bunganya warna-warni, patungnya kelihatan di belakang. Satu lagi yaa!'] },
      { id: 'wisnu', name: 'Monumen Garuda Wisnu Kencana', verb: 'Lihat', x: 1400, y: 350, w: 600, h: 70,
        lines: ['Ya ampun tingginya.. leherku sampai pegal lihat ke atas hehe.', 'Katanya lebih dari seratus dua puluh meter. Kecil kali aku di sini.'] },
      { id: 'foto-wisnu', name: 'Titik foto Plaza Wisnu', verb: 'Foto', x: 1650, y: 540, w: 100, h: 70,
        lines: ['Mundur dikit.. nah, patungnya masuk semua. Foto paling bagus hari ini!'] },
    ],
    exits: [
      { id: 'parkir', name: 'Drop-off · atlas Bali', verb: 'Pergi', x: 1450, y: 3080, w: 500, h: 60, to: 'atlas', via: 'motor' },
      { id: 'uluwatu', name: 'Papan arah · Uluwatu', verb: 'Pergi', x: 2160, y: 2900, w: 90, h: 80, to: 'bali-uluwatu', via: 'motor' },
      { id: 'pandawa', name: 'Papan arah · Pantai Pandawa', verb: 'Pergi', x: 2160, y: 3010, w: 90, h: 80, to: 'bali-pandawa', via: 'motor' },
      { id: 'kuta', name: 'Papan arah · Kuta', verb: 'Pergi', x: 1160, y: 2950, w: 90, h: 90, to: 'bali-kuta', via: 'motor' },
    ],
    entries: { gerbang: { x: 1700, y: 3040, dir: 'up' } },
    npcs: [
      { id: 'pemandu', name: 'Bli Pemandu', warna: '#6d8fb3', route: [[900, 2760], [1700, 2760], [2300, 2760]], speed: 50,
        lines: ['Selamat datang di GWK! Pertunjukan di Street Theatre, patungnya di plaza paling atas.', 'Lewat lorong tebing aja, nanti ketemu Lotus Pond.'] },
      { id: 'penari', name: 'Penari', warna: '#d4a03a', route: [[1560, 2460], [1600, 2460]], speed: 15, jeda: 2,
        lines: ['Om swastiastu! Nanti jam empat ada tari Kecak di amfiteater.'] },
      { id: 'pedagang', name: 'Mbok Suvenir', warna: '#b07a8f', route: [[1080, 2420], [1080, 2470]], speed: 10, jeda: 3,
        lines: ['Kain pantainya, Gek? Warnanya cerah-cerah.'] },
      { id: 'wisatawan', name: 'Wisatawan', warna: '#c98f9f', route: [[900, 1000], [900, 1440], [2500, 1440], [2500, 1000]], speed: 40,
        lines: ['Hai! Panas ya, tapi pemandangannya bayar semua hehe.'] },
      { id: 'keluarga', name: 'Keluarga', warna: '#8fb38f', route: [[400, 600], [800, 860], [1100, 600]], speed: 30,
        lines: ['Anak kami mau foto sama bunga-bunganya dulu, Kak.'] },
      { id: 'fotografer', name: 'Fotografer', warna: '#4a5a7a', route: [[1150, 560], [2250, 560]], speed: 30,
        lines: ['Mau difotoin, Kak? Berdiri di titik itu, patungnya pas masuk.'] },
      { id: 'satpam', name: 'Petugas', warna: '#7a9a6a', route: [[1680, 2200], [1680, 1950], [1480, 1800], [1480, 1550]], speed: 35,
        lines: ['Hati-hati, Kak, jangan manjat tebingnya ya.'] },
    ],
  },

  // ====================================================================== JOGJA · Malioboro (north = Tugu, south = Titik Nol)
  // Two sidewalks along the street (the road is for andong, becak and cars: crossings only), Teras Malioboro and
  // the angkringan on the west, Pasar Beringharjo (door to the interior) and Benteng Vredeburg (outside) on the east.
  'jogja-malioboro': {
    world: { w: 1800, h: 4300 }, dasar: '#cdbfa6',
    ground: [
      { bentuk: 'rect', x: 700, y: 0, w: 400, h: 4300, warna: '#8d8a86', label: '' },
      { bentuk: 'rect', x: 0, y: 150, w: 300, h: 3700, warna: '#d6b98e' },
      { bentuk: 'rect', x: 1500, y: 150, w: 300, h: 3700, warna: '#d6b98e' },
      { bentuk: 'rect', x: 700, y: 1200, w: 400, h: 120, warna: '#f2f2ee', label: 'Penyeberangan', besar: 18 },
      { bentuk: 'rect', x: 700, y: 3000, w: 400, h: 120, warna: '#f2f2ee', label: 'Penyeberangan', besar: 18 },
      { bentuk: 'rect', x: 300, y: 0, w: 1200, h: 200, warna: '#c4b49a', label: '↑ Stasiun Tugu', besar: 26 },
      { bentuk: 'rect', x: 300, y: 3900, w: 1200, h: 380, warna: '#c9bda7', label: 'Titik Nol Kilometer', besar: 30 },
      { bentuk: 'rect', x: 0, y: 700, w: 300, h: 500, warna: '#e7c99b', label: 'Teras Malioboro', besar: 22 },
      { bentuk: 'rect', x: 1500, y: 1950, w: 300, h: 600, warna: '#c49b6a', label: 'Pasar Beringharjo', besar: 22 },
      { bentuk: 'rect', x: 1500, y: 2700, w: 300, h: 700, warna: '#e9e4d6', label: 'Benteng Vredeburg', besar: 20 },
    ],
    walk: [[300, 60, 1200, 140], [300, 160, 400, 3800], [1100, 160, 400, 3800], [690, 1200, 420, 120], [690, 3000, 420, 120], [300, 3900, 1200, 340]],
    solids: [],
    props: [
      { x: 330, y: 500, w: 30, h: 24, tinggi: 230, bentuk: 'pohon', warna: '#5f8f4e' },
      { x: 330, y: 1700, w: 30, h: 24, tinggi: 230, bentuk: 'pohon', warna: '#5f8f4e' },
      { x: 1440, y: 900, w: 30, h: 24, tinggi: 230, bentuk: 'pohon', warna: '#5f8f4e' },
      { x: 1440, y: 3600, w: 30, h: 24, tinggi: 230, bentuk: 'pohon', warna: '#5f8f4e' },
      { label: 'Angkringan', x: 330, y: 2560, w: 200, h: 70, tinggi: 150, warna: '#9b6b43', atap: '#5b4a3a' },
      { label: 'Andong', x: 590, y: 1420, w: 110, h: 60, tinggi: 160, warna: '#7a5537' },
      { label: 'Becak', x: 1100, y: 1720, w: 90, h: 50, tinggi: 95, warna: '#b5463a', tembus: false },
      { label: 'Monumen Serangan Umum 1 Maret', x: 820, y: 4080, w: 160, h: 70, tinggi: 280, bentuk: 'patung', warna: '#8d8a7a' },
      { label: 'Kursi trotoar', x: 1360, y: 1300, w: 110, h: 30, tinggi: 28, warna: '#6d5845' },
      { label: 'Kursi trotoar', x: 330, y: 3350, w: 110, h: 30, tinggi: 28, warna: '#6d5845' },
    ],
    spots: [
      { id: 'tugu', name: 'Papan Jalan Malioboro', verb: 'Foto', x: 560, y: 70, w: 200, h: 80,
        lines: ['Wajib foto sama papan namanya dulu! Resmi udah ke Malioboro hehe.'] },
      { id: 'teras', name: 'Teras Malioboro', verb: 'Lihat', x: 300, y: 820, w: 60, h: 260,
        lines: ['Pedagangnya sekarang rapi di Teras Malioboro, batik sama kaosnya banyak kali.', 'Lihat-lihat dulu, jangan kalap yaa Zila hehe.'] },
      { id: 'andong', name: 'Andong', verb: 'Lihat', x: 600, y: 1360, w: 100, h: 60,
        lines: ['Kudanya lucu, pakai topi kecil.. Bapak kusirnya senyum terus.', 'Naik andong nanti yaa, rutenya lagi disiapin.'] },
      { id: 'angkringan', name: 'Angkringan', verb: 'Mampir', x: 330, y: 2630, w: 200, h: 50,
        lines: ['Bu, wedang jahenya satu yaa.. dingin-dingin enak.', 'Nasi kucingnya kecil-kecil tapi bikin nagih hehe.'] },
      { id: 'vredeburg', name: 'Benteng Vredeburg', verb: 'Lihat', x: 1440, y: 2850, w: 60, h: 300,
        lines: ['Bentengnya tua kali, putih-putih gitu. Dari luar aja udah kerasa sejarahnya.'] },
      { id: 'titiknol', name: 'Titik Nol Kilometer', verb: 'Lihat', x: 760, y: 3960, w: 280, h: 100,
        lines: ['Ini Titik Nol Jogja.. ramai kali, ada yang main gelembung sabun juga.', 'Kalau malam lampunya cantik, sayang kalau nggak duduk sebentar.'] },
      { id: 'bangku', name: 'Kursi trotoar', verb: 'Duduk', x: 1340, y: 1250, w: 150, h: 50, opsional: true,
        lines: ['Duduk bentar.. lihat orang lewat aja udah seru hehe.'] },
    ],
    exits: [
      { id: 'pasar', name: 'Pasar Beringharjo', verb: 'Masuk', x: 1440, y: 2180, w: 60, h: 140, to: 'jogja-beringharjo', entry: 'pintu', via: 'masuk' },
      { id: 'stasiun', name: 'Stasiun Tugu · atlas Jogja', verb: 'Pergi', x: 1150, y: 60, w: 300, h: 80, to: 'atlas', via: 'jalan' },
      { id: 'keraton', name: 'Arah Keraton', verb: 'Pergi', x: 1300, y: 4100, w: 180, h: 120, to: 'jogja-keraton', via: 'andong' },
    ],
    entries: { utara: { x: 500, y: 260, dir: 'down' }, pasar: { x: 1400, y: 2250, dir: 'left' } },
    npcs: [
      { id: 'kusir', name: 'Pak Kusir', warna: '#7a6a55', route: [[640, 1380], [640, 1380]], speed: 1,
        lines: ['Andong, Mbak? Keliling sampai Keraton.', 'Kudanya namanya Mawar, jinak kok.'] },
      { id: 'pejalan', name: 'Pejalan kaki', warna: '#9db3c9', route: [[1250, 300], [1250, 3800]], speed: 55,
        lines: ['Mau ke Beringharjo? Pintunya di sebelah kanan, sebelum benteng.'] },
      { id: 'pelajar', name: 'Pelajar', warna: '#c9a96d', route: [[560, 3800], [560, 1400]], speed: 50,
        lines: ['Sore-sore paling enak di Titik Nol, Kak!'] },
    ],
  },

  // ====================================================================== JOGJA · Pasar Beringharjo (interior)
  'jogja-beringharjo': {
    world: { w: 1600, h: 1200 }, viewH: 1024, dasar: '#d9cbb2',
    ground: [
      { bentuk: 'rect', x: 80, y: 80, w: 1440, h: 1060, warna: '#e4d6bd', garis: '#a88e6a', tebal: 8 },
      { bentuk: 'rect', x: 680, y: 1100, w: 240, h: 100, warna: '#9a7b55', label: 'Pintu ke Malioboro', tinta: 'rgba(255,255,255,.85)', besar: 18 },
    ],
    walk: [[100, 160, 1400, 1000], [690, 1100, 220, 90]],
    solids: [],
    props: [
      { label: 'Batik tulis', x: 220, y: 260, w: 340, h: 80, tinggi: 160, warna: '#7a4b6e' },
      { label: 'Batik cap', x: 220, y: 520, w: 340, h: 80, tinggi: 160, warna: '#5a4b7e' },
      { label: 'Kain & kaos', x: 220, y: 780, w: 340, h: 80, tinggi: 160, warna: '#4b6e7a' },
      { label: 'Jamu', x: 1040, y: 260, w: 340, h: 80, tinggi: 150, warna: '#8a9a4b' },
      { label: 'Jajanan pasar', x: 1040, y: 520, w: 340, h: 80, tinggi: 150, warna: '#c9944b' },
      { label: 'Bakpia', x: 1040, y: 780, w: 340, h: 80, tinggi: 150, warna: '#c9a36b' },
    ],
    spots: [
      { id: 'batik', name: 'Lorong batik', verb: 'Lihat', x: 220, y: 340, w: 340, h: 60,
        lines: ['Motifnya halus kali.. ini parang, ini kawung, kata ibunya.', 'Mau satu buat Mama.. nanti yaa, lihat dulu hehe.'] },
      { id: 'jamu', name: 'Kedai jamu', verb: 'Mampir', x: 1040, y: 340, w: 340, h: 60,
        lines: ['Kunyit asam satu yaa, Bu.. seger, asem, manis.', 'Badan rasanya langsung enteng hehe.'] },
      { id: 'jajanan', name: 'Jajanan pasar', verb: 'Lihat', x: 1040, y: 600, w: 340, h: 60,
        lines: ['Ada klepon, lupis, getuk.. warnanya cantik-cantik.'] },
      { id: 'bakpia', name: 'Kios bakpia', verb: 'Lihat', x: 1040, y: 860, w: 340, h: 60,
        lines: ['Wanginya kacang hijau.. bakpia nanti dibeli pas pulang yaa, biar masih anget.'] },
    ],
    exits: [{ id: 'keluar', name: 'Keluar ke Malioboro', x: 690, y: 1150, w: 220, h: 40, to: 'jogja-malioboro', entry: 'pasar', via: 'masuk', walk: true }],
    entries: { pintu: { x: 800, y: 1060, dir: 'up' } },
    npcs: [
      { id: 'ibu', name: 'Ibu pedagang', warna: '#b07a8f', route: [[700, 420], [700, 960]], speed: 30,
        lines: ['Monggo, Mbak, batiknya dilihat-lihat dulu.', 'Jamunya di sebelah kanan, masih anget.'] },
    ],
  },

  // ====================================================================== SABANG · Iboih
  // Sea to the north (Pulau Rubiah across the strait), the beach, a jetty, the kedai row behind the beach, homestay
  // paths up the slope. The old Sabang map and the T1 kedai scenes stay as legacy until this zone takes them over.
  'sabang-iboih': {
    world: { w: 3200, h: 2000 }, dasar: '#d9cfa8',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 3200, h: 520, warna: '#6fb5c9', label: 'Selat ke Pulau Rubiah', tinta: 'rgba(255,255,255,.7)', besar: 30 },
      { bentuk: 'rect', x: 0, y: 440, w: 3200, h: 90, warna: '#9fd3dc' },
      { bentuk: 'rect', x: 0, y: 520, w: 3200, h: 300, warna: '#f1e4bd', label: 'Pantai Iboih', tinta: 'rgba(90,70,40,.35)', besar: 30 },
      { bentuk: 'rect', x: 1500, y: 180, w: 140, h: 360, warna: '#a07a52', label: 'Dermaga', tinta: 'rgba(255,255,255,.85)', besar: 18 },
      { bentuk: 'rect', x: 0, y: 820, w: 3200, h: 330, warna: '#c9b68e' },
      { bentuk: 'rect', x: 0, y: 1150, w: 3200, h: 850, warna: '#8fae6e', label: '', },
      { bentuk: 'rect', x: 400, y: 1150, w: 200, h: 650, warna: '#b99f74' },
      { bentuk: 'rect', x: 1600, y: 1150, w: 200, h: 650, warna: '#b99f74' },
      { bentuk: 'rect', x: 2500, y: 1150, w: 200, h: 650, warna: '#b99f74' },
      { bentuk: 'rect', x: 400, y: 1500, w: 2300, h: 150, warna: '#b99f74', label: 'Jalan lereng homestay', besar: 20 },
    ],
    walk: [[150, 500, 2900, 330], [1500, 180, 140, 340], [150, 820, 2900, 340], [400, 1150, 200, 650], [1600, 1150, 200, 650], [2500, 1150, 200, 650], [400, 1500, 2300, 150]],
    solids: [],
    props: [
      { label: 'Kedai Kak Nur', x: 700, y: 760, w: 320, h: 80, tinggi: 200, warna: '#d8a46a', atap: '#6b4a2b', pintu: 160 },
      { label: 'Sewa snorkel', x: 1150, y: 760, w: 260, h: 80, tinggi: 180, warna: '#7ab0c0', atap: '#2f6a7a', pintu: 130 },
      { label: 'Kedai rujak', x: 1900, y: 760, w: 300, h: 80, tinggi: 190, warna: '#e0b07a', atap: '#6b4a2b', pintu: 150 },
      { label: 'Homestay', x: 650, y: 1680, w: 360, h: 100, tinggi: 260, warna: '#e8d6b8', atap: '#7a3e2a', pintu: 180 },
      { label: 'Homestay', x: 1850, y: 1680, w: 360, h: 100, tinggi: 260, warna: '#efe0c4', atap: '#3e5a7a', pintu: 180 },
      { label: 'Ayunan', x: 2600, y: 640, w: 120, h: 30, tinggi: 120, warna: '#9a7a52' },
      { x: 250, y: 700, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f8a4e' },
      { x: 2900, y: 700, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f8a4e' },
      { x: 2380, y: 700, w: 40, h: 30, tinggi: 240, bentuk: 'pohon', warna: '#5f9a5a' },
    ],
    spots: [
      { id: 'pantai', name: 'Bibir pantai', verb: 'Lihat', x: 400, y: 500, w: 900, h: 40,
        lines: ['Airnya bening kali.. ikannya kelihatan dari sini!', 'Pulau Rubiah dekat kali, kayak bisa direnangin hehe. Nggak deh, naik perahu aja.'] },
      { id: 'kedai', name: 'Kedai Kak Nur', verb: 'Mampir', x: 700, y: 840, w: 320, h: 50,
        lines: ['Kak, es jeruknya satu yaa.. panasnya Sabang nggak main-main.', 'Duduk sini sambil lihat laut, nikmat kali.'] },
      { id: 'snorkel', name: 'Sewa snorkel', verb: 'Lihat', x: 1150, y: 840, w: 260, h: 50,
        lines: ['Ada masker, fin, sama pelampung. Snorkelingnya nanti di Rubiah, pakai pemandu yaa.'] },
      { id: 'rujak', name: 'Kedai rujak', verb: 'Mampir', x: 1900, y: 840, w: 300, h: 50,
        lines: ['Rujaknya pedas manis.. aduh, enak tapi lidahku kebakar hehe.'] },
      { id: 'ayunan', name: 'Ayunan pantai', verb: 'Main', x: 2580, y: 670, w: 160, h: 50,
        lines: ['Ayunan di pinggir laut! Anginnya sepoi-sepoi.. betah kali di sini.'] },
      { id: 'homestay', name: 'Homestay', verb: 'Lihat', x: 650, y: 1600, w: 360, h: 80,
        lines: ['Kamarnya langsung lihat laut.. bangun tidur dengar ombak. Mimpi kali hehe.'] },
      { id: 'lereng', name: 'Pemandangan lereng', verb: 'Lihat', x: 2500, y: 1650, w: 200, h: 80, opsional: true,
        lines: ['Dari atas sini lautnya kelihatan dua warna, hijau sama biru tua.'] },
    ],
    exits: [
      { id: 'rubiah', name: 'Perahu ke Rubiah', verb: 'Naik', x: 1500, y: 180, w: 140, h: 70, to: 'sabang-rubiah', via: 'perahu' },
      { id: 'km0', name: 'Arah Kilometer Nol', verb: 'Pergi', x: 2850, y: 900, w: 200, h: 200, to: 'sabang-km0', via: 'motor' },
      { id: 'ojek', name: 'Pangkalan ojek · atlas Sabang', verb: 'Pergi', x: 150, y: 900, w: 160, h: 200, to: 'atlas', via: 'motor' },
    ],
    entries: { jalan: { x: 320, y: 1000, dir: 'right' } },
    npcs: [
      { id: 'perahu', name: 'Bang Perahu', warna: '#5f7f9a', route: [[1570, 560], [1570, 600]], speed: 10,
        lines: ['Ke Rubiah, Dek? Perahu kaca juga ada, bisa lihat karang dari atas.', 'Sepuluh menit aja nyeberangnya.'] },
      { id: 'anak', name: 'Anak pantai', warna: '#d9a25f', route: [[340, 640], [1300, 640], [1300, 700], [340, 700]], speed: 70,
        lines: ['Kak, tadi aku lihat penyu di dekat dermaga!'] },
      { id: 'tamu', name: 'Tamu homestay', warna: '#b58fc9', route: [[1700, 1250], [1700, 1570], [2600, 1570]], speed: 40,
        lines: ['Pagi-pagi airnya paling bening, coba deh besok.'] },
    ],
  },

  // ====================================================================== BROMO · Cemoro Lawang (village on the caldera rim)
  'bromo-cemoro-lawang': {
    world: { w: 2800, h: 1800 }, dasar: '#b7b49a',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2800, h: 420, warna: '#cfc7bd', label: 'Kaldera Tengger · lautan pasir di bawah', tinta: 'rgba(80,70,70,.5)', besar: 30 },
      { bentuk: 'rect', x: 1700, y: 400, w: 700, h: 500, warna: '#a9a58a', label: 'Bibir kaldera', besar: 22 },
      { bentuk: 'rect', x: 100, y: 900, w: 2600, h: 250, warna: '#8f8a80', label: 'Jalan desa', tinta: 'rgba(255,255,255,.55)', besar: 24 },
      { bentuk: 'rect', x: 100, y: 1150, w: 900, h: 450, warna: '#9b9a86', label: 'Pangkalan jeep', besar: 22 },
    ],
    walk: [[1700, 400, 700, 510], [100, 900, 2600, 250], [100, 1140, 900, 460]],
    solids: [],
    props: [
      { label: 'Warung teh', x: 250, y: 800, w: 320, h: 90, tinggi: 200, warna: '#c79a6a', atap: '#5b3a2a', pintu: 160 },
      { label: 'Homestay', x: 650, y: 800, w: 380, h: 90, tinggi: 260, warna: '#e3d3bb', atap: '#7a3e2a', pintu: 190 },
      { label: 'Homestay', x: 1100, y: 800, w: 380, h: 90, tinggi: 260, warna: '#d8c9b4', atap: '#3e5a6a', pintu: 190 },
      { label: 'Toko jaket & syal', x: 2450, y: 800, w: 250, h: 90, tinggi: 200, warna: '#b56a5a', atap: '#4a2a2a', pintu: 125 },
      { label: 'Jeep', x: 300, y: 1300, w: 220, h: 90, tinggi: 120, warna: '#4f6a4a' },
      { label: 'Jeep', x: 650, y: 1420, w: 220, h: 90, tinggi: 120, warna: '#6a4a3a' },
      { x: 1600, y: 870, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
      { x: 2420, y: 600, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
    ],
    spots: [
      { id: 'warung', name: 'Warung teh', verb: 'Mampir', x: 250, y: 890, w: 320, h: 50, adegan: TEH_MANIS,
        lines: ['Bu, teh manis anget satu yaa.. dinginnya nembus jaket.', 'Tangan dipeluk gelas dulu, hehe enak kali.'] },
      { id: 'homestay', name: 'Homestay', verb: 'Lihat', x: 650, y: 890, w: 380, h: 50,
        lines: ['Kamarnya sederhana tapi selimutnya tebal. Tidur cepat, jam tiga udah bangun!'] },
      { id: 'jaket', name: 'Toko jaket & syal', verb: 'Lihat', x: 2450, y: 890, w: 250, h: 50,
        lines: ['Syal rajut, kupluk, sarung tangan.. di sini dingin beneran, jangan sok kuat yaa Zila.'] },
      { id: 'kaldera', name: 'Pandangan kaldera', verb: 'Lihat', x: 1920, y: 410, w: 460, h: 60,
        lines: ['Ya Allah luasnya.. lautan pasirnya kayak nggak ada ujung.', 'Gunung Bromo berasap pelan di sana. Merinding, cantik kali.'] },
      { id: 'jeep', name: 'Pangkalan jeep', verb: 'Lihat', x: 280, y: 1220, w: 280, h: 60,
        lines: ['Jeepnya berjejer, berangkat jam tiga pagi ke Penanjakan.'] },
    ],
    exits: [
      { id: 'penanjakan', name: 'Jeep ke Penanjakan', verb: 'Naik', x: 600, y: 1300, w: 320, h: 100, to: 'bromo-penanjakan', entry: 'parkir', via: 'jeep' },
      { id: 'pasir', name: 'Turun ke Lautan Pasir', verb: 'Pergi', x: 1710, y: 420, w: 110, h: 120, to: 'bromo-lautan-pasir', via: 'jeep' },
      { id: 'gapura', name: 'Gapura desa · atlas Bromo', verb: 'Pergi', x: 2600, y: 950, w: 100, h: 180, to: 'atlas', via: 'motor' },
    ],
    entries: { gapura: { x: 2480, y: 1040, dir: 'left' }, jeep: { x: 760, y: 1250, dir: 'up' } },
    npcs: [
      { id: 'sopir', name: 'Pak Sopir Jeep', warna: '#5a5a4a', route: [[250, 1260], [520, 1260]], speed: 35,
        lines: ['Penanjakan, Mbak? Berangkat subuh, biar dapat tempat di depan.', 'Jaketnya dobel ya, di atas dingin sekali.'] },
      { id: 'warga', name: 'Ibu Tengger', warna: '#8a5a6a', route: [[300, 1020], [1600, 1020]], speed: 30,
        lines: ['Monggo, Nak. Sarungnya dipakai begini biar hangat.'] },
    ],
  },

  // ====================================================================== BROMO · Penanjakan (sunrise viewpoint)
  'bromo-penanjakan': {
    world: { w: 2000, h: 2400 }, dasar: '#9c9888',
    ground: [
      { bentuk: 'rect', x: 0, y: 0, w: 2000, h: 340, warna: '#f2c9a8', label: 'Langit timur · lautan awan · Bromo, Batok, Semeru', tinta: 'rgba(90,50,60,.55)', besar: 28 },
      { bentuk: 'rect', x: 300, y: 340, w: 1400, h: 660, warna: '#bdb6a2', label: 'Dek pandang', besar: 26 },
      { bentuk: 'rect', x: 500, y: 1000, w: 1000, h: 200, warna: '#ad9f88', label: 'Teras warung', besar: 20 },
      { bentuk: 'rect', x: 900, y: 1200, w: 200, h: 700, warna: '#a59c8a', label: 'Tangga', besar: 20 },
      { bentuk: 'rect', x: 300, y: 1900, w: 1400, h: 420, warna: '#8f8a80', label: 'Parkir jeep', tinta: 'rgba(255,255,255,.55)', besar: 24 },
      { bentuk: 'rect', x: 300, y: 330, w: 1400, h: 16, warna: '#6a5a4a' },
    ],
    walk: [[300, 360, 1400, 640], [500, 990, 1000, 220], [900, 1190, 200, 720], [300, 1900, 1400, 420]],
    solids: [],
    props: [
      { label: 'Warung Bu Rini', x: 560, y: 1000, w: 300, h: 60, tinggi: 170, warna: '#b98a5a', atap: '#5b3a2a' },
      { label: 'Bangku', x: 1250, y: 1120, w: 160, h: 30, tinggi: 28, warna: '#6d5845' },
      { label: 'Jeep', x: 450, y: 2050, w: 220, h: 90, tinggi: 120, warna: '#4f6a4a' },
      { label: 'Jeep', x: 1300, y: 2100, w: 220, h: 90, tinggi: 120, warna: '#6a3a3a' },
      { x: 350, y: 1600, w: 40, h: 30, tinggi: 240, bentuk: 'pohon', warna: '#4a6a4a' },
      { x: 1600, y: 1500, w: 40, h: 30, tinggi: 240, bentuk: 'pohon', warna: '#4a6a4a' },
    ],
    spots: [
      { id: 'sunrise', name: 'Pagar dek · sunrise', verb: 'Lihat', x: 600, y: 360, w: 800, h: 60,
        lines: ['Langitnya mulai oranye.. awannya kayak lautan kapas.', 'Itu Bromo berasap, Batok di sampingnya, Semeru paling jauh. Masya Allah..'] },
      { id: 'foto', name: 'Titik foto', verb: 'Foto', x: 1450, y: 420, w: 160, h: 90,
        lines: ['Satu foto pakai latar gunung.. senyum walau giginya gemeletuk hehe.'] },
      { id: 'warung', name: 'Warung Bu Rini', verb: 'Mampir', x: 560, y: 1060, w: 300, h: 50, adegan: TEH_MANIS,
        lines: ['Bu Rini: Pagi, Nak. Teh manis anget dulu?', 'Iyaa Bu, satu yaa.. tanganku beku kali hehe.'] },
      { id: 'bangku', name: 'Bangku', verb: 'Duduk', x: 1230, y: 1060, w: 200, h: 60, opsional: true,
        lines: ['Duduk sebentar, napas dulu.. tangganya lumayan bikin ngos-ngosan.'] },
      { id: 'tangga', name: 'Tangga', verb: 'Lihat', x: 900, y: 1500, w: 200, h: 80, opsional: true,
        lines: ['Pelan-pelan aja, gelap dan licin. Senternya dinyalain.'] },
    ],
    exits: [
      { id: 'pulang', name: 'Jeep ke Cemoro Lawang', verb: 'Naik', x: 800, y: 2200, w: 400, h: 100, to: 'bromo-cemoro-lawang', entry: 'jeep', via: 'jeep' },
    ],
    entries: { parkir: { x: 1000, y: 2000, dir: 'up' } },
    npcs: [
      { id: 'fotografer', name: 'Fotografer', warna: '#4a5a7a', route: [[400, 500], [900, 500]], speed: 25,
        lines: ['Tunggu lima menit lagi, Mbak, mataharinya muncul dari kiri.'] },
      { id: 'pendaki', name: 'Rombongan', warna: '#9a6a4a', route: [[1000, 1880], [1000, 1250], [1000, 900]], speed: 45,
        lines: ['Ayo, Kak, sedikit lagi sampai dek!'] },
    ],
  },
};
