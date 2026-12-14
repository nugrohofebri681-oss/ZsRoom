/* ZSeni — the art gate and frame player for animated interaction popups (owner rule Q, all maps, all activities).
 *
 * A popup scene plays for players ONLY with art that was made for that activity and passed Claude's visual review.
 * Placeholders (the stand-in close-up of inti/dekat.js, borrowed frames, moved / rotated still images) are for
 * internal engine tests only. Without reviewed art the interaction still works, in its short form (ringkas): the
 * state changes, a line and a quiet sound, no picture is forced. Better no animation than a forced one.
 *
 * Modes (URL ?seni=<mode>, or ZSeni.mode = '...' at runtime):
 *   pemain      (default) scenes 'lolos' (passed Claude's review) AND "approved": true (the owner) for her outfit
 *   review      also status 'review' (a Codex delivery under review: Claude looks at it in the game)
 *   sementara   internal engine tests: every scene plays, stand-ins included, marked "ART SEMENTARA · uji internal"
 *
 * Manifest assets/popup/manifest.json (approved:false stays: approval belongs to the owner, not to this file):
 *   { "approved": false, "scenes": { "<sceneId>": {
 *       "status": "review" | "lolos" | "revisi",       set by Claude after the visual review
 *       "issue": 107,                                  where the brief / revision lives
 *       "kanvas": [1920, 1440], "fps": 12, "item": "layer" | "dalam-frame",
 *       "fase": { "angkat": [0, 525], "minum": [525, 1510], ... },     ms on the engine timeline (CODEX_KONTRAK §3.4)
 *       "outfits": { "original": {
 *           "dir": "assets/popup/konsumsi-sedotan/original/",
 *           "frames": { "idle": ["idle-00.webp", ...], "angkat": [...], ... },
 *           "jari":   { "angkat": ["angkat-00-jari.webp", ...], ... },        optional, drawn over the item layer
 *           "tangan": { "angkat": [[x, y], ...], ... } } } } } }           item anchor per frame, canvas px
 * An outfit that is not delivered is not playable: the scene is never shown in another outfit.
 *
 *   ZSeni.siap(id)  boleh(id)  status(id)  mode  gambar(g, id, now, a, { w, h, ms, item(g, x, y, k) })  muat(id)  ucap(text)
 */
const ZSeni = (() => {
  'use strict';
  const q = typeof location === 'object' ? new URLSearchParams(location.search).get('seni') : null;
  let mode = ['pemain', 'review', 'sementara'].includes(q) ? q : 'pemain';
  let manifest = null; const ready = fetch('assets/popup/manifest.json').then(r => (r.ok ? r.json() : null)).then(m => { manifest = m; return m; }).catch(() => null);
  // the outfit she is DRAWN in: Jogja and Sabang draw a fixed set (Jogja the Pink walk set, Sabang the beach set
  // 'casual' = vBeachFrames) whatever the wardrobe says; elsewhere the wardrobe (L.outfit). Scene art follows this.
  const PETA = { jogja: 'original', sabang: 'casual' };
  // Bromo (the old map and the regional bromo-* zones): the location jacket set from the Bromo wardrobe, as
  // 'bromo-<set>' (bromo-maroon / bromo-cocoa / bromo-blue = the blue windbreaker, not the K2 pyjamas)
  const bromo = () => typeof currentMap === 'string' && (currentMap === 'bromo' || currentMap.startsWith('bromo-')) ? 'bromo-' + ((typeof bData === 'object' && bData.outfit) || 'maroon') : null;
  const outfit = () => (typeof currentMap === 'string' && PETA[currentMap]) || bromo() || (typeof L === 'object' && L.outfit) || 'original';
  const scene = id => (manifest && manifest.scenes && manifest.scenes[id]) || null;
  const status = id => { const s = scene(id); return s ? s.status || 'review' : 'belum'; };
  const art = id => { const s = scene(id); return (s && s.outfits && s.outfits[outfit()]) || null; };
  // playable with real art: delivered for this outfit, and passed review (or under review in review mode)
  function siap(id) {
    const s = scene(id), o = art(id); if (!s || !o || !o.frames) return false;
    // players: passed by Claude AND approved by the owner (scene "approved": true, set only by the owner); review modes: all
    return (s.status === 'lolos' && s.approved === true) || (mode !== 'pemain' && (s.status === 'review' || s.status === 'lolos'));
  }
  const boleh = id => siap(id) || mode === 'sementara';
  // ------------------------------------------------------------- frames
  const imgs = new Map();
  function im(src) {
    let i = imgs.get(src); if (!i) { i = new Image(); i.decoding = 'async'; i.src = src; imgs.set(src, i); }
    return i.complete && i.naturalWidth ? i : null;
  }
  function muat(id) { const o = art(id); if (!o) return; for (const k in o.frames) for (const f of o.frames[k]) im(o.dir + f); for (const k in o.jari || {}) for (const f of o.jari[k]) im(o.dir + f); }
  // which phase / frame at timeline time t (ms); idle loops at fps while nothing runs
  function pick(s, o, now, a, ms) {
    const fps = s.fps || 12;
    if (a.p == null || !s.fase) { const fr = o.frames.idle || o.frames[Object.keys(o.frames)[0]]; return { fase: o.frames.idle ? 'idle' : Object.keys(o.frames)[0], n: Math.floor(now / (1000 / fps)) % fr.length }; }
    const t = a.p * ms; let name = null;
    for (const k in s.fase) { const [b, e] = s.fase[k]; if (t >= b && t < e) { name = k; break; } }
    if (!name) name = Object.keys(s.fase).pop();
    const [b, e] = s.fase[name], fr = o.frames[name] || [];
    return { fase: name, n: Math.min(fr.length - 1, Math.floor(((t - b) / Math.max(1, e - b)) * fr.length)) };
  }
  function gambar(g, id, now, a, opt) {
    const s = scene(id), o = art(id); if (!s || !o) return false;
    const [cw, ch] = s.kanvas || [opt.w * 4, opt.h * 4], k = Math.min(opt.w / cw, opt.h / ch);
    const { fase, n } = pick(s, o, now, a, opt.ms || 2000);
    const f = (o.frames[fase] || [])[n]; const fi = f && im(o.dir + f);
    if (!fi) return false;                                        // still loading: the caller keeps the stage empty
    const ox = (opt.w - cw * k) / 2, oy = (opt.h - ch * k) / 2;
    if (o.latar) { const bi = im(o.dir + o.latar); if (bi) g.drawImage(bi, ox, oy, cw * k, ch * k); }
    g.drawImage(fi, ox, oy, cw * k, ch * k);
    if (s.item === 'layer' && opt.item) {
      const p = ((o.tangan || {})[fase] || [])[n];
      if (p) opt.item(g, ox + p[0] * k, oy + p[1] * k, k);
      const j = ((o.jari || {})[fase] || [])[n], ji = j && im(o.dir + j);
      if (ji) g.drawImage(ji, ox, oy, cw * k, ch * k);
    }
    return true;
  }
  // the short form's line: the game's own dialog bar (approved UI), no picture
  function ucap(text) {
    if (!text) return;
    if (typeof ZLok === 'object' && ZLok.current) ZLok.say([text]);
    else if (typeof dialog !== 'undefined') { dialog = [text]; di = 0; }
  }
  return { siap, boleh, status, gambar, muat, ready, scene, art, outfit, ucap,
    get mode() { return mode; }, set mode(m) { if (['pemain', 'review', 'sementara'].includes(m)) mode = m; },
    get manifest() { return manifest; } };
})();
