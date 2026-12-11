/* ZPopup — the universal animated interaction popup (P1.4C). Centred over the map, separate from the RPG dialogue
 * bar at the bottom (kamar/zdialog.js), the same family as ZScene (kamar/zscene.js) but with a living canvas stage:
 * the scene draws every frame, plays timelines with cues (sound, line, expression, state change) and particles.
 *
 *   ZPopup.buka({
 *     id, ukuran: 'kecil' | 'besar' | 'sinema',  kicker, title, expr,
 *     adegan: { w, h, gambar(g, now, api), muat?: Promise },   logical stage size + per-frame draw
 *     aksi: [{ id, label, sub, primary, ghost, fn(api) }],     line, tag,
 *     onOpen(api), onClose(api, why)                            why: 'selesai' | 'batal'
 *   }) -> api | null
 *   api.main(timeline) -> Promise<bool>   timeline = { ms, cues: [{ at, sfx, line, expr, fn }] }
 *        - a cue's fn runs ONCE at its time: that is where item state changes, so a cancel keeps exactly what was done
 *        - while a timeline plays the actions are disabled; the promise gives false when it was cancelled
 *   api.p        progress 0..1 of the current timeline (null when idle)    api.s  free scene state object
 *   api.partikel(x, y, kind, n)  'hati' | 'kilau' | 'tetes' | 'remah'     api.line(text, expr)   api.aksi(list)
 *   api.sfx(id)  api.tutup(why)   api.selesai()   api.sibuk
 *
 * Locking: vBegin/vEnd (movement, other panels, the game's E / space), keys stop at the popup, the camera stays.
 * The popup closes itself on vEnd from elsewhere, and calls vEnd BEFORE onClose so a follow-up panel can open.
 * Rendering runs only while open (one rAF loop); nothing stays allocated after close.
 */
const ZPopup = (() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const el = document.createElement('div');
  el.id = 'zpPopup'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="zpCard"><div class="zpHead"><span class="zpFace"></span><div class="txt"><div class="zuKicker"></div><div class="zuTitle"></div></div>' +
    '<button class="zuClose zpClose" aria-label="Tutup">✕</button></div><div class="zpBody"><div class="zpStage"><canvas></canvas><span class="zpTag"></span></div>' +
    '<div class="zpSide"><p class="zpLine" aria-live="polite"></p><div class="zpBar" hidden><i></i></div><div class="zuActs zpActs"></div></div></div></div>';
  const $ = s => el.querySelector(s);
  const cv = $('canvas'), g = cv.getContext('2d');
  let cur = null, api = null, raf = 0, tl = null, parts = [], last = 0;
  const stats = { opened: 0, closed: 0, frames: 0 };

  function size() {
    const d = cur.adegan, r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return [w / d.w, h / d.h];
  }
  function frame(now) {
    if (!cur) return;
    raf = requestAnimationFrame(frame); stats.frames++;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (tl) step(now);
    const [kx, ky] = size();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(kx, 0, 0, ky, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    try { cur.adegan.gambar(g, now, api); } catch (e) { console.error(e); }
    drawParts(dt);
  }
  // ------------------------------------------------------------- timeline
  function step(now) {
    const t = now - tl.t0, p = Math.min(1, tl.ms ? t / tl.ms : 1);
    api.p = p; $('.zpBar i').style.width = Math.round(p * 100) + '%';
    for (const c of tl.cues) if (!c.done && t >= c.at) { c.done = true; cue(c); }
    if (p >= 1) { const r = tl.res; tl = null; api.p = null; busy(false); r(true); const pb = el.querySelector('.zpActs .primary'); if (pb && (el.contains(document.activeElement) || document.activeElement === document.body)) pb.focus({ preventScroll: true }); }
  }
  function cue(c) {
    if (c.sfx && typeof ZSuara === 'object') ZSuara.main(c.sfx, c.sfxOpt);
    if (c.line !== undefined) api.line(c.line, c.expr); else if (c.expr) api.expr(c.expr);
    if (c.fn) try { c.fn(api); } catch (e) { console.error(e); }
  }
  function main(t) {
    if (!cur) return Promise.resolve(false);
    if (tl) return Promise.resolve(false);
    const k = reduced.matches ? 0.35 : 1;
    return new Promise(res => {
      tl = { ms: t.ms * k, t0: performance.now(), res, cues: (t.cues || []).map(c => Object.assign({}, c, { at: c.at * k, done: false })) };
      api.p = 0; busy(true);
    });
  }
  function busy(on) { el.classList.toggle('sibuk', on); $('.zpBar').hidden = !on; for (const b of el.querySelectorAll('.zpActs button')) b.disabled = on; }
  // ------------------------------------------------------------- particles (subtle, few)
  const GLYPH = { hati: '♡', kilau: '✦' };
  function partikel(x, y, kind = 'hati', n = 1) {
    if (reduced.matches) n = Math.min(n, 1);
    for (let i = 0; i < n && parts.length < 40; i++) parts.push({ x: x + (Math.random() - 0.5) * 18, y, vx: (Math.random() - 0.5) * 22, vy: kind === 'tetes' || kind === 'remah' ? 10 + Math.random() * 20 : -28 - Math.random() * 18, a: 1, kind, r: kind === 'tetes' ? 2.4 : 2 + Math.random() * 1.5 });
  }
  function drawParts(dt) {
    parts = parts.filter(p => (p.a -= dt * 0.9) > 0);
    for (const p of parts) {
      p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'tetes' || p.kind === 'remah') p.vy += 60 * dt;
      g.globalAlpha = Math.max(0, p.a);
      if (GLYPH[p.kind]) { g.fillStyle = p.kind === 'hati' ? '#e0728f' : '#f2c15b'; g.font = '700 14px sans-serif'; g.textAlign = 'center'; g.fillText(GLYPH[p.kind], p.x, p.y); }
      else { g.fillStyle = p.kind === 'tetes' ? 'rgba(170,215,240,0.9)' : '#c99a6a'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  // ------------------------------------------------------------- DOM
  function buildActs(list) {
    const box = $('.zpActs'); box.replaceChildren();
    for (const a of list || []) {
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'zuAct' + (a.primary ? ' primary' : '') + (a.ghost ? ' ghost' : '');
      if (a.id) b.dataset.act = a.id;
      const t = document.createElement('span'); t.innerHTML = '<b></b>' + (a.sub ? '<small></small>' : '');
      t.querySelector('b').textContent = a.label; if (a.sub) t.querySelector('small').textContent = a.sub;
      b.append(t); b.onclick = e => { e.stopPropagation(); if (!tl && cur) { typeof ZSuara === 'object' && ZSuara.main('klik'); a.fn && a.fn(api, b); } };
      box.append(b);
    }
    box.classList.toggle('one', (list || []).length === 1);
    if (tl) busy(true);
    // keyboard: the new primary action takes the focus (Space / Enter press it; the game's own key guard lets
    // a focused button through while a panel is open)
    if (cur && (el.contains(document.activeElement) || document.activeElement === document.body)) { const pb = box.querySelector('.primary'); if (pb && !tl) pb.focus({ preventScroll: true }); }
  }
  function buka(def) {
    if (cur) tutup('batal', true);
    if (typeof vBusy === 'function' && vBusy()) return null;
    if (!el.parentNode) (document.getElementById('shell') || document.body).append(el);
    if (typeof vBegin === 'function') vBegin('popup');
    cur = def; stats.opened++; parts = []; tl = null; last = 0;
    el.className = 'on ' + (def.ukuran || 'besar'); el.dataset.popup = def.id || '';
    el.style.setProperty('--ratio', def.adegan.w / def.adegan.h);
    $('.zuKicker').textContent = def.kicker || ''; $('.zuTitle').textContent = def.title || '';
    $('.zpTag').textContent = def.tag || '';
    const face = $('.zpFace'); face.replaceChildren();
    api = {
      def, s: {}, p: null, main, partikel, aksi: buildActs, stage: cv,
      line(text, expr) { const p = $('.zpLine'); p.textContent = text; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); if (expr) api.expr(expr); },
      expr(e) { api.s.expr = e; if (typeof ZUI === 'object') { face.replaceChildren(ZUI.portrait({ expr: e, size: 'sm', label: false })); } },
      sfx: id => typeof ZSuara === 'object' && ZSuara.main(id),
      tutup: why => tutup(why || 'batal'), selesai: () => tutup('selesai'),
      get sibuk() { return !!tl; },
    };
    api.expr(def.expr || 'netral');
    buildActs(def.aksi); api.line(def.line || '');
    def.onOpen && def.onOpen(api);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    requestAnimationFrame(() => { const b = el.querySelector('.zpActs .primary') || $('.zpClose'); b.focus({ preventScroll: true }); });
    return api;
  }
  function tutup(why = 'batal', silent) {
    if (!cur) return;
    const d = cur, a = api, t = tl; cur = null; tl = null; stats.closed++;
    cancelAnimationFrame(raf); parts = [];
    el.className = ''; busy(false);
    if (t) t.res(false);                                  // a cancelled timeline: its remaining cues never run
    if (!silent && typeof vEnd === 'function') { inEnd = true; try { vEnd(); } finally { inEnd = false; } }
    d.onClose && d.onClose(a, why);
  }
  let inEnd = false;
  $('.zpClose').onclick = () => tutup('batal');
  el.addEventListener('click', e => { if (e.target === el && !tl) tutup('batal'); });
  // keys stop here while open: Esc cancels, E / space / Enter press the primary action; nothing reaches the map
  addEventListener('keydown', e => {
    if (!cur) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tutup('batal'); return; }
    if (e.target && e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.stopImmediatePropagation(); return; }
    if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); const b = el.querySelector('.zpActs .primary:not(:disabled)'); if (b && !e.repeat) b.click(); return; }
    if (/^(Arrow|Key[WASD]|Shift)/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  if (typeof vEnd === 'function') { const prev = vEnd; vEnd = function () { if (cur && !inEnd) tutup('batal', true); return prev.apply(this, arguments); }; }
  return { buka, tutup: why => tutup(why || 'batal'), get isOpen() { return !!cur; }, get id() { return cur && cur.id; }, get api() { return api; }, stats, el };
})();
