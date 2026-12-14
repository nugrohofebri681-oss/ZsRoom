/* ZsRoom · Sprint 2 wave-1 NPCs: who lives in the zones (issue #183). Contract: docs/sprint2/KONTRAK_NPC.md.
 * Three tables, read by the shared NPC system kota/npc.js (ZNpc) through dunia/dunia.js; interiors add their own
 * rupa (kota/data/mixue-npc.js):
 *   ZDUNIA_RUPA       the shared character library (one master atlas per rupa, reused across zones; art from Codex,
 *                     generated into dunia/data/seni-npc.js by tools/dunia/pasang_npc.py, approved:false until the owner)
 *   ZDUNIA_PERAN      per zone, extra fields for the 18 named NPCs of zona-wave1.js (rupa, standing pose, facing)
 *   ZDUNIA_KERAMAIAN  per zone, the ambient crowd: `titik` = people at a designated point (watching, sitting, browsing,
 *                     working) and `area` = walkers that wander inside a rect (routes generated once per zone from a
 *                     seeded random, kept on walkable floor, never stopping on exits, entries or interaction spots)
 * Population is the first proposal of #183 (named + ambient): GWK 20, Malioboro 24, Beringharjo 13, Iboih 11,
 * Penanjakan 10, Cemoro Lawang 10; tune after the A05 test with real art. `lama` = index in the legacy sheet
 * assets/bersama/sprite-npc.webp (pixel chibi, front pose only), shown standing still in player mode until real art.
 */
const ZDUNIA_RUPA = {
  // pilot GWK (#183): guide, souvenir seller, adult tourist, staff/security
  // (#184 r2 art, art/npc/<rupa>: heights as in the package metadata)
  'bali-pemandu':   { peran: 'Pemandu Bali: udeng, kemeja putih, rompi teal, papan nama', tinggi: 100, lama: 1 },
  'bali-pedagang':  { peran: 'Pedagang suvenir Bali: rambut beruban, kebaya, kamen; pose kerja = menata kain', tinggi: 94, lama: 2 },
  'wisatawan-a':    { peran: 'Wisatawan muda: topi bundar, kemeja, celana pendek, ransel; pose duduk', tinggi: 98, lama: 0 },
  'petugas':        { peran: 'Petugas / satpam: seragam zaitun-krem, topi', tinggi: 102, lama: 1 },
  // shared crowd library
  'wisatawan-b':    { peran: 'Wisatawan muda: ransel, kaos, sneakers', tinggi: 100, lama: 1 },
  'wisatawan-c':    { peran: 'Wisatawan berhijab: tunik, tas kecil', tinggi: 95, lama: 0 },
  'keluarga-ayah':  { peran: 'Ayah: kemeja batik santai', tinggi: 104, lama: 1 },
  'keluarga-ibu':   { peran: 'Ibu: gamis/kerudung, tas', tinggi: 96, lama: 0 },
  'anak':           { peran: 'Anak 7–9 tahun: kaos, topi', tinggi: 70, lama: 0 },
  'lansia':         { peran: 'Lansia: kemeja/kebaya, tongkat opsional, jalan pelan', tinggi: 92, lama: 1 },
  'pedagang':       { peran: 'Pedagang umum: celemek, handuk di bahu', tinggi: 96, lama: 2 },
  // regional
  'bali-penari':    { peran: 'Penari Legong: kostum prada emas, gelungan; pose kerja = menari', tinggi: 96, lama: 2 },
  'jogja-kusir':    { peran: 'Kusir andong: blangkon, surjan lurik', tinggi: 100, lama: 1 },
  'jogja-pedagang': { peran: 'Pedagang batik / jamu Jogja: kebaya, jarik, sanggul', tinggi: 94, lama: 2 },
  'jogja-pelajar':  { peran: 'Pelajar / mahasiswa: kemeja, ransel', tinggi: 100, lama: 1 },
  'sabang-nelayan': { peran: 'Nelayan / tukang perahu Iboih: kaos, peci/caping, sarung digulung', tinggi: 100, lama: 1 },
  'sabang-pedagang':{ peran: 'Pemilik kedai / sewa snorkel Iboih: kerudung, kaos lengan panjang', tinggi: 95, lama: 2 },
  'bromo-sopir':    { peran: 'Sopir jeep Tengger: jaket tebal, sarung diselempang, kupluk', tinggi: 102, lama: 1 },
  'bromo-warga':    { peran: 'Warga Tengger: sarung diselempang, kupluk', tinggi: 98, lama: 1 },
  'wisatawan-dingin':{ peran: 'Wisatawan berpakaian hangat: jaket, syal, kupluk, senter kepala', tinggi: 98, lama: 0 },
};

const ZDUNIA_PERAN = {
  'bali-gwk': {
    pemandu: { rupa: 'bali-pemandu' }, penari: { rupa: 'bali-penari', diam: true, pose: 'kerja', hadap: 'down' },
    pedagang: { rupa: 'bali-pedagang', diam: true, pose: 'kerja', hadap: 'down' }, wisatawan: { rupa: 'wisatawan-a' },
    keluarga: { rupa: 'keluarga-ibu' }, fotografer: { rupa: 'wisatawan-b' }, satpam: { rupa: 'petugas' },
  },
  'jogja-malioboro': { kusir: { rupa: 'jogja-kusir', diam: true, hadap: 'right' }, pejalan: { rupa: 'wisatawan-c' }, pelajar: { rupa: 'jogja-pelajar' } },
  'jogja-beringharjo': { ibu: { rupa: 'jogja-pedagang' } },
  'sabang-iboih': { perahu: { rupa: 'sabang-nelayan', diam: true, hadap: 'down' }, anak: { rupa: 'anak' }, tamu: { rupa: 'wisatawan-b' } },
  'bromo-penanjakan': { fotografer: { rupa: 'wisatawan-dingin' }, pendaki: { rupa: 'wisatawan-b' } },
  'bromo-cemoro-lawang': { sopir: { rupa: 'bromo-sopir' }, warga: { rupa: 'bromo-warga' } },
};

const TURIS = ['wisatawan-a', 'wisatawan-b', 'wisatawan-c', 'keluarga-ayah', 'keluarga-ibu', 'anak', 'lansia'];
const ZDUNIA_KERAMAIAN = {
  'bali-gwk': [
    { titik: [[1390, 2575, 'up'], [1560, 2590, 'up'], [1750, 2570, 'up']], rupa: ['wisatawan-c', 'keluarga-ayah', 'anak'] },   // watching the dance
    { titik: [[2545, 2665, 'right', 'duduk'], [2690, 2640, 'left', 'duduk']], rupa: ['wisatawan-b', 'lansia'] },              // at the kedai tables
    { area: [760, 2600, 1900, 160], n: 2, rupa: TURIS, kecepatan: [42, 60] },                                                // Street Theatre
    { area: [1300, 2880, 800, 120], n: 1, rupa: TURIS, kecepatan: [45, 60] },                                                // arrival
    { area: [760, 1320, 1880, 140], n: 2, rupa: TURIS, kecepatan: [38, 55] },                                                // Lotus lawn
    { titik: [[1250, 470, 'up'], [2150, 480, 'up']], rupa: ['wisatawan-a', 'keluarga-ibu'] },                               // looking up at the monument
    { titik: [[2780, 1260, 'up']], rupa: ['wisatawan-b'] },                                                                  // Plaza Garuda
  ],
  'jogja-malioboro': [
    { area: [330, 300, 340, 3500], n: 5, rupa: TURIS.concat('jogja-pelajar'), kecepatan: [45, 65] },                         // west sidewalk
    { area: [1130, 300, 340, 3500], n: 5, rupa: TURIS.concat('jogja-pelajar'), kecepatan: [45, 65] },                        // east sidewalk
    { titik: [[585, 2580, 'left', 'duduk'], [590, 2730, 'left', 'duduk']], rupa: ['jogja-pelajar', 'keluarga-ayah'] },        // angkringan
    { titik: [[400, 1150, 'left'], [430, 2000, 'left'], [1460, 1100, 'right'], [1460, 3300, 'right']], rupa: ['wisatawan-c', 'keluarga-ibu', 'wisatawan-a', 'lansia'] },  // browsing shop fronts
    { area: [400, 3950, 1000, 230], n: 2, rupa: TURIS, kecepatan: [40, 55] },                                               // Titik Nol
    { titik: [[1150, 4000, 'left']], rupa: ['pedagang'] },                                                                   // street vendor
  ],
  'jogja-beringharjo': [
    { titik: [[390, 295, 'down', 'kerja'], [390, 555, 'down', 'kerja'], [390, 815, 'down', 'kerja'], [1210, 295, 'down', 'kerja'], [1210, 555, 'down', 'kerja'], [1210, 815, 'down', 'kerja']],
      rupa: ['jogja-pedagang', 'pedagang', 'jogja-pedagang', 'pedagang', 'jogja-pedagang', 'pedagang'] },                    // sellers behind the counters
    { titik: [[180, 450, 'up'], [1440, 700, 'left']], rupa: ['keluarga-ibu', 'wisatawan-c'] },                                // browsing
    { area: [620, 200, 360, 860], n: 3, rupa: TURIS, kecepatan: [35, 50] },                                                 // the aisle
  ],
  'sabang-iboih': [
    { titik: [[330, 640, 'up', 'duduk'], [1380, 650, 'up', 'duduk']], rupa: ['wisatawan-a', 'wisatawan-b'] },                 // on the sand, facing the sea
    { area: [200, 540, 1250, 240], n: 2, rupa: TURIS, kecepatan: [40, 55] },
    { area: [1700, 540, 1300, 240], n: 1, rupa: TURIS, kecepatan: [40, 55] },
    { titik: [[1470, 870, 'left']], rupa: ['sabang-pedagang'] },                                                            // snorkel rental, outside
    { area: [420, 1520, 2200, 110], n: 2, rupa: TURIS, kecepatan: [35, 50] },                                               // homestay path
  ],
  'bromo-penanjakan': [
    { titik: [[380, 430, 'up'], [480, 420, 'up'], [1660, 440, 'up'], [1560, 600, 'up'], [660, 600, 'up'], [1300, 600, 'up']],
      rupa: ['wisatawan-dingin', 'keluarga-ayah', 'wisatawan-c', 'wisatawan-dingin', 'lansia', 'wisatawan-a'] },             // sunrise watchers
    { area: [420, 620, 1160, 320], n: 2, rupa: ['wisatawan-dingin', 'wisatawan-b', 'keluarga-ibu'], kecepatan: [35, 50] },
  ],
  'bromo-cemoro-lawang': [
    { area: [200, 960, 2300, 150], n: 3, rupa: ['bromo-warga', 'wisatawan-dingin', 'wisatawan-b', 'keluarga-ibu'], kecepatan: [35, 55] },
    { area: [150, 1450, 700, 120], n: 1, rupa: ['bromo-sopir', 'wisatawan-dingin'], kecepatan: [35, 45] },
    { titik: [[180, 960, 'right', 'duduk'], [1900, 600, 'up'], [2385, 600, 'up'], [2380, 960, 'up']], rupa: ['bromo-warga', 'wisatawan-dingin', 'wisatawan-c', 'wisatawan-a'] },
  ],
};
