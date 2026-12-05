/* ZDialog — the bottom dialogue box (docs/bedroom-v2/UI_RULES.md).
 *
 * Map-agnostic and reusable (bedroom now, Sanur S02 and later maps by calling configure()).
 * It is deliberately NOT the centred modal: conversations always sit at the bottom of the
 * gameplay viewport, never over the character, never in the middle of the screen.
 *
 *   ZDialog.configure({
 *     host:      element the box is positioned in (default #shell or body),
 *     viewport:  () => {left, top, width, height}  gameplay area in host pixels,
 *     avoid:     () => [elements]  touch controls the box must not cover,
 *     onAdvance: () => void        called on tap/click once the line is fully shown,
 *     hint:      () => 'ketuk ▸'  continue label,
 *   })
 *   ZDialog.say({ speaker, expr, text })   one line of a conversation (typewriter + ▼)
 *   ZDialog.bark({ speaker, expr, text, ms })  short remark, no continue, fades by itself
 *   ZDialog.hide()  ZDialog.complete()  ZDialog.tap()  ZDialog.place()
 *   ZDialog.typing  ZDialog.open  ZDialog.kind ('say' | 'bark' | null)  ZDialog.expr
 *
 * Portraits (P1, docs/bedroom-v2/CODEX_BRIEF_P1_PORTRAIT.md): the speaker's bust sits on the
 * left of the box, the name tag on top, the typewriter text on the right. A line is
 *   { speaker: 'Zila', expr: 'senang', text: 'Hehe, lucu yaa.' }
 * `expr` defaults to 'netral'. `speaker` is looked up in ZDialog.SPEAKERS (case-insensitive);
 * ZDialog.speaker(id, { name, who }) registers a new one (Febri, future NPCs). The picture
 * itself comes from ZUI.portrait(who, expr): approved art when ZUI.PORTRAITS has it, else the
 * monogram crest, which is the temporary placeholder (marked data-temp). A speaker with no
 * portrait set (portrait: false) gets the text-only layout. When only the expression changes
 * between lines the new face cross-fades over the old one in the same frame, so the portrait
 * never jumps. Plain strings still work and mean { speaker: current, expr: 'netral' }.
 * `face` (old API: an element shown in the name tag) is still accepted and ignored when the
 * speaker has a portrait.
 */
const ZDialog = (() => {
  'use strict';
  const CPS = 46;                                   // typewriter characters per second
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const el = document.createElement('div');
  el.id = 'zDialog'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<div class="zdPort" aria-hidden="true"></div>' +
    '<div class="zdHead"><span class="zdFace"></span><span class="zdName"></span></div>' +
    '<p class="zdText"><span class="zdShown"></span><span class="zdRest" aria-hidden="true"></span></p>' +
    '<span class="zdNext" aria-hidden="true"></span>';
  const $ = s => el.querySelector(s);
  const port = $('.zdPort'), face = $('.zdFace'), name = $('.zdName'), shown = $('.zdShown'), rest = $('.zdRest'), next = $('.zdNext');
  const EXPRS = ['netral', 'senang', 'malu', 'fokus', 'capek', 'sedih', 'kaget'];
  // speaker registry: id -> { name shown in the tag, who = portrait set in ZUI.PORTRAITS }
  const SPEAKERS = { zila: { name: 'Zila', who: 'zila' }, febri: { name: 'Febri', who: 'febri' } };
  function speaker(id, o) { SPEAKERS[String(id).toLowerCase()] = Object.assign({ name: id, who: String(id).toLowerCase() }, o); }
  const FADE = 180;
  // ZUI is a const in another classic script; typeof throws while it is uninitialised
  const hasZUI = () => { try { return typeof ZUI === 'object' && !!ZUI.portrait; } catch (e) { return false; } };                                  // expression cross-fade, ms
  const cfg = { host: null, viewport: null, avoid: () => [], onAdvance: () => {}, hint: () => 'ketuk ▸' };
  const st = { kind: null, text: '', n: 0, t0: 0, raf: 0, until: 0, key: '', who: '', expr: '', spk: '' };

  function host() { return cfg.host || document.getElementById('shell') || document.body; }
  function mount() { const h = host(); if (el.parentNode !== h) h.appendChild(el); }

  function configure(o) { Object.assign(cfg, o || {}); mount(); place(); }

  // ------------------------------------------------------------ layout
  // Bottom of the gameplay viewport, inset by safe areas; shrinks between the touch
  // controls, or lifts above them when the gap between them is too narrow.
  function place() {
    if (!st.kind) return;
    const h = host(), hr = h.getBoundingClientRect();
    const vp = cfg.viewport ? cfg.viewport() : { left: 0, top: 0, width: hr.width, height: hr.height };
    const vl = Math.max(0, vp.left), vr = Math.min(hr.width, vp.left + vp.width);
    const vb = Math.min(hr.height, vp.top + vp.height), vt = Math.max(0, vp.top);
    const m = Math.max(8, Math.min(16, (vr - vl) * .02));
    const maxW = Math.min(680, vr - vl - 2 * m);
    let left = vl + m, right = vr - m, bottom = vb - m;
    el.style.width = Math.max(200, maxW) + 'px';
    const boxH = el.offsetHeight || 96;
    const ctrls = (cfg.avoid() || []).filter(Boolean).map(e => e.getBoundingClientRect())
      .filter(r => r.width && r.height).map(r => ({ l: r.left - hr.left, r: r.right - hr.left, t: r.top - hr.top, b: r.bottom - hr.top }));
    // controls that share the bottom band of the box
    const band = ctrls.filter(c => c.b > bottom - boxH && c.t < bottom && c.r > left && c.l < right);
    if (band.length) {
      let l2 = left, r2 = right;
      for (const c of band) { if ((c.l + c.r) / 2 < (vl + vr) / 2) l2 = Math.max(l2, c.r + 8); else r2 = Math.min(r2, c.l - 8); }
      if (r2 - l2 >= 280) { left = l2; right = r2; }
      else bottom = Math.min(...band.map(c => c.t)) - 8;        // not enough room between: sit above them
    }
    const w = Math.min(maxW, right - left);
    el.style.width = w + 'px';
    el.style.left = Math.round(left + (right - left - w) / 2) + 'px';
    el.style.top = Math.round(Math.max(vt + m, bottom - el.offsetHeight)) + 'px';
  }

  // ------------------------------------------------------------ content
  // normalise a line: string | {speaker, expr, text}
  function norm(o) {
    if (o == null || typeof o !== 'object') o = { text: o };
    const spk = o.speaker == null ? st.spk : String(o.speaker);
    const def = SPEAKERS[spk.toLowerCase()] || null;
    const expr = EXPRS.includes(o.expr) ? o.expr : 'netral';
    return { spk, name: def ? def.name : spk, who: def && def.portrait !== false && hasZUI() ? def.who : '',
      expr, text: String(o.text == null ? '' : o.text), face: o.face, ms: o.ms };
  }
  function layer(who, expr) {
    const d = document.createElement('div'); d.className = 'zdLayer';
    const p = ZUI.portrait({ who, expr, size: 'dlg', label: true });
    const crest = () => { d.classList.remove('art'); p.dataset.temp = '1'; d.dataset.temp = '1'; };   // crest = temporary placeholder
    if (p.querySelector('img')) { d.classList.add('art'); p.querySelector('.expr')?.remove(); }
    else crest();
    // art that fails to load falls back to the crest; the frame stays where it is
    p.addEventListener('zu-portrait-fallback', () => { crest(); if (port.lastElementChild === d) port.dataset.temp = '1'; });
    d.append(p); return d;
  }
  // portrait frame: same speaker -> cross-fade the face; new speaker -> swap at once
  function setPortrait(who, expr) {
    if (!who) { port.replaceChildren(); st.who = st.expr = ''; return; }
    if (who === st.who && expr === st.expr) return;
    const fresh = layer(who, expr), cur = port.lastElementChild;
    if (who !== st.who || !cur || reduced.matches) port.replaceChildren(fresh);
    else {
      fresh.classList.add('enter'); port.append(fresh);
      requestAnimationFrame(() => fresh.classList.remove('enter'));
      for (const old of [...port.children]) if (old !== fresh) setTimeout(() => old.remove(), FADE + 40);
    }
    port.dataset.who = who; port.dataset.expr = expr; port.dataset.temp = fresh.dataset.temp ? '1' : '';
    st.who = who; st.expr = expr;
    warm(who);
  }
  // fetch the other faces of this speaker once, so a change mid-conversation never flashes
  const warmed = new Set();
  function warm(who) {
    if (warmed.has(who)) return; warmed.add(who);
    const set = (ZUI.PORTRAITS || {})[who] || {};
    EXPRS.forEach(e => { if (set[e]) ZUI.preload ? ZUI.preload(set[e]) : (new Image().src = set[e]); });
  }
  function setSpeaker(l) {
    name.textContent = l.name || '';
    face.replaceChildren(); if (l.face && !l.who) face.append(l.face);
    setPortrait(l.who, l.expr);
  }
  function show(kind, raw) {
    mount();
    const o = norm(raw);
    const key = kind + '|' + o.spk + '|' + o.expr + '|' + o.text;
    if (st.kind === kind && st.key === key) return;            // same line: keep typing
    const sameText = st.kind === kind && st.key.split('|').slice(3).join('|') === o.text && st.spk === o.spk;
    cancelAnimationFrame(st.raf);
    Object.assign(st, { kind, key, spk: o.spk, text: o.text });
    setSpeaker(o);
    if (sameText) { el.className = 'on in ' + kind + (o.name ? '' : ' noname') + (o.who ? ' port' : ''); render(); tick(); return; }
    Object.assign(st, { n: 0, t0: performance.now() });
    el.className = 'on ' + kind + (o.name ? '' : ' noname') + (o.who ? ' port' : '');
    next.textContent = kind === 'say' ? cfg.hint() : '';
    if (kind === 'bark') st.until = performance.now() + (o.ms || 2600);
    void el.offsetWidth; el.classList.add('in');
    render(); place(); tick();
  }
  function render() {
    shown.textContent = st.text.slice(0, st.n);
    rest.textContent = st.text.slice(st.n);                   // invisible rest keeps the box height steady
    el.classList.toggle('typing', st.n < st.text.length);
  }
  function tick() {
    const now = performance.now();
    if (st.kind === 'bark' && now > st.until) { hide(); return; }
    if (st.n < st.text.length) {
      st.n = reduced.matches ? st.text.length : Math.min(st.text.length, Math.floor((now - st.t0) / 1000 * CPS));
      render();
    }
    if (st.n < st.text.length || st.kind === 'bark') st.raf = requestAnimationFrame(tick);
  }
  function complete() { if (st.n < st.text.length) { st.n = st.text.length; render(); } }
  function hide() {
    cancelAnimationFrame(st.raf);
    if (!st.kind) return;
    st.kind = null; st.key = ''; st.spk = '';
    el.classList.remove('in'); el.classList.add('out');
    setTimeout(() => { if (!st.kind) el.className = ''; }, reduced.matches ? 0 : 160);
  }
  // tap: finish the line first, then continue
  function tap() {
    if (st.kind !== 'say') return false;
    if (st.n < st.text.length) { complete(); return true; }
    cfg.onAdvance(); return true;
  }
  el.addEventListener('pointerdown', e => { if (st.kind === 'say') { e.preventDefault(); e.stopPropagation(); } });
  el.addEventListener('click', e => { if (st.kind === 'say') { e.stopPropagation(); tap(); } });
  addEventListener('resize', () => requestAnimationFrame(place));

  return {
    configure, place, hide, complete, tap, speaker, SPEAKERS, EXPRS, norm,
    get expr() { return st.kind ? st.expr || null : null; }, get speakerId() { return st.kind ? st.spk : null; },
    say: o => show('say', o), bark: o => show('bark', o),
    get typing() { return !!st.kind && st.n < st.text.length; },
    get open() { return !!st.kind; }, get kind() { return st.kind; }, el,
  };
})();
