/* ZDekat — Zila up close in an interaction popup (P1.4C), always in the outfit she wears right now.
 *
 *   ZDekat.bust(g, cx, top, k, { lean, breathe })   draw her upper body: frame x centred on cx, top of the crop on top,
 *                                                   k = stage px per sprite px. Returns the stage points below.
 *   ZDekat.titik(cx, top, k) -> { mulut, tanganKanan, tanganKiri, dagu }   points in stage coordinates
 *   ZDekat.seni(sceneId) -> delivered close-up art for that scene + the current outfit, or null
 *
 * ART SEMENTARA: until Codex delivers the close-up popup art (docs/p1_4/CODEX_KONTRAK_P1_4.md §3), the stand-in is
 * her own approved front idle frame from the V2 atlas (kamar/zila-v2.js), unchanged: same face, hair, clips,
 * proportions, outfit. It is only scaled and moves as a whole (a lean of a few px, a slow breath), never redrawn.
 * Delivered art: assets/popup/manifest.json { scenes: { <id>: { outfits: { <outfit>: { frames: {...} } }, points } } }.
 */
const ZDekat = (() => {
  'use strict';
  const CROP = [0, 8, 256, 226];                 // x, y, w, h in the 256 x 272 front frame: hair top .. below the hands
  const PT = { mulut: [128, 135], dagu: [128, 146], tanganKanan: [86, 200], tanganKiri: [170, 200] };   // measured on the front idle frame
  const cache = new Map();
  let manifest = null;
  fetch('assets/popup/manifest.json').then(r => (r.ok ? r.json() : null)).then(m => { manifest = m; }).catch(() => {});
  const outfit = () => (typeof L === 'object' && L.outfit) || 'original';
  function frame(o) {
    let c = cache.get(o); if (c) return c.ok ? c.cv : null;
    if (typeof ZV2 !== 'object' || !ZV2.manifest) return null;
    c = { cv: document.createElement('canvas'), ok: false }; c.cv.width = 256; c.cv.height = 272;
    const g = c.cv.getContext('2d'), m = ZV2.manifest, s = 95 / (m.figure || 246), [px, py] = m.pivot || [128, 264];
    g.scale(1 / s, 1 / s);
    c.ok = ZV2.debugDraw(g, o, 'down', 0, px * s, py * s - 7) !== false;
    if (c.ok) cache.set(o, c);
    return c.ok ? c.cv : null;
  }
  function titik(cx, top, k) {
    const o = {}; for (const n in PT) o[n] = [cx + (PT[n][0] - 128) * k, top + (PT[n][1] - CROP[1]) * k]; return o;
  }
  function bust(g, cx, top, k, opt = {}) {
    const im = frame(outfit());
    const lean = opt.lean || 0, br = opt.breathe == null ? 1 : opt.breathe;
    if (im) {
      const [sx, sy, sw, sh] = CROP;
      g.save(); g.translate(cx, top + sh * k); g.scale(1, br); g.translate(-cx, -(top + sh * k));
      g.drawImage(im, sx, sy, sw, sh, cx - (128 - sx) * k + lean, top - lean * 0.15, sw * k, sh * k); g.restore();
    }
    return titik(cx + lean, top - lean * 0.15, k);
  }
  // the stand-in label, top right of the stage, on its own chip so it never sits on her drawing
  function label(g, w, text) {
    g.save(); g.font = '700 9px sans-serif'; const tw = g.measureText(text).width;
    g.fillStyle = 'rgba(255,250,243,0.9)'; g.beginPath(); g.roundRect(w - tw - 18, 8, tw + 10, 15, 7); g.fill();
    g.fillStyle = '#8f3558'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, w - tw - 13, 16); g.restore();
  }
  const seni = id => (manifest && manifest.scenes && manifest.scenes[id] && (manifest.scenes[id].outfits || {})[outfit()]) || null;
  return { bust, titik, seni, label, CROP, PT, outfit, get delivered() { return manifest; } };
})();
