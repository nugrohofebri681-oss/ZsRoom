/* ZsRoom · Sprint 2 wave-3 NPCs (Wave 3 preparation, blockouts). Same tables and system as npc-wave1.js / npc-wave2.js
 * (ZNpc via dunia/dunia.js, contract docs/sprint2/KONTRAK_NPC.md): this file only ADDS entries. Reuse first: the 47
 * existing rupa cover almost every role; only two local roles are new (KONTRAK_ZONA_WAVE3.md §4). A new rupa falls back
 * to the legacy standing sheet (`lama`) in player mode until Codex's art is integrated, as in waves 1-2.
 * Shared lists TURIS (npc-wave1.js) and PANTAI (npc-wave2.js) are in the global lexical scope, so they are reused here.
 * Population (named + ambient): Ubud 11, Tegallalang 8, Kuta 13, Kotagede 10, Merapi 8, Savana 8, Balohan 10,
 * Kota Sabang 11 = 79; tune with real art.
 */
Object.assign(ZDUNIA_RUPA, {
  'bali-petani':           { peran: 'Petani sawah Bali (subak): caping bambu, kaos lusuh, kamen digulung selutut, cangkul di bahu; pose kerja = membungkuk merapikan pematang / membuka pintu air', tinggi: 98, lama: 1 },
  'jogja-pengrajin-perak': { peran: 'Pengrajin perak Kotagede: kemeja lurik lengan digulung, blangkon atau peci, celemek kulit; pose kerja = duduk memukul perak di bangku kerja kecil', tinggi: 98, lama: 1 },
});

Object.assign(ZDUNIA_PERAN, {
  'bali-ubud': { petani: { rupa: 'bali-petani' }, pelukis: { rupa: 'bali-pedagang' }, kafe: { rupa: 'bali-pemandu' } },
  'bali-tegallalang': { petani: { rupa: 'bali-petani' }, warung: { rupa: 'bali-pedagang' } },
  'bali-kuta': { peselancar: { rupa: 'bali-peselancar' }, penjaga: { rupa: 'petugas' }, pedagang: { rupa: 'bali-pedagang' } },
  'jogja-kotagede': { pengrajin: { rupa: 'jogja-pengrajin-perak' }, pemandu: { rupa: 'jogja-pemandu' }, kipo: { rupa: 'jogja-pedagang' } },
  'jogja-merapi': { sopir: { rupa: 'bromo-sopir' }, pemandu: { rupa: 'jogja-pemandu' } },
  'bromo-savana': { kuda: { rupa: 'bromo-penyewa-kuda' }, warga: { rupa: 'bromo-warga' } },
  'sabang-balohan': { petugas: { rupa: 'petugas' }, ojek: { rupa: 'aceh-pemuda' }, warung: { rupa: 'sabang-pedagang' } },
  'sabang-kota': { sate: { rupa: 'sabang-pedagang' }, nelayan: { rupa: 'sabang-nelayan' }, kedai: { rupa: 'aceh-pemuda' } },
});

// Aceh crowd: women wear the hijab (wisatawan-c, keluarga-ibu, aceh-mahasiswi, wisatawan-snorkel, sabang-pedagang)
const ACEH = ['aceh-mahasiswi', 'aceh-pemuda', 'keluarga-ibu', 'keluarga-ayah', 'wisatawan-c', 'anak'];
Object.assign(ZDUNIA_KERAMAIAN, {
  'bali-ubud': [
    { titik: [[2540, 560, 'down', 'kerja'], [2000, 1000, 'left']], rupa: ['bali-petani'] },                          // a farmer tending the dyke path above the bridge, one on the village road
    { area: [400, 880, 2000, 180], n: 3, rupa: TURIS.concat('wisatawan-pantai'), kecepatan: [40, 55] },                   // village road
    { titik: [[450, 1330, 'up'], [1150, 1330, 'up']], rupa: ['wisatawan-c', 'keluarga-ayah'] },                           // browsing the stalls
    { titik: [[2100, 1500, 'up']], rupa: ['wisatawan-a'] },                                                                 // cafe guest
  ],
  'bali-tegallalang': [
    { titik: [[570, 800, 'down', 'kerja'], [1830, 800, 'down', 'kerja']], rupa: ['bali-petani'] },                         // farmers on the pematang paths
    { area: [400, 1550, 1500, 100], n: 3, rupa: TURIS.concat('wisatawan-pantai'), kecepatan: [35, 50] },                   // viewing terrace
    { titik: [[1250, 1640, 'up']], rupa: ['keluarga-ibu'] },                                                                // looking at the view
  ],
  'bali-kuta': [
    { area: [200, 600, 2600, 300], n: 4, rupa: PANTAI, kecepatan: [35, 55] },                                             // beach
    { titik: [[1100, 640, 'up'], [1500, 650, 'up'], [1700, 640, 'up']], rupa: ['keluarga-ibu', 'lansia', 'wisatawan-pantai'] },  // waiting for the sunset
    { area: [200, 1080, 2600, 150], n: 2, rupa: PANTAI.concat('lansia'), kecepatan: [45, 60] },                          // promenade
    { titik: [[1700, 1500, 'down', 'kerja']], rupa: ['bali-peselancar'] },                                                // surf shop
  ],
  'jogja-kotagede': [
    { titik: [[900, 1790, 'up', 'kerja'], [2060, 1790, 'up', 'kerja']], rupa: ['jogja-pengrajin-perak'] },                // silversmiths at work
    { area: [0, 900, 1400, 150], n: 3, rupa: TURIS.concat('jogja-pelajar'), kecepatan: [40, 55] },                       // main street
    { titik: [[570, 420, 'up']], rupa: ['lansia'] },                                                                        // in the alley, looking at the gate
    { titik: [[2250, 800, 'left', 'kerja']], rupa: ['jogja-pedagang'] },                                                   // market
  ],
  'jogja-merapi': [
    { area: [800, 1580, 1000, 200], n: 3, rupa: TURIS.concat('wisatawan-dingin'), kecepatan: [35, 50] },                   // base camp
    { titik: [[1450, 800, 'up']], rupa: ['jogja-pelajar'] },                                                                // summit viewpoint
    { titik: [[600, 1040, 'up']], rupa: ['keluarga-ayah'] },                                                               // at the museum path
  ],
  'bromo-savana': [
    { area: [400, 500, 2200, 900], n: 4, rupa: ['wisatawan-dingin', 'wisatawan-b', 'keluarga-ibu', 'wisatawan-c', 'anak'], kecepatan: [35, 50] },  // hills
    { titik: [[1235, 1545, 'left', 'kerja']], rupa: ['bromo-warga'] },                                                       // tent warung
    { titik: [[1500, 1150, 'up']], rupa: ['lansia'] },                                                                      // picnic
  ],
  'sabang-balohan': [
    { area: [300, 700, 1900, 200], n: 3, rupa: ACEH.concat('wisatawan-b'), kecepatan: [40, 55] },                          // quay, arriving passengers
    { titik: [[1080, 1160, 'left']], rupa: ['keluarga-ibu'] },                                                                 // waiting
    { titik: [[700, 1360, 'left', 'kerja']], rupa: ['sabang-pedagang'] },                                                 // coffee warung
    { titik: [[1700, 1560, 'left']], rupa: ['aceh-pemuda'] },                                                               // second ojek
  ],
  'sabang-kota': [
    { area: [200, 560, 2400, 280], n: 3, rupa: ACEH.concat('lansia'), kecepatan: [40, 55] },                               // waterfront park
    { titik: [[650, 560, 'up'], [2100, 560, 'up']], rupa: ['wisatawan-b', 'wisatawan-a'] },                           // at the railing
    { area: [300, 1560, 1400, 150], n: 2, rupa: ACEH, kecepatan: [40, 55] },                                              // shop pavement
  ],
});

// Vehicles (KONTRAK_KENDARAAN.md): parked next to the travel exits; reuse the six existing atlases, no new vehicle
const KENDARAAN3 = {
  'jogja-kotagede': [{ titik: [[300, 1000, 'right', 'parkir']], rupa: ['andong'] }, { titik: [[2250, 1700, 'left', 'parkir']], rupa: ['becak'] }],
  'jogja-merapi': [
    { titik: [[850, 1960, 'right', 'parkir'], [2150, 1960, 'left', 'parkir']], rupa: ['jeep'] },
    { rute: [[1450, 1750], [1450, 860]], rupa: ['jeep'], kecepatan: 80, jeda: 5 },                                         // a jeep climbing the track
  ],
  'bromo-savana': [{ titik: [[1250, 1820, 'right', 'parkir']], rupa: ['jeep'] }, { titik: [[2500, 1500, 'left']], rupa: ['kuda'] }],
  'sabang-balohan': [{ titik: [[1500, 180, 'left', 'parkir']], rupa: ['perahu'] }],
  'bali-kuta': [{ titik: [[300, 590, 'right', 'parkir']], rupa: ['jukung'] }],
};
for (const [z, g] of Object.entries(KENDARAAN3)) (ZDUNIA_KERAMAIAN[z] = ZDUNIA_KERAMAIAN[z] || []).push(...g);
