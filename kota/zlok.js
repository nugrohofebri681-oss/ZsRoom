/* ZLok — shared location kit for Lhokseumawe District (docs/lhokseumawe/P0_AUDIT.md §3).
 *
 * Bedroom V2 is the quality reference. This kit gives every district location (Mixue first,
 * then D'mentai, Om Win, H&L, Harvies, minimarket, the street hub) the same behaviour as the
 * bedroom, without copying room.js:
 *   - sprite D (kamar/zila-v2.js) with the approved outfits, walk contract v2 (110 / Shift 165 u/s)
 *   - y-sorted actors and occluders cut from the location art (Zila can stand behind tables)
 *   - one proximity target in front of Zila (same probe as the bedroom), corner highlight on the
 *     object, a name + verb cue, the A button shows the verb
 *   - conversations in the bottom dialogue box (kamar/zdialog.js) with the speaker's name,
 *     activity sheets in the centred panel (kamar/ui.js), movement locked while either is open
 *   - portrait phones: camera following Zila in the top part, control deck below (as the bedroom);
 *     landscape / desktop: the whole location, letterboxed
 *   - tap-to-walk mapping for the portrait camera (navigation.js reads window.zrToWorld)
 *
 * A location is data plus a few functions:
 *   ZLok.define({
 *     id, name, bg,                       map id (currentMap), shown name, background url
 *     area: {l,t,r,b},                    the art's inner frame (camera bounds)
 *     walk: {l,t,r,b}, openings: [rect],  walkable floor; openings extend it (doorways)
 *     solids: [rect],                     furniture footprints (feet box test)
 *     occ: [{base, rects:[[x,y,w,h]...]}] art cut-outs drawn over actors standing behind (y < base)
 *          or [{base, sprite:{img,sx,sy,w,h,x,y}}]  per-pixel alpha cut-out from an atlas (no box edges)
 *     spots: [{id, name, verb, x,y,w,h, when(), act()}]   interactable objects / NPCs
 *     actors(): [{y, draw()}]             extra y-sorted drawings (NPCs, carried items)
 *     status(): text, steps(): [[label, done]]   HUD / deck content
 *     tick(dt, now), enter(), leave(), busy()   busy(): true while the location animates Zila (input waits)
 *   })
 * Large exterior worlds (Sprint 2 regional zones, docs/sprint2/ATLAS_REGIONAL.md):
 *     world: {w, h}                     world bigger than the 1536x1024 room canvas. FORMAT LOCK (Sprint 2 brief A):
 *                                       desktop / landscape show exactly the bedroom / Mixue window (1536x1024 units,
 *                                       same k and letterbox) and only scroll it with Zila; portrait uses the bedroom
 *                                       portrait camera (viewH, default ROOM_VH = 870, room.js ROOM height). Rooms
 *                                       without `world` (Bedroom V2, Mixue) are untouched; area defaults to the world
 *     tiles: [{src, x, y, w, h}]        background in chunks: an image is created only when its chunk is in view and
 *                                       released on leave (bounded memory, no giant preload)
 *     drawBg(g, view)                   or a function drawing the ground (blockouts)
 * Helpers for location code: ZLok.say(lines, after), ZLok.bark(text, speaker), ZLok.sheet(opts), ZLok.close().
 * ?lok=lama turns the kit off (the old maps run unchanged, for comparison).
 */
const ZLok = (() => {
  const ROOM_VH = 870;                             // room.js ROOM.b - ROOM.t: the bedroom portrait camera height
  'use strict';
  const q = new URLSearchParams(location.search);
  const OFF = q.get('lok') === 'lama';
  const $ = id => document.getElementById(id);
  const shell = $('shell') || document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hit = (r, x, y) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
  const defs = {};
  const st = { figur: [], after: null, target: null, cueKey: '', aKey: '', deckKey: '', deckCtxKey: null, dlgKey: '', hudKey: '', portrait: false, on: null,
    view: { k: 1, camX: 0, camY: 0, viewW: W, viewH: H, ox: 0, oy: 0, cam: false } };

  function define(def) {
    if (OFF) return null;
    def.img = new Image(); if (def.bg) def.img.src = def.bg;
    def.WW = def.world ? def.world.w : W; def.WH = def.world ? def.world.h : H;
    if (def.world && !def.area) def.area = { l: 0, t: 0, r: def.WW, b: def.WH };
    if (def.world && !def.walk) def.walk = { l: 0, t: 0, r: def.WW, b: def.WH };
    def.solids = def.solids || []; def.occ = def.occ || []; def.spots = def.spots || []; def.openings = def.openings || [];
    defs[def.id] = def;
    return def;
  }
  const cur = () => (typeof currentMap === 'string' && defs[currentMap]) || null;
  const has = id => !!defs[id];
  const panelOpen = () => !!($('zuSheet') && $('zuSheet').classList.contains('on')) || !!($('zuMoment') && $('zuMoment').classList.contains('on')) ||
    !!document.querySelector('.zl-modal.on');                // a location's own full-screen panel (e.g. the Mixue catalog)
  const overlayBusy = () => !!(cur() && cur().busy && cur().busy()) ||      // a location's own short animation (e.g. sitting down)
    (typeof travelMenuOpen !== 'undefined' && (travelMenuOpen || travelBusy)) ||
    (typeof mixueEating !== 'undefined' && mixueEating) || (typeof mixueSelfieBusy !== 'undefined' && mixueSelfieBusy);

  // ------------------------------------------------------------ conversation
  // Lines are "Name: text" (the name becomes the speaker; no name = Zila). They live in the base
  // game's dialog / di globals, so older code that sets dialog keeps working in these maps.
  function say(lines, after) {
    dialog = lines.slice(); di = 0; st.after = after || null; st.dlgKey = '';
  }
  function bark(text, speaker = 'Zila', ms = 2600) {
    if (dialog) return;
    ZDialog.bark({ speaker, text, ms, face: speaker === 'Zila' ? ZUI.portrait({ expr: ZUI.exprDari(text, 'senang'), size: 'xs', label: false }) : null });
  }
  function parse(line) {
    const m = /^([^:]{1,26}):\s+([\s\S]+)$/.exec(String(line));
    return m ? { who: m[1].trim(), text: m[2] } : { who: 'Zila', text: String(line) };
  }
  function advance() {
    if (ZDialog.typing) { ZDialog.complete(); return; }
    di++;
    if (di >= dialog.length) {
      dialog = null; di = 0; ZDialog.hide(); st.dlgKey = '';
      const a = st.after; st.after = null; if (a) a();
    }
  }
  function syncDialog() {
    const line = dialog ? dialog[di] : null;
    const key = line ? di + ':' + line : '';
    if (key === st.dlgKey) return;
    st.dlgKey = key;
    if (!line) { if (ZDialog.kind === 'say') ZDialog.hide(); return; }
    const { who, text } = parse(line);
    ZDialog.say({ speaker: who, text, face: who === 'Zila' ? ZUI.portrait({ expr: ZUI.exprDari(text, 'netral'), size: 'xs', label: false }) : null });
  }
  function sheet(o) { if (dialog) { dialog = null; di = 0; ZDialog.hide(); } return ZUI.sheet(o); }
  function close() { if (panelOpen()) vEnd(); }

  // ------------------------------------------------------------ proximity
  // Same probe as the bedroom (room.js roomClosest): a point 52 px in front of Zila's chest.
  function resolve(d) {
    if (dialog || vBusy() || panelOpen() || P.pose !== 'stand') return null;
    let fx = P.x, fy = P.y - 18; const reach = 52;
    if (P.dir === 'up') fy -= reach; if (P.dir === 'down') fy += reach;
    if (P.dir === 'left') fx -= reach; if (P.dir === 'right') fx += reach;
    let best = null, bd = 1e9;
    for (const o of d.spots) {
      if (o.when && !o.when()) continue;
      if (!(fx > o.x - 25 && fx < o.x + o.w + 25 && fy > o.y - 25 && fy < o.y + o.h + 25)) continue;
      const d2 = Math.hypot(Math.max(o.x - fx, 0, fx - o.x - o.w), Math.max(o.y - fy, 0, fy - o.y - o.h)) + o.w * o.h * 1e-6;
      if (d2 < bd) { bd = d2; best = o; }
    }
    return best;
  }
  const verb = o => typeof o.verb === 'function' ? o.verb(o) : o.verb;
  const label = o => typeof o.name === 'function' ? o.name() : o.name;

  // ------------------------------------------------------------ layout + camera
  function layout(d) {
    const portrait = innerHeight > innerWidth && innerWidth <= 900;
    document.body.classList.add('zl-on');
    document.body.classList.toggle('zl-portrait', portrait);
    const sr = shell.getBoundingClientRect(), cr = C.getBoundingClientRect(), v = st.view;
    if (portrait) {
      const a = d.area, dpr = Math.min(2, window.devicePixelRatio || 1);
      const pw = Math.round(cr.width * dpr), ph = Math.round(cr.height * dpr);
      if (pw > 0 && ph > 0 && (C.width !== pw || C.height !== ph)) { C.width = pw; C.height = ph; }
      let k = cr.height / (d.world ? Math.min(d.viewH || ROOM_VH, a.b - a.t) : a.b - a.t);
      if (cr.width / k > a.r - a.l) k = cr.width / (a.r - a.l);
      const viewW = cr.width / k, viewH = cr.height / k;
      const tx = clamp(P.x - viewW / 2, a.l, Math.max(a.l, a.r - viewW)), ty = clamp(P.y - 60 - viewH / 2, a.t, Math.max(a.t, a.b - viewH));
      const snap = !v.cam || reduced.matches;
      v.camX = snap ? tx : v.camX + (tx - v.camX) * 0.14; v.camY = snap ? ty : v.camY + (ty - v.camY) * 0.14;
      Object.assign(v, { k, viewW, viewH, ox: cr.left - sr.left, oy: cr.top - sr.top, cam: true, scroll: false });
      zilaRenderSizeDirty = false;                 // keep the base configure from undoing the camera
    } else {
      if (v.cam) zilaRenderSizeDirty = true;
      if (zilaRenderSizeDirty) zilaConfigureCanvas();
      const k = Math.min(cr.width / W, cr.height / H);
      // a large world is seen through exactly the bedroom / Mixue window (1536x1024, same k, same letterbox); only the
      // camera scrolls over the world (v.scroll), so framing, zoom and character scale stay identical
      let camX = 0, camY = 0;
      if (d.world) {
        const a = d.area, tx = clamp(P.x - W / 2, a.l, Math.max(a.l, a.r - W)), ty = clamp(P.y - 60 - H / 2, a.t, Math.max(a.t, a.b - H));
        const snap = !v.scroll || reduced.matches;
        camX = snap ? tx : v.camX + (tx - v.camX) * 0.14; camY = snap ? ty : v.camY + (ty - v.camY) * 0.14;
      }
      Object.assign(v, { k, camX, camY, viewW: W, viewH: H, ox: cr.left - sr.left + (cr.width - W * k) / 2, oy: cr.top - sr.top + (cr.height - H * k) / 2, cam: false, scroll: !!d.world });
    }
    st.portrait = portrait;
  }
  function begin() {                               // canvas transform for this frame
    const v = st.view;
    if (v.cam) {
      const s = C.width / v.viewW;
      X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, C.width, C.height);
      X.setTransform(s, 0, 0, s, -Math.round(v.camX * s), -Math.round(v.camY * s));   // whole device pixels, like the landscape path
    } else { X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, C.width, C.height); X.setTransform(C.width / W, 0, 0, C.height / H, -Math.round(v.camX * C.width / W), -Math.round(v.camY * C.height / H)); }
    X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high';
  }
  const toScreen = (x, y) => ({ x: st.view.ox + (x - st.view.camX) * st.view.k, y: st.view.oy + (y - st.view.camY) * st.view.k });
  function leave() {
    document.body.classList.remove('zl-on', 'zl-portrait');
    zilaRenderSizeDirty = true; st.view.cam = false;
    hideCue(); if (ZDialog.open) ZDialog.hide(); st.dlgKey = ''; st.deckKey = ''; st.deckCtxKey = null;   // the bedroom writes the same deck st.after = null;
    const a = $('interactBtn'); if (a) a.textContent = 'A'; st.aKey = '';
    hud.hidden = true; st.hudKey = '';
  }

  // ------------------------------------------------------------ drawing
  function drawOcc(d, o) {
    if (o.sprite) {                               // per-pixel cut-out (alpha layer, same pixels as the art)
      const s = o.sprite;
      if (!s.img.complete || !s.img.naturalWidth) return;
      // only where a figure stands behind it: Zila or an actor with a position (NPCs, #183)
      if (!st.figur.some(f => !(s.x > f.x + 90 || s.x + s.w < f.x - 90 || s.y > f.y + 24 || s.y + s.h < f.y - 170) && f.y < o.base)) return;
      X.drawImage(s.img, s.sx, s.sy, s.w, s.h, s.x, s.y, s.w, s.h);
      return;
    }
    X.save(); X.beginPath();
    for (const [x, y, w, h] of o.rects) X.rect(x, y, w, h);
    X.clip(); X.drawImage(d.img, 0, 0, d.WW, d.WH); X.restore();
  }
  function drawTarget(o) {
    const t = performance.now() / 1000, pulse = reduced.matches ? 0.8 : 0.6 + 0.35 * Math.sin(t * 4);
    const x = o.x - 6, y = o.y - 6, w = o.w + 12, h = o.h + 12, c = Math.min(22, w / 3, h / 3);
    X.save();
    X.fillStyle = `rgba(255,194,217,${0.05 + pulse * 0.05})`; X.fillRect(x, y, w, h);
    X.strokeStyle = `rgba(255,194,217,${pulse})`; X.lineWidth = 4; X.lineCap = 'square';
    X.beginPath();
    X.moveTo(x, y + c); X.lineTo(x, y); X.lineTo(x + c, y);
    X.moveTo(x + w - c, y); X.lineTo(x + w, y); X.lineTo(x + w, y + c);
    X.moveTo(x + w, y + h - c); X.lineTo(x + w, y + h); X.lineTo(x + w - c, y + h);
    X.moveTo(x + c, y + h); X.lineTo(x, y + h); X.lineTo(x, y + h - c);
    X.stroke(); X.restore();
  }
  // chunked background: only chunks in view are loaded and drawn; leave() releases them
  // Painted ground tiles: composited once into a cached canvas a little larger than the view, so each frame is
  // ONE drawImage (the same cost as Mixue's single painting). The cache is rebuilt only when the camera leaves
  // its margin or a tile finishes decoding — 9 separate 1024² resamples per frame cost 50 ms on A05 (F8).
  const TC = { c: null, x: 0, y: 0, w: 0, h: 0, d: null, dirty: true }, TM = 256;
  function loadTile(c) {
    const im = c.img = new Image(); im.decoding = 'async';
    im.onload = () => {
      if (c.img !== im) return;
      const done = bm => { if (c.img === im) { c.bm = bm || null; TC.dirty = true; } else if (bm) bm.close(); };
      if (typeof createImageBitmap === 'function') createImageBitmap(im).then(done, () => done(null)); else done(null);
    };
    im.src = c.src;
  }
  function drawTiles(d) {
    const v = st.view, vw = v.viewW, vh = v.viewH;
    if (TC.d !== d || TC.dirty || v.camX < TC.x || v.camY < TC.y || v.camX + vw > TC.x + TC.w || v.camY + vh > TC.y + TC.h) {
      const w = Math.ceil(vw + TM * 2), h = Math.ceil(vh + TM * 2);
      if (!TC.c) TC.c = document.createElement('canvas');
      if (TC.c.width !== w || TC.c.height !== h) { TC.c.width = w; TC.c.height = h; }
      TC.x = Math.floor(v.camX - TM); TC.y = Math.floor(v.camY - TM); TC.w = w; TC.h = h; TC.d = d; TC.dirty = false;
      const g = TC.c.getContext('2d'); g.clearRect(0, 0, w, h);
      for (const c of d.tiles) {
        if (c.x > TC.x + w || c.x + c.w < TC.x || c.y > TC.y + h || c.y + c.h < TC.y) continue;
        if (!c.img) loadTile(c);
        const src = c.bm || (c.img.complete && c.img.naturalWidth ? c.img : null);
        if (src) g.drawImage(src, c.x - TC.x, c.y - TC.y, c.w, c.h);
      }
    }
    X.drawImage(TC.c, TC.x, TC.y);
  }
  // Portrait camera: the single painting (Mixue) is resampled ONCE into a canvas at the screen's pixels per unit and then
  // copied 1:1 each frame. Resampling the whole 1536x1024 painting at 1.265 px/u every frame was the A05 portrait cost
  // (controlled runs, 360x800 DPR 2, 4x CPU, carrying 6 products: 27.5-38 fps with it, 56-60 fps without the painting).
  // Same filter ('high'), same pixels on screen, the art is untouched; rebuilt only when the scale changes (rotation).
  const BG = { c: null, s: 0, src: null };
  function drawPainting(d) {
    const v = st.view, s = C.width / v.viewW;
    if (!v.cam) { X.drawImage(d.img, 0, 0, d.WW, d.WH); return; }
    if (BG.src !== d.img || BG.s !== s) {
      if (!BG.c) BG.c = document.createElement('canvas');
      BG.c.width = Math.round(d.WW * s); BG.c.height = Math.round(d.WH * s);
      const g = BG.c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(d.img, 0, 0, BG.c.width, BG.c.height); BG.src = d.img; BG.s = s;
    }
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(BG.c, -Math.round(v.camX * s), -Math.round(v.camY * s));
    X.setTransform(s, 0, 0, s, -Math.round(v.camX * s), -Math.round(v.camY * s));
  }
  const releaseTiles = d => {
    if (d && d.tiles) for (const c of d.tiles) { if (c.bm) c.bm.close(); c.bm = null; c.img = null; }
    if (TC.c) { TC.c.width = TC.c.height = 0; } TC.c = null; TC.d = null; TC.dirty = true;
    if (BG.c) { BG.c.width = BG.c.height = 0; } BG.c = null; BG.src = null; BG.s = 0;
  };
  function draw(d) {
    begin();
    if (d.drawBg) d.drawBg(X, st.view);
    if (d.tiles) drawTiles(d);
    if (d.img.complete && d.img.naturalWidth) drawPainting(d);
    const list = [{ y: P.y, draw: () => drawPlayer() }];
    if (d.actors) list.push(...d.actors());
    st.figur = list.filter(a => a.x != null || a === list[0]).map(a => a === list[0] ? P : a);
    if (typeof ZTempat === 'object') list.push(...ZTempat.aktor(d.id));   // P1.4: items placed on this location's surfaces
    for (const o of d.occ) list.push({ y: o.base, occ: true, draw: () => drawOcc(d, o) });
    list.sort((a, b) => a.y - b.y || (a.occ ? 1 : 0) - (b.occ ? 1 : 0)).forEach(a => a.draw());
    if (d.overlay) d.overlay(X);
    if (st.target && !dialog) drawTarget(st.target);
  }

  // ------------------------------------------------------------ cue, deck, HUD
  const cue = $('zrCue'), aBtn = $('interactBtn'), deckInfo = $('zrDeckInfo'), deckCtx = $('zrDeckCtx');
  function hideCue() { if (cue) cue.classList.remove('on'); st.cueKey = ''; }
  function syncCue(d) {
    const t = st.target;
    const a = dialog ? '▸' : t ? verb(t) : 'A';
    if (a !== st.aKey && aBtn) { st.aKey = a; aBtn.textContent = a; }
    if (!cue) return;
    if (!t || st.portrait || dialog) { hideCue(); return; }
    const key = t.id + '|' + label(t) + '|' + verb(t);
    if (key !== st.cueKey) {
      st.cueKey = key;
      cue.innerHTML = '<b></b> · <span></span><kbd>E</kbd>';
      cue.firstChild.textContent = label(t); cue.querySelector('span').textContent = verb(t).toLowerCase();
      cue.classList.remove('on'); void cue.offsetWidth; cue.classList.add('on');
    }
    const p = toScreen(t.x + t.w / 2, t.y - 6), sr = shell.getBoundingClientRect();
    cue.style.left = clamp(p.x, 60, sr.width - 60) + 'px'; cue.style.top = Math.max(34, p.y) + 'px';
  }
  function syncDeck(d) {
    if (!st.portrait || !deckInfo) return;
    const t = st.target;
    const who = t ? '♡ DEKAT ' + label(t).toUpperCase() : d.name.toUpperCase();
    const txt = t ? label(t) + ' — tekan tombol untuk ' + verb(t).toLowerCase() : (d.status ? d.status() : '');
    const key = who + '|' + txt;
    if (key !== st.deckKey && !dialog) {
      st.deckKey = key;
      deckInfo.className = 'zrDeckInfo';
      deckInfo.innerHTML = '<div class="who"></div><div class="txt"></div>';
      deckInfo.firstChild.textContent = who; deckInfo.lastChild.textContent = txt;
    }
    // only when it changes: rewriting it every frame re-laid-out and repainted the portrait deck 60x a second (the A05
    // portrait regression of the Mixue Living Store, profiled: innerHTML from here was the top DOM cost per frame)
    const ctxKey = t ? label(t) + '|' + verb(t) : '';
    if (deckCtx && ctxKey !== st.deckCtxKey) {
      st.deckCtxKey = ctxKey;
      deckCtx.innerHTML = t ? '<b></b>' : 'joystick untuk jalan<br>ketuk lantai juga bisa';
      if (t) { deckCtx.firstChild.textContent = label(t); deckCtx.append(verb(t)); }
    }
  }
  // desktop / landscape HUD: location card (left) and today's steps here (right), bedroom panel style
  const hud = document.createElement('div'); hud.id = 'zlHud'; hud.hidden = true;
  hud.innerHTML = '<section class="zrPanelBox zlWing" id="zlHudL"><div class="zlProfile"><span id="zlFace"></span><div><div class="zlName">ZILA</div><div class="zlWhere" id="zlWhere"></div></div></div><div class="zlStatus" id="zlStatus"></div></section>' +
    '<section class="zrPanelBox zlWing" id="zlHudR"><div class="zrTitle">DI SINI <b id="zlCount"></b></div><div class="zrGoals" id="zlSteps"></div></section>';
  shell.appendChild(hud);
  const face = ZUI.portrait({ who: 'zila', expr: 'senang', size: '', label: false }); $('zlFace').replaceWith(face); face.id = 'zlFace';
  function syncHud(d) {
    hud.hidden = st.portrait;
    if (st.portrait) return;
    const steps = d.steps ? d.steps() : [];
    const key = d.id + '|' + (d.status ? d.status() : '') + '|' + JSON.stringify(steps) + '|' + Math.round(st.view.k * 100) + '|' + Math.round(st.view.ox);
    if (key === st.hudKey) return; st.hudKey = key;
    $('zlWhere').textContent = d.name; $('zlStatus').textContent = d.status ? d.status() : '';
    $('zlCount').textContent = steps.filter(s => s[1]).length + '/' + steps.length;
    $('zlSteps').replaceChildren(...steps.map(([l, done]) => { const r = document.createElement('div'); r.className = 'zrGoal' + (done ? ' done' : ''); r.innerHTML = '<i></i><span></span>'; r.lastChild.textContent = l; return r; }));
    const v = st.view, gutter = (d.area.l) * v.k, w = Math.min(230, Math.max(150, gutter - 16));
    const touch = document.body.classList.contains('zr-touch');
    hud.classList.toggle('compact', touch || gutter < 150);
    for (const [el, x] of [[$('zlHudL'), v.ox + 8], [$('zlHudR'), v.ox + (v.cam ? v.viewW : W) * v.k - w - 8]]) {
      el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(v.oy + 8) + 'px'; el.style.width = Math.round(w) + 'px';
    }
  }

  // ------------------------------------------------------------ hooks into the base game
  if (!OFF) {
    const prevBlocked = blocked;
    blocked = function (x, y) {
      const d = cur(); if (!d) return prevBlocked(x, y);
      const inWalk = x > d.walk.l && x < d.walk.r && y > d.walk.t && y < d.walk.b;
      if (!inWalk && !d.openings.some(r => hit(r, x, y))) return true;
      if (d.solids.some(s => x + 15 > s.x && x - 15 < s.x + s.w && y + 3 > s.y && y - 14 < s.y + s.h)) return true;
      return !!(d.blocked && d.blocked(x, y));
    };
    const prevNearest = nearest;
    nearest = function () { const d = cur(); return d ? resolve(d) : prevNearest(); };
    const prevInteract = interact;
    interact = function () {
      const d = cur(); if (!d) return prevInteract.apply(this, arguments);
      if (panelOpen() || overlayBusy()) return;
      if (dialog) { advance(); return; }
      if (vBusy() || P.pose !== 'stand') return;
      // a tapped object (navigation.js walks there, then calls interact with it forced as nearest)
      const f = prevNearest();
      const o = (f && f.act && f.cx !== undefined && (!f.when || f.when())) ? d.spots.find(s => s.id === f.id) : st.target || resolve(d);
      if (o && o.act) o.act(o);
    };
    const prevUpdate = update;
    update = function (dt) {
      const d = cur();
      if (d && (dialog || vBusy() || panelOpen() || (d.busy && d.busy()))) { P.moving = false; if (typeof vClear === 'function' && !dialog) vClear(); }
      else prevUpdate(dt);
      if (d && d.tick) d.tick(dt, performance.now());
    };
    const prevRender = render;
    render = function () {
      const d = cur();
      if (!d) { if (st.on) { if (defs[st.on].leave) defs[st.on].leave(); releaseTiles(defs[st.on]); leave(); st.on = null; } return prevRender.apply(this, arguments); }
      if (st.on !== d.id) { if (st.on) { if (defs[st.on].leave) defs[st.on].leave(); releaseTiles(defs[st.on]); } st.on = d.id; st.view.cam = false; st.view.scroll = false; if (d.enter) d.enter(); }
      if (typeof ZR === 'object' && ZR.layout) ZR.layout();      // lets the bedroom layer notice it is no longer active
      layout(d);
      st.target = resolve(d);
      if (d.nav) d.nav.splice(0, d.nav.length, ...d.spots.filter(o => !o.when || o.when()));   // navigation.js tap targets
      draw(d);
      syncDialog(); syncCue(d); syncDeck(d); syncHud(d);
    };
    const prevDrawDialog = drawDialog;
    drawDialog = function () { if (!cur()) return prevDrawDialog(); };
    // ZDialog: our viewport / controls while a location is active, the bedroom's otherwise
    const base = ZDialog.config || {};
    ZDialog.configure({
      viewport: () => {
        if (!cur()) return base.viewport ? base.viewport() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
        const v = st.view, cr = C.getBoundingClientRect(), sr = shell.getBoundingClientRect();
        if (v.cam) return { left: cr.left - sr.left, top: cr.top - sr.top, width: cr.width, height: cr.height };
        return { left: Math.max(v.ox, cr.left - sr.left), top: Math.max(v.oy, cr.top - sr.top), width: Math.min(W * v.k, cr.width), height: Math.min(H * v.k, cr.height) };
      },
      avoid: () => cur() ? (document.body.classList.contains('zr-touch') && !st.portrait ? [$('joystickZone'), $('mobileActions')].filter(Boolean) : []) : (base.avoid ? base.avoid() : []),
      onAdvance: () => { if (cur()) { if (dialog) interact(); } else if (base.onAdvance) base.onAdvance(); },
      hint: () => cur() ? (document.body.classList.contains('zr-touch') ? 'ketuk / A ▸' : 'E / klik ▸') : (base.hint ? base.hint() : 'ketuk ▸'),
    });
    if (deckInfo) deckInfo.addEventListener('click', () => { if (cur() && dialog) interact(); });
    // tap-to-walk with the portrait camera
    const prevToWorld = window.zrToWorld;
    window.zrToWorld = (cx, cy) => {
      if (!cur()) return prevToWorld ? prevToWorld(cx, cy) : null;
      const v = st.view; if (!v.cam && !v.scroll) return null;   // portrait camera, or a large world scrolled in the room window
      const sr = shell.getBoundingClientRect();
      return { x: (cx - sr.left - v.ox) / v.k + v.camX, y: (cy - sr.top - v.oy) / v.k + v.camY };
    };
  }

  const after = fn => { st.after = fn; };
  return { define, has, after, get current() { return cur(); }, say, bark, sheet, close, panelOpen, get view() { return st.view; }, get target() { return st.target; }, defs, off: OFF };
})();
