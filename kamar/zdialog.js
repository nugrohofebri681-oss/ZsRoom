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
 *   ZDialog.say({ speaker, text, face })   one line of a conversation (typewriter + ▼)
 *   ZDialog.bark({ speaker, text, face, ms })  short remark, no continue, fades by itself
 *   ZDialog.hide()  ZDialog.complete()  ZDialog.tap()  ZDialog.place()
 *   ZDialog.typing  ZDialog.open  ZDialog.kind ('say' | 'bark' | null)
 * `face` is an optional element (e.g. ZUI.portrait) shown beside the speaker name.
 */
const ZDialog = (() => {
  'use strict';
  const CPS = 46;                                   // typewriter characters per second
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const el = document.createElement('div');
  el.id = 'zDialog'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<div class="zdHead"><span class="zdFace"></span><span class="zdName"></span></div>' +
    '<p class="zdText"><span class="zdShown"></span><span class="zdRest" aria-hidden="true"></span></p>' +
    '<span class="zdNext" aria-hidden="true"></span>';
  const $ = s => el.querySelector(s);
  const face = $('.zdFace'), name = $('.zdName'), shown = $('.zdShown'), rest = $('.zdRest'), next = $('.zdNext');
  const cfg = { host: null, viewport: null, avoid: () => [], onAdvance: () => {}, hint: () => 'ketuk ▸' };
  const st = { kind: null, text: '', n: 0, t0: 0, raf: 0, until: 0, key: '' };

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
  function setSpeaker(speaker, f) {
    name.textContent = speaker || '';
    face.replaceChildren(); if (f) face.append(f);
    el.classList.toggle('noname', !speaker);
  }
  function show(kind, o) {
    mount();
    const key = kind + '|' + (o.speaker || '') + '|' + o.text;
    if (st.kind === kind && st.key === key) return;            // same line: keep typing
    cancelAnimationFrame(st.raf);
    Object.assign(st, { kind, key, text: String(o.text || ''), n: 0, t0: performance.now() });
    setSpeaker(o.speaker, o.face);
    el.className = 'on ' + kind + (o.speaker ? '' : ' noname');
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
    st.kind = null; st.key = '';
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
    configure, place, hide, complete, tap,
    say: o => show('say', o), bark: o => show('bark', o),
    get typing() { return !!st.kind && st.n < st.text.length; },
    get open() { return !!st.kind; }, get kind() { return st.kind; }, el,
    get config() { return Object.assign({}, cfg); },   // lets a map layer (kota/zlok.js) compose with the bedroom's settings
  };
})();
