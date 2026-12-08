/* ZScene — rich interaction popup / mini-scene (Level C, docs/bedroom-v2/INTERAKSI.md).
 *
 * Same spirit as the cat-petting popup: a centred card with an illustrated stage, tappable
 * hotspots with small tactile feedback, a short caption line inside the card, and a few
 * verbs. It is NOT the dialogue box (kamar/zdialog.js): ordinary talk stays at the bottom.
 *
 *   ZScene.open({
 *     id, kicker, title, expr,               // header (portrait crest from ZUI)
 *     art: { crop: [sx, sy, sw, sh] } | { src } | element,   // stage picture
 *     hotspots: [{ id, label, room: [x, y, w, h] | box: [l%, t%, w%, h%], tap(api, hs) }],
 *     actions:  [{ id, label, sub, icon, primary, ghost, fn(api, btn) }],
 *     line, onOpen(api), onClose(api),
 *   })
 *   api: line(text, expr) · pop(xPct, yPct, glyph, cls) · state(name, on) · has(name)
 *        layer(name) -> overlay element · actions(list) · stage · close()
 *
 * Art: when Codex delivers a scene it goes to assets/kamar/scene/<id>/ and is listed in
 * assets/kamar/scene/manifest.json ({ scenes: { <id>: { base, layers, hotspots } } }).
 * Until then the stage shows a crop of the original bedroom art, tagged "ART SEMENTARA".
 */
const ZScene = (() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const host = () => document.getElementById('shell') || document.body;
  const el = document.createElement('div');
  el.id = 'zsScene'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="zsCard"><div class="zsHead"><span class="zsFace"></span><div class="txt"><div class="zuKicker"></div>' +
    '<div class="zuTitle"></div></div><button class="zuClose zsClose" aria-label="Tutup">✕</button></div>' +
    '<div class="zsBody"><div class="zsStageWrap"><div class="zsStage"><div class="zsArt"></div><div class="zsLayers"></div><div class="zsHots"></div><div class="zsFx" aria-hidden="true"></div>' +
    '<span class="zsTag"></span></div></div><div class="zsSide"><p class="zsLine" aria-live="polite"></p><div class="zuActs zsActs"></div></div></div></div>';
  const $ = s => el.querySelector(s);
  const art = $('.zsArt'), layers = $('.zsLayers'), hots = $('.zsHots'), fx = $('.zsFx'), stage = $('.zsStage');
  let cur = null, api = null, manifest = null;
  // Delivered Codex art: load the manifest once, then warm the HTTP cache (bytes only, nothing
  // decoded or kept in memory) so a scene does not open on a half-loaded picture. Only the
  // current time-of-day window base is fetched; the rest load when a scene needs them. Decoded,
  // all S2-S5 images together would be ~100 MB of bitmaps, so none are held between scenes.
  const ready = fetch('assets/kamar/scene/manifest.json').then(r => r.ok ? r.json() : null).then(m => {
    manifest = m;
    const urls = [];
    for (const d of Object.values((m && m.scenes) || {})) {
      urls.push(typeof d.base === 'object' ? (d.base[ZR.partOfDay()] || Object.values(d.base)[0]) : d.base);
      (d.layers || []).forEach(l => urls.push(l.src));
    }
    const warm = urls.filter(Boolean), go = () => { const u = warm.shift(); if (u) fetch(u, { priority: 'low' }).catch(() => {}).finally(() => setTimeout(go, 150)); };
    setTimeout(go, 4000);   // after the room itself has loaded
    return true;
  }).catch(() => false);

  const delivered = id => manifest && manifest.scenes && manifest.scenes[id];
  function pct(def, hs) {
    const d = delivered(def.id); if (d && d.hotspots && d.hotspots[hs.id]) return d.hotspots[hs.id];
    if (hs.box) return hs.box;
    const [sx, sy, sw, sh] = def.art.crop, [x, y, w, h] = hs.room;
    return [(x - sx) / sw * 100, (y - sy) / sh * 100, w / sw * 100, h / sh * 100];
  }
  function paintArt(def) {
    art.replaceChildren(); const d = delivered(def.id);
    let ratio;
    if (d && d.base) {
      const im = new Image(); im.src = typeof d.base === 'object' ? (d.base[ZR.partOfDay()] || Object.values(d.base)[0]) : d.base; im.alt = ''; art.append(im); ratio = d.aspect || 16 / 10;
      (d.layers || []).forEach(l => { const li = new Image(); li.src = l.src; li.className = 'zsL ' + (l.state || ''); li.dataset.state = l.state || ''; art.append(li); });
      $('.zsTag').textContent = '';
    } else if (def.art.crop) {
      const [sx, sy, sw, sh] = def.art.crop; ratio = sw / sh;
      art.append(ZUI.crop(ZR.cleanBg(), sx, sy, sw, sh, Math.min(1100, Math.round(sw * 3))));
      $('.zsTag').textContent = 'ART SEMENTARA · crop kamar';
    } else {
      art.append(def.art.el || def.art); ratio = def.art.ratio || 16 / 10; $('.zsTag').textContent = def.art.tag || '';
    }
    stage.style.setProperty('--ratio', ratio);
    el.style.setProperty('--ratio', ratio);
  }
  function buildHots(def) {
    hots.replaceChildren();
    for (const hs of def.hotspots || []) {
      const [l, t, w, h] = pct(def, hs), b = document.createElement('button');
      b.className = 'zsHot'; b.dataset.hot = hs.id; b.setAttribute('aria-label', hs.label);
      Object.assign(b.style, { left: l + '%', top: t + '%', width: w + '%', height: h + '%' });
      b.innerHTML = '<i></i><span>' + hs.label + '</span>';
      b.addEventListener('click', e => { e.stopPropagation(); b.classList.remove('tapped'); void b.offsetWidth; b.classList.add('tapped'); hs.tap && hs.tap(api, hs, b); });
      hots.append(b);
    }
  }
  function buildActs(list) {
    const box = $('.zsActs'); box.replaceChildren();
    for (const a of list || []) {
      const b = document.createElement('button');
      b.className = 'zuAct' + (a.primary ? ' primary' : '') + (a.ghost ? ' ghost' : '') + (a.wide ? ' wide' : '');
      if (a.id) b.dataset.act = a.id;
      if (a.icon && ZUI.icon) { const ic = ZUI.icon(a.icon); typeof ic === 'string' ? b.insertAdjacentHTML('beforeend', ic) : b.append(ic); }
      const t = document.createElement('span'); t.innerHTML = '<b></b>' + (a.sub ? '<small></small>' : '');
      t.querySelector('b').textContent = a.label; if (a.sub) t.querySelector('small').textContent = a.sub;
      b.append(t); b.addEventListener('click', () => a.fn && a.fn(api, b)); box.append(b);
    }
    box.classList.toggle('one', (list || []).length === 1);
  }
  function pop(x, y, glyph = '♡', cls = '') {
    if (reduced.matches) return;
    const s = document.createElement('span'); s.className = 'zsPop ' + cls; s.textContent = glyph;
    s.style.left = x + '%'; s.style.top = y + '%'; fx.append(s); setTimeout(() => s.remove(), 1100);
  }
  function open(def) {
    if (cur) close(true);
    if (!el.parentNode) host().append(el);
    if (typeof vBusy === 'function' && vBusy()) return false;
    if (typeof vBegin === 'function') vBegin('room-scene');
    cur = def; el.dataset.scene = def.id; el.className = 'on'; el.classList.toggle('art', !!delivered(def.id));
    $('.zuKicker').textContent = def.kicker || ''; $('.zuTitle').textContent = def.title || '';
    const face = $('.zsFace'); face.replaceChildren(); if (typeof ZUI === 'object') face.append(ZUI.portrait({ expr: def.expr || 'netral', size: 'sm', label: false }));
    layers.replaceChildren(); fx.replaceChildren(); hots.style.visibility = '';
    api = {
      stage, def, art: delivered(def.id) || null,
      line(text, expr) { const p = $('.zsLine'); p.textContent = text; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); if (expr) { face.replaceChildren(ZUI.portrait({ expr, size: 'sm', label: false })); } },
      pop, actions: buildActs, close: () => close(),
      state(name, on) { el.classList.toggle('s-' + name, on === undefined ? !el.classList.contains('s-' + name) : !!on); return el.classList.contains('s-' + name); },
      has: name => el.classList.contains('s-' + name),
      layer(name) { let l = layers.querySelector('[data-l="' + name + '"]'); if (!l) { l = document.createElement('div'); l.className = 'zsLayer ' + name; l.dataset.l = name; layers.append(l); } return l; },
      hot: id => hots.querySelector('[data-hot="' + id + '"]'),
    };
    paintArt(def); buildHots(def); buildActs(def.actions);
    api.line(def.line || '');
    def.onOpen && def.onOpen(api);
    requestAnimationFrame(() => $('.zsClose').focus({ preventScroll: true }));
    return true;
  }
  function close(silent) {
    if (!cur) return;
    const d = cur; cur = null; el.className = ''; [...el.classList].forEach(c => el.classList.remove(c));
    d.onClose && d.onClose(api);
    if (!silent && typeof vEnd === 'function') vEnd();
  }
  $('.zsClose').addEventListener('click', () => close());
  el.addEventListener('click', e => { if (e.target === el) close(); });
  addEventListener('keydown', e => { if (cur && e.key === 'Escape') { e.preventDefault(); close(); } }, true);
  // vEnd from elsewhere (e.g. a flow handing over to the sleep menu) also closes the scene
  if (typeof vEnd === 'function') { const prev = vEnd; vEnd = function () { if (cur) close(true); return prev.apply(this, arguments); }; }

  return { ready, delivered, open, close: () => close(), get isOpen() { return !!cur; }, get id() { return cur && cur.id; }, get api() { return api; }, el };
})();
