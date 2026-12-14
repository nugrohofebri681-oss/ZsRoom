/* ZsRoom · B1 (Sprint 2, #170 / #171): sweet tea at the Bromo warung as a whole-frame ZAdegan scene.
 *
 * Where it plays (the right warung for a cup of tea, Bu Rini's):
 *  - the existing Bromo map (bromo.js): Bu Rini's kedai (bCoffee) -> she picks "Teh manis" -> the four steps (pour,
 *    stir, blow, "Minum bareng") -> bMark('drink'). With playable art for the current jacket set the kedai panel closes
 *    there and the scene takes over: sips with a sound cue at the frame the art marks, then done. Other drinks, or no
 *    playable art for that jacket (cocoa / blue are not painted yet), keep the old panel exactly as it was.
 *  - the regional zones (review only, Workflow Q): the warung at Penanjakan (Bu Rini) and the warung teh at Cemoro
 *    Lawang open the same scene from their POI.
 * Outfit: in Bromo she wears the location jacket set, never the bedroom wardrobe: ZSeni.outfit() reports
 * 'bromo-' + bData.outfit there (inti/seni.js PETA), so only bromo-* frames can play. 'bromo-blue' is the blue
 * windbreaker, not the K2 pyjamas.
 * Without playable art (players, approved:false) nothing changes anywhere.
 */
(() => {
  'use strict';
  if (typeof ZAdegan !== 'object' || typeof ADEGAN !== 'object') return;
  const KEY = 'bromo-teh-manis';
  const L = () => ZILA_LINES.b1;
  const diBromo = () => typeof currentMap === 'string' && (currentMap === 'bromo' || currentMap.startsWith('bromo-'));
  const siap = () => { const c = ADEGAN.aktivitas[KEY]; return !!(c && diBromo() && ZAdegan.siap(c.seni)); };
  const ke = {};
  const giliran = (nama, pool) => { const n = ke[nama] = (ke[nama] || 0) + 1; return pool[(n - 1) % pool.length]; };

  function main(a, after) {
    const c = ADEGAN.aktivitas[KEY], kn = c.klip.aksi, k = ZAdegan.klip(c.seni, kn), T0 = Math.max(0, k.total - 1);
    const mark = ((ZSeni.scene(c.seni) || {}).klip || {})[kn] || {}, at = Math.min(mark.ubah != null ? mark.ubah : k.total * 0.6, T0);
    const cues = (c.sfx || []).map(([t, id]) => ({ at: Math.min(t, T0), sfx: id }));
    cues.push({ at, fn: after });
    return a.main({ klip: kn, cues });
  }
  const aksi = () => [{ id: 'teguk', label: L().tombol, primary: true, fn: a => teguk(a) }, { id: 'selesai', label: L().selesai, fn: a => a.selesai() }];
  async function teguk(a) {
    const n = a.s.teguk + 1, habis = n >= L().teguk;
    const ok = await main(a, () => { a.s.teguk = n; });     // the tea goes down at the frame the art marks
    if (!ok) return;
    const [l, e] = habis ? giliran('habis', L().habis) : giliran('teguk', L().teguk_);
    a.line(l, e);
    if (habis) { a.hati('♡'); a.aksi([{ id: 'selesai', label: L().selesai, primary: true, fn: x => x.selesai() }]); } else a.aksi(aksi());
  }
  function buka() {
    if (!siap()) return null;
    const c = ADEGAN.aktivitas[KEY], [l, e] = giliran('buka', L().buka);
    const a = ZAdegan.buka({ id: KEY, seni: c.seni, title: L().judul, line: l, expr: e, aksi: aksi() });
    if (a) a.s.teguk = 0;
    return a;
  }

  // the old Bromo map: Bu Rini's kedai, "Teh manis" -> the scene replaces the last panel step
  if (typeof bMark === 'function' && typeof bClose === 'function') {
    const prev = bMark;
    bMark = function (k) {
      const r = prev.apply(this, arguments);
      if (k === 'drink' && typeof bData === 'object' && bData.drink === 'Teh manis' && typeof B === 'object' && B.mode === 'coffee' && siap()) { bClose(); buka(); }
      return r;
    };
  }
  window.ZBromoB1 = { siap, buka, KEY };
})();
