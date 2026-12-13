/* ZsRoom — room-first rework, layer 1.
 *
 * Loaded last (after navigation.js). It only acts while currentMap==='room';
 * every wrapper falls through to the previous function for other maps.
 *
 *  - clean background (no painted fake HUD, rug smudge repaired)
 *  - live HUD: mood, energy, real clock, three small goals a day, minimap
 *  - hybrid interactions: short bubble / action panel / special moment
 *  - proximity cue on the object itself instead of the grey "A" box
 *  - dialogue in a speech bubble (or in the control deck on portrait phones)
 *  - portrait phone shell: room camera in the top ~72%, control deck below
 *
 * State is kept in localStorage under 'zsroom-kamar-v1'.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const shell = $('shell');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------------------------------------------------------------- data
  const ROOM = { l: 180, t: 6, r: 1337, b: 876 };           // inner frame of the art
  const CLEAN_BG = 'assets/kamar/latar-kamar-bersih.webp';
  const STORE = 'zsroom-kamar-v1';
  const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  // name shown on the cue, verb on the A button / key hint
  const LABEL = {
    bed: ['Kasur', 'Rebahan'], nightstand: ['Lampu tidur', 'Lampu'], window: ['Jendela', 'Lihat'],
    vanity: ['Meja rias', 'Dandan'], wardrobe: ['Lemari', 'Lemari'], mirror: ['Cermin', 'Ngaca'],
    desk: ['Laptop', 'Laptop'], bookshelf: ['Rak buku', 'Lihat'], cat: ['Oyen', 'Elus'],
    catbed: ['Kasur kucing', 'Sapa'], table: ['Meja teh', 'Minum'], door: ['Pintu', 'Keluar'],
  };

  // small goals; three are picked per day
  const GOALS = {
    cat: ['Elus Oyen', 'cat'], vanity: ['Dandan di meja rias', 'vanity'], wardrobe: ['Pilih baju hari ini', 'wardrobe'],
    window: ['Lihat ke luar jendela', 'window'], desk: ['Buka laptop', 'desk'], book: ['Baca komik di rak', 'bookshelf'],
    lamp: ['Atur lampu tidur', 'nightstand'], mirror: ['Ngaca sebentar', 'mirror'], tea: ['Minum teh hangat', 'table'],
  };
  // mood / energy change per event, with a cooldown so it cannot be farmed
  const EFFECT = {
    cat: [6, 0], vanity: [8, -3], wardrobe: [5, 0], mirror: [4, 0], window: [3, 0], desk: [3, -2],
    book: [6, -2], lamp: [2, 0], tea: [2, 10], bed: [2, 22], journal: [4, 0],
    study: [5, -4], photos: [5, 0], rest: [1, 12],
  };

  const T = () => ZILA_LINES.room;          // all lines live in kamar/dialog.js

  // --------------------------------------------------------------- state
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function pickGoals(key) {
    let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const pool = Object.keys(GOALS), out = [];
    while (out.length < 3) { h = (h * 1103515245 + 12345) >>> 0; const g = pool[h % pool.length]; if (!out.includes(g)) out.push(g); }
    return out;
  }
  function freshDay(prev) {
    const day = today();
    return { day, mood: prev ? Math.round(prev.mood * 0.5 + 35) : 70, energy: prev ? Math.max(prev.energy, 75) : 80,
      goals: pickGoals(day), done: {}, lamp: prev ? prev.lamp : true, celebrated: false, sapa: false };
  }
  let S;
  try { S = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { S = null; }
  if (!S || typeof S !== 'object' || !Array.isArray(S.goals)) S = freshDay(null);
  else if (S.day !== today()) S = freshDay(S);
  let dirty = true;
  const cooldown = {};
  function save() { if (!dirty) return; dirty = false; try { localStorage.setItem(STORE, JSON.stringify(S)); } catch { } }
  setInterval(save, 4000);
  addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  addEventListener('pagehide', save);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const moodWord = m => m >= 85 ? 'berbunga-bunga ♡' : m >= 65 ? 'ceria' : m >= 45 ? 'biasa aja' : m >= 25 ? 'agak bete' : 'lagi sedih';
  const partOfDay = (h = new Date().getHours()) => h >= 4 && h < 10 ? 'pagi' : h < 15 && h >= 10 ? 'siang' : h < 18 && h >= 15 ? 'sore' : 'malam';
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ------------------------------------------------------------ DOM build
  shell.insertAdjacentHTML('beforeend', `
<div id="zrHud" aria-live="off">
  <div class="zrWing" id="zrHudL">
    <section class="zrPanelBox">
      <div class="zrProfile">
        <div class="zrAvatar" id="zrAvatar"></div>
        <div><div class="zrName">ZILA</div><div class="zrMoodWord" id="zrMoodWord"></div></div>
      </div>
      <div class="zrStat"><span class="ic">♥</span><div class="zrBar mood" id="zrMoodBar"><i></i></div><span id="zrMoodVal"></span></div>
      <div class="zrStat"><span class="ic">⚡</span><div class="zrBar energy" id="zrEnergyBar"><i></i></div><span id="zrEnergyVal"></span></div>
    </section>
    <section class="zrPanelBox zrDeskOnly zrHideCompact">
      <div class="zrTitle">KONTROL <b>♡</b></div>
      <div class="zrKeys"><kbd>WASD</kbd><span>jalan</span><kbd>E</kbd><span>interaksi</span><kbd>Shift</kbd><span>lari</span><kbd>Klik</kbd><span>jalan ke situ</span></div>
    </section>
  </div>
  <div class="zrWing" id="zrHudR">
    <section class="zrPanelBox">
      <div class="zrClock"><span class="ic" id="zrClockIc">☾</span><span id="zrClock">--:--</span></div>
      <div class="zrDay" id="zrDay"></div>
    </section>
    <section class="zrPanelBox">
      <div class="zrTitle">HARI INI <b id="zrGoalCount">0/3</b></div>
      <div class="zrGoals" id="zrGoals"></div>
    </section>
    <section class="zrPanelBox zrHideCompact">
      <div class="zrTitle">LOKASI <b>⌂</b></div>
      <canvas class="zrMini" id="zrMini" width="232" height="174" aria-hidden="true"></canvas>
      <div class="zrLoc">Kamar Zila</div>
    </section>
  </div>
</div>
<div id="zrTopbar">
  <div class="zrPanelBox stats">
    <div class="row"><span>♥</span><div class="zrBar mood" id="zrMoodBar2"><i></i></div></div>
    <div class="row"><span>⚡</span><div class="zrBar energy" id="zrEnergyBar2"><i></i></div></div>
  </div>
  <button class="zrPanelBox time" id="zrTimeBtn" aria-label="Lihat jurnal hari ini"><b id="zrClock2">--:--</b><br><span id="zrGoal2">Hari ini 0/3</span></button>
</div>
<div id="zrCue" aria-hidden="true"></div>
<div id="zrBubble" role="status" aria-live="polite"></div>
<div id="zrDeck">
  <div class="zrDeckInfo" id="zrDeckInfo"></div>
  <div class="zrDeckCtx" id="zrDeckCtx"></div>
</div>
<div id="zrToast" class="zrPanelBox" role="status" aria-live="polite"></div>
`);

  // ------------------------------------------------------------- the view
  // Maps logical 1536x1024 coordinates to CSS pixels inside #shell.
  // In the portrait room the canvas becomes a camera that follows Zila.
  const view = { ox: 0, oy: 0, k: 1, camX: 0, camY: 0, viewW: W, viewH: H, sr: null, cr: null };
  const mode = { room: false, portrait: false, touch: false, dirty: true };
  function computeMode() {
    const touch = matchMedia('(pointer:coarse)').matches || innerWidth <= 760;
    const portrait = innerHeight > innerWidth && innerWidth <= 900;
    const room = currentMap === 'room';
    if (room !== mode.room || portrait !== mode.portrait || touch !== mode.touch) {
      const leavingPortraitRoom = mode.room && mode.portrait && !(room && portrait);
      mode.room = room; mode.portrait = portrait; mode.touch = touch;
      document.body.classList.toggle('zr-room', room);
      document.body.classList.toggle('zr-touch', touch);
      document.body.classList.toggle('zr-portrait', room && portrait);
      if (leavingPortraitRoom) zilaRenderSizeDirty = true;
      mode.dirty = true;
      if (!room) { hideCue(); hideBubble(true); if (typeof ZDialog === 'object') ZDialog.hide(); }
    }
  }
  function measure() {
    view.sr = shell.getBoundingClientRect();
    view.cr = C.getBoundingClientRect();
    mode.dirty = false;
    updateView();
    layoutHud();
  }
  addEventListener('resize', () => { mode.dirty = true; });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { mode.dirty = true; }).observe(shell);

  function updateView() {
    const sr = view.sr, cr = view.cr;
    if (mode.room && mode.portrait) {
      // camera: show the full room height, follow Zila horizontally
      const vh = ROOM.b - ROOM.t;
      let k = cr.height / vh;
      if (cr.width / k > ROOM.r - ROOM.l) k = cr.width / (ROOM.r - ROOM.l);
      const viewW = cr.width / k, viewH = cr.height / k;
      const tx = clamp(P.x - viewW / 2, ROOM.l, ROOM.r - viewW);
      const ty = clamp(P.y - 60 - viewH / 2, ROOM.t, Math.max(ROOM.t, ROOM.b - viewH));
      const snap = !view.portraitActive || reduced.matches;
      view.camX = snap ? tx : view.camX + (tx - view.camX) * 0.14;
      view.camY = snap ? ty : view.camY + (ty - view.camY) * 0.14;
      view.k = k; view.viewW = viewW; view.viewH = viewH;
      view.ox = cr.left - sr.left; view.oy = cr.top - sr.top;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const pw = Math.round(cr.width * dpr), ph = Math.round(cr.height * dpr);
      if (C.width !== pw || C.height !== ph) { C.width = pw; C.height = ph; }
      const s = (C.width / cr.width) * k;
      X.setTransform(s, 0, 0, s, -view.camX * s, -view.camY * s);
      X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high';
      zilaRenderSizeDirty = false;            // keep the old configure from undoing the camera
      view.portraitActive = true;
    } else {
      const k = Math.min(cr.width / W, cr.height / H);
      view.k = k; view.camX = 0; view.camY = 0; view.viewW = W; view.viewH = H;
      view.ox = cr.left - sr.left + (cr.width - W * k) / 2;
      view.oy = cr.top - sr.top + (cr.height - H * k) / 2;
      view.portraitActive = false;
    }
  }
  const toScreen = (x, y) => ({ x: view.ox + (x - view.camX) * view.k, y: view.oy + (y - view.camY) * view.k });
  // used by navigation.js (tap-to-walk) so taps land correctly with the camera
  window.zrToWorld = (cx, cy) => {
    if (!view.sr || currentMap !== 'room') return null;   // other maps keep navigation.js's own mapping
    return { x: (cx - view.sr.left - view.ox) / view.k + view.camX, y: (cy - view.sr.top - view.oy) / view.k + view.camY };
  };

  // -------------------------------------------------------------- HUD
  const hudL = $('zrHudL'), hudR = $('zrHudR');
  function placeWing(el, x, y, w, u, compact, maxH) {
    el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px'; el.style.width = Math.round(w) + 'px';
    el.style.maxHeight = maxH ? Math.round(maxH) + 'px' : ''; el.style.setProperty('--u', u.toFixed(3));
    el.classList.toggle('zrCompact', compact);
  }
  function layoutHud() {
    if (!mode.room || mode.portrait) return;
    const sw = W * view.k, sh = H * view.k, sx = view.ox, sy = view.oy;
    const gutter = sx;                                   // space beside the stage
    if (mode.touch && gutter >= 118) {                   // phone landscape with side gutters
      const w = gutter - 16, u = clamp(w / 190, 0.6, 0.95);
      placeWing(hudL, 8, 8, w, u, true, view.sr.height - 150);
      placeWing(hudR, view.sr.width - gutter + 8, 8, w, u, true, view.sr.height - 170);
    } else if (mode.touch) {                             // no gutters: small cards in the frame corners
      const u = clamp(view.k * 1.25, 0.55, 0.8), w = 175 * u;
      placeWing(hudL, sx + 6, sy + 6, w, u, true);
      placeWing(hudR, sx + sw - w - 6, sy + 6, w, u, true);
    } else {                                             // desktop: inside the frame columns
      const u = clamp(view.k * 1.12, 0.62, 1.25), w = 190 * view.k;
      placeWing(hudL, sx + 8 * view.k, sy + 18 * view.k, w, u, sh < 520);
      placeWing(hudR, sx + sw - w - 8 * view.k, sy + 18 * view.k, w, u, sh < 520);
    }
  }

  let hudShown = '';
  // Profile picture: a portrait crest (kamar/ui.js), not a shrunken walk sprite.
  // Its expression follows mood and energy; activities can override it briefly.
  const avatar = ZUI.portrait({ who: 'zila', expr: 'netral', size: '', label: false });
  $('zrAvatar').replaceWith(avatar); avatar.id = 'zrAvatar'; avatar.classList.add('zrAvatar');
  let exprHold = null;                                   // {expr, until}
  function moodExpr() {
    if (exprHold && performance.now() < exprHold.until) return exprHold.expr;
    if (S.energy < 22) return 'capek';
    if (S.mood >= 82) return 'senang';
    if (S.mood < 30) return 'sedih';
    return 'netral';
  }
  function renderHud() {
    ZUI.setPortrait(avatar, { expr: moodExpr(), label: false });
    const d = new Date(), hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    const part = partOfDay(d.getHours());
    const doneCount = S.goals.filter(g => S.done[g]).length;
    const key = [Math.round(S.mood), Math.round(S.energy), hh + mm, doneCount, S.goals.join()].join('|');
    if (key === hudShown) return; hudShown = key;
    const m = Math.round(S.mood), e = Math.round(S.energy);
    $('zrMoodWord').textContent = 'Mood: ' + moodWord(m);
    $('zrMoodVal').textContent = m; $('zrEnergyVal').textContent = e;
    for (const id of ['zrMoodBar', 'zrMoodBar2']) { $(id).firstChild.style.width = m + '%'; $(id).classList.toggle('low', m < 25); }
    for (const id of ['zrEnergyBar', 'zrEnergyBar2']) { $(id).firstChild.style.width = e + '%'; $(id).classList.toggle('low', e < 20); }
    $('zrClock').textContent = $('zrClock2').textContent = hh + ':' + mm;
    $('zrClockIc').textContent = part === 'malam' ? '☾' : part === 'sore' ? '◐' : '☀';
    $('zrDay').textContent = DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' · ' + part[0].toUpperCase() + part.slice(1);
    $('zrGoalCount').textContent = doneCount + '/3';
    $('zrGoal2').textContent = 'Hari ini ' + doneCount + '/3';
    $('zrGoals').replaceChildren(...S.goals.map(g => {
      const row = document.createElement('div'); row.className = 'zrGoal' + (S.done[g] ? ' done' : '');
      row.innerHTML = '<i></i><span></span>'; row.lastChild.textContent = GOALS[g][0]; return row;
    }));
  }

  // minimap: the cleaned room, Zila's dot, twinkles on today's open goals
  const mini = $('zrMini'), mg = mini.getContext('2d');
  let miniAt = 0;
  function renderMini(now) {
    if (now - miniAt < 180 || !mode.room || mode.portrait || hudR.classList.contains('zrCompact')) return;
    miniAt = now;
    const sx = mini.width / (ROOM.r - ROOM.l), sy = mini.height / (ROOM.b - ROOM.t);
    mg.clearRect(0, 0, mini.width, mini.height);
    if (A_BG && A_BG.complete) { mg.globalAlpha = 0.85; mg.drawImage(A_BG, ROOM.l, ROOM.t, ROOM.r - ROOM.l, ROOM.b - ROOM.t, 0, 0, mini.width, mini.height); mg.globalAlpha = 1; }
    const tw = 0.5 + 0.5 * Math.sin(now / 300);
    for (const g of S.goals) {
      if (S.done[g]) continue;
      const o = interactables.find(o => o.id === GOALS[g][1]); if (!o) continue;
      mg.fillStyle = `rgba(244,197,111,${0.45 + tw * 0.5})`;
      mg.beginPath(); mg.arc((o.x + o.w / 2 - ROOM.l) * sx, (o.y + o.h / 2 - ROOM.t) * sy, 4, 0, 7); mg.fill();
    }
    const px = (P.x - ROOM.l) * sx, py = (P.y - 20 - ROOM.t) * sy;
    mg.fillStyle = '#2a1222'; mg.beginPath(); mg.arc(px, py, 6, 0, 7); mg.fill();
    mg.fillStyle = '#ff9cc4'; mg.beginPath(); mg.arc(px, py, 4, 0, 7); mg.fill();
  }

  // ----------------------------------------------------------- feedback
  let toastTimer = null;
  function toast(html) {
    const t = $('zrToast'); t.innerHTML = html; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
  }
  let puasKe = 0;
  function event(id) {
    const eff = EFFECT[id];
    const now = performance.now();
    if (eff && !(cooldown[id] > now)) {
      cooldown[id] = now + 60000;
      S.mood = clamp(S.mood + eff[0], 0, 100); S.energy = clamp(S.energy + eff[1], 0, 100); dirty = true;
    }
    const g = id === 'tea' ? 'tea' : id;
    if (S.goals.includes(g) && !S.done[g]) {
      S.done[g] = true; dirty = true;
      const n = S.goals.filter(x => S.done[x]).length;
      toast('♡ <b>' + GOALS[g][0] + '</b> · ' + n + '/3');
      if (n === 3 && !S.celebrated) { S.celebrated = true; S.mood = clamp(S.mood + 10, 0, 100); setTimeout(celebrate, 900); }
      else if (n < 3) setTimeout(() => {                // after the activity's own line, if the room is quiet
        if (currentMap === 'room' && !dialog && !vBusy() && !panelOpen() && !(say && say.until > performance.now())) sayLine(T().puas[puasKe++ % T().puas.length], 2600);
      }, 3000);
    }
  }

  // ------------------------------------------------- bubble + dialogue
  const bubble = $('zrBubble'), deckInfo = $('zrDeckInfo'), deckCtx = $('zrDeckCtx');
  let say = null;             // {text, until}
  let dialogShown = null;
  function sayLine(text, ms = 2700, expr) {
    say = { text, until: performance.now() + ms, expr: expr || null }; dialogShown = null;
    if (expr) exprHold = { expr, until: performance.now() + ms + 1500 };
  }
  function hideBubble(all) { bubble.classList.remove('on', 'dialog'); if (all) say = null; }
  // Conversations and remarks go to the bottom dialogue box (kamar/zdialog.js), never over
  // Zila or the middle of the screen. The old #zrBubble stays in the DOM, unused.
  ZDialog.configure({
    viewport: () => {
      if (!view.sr) return { left: 0, top: 0, width: innerWidth, height: innerHeight };
      if (mode.portrait) return { left: view.cr.left - view.sr.left, top: view.cr.top - view.sr.top, width: view.cr.width, height: view.cr.height };
      const l = Math.max(view.ox, view.cr.left - view.sr.left), t = Math.max(view.oy, view.cr.top - view.sr.top);
      return { left: l, top: t, width: Math.min(W * view.k, view.cr.width), height: Math.min(H * view.k, view.cr.height) };
    },
    avoid: () => mode.touch && !mode.portrait ? [$('joystickZone'), $('mobileActions')] : [],
    onAdvance: () => { if (dialog) interact(); },
    hint: () => mode.touch ? 'ketuk / A ▸' : 'E / klik ▸',
  });
  let zdPlaced = 0;
  function syncBubble(now) {
    if (!mode.room) return;
    const line = dialog ? dialog[di] : null;
    const want = line ? 'd:' + di + ':' + line : (say && now < say.until && !vBusy()) ? 's:' + say.text : '';
    if (want !== dialogShown) {
      dialogShown = want;
      if (line) ZDialog.say({ speaker: 'Zila', text: line, face: ZUI.portrait({ expr: ZUI.exprDari(line, moodExpr()), size: 'xs', label: false }) });
      else if (want) ZDialog.bark({ speaker: 'Zila', text: say.text, ms: say.until - now, face: ZUI.portrait({ expr: say.expr || ZUI.exprDari(say.text, moodExpr()), size: 'xs', label: false }) });
      else if (ZDialog.open) ZDialog.hide();
      deckIdle(true);
    }
    if (ZDialog.open && now - zdPlaced > 300) { zdPlaced = now; ZDialog.place(); }
  }
  // E / A / click on the box: finish the typewriter line first, then continue
  const prevInteractZD = interact;
  interact = function () {
    if (currentMap === 'room' && dialog && ZDialog.typing) { ZDialog.complete(); return; }
    return prevInteractZD.apply(this, arguments);
  };
  deckInfo.addEventListener('click', () => { if (dialog) interact(); });

  let deckShown = '';
  function deckIdle(force) {
    if (!mode.portrait || !mode.room || (dialog && !force)) return;
    const t = currentTarget;
    const open = S.goals.filter(g => !S.done[g]).map(g => GOALS[g][0]);
    const text = t ? LABEL[t.id][0] + ' — tekan tombol untuk ' + LABEL[t.id][1].toLowerCase()
      : open.length ? 'Rencana kecil: ' + open.join(' · ') : 'Semua rencana hari ini beres ♡ bebas main di kamar.';
    const key = 'i:' + text;
    if (key === deckShown && !force) return; deckShown = key;
    deckInfo.className = 'zrDeckInfo';
    deckInfo.innerHTML = '<div class="who">' + (t ? '♡ DEKAT ' + LABEL[t.id][0].toUpperCase() : 'KAMAR ZILA') + '</div><div class="txt"></div>';
    deckInfo.querySelector('.txt').textContent = text;
  }

  // ------------------------------------------------------- proximity
  const cue = $('zrCue'), aBtn = $('interactBtn');
  let currentTarget = null, cueShown = '', aShown = '';
  const deskZone = () => P.x > 330 && P.x < 585 && P.y > 500 && P.y < 760;   // same zone as the base interact()
  const DESK = interactables.find(o => o.id === 'desk');
  // The base nearest() returns the FIRST listed object in reach, so standing at
  // the bookshelf picked the bed. Here: closest object, smaller one on a tie.
  function roomClosest() {
    let fx = P.x, fy = P.y - 18; const reach = 52;
    if (P.dir === 'up') fy -= reach; if (P.dir === 'down') fy += reach;
    if (P.dir === 'left') fx -= reach; if (P.dir === 'right') fx += reach;
    let best = null, bd = 1e9;
    for (const o of interactables) {
      if (!(fx > o.x - 25 && fx < o.x + o.w + 25 && fy > o.y - 25 && fy < o.y + o.h + 25)) continue;
      const dx = Math.max(o.x - fx, 0, fx - o.x - o.w), dy = Math.max(o.y - fy, 0, fy - o.y - o.h);
      const d = Math.hypot(dx, dy) + o.w * o.h * 1e-6;
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }
  function resolveTarget() {
    if (currentMap !== 'room' || dialog || vBusy() || P.pose !== 'stand' || panelOpen()) return null;
    const o = roomClosest();
    if (o) return o;
    return deskZone() ? DESK : null;
  }
  function hideCue() { cue.classList.remove('on'); cueShown = ''; }
  function syncCue() {
    currentTarget = resolveTarget();
    const t = currentTarget;
    const aText = !mode.room ? 'A' : dialog ? '▸' : t ? LABEL[t.id][1] : 'A';
    if (aText !== aShown && aBtn) { aShown = aText; aBtn.textContent = aText; }
    if (!t || mode.portrait) { hideCue(); deckIdle(false); deckCtx.innerHTML = t ? '<b>' + LABEL[t.id][0] + '</b>' + LABEL[t.id][1] : 'joystick untuk jalan<br>ketuk lantai juga bisa'; return; }
    const key = t.id + (t.id === 'nightstand' ? S.lamp : '');
    if (key !== cueShown) {
      cueShown = key;
      cue.innerHTML = '<b>' + LABEL[t.id][0] + '</b> · ' + (t.id === 'nightstand' ? (S.lamp ? 'matikan' : 'nyalakan') : LABEL[t.id][1].toLowerCase()) + '<kbd>E</kbd>';
      cue.classList.remove('on'); void cue.offsetWidth; cue.classList.add('on');
    }
    const p = toScreen(t.x + t.w / 2, t.y - 6);
    cue.style.left = clamp(p.x, 60, view.sr.width - 60) + 'px';
    cue.style.top = Math.max(34, p.y) + 'px';
  }

  // ------------------------------------------------- canvas: light + cue
  const prevDrawPrompt = drawPrompt;
  drawPrompt = function () {
    if (currentMap !== 'room') return prevDrawPrompt();
    const t = performance.now() / 1000;
    drawLight(t);
    drawGoalTwinkles(t);
    const o = currentTarget;
    if (!o || dialog) return;
    const pulse = reduced.matches ? 0.8 : 0.6 + 0.35 * Math.sin(t * 4);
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
  };
  function drawLight(t) {
    X.save();
    if (S.lamp) {
      const flick = reduced.matches ? 0 : Math.sin(t * 2.3) * 0.015;
      const g = X.createRadialGradient(490, 236, 10, 490, 236, 300);
      g.addColorStop(0, `rgba(255,205,135,${0.2 + flick})`); g.addColorStop(1, 'rgba(255,205,135,0)');
      X.globalCompositeOperation = 'screen'; X.fillStyle = g; X.fillRect(190, 0, 600, 560);
    } else {
      X.fillStyle = 'rgba(16,14,46,0.42)'; X.fillRect(ROOM.l, ROOM.t, ROOM.r - ROOM.l, ROOM.b - ROOM.t);
      const g = X.createRadialGradient(728, 150, 20, 728, 150, 360);
      g.addColorStop(0, 'rgba(140,170,255,0.14)'); g.addColorStop(1, 'rgba(140,170,255,0)');
      X.globalCompositeOperation = 'screen'; X.fillStyle = g; X.fillRect(360, 0, 740, 560);
    }
    X.restore();
  }
  function drawGoalTwinkles(t) {
    if (dialog || vBusy()) return;
    X.save();
    S.goals.forEach((gId, i) => {
      if (S.done[gId]) return;
      const o = interactables.find(o => o.id === GOALS[gId][1]); if (!o) return;
      const a = reduced.matches ? 0.7 : 0.35 + 0.45 * Math.max(0, Math.sin(t * 2.2 + i * 2.1));
      const x = o.x + o.w - 10, y = o.y + 6, r = 9;
      X.globalAlpha = a; X.fillStyle = '#ffe3a1';
      X.beginPath(); X.moveTo(x, y - r); X.lineTo(x + 2.5, y - 2.5); X.lineTo(x + r, y); X.lineTo(x + 2.5, y + 2.5);
      X.lineTo(x, y + r); X.lineTo(x - 2.5, y + 2.5); X.lineTo(x - r, y); X.lineTo(x - 2.5, y - 2.5); X.closePath(); X.fill();
    });
    X.restore();
  }
  const prevDrawDialog = drawDialog;
  drawDialog = function () { if (currentMap !== 'room') return prevDrawDialog(); /* drawn as DOM bubble */ };

  // ------------------------------------------- panels + moments (ZUI)
  // Every panel and card now goes through kamar/ui.js, so desk, bookshelf, bed,
  // journal and celebrations share one look with wardrobe, makeup and cat.
  const panelOpen = () => document.getElementById('zuSheet').classList.contains('on') || document.getElementById('zuMoment').classList.contains('on');
  const closeAll = () => vEnd();
  function journalMoment() {
    const d = new Date();
    const n = S.goals.filter(g => S.done[g]).length;
    const J = T().journal, note = n === 3 ? J.all : n ? J.some(n) : J.none;
    const entry = (S.journal || {})[S.day];
    return ZUI.moment({
      kicker: DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' · mood ' + moodWord(Math.round(S.mood)), title: 'Jurnal Zila', stamp: n + '/3',
      expr: n === 3 ? 'senang' : 'netral',
      text: entry ? '“' + entry.text + '”' : '“' + note + '”',
      list: S.goals.map(g => [GOALS[g][0], !!S.done[g]]),
      foot: 'ketuk di mana saja untuk tutup',
    });
  }
  function celebrate() {
    const ok = currentMap === 'room' && ZUI.moment({ kicker: 'Momen kecil', title: 'Hari yang manis ♡', expr: 'senang', stamp: '3/3',
      text: T().celebrate.replace(/<br>/g, ' '), foot: 'mood +10 · ketuk untuk lanjut' });
    if (!ok) setTimeout(celebrate, 1500);                // try again once Zila is free
  }
  $('zrTimeBtn').addEventListener('click', () => { if (!vBusy()) journalMoment(); });

  // ------------------------------------------------- room interactions
  // id -> handler. Small = bubble, important = activity sheet, special = moment.
  const MINE = {
    window() { sayLine(pick(T().window[partOfDay()]), 2700); event('window'); },      // face: the line's own (ZILA_EKSPRESI)
    nightstand() {
      S.lamp = !S.lamp; dirty = true; cueShown = '';
      sayLine(S.lamp ? T().lampOn : T().lampOff, 2300);
      event('lamp');
    },
    table() {
      if (cooldown.teaReady > performance.now()) { sayLine(T().teaEmpty); return; }
      cooldown.teaReady = performance.now() + 90000;
      sayLine(T().tea, 2700, 'senang'); event('tea');
    },
    bookshelf() {
      const B = T().shelf;
      ZUI.sheet({
        kicker: 'Rak buku', title: 'Mau baca apa?', expr: 'netral', line: T().bookPrompt,
        art: ZUI.crop(cleanBg, 205, 430, 150, 270, 300), tag: 'RAK · KOMIK & NOVEL',
        actions: [
          { label: 'Baca komik', sub: B.comicSub, icon: 'journal', primary: true, fn: () => { closeAll(); sayLine(pick(T().book), 2700); event('book'); } },
          { label: 'Tulis jurnal', sub: B.journalSub, icon: 'pen', fn: () => { closeAll(); setTimeout(() => ZDesk.journal(), 30); } },
          { label: 'Rapihin rak', sub: B.tidySub, icon: 'sparkle', fn: () => { closeAll(); sayLine(T().tidy); } },
          { label: 'Nanti aja', icon: 'close', ghost: true, fn: closeAll },
        ],
      });
    },
  };

  // existing room features, dispatched by the same target the cue shows.
  // Desk and bed no longer swap in a seated / lying sprite (always pink); they open
  // activity sheets from kamar/aktivitas.js while Zila keeps standing.
  const ROUTE = {
    wardrobe: () => lOpen('wardrobe'), mirror: () => lOpen('mirror'), cat: () => lOpen('cat'), catbed: () => lOpen('cat'),
    vanity: () => startMakeup(),
    bed: () => ZBed.open(),
    desk: () => ZDesk.open(),
  };
  const prevInteract = interact;
  interact = function () {
    if (currentMap !== 'room') return prevInteract.apply(this, arguments);
    if (panelOpen()) return;
    if (!dialog && !vBusy() && P.pose === 'stand') {
      // tap-to-walk (navigation.js) forces its object through nearest(); it carries cx/cy
      const forced = nearest();
      const o = forced && forced.cx !== undefined ? forced : resolveTarget();
      if (o && MINE[o.id]) { MINE[o.id](o); return; }
      if (o && ROUTE[o.id]) { ROUTE[o.id](); return; }
    }
    return prevInteract.apply(this, arguments);
  };

  // hooks into the existing room features, for goals / mood
  const hook = (name, id) => {
    const prev = window[name]; if (typeof prev !== 'function') return;
    window[name] = function () { const r = prev.apply(this, arguments); if (currentMap === 'room') event(typeof id === 'function' ? id.apply(this, arguments) : id); return r; };
  };
  if (typeof lOpen === 'function') {
    const prevL = lOpen;
    lOpen = function (page) { prevL(page); if (L.page === page) event(page); };
  }
  hook('startMakeup', 'vanity');
  hook('openLaptop', 'desk');
  hook('openSleepMenu', 'bed');

  // ------------------------------------------------------- per frame
  let lowWarned = false;
  const prevUpdate = update;
  update = function (dt) {
    P.speed = (typeof zWalkV2 === 'function' ? zWalkV2() : currentMap === 'room') ? 110 : 165;   // walk contract v2: bedroom + district locations; every other map keeps main's 165
    const f0 = P.frame;
    prevUpdate(dt);
    if (currentMap !== 'room') return;
    if (P.moving && P.frame === f0) P.frame += dt * 8;      // same 8 fps cadence for key and tap walking
    if (S.day !== today()) { S = freshDay(S); dirty = true; hudShown = ''; }
    if (P.moving) {
      const run = keys.ShiftLeft || keys.ShiftRight;
      S.energy = clamp(S.energy - dt * (run ? 0.12 : 0.03), 0, 100); dirty = true;
      if (S.energy < 20 && !lowWarned && !dialog) { lowWarned = true; sayLine(T().tired, 3200); }
    }
    if (S.energy > 30) lowWarned = false;
    // K1 "kamar hidup": the first quiet moment in the room on a new day, she says how the day starts for her
    // (sleepy in the morning, surprised it is already noon...). Once per day; never over a conversation or popup.
    if (S.sapa === false && !dialog && !vBusy() && !panelOpen() && !P.moving && performance.now() > 2500) {
      S.sapa = true; dirty = true; sayLine(pick(T().bangun[partOfDay()]), 3400);
    }
  };

  const cleanBg = new Image();
  cleanBg.src = CLEAN_BG;
  const prevRender = render;
  render = function () {
    computeMode();
    if (mode.dirty) measure();
    if (mode.room && cleanBg.complete && cleanBg.naturalWidth && A_BG && A_BG !== cleanBg) A_BG = cleanBg;
    updateView();
    if (mode.room) currentTarget = resolveTarget();
    prevRender.apply(this, arguments);
    if (!mode.room) return;
    const now = performance.now();
    syncCue(); syncBubble(now); renderHud(); renderMini(now);
  };

  // test / debug handle (read-only use)
  window.ZR = {
    state: () => S, view, mode,
    // layout(): for map layers that replace render (kota/zlok.js)
    layout() { computeMode(); if (mode.dirty) measure(); }, event, sayLine, moment: () => journalMoment(), journalMoment,
    goals: () => S.goals.map(g => ({ id: g, label: GOALS[g][0], done: !!S.done[g] })),
    moodWord, partOfDay, holdExpr: (expr, ms = 4000) => { exprHold = { expr, until: performance.now() + ms }; },
    save: () => { dirty = true; save(); }, cleanBg: () => cleanBg,
    // used by the Level C scenes (kamar/scenes.js)
    route(id, fn, label) { delete MINE[id]; ROUTE[id] = fn; if (label) LABEL[id] = label; },
    toggleLamp(on) { S.lamp = on === undefined ? !S.lamp : !!on; dirty = true; cueShown = ''; event('lamp'); return S.lamp; },
    drinkTea() { if (cooldown.teaReady > performance.now()) return false; cooldown.teaReady = performance.now() + 90000; event('tea'); return true; },
  };
})();
