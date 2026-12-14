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
    // T1 (Sprint 1, #112): Sabang, a drink on the beach after the kedai talk, per drink she picks; beach outfit only.
    // No art yet -> the old drink card (inti/pantai-t1.js). Brief: docs/t1/BRIEF_T1_SABANG.md
    'sabang-kelapa': { seni: 'sabang-kelapa', klip: { aksi: 'minum' }, sfx: [[300, 'sedot']], batch: 'T1 #112' },
    'sabang-jeruk':  { seni: 'sabang-jeruk',  klip: { aksi: 'minum' }, sfx: [[300, 'sedot']], batch: 'T1 #112' },
    'sabang-teh':    { seni: 'sabang-teh',    klip: { aksi: 'minum' }, sfx: [[300, 'gelas']], batch: 'T1 #112' },
    'sabang-main-air': { seni: 'sabang-main-air', klip: { aksi: 'main' }, sfx: [], batch: 'T1 #112' },   // splash is drawn in the frame, no SFX yet
    'sabang-makan':  { seni: 'sabang-makan',  klip: { aksi: 'makan' }, sfx: [[560, 'gigit']], batch: 'T1 #166' },
    'jogja-bakpia':  { seni: 'jogja-bakpia',  klip: { aksi: 'gigit' }, sfx: [[600, 'gigit']], batch: 'T1 #167' },
    // B1 (Sprint 2, #171): sweet tea at Bu Rini's warung, Bromo jacket sets (inti/bromo-b1.js); bromo-maroon painted first
    'bromo-teh-manis': { seni: 'bromo-teh-manis', klip: { aksi: 'minum' }, sfx: [[360, 'gelas']], batch: 'B1 #171' },
    // K1 (Codex PR #133-#142, Pink original): the room activities, wired in inti/kamar-k1.js from the room objects
    'oyen-elus':     { seni: 'oyen-elus', klip: { aksi: 'elus' }, sfx: [[700, 'dengkur']], batch: 'K1 #133' },
    'oyen-main':     { seni: 'oyen-main', klip: { aksi: 'main' }, sfx: [[480, 'meong']], batch: 'K1 #133' },
    'kasih-oyen':    { seni: 'kucing-camilan', klip: { idle: 'idle', aksi: 'kasih' }, sfx: [[300, 'buka']], batch: 'P-C #118' },
    'tidur':         { seni: 'kasur-tidur', klip: { aksi: 'tidur', bangun: 'bangun' }, batch: 'K1 #134' },
    'main-hp':       { seni: 'kasur-hp', klip: { ketawa: 'ketawa', kaget: 'kaget' }, batch: 'K1 #140' },
    'lipstik':       { seni: 'makeup-lipstik', klip: { idle: 'idle', aksi: 'oles' }, sfx: [[700, 'makeup']], batch: 'P-B #117' },
    'skincare':      { seni: 'rias-skincare', klip: { krim: 'oles-krim', bedak: 'bedak' }, sfx: [[400, 'makeup']], batch: 'K1 #139' },
    'buka-hadiah':   { seni: 'buka-kado', klip: { idle: 'idle', aksi: 'buka' }, sfx: [[500, 'buka'], [1000, 'kertas']], batch: 'P-C #118' },
    'baca-surat':    { seni: 'baca-surat', klip: { buka: 'buka', baca: 'baca' }, sfx: [[500, 'kertas']], batch: 'K1 #137' },
    'lihat-bunga':   { seni: 'bunga-cium', klip: { idle: 'idle', aksi: 'cium' }, batch: 'P-C #118' },
    'belajar':       { seni: 'meja-belajar', klip: { aksi: 'belajar', beres: 'beres' }, sfx: [[400, 'kertas']], batch: 'K1 #135' },
    'jurnal':        { seni: 'jurnal-tulis', klip: { aksi: 'tulis' }, sfx: [[300, 'kertas']], batch: 'K1 #141' },
    'komputer':      { seni: 'meja-ketik', klip: { aksi: 'ketik' }, sfx: [[200, 'ketik']], batch: 'K1 #142' },
    'rapikan-meja':  { seni: 'meja-rapikan', klip: { aksi: 'rapikan' }, sfx: [[600, 'kertas']], batch: 'K1 #136' },
    'ngaca':         { seni: 'cermin-ngaca', klip: { aksi: 'ngaca' }, batch: 'K1 #138' },
    'memasak':       { seni: 'memasak', klip: { idle: 'idle' }, batch: 'later' },
    'pasangan':      { seni: '<lokasi>-peluk', klip: { idle: 'idle', peluk: 'peluk' }, batch: 'T1' },
    'perjalanan':    { seni: '<lokasi>-<aksi>', klip: { idle: 'idle' }, batch: 'T1' },
  },
  // New menu choices that need the OWNER's go-ahead before players see them (Sprint 1 close, #166 / #167). Only the
  // owner flips these to true; until then the Sabang kedai and the Jogja angkringan keep their old three answers.
  // Preview for the owner: ?seni=review&t1baru=1
  pilihanBaru: { 'sabang-makan': false, 'jogja-bakpia': false },
};
