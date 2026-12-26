/* ZsRoom · Sprint 2 wave-2 NPCs (Wave 2 Regional Expansion). Same tables and system as npc-wave1.js (ZNpc via
 * dunia/dunia.js, contract docs/sprint2/KONTRAK_NPC.md): this file only ADDS entries. The 27 existing designs (20 regional
 * + 7 Mixue/Aceh) are reused first; new rupa only for local roles that did not exist yet (KONTRAK_NPC.md §9). Until
 * Codex's art is integrated a new rupa falls back to the legacy standing sheet (`lama`) in player mode, like wave 1.
 * Population (named + ambient): Sanur 12, Uluwatu 17, Pandawa 11, Keraton 13, Prambanan 12, Rubiah 10, KM0 9,
 * Lautan Pasir 10 = 94; tune after the A05 test with real art.
 */
Object.assign(ZDUNIA_RUPA, {
  // Bali
  'bali-kecak':       { peran: 'Penari Kecak: bertelanjang dada, kain poleng kotak hitam-putih, bunga di telinga; pose kerja = duduk bersila, tangan terangkat bergetar ("cak")', tinggi: 98, lama: 1 },
  'bali-kecak-b':     { peran: 'Penari Kecak varian B: lebih tua, berkumis, badan lebih berisi; kain poleng sama, udeng putih; pose kerja sama dengan bali-kecak', tinggi: 96, lama: 1 },
  'bali-kecak-c':     { peran: 'Penari Kecak varian C: remaja kurus, rambut diikat, bunga kamboja kuning; kain poleng sama; pose kerja sama dengan bali-kecak', tinggi: 94, lama: 1 },
  'bali-peselancar':  { peran: 'Peselancar / penyewa kayak Bali: rash guard, celana papan, kulit terbakar matahari; pose bawa = papan/dayung', tinggi: 100, lama: 1 },
  'bali-nelayan':     { peran: 'Nelayan jukung / petani rumput laut Bali: caping atau udeng, kaos, kamen digulung; pose kerja = menata jaring / rumput laut', tinggi: 98, lama: 1 },
  'wisatawan-pantai': { peran: 'Wisatawan pantai: topi pantai, kemeja pantai longgar, celana selutut, sandal, tas jaring', tinggi: 97, lama: 0 },
  // Jogja
  'jogja-abdi-dalem': { peran: 'Abdi dalem keraton: surjan / peranakan biru, blangkon, jarik, tanpa alas kaki; jalan pelan dan tenang', tinggi: 100, lama: 1 },
  'jogja-pengrawit':  { peran: 'Pengrawit (penabuh gamelan): beskap/surjan, blangkon; pose kerja = duduk bersila menabuh (boleh tanpa jalan)', tinggi: 98, lama: 1 },
  'jogja-pengrawit-b': { peran: 'Pengrawit varian B: lebih tua, beruban, surjan lurik coklat (bukan beskap), blangkon; pose kerja = duduk bersila menabuh', tinggi: 96, lama: 1 },
  'jogja-penari':     { peran: 'Penari klasik Jawa (Ramayana): kemben dan jarik prada, sampur, sanggul/irah-irahan sederhana; pose kerja = menari halus', tinggi: 96, lama: 2 },
  'jogja-pemandu':    { peran: 'Pemandu candi/keraton Jogja: kemeja batik, kartu identitas, topi lebar, map kecil', tinggi: 100, lama: 1 },
  // Sabang
  'sabang-pemandu-snorkel': { peran: 'Pemandu snorkel Sabang: rash guard lengan panjang, celana selam, masker di dahi, peluit', tinggi: 100, lama: 1 },
  'wisatawan-snorkel':      { peran: 'Wisatawan snorkeling berhijab: hijab sport, baju renang muslimah, pelampung oranye, masker di tangan', tinggi: 95, lama: 0 },
  // Bromo
  'bromo-penyewa-kuda':     { peran: 'Penyewa kuda Tengger: sarung diselempang, kupluk, sepatu bot, tali kuda di tangan (kuda = aktor kendaraan terpisah)', tinggi: 100, lama: 1 },
  // vehicles (KONTRAK_KENDARAAN.md, #216-#218, #221-#223): separate actors on the same renderer, no legacy sheet (lama),
  // so they are never drawn in player mode until approved; never solid for Zila
  'becak':  { peran: 'Becak dengan pengayuh (kendaraan)', tinggi: 103, kendaraan: true },
  'andong': { peran: 'Andong: kuda, kereta dan kusir (kendaraan)', tinggi: 145, kendaraan: true },
  'jeep':   { peran: 'Jeep 4x4 Tengger dengan sopir (kendaraan)', tinggi: 122, kendaraan: true },
  'perahu': { peran: 'Perahu kayu Sabang dengan tukang perahu (kendaraan, di air)', tinggi: 125, kendaraan: true },
  'jukung': { peran: 'Jukung Bali bercadik (kendaraan, di pasir/air dangkal)', tinggi: 70, kendaraan: true },
  'kuda':   { peran: 'Kuda tunggang Tengger (kendaraan)', tinggi: 105, kendaraan: true },
});

Object.assign(ZDUNIA_PERAN, {
  'bali-sanur': { layangan: { rupa: 'bali-pedagang' }, nelayan: { rupa: 'bali-nelayan' }, sepeda: { rupa: 'bali-peselancar' } },
  'bali-uluwatu': { petugas: { rupa: 'bali-pedagang' }, pemandu: { rupa: 'bali-pemandu' } },
  'bali-pandawa': { kayak: { rupa: 'bali-peselancar' }, petani: { rupa: 'bali-nelayan' } },
  'jogja-keraton': { abdi: { rupa: 'jogja-abdi-dalem' }, pembatik: { rupa: 'jogja-pedagang' }, pemandu: { rupa: 'jogja-pemandu' } },
  'jogja-prambanan': { pemandu: { rupa: 'jogja-pemandu' }, petugas: { rupa: 'petugas' }, penari: { rupa: 'jogja-penari' } },
  'sabang-rubiah': { perahu: { rupa: 'sabang-nelayan' }, pemandu: { rupa: 'sabang-pemandu-snorkel' }, 'kak-nur': { rupa: 'sabang-pedagang' } },
  'sabang-km0': { petugas: { rupa: 'petugas' }, fotografer: { rupa: 'aceh-pemuda' } },
  'bromo-lautan-pasir': { sopir: { rupa: 'bromo-sopir' }, kuda: { rupa: 'bromo-penyewa-kuda' } },
});

const PANTAI = ['wisatawan-pantai', 'wisatawan-c', 'keluarga-ayah', 'anak', 'wisatawan-a', 'keluarga-ibu'];
// the Kecak ring: dancers seated around the torch in the middle of the sand arena, each facing the fire
const KECAK = [[2240, 625, 'right'], [2270, 560, 'down'], [2350, 535, 'down'], [2430, 545, 'down'], [2500, 585, 'left'],
  [2520, 660, 'left'], [2470, 720, 'up'], [2380, 735, 'up'], [2290, 715, 'up']].map(([x, y, h]) => [x, y, h, 'kerja']);
Object.assign(ZDUNIA_KERAMAIAN, {
  'bali-sanur': [                                                                                                   // S02 screen (#206 revision)
    { titik: [[450, 560, 'up'], [1200, 580, 'up']], rupa: ['lansia', 'keluarga-ibu'] },                                     // watching the sunrise
    { area: [100, 640, 1300, 220], n: 3, rupa: PANTAI.concat('lansia'), kecepatan: [45, 65] },                             // promenade walkers / joggers
    { area: [260, 560, 640, 36], n: 1, rupa: PANTAI, kecepatan: [35, 50] },                                               // wet sand
    { titik: [[1340, 760, 'left']], rupa: ['wisatawan-b'] },                                                              // resting by the payung
    { titik: [[200, 1482, 'down'], [520, 1482, 'down']], rupa: ['bali-pedagang', 'pedagang'] },                         // S03 art-market sellers in front of their stalls (a seller behind the counter is hidden by the stall occluder)
    { titik: [[1100, 1470, 'left'], [1320, 1560, 'up']], rupa: ['wisatawan-c', 'keluarga-ayah'] },                       // S03 coffee guests
    { area: [200, 1560, 1100, 120], n: 1, rupa: PANTAI, kecepatan: [40, 60] },                                           // S03 promenade south
  ],
  'bali-uluwatu': [
    { titik: KECAK, rupa: ['bali-kecak', 'bali-kecak-b', 'bali-kecak-c'] },                                                                                // the Kecak ring
    { titik: [[2080, 1080, 'up'], [2610, 1080, 'up'], [2760, 1080, 'up']], rupa: ['wisatawan-pantai', 'wisatawan-c', 'keluarga-ayah'] },  // audience on the front path
    { area: [500, 960, 1300, 100], n: 2, rupa: PANTAI, kecepatan: [40, 55] },                                             // cliff walk
    { area: [800, 2250, 1400, 120], n: 1, rupa: TURIS, kecepatan: [40, 55] },                                             // parking
  ],
  'bali-pandawa': [
    { area: [300, 700, 2200, 200], n: 3, rupa: PANTAI, kecepatan: [35, 55] },                                             // beach
    { titik: [[1430, 800, 'up'], [1730, 840, 'up']], rupa: ['wisatawan-pantai', 'keluarga-ibu'] },                          // under the umbrellas
    { titik: [[600, 1015, 'down', 'kerja']], rupa: ['bali-pedagang'] },                                                      // warung
    { area: [1250, 1300, 300, 1200], n: 2, rupa: TURIS, kecepatan: [40, 55] },                                            // the cliff road
    { titik: [[1000, 2700, 'up']], rupa: ['wisatawan-a'] },                                                                // viewpoint
  ],
  'jogja-keraton': [
    { titik: [[2180, 1585, 'down', 'kerja'], [2290, 1585, 'down', 'kerja'], [2400, 1585, 'down', 'kerja'], [2510, 1585, 'down', 'kerja']], rupa: ['jogja-pengrawit', 'jogja-pengrawit-b'] },  // gamelan
    { area: [400, 300, 2600, 600], n: 3, rupa: TURIS.concat('jogja-pelajar'), kecepatan: [40, 60] },                      // alun-alun
    { titik: [[2100, 1760, 'up'], [2600, 1760, 'up']], rupa: ['wisatawan-c', 'lansia'] },                                   // audience
    { area: [800, 2150, 1400, 60], n: 1, rupa: TURIS, kecepatan: [35, 50] },                                              // Taman Sari
  ],
  'jogja-prambanan': [
    { area: [700, 1500, 2200, 1000], n: 4, rupa: TURIS.concat('jogja-pelajar'), kecepatan: [40, 60] },                    // park lawns
    { titik: [[1300, 1250, 'up'], [2100, 1250, 'up']], rupa: ['jogja-pelajar', 'keluarga-ayah'] },                          // looking at the temples
    { titik: [[300, 2050, 'up', 'kerja']], rupa: ['jogja-penari'] },                                                       // a second dancer rehearsing
    { titik: [[550, 2655, 'down', 'kerja']], rupa: ['pedagang'] },                                                           // kiosk seller (outside the gate)
    { area: [600, 1150, 2200, 200], n: 1, rupa: TURIS, kecepatan: [35, 50] },                                             // outer courtyard
  ],
  'sabang-rubiah': [
    { area: [300, 780, 2000, 200], n: 2, rupa: ['wisatawan-snorkel', 'aceh-mahasiswi', 'wisatawan-b'], kecepatan: [35, 50] },  // beach
    { titik: [[700, 830, 'up'], [950, 840, 'up']], rupa: ['keluarga-ibu', 'anak'] },                                   // at the snorkel line
    { titik: [[1060, 1090, 'down', 'kerja']], rupa: ['aceh-pemuda'] },                                                                // gear stand
    { area: [850, 1800, 800, 80], n: 1, rupa: ['wisatawan-a', 'keluarga-ibu'], kecepatan: [30, 45] },                     // ruins
    { titik: [[2280, 1270, 'up']], rupa: ['keluarga-ayah'] },                                                              // bale
  ],
  'sabang-km0': [
    { titik: [[900, 1000, 'up'], [1700, 1000, 'up']], rupa: ['aceh-mahasiswi', 'keluarga-ayah'] },                          // around the monument
    { area: [600, 700, 1500, 500], n: 3, rupa: ['wisatawan-c', 'aceh-pemuda', 'keluarga-ibu', 'anak', 'wisatawan-b'], kecepatan: [40, 55] },
    { titik: [[1600, 640, 'up']], rupa: ['lansia'] },                                                                      // at the railing
    { titik: [[670, 1340, 'down', 'kerja']], rupa: ['sabang-pedagang'] },                                                   // souvenir kiosk
  ],
  'bromo-lautan-pasir': [
    { area: [1300, 900, 1300, 800], n: 3, rupa: ['wisatawan-dingin', 'wisatawan-b', 'keluarga-ibu', 'wisatawan-c'], kecepatan: [35, 50] },  // Pasir Berbisik
    { titik: [[360, 1850, 'down', 'kerja']], rupa: ['bromo-warga'] },                                                        // warung
    { titik: [[2700, 800, 'up'], [3000, 800, 'up']], rupa: ['wisatawan-dingin', 'lansia'] },                                // outside the Poten wall
    { area: [300, 1700, 900, 150], n: 1, rupa: ['bromo-sopir', 'wisatawan-dingin'], kecepatan: [35, 45] },                // jeep stop
    { titik: [[1800, 1700, 'left']], rupa: ['bromo-penyewa-kuda'] },                                                       // a second horse man waiting
  ],
});

// Vehicles (#216-#223): parked on the pose 'parkir' next to the existing travel exits, or driving a fixed route
// (gr.rute). Appended after the people so the seeded crowd above is unchanged.
const KENDARAAN = {
  'jogja-malioboro': [
    { rute: [[700, 420], [700, 3700]], rupa: ['becak'], kecepatan: 45 },                     // southbound lane
    { rute: [[900, 3700], [900, 420]], rupa: ['andong'], kecepatan: 55 },
    { titik: [[1200, 3960, 'left', 'parkir']], rupa: ['andong'] },                            // south plaza, east of Titik Nol (clear of planters and the Tugu fence)
    { titik: [[450, 3900, 'left', 'parkir']], rupa: ['becak'] },                              // south plaza
  ],
  'jogja-keraton': [
    { titik: [[2100, 230, 'left', 'parkir'], [2640, 345, 'left', 'parkir'], [2890, 345, 'left', 'parkir']], rupa: ['andong'] },
    { titik: [[450, 1100, 'left', 'parkir']], rupa: ['becak'] },                               // edge of the alun-alun
  ],
  'bromo-cemoro-lawang': [{ titik: [[1920, 520, 'left', 'parkir']], rupa: ['jeep'] }],
  'bromo-lautan-pasir': [
    { titik: [[1900, 2300, 'left', 'parkir']], rupa: ['jeep'] },                             // by the exits to Cemoro and the savana
    { rute: [[1700, 2120], [3300, 1100]], rupa: ['jeep'], kecepatan: 90, jeda: 4 },          // a jeep crossing the sand
    { titik: [[1000, 1690, 'right']], rupa: ['kuda'] },                                       // horse waiting by the rental
  ],
  'sabang-iboih': [{ titik: [[1340, 215, 'right', 'parkir']], rupa: ['perahu'] }],          // west of the jetty, on water
  'sabang-rubiah': [{ titik: [[1760, 330, 'right', 'parkir']], rupa: ['perahu'] }],
  'bali-pandawa': [{ titik: [[2580, 640, 'left', 'parkir']], rupa: ['jukung'] }],
};
for (const [z, g] of Object.entries(KENDARAAN)) (ZDUNIA_KERAMAIAN[z] = ZDUNIA_KERAMAIAN[z] || []).push(...g);
