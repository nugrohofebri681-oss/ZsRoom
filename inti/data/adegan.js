/* Scene configuration for ZAdegan (inti/adegan.js), the one Oyen-style popup of every activity (P1.4 R).
 *
 * A scene = which art (an id in assets/popup/manifest.json: whole frames per clip, their timing, per outfit) + what the
 * engine does with it (clip per action, sounds, lines, the cue where the item / world state changes). Product identity,
 * amount, level and stage stay in the engine (ZTas / ZItem), never in the picture.
 *
 * Consumption is grouped by HOW she eats or drinks, then by product SHAPE (the form in kota/data/mixue-katalog.js and
 * the cup size), never one animation per product: 46 products -> a handful of art sets.
 */
const ADEGAN = {
  konsumsi: {
    // tool (ZItem def.konsumsi.tool) -> clip, state cue (ms on the clip), when the line / heart come, sounds, and the art
    // pack per product id (a sample), '<form>-<size>' or '<form>': one pack may serve every size and several shapes.
    // tahap: item stage (ZItem.tahap) -> visual stage of the art ("<clip>@<stage>"); opaque drinks need none.
    sedotan: { klip: 'minum', telan: 1300, ucap: 1450, hati: 1500, sfx: [[620, 'sedot'], [1000, 'sedot'], [2050, 'gelas']],
      // sample P01A R2 (Brown Sugar Pearl cup): only that product, both sizes. The neutral cup (Codex P-A1) will take
      // 'tall' and 'shake' for every size: varian { tall: 'minum-sedotan-gelas', shake: 'minum-sedotan-gelas' }
      varian: { 'brown-sugar-pearl': 'minum-sedotan-tall-l' } },
    jilat: { klip: 'jilat', telan: 1115, ucap: 1250, hati: 1300, sfx: [[540, 'jilat']], varian: { cone: 'makan-jilat-cone' },
      tahap: { penuh: 'penuh', sebagian: 'sebagian', setengah: 'sebagian', hampir: 'hampir', kosong: 'habis' } },
    sendok: { klip: 'suap', telan: 1055, ucap: 1200, hati: 1250, sfx: [[500, 'sendok']], varian: { sundae: 'makan-sendok-sundae' },
      tahap: { penuh: 'penuh', sebagian: 'sebagian', setengah: 'sebagian', hampir: 'hampir', kosong: 'habis' } },
    gigit: { klip: 'gigit', telan: 900, ucap: 1050, hati: 1100, sfx: [[700, 'gigit']], varian: {} },
  },
  // every other activity on every map: one scene each, same engine, art through Workflow Q (batch in brackets).
  // Wired to ZAdegan when its art passes review; until then the activity keeps its current presentation.
  aktivitas: {
    'elus-oyen':     { seni: 'elus-oyen', klip: { idle: 'idle', elus: 'elus', main: 'main' }, batch: 'K1', acuan: 'assets/kamar/lemari-aktivitas-cat-0/1 (reference)' },
    'kasih-oyen':    { seni: 'kucing-camilan', klip: { idle: 'idle', kasih: 'kasih' }, batch: 'P' },
    'tidur':         { seni: 'tidur', klip: { idle: 'idle' }, batch: 'K1' },
    'main-hp':       { seni: 'main-hp', klip: { idle: 'idle' }, batch: 'K1' },
    'makeup':        { seni: 'makeup-<alat>', klip: { idle: 'idle', pakai: 'pakai' }, batch: 'K1' },
    'skincare':      { seni: 'skincare-<alat>', klip: { idle: 'idle', pakai: 'pakai' }, batch: 'K1' },
    'buka-hadiah':   { seni: 'buka-kado', klip: { idle: 'idle', buka: 'buka' }, batch: 'P' },
    'baca-surat':    { seni: 'baca-surat', klip: { idle: 'idle' }, batch: 'K1' },
    'lihat-bunga':   { seni: 'bunga-cium', klip: { idle: 'idle', cium: 'cium' }, batch: 'P' },
    'belajar':       { seni: 'belajar', klip: { idle: 'idle', tulis: 'tulis' }, batch: 'K1' },
    'komputer':      { seni: 'komputer', klip: { idle: 'idle' }, batch: 'K1' },
    'rapikan-meja':  { seni: 'rapikan-meja', klip: { idle: 'idle', rapikan: 'rapikan' }, batch: 'K1' },
    'memasak':       { seni: 'memasak', klip: { idle: 'idle' }, batch: 'later' },
    'pasangan':      { seni: '<lokasi>-peluk', klip: { idle: 'idle', peluk: 'peluk' }, batch: 'T1' },
    'perjalanan':    { seni: '<lokasi>-<aksi>', klip: { idle: 'idle' }, batch: 'T1' },
  },
};
