/* ZsRoom · Sprint 2 wave-1 zones: walkable BLOCKOUTS (issue #170). Format: dunia/dunia.js header.
 * Units are game units (the bedroom is 1536×1024, Zila stands ≈ 95 tall (feet to hair top, as in Bedroom V2 / Mixue), walks 110 u/s): a 3000-unit plaza is about
 * half a minute on foot. Layouts follow the research in docs/sprint2/ATLAS_REGIONAL.md (sources listed there), compressed
 * for play. Shapes and labels are placeholders for Codex's HD art (contracts in docs/sprint2/KONTRAK_ZONA_WAVE1.md); once a
 * zone's art is integrated its `tiles` replace `ground`, while walk / solids / props footprints / spots stay the contract.
 * Sacred places: public paths and viewpoints only, no shops or food inside worship areas.
 */
// B1 (#171): the sweet-tea scene at the Bromo warungs when its art is playable (inti/bromo-b1.js); else the lines
const TEH_MANIS = () => typeof ZBromoB1 === 'object' && !!ZBromoB1.buka();
// a painted bench seen from the front: Zila sits with the existing seated pose 'down' (ZDuduk, the Mixue chairs). Her
// floor point (x, y) is the paving right in front of the bench; the hip is drawn `angkat` higher, on the seat. Walking
// off ends the seated drawing (ZDuduk.di). Without the pose (players before the owner approves it) she only talks.
const DUDUK = (x, y, angkat, lines) => () => {
  if (typeof ZDuduk === 'object' && ZDuduk.siap('down')) { P.x = x; P.y = y; P.dir = 'down'; P.moving = false; ZDuduk.duduk({ dir: 'down', angkat }); }
  ZLok.say(lines);
};
// the bench says "Duduk" only where the seated pose exists for her current outfit (original / blue, #124); in another
// outfit (Bromo's maroon jacket) she rests standing at the bench and the verb says so: no borrowed or floating pose
const DUDUK_VERB = () => (typeof ZDuduk === 'object' && ZDuduk.siap('down') ? 'Duduk' : 'Istirahat');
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
    // Geometry follows the repainted master #198 (the painting is the truth). Lower level: arrival and the Street Theatre
    // plaza (stage 2250-2415, kiosk bases 2767-2795). Upper level: Plaza Wisnu (podium base 814), the Lotus Pond plaza with
    // its lawns, Indraloka Garden, the Amfiteater and Plaza Garuda. The cliff stairs (dog-leg, then a straight flight)
    // now land on a ~200 u paved landing in front of the stage, so the two levels are linked on foot (#198).
    walk: [
      [40, 1965, 3320, 830],                              // Street Theatre plaza
      [300, 2795, 2800, 235], [1225, 2795, 950, 400],     // arrival: side terraces and the central gate path
      [1440, 1435, 200, 85], [1400, 1520, 190, 90], [1385, 1605, 150, 90], [1400, 1690, 370, 50], [1580, 1735, 170, 240], [1570, 1926, 194, 173],   // cliff stairs down to the landing
      [830, 500, 1680, 290], [830, 790, 1760, 210],      // Plaza Wisnu, its east link to Plaza Garuda
      [660, 1000, 2080, 440],                             // Lotus Pond plaza + lawns
      [150, 500, 680, 470], [150, 965, 520, 70],          // Indraloka Garden, its edge above the Amfiteater
      [2590, 790, 720, 650],                              // Plaza Garuda
    ],
    solids: [
      [1300, 1100, 820, 230], [1370, 1075, 680, 25], [1370, 1330, 680, 20],   // Lotus Pond
      [1100, 490, 1190, 322],                             // monument podium (the building itself, base 814)
      [70, 1040, 540, 400],                               // Amfiteater bowl and stage
      [1167, 2250, 977, 165],                             // Street Theatre stage, backdrop to front steps
      [1060, 1950, 483, 102], [1776, 1940, 494, 96],      // cliff foot either side of the stairs (decorative steps, rock)
      [1517, 1990, 47, 62], [1757, 1990, 46, 62],         // lantern posts at the foot of the stairs
      [640, 1000, 570, 40], [2180, 1010, 520, 40],        // hedges between Plaza Wisnu and the Lotus Pond plaza
      [1520, 960, 110, 60], [1760, 960, 110, 60],         // planters beside the central stairs (the wide steps between are open)
      [1130, 2990, 85, 30], [2185, 2990, 85, 30],         // candi lantern shrines at the gate
      [1000, 3040, 225, 160], [2175, 3040, 260, 160],     // candi bentar gate pillars
      [737, 640, 40, 25], [895, 800, 55, 25], [2450, 800, 55, 25], [2570, 975, 50, 25], [785, 962, 50, 25], [1112, 1112, 45, 25],
      [2245, 1112, 45, 25], [757, 1412, 40, 25], [1105, 1425, 40, 25], [2255, 1425, 40, 25], [2605, 1412, 40, 25], [322, 550, 45, 25],
      [250, 937, 45, 25], [800, 1385, 105, 25], [2295, 1385, 120, 25],   // lantern pillars
      [1225, 2720, 60, 60], [2075, 2720, 60, 60],         // pots by the gate kiosks
    ],
    props: [
      { label: 'Gerbang & loket', x: 1300, y: 2700, w: 350, h: 95, tinggi: 230, warna: '#e3d2b4', atap: '#a0522d' },
      { label: 'Gerbang & loket', x: 1715, y: 2700, w: 340, h: 95, tinggi: 230, warna: '#e3d2b4', atap: '#a0522d' },
      { label: 'Toko suvenir', x: 0, y: 2240, w: 295, h: 90, tinggi: 230, warna: '#ecd9b8', atap: '#8b4a2b' },
      { label: 'Kain & ukiran', x: 776, y: 2690, w: 258, h: 78, tinggi: 200, warna: '#e8cfa8', atap: '#8b4a2b' },
      { label: 'Kios timur', x: 2322, y: 2692, w: 256, h: 78, tinggi: 200, warna: '#e8cfa8', atap: '#8b4a2b' },   // occluder kios-timur (#198)
      { label: 'Kedai kopi & es kelapa', x: 3058, y: 2250, w: 342, h: 92, tinggi: 230, warna: '#f0dcc0', atap: '#7a4a2a' },
      { label: 'Papan menu', x: 3025, y: 2245, w: 90, h: 30, tinggi: 100, warna: '#5a4a3a' },
      { label: 'Meja', x: 3030, y: 2500, w: 255, h: 48, tinggi: 40, warna: '#9a7552' },
      { x: 480, y: 2690, w: 300, h: 85, tinggi: 220, bentuk: 'pohon', warna: '#6f9a5a' },
      { x: 2575, y: 2700, w: 240, h: 78, tinggi: 220, bentuk: 'pohon', warna: '#6f9a5a' },
      { label: 'Patung Garuda', x: 2900, y: 1110, w: 260, h: 77, tinggi: 420, bentuk: 'patung', warna: '#5f8f7a' },
      { label: 'Papan Kuta', x: 901, y: 2992, w: 68, h: 18, tinggi: 110, warna: '#5a4a3a' },
      { label: 'Papan Uluwatu', x: 2483, y: 3018, w: 43, h: 18, tinggi: 170, warna: '#5a4a3a' },
      { label: 'Papan Pandawa', x: 2720, y: 3018, w: 43, h: 18, tinggi: 170, warna: '#5a4a3a' },
    ],
    spots: [
      { id: 'loket', name: 'Gerbang & loket', verb: 'Lihat', x: 1300, y: 2795, w: 755, h: 40,
        lines: ['Tiketnya udah dicap, siap masuk!', 'Dari sini udah kelihatan puncak patungnya. Gede kali..'] },
      { id: 'tari', name: 'Tari Barong & Legong', verb: 'Nonton', x: 1200, y: 2402, w: 900, h: 45,
        lines: ['Waa, Barongnya keren kali.. gerakannya kayak hidup gitu.', 'Penarinya senyum terus, matanya juga ikut nari hehe.'] },
      { id: 'suvenir', name: 'Toko suvenir', verb: 'Lihat', x: 20, y: 2332, w: 260, h: 45,
        lines: ['Ada kain pantai, gantungan kunci, sama miniatur patung.', 'Lihat-lihat dulu yaa, belanjanya nanti hehe.'] },
      { id: 'ukiran', name: 'Kain & ukiran', verb: 'Lihat', x: 790, y: 2770, w: 230, h: 40, opsional: true,
        lines: ['Ukirannya halus kali, ada bunga kamboja di pinggirnya.'] },
      { id: 'kedai', name: 'Kedai kopi & es kelapa', verb: 'Mampir', x: 3070, y: 2345, w: 300, h: 45,
        lines: ['Es kelapa satu yaa.. seger kali siang-siang gini.', 'Duduk dulu bentar, kakiku minta istirahat hehe.'] },
      { id: 'meja', name: 'Meja kedai', verb: 'Lihat', x: 3030, y: 2550, w: 255, h: 40, opsional: true,
        lines: ['Adem di bawah payung.. lihat orang lalu-lalang aja udah seneng.'] },
      { id: 'tebing', name: 'Tebing kapur', verb: 'Lihat', x: 1480, y: 1690, w: 200, h: 45,
        lines: ['Dindingnya tinggi kali, dulu ini bukit kapur yang dipahat.', 'Bekas potongannya lurus-lurus gitu.. adem jalan di sini, kena bayangan tebing.'] },
      { id: 'lotus', name: 'Lotus Pond', verb: 'Lihat', x: 1350, y: 1352, w: 700, h: 40,
        lines: ['Kolamnya tenang, ada bunga teratai kecil-kecil.', 'Rumputnya luas.. enak kali kalau duduk sore di sini.'] },
      { id: 'foto-lotus', name: 'Titik foto Lotus Pond', verb: 'Foto', x: 2110, y: 1360, w: 100, h: 50,
        lines: ['Satu foto dulu.. tebing kapurnya jadi bingkai, cakep!'] },
      { id: 'amfiteater', name: 'Amfiteater', verb: 'Lihat', x: 612, y: 1150, w: 60, h: 150,
        lines: ['Kalau sore di sini ada pertunjukan. Duduk di tangga batunya kayak nonton konser hehe.'] },
      { id: 'garuda', name: 'Patung Garuda', verb: 'Lihat', x: 2880, y: 1190, w: 240, h: 50,
        lines: ['Garudanya gagah kali, sayapnya kayak mau terbang.'] },
      { id: 'bale', name: 'Taman bunga Indraloka', verb: 'Lihat', x: 300, y: 690, w: 300, h: 40,
        lines: ['Selonjoran bentar di bale.. anginnya sepoi-sepoi, ngantuk deh hehe.'] },
      { id: 'foto-indraloka', name: 'Titik foto Indraloka', verb: 'Foto', x: 680, y: 560, w: 120, h: 60, opsional: true,
        lines: ['Bunganya warna-warni, patungnya kelihatan di belakang. Satu lagi yaa!'] },
      { id: 'wisnu', name: 'Monumen Garuda Wisnu Kencana', verb: 'Lihat', x: 1350, y: 815, w: 700, h: 40,
        lines: ['Ya ampun tingginya.. leherku sampai pegal lihat ke atas hehe.', 'Katanya lebih dari seratus dua puluh meter. Kecil kali aku di sini.'] },
      { id: 'foto-wisnu', name: 'Titik foto Plaza Wisnu', verb: 'Foto', x: 2300, y: 470, w: 70, h: 30,   // top edge of the plaza against the podium's east side: Zila stands at y < 578 and x ~2310, so the camera is at the map top and the crown (y 40) and the whole Wisnu figure (x 1640-1780) are in frame; only the tip of Garuda's west wing (x < ~1550) stays outside a 1536 u view
        lines: ['Mundur dikit.. nah, patungnya masuk semua. Foto paling bagus hari ini!'] },
    ],
    exits: [
      { id: 'parkir', name: 'Drop-off · atlas Bali', verb: 'Pergi', x: 1450, y: 3140, w: 500, h: 55, to: 'atlas', via: 'motor' },
      { id: 'uluwatu', name: 'Papan arah · Uluwatu', verb: 'Pergi', x: 2435, y: 2960, w: 140, h: 55, to: 'bali-uluwatu', entry: 'parkir', via: 'motor' },
      { id: 'pandawa', name: 'Papan arah · Pantai Pandawa', verb: 'Pergi', x: 2670, y: 2960, w: 140, h: 55, to: 'bali-pandawa', entry: 'parkir', via: 'motor' },
      { id: 'kuta', name: 'Papan arah · Kuta', verb: 'Pergi', x: 865, y: 2935, w: 140, h: 55, to: 'bali-kuta', via: 'motor' },
    ],
    entries: { gerbang: { x: 1700, y: 3100, dir: 'up' }, papan: { x: 2550, y: 2900, dir: 'up' } },
    npcs: [
      { id: 'pemandu', name: 'Bli Pemandu', warna: '#6d8fb3', route: [[400, 2440], [1700, 2440], [3000, 2440]], speed: 50,
        lines: ['Selamat datang di GWK! Pertunjukan di Street Theatre, patungnya di plaza paling atas.', 'Lewat lorong tebing aja, nanti ketemu Lotus Pond.'] },
      { id: 'penari', name: 'Penari', warna: '#d4a03a', route: [[1660, 2448], [1660, 2448]], speed: 1,
        lines: ['Om swastiastu! Nanti jam empat ada tari Kecak di amfiteater.'] },
      { id: 'pedagang', name: 'Mbok Suvenir', warna: '#b07a8f', route: [[1065, 2745], [1065, 2745]], speed: 1,
        lines: ['Kain pantainya, Gek? Warnanya cerah-cerah.'] },
      { id: 'wisatawan', name: 'Wisatawan', warna: '#c98f9f', route: [[1050, 1075], [1050, 1400], [2150, 1400], [2150, 1075]], speed: 40,
        lines: ['Hai! Panas ya, tapi pemandangannya bayar semua hehe.'] },
      { id: 'keluarga', name: 'Keluarga', warna: '#8fb38f', route: [[400, 650], [700, 880], [1000, 880]], speed: 30,
        lines: ['Anak kami mau foto sama bunga-bunganya dulu, Kak.'] },
      { id: 'fotografer', name: 'Fotografer', warna: '#4a5a7a', route: [[900, 900], [2400, 900]], speed: 30,
        lines: ['Mau difotoin, Kak? Berdiri di titik itu, patungnya pas masuk.'] },
      { id: 'satpam', name: 'Petugas', warna: '#7a9a6a', route: [[2250, 2130], [1660, 2130], [1660, 1760], [1480, 1712], [1450, 1560], [1540, 1460], [1540, 1420]], speed: 35,
        lines: ['Hati-hati, Kak, jangan manjat tebingnya ya.'] },
    ],
  },

  // ====================================================================== JOGJA · Malioboro (north = Tugu, south = Titik Nol)
  // Two sidewalks along the street (the road is for andong, becak and cars: crossings only), Teras Malioboro and
  // the angkringan on the west, Pasar Beringharjo (door to the interior) and Benteng Vredeburg (outside) on the east.
  'jogja-malioboro': {
    world: { w: 1800, h: 4300 }, dasar: '#cdbfa6',
    lajur: [[605, 160, 455, 3760]],     // road: becak and andong only (KONTRAK_KENDARAAN.md), never Zila's floor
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
    // master #191: west sidewalk to the bollards (x 300-605), east sidewalk from the bollards (x 1060-1500), narrowed to
    // x 1280 along the Beringharjo porch (y 1500-2235), the two zebra crossings, the north end and Titik Nol plaza.
    walk: [[300, 160, 1200, 50], [300, 160, 305, 3760], [1060, 160, 440, 1340], [1060, 1490, 222, 760], [1060, 2235, 440, 1690],
      [600, 1205, 470, 120], [600, 3060, 470, 90], [300, 3800, 1200, 440],
      [1500, 2228, 60, 16]],                                 // the paving right in front of the bench by the market (#200)
    solids: [[600, 3920, 475, 250],   // Titik Nol: the monument inside its chain fence
      [1482, 2125, 128, 100],          // bench by the market porch (#200), seat facing south-west
      [1440, 2860, 65, 160]],          // bench on the east sidewalk (#200), seen from the side: its whole length is solid
    props: [
      { x: 445, y: 578, w: 50, h: 28, tinggi: 380, warna: '#3f5a4a' }, { x: 1130, y: 690, w: 50, h: 28, tinggi: 380, warna: '#3f5a4a' },   // street lamps
      { x: 417, y: 1395, w: 50, h: 28, tinggi: 380, warna: '#3f5a4a' }, { x: 1127, y: 1868, w: 50, h: 28, tinggi: 380, warna: '#3f5a4a' },
      { x: 320, y: 2160, w: 50, h: 28, tinggi: 380, warna: '#3f5a4a' }, { x: 392, y: 3370, w: 50, h: 28, tinggi: 380, warna: '#3f5a4a' },
      { x: 1142, y: 2960, w: 50, h: 28, tinggi: 380, warna: '#3f5a4a' },
      { x: 1110, y: 1062, w: 115, h: 55, tinggi: 90, warna: '#7a8a6a' }, { x: 1100, y: 2130, w: 135, h: 55, tinggi: 90, warna: '#7a8a6a' },   // planters
      { x: 1122, y: 3410, w: 138, h: 55, tinggi: 90, warna: '#7a8a6a' }, { x: 1440, y: 560, w: 60, h: 45, tinggi: 90, warna: '#7a8a6a' },
      { label: 'Angkringan', x: 110, y: 2700, w: 340, h: 134, tinggi: 150, warna: '#9b6b43', atap: '#5b4a3a' },
      { label: 'Monumen Serangan Umum 1 Maret', x: 780, y: 4060, w: 120, h: 60, tinggi: 280, bentuk: 'patung', warna: '#8d8a7a', tembus: true },
    ],
    spots: [
      { id: 'tugu', name: 'Papan Jalan Malioboro', verb: 'Foto', x: 560, y: 70, w: 200, h: 80,
        lines: ['Wajib foto sama papan namanya dulu! Resmi udah ke Malioboro hehe.'] },
      { id: 'teras', name: 'Teras Malioboro', verb: 'Lihat', x: 300, y: 820, w: 60, h: 260,
        lines: ['Pedagangnya sekarang rapi di Teras Malioboro, batik sama kaosnya banyak kali.', 'Lihat-lihat dulu, jangan kalap yaa Zila hehe.'] },
      { id: 'andong', name: 'Andong', verb: 'Lihat', x: 540, y: 1420, w: 65, h: 70,
        lines: ['Kudanya lucu, pakai topi kecil.. Bapak kusirnya senyum terus.', 'Naik andong nanti yaa, rutenya lagi disiapin.'] },
      { id: 'angkringan', name: 'Angkringan', verb: 'Mampir', x: 450, y: 2660, w: 60, h: 120,
        lines: ['Bu, wedang jahenya satu yaa.. dingin-dingin enak.', 'Nasi kucingnya kecil-kecil tapi bikin nagih hehe.'] },
      // the painted bench by the market faces south-west: the seated pose 'down' fits it (the east-sidewalk bench is
      // seen from the side, no pose for that, so it is only an obstacle)
      { id: 'bangku', name: 'Bangku depan pasar', verb: DUDUK_VERB, x: 1482, y: 2125, w: 128, h: 100, opsional: true,
        act: DUDUK(1532, 2240, 42, ['Duduk bentar di sini.. lihat orang keluar masuk pasar, rame kali.', 'Kakiku istirahat dulu yaa, habis itu lanjut jalan hehe.']) },
      { id: 'vredeburg', name: 'Benteng Vredeburg', verb: 'Lihat', x: 1440, y: 2760, w: 60, h: 300,
        lines: ['Bentengnya tua kali, putih-putih gitu. Dari luar aja udah kerasa sejarahnya.'] },
      { id: 'titiknol', name: 'Titik Nol Kilometer', verb: 'Lihat', x: 700, y: 4172, w: 280, h: 50,
        lines: ['Ini Titik Nol Jogja.. ramai kali, ada yang main gelembung sabun juga.', 'Kalau malam lampunya cantik, sayang kalau nggak duduk sebentar.'] },
    ],
    exits: [
      { id: 'pasar', name: 'Pasar Beringharjo', verb: 'Masuk', x: 1300, y: 2236, w: 180, h: 50, to: 'jogja-beringharjo', entry: 'pintu', via: 'masuk' },
      { id: 'stasiun', name: 'Stasiun Tugu · atlas Jogja', verb: 'Pergi', x: 1150, y: 60, w: 300, h: 80, to: 'atlas', via: 'jalan' },
      // Wave 4: the Borobudur side trip (Magelang) leaves from the north end of the west pavement
      { id: 'borobudur', name: 'Bus wisata ke Borobudur', verb: 'Pergi', x: 300, y: 160, w: 300, h: 50, to: 'jogja-borobudur', entry: 'parkir' },
      { id: 'keraton', name: 'Arah Keraton', verb: 'Pergi', x: 1300, y: 4100, w: 180, h: 120, to: 'jogja-keraton', entry: 'utara', via: 'andong' },
    ],
    entries: { utara: { x: 450, y: 260, dir: 'down' }, pasar: { x: 1390, y: 2320, dir: 'down' }, selatan: { x: 1390, y: 4000, dir: 'up' } },
    npcs: [
      { id: 'kusir', name: 'Pak Kusir', warna: '#7a6a55', route: [[570, 1460], [570, 1460]], speed: 1,
        lines: ['Andong, Mbak? Keliling sampai Keraton.', 'Kudanya namanya Mawar, jinak kok.'] },
      { id: 'pejalan', name: 'Pejalan kaki', warna: '#9db3c9', route: [[1300, 300], [1300, 1470], [1260, 1500], [1260, 2100], [1300, 2400], [1300, 3800]], speed: 55,
        lines: ['Mau ke Beringharjo? Pintunya di sebelah kanan, sebelum benteng.'] },
      { id: 'pelajar', name: 'Pelajar', warna: '#c9a96d', route: [[540, 3780], [540, 1440]], speed: 50,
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
    walk: [[105, 268, 1390, 832], [680, 1090, 240, 100]],   // master #190: back wall to y 262, front wall from 1100, door gap
    solids: [[612, 1070, 50, 40], [937, 1070, 50, 40]],      // the door pillars
    props: [
      { label: 'Batik tulis', x: 180, y: 330, w: 385, h: 72, tinggi: 160, warna: '#7a4b6e' },
      { label: 'Batik cap', x: 180, y: 556, w: 393, h: 72, tinggi: 160, warna: '#5a4b7e' },
      { label: 'Kain & kaos', x: 182, y: 796, w: 391, h: 72, tinggi: 160, warna: '#4b6e7a' },
      { label: 'Jamu', x: 1036, y: 330, w: 398, h: 72, tinggi: 150, warna: '#8a9a4b' },
      { label: 'Jajanan pasar', x: 1036, y: 556, w: 396, h: 72, tinggi: 150, warna: '#c9944b' },
      { label: 'Bakpia', x: 1032, y: 796, w: 400, h: 72, tinggi: 150, warna: '#c9a36b' },
    ],
    spots: [
      { id: 'batik', name: 'Lorong batik', verb: 'Lihat', x: 200, y: 404, w: 340, h: 60,
        lines: ['Motifnya halus kali.. ini parang, ini kawung, kata ibunya.', 'Mau satu buat Mama.. nanti yaa, lihat dulu hehe.'] },
      { id: 'jamu', name: 'Kedai jamu', verb: 'Mampir', x: 1060, y: 404, w: 340, h: 60,
        lines: ['Kunyit asam satu yaa, Bu.. seger, asem, manis.', 'Badan rasanya langsung enteng hehe.'] },
      { id: 'jajanan', name: 'Jajanan pasar', verb: 'Lihat', x: 1060, y: 630, w: 340, h: 60,
        lines: ['Ada klepon, lupis, getuk.. warnanya cantik-cantik.'] },
      { id: 'bakpia', name: 'Kios bakpia', verb: 'Lihat', x: 1060, y: 870, w: 340, h: 60,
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
    lajur: [[0, 0, 3200, 480]],         // water: boats only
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
    // master #199: beach, jetty, the sand path in front of the kiosks, the lawns and paths down to the homestays. In the 3/4
    // painting the strip between the shore and a kiosk front (and above a homestay porch) is the ROOF of that building, so
    // it is solid: nobody may walk or stand there (an NPC behind a kiosk showed above its roof, #199 review).
    walk: [[150, 495, 2900, 335], [1515, 180, 135, 340], [150, 820, 2900, 920]],
    solids: [[575, 1540, 575, 125], [1780, 1540, 530, 120],   // homestay bodies and porches (bases 1667 / 1662)
      [555, 1278, 600, 262], [1778, 1278, 530, 262],          // homestay roofs
      [545, 495, 460, 280], [1040, 495, 420, 280], [1790, 495, 435, 280],   // kiosk roofs back to the shore
      [2510, 600, 215, 55]],                                  // swing frame
    props: [
      { label: 'Kedai Kak Nur', x: 560, y: 775, w: 430, h: 72, tinggi: 200, warna: '#d8a46a', atap: '#6b4a2b', pintu: 160 },
      { label: 'Sewa snorkel', x: 1055, y: 775, w: 390, h: 70, tinggi: 180, warna: '#7ab0c0', atap: '#2f6a7a', pintu: 130 },
      { label: 'Kedai rujak', x: 1795, y: 775, w: 420, h: 72, tinggi: 190, warna: '#e0b07a', atap: '#6b4a2b', pintu: 150 },
      { label: 'Ayunan', x: 2500, y: 655, w: 225, h: 35, tinggi: 120, warna: '#9a7a52' },
      { x: 250, y: 660, w: 40, h: 30, tinggi: 260, warna: '#8a6a4a' }, { x: 2335, y: 660, w: 35, h: 30, tinggi: 260, warna: '#8a6a4a' },   // beach posts
      { x: 2885, y: 660, w: 35, h: 30, tinggi: 260, warna: '#8a6a4a' },
      { x: 755, y: 1225, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f8a4e' }, { x: 1345, y: 1275, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f8a4e' },   // palms
      { x: 2380, y: 1275, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f8a4e' }, { x: 2780, y: 1255, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f8a4e' },
    ],
    spots: [
      { id: 'pantai', name: 'Bibir pantai', verb: 'Lihat', x: 180, y: 500, w: 340, h: 40,
        lines: ['Airnya bening kali.. ikannya kelihatan dari sini!', 'Pulau Rubiah dekat kali, kayak bisa direnangin hehe. Nggak deh, naik perahu aja.'] },
      { id: 'kedai', name: 'Kedai Kak Nur', verb: 'Mampir', x: 620, y: 850, w: 320, h: 50,
        lines: ['Kak, es jeruknya satu yaa.. panasnya Sabang nggak main-main.', 'Duduk sini sambil lihat laut, nikmat kali.'] },
      { id: 'snorkel', name: 'Sewa snorkel', verb: 'Lihat', x: 1110, y: 848, w: 290, h: 50,
        lines: ['Ada masker, fin, sama pelampung. Snorkelingnya nanti di Rubiah, pakai pemandu yaa.'] },
      { id: 'rujak', name: 'Kedai rujak', verb: 'Mampir', x: 1850, y: 850, w: 320, h: 50,
        lines: ['Rujaknya pedas manis.. aduh, enak tapi lidahku kebakar hehe.'] },
      { id: 'ayunan', name: 'Ayunan pantai', verb: 'Main', x: 2530, y: 692, w: 170, h: 45,
        lines: ['Ayunan di pinggir laut! Anginnya sepoi-sepoi.. betah kali di sini.'] },
      { id: 'homestay', name: 'Homestay', verb: 'Lihat', x: 760, y: 1668, w: 200, h: 50,
        lines: ['Kamarnya langsung lihat laut.. bangun tidur dengar ombak. Mimpi kali hehe.'] },
      { id: 'lereng', name: 'Pemandangan lereng', verb: 'Lihat', x: 2520, y: 1640, w: 200, h: 80, opsional: true,
        lines: ['Dari atas sini lautnya kelihatan dua warna, hijau sama biru tua.'] },
    ],
    exits: [
      { id: 'rubiah', name: 'Perahu ke Rubiah', verb: 'Naik', x: 1500, y: 180, w: 140, h: 70, to: 'sabang-rubiah', entry: 'dermaga', via: 'perahu' },
      { id: 'km0', name: 'Arah Kilometer Nol', verb: 'Pergi', x: 2850, y: 900, w: 200, h: 200, to: 'sabang-km0', entry: 'parkir', via: 'motor' },
      { id: 'ojek', name: 'Pangkalan ojek · atlas Sabang', verb: 'Pergi', x: 150, y: 900, w: 160, h: 200, to: 'atlas', via: 'motor' },
    ],
    entries: { jalan: { x: 320, y: 1000, dir: 'right' }, dermaga: { x: 1580, y: 420, dir: 'down' }, timur: { x: 2780, y: 1000, dir: 'left' } },
    npcs: [
      { id: 'perahu', name: 'Bang Perahu', warna: '#5f7f9a', route: [[1585, 560], [1585, 600]], speed: 10,
        lines: ['Ke Rubiah, Dek? Perahu kaca juga ada, bisa lihat karang dari atas.', 'Sepuluh menit aja nyeberangnya.'] },
      { id: 'anak', name: 'Anak pantai', warna: '#d9a25f', route: [[2250, 560], [2950, 560], [2950, 760], [2250, 760]], speed: 70,
        lines: ['Kak, tadi aku lihat penyu di dekat dermaga!'] },
      { id: 'tamu', name: 'Tamu homestay', warna: '#b58fc9', route: [[1660, 1250], [1660, 1700], [2600, 1700]], speed: 40,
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
    walk: [[1700, 400, 700, 510], [100, 900, 2600, 250], [100, 1140, 900, 565]],
    solids: [],
    props: [
      { label: 'Warung teh', x: 100, y: 820, w: 461, h: 90, tinggi: 200, warna: '#c79a6a', atap: '#5b3a2a', pintu: 160 },
      { label: 'Homestay', x: 580, y: 820, w: 515, h: 90, tinggi: 260, warna: '#e3d3bb', atap: '#7a3e2a', pintu: 190 },
      { label: 'Homestay', x: 1105, y: 820, w: 480, h: 90, tinggi: 260, warna: '#d8c9b4', atap: '#3e5a6a', pintu: 190 },
      { label: 'Toko jaket & syal', x: 2400, y: 820, w: 370, h: 95, tinggi: 200, warna: '#b56a5a', atap: '#4a2a2a', pintu: 125 },
      { label: 'Jeep', x: 225, y: 1430, w: 330, h: 70, tinggi: 120, warna: '#4f6a4a' },      // master #193 jeep-1 (base 1504)
      { label: 'Jeep', x: 640, y: 1590, w: 370, h: 75, tinggi: 120, warna: '#6a4a3a' },      // jeep-2 (base 1668)
      { x: 1620, y: 860, w: 40, h: 40, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },   // the lamp post by the path
      { x: 2420, y: 600, w: 40, h: 30, tinggi: 260, bentuk: 'pohon', warna: '#4f6a4a' },
    ],
    spots: [
      { id: 'warung', name: 'Warung teh', verb: 'Mampir', x: 240, y: 912, w: 320, h: 50, adegan: TEH_MANIS,
        lines: ['Bu, teh manis anget satu yaa.. dinginnya nembus jaket.', 'Tangan dipeluk gelas dulu, hehe enak kali.'] },
      { id: 'homestay', name: 'Homestay', verb: 'Lihat', x: 650, y: 912, w: 380, h: 50,
        lines: ['Kamarnya sederhana tapi selimutnya tebal. Tidur cepat, jam tiga udah bangun!'] },
      { id: 'jaket', name: 'Toko jaket & syal', verb: 'Lihat', x: 2440, y: 917, w: 280, h: 50,
        lines: ['Syal rajut, kupluk, sarung tangan.. di sini dingin beneran, jangan sok kuat yaa Zila.'] },
      { id: 'kaldera', name: 'Pandangan kaldera', verb: 'Lihat', x: 1920, y: 410, w: 460, h: 60,
        lines: ['Ya Allah luasnya.. lautan pasirnya kayak nggak ada ujung.', 'Gunung Bromo berasap pelan di sana. Merinding, cantik kali.'] },
      { id: 'jeep', name: 'Pangkalan jeep', verb: 'Lihat', x: 250, y: 1505, w: 280, h: 50,
        lines: ['Jeepnya berjejer, berangkat jam tiga pagi ke Penanjakan.'] },
    ],
    exits: [
      { id: 'penanjakan', name: 'Jeep ke Penanjakan', verb: 'Naik', x: 650, y: 1664, w: 340, h: 40, to: 'bromo-penanjakan', entry: 'parkir', via: 'jeep' },
      { id: 'pasir', name: 'Turun ke Lautan Pasir', verb: 'Pergi', x: 1710, y: 420, w: 110, h: 120, to: 'bromo-lautan-pasir', entry: 'jeep', via: 'jeep' },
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
    // master #201: deck inside the railing (y 490-1010), the central path down to the head of the stairs, the stairs
    // between their balustrades, the lower landing on both sides, the full-width steps and the jeep park. The stair
    // balustrades now start at y 1336: between y 1190 and 1336 (146 u each side) the paving of the stair head runs
    // level into the warung terrace (west) and the bench terrace (east).
    walk: [[140, 490, 1720, 520], [840, 1000, 320, 150], [905, 1140, 195, 700], [120, 1400, 740, 380], [1150, 1400, 730, 380],
      [120, 1770, 1760, 90], [120, 1850, 1760, 450],
      [390, 1275, 530, 53], [820, 1190, 100, 146], [1080, 1190, 470, 145]],   // the two openings and the terraces (#201)
    solids: [[857, 1336, 48, 504], [1100, 1336, 48, 504]],   // stair balustrades below the openings
    props: [
      { label: 'Warung Bu Rini', x: 340, y: 1040, w: 481, h: 234, tinggi: 170, warna: '#b98a5a', atap: '#5b3a2a' },
      { label: 'Bangku', x: 1274, y: 1190, w: 180, h: 48, tinggi: 28, warna: '#6d5845' },
      { label: 'Teropong', x: 1310, y: 668, w: 82, h: 34, tinggi: 200, warna: '#6a6a5a' },
      { label: 'Papan informasi', x: 560, y: 680, w: 245, h: 34, tinggi: 140, warna: '#7a5a3a' },
      { label: 'Bangku', x: 300, y: 790, w: 212, h: 45, tinggi: 28, warna: '#6d5845' },
      { label: 'Bangku', x: 1405, y: 930, w: 226, h: 45, tinggi: 28, warna: '#6d5845' },
      { x: 180, y: 975, w: 80, h: 40, tinggi: 80, warna: '#8a5a3a' }, { x: 1740, y: 975, w: 90, h: 40, tinggi: 80, warna: '#8a5a3a' },
      { x: 240, y: 495, w: 70, h: 40, tinggi: 80, warna: '#8a5a3a' }, { x: 1476, y: 495, w: 70, h: 40, tinggi: 80, warna: '#8a5a3a' },
      { label: 'Jeep', x: 345, y: 2045, w: 322, h: 58, tinggi: 120, warna: '#4f6a4a' },
      { label: 'Jeep', x: 1265, y: 2045, w: 332, h: 58, tinggi: 120, warna: '#6a3a3a' },
      { x: 270, y: 1640, w: 45, h: 30, tinggi: 240, warna: '#4a4a3a' }, { x: 1665, y: 1620, w: 45, h: 30, tinggi: 240, warna: '#4a4a3a' },
    ],
    spots: [
      { id: 'sunrise', name: 'Pagar dek · sunrise', verb: 'Lihat', x: 600, y: 470, w: 800, h: 50,
        lines: ['Langitnya mulai oranye.. awannya kayak lautan kapas.', 'Itu Bromo berasap, Batok di sampingnya, Semeru paling jauh. Masya Allah..'] },
      { id: 'foto', name: 'Titik foto', verb: 'Foto', x: 1560, y: 500, w: 160, h: 70,
        lines: ['Satu foto pakai latar gunung.. senyum walau giginya gemeletuk hehe.'] },
      { id: 'warung', name: 'Warung Bu Rini', verb: 'Mampir', x: 420, y: 1275, w: 330, h: 50, adegan: TEH_MANIS,
        lines: ['Bu Rini: Pagi, Nak. Teh manis anget dulu?', 'Iyaa Bu, satu yaa.. tanganku beku kali hehe.'] },
      { id: 'bangku', name: 'Bangku dek', verb: DUDUK_VERB, x: 1405, y: 930, w: 226, h: 45, opsional: true,
        act: DUDUK(1518, 990, 72, ['Duduk sebentar, napas dulu.. tangganya lumayan bikin ngos-ngosan.']) },
      { id: 'bangku-teras', name: 'Bangku teras', verb: DUDUK_VERB, x: 1274, y: 1190, w: 180, h: 48,
        act: DUDUK(1364, 1254, 46, ['Dari teras ini awannya kelihatan turun pelan-pelan.. adem kali.', 'Habis ini balik ke dek lagi yaa, mataharinya hampir naik.']) },
      { id: 'tangga', name: 'Tangga', verb: 'Lihat', x: 905, y: 1500, w: 195, h: 80, opsional: true,
        lines: ['Pelan-pelan aja, gelap dan licin. Senternya dinyalain.'] },
    ],
    exits: [
      { id: 'pulang', name: 'Jeep ke Cemoro Lawang', verb: 'Naik', x: 800, y: 2210, w: 400, h: 90, to: 'bromo-cemoro-lawang', entry: 'jeep', via: 'jeep' },
    ],
    entries: { parkir: { x: 1000, y: 2000, dir: 'up' } },
    npcs: [
      { id: 'fotografer', name: 'Fotografer', warna: '#4a5a7a', route: [[400, 520], [900, 520]], speed: 25,
        lines: ['Tunggu lima menit lagi, Mbak, mataharinya muncul dari kiri.'] },
      { id: 'pendaki', name: 'Rombongan', warna: '#9a6a4a', route: [[1000, 1880], [1000, 1250], [1000, 900]], speed: 45,
        lines: ['Ayo, Kak, sedikit lagi sampai dek!'] },
    ],
  },
};
