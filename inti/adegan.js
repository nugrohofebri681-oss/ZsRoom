/* ZAdegan — the ONE animated interaction popup for every map and every activity, built on the Oyen popup (P1.4 R).
 *
 * The owner's reference is the "Main sama kucing" popup of Bedroom V2 (kamar/lemari.js, lCat): a whole illustration
 * where Zila, Oyen, her hand and the pose are painted together, swapped frame by frame on a dark stage, with a title,
 * one line of speech and the choice buttons under it. ZAdegan is that popup made data-driven:
 *   - the SAME element and styles (#lBubble from kamar/lemari.js, kamar/lemari.css + kamar/ui.css), on any map;
 *   - frame-by-frame playback of WHOLE frames (character + object + hand in one picture), no layers, no anchors;
 *   - every activity is a scene config (inti/data/adegan.js), never its own popup engine.
 *
 * Art (owner rule Q, inti/seni.js): a scene plays only with frames made for it and passed review, for the outfit she
 * wears. The art entry in assets/popup/manifest.json lists the frames per clip and their timing:
 *   "<artId>": { "status": "review", "item": "dalam-frame", "kanvas": [w, h],
 *     "klip": { "idle": { "ms": 700, "ulang": true }, "minum": { "ms": [88, 88, ...] } },   one ms or one per frame
 *     "outfits": { "original": { "dir": "...", "frames": { "idle": [...], "minum": [...] } } } }
 * Without playable art the caller uses its short form (ringkas); a stand-in is never shown.
 * Players see a scene only when Claude passed it (status 'lolos') AND the owner approved it ("approved": true on the
 * scene, set only by the owner). Everything else is visible only in ?seni=review.
 *
 * Visual stages (a cone getting smaller, a sundae going down): a clip may exist per stage as "<clip>@<stage>"
 * (e.g. "idle@sebagian", "jilat@hampir"); the scene's tahap() picks the stage, the plain clip is the fallback.
 *
 *   ZAdegan.buka({ seni, title, line, expr, tahap(), aksi: [{ id, label, sub, primary, fn(api) }], onClose(api, why) })
 *   api.main({ klip, cues: [{ at, sfx, line, expr, hati, fn }] }) -> Promise<bool>   plays the clip once; false if closed
 *       hati: the floating heart of the Oyen popup ('♡', or '✦' for a sparkle)
 *       a cue's fn runs ONCE at its time (state changes go there, so closing halfway keeps exactly what was done)
 *   api.line(text, expr)  api.aksi(list)  api.sfx(id)  api.tutup(why)  api.selesai()  api.sibuk  api.s (free state)
 *   ZAdegan.siap(artId)  .isOpen  .api  .stats
 */
const ZAdegan = (() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = id => document.getElementById(id);
  const stats = { opened: 0, closed: 0, swaps: 0 };
  let cur = null, api = null, raf = 0, play = null, idleT0 = 0, shown = '';
  const imgs = new Map();
  function img(src) {
    let i = imgs.get(src);
    if (!i) { i = new Image(); i.decoding = 'async'; i.src = src; i.ready = i.decode ? i.decode().catch(() => {}) : Promise.resolve(); imgs.set(src, i); }
    return i;
  }
  const art = id => ZSeni.art(id), scene = id => ZSeni.scene(id);
  // playable: whole frames for the outfit she wears, status 'lolos', or 'review' in ?seni=review. ?seni=sementara stays the
  // stand-in engine test mode of inti/popup.js and never switches to a scene under review.
  const siap = id => { const s = scene(id), o = art(id); return !!(s && o && o.frames && s.item === 'dalam-frame' && s.klip &&
    ((s.status === 'lolos' && s.approved === true) || (ZSeni.mode === 'review' && (s.status === 'review' || s.status === 'lolos')))); };
  // the clip for the current visual stage: "<name>@<stage>" when it was drawn, else "<name>"
  function nama(id, name, t) { const f = (art(id) || {}).frames || {}; return t && f[name + '@' + t] ? name + '@' + t : name; }
  // the frames of one clip and how long each one stays (ms)
  function klip(id, name) {
    const s = scene(id), o = art(id), k = (s.klip || {})[name] || {}, fr = (o.frames || {})[name] || [];
    const ms = fr.map((_, n) => Array.isArray(k.ms) ? (k.ms[n] || k.ms[k.ms.length - 1]) : (k.ms || 1000 / (s.fps || 12)));
    return { fr: fr.map(f => o.dir + f), ms, total: ms.reduce((a, b) => a + b, 0), ulang: !!k.ulang, kunci: k.kunci };
  }
  function muat(id) { const o = art(id); if (!o) return Promise.resolve(); const all = []; for (const k in o.frames) for (const f of o.frames[k]) all.push(img(o.dir + f).ready); return Promise.all(all); }
  function show(src) { const el = cur && cur.el; if (!el || src === shown) return; const i = img(src); if (!i.complete || !i.naturalWidth) return; el.src = src; shown = src; stats.swaps++; }
  // which frame of a clip at time t (ms)
  function at(c, t) { if (c.ulang && c.total) t %= c.total; let n = 0; while (n < c.fr.length - 1 && t >= c.ms[n]) { t -= c.ms[n]; n++; } return n; }
  function tick(now) {
    if (!cur) return;
    raf = requestAnimationFrame(tick);
    if (play) {
      const t = now - play.t0;
      for (const c of play.cues) if (!c.done && t >= c.at) { c.done = true; cue(c); }
      if (reduced.matches) show(play.c.fr[play.c.kunci != null ? play.c.kunci : Math.floor(play.c.fr.length / 2)]);
      else show(play.c.fr[at(play.c, t / play.k)]);
      if (t >= play.ms) { const r = play.res; play = null; busy(false); idleT0 = now; r(true); focusFirst(); }
      return;
    }
    const t = cur.tahap ? cur.tahap() : null;                 // the idle follows the item's visual stage
    if (!cur.idle || cur.idleT !== t) { const n = nama(cur.seni, 'idle', t); cur.idle = art(cur.seni).frames[n] ? klip(cur.seni, n) : null; cur.idleT = t; }
    const c = cur.idle; if (!c || !c.fr.length) return;
    show(c.fr[reduced.matches ? 0 : at(c, now - idleT0)]);
  }
  function cue(c) {
    if (c.sfx && typeof ZSuara === 'object') ZSuara.main(c.sfx);
    if (c.line !== undefined) api.line(c.line, c.expr); else if (c.expr) api.expr(c.expr);
    if (c.hati) api.hati(c.hati === true ? '♡' : c.hati);
    if (c.fn) try { c.fn(api); } catch (e) { console.error(e); }
  }
  function main(t) {
    if (!cur || play) return Promise.resolve(false);
    const c = klip(cur.seni, nama(cur.seni, t.klip, cur.tahap ? cur.tahap() : null));
    if (!c.fr.length) return Promise.resolve(false);
    const k = reduced.matches ? 0.35 : 1;                     // reduced motion: one still frame, a shorter wait
    return new Promise(res => {
      play = { c, k, ms: c.total * k, t0: performance.now(), res, cues: (t.cues || []).map(x => Object.assign({}, x, { at: x.at * k, done: false })) };
      busy(true);
    });
  }
  // ------------------------------------------------------------- the Oyen popup shell (#lBubble)
  function busy(on) { $('lBubble').classList.toggle('zaSibuk', on); for (const b of $('lChoices').querySelectorAll('button')) b.disabled = on; }
  function focusFirst() { const b = $('lChoices').querySelector('button:not(:disabled)'); if (b && cur) b.focus({ preventScroll: true }); }
  function buttons(list) {
    const box = $('lChoices'); box.replaceChildren();
    // like the Oyen popup: the main action comes first (the pink button), the quiet ones after it
    for (const a of [...(list || [])].sort((x, y) => (y.primary ? 1 : 0) - (x.primary ? 1 : 0))) {
      const b = document.createElement('button'); b.type = 'button'; if (a.id) b.dataset.act = a.id;
      b.textContent = a.label + (a.sub ? ' · ' + a.sub : '');
      b.onclick = e => { e.stopPropagation(); if (!play && cur) { typeof ZSuara === 'object' && ZSuara.main('klik'); a.fn && a.fn(api, b); } };
      box.append(b);
    }
    if (play) busy(true); else focusFirst();
  }
  function face(expr) { const f = document.querySelector('#lBubble .lTop .zuPortrait'); if (f && typeof ZUI === 'object' && ZUI.setPortrait) ZUI.setPortrait(f, { expr: expr || 'netral' }); }
  // memory (K1: 18 scenes of whole frames): only the frames of the scene on screen stay referenced; opening another
  // scene lets the previous one's decoded frames go. Re-opening the same scene reuses them.
  function lepas(keep) { for (const k of [...imgs.keys()]) if (!k.startsWith(keep)) imgs.delete(k); stats.cache = imgs.size; }
  function buka(def) {
    if (!siap(def.seni) || !$('lBubble')) return null;
    // switching from one scene to another inside the same popup (Oyen: pet -> play -> treat) keeps the popup open
    const ganti = !!cur;
    if (cur) tutup('ganti', true);
    if (!ganti && typeof vBusy === 'function' && vBusy()) return null;
    if (!ganti && typeof vBegin === 'function') vBegin('adegan');
    lepas((art(def.seni) || {}).dir || '');
    if (typeof L === 'object') L.page = 'adegan';
    $('lTitle').textContent = def.title || '';
    $('lContent').className = 'zaAdegan';
    $('lContent').innerHTML = '<div class="lAnimation zaStage"><img class="lFrame zaFrame" alt=""></div><span class="lCatHeart" aria-hidden="true">♡</span>';
    const el = $('lContent').querySelector('img'); el.alt = def.alt || def.title || '';
    $('lBubble').dataset.adegan = def.id || def.seni; $('lBubble').hidden = false;
    cur = Object.assign({}, def, { el, idle: null, idleT: undefined }); stats.opened++; shown = ''; play = null; idleT0 = performance.now();
    api = {
      def, s: {}, main, aksi: buttons, stage: el,
      line(text, expr) { const p = $('lSpeech'); p.textContent = text; if (expr) api.expr(expr); },
      expr(e) { api.s.expr = e; face(e); },
      sfx: id => typeof ZSuara === 'object' && ZSuara.main(id),
      // the Oyen popup's heart (kamar/lemari.css .lPet .lCatHeart), restarted on every call
      hati(glyph = '♡') { const c = $('lContent'), h = c.querySelector('.lCatHeart'); if (!h) return; h.textContent = glyph; c.classList.remove('lPet'); void c.offsetWidth; c.classList.add('lPet'); stats.hati = (stats.hati || 0) + 1; },
      tutup: why => tutup(why || 'batal'), selesai: () => tutup('selesai'),
      get sibuk() { return !!play; },
    };
    api.expr(def.expr || 'netral'); api.line(def.line || ''); buttons(def.aksi);
    def.onOpen && def.onOpen(api);
    muat(def.seni);                                           // first paint as soon as the idle frame is decoded
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    return api;
  }
  let inEnd = false;
  function tutup(why = 'batal', silent) {
    if (!cur) return;
    const d = cur, a = api, p = play; cur = null; play = null; stats.closed++;
    cancelAnimationFrame(raf); busy(false);
    delete $('lBubble').dataset.adegan;
    if (p) p.res(false);                                      // closed halfway: the remaining cues never run
    if (!silent && typeof vEnd === 'function') { inEnd = true; try { vEnd(); } finally { inEnd = false; } }
    else $('lBubble').hidden = true;
    d.onClose && d.onClose(a, why);
  }
  // the Oyen popup's own ✕ (lClose -> vEnd) and any vEnd from elsewhere close a scene as a cancel
  if (typeof vEnd === 'function') { const prev = vEnd; vEnd = function () { if (cur && !inEnd) tutup('batal', true); return prev.apply(this, arguments); }; if ($('lClose')) $('lClose').onclick = () => vEnd(); }
  // keys stop here while a scene is open: Esc closes, E / space / Enter press the first button
  addEventListener('keydown', e => {
    if (!cur) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tutup('batal'); return; }
    if (e.target && e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.stopImmediatePropagation(); return; }
    if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); const b = $('lChoices').querySelector('button:not(:disabled)'); if (b && !e.repeat) b.click(); return; }
    if (/^(Arrow|Key[WASD]|Shift)/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  return { buka, tutup: why => tutup(why || 'batal'), siap, muat, klip, get cache() { return imgs.size; }, get isOpen() { return !!cur; }, get api() { return api; }, get id() { return cur && (cur.id || cur.seni); }, stats };
})();
