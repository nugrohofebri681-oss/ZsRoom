/* Level C bedroom scenes (docs/bedroom-v2/INTERAKSI.md), built on ZScene.
 *
 *   window     look outside: curtains, sky, plant on the sill, ceramic cat
 *   bookshelf  plants, plushies, comic / novel -> reading view (page turns)
 *   bed        pillow, heart pillow, teddy, blanket, real bedside lamp; rest / phone /
 *              sleep / call keep the original sleep flow
 *   table      tea: pour, sip (90 s cooldown, same as before), candle, book, plant
 *   photowall  new interactable: polaroids on the wall and the neon sign
 * Every scene uses a crop of the original bedroom art until Codex delivers its art package
 * (docs/bedroom-v2/CODEX_BRIEF_AKTIVITAS.md); hotspot positions follow the room art, and
 * a delivered manifest can override them. All lines live in ZILA_LINES.scene.
 * Loaded after aktivitas.js and before zila-v2.js (which wraps ZBed.open to lie down first).
 */
(() => {
  'use strict';
  if (typeof ZScene !== 'object' || typeof ZR !== 'object') return;
  const T = () => ZILA_LINES.scene;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const cycle = {}; const next = (k, a) => { cycle[k] = ((cycle[k] ?? -1) + 1) % a.length; return a[cycle[k]]; };
  const centre = (api, id) => { const b = api.hot(id); return b ? [parseFloat(b.style.left) + parseFloat(b.style.width) / 2, parseFloat(b.style.top) + parseFloat(b.style.height) / 2] : [50, 50]; };
  const seen = (api, id) => api.hot(id)?.classList.add('seen');
  let lastScene = null;

  // ----------------------------------------------------------------- window
  function windowScene() {
    const W = T().window; let watered = 0, looked = 0;
    ZScene.open({
      id: 'window', kicker: 'Jendela', title: W.title, expr: 'senang',
      art: { crop: [520, 25, 420, 240] }, line: W.open[ZR.partOfDay()],
      hotspots: [
        { id: 'sky', label: 'Langit', room: [618, 62, 196, 120], tap(api) {
          const [x, y] = [20 + Math.random() * 60, 18 + Math.random() * 30]; api.pop(x, y, '✦', 'star');
          api.line(next('sky', W.sky), 'senang'); seen(api, 'sky');
          if (++looked === 2) ZR.event('window');
        } },
        { id: 'curtainL', label: 'Tirai', room: [528, 55, 82, 190], tap: curtain },
        { id: 'curtainR', label: 'Tirai', room: [818, 55, 90, 190], tap: curtain },
        { id: 'plant', label: 'Tanaman', room: [583, 165, 50, 58], tap(api) {
          const [x, y] = centre(api, 'plant');
          if (watered >= 2) { api.line(W.plantDone, 'netral'); return; }
          watered++; api.pop(x, y - 8, '💧', 'drop'); api.line(W.plant[watered - 1], 'senang'); seen(api, 'plant');
        } },
        { id: 'figure', label: 'Pajangan', room: [668, 182, 50, 44], tap(api, hs, b) {
          api.line(next('fig', W.figure), 'senang'); const [x, y] = centre(api, 'figure'); api.pop(x, y - 10, '♡');
          b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); seen(api, 'figure');
        } },
      ],
      onOpen(api) { api.layer('curtain'); },
      actions: [
        { id: 'curtain', label: 'Tutup tirai', icon: 'moon', fn: (api, b) => curtain(api, null, null, b) },
        { id: 'done', label: 'Udah', icon: 'close', ghost: true, fn: api => api.close() },
      ],
    });
    function curtain(api, hs, el, btn) {
      const closed = api.state('closed'); api.line(closed ? W.curtainClose : W.curtainOpen, closed ? 'netral' : 'senang');
      const b = document.querySelector('#zsScene [data-act=curtain] b'); if (b) b.textContent = closed ? 'Buka tirai' : 'Tutup tirai';
      seen(api, 'curtainL'); seen(api, 'curtainR');
    }
  }

  // ----------------------------------------------------------------- bookshelf + reading
  function shelfScene() {
    const S = T().shelf;
    ZScene.open({
      id: 'bookshelf', kicker: 'Rak buku', title: S.title, expr: 'netral',
      art: { crop: [205, 445, 150, 250] }, line: S.open,
      hotspots: [
        { id: 'comic', label: 'Komik', room: [231, 512, 50, 54], tap: api => read(api, 'comic') },
        { id: 'novel', label: 'Novel', room: [231, 570, 50, 56], tap: api => read(api, 'novel') },
        { id: 'plush', label: 'Boneka', room: [282, 512, 52, 54], tap(api, hs, b) {
          api.line(next('plush', S.plush), 'senang'); const [x, y] = centre(api, 'plush'); api.pop(x, y - 6, '♡');
          b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); seen(api, 'plush');
        } },
        { id: 'box', label: 'Kotak catatan', room: [282, 570, 52, 56], tap: api => { api.line(S.box, 'fokus'); seen(api, 'box'); } },
        { id: 'plant', label: 'Tanaman', room: [232, 448, 96, 54], tap: api => { const [x, y] = centre(api, 'plant'); api.pop(x, y, '💧', 'drop'); api.line(S.plant, 'senang'); seen(api, 'plant'); } },
      ],
      actions: [
        { id: 'comic', label: 'Baca komik', sub: 'satu chapter aja', icon: 'journal', primary: true, fn: api => read(api, 'comic') },
        { id: 'novel', label: 'Baca novel', sub: 'satu bab', icon: 'journal', fn: api => read(api, 'novel') },
        { id: 'journal', label: 'Tulis jurnal', sub: 'di meja belajar', icon: 'pen', fn: api => { api.close(); setTimeout(() => ZDesk.journal(), 30); } },
        { id: 'done', label: 'Nanti aja', icon: 'close', ghost: true, fn: api => api.close() },
      ],
    });
  }
  function read(api, kind) {
    const B = T()[kind], S = T().shelf; let page = 0, turned = 0;
    const book = document.createElement('div'); book.className = 'zsBook';
    api.layer('read').replaceChildren(book); api.layer('read').style.cssText = 'pointer-events:auto;background:#3a2229';
    const ratio0 = api.stage.style.getPropertyValue('--ratio'); api.stage.style.setProperty('--ratio', 1.45);   // open book = landscape spread
    api.stage.querySelector('.zsHots').style.visibility = 'hidden';
    const paint = () => {
      const pg = i => {
        const p = B.pages[i]; if (!p) return '<div class="zsPage"></div>';
        const body = kind === 'comic'
          ? '<div class="zsPanel"><em></em></div><div class="zsPanel"><em></em></div>'
          : '<p style="margin:0"></p><p style="margin:0"></p>';
        return '<div class="zsPage"><h5></h5>' + body + '<span class="pn">' + (i + 1) + '</span></div>';
      };
      book.innerHTML = pg(page) + pg(page + 1);
      [page, page + 1].forEach((i, k) => {
        const el = book.children[k], p = B.pages[i]; if (!p) return;
        el.querySelector('h5').textContent = i === 0 ? B.title : (kind === 'comic' ? '' : p[0]);
        if (kind === 'comic') { const em = el.querySelectorAll('em'); em[0].textContent = p[0]; em[1].textContent = p[1]; }
        else { const ps = el.querySelectorAll('p'); ps[0].textContent = p[1]; ps[1].remove(); }
      });
      book.classList.remove('turn'); void book.offsetWidth; book.classList.add('turn');
    };
    paint();
    api.line(S.pick, 'fokus');
    const close = () => { api.stage.style.setProperty('--ratio', ratio0); api.layer('read').replaceChildren(); api.layer('read').style.cssText = ''; api.stage.querySelector('.zsHots').style.visibility = ''; api.actions(lastActs); api.line(S.done, 'senang'); };
    const lastActs = shelfActs(api);
    api.actions([
      { id: 'prev', label: '◂ Balik', fn: () => { if (page > 0) { page -= 2; paint(); } } },
      { id: 'next', label: 'Lanjut ▸', primary: true, fn: () => {
        if (page + 2 < B.pages.length) { page += 2; paint(); api.line(next(kind, B.react), 'senang'); if (++turned === 1) ZR.event('book'); }
        else close();
      } },
      { id: 'shut', label: 'Tutup buku', icon: 'close', ghost: true, fn: close },
    ]);
  }
  const shelfActs = () => [
    { id: 'comic', label: 'Baca komik', sub: 'satu chapter aja', icon: 'journal', primary: true, fn: api => read(api, 'comic') },
    { id: 'novel', label: 'Baca novel', sub: 'satu bab', icon: 'journal', fn: api => read(api, 'novel') },
    { id: 'journal', label: 'Tulis jurnal', sub: 'di meja belajar', icon: 'pen', fn: api => { api.close(); setTimeout(() => ZDesk.journal(), 30); } },
    { id: 'done', label: 'Nanti aja', icon: 'close', ghost: true, fn: api => api.close() },
  ];

  // ----------------------------------------------------------------- bed / sleep
  let restedAt = -1e9;
  function bedScene() {
    const B = T().bed, BS = ZILA_LINES.bedSheet, night = ZR.partOfDay() === 'malam';
    const toSleepMenu = then => { ZScene.close(); openSleepMenu(); then && then(); };
    ZScene.open({
      id: 'bed', kicker: 'Kasur', title: 'Rebahan dulu?', expr: night || ZR.state().energy < 30 ? 'capek' : 'netral',
      art: { crop: [228, 185, 312, 320] }, line: pick(night ? BS.night : BS.open),
      hotspots: [
        { id: 'pillow', label: 'Bantal', room: [270, 222, 90, 50], tap(api) { const [x, y] = centre(api, 'pillow'); api.pop(x, y, '✦', 'star'); api.line(next('pillow', B.pillow), 'senang'); seen(api, 'pillow'); } },
        { id: 'heart', label: 'Bantal hati', room: [348, 258, 58, 32], tap(api) { const [x, y] = centre(api, 'heart'); api.pop(x, y - 4, '♡'); api.pop(x + 4, y - 10, '♡'); api.line(B.heart, 'malu'); seen(api, 'heart'); } },
        { id: 'teddy', label: 'Beruang', room: [342, 290, 40, 38], tap(api, hs, b) { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); const [x, y] = centre(api, 'teddy'); api.pop(x, y - 6, '♡'); api.line(next('teddy', B.teddy), 'senang'); seen(api, 'teddy'); } },
        { id: 'blanket', label: 'Selimut', room: [256, 332, 200, 120], tap(api) { const t = api.state('tucked'); api.line(t ? B.tuck : B.untuck, t ? 'senang' : 'netral'); seen(api, 'blanket'); } },
        { id: 'lamp', label: 'Lampu', room: [458, 196, 52, 72], tap(api) { const on = ZR.toggleLamp(); lampState(api, on); api.line(on ? B.lampOn : B.lampOff, on ? 'netral' : 'capek'); seen(api, 'lamp'); } },
      ],
      onOpen(api) { api.layer('blanket'); api.layer('night'); const g = api.layer('glow'); g.style.setProperty('--gx', '78%'); g.style.setProperty('--gy', '12%'); lampState(api, ZR.state().lamp); },
      actions: [
        { id: 'rest', label: 'Rebahan bentar', sub: BS.restSub, icon: 'rest', primary: true, fn: (api, btn) => {
          if (performance.now() - restedAt < 60000) { api.line(BS.restedAgain, 'malu'); return; }
          restedAt = performance.now(); ZR.event('rest'); ZR.holdExpr('senang', 5000);
          api.line(BS.rested, 'senang'); api.state('tucked', true); btn.classList.add('done'); const s = btn.querySelector('small'); if (s) s.textContent = 'energi +12';
        } },
        { id: 'scroll', label: 'Main HP', sub: BS.scrollSub, icon: 'phone', fn: () => toSleepMenu(() => sleepPick('scroll')) },
        { id: 'sleep', label: 'Tidur', sub: BS.sleepSub, icon: 'moon', fn: api => {
          if (ZR.state().lamp) { api.line(B.needDark, 'capek'); const l = api.hot('lamp'); l && (l.classList.remove('seen'), l.classList.remove('tapped'), void l.offsetWidth, l.classList.add('tapped')); return; }
          api.state('tucked', true); api.line(B.sleeping, 'capek');
          [[30, 40], [36, 30], [42, 22]].forEach(([x, y], i) => setTimeout(() => api.pop(x, y, 'z', 'z'), i * 380));
          setTimeout(() => { if (ZScene.id === 'bed') toSleepMenu(() => sleepPick('force')); }, 1400);
        } },
        { id: 'call', label: 'Telpon Febri', sub: BS.callSub, icon: 'call', fn: () => toSleepMenu(() => showCallFebri()) },
      ],
    });
  }
  function lampState(api, on) { api.state('lamp', on); api.state('dark', !on); }

  // ----------------------------------------------------------------- tea table
  function teaScene() {
    const t = T().tea; let fill = 0;
    ZScene.open({
      id: 'table', kicker: 'Meja teh', title: t.title, expr: 'senang',
      art: { crop: [940, 690, 150, 125] }, line: t.open,
      hotspots: [
        { id: 'candle', label: 'Lilin', room: [1042, 708, 28, 56], tap(api) { const off = api.state('candleoff'); api.line(off ? t.candleOff : t.candleOn, 'netral'); seen(api, 'candle'); } },
        { id: 'book', label: 'Buku kecil', room: [972, 744, 32, 34], tap(api) { api.line(t.book, 'fokus'); seen(api, 'book'); } },
        { id: 'plant', label: 'Tanaman', room: [978, 696, 50, 52], tap(api) { const [x, y] = centre(api, 'plant'); api.pop(x, y, '♡'); api.line(t.plant, 'senang'); seen(api, 'plant'); } },
      ],
      onOpen(api) {
        api.layer('candle');
        const mug = document.createElement('div'); mug.className = 'zsMug'; mug.innerHTML = '<i></i><b></b>';
        const tag = document.createElement('div'); tag.className = 'zsMugTag'; tag.textContent = 'cangkir · art menyusul';
        api.layer('mug').append(mug, tag); api.layer('mug').style.cssText = 'left:20%;top:20%;width:40%;height:70%;inset:auto;position:absolute';
        api.mug = mug;
      },
      actions: [
        { id: 'pour', label: 'Tuang teh', icon: 'sparkle', primary: true, fn: api => {
          if (fill >= 70) { api.line(t.poured, 'netral'); return; }
          fill = 70; api.mug.style.setProperty('--fill', '70%'); api.mug.style.setProperty('--steam', '1'); api.line(t.pour, 'fokus');
        } },
        { id: 'sip', label: 'Minum', icon: 'heart', fn: api => {
          if (!fill) { api.line(t.needPour, 'netral'); return; }
          if (!ZR.drinkTea()) { api.line(ZILA_LINES.room.teaEmpty || t.empty, 'netral'); return; }
          fill = 0; api.mug.style.setProperty('--fill', '0%'); api.mug.style.setProperty('--steam', '0'); api.pop(48, 30, '♡'); api.line(t.sip, 'senang');
        } },
        { id: 'done', label: 'Udah', icon: 'close', ghost: true, fn: api => api.close() },
      ],
    });
  }

  // ----------------------------------------------------------------- photo wall (new interactable)
  function photoScene() {
    const P = T().photos;
    const shot = (id, room, i) => ({ id, label: 'Foto', room, tap(api) { const [x, y] = centre(api, id); api.pop(x, y, '✦', 'star'); api.line(P.shots[i], 'senang'); seen(api, id); if (document.querySelectorAll('#zsScene .zsHot.seen').length === 3) ZR.event('photos'); } });
    ZScene.open({
      id: 'photowall', kicker: 'Dinding', title: P.title, expr: 'senang',
      art: { crop: [905, 60, 105, 230] }, line: P.open,
      hotspots: [
        shot('p1', [918, 74, 34, 44], 0), shot('p2', [953, 74, 36, 46], 1), shot('p3', [918, 120, 34, 46], 2),
        shot('p4', [953, 122, 38, 46], 3), shot('p5', [930, 168, 56, 38], 4),
        { id: 'neon', label: 'Neon', room: [920, 226, 80, 42], tap(api) { const off = api.state('neonoff'); api.line(off ? P.neonOff : P.neonOn, off ? 'netral' : 'senang'); seen(api, 'neon'); } },
      ],
      onOpen(api) { api.layer('neon'); },
      actions: [{ id: 'done', label: 'Udah', icon: 'close', ghost: true, fn: api => api.close() }],
    });
  }

  // ----------------------------------------------------------------- wire into the room
  ZR.route('window', windowScene);
  ZR.route('bookshelf', shelfScene);
  ZR.route('table', teaScene);
  ZR.route('photowall', photoScene, ['Dinding foto', 'Lihat']);
  if (typeof interactables === 'object' && !interactables.some(o => o.id === 'photowall'))
    interactables.push({ id: 'photowall', x: 925, y: 70, w: 75, h: 270 });
  if (typeof ZBed === 'object') ZBed.open = function () { if (typeof vBusy === 'function' && vBusy()) return; bedScene(); };
  window.ZScenes = { window: windowScene, bookshelf: shelfScene, bed: bedScene, table: teaScene, photowall: photoScene };
})();
