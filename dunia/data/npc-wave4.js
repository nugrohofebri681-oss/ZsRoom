/* ZsRoom · Sprint 2 wave-4 NPCs (Wave 4 preparation, blockouts). Same tables and system as npc-wave1..3.js (ZNpc via
 * dunia/dunia.js, contract docs/sprint2/KONTRAK_NPC.md): this file only ADDS entries. Reuse only: the 49 existing rupa
 * and the six vehicle atlases cover every role in the seven zones, so Wave 4 needs NO new NPC art.
 * Shared lists TURIS (npc-wave1.js), PANTAI (npc-wave2.js) and ACEH (npc-wave3.js) are in the global lexical scope.
 * Women in Aceh wear the hijab (wisatawan-c, keluarga-ibu, aceh-mahasiswi, wisatawan-snorkel, sabang-pedagang).
 * Population (named + ambient): Tanah Lot 10, Bedugul 10, Parangtritis 8, Borobudur 9, Anoi Itam 6, Gua Sarang 6,
 * kawah 7 = 55; tune with real art.
 */
Object.assign(ZDUNIA_PERAN, {
  'bali-tanah-lot': { pemandu: { rupa: 'bali-pemandu' }, pedagang: { rupa: 'bali-pedagang' } },
  'bali-bedugul': { pemandu: { rupa: 'bali-pemandu' }, pedagang: { rupa: 'bali-pedagang' } },
  'jogja-parangtritis': { kusir: { rupa: 'jogja-kusir' }, sar: { rupa: 'petugas' } },
  'jogja-borobudur': { pemandu: { rupa: 'jogja-pemandu' }, pedagang: { rupa: 'jogja-pedagang' } },
  'sabang-anoi-itam': { nelayan: { rupa: 'sabang-nelayan' }, rujak: { rupa: 'sabang-pedagang' } },
  'sabang-gua-sarang': { penjaga: { rupa: 'petugas' }, warung: { rupa: 'sabang-pedagang' } },
  'bromo-kawah': { kuda: { rupa: 'bromo-penyewa-kuda' }, warga: { rupa: 'bromo-warga' } },
});

Object.assign(ZDUNIA_KERAMAIAN, {
  'bali-tanah-lot': [
    { area: [200, 820, 2400, 140], n: 4, rupa: TURIS.concat('wisatawan-pantai'), kecepatan: [40, 55] },                  // clifftop park
    { area: [350, 1240, 2100, 20], n: 3, rupa: TURIS, kecepatan: [40, 50] },                                          // market lane (between the stall spots)
    { titik: [[1900, 1760, 'up']], rupa: ['keluarga-ayah'] },                                                          // parking
  ],
  'bali-bedugul': [
    { area: [300, 1000, 1600, 120], n: 4, rupa: TURIS.concat('wisatawan-dingin'), kecepatan: [35, 50] },             // lake garden
    { area: [400, 1440, 1800, 120], n: 3, rupa: TURIS, kecepatan: [40, 50] },                                         // market
    { titik: [[1900, 1750, 'up']], rupa: ['lansia'] },                                                                 // parking
  ],
  'jogja-parangtritis': [
    { area: [600, 780, 1800, 360], n: 4, rupa: PANTAI.concat('jogja-pelajar'), kecepatan: [40, 55] },                 // sand
    { titik: [[1500, 640, 'down']], rupa: ['jogja-pelajar'] },                                                        // between the warungs
  ],
  'jogja-borobudur': [
    { area: [300, 940, 2400, 120], n: 4, rupa: TURIS.concat('jogja-pelajar'), kecepatan: [35, 50] },                  // park
    { area: [300, 2000, 2400, 100], n: 2, rupa: TURIS, kecepatan: [40, 50] },                                         // parking
    { titik: [[1500, 1580, 'up']], rupa: ['lansia'] },                                                                 // path to the parking
  ],
  'sabang-anoi-itam': [
    { area: [1300, 760, 1100, 160], n: 3, rupa: ACEH.concat('wisatawan-pantai'), kecepatan: [40, 55] },               // beach
    { titik: [[1100, 1420, 'up']], rupa: ['aceh-pemuda'] },                                                            // by the fort
  ],
  'sabang-gua-sarang': [
    { area: [500, 1560, 1700, 200], n: 3, rupa: ACEH, kecepatan: [40, 55] },                                           // clifftop
    { titik: [[1300, 840, 'up']], rupa: ['wisatawan-b'] },                                                             // on the deck
  ],
  'bromo-kawah': [
    { area: [450, 1680, 1500, 150], n: 3, rupa: ['wisatawan-dingin', 'wisatawan-b', 'keluarga-ibu', 'jogja-pelajar'], kecepatan: [30, 45] },  // slope
    { titik: [[450, 640, 'up'], [1950, 640, 'up']], rupa: ['wisatawan-dingin', 'jogja-pelajar'] },                     // at the rim railing
  ],
});

// Vehicles (KONTRAK_KENDARAAN.md): reuse the six existing atlases, no new vehicle
const KENDARAAN4 = {
  'bali-bedugul': [{ titik: [[700, 540, 'right', 'parkir']], rupa: ['perahu'] }],                                      // rowing boat on the lake
  'jogja-parangtritis': [{ titik: [[420, 880, 'right', 'parkir']], rupa: ['andong'] }, { rute: [[1800, 1100], [2400, 1100]], rupa: ['kuda'], kecepatan: 40, jeda: 4 }],
  'jogja-borobudur': [{ titik: [[700, 2150, 'right', 'parkir']], rupa: ['andong'] }],
  'bromo-kawah': [{ titik: [[700, 2200, 'right', 'parkir']], rupa: ['kuda'] }],
};
for (const [z, g] of Object.entries(KENDARAAN4)) (ZDUNIA_KERAMAIAN[z] = ZDUNIA_KERAMAIAN[z] || []).push(...g);
