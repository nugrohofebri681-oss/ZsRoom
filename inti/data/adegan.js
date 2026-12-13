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
      // one neutral opaque cup (P-A1, Codex PR #121) for EVERY straw drink: tall and shake, M and L. The cup is opaque,
      // so name, size, amount and what is left come from the inventory only; no per-product exception.
      varian: { tall: 'minum-sedotan-gelas', shake: 'minum-sedotan-gelas' } },
    // the cone (tool key 'jilat' = inventory contract): Zila BITES her ice cream (Policy R bible §7) -> scene makan-cone,
    // clip 'gigit' (and 'gigit@<stage>'); the cue / steps / stages are unchanged
    jilat: { klip: 'gigit', telan: 1115, ucap: 1250, hati: 1300, sfx: [[540, 'gigit']], varian: { cone: 'makan-cone' },
      tahap: { penuh: 'penuh', sebagian: 'sebagian', setengah: 'sebagian', hampir: 'hampir', kosong: 'habis' } },
    sendok: { klip: 'suap', telan: 1055, ucap: 1200, hati: 1250, sfx: [[500, 'sendok']], varian: { sundae: 'makan-sendok-sundae' },
      tahap: { penuh: 'penuh', sebagian: 'sebagian', setengah: 'sebagian', hampir: 'hampir', kosong: 'habis' } },
    gigit: { klip: 'gigit', telan: 900, ucap: 1050, hati: 1100, sfx: [[700, 'gigit']], varian: {} },
  },
  // every other activity on every map: one scene each, same engine, art through Workflow Q (batch in brackets).
  // klip.aksi = the action clip; sfx [[ms, id]]; the item changes at the frame the art marks ("ubah" on the clip in the
  // manifest). Wired: lipstik, kasih-oyen, buka-hadiah, lihat-bunga (inti/kamar.js) play as soon as their art is in
  // review; until then each activity keeps its current presentation.
  aktivitas: {
    'elus-oyen':     { seni: 'elus-oyen', klip: { idle: 'idle', elus: 'elus', main: 'main' }, batch: 'K1', acuan: 'assets/kamar/lemari-aktivitas-cat-0/1 (reference)' },
    'kasih-oyen':    { seni: 'kucing-camilan', klip: { idle: 'idle', aksi: 'kasih' }, sfx: [[300, 'buka']], batch: 'P-C #118' },
    'tidur':         { seni: 'tidur', klip: { idle: 'idle' }, batch: 'K1' },
    'main-hp':       { seni: 'main-hp', klip: { idle: 'idle' }, batch: 'K1' },
    'lipstik':       { seni: 'makeup-lipstik', klip: { idle: 'idle', aksi: 'oles' }, sfx: [[700, 'makeup']], batch: 'P-B #117' },
    'makeup':        { seni: 'makeup-<alat>', klip: { idle: 'idle', pakai: 'pakai' }, batch: 'K1' },
    'skincare':      { seni: 'skincare-<alat>', klip: { idle: 'idle', pakai: 'pakai' }, batch: 'K1' },
    'buka-hadiah':   { seni: 'buka-kado', klip: { idle: 'idle', aksi: 'buka' }, sfx: [[500, 'buka'], [1000, 'kertas']], batch: 'P-C #118' },
    'baca-surat':    { seni: 'baca-surat', klip: { idle: 'idle' }, batch: 'K1' },
    'lihat-bunga':   { seni: 'bunga-cium', klip: { idle: 'idle', aksi: 'cium' }, batch: 'P-C #118' },
    'belajar':       { seni: 'belajar', klip: { idle: 'idle', tulis: 'tulis' }, batch: 'K1' },
    'komputer':      { seni: 'komputer', klip: { idle: 'idle' }, batch: 'K1' },
    'rapikan-meja':  { seni: 'rapikan-meja', klip: { idle: 'idle', rapikan: 'rapikan' }, batch: 'K1' },
    'memasak':       { seni: 'memasak', klip: { idle: 'idle' }, batch: 'later' },
    'pasangan':      { seni: '<lokasi>-peluk', klip: { idle: 'idle', peluk: 'peluk' }, batch: 'T1' },
    'perjalanan':    { seni: '<lokasi>-<aksi>', klip: { idle: 'idle' }, batch: 'T1' },
  },
};
