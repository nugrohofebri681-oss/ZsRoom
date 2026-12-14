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
 * Sate (sabang-makan) / bakpia (jogja-bakpia): one more answer in the existing kedai / angkringan talk, added only
 * when the owner turns it on (ADEGAN.pilihanBaru) and the art is playable; the Jogja angkringan menu stays as it is.
 * Hug / sitting together: not in this file. The original photo illustrations (assets/sabang/foto-peluk.webp ...)
 * stay the hug; the bench talk stays the sitting-together scene. See docs/t1/BRIEF_T1_SABANG.md.
 */
(() => {
  'use strict';
  if (typeof ZAdegan !== 'object' || typeof ADEGAN !== 'object' || typeof sMark !== 'function') return;
  const MINUM = ['sabang-kelapa', 'sabang-jeruk', 'sabang-teh'];
  const T = () => ZILA_LINES.t1;
  const pilihan = () => { const a = (typeof sData === 'object' && sData.answers && sData.answers.snack) | 0; return MINUM[a] || MINUM[0]; };
  const siap = key => { const c = ADEGAN.aktivitas[key]; return !!(c && currentMap === key.split('-')[0] && ZAdegan.siap(c.seni)); };   // sabang-* on Sabang, jogja-* on Jogja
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
  // ------------------------------------------------ round activities: shore (sabang-main-air), sate, bakpia
  // One runner for every "do it again" scene: buka -> rounds of the action clip (the state changes at the frame the
  // art marks; closing before it changes nothing) -> after L().ronde rounds only "selesai" is left, with a heart.
  function putar(key, L, act) {
    const aks = () => [{ id: act, label: L().tombol, primary: true, fn: x => langkah(x) }, { id: 'selesai', label: L().selesai, fn: x => x.selesai() }];
    async function langkah(a) {
      const n = a.s.ronde + 1, puas = n >= L().ronde;
      const ok = await main(a, key, () => { a.s.ronde = n; });
      if (!ok) return;
      const [l, e] = puas ? giliran(key + '.puas', L().puas) : giliran(key + '.ulang', L().ulang);
      a.line(l, e);
      if (puas) { a.hati('♡'); a.aksi([{ id: 'selesai', label: L().selesai, primary: true, fn: x => x.selesai() }]); } else a.aksi(aks());
    }
    return () => {
      const c = ADEGAN.aktivitas[key], [l, e] = giliran(key + '.buka', L().buka);
      const a = ZAdegan.buka({ id: key, seni: c.seni, title: L().judul, line: l, expr: e, aksi: aks() });
      if (a) a.s.ronde = 0;
      return a;
    };
  }
  const AIR = 'sabang-main-air', MAKAN = 'sabang-makan', BAKPIA = 'jogja-bakpia';
  const bukaAir = putar(AIR, () => ZILA_LINES.t1air, 'main');
  const bukaMakan = putar(MAKAN, () => ZILA_LINES.t1makan, 'suap');
  const bukaBakpia = putar(BAKPIA, () => ZILA_LINES.t1bakpia, 'gigit');

  // ------------------------------------------------ new menu choices (sate in Sabang, bakpia in Jogja): owner gate
  // The choice is added to the existing talk only when the owner turned it on (ADEGAN.pilihanBaru[key] === true) AND
  // its scene is playable; ?t1baru=1 shows it in review mode for the owner to try. Otherwise the menus are exactly
  // the old ones. No shop, no payment: it is one more answer in the same talk.
  const pratinjau = /[?&]t1baru=1\b/.test(location.search);
  const baru = key => !!(((ADEGAN.pilihanBaru || {})[key] === true || (pratinjau && ZSeni.mode !== 'pemain')) && siap(key));
  const SATE = { opsi: 'Sate dan teh hangat, makan dulu', ucap: 'Kak, satenya dua porsi sama teh hangat yaa. Laper kali ternyata hehe.' };
  const BAKPIA_OPSI = 'Bakpia, buat ngemil sambil jalan';
  const sOpsi = () => sSnack.find(n => n && n.choice === 'snack'), sUcap = () => sSnack.find(n => n && n.variant && n.variant.key === 'snack');
  const jOpsi = () => jSnack.find(n => n && n.choice === 'snack');
  const ASLI = { s: sOpsi() && sOpsi().options.slice(0, 3), u: sUcap() && sUcap().variant.texts.slice(0, 3), j: typeof jSnack === 'object' && jOpsi() ? jOpsi().options.slice(0, 3) : null };
  const prevS = sRunVN;
  sRunVN = function (nodes) {
    if (nodes === sSnack && ASLI.s) {
      const on = baru(MAKAN);
      sOpsi().options = on ? [...ASLI.s, SATE.opsi] : ASLI.s.slice(); sUcap().variant.texts = on ? [...ASLI.u, SATE.ucap] : ASLI.u.slice();
    }
    return prevS.apply(this, arguments);
  };
  if (typeof jRunVN === 'function' && ASLI.j) {
    const prevJ = jRunVN;
    jRunVN = function (nodes) {
      if (nodes === jSnack) jOpsi().options = baru(BAKPIA) ? [...ASLI.j, BAKPIA_OPSI] : ASLI.j.slice();
      return prevJ.apply(this, arguments);
    };
    // vJMark is the map's own mark (index.html); the wrapper it sits in adds the old 'Istirahat di Jogja' card, which
    // the bakpia scene replaces (like the Sabang drink); every other answer keeps that card
    const prevJM = jMark;
    jMark = function (key) {
      if (key === 'snack' && jData.answers.snack === 3 && baru(BAKPIA) && typeof vJMark === 'function' && !(typeof V === 'object' && V.busy)) { vJMark(key); bukaBakpia(); return; }
      return prevJM.apply(this, arguments);
    };
  }
  // vSMark is the map's own mark (index.html); the wrapper it sits in only adds the old drink card for 'snack'
  const prev = sMark;
  sMark = function (key) {
    if (key === 'snack' && sData.answers.snack === 3 && baru(MAKAN) && typeof vSMark === 'function' && !(typeof V === 'object' && V.busy)) { vSMark(key); bukaMakan(); return; }
    if (key === 'snack' && siap(pilihan()) && typeof vSMark === 'function' && !(typeof V === 'object' && V.busy)) { vSMark(key); if (buka(pilihan())) return; vAction('drink', 'Minum sambil lihat laut', 'Iyaa sayangg.. ga usah buru-buru, hehe..'); return; }
    if (key === 'shore' && siap(AIR) && !(typeof V === 'object' && V.busy)) { const r = prev.apply(this, arguments); bukaAir(); return r; }
    return prev.apply(this, arguments);
  };
  window.ZPantaiT1 = { siap, pilihan, baru, MINUM, AIR, MAKAN, BAKPIA };
})();
