/* ZsRoom · T1 (Sprint 1, issue #112) — Sabang: a drink on the beach as a whole-frame scene in the Oyen popup.
 *
 * Path in the game today: Sabang map -> kedai -> the snack talk (sSnack) -> she picks a drink (sData.answers.snack:
 * 0 kelapa muda, 1 es jeruk + camilan, 2 teh hangat) -> sMark('snack') -> the old activity card vAction('drink').
 * With reviewed art for the chosen drink (ADEGAN.aktivitas 'sabang-kelapa' | 'sabang-jeruk' | 'sabang-teh'), the card is
 * replaced by the scene: same Oyen popup shell, one <img>, sips with a sound cue, the drink empties, then done.
 * Without art for that drink (or with art not yet allowed for players) the old card plays, unchanged.
 *
 * The outfit: on the beach she is drawn in the beach set ('casual', vBeachFrames), whatever the wardrobe says;
 * ZSeni.outfit() reports that (inti/seni.js), so only beach-outfit frames can ever play here.
 * Shore (sabang-main-air): after the shore talk (sMark('shore')) the scene plays when its art is allowed, rounds of
 * "Main air lagi" then done; without art the shore ends as before (mark + toast), nothing else opens.
 * Hug / sitting together: not in this file. The original photo illustrations (assets/sabang/foto-peluk.webp ...)
 * stay the hug; the bench talk stays the sitting-together scene. See docs/t1/BRIEF_T1_SABANG.md.
 */
(() => {
  'use strict';
  if (typeof ZAdegan !== 'object' || typeof ADEGAN !== 'object' || typeof sMark !== 'function') return;
  const MINUM = ['sabang-kelapa', 'sabang-jeruk', 'sabang-teh'];
  const T = () => ZILA_LINES.t1;
  const pilihan = () => { const a = (typeof sData === 'object' && sData.answers && sData.answers.snack) | 0; return MINUM[a] || MINUM[0]; };
  const siap = key => { const c = ADEGAN.aktivitas[key]; return !!(c && currentMap === 'sabang' && ZAdegan.siap(c.seni)); };
  const ke = {};
  const giliran = (nama, pool) => { const n = ke[nama] = (ke[nama] || 0) + 1; return pool[(n - 1) % pool.length]; };

  function main(a, key, after) {
    const c = ADEGAN.aktivitas[key], kn = c.klip.aksi, k = ZAdegan.klip(c.seni, kn), T0 = Math.max(0, k.total - 1);
    const mark = ((ZSeni.scene(c.seni) || {}).klip || {})[kn] || {}, at = Math.min(mark.ubah != null ? mark.ubah : k.total * 0.6, T0);
    const cues = (c.sfx || []).map(([t, id]) => ({ at: Math.min(t, T0), sfx: id }));
    cues.push({ at, fn: after });
    return a.main({ klip: kn, cues });
  }
  function aksi(key) {
    return [{ id: 'teguk', label: T().tombol, primary: true, fn: a => teguk(a, key) }, { id: 'selesai', label: T().selesai, fn: a => a.selesai() }];
  }
  async function teguk(a, key) {
    const n = a.s.teguk + 1, habis = n >= T().teguk;
    // the drink goes down at the frame the art marks; closing before it changes nothing
    const ok = await main(a, key, () => { a.s.teguk = n; });
    if (!ok) return;
    const [l, e] = habis ? giliran(key + '.habis', T().habis) : giliran(key + '.teguk', T()[key] || T().teguk_);
    a.line(l, e); if (habis) { a.hati('♡'); a.aksi([{ id: 'selesai', label: T().selesai, primary: true, fn: x => x.selesai() }]); } else a.aksi(aksi(key));
  }
  function buka(key) {
    const c = ADEGAN.aktivitas[key], [l, e] = giliran(key + '.buka', T().buka);
    const a = ZAdegan.buka({ id: key, seni: c.seni, title: T().judul, line: l, expr: e, aksi: aksi(key) });
    if (a) a.s.teguk = 0;
    return a;
  }
  // ---------------------------------------------------------------- shore: playing in the water (sabang-main-air)
  const AIR = 'sabang-main-air', TA = () => ZILA_LINES.t1air;
  async function main_air(a) {
    const n = a.s.main + 1, puas = n >= TA().ronde;
    const ok = await main(a, AIR, () => { a.s.main = n; });
    if (!ok) return;
    const [l, e] = puas ? giliran(AIR + '.puas', TA().puas) : giliran(AIR + '.main', TA().main);
    a.line(l, e);
    if (puas) { a.hati('♡'); a.aksi([{ id: 'selesai', label: TA().selesai, primary: true, fn: x => x.selesai() }]); }
    else a.aksi([{ id: 'main', label: TA().tombol, primary: true, fn: x => main_air(x) }, { id: 'selesai', label: TA().selesai, fn: x => x.selesai() }]);
  }
  function bukaAir() {
    const c = ADEGAN.aktivitas[AIR], [l, e] = giliran(AIR + '.buka', TA().buka);
    const a = ZAdegan.buka({ id: AIR, seni: c.seni, title: TA().judul, line: l, expr: e,
      aksi: [{ id: 'main', label: TA().tombol, primary: true, fn: x => main_air(x) }, { id: 'selesai', label: TA().selesai, fn: x => x.selesai() }] });
    if (a) a.s.main = 0;
    return a;
  }
  // vSMark is the map's own mark (index.html); the wrapper it sits in only adds the old drink card for 'snack'
  const prev = sMark;
  sMark = function (key) {
    if (key === 'snack' && siap(pilihan()) && typeof vSMark === 'function' && !(typeof V === 'object' && V.busy)) { vSMark(key); if (buka(pilihan())) return; vAction('drink', 'Minum sambil lihat laut', 'Iyaa sayangg.. ga usah buru-buru, hehe..'); return; }
    if (key === 'shore' && siap(AIR) && !(typeof V === 'object' && V.busy)) { const r = prev.apply(this, arguments); bukaAir(); return r; }
    return prev.apply(this, arguments);
  };
  window.ZPantaiT1 = { siap, pilihan, MINUM, AIR };
})();
