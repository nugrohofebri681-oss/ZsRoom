#!/usr/bin/env node
// P1.3 — Mixue on the reusable ZToko modules: product art in the game, carrying in Zila's hand, tables, eating /
// drinking, cleaning, devices, performance. Real game, real update / render chain, Playwright Chromium.
//   node tools/lokasi/test-mixue-toko.cjs             (evidence: docs/lhokseumawe/p1_3/)
//   node tools/lokasi/test-mixue-toko.cjs --no-video
// What it checks:
//   1. Art: all 40 products and the 6 L variants, 138 files, load with the size the table says; every product is
//      drawn in the catalog UI (catalog), in Zila's hand (held) and on the table (table) with its chosen size;
//      L is taller than M in the world.
//   2. Hand sync, frame by frame, for all 8 outfits: walking in 4 directions and diagonals, stopping, turning,
//      sitting down / standing up (slide to the seat), interacting. Every frame: the product's grip anchor is exactly on
//      the measured hand point of the cel Zila was drawn with (no lag, no float), the cel predicted for products drawn
//      behind her equals the cel the renderer drew, behind/in-front order matches the hand's side, the product never
//      changes hand (same side of the body per direction), no jumps beyond the walk swing. Tray (3 items) too.
//   3. Consumption per form: cone (lick), sundae (spoon), tall and shake (straw): level goes down step by step, put
//      back on the table keeps the level, pick up again, finished cone leaves nothing, a finished cup is packaging.
//   4. Order flow end to end with real walking, multiple products with sizes, take back from the table, clean, bin.
//   5. Desktop, Samsung A05 portrait 360×800 and landscape 800×360: eat panel and table sheet fit, touch targets.
//   6. Performance: FPS while carrying (CPU ×4 for the A05), memory, asset load times; gameplay recording.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/lhokseumawe/p1_3/'); fs.mkdirSync(OUT + 'video', { recursive: true });
const VIDEO = !process.argv.includes('--no-video');
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 900) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const report = {};

async function open(browser, srv, { vp, mobile = false, dsf = 1, video = null }) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA } : {}),
    ...(video ? { recordVideo: { dir: OUT + 'video/tmp', size: video } } : {}) });
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  // popup engine test: stand-ins allowed (owner rule Q)
  await p.goto(srv.url + 'index.html?seni=sementara'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof chooseTravel === 'function' && typeof ZLok === 'object' && typeof ZMixueToko === 'object' && ZV2.manifest, null, { timeout: 30000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); });
  await p.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 });
  await p.waitForFunction(() => ZLok.defs.mixue.img.complete, null, { timeout: 15000 });
  await install(p); await frames(p, 4);
  return p;
}
const frames = (p, n = 3) => p.evaluate(n => new Promise(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const at = (p, x, y, dir) => p.evaluate(([x, y, dir]) => { P.x = x; P.y = y; P.dir = dir; P.moving = false; }, [x, y, dir]);
const A = async p => { await p.evaluate(() => interact()); await frames(p); };
async function finishTalk(p, max = 20) { for (let i = 0; i < max && await p.evaluate(() => !!dialog); i++) await A(p); }
const tgt = p => p.evaluate(() => ({ id: ZLok.target && ZLok.target.id, verb: interactBtn.textContent }));

// In-page probes: a per-frame log of Zila + the product in her hand (wrapped render / drawPlayer / aset.draw), the
// expected hand point recomputed from kota/data/zila-tangan.js and the cel the renderer used, and a key walker.
async function install(p) {
  await p.evaluate(() => {
    const T = window.__tk = { log: null, seq: [] };
    const A = ZMixueToko.aset, d0 = A.draw;
    A.draw = function (g, id, s, role, x, y, o) { if (T.log && g === X) T.seq.push({ k: 'item', role, id, s: A.size(id, s), x, y }); return d0.apply(this, arguments); };
    const dp = drawPlayer; drawPlayer = function () { if (T.log) T.seq.push({ k: 'zila' }); return dp.apply(this, arguments); };
    const r0 = render;
    render = function () {
      T.seq = []; const out = r0.apply(this, arguments);
      if (T.log) {
        const col = ZV2.frameOf(), dir = P.dir, o = ZV2.outfit(), e = ZILA_TANGAN.outfits[o][dir + '/' + ZV2.manifest.cols[col]];
        const a = ZV2.anchor(dir, col, Math.round(P.x), Math.round(P.y)), s = a.dw / a.fw;
        const exp = e ? { x: a.dx + e.pt[0] * s, y: a.dy + e.pt[1] * s, behind: !!e.behind } : null;
        const zi = T.seq.findIndex(q => q.k === 'zila'), items = T.seq.filter(q => q.k === 'item' && (q.role === 'held' || (q.role === 'table' && ZMixue.state.stage === 'carry')));
        const held = T.seq.filter(q => q.k === 'item' && q.role === 'held');
        T.log.push({ t: performance.now(), x: P.x, y: P.y, dir, moving: !!P.moving, col, outfit: o, exp, last: ZMixueToko.bawa.last && { ...ZMixueToko.bawa.last },
          held: held.map(q => [q.x, q.y, q.id, q.s]), n: items.length, before: items.length ? T.seq.indexOf(items[0]) < zi : null, zi });
      }
      return out;
    };
    // walk to a world point with held arrow keys (axis by axis, the way a player would), resolves on arrival / stall
    T.walk = (pts, run = false) => new Promise(res => {
      let i = 0, stall = 0, lx = P.x, ly = P.y;
      const clear = () => ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftLeft'].forEach(k => keys[k] = false);
      const step = () => {
        const [tx, ty] = pts[i], dx = tx - P.x, dy = ty - P.y; clear(); keys.ShiftLeft = run;
        if (Math.abs(dx) <= 3 && Math.abs(dy) <= 3) { i++; if (i >= pts.length) { clear(); requestAnimationFrame(() => res(true)); return; } }
        else if (Math.abs(dx) > 3) keys[dx > 0 ? 'ArrowRight' : 'ArrowLeft'] = true; else keys[dy > 0 ? 'ArrowDown' : 'ArrowUp'] = true;
        if (Math.hypot(P.x - lx, P.y - ly) < 0.01) stall++; else stall = 0; lx = P.x; ly = P.y;
        if (stall > 90) { clear(); res(false); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    T.hold = (k, ms) => new Promise(res => { const ks = [].concat(k); ks.forEach(x => keys[x] = true); setTimeout(() => { ks.forEach(x => keys[x] = false); requestAnimationFrame(() => res()); }, ms); });
  });
}
// one frame-log analysis: every carrying frame must put the grip exactly on the hand of the drawn cel
function analyse(log) {
  const f = log.filter(e => e.exp && e.n > 0);
  const bad = { off: 0, predict: 0, order: 0, side: 0, jump: 0, missing: 0 }, ex = {};
  let maxOff = 0, maxJump = 0, maxSwing = 0;
  const note = (k, e) => { bad[k]++; if (!ex[k]) ex[k] = e; };
  for (let i = 0; i < f.length; i++) {
    const e = f[i];
    if (e.held.length === 1) { const off = Math.hypot(e.held[0][0] - e.exp.x, e.held[0][1] - e.exp.y); maxOff = Math.max(maxOff, off); if (off > 0.01) note('off', { e, off }); }
    if (!e.last) { note('missing', e); continue; }
    if (e.last.col !== e.col || e.last.dir !== e.dir) note('predict', { col: e.col, predicted: e.last.col, dir: e.dir, moving: e.moving });
    if (e.before !== e.exp.behind) note('order', { dir: e.dir, behind: e.exp.behind, before: e.before });
    const rx = e.last.x - e.x;                                  // right hand: screen-left when facing down, screen-right facing up
    if ((e.dir === 'down' && rx >= 0) || (e.dir === 'up' && rx <= 0)) note('side', { dir: e.dir, rx });
    // the product moves relative to Zila only when her cel changes (the arm swing drawn in the approved atlas);
    // within one cel it must not jitter (≤ √2 u: her sprite is drawn at whole world units on both axes, P is not)
    const q = f[i - 1];
    if (q && q.last && q.dir === e.dir && Math.hypot(e.x - q.x, e.y - q.y) < 12) {
      const j = Math.hypot((e.last.x - e.x) - (q.last.x - q.x), (e.last.y - e.y) - (q.last.y - q.y));
      if (q.col === e.col) { maxJump = Math.max(maxJump, j); if (j > Math.SQRT2 + 1e-3) note('jump', { j, col: e.col, dir: e.dir }); }
      else maxSwing = Math.max(maxSwing, j);
    }
  }
  return { frames: f.length, bad, maxOff: +maxOff.toFixed(4), maxJump: +maxJump.toFixed(2), maxSwing: +maxSwing.toFixed(1), ex, dirs: [...new Set(f.map(e => e.dir))], cols: [...new Set(f.map(e => e.col))].sort() };
}
const clean = a => Object.values(a.bad).every(v => v === 0);

(async () => {
  const srv = await serve(), browser = await chromium.launch({ args: ['--enable-precise-memory-info'] });

  // ------------------------------------------------ 1. art: 40 products × sizes × roles
  {
    const p = await open(browser, srv, { vp: { width: 1536, height: 1024 } });
    const heap0 = await p.evaluate(() => performance.memory && performance.memory.usedJSHeapSize);
    const load = await p.evaluate(async () => {
      const A = ZMixueToko.aset, S = ZMixuePesan, items = [];
      for (const pr of S.catalog.products) for (const s of Object.keys(A.table.products[pr.id].sizes)) items.push({ product: pr, size: s });
      const t0 = performance.now(); await A.preload(items, ['catalog', 'held', 'table']); const ms = performance.now() - t0;
      const files = new Set(), wrong = [], blank = [];
      for (const it of items) for (const r of ['catalog', 'held', 'table']) {
        const m = A.meta(it.product.id, it.size, r), im = A.img(it.product.id, it.size, r); files.add(m.file);
        if (!im || im.naturalWidth !== m.w || im.naturalHeight !== m.h) wrong.push(m.file);
        // drawn on its anchor: the bbox has paint, the area outside does not reach far below the anchor
        const c = document.createElement('canvas'); c.width = m.w; c.height = m.h; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const [x0, y0, x1, y1] = m.bbox, d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data; let a = 0; for (let i = 3; i < d.length; i += 4) a += d[i] > 20;
        if (a < (x1 - x0) * (y1 - y0) * 0.2) blank.push(m.file);
      }
      const Ls = items.filter(it => it.size === 'L').map(it => { const L = A.meta(it.product.id, 'L', 'held'), M = A.meta(it.product.id, 'M', 'held'), Lt = A.meta(it.product.id, 'L', 'table'), Mt = A.meta(it.product.id, 'M', 'table');
        return { id: it.product.id, heldM: M.bbox[3] - M.bbox[1], heldL: L.bbox[3] - L.bbox[1], tableM: Mt.bbox[3] - Mt.bbox[1], tableL: Lt.bbox[3] - Lt.bbox[1] }; });
      return { products: S.catalog.products.length, withArt: S.catalog.products.filter(pr => A.has(pr.id)).length, items: items.length, files: files.size, wrong, blank, ms: Math.round(ms), Ls, stats: A.stats(),
        forms: S.catalog.products.reduce((o, pr) => (o[pr.form] = (o[pr.form] || 0) + 1, o), {}) };
    });
    const heap1 = await p.evaluate(() => performance.memory && performance.memory.usedJSHeapSize);
    report.art = { ...load, heapMB: [heap0, heap1].map(h => +(h / 1048576).toFixed(1)) };
    ok('art: 40 products with art, 6 L variants, 138 files, every file loads at its table size with paint in its bbox',
      load.products === 40 && load.withArt === 40 && load.items === 46 && load.files === 138 && !load.wrong.length && !load.blank.length && load.stats.failed === 0, { ...load, Ls: undefined, stats: undefined });
    ok('M/L: the L cup is taller than M in the hand and on the table (6 milk teas)', load.Ls.length === 6 && load.Ls.every(l => l.heldL > l.heldM && l.tableL > l.tableM), load.Ls);
    // every product × size in the hand and on the table, through the game's own draw path
    const world = await p.evaluate(async () => {
      const A = ZMixueToko.aset, st = ZMixue.state, out = { held: [], table: [], wrong: [] };
      P.x = 760; P.y = 700; P.dir = 'down'; P.moving = false;
      for (const pr of ZMixuePesan.catalog.products) for (const s of Object.keys(A.table.products[pr.id].sizes)) {
        st.stage = 'carry'; st.tray = [{ product: pr, size: s, toppings: [], level: 1 }];
        __tk.log = []; render();
        const h = __tk.seq.find(q => q.k === 'item' && q.role === 'held'); if (h && h.id === pr.id && h.s === s) out.held.push(pr.id + ':' + s); else out.wrong.push('held ' + pr.id + ':' + s);
        st.tray = []; st.stage = 'none'; ZMixueToko.meja.put('meja2', [{ product: pr, size: s, toppings: [], level: 1 }]); __tk.log = []; render();
        const t = __tk.seq.find(q => q.k === 'item' && q.role === 'table'); if (t && t.id === pr.id && t.s === s) out.table.push(pr.id + ':' + s); else out.wrong.push('table ' + pr.id + ':' + s);
        ZMixueToko.meja.reset();
      }
      __tk.log = null; return out;
    });
    ok('every product and size is drawn in Zila\'s hand (held art) and on the table (table art) with its own file', world.held.length === 46 && world.table.length === 46 && !world.wrong.length, { held: world.held.length, table: world.table.length, wrong: world.wrong });
    // catalog UI: every card shows its art (no "gambar menyusul"), L hero switches to the L file
    const ui = await p.evaluate(async () => {
      const S = ZMixuePesan; S.open({}); const tabs = [...document.querySelectorAll('.tkTab')], cards = new Map();
      for (const t of tabs) { t.click(); await new Promise(r => setTimeout(r, 60));
        for (const c of document.querySelectorAll('.tkCard')) { const im = c.querySelector('img'); im.loading = 'eager'; cards.set(c.dataset.id, c); } }
      await new Promise(r => setTimeout(r, 1500));
      const stub = [...document.querySelectorAll('.tkThumb')].filter(b => b.dataset.art !== 'ok').map(b => b.dataset.id);
      tabs[0].click(); await new Promise(r => setTimeout(r, 60));
      for (const t of tabs) { t.click(); await new Promise(r => setTimeout(r, 300)); for (const b of document.querySelectorAll('.tkThumb')) if (b.dataset.art !== 'ok' && !stub.includes(b.dataset.id)) stub.push(b.dataset.id); }
      // detail of a milk tea: M then L
      [...document.querySelectorAll('.tkTab')].find(t => t.textContent === 'Milk Tea').click(); await new Promise(r => setTimeout(r, 60));
      document.querySelector('.tkCard[data-id="pearl-milk-tea"]').click(); await new Promise(r => setTimeout(r, 200));
      const heroM = document.querySelector('.tkThumb.big img').getAttribute('src');
      [...document.querySelectorAll('.tkSegB')].find(b => b.dataset.size === 'L').click(); await new Promise(r => setTimeout(r, 300));
      const heroL = document.querySelector('.tkThumb.big img').getAttribute('src');
      S.close(false);
      return { cards: cards.size, stub, heroM, heroL };
    });
    ok('catalog UI: all 40 cards show their catalog art, the L size shows the L art in the detail', ui.cards === 40 && !ui.stub.length && /produk\/pearl-milk-tea\.webp/.test(ui.heroM) && /ukuran-l\/pearl-milk-tea\.webp/.test(ui.heroL), ui);
    // contact sheet of the 46 products × 3 roles as the game draws them
    const sheet = await p.evaluate(() => {
      const A = ZMixueToko.aset, its = []; for (const pr of ZMixuePesan.catalog.products) for (const s of Object.keys(A.table.products[pr.id].sizes)) its.push([pr, s]);
      const cw = 132, ch = 112, cols = 8, c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(its.length / cols) * ch; const g = c.getContext('2d');
      g.fillStyle = '#f6e9ef'; g.fillRect(0, 0, c.width, c.height); g.font = '9px monospace'; g.fillStyle = '#5a2a40';
      its.forEach(([pr, s], i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
        g.drawImage(A.img(pr.id, s, 'catalog'), x + 2, y + 2, 64, 64);
        A.draw(g, pr.id, s, 'held', x + 86, y + 60); A.draw(g, pr.id, s, 'table', x + 112, y + 80);
        g.fillText((pr.id + (s === 'L' ? ' L' : '')).slice(0, 21), x + 3, y + 104); });
      return c.toDataURL('image/png');
    });
    fs.writeFileSync(OUT + 'produk-40-katalog-pegang-meja.png', Buffer.from(sheet.split(',')[1], 'base64'));
    ok('art page: no JavaScript errors / failed loads', p.errs.length === 0, p.errs);
    await p.ctx.close();
  }

  // ------------------------------------------------ 2. hand sync, every outfit, every movement
  {
    const p = await open(browser, srv, { vp: { width: 1280, height: 860 } });
    const outfits = await p.evaluate(() => Object.keys(ZV2.manifest.outfits));
    await p.waitForFunction(n => Object.keys(ZV2.manifest.outfits).every(o => ZILA_TANGAN.outfits[o]), outfits.length);
    const per = {};
    for (const o of outfits) {
      await p.evaluate(o => { L.outfit = o; const st = ZMixue.state; st.stage = 'carry'; st.tray = [{ product: ZMixuePesan.byId['pearl-milk-tea'], size: 'L', toppings: [], level: 1 }]; }, o);
      await at(p, 760, 640, 'down'); await frames(p, 4);
      await p.evaluate(() => { __tk.log = []; });
      // 4 directions, diagonals, stop + idle, turn mid-walk, run
      for (const [k, ms] of [['ArrowDown', 700], [null, 500], ['ArrowLeft', 700], ['ArrowUp', 700], ['ArrowRight', 700], [['ArrowDown', 'ArrowLeft'], 600], [['ArrowUp', 'ArrowRight'], 600], [null, 400]])
        if (k) await p.evaluate(([k, ms]) => __tk.hold(k, ms), [k, ms]); else await p.waitForTimeout(ms);
      await p.evaluate(() => __tk.hold('ArrowLeft', 300)); await p.evaluate(() => __tk.hold('ArrowRight', 300));   // turn round mid-walk
      await p.evaluate(() => __tk.hold(['ArrowUp', 'ShiftLeft'], 500));                                             // run
      const log = await p.evaluate(() => { const l = __tk.log; __tk.log = null; return l; });
      per[o] = analyse(log);
      if (o === 'original') report.syncSample = log.filter((e, i) => i % 3 === 0).slice(0, 120);
    }
    report.sync = per;
    const all = Object.values(per);
    ok('hand sync, 8 outfits: walking 4 directions + diagonals, stop, idle, turn, run — the grip is exactly on the hand of the drawn cel every frame',
      outfits.length === 8 && all.every(a => clean(a) && a.dirs.length === 4 && a.frames > 150 && a.cols.length >= 5), Object.fromEntries(Object.entries(per).map(([o, a]) => [o, { f: a.frames, bad: a.bad, maxOff: a.maxOff, jitter: a.maxJump, swing: a.maxSwing, cols: a.cols, ex: clean(a) ? undefined : a.ex }])));
    ok('no lag: products drawn behind Zila (left / up) use the cel the renderer then draws (prediction = drawn cel, all frames)', all.every(a => a.bad.predict === 0), all.map(a => a.bad.predict));
    ok('never switches hand: right hand on the same side of her body per direction; moves only with the drawn arm swing (cel change), no jitter within a cel (≤ √2 u, whole-unit rounding)', all.every(a => a.bad.side === 0 && a.bad.jump === 0), Object.fromEntries(Object.entries(per).map(([o, a]) => [o, { side: a.bad.side, jitter: a.maxJump, swing: a.maxSwing }])));
    // tray (3 products) + sitting down / standing up + interacting, original outfit
    await p.evaluate(() => { L.outfit = 'original'; const st = ZMixue.state, S = ZMixuePesan; st.stage = 'carry';
      st.tray = ['king-cone', 'oreo-sundae', 'mocha-shake'].map(id => ({ product: S.byId[id], size: 'M', toppings: [], level: 1 })); });
    await at(p, 600, 880, 'left'); await frames(p, 3);
    await p.evaluate(() => { __tk.log = []; });
    await p.evaluate(() => __tk.walk([[420, 880], [420, 870]]));
    await at(p, 385, 880, 'up'); await frames(p, 3);
    const sitT = await tgt(p);
    await A(p); await p.waitForFunction(() => !ZMixue.state.slide && ZUI.sheetApi.open, null, { timeout: 5000 });
    const seated = await p.evaluate(() => ({ stage: ZMixue.state.stage, at: [P.x, P.y, P.dir], pose: typeof ZDuduk === 'object' && ZDuduk.di(), table: ZMixueToko.meja.items('meja2').length, tray: ZMixue.state.tray.length }));
    await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="bawa"]').click());
    await p.waitForFunction(() => !ZMixue.state.slide, null, { timeout: 5000 }); await finishTalk(p);
    const stood = await p.evaluate(() => ({ stage: ZMixue.state.stage, at: [P.x, P.y, P.dir], tray: ZMixue.state.tray.length }));
    await p.evaluate(() => __tk.hold('ArrowRight', 600));
    const tlog = await p.evaluate(() => { const l = __tk.log; __tk.log = null; return l; });
    const ta = analyse(tlog);
    ok('tray of 3: walks, sits down (slides to the seat, products onto the table), "Bawa lagi" picks them up, stands up, walks on — tray stays on the hand every frame',
      sitT.verb === 'Duduk' && seated.stage === 'seated' && seated.table === 3 && seated.tray === 0 && seated.at[0] === 385 && (seated.at[1] === 862 || (seated.at[1] === 836 && seated.pose)) && stood.stage === 'carry' && stood.tray === 3 && clean(ta),
      { sitT, seated, stood, f: ta.frames, bad: ta.bad, ex: clean(ta) ? undefined : ta.ex });
    report.trayLog = { frames: ta.frames, bad: ta.bad, maxJump: ta.maxJump };
    // interacting while carrying: pickup counter refuses nothing / dialog opens, product stays in hand
    await at(p, 732, 480, 'up'); await frames(p, 3); await p.evaluate(() => { __tk.log = []; }); await A(p); await frames(p, 6); await finishTalk(p);
    const il = analyse(await p.evaluate(() => { const l = __tk.log; __tk.log = null; return l; }));
    ok('interacting while carrying (dialog open / closed): the product stays on the hand', clean(il) && il.frames > 3, { f: il.frames, bad: il.bad });
    // per-outfit evidence: each cel with the product on its measured grip (behind ones drawn first)
    await p.evaluate(() => ZMixueToko.aset.preload([{ product: ZMixuePesan.byId['pearl-milk-tea'], size: 'M' }], ['held']));
    for (const o of outfits) {
      const url = await p.evaluate(o => {
        const man = ZV2.manifest, A = ZMixueToko.aset, dirs = ['down', 'left', 'right', 'up'], k = 1.6, cw = 110 * k, ch = 120 * k;
        const c = document.createElement('canvas'); c.width = man.cols.length * cw; c.height = dirs.length * ch; const g = c.getContext('2d');
        g.fillStyle = '#efe1e8'; g.fillRect(0, 0, c.width, c.height); const prev = L.outfit; L.outfit = o;
        dirs.forEach((dir, r) => man.cols.forEach((cn, col) => {
          g.save(); g.translate(col * cw, r * ch); g.scale(k, k);
          const x = 55, y = 108, e = ZILA_TANGAN.outfits[o][dir + '/' + cn], a = ZV2.anchor(dir, col, x, y), s = a.dw / a.fw, hx = a.dx + e.pt[0] * s, hy = a.dy + e.pt[1] * s;
          if (e.behind) A.draw(g, 'pearl-milk-tea', 'M', 'held', hx, hy);
          ZV2.debugDraw(g, o, dir, col, x, y);
          if (!e.behind) A.draw(g, 'pearl-milk-tea', 'M', 'held', hx, hy);
          g.fillStyle = e.behind ? '#2a7cff' : '#ff2a6a'; g.beginPath(); g.arc(hx, hy, 1.2, 0, 7); g.fill();       // the measured grip point
          g.fillStyle = '#7a2848'; g.font = '6px monospace'; g.fillText(dir + '/' + cn + (e.behind ? ' (blkg)' : ''), 3, 116); g.restore();
        }));
        L.outfit = prev; return c.toDataURL('image/png');
      }, o);
      fs.writeFileSync(OUT + 'pegang-' + o + '.png', Buffer.from(url.split(',')[1], 'base64'));
    }
    ok('hand-sync page: no JavaScript errors', p.errs.length === 0, p.errs);
    await p.ctx.close();
  }

  // ------------------------------------------------ 3. consumption per form, put back / pick up, empties
  {
    const p = await open(browser, srv, { vp: { width: 1280, height: 860 } });
    const cons = {};
    for (const id of ['king-cone', 'oreo-sundae', 'pearl-milk-tea', 'mocha-shake']) {
      await p.evaluate(id => { const st = ZMixue.state; ZMixueToko.meja.reset(); st.tray = [{ product: ZMixuePesan.byId[id], size: 'M', toppings: [], level: 1 }]; st.stage = 'carry'; }, id);
      await at(p, 385, 862, 'up'); await frames(p, 2); await A(p);
      await p.waitForFunction(() => !ZMixue.state.slide && ZUI.sheetApi.open, null, { timeout: 5000 });
      await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="makan-0"]').click()); await frames(p, 2);
      const r = { tool: await p.evaluate(() => ZPopup.id.replace('konsumsi-', '')), levels: [], put: null, after: null };
      // two steps, put it on the table, pick it up again, finish
      for (let i = 0; i < 2; i++) { await p.waitForFunction(() => !ZMixueToko.makan.busy); await p.evaluate(() => ZMixueToko.makan.step()); await p.waitForFunction(() => !ZMixueToko.makan.busy); r.levels.push(await p.evaluate(() => ZMixueToko.makan.item.level)); }
      if (r.levels.length === 2) await p.screenshot({ path: OUT + 'konsumsi-' + r.tool + '.jpg', quality: 84 });
      await p.evaluate(() => ZMixueToko.makan.put()); await frames(p, 3);
      r.put = await p.evaluate(() => ({ table: ZMixueToko.meja.items('meja2').map(it => +it.level.toFixed(2)), sheet: ZUI.sheetApi.open, hand: !!ZMixue.state.hand }));
      await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="makan-0"]').click()); await frames(p, 2);
      r.resume = await p.evaluate(() => ZMixueToko.makan.item.level);
      for (let i = 0; i < 10 && await p.evaluate(() => ZMixueToko.makan.isOpen); i++) {
        await p.waitForFunction(() => !ZMixueToko.makan.busy); await p.evaluate(() => ZMixueToko.makan.step()); await frames(p, 2);
        await p.waitForFunction(() => !ZMixueToko.makan.busy);
        const l = await p.evaluate(() => ZMixueToko.makan.item && ZMixueToko.makan.item.level); if (l != null && l !== r.levels[r.levels.length - 1]) r.levels.push(l);
      }
      r.after = await p.evaluate(id => ({ table: ZMixueToko.meja.items('meja2').map(it => it.product.id + ':' + it.level), consumed: mixueConsumed.has(id) }), id);
      await p.evaluate(() => ZUI.sheetApi.close()); await p.waitForFunction(() => !ZMixue.state.slide); await finishTalk(p);
      cons[id] = r;
    }
    report.konsumsi = cons;
    const dec = l => l.every((v, i) => i === 0 || v < l[i - 1]) && l[l.length - 1] === 0;
    ok('cone: licked (tool jilat) in 4 steps, level goes down each lick, finished cone leaves nothing on the table',
      cons['king-cone'].tool === 'jilat' && dec(cons['king-cone'].levels) && cons['king-cone'].levels.length === 4 && cons['king-cone'].after.table.length === 0 && cons['king-cone'].after.consumed, cons['king-cone']);
    ok('sundae: spoon (tool sendok) in 5 steps, the empty cup stays on the table as packaging',
      cons['oreo-sundae'].tool === 'sendok' && dec(cons['oreo-sundae'].levels) && cons['oreo-sundae'].levels.length === 5 && cons['oreo-sundae'].after.table[0] === 'oreo-sundae:0', cons['oreo-sundae']);
    ok('tall and shake drinks: straw (tool sedotan) in 5 sips, empty cup stays on the table',
      ['pearl-milk-tea', 'mocha-shake'].every(id => cons[id].tool === 'sedotan' && dec(cons[id].levels) && cons[id].levels.length === 5 && cons[id].after.table[0] === id + ':0'), { mt: cons['pearl-milk-tea'], sh: cons['mocha-shake'] });
    ok('put on the table mid-way keeps the level, picking it up resumes at the same level',
      Object.values(cons).every(r => r.put.table.length === 1 && Math.abs(r.put.table[0] - r.levels[1]) < 1e-6 && r.put.sheet && !r.put.hand && Math.abs(r.resume - r.levels[1]) < 1e-6), Object.values(cons).map(r => [r.levels[1], r.put, r.resume]));
    // the fill level in the world: table art of a half cup differs from the full one (stand-in, see aset.js)
    const lv = await p.evaluate(() => { const A = ZMixueToko.aset, m = A.meta('pearl-milk-tea', 'M', 'table'), im = A.img('pearl-milk-tea', 'M', 'table');
      const px = c => { const g = c.getContext ? c.getContext('2d') : null; if (!g) { const k = document.createElement('canvas'); k.width = 64; k.height = 64; k.getContext('2d').drawImage(c, 0, 0); return k.getContext('2d').getImageData(0, 0, 64, 64).data; } return g.getImageData(0, 0, 64, 64).data; };
      const a = px(A.levelCanvas(m, im, 'tall', 1)), b = px(A.levelCanvas(m, im, 'tall', 0.5)), z = px(A.levelCanvas(m, im, 'tall', 0)); let d1 = 0, d2 = 0; for (let i = 0; i < a.length; i++) { d1 += Math.abs(a[i] - b[i]); d2 += Math.abs(b[i] - z[i]); } return { d1, d2 }; });
    ok('fill level is visible on the world art (full ≠ half ≠ empty)', lv.d1 > 1000 && lv.d2 > 1000, lv);
    ok('consumption page: no JavaScript errors', p.errs.length === 0, p.errs);
    await p.ctx.close();
  }

  // ------------------------------------------------ 4 + 5. devices: full order flow, panels fit, touch targets
  for (const [tag, vp, mobile, dsf] of [['desktop', { width: 1536, height: 1024 }, false, 1], ['a05-portrait', { width: 360, height: 800 }, true, 2], ['a05-landscape', { width: 800, height: 360 }, true, 2]]) {
    const p = await open(browser, srv, { vp, mobile, dsf });
    const fits = sel => p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect();
      const btn = [...e.querySelectorAll('button')].filter(b => b.offsetParent).map(b => Math.round(Math.min(b.getBoundingClientRect().height, b.getBoundingClientRect().width)));
      return { fit: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, minBtn: Math.min(...btn), r: [r.left, r.top, r.width, r.height].map(Math.round) }; }, sel);
    // order 2 products, one L, pay, wait, pickup
    await at(p, 732, 480, 'up'); await frames(p, 3); await A(p); await finishTalk(p); await p.waitForTimeout(200);
    await p.evaluate(() => { const S = ZMixuePesan; S.add(S.byId['strawberry-sundae'], null, [], 1); S.add(S.byId['red-bean-mt'], 'L', [], 1); document.querySelector('.tkTab.on').click(); }); await frames(p);
    for (const s of ['.tkBar .tkPrimary', '.tkBar .tkPrimary', '.tkMethod[data-m="tunai"]', '.tkBar .tkPrimary']) { await p.evaluate(s => document.querySelector(s).click(), s); await frames(p, 2); }
    await p.waitForSelector('.tkQN'); await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').click()); await frames(p, 3); await finishTalk(p);
    await p.evaluate(() => { ZMixue.state.readyAt = performance.now(); }); await p.waitForFunction(() => ZMixue.state.stage === 'ready');
    await at(p, 870, 420, 'up'); await frames(p, 3); await A(p); await finishTalk(p);
    const carry = await p.evaluate(() => ({ stage: ZMixue.state.stage, tray: ZMixue.state.tray.map(t => t.product.id + ':' + t.size) }));
    await at(p, 385, 862, 'up'); await frames(p, 3); await A(p); await p.waitForFunction(() => !ZMixue.state.slide && ZUI.sheetApi.open, null, { timeout: 5000 });
    await p.waitForTimeout(400);
    const sheet = await fits('#zuSheet .zuCard') || await fits('#zuSheet');
    await p.screenshot({ path: OUT + tag + '-meja.jpg', quality: 84 });
    await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="makan-1"]').click()); await p.waitForTimeout(400);
    const eat = await fits('#zpPopup .zpCard');
    await p.evaluate(() => ZMixueToko.makan.step()); await p.waitForFunction(() => !ZMixueToko.makan.busy); await p.waitForTimeout(500);
    await p.screenshot({ path: OUT + tag + '-minum.jpg', quality: 84 });
    // tap the real buttons (touch on the phone): put down, then finish everything
    const tap = async sel => { if (mobile) await p.tap(sel); else await p.click(sel); await frames(p, 2); };
    await tap('#zpPopup [data-act="taruh"]'); await p.waitForFunction(() => ZUI.sheetApi.open);
    for (let g = 0; g < 2; g++) {
      await p.waitForFunction(() => ZUI.sheetApi.open && !!document.querySelector('#zuActs .zuAct[data-act="makan-0"]'));
      await tap('#zuActs .zuAct[data-act="makan-0"]');
      for (let i = 0; i < 10 && await p.evaluate(() => ZMixueToko.makan.isOpen); i++) { await p.waitForFunction(() => !ZMixueToko.makan.busy); await tap('#zpPopup .zpActs .primary'); }
    }
    await p.waitForFunction(() => ZUI.sheetApi.open);
    const empt = await p.evaluate(() => ZMixueToko.meja.empties('meja2').length);
    await tap('#zuActs .zuAct[data-act="bersihkan"]'); await p.waitForFunction(() => !ZMixue.state.slide); await finishTalk(p);
    await at(p, 990, 415, 'up'); await frames(p, 3); const bin = await tgt(p); await A(p); await finishTalk(p);
    const end = await p.evaluate(() => ({ stage: ZMixue.state.stage, thrown: ZMixue.state.thrown, steps: ZLok.defs.mixue.steps().filter(s => s[1]).length }));
    ok(tag + ': 2 products (one L) ordered, paid, picked up, sat, drank / ate with the real buttons, table cleaned, cups in the bin',
      carry.stage === 'carry' && carry.tray.join() === 'strawberry-sundae:M,red-bean-mt:L' && empt === 2 && bin.verb === 'Buang' && end.stage === 'none' && end.thrown === 2, { carry, empt, bin, end });
    ok(tag + ': table sheet and eat panel fit the screen; eat panel buttons ≥ 44 px, sheet buttons ≥ 40 px', sheet && sheet.fit && eat && eat.fit && eat.minBtn >= 44 && sheet.minBtn >= 40, { sheet, eat });
    ok(tag + ': no JavaScript errors', p.errs.length === 0, p.errs);
    await p.ctx.close();
  }

  // ------------------------------------------------ 6. performance + memory + load
  {
    const perf = {};
    for (const [tag, vp, mobile, dsf, rate] of [['desktop', { width: 1536, height: 1024 }, false, 1, 1], ['a05-portrait-cpu4', { width: 360, height: 800 }, true, 2, 4], ['a05-landscape-cpu4', { width: 800, height: 360 }, true, 2, 4]]) {
      const p = await open(browser, srv, { vp, mobile, dsf });
      const cdp = await p.ctx.newCDPSession(p); if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      const t0 = Date.now();
      const pre = await p.evaluate(async () => { const S = ZMixuePesan, its = ['king-cone', 'boba-sundae', 'brown-sugar-pearl', 'mocha-shake', 'lemonade', 'oats-mt'].map((id, i) => ({ product: S.byId[id], size: i === 5 ? 'L' : 'M', toppings: [], level: 1 }));
        const t = performance.now(); await ZMixueToko.aset.preload(its, ['held', 'table']); const ms = performance.now() - t; window.__keep = its; ZMixue.state.tray = its; ZMixue.state.stage = 'carry'; return Math.round(ms); });
      const measure = () => p.evaluate(() => new Promise(res => { const ts = []; let last = performance.now(); const f = now => { ts.push(now - last); last = now; if (ts.length < 180) requestAnimationFrame(f); else res(ts); }; requestAnimationFrame(f); }));
      const run = async () => { await at(p, 400, 650, 'right'); await frames(p, 4);
        const walking = p.evaluate(() => __tk.walk([[1050, 650], [1050, 860], [400, 860], [400, 650]]));
        const ts = await measure(); await walking; return ts.sort((a, b) => a - b); };
      // Controlled measurement (thresholds unchanged): the emulated GPU makes ONE 180-frame window noisy (Sprint 2 Wave 1
      // final QA, landscape, 10 identical runs: empty-handed 33-51 fps, mean 44.2; carrying mean 43.2), so a single
      // empty/carry pair failed the 0.9 ratio by chance. Three interleaved pairs (empty, carry, empty, carry, ...) and the
      // median window of each condition; the criteria below are the same as before.
      const fps = a => +(1000 / (a.reduce((x, y) => x + y, 0) / a.length)).toFixed(1);
      const empty = () => p.evaluate(() => { const s = ZMixue.state; s.tray = []; s.stage = 'none'; });
      const carry = () => p.evaluate(() => { ZMixue.state.tray = window.__keep; ZMixue.state.stage = 'carry'; });
      const bases = [], carries = [];
      for (let k = 0; k < 3; k++) { await empty(); bases.push(await run()); await carry(); carries.push(await run()); }
      const med = list => list.slice().sort((a, b) => fps(a) - fps(b))[1];
      const base = med(bases), ts = med(carries);
      const mem = await p.evaluate(() => ({ heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, stats: ZMixueToko.aset.stats() }));
      perf[tag] = { baseFps: fps(base), fps: fps(ts), runs: { base: bases.map(fps), carry: carries.map(fps) }, p95ms: +ts[Math.floor(ts.length * 0.95)].toFixed(1), maxms: +ts[ts.length - 1].toFixed(1), preloadMs: pre, ...mem, wallMs: Date.now() - t0 };
      await p.ctx.close();
    }
    report.perf = perf;
    ok('performance while carrying 6 products (tray) and walking: desktop ≥ 55 fps, A05 (CPU ×4) ≥ 30 fps, carrying costs ≤ 10 % vs the same walk empty-handed', perf.desktop.fps >= 55 && perf['a05-portrait-cpu4'].fps >= 30 && perf['a05-landscape-cpu4'].fps >= 30 && Object.values(perf).every(x => x.fps >= x.baseFps * 0.9), perf);
    ok('world art for an order loads fast (12 small files, < 1.5 s even at CPU ×4) and small (< 40 KB)', Object.values(perf).every(x => x.preloadMs < 1500 && x.stats.bytes < 40000), Object.fromEntries(Object.entries(perf).map(([k, v]) => [k, [v.preloadMs, v.stats.bytes]])));
  }

  // ------------------------------------------------ gameplay recording (real walking, whole flow)
  if (VIDEO) {
    const p = await open(browser, srv, { vp: { width: 1280, height: 800 }, video: { width: 1280, height: 800 } });
    const say = async () => { await p.waitForTimeout(500); for (let i = 0; i < 20 && await p.evaluate(() => !!dialog); i++) { await p.waitForTimeout(550); await A(p); } };
    await at(p, 768, 880, 'up'); await frames(p, 10);
    await p.evaluate(() => __tk.walk([[732, 480]])); await at(p, 732, 480, 'up'); await frames(p, 4); await A(p); await say(); await p.waitForTimeout(500);
    await p.evaluate(() => [...document.querySelectorAll('.tkTab')].find(t => t.textContent === 'Es Krim').click()); await p.waitForTimeout(700);
    await p.evaluate(() => document.querySelector('.tkCard[data-id="king-cone"]').click()); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').click()); await p.waitForTimeout(500);
    await p.evaluate(() => [...document.querySelectorAll('.tkTab')].find(t => t.textContent === 'Milk Tea').click()); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelector('.tkCard[data-id="brown-sugar-pearl"]').click()); await p.waitForTimeout(600);
    await p.evaluate(() => [...document.querySelectorAll('.tkSegB')].find(b => b.dataset.size === 'L').click()); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').click()); await p.waitForTimeout(500);
    for (const s of ['.tkBar .tkPrimary', '.tkBar .tkPrimary', '.tkMethod[data-m="qris"]', '.tkBar .tkPrimary']) { await p.evaluate(s => document.querySelector(s).click(), s); await p.waitForTimeout(800); }
    await p.waitForSelector('.tkQN'); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').click()); await say();
    await p.evaluate(() => __tk.walk([[786, 492]])); await at(p, 786, 492, 'up'); await p.evaluate(() => { ZMixue.state.readyAt = performance.now() + 1500; });
    await p.waitForFunction(() => ZMixue.state.stage === 'ready'); await p.waitForTimeout(1600); await A(p); await say();
    await p.evaluate(() => __tk.walk([[786, 880], [385, 880], [385, 866]])); await at(p, 385, 866, 'up'); await frames(p, 4); await A(p);
    await p.waitForFunction(() => !ZMixue.state.slide && ZUI.sheetApi.open); await p.waitForTimeout(1500);
    for (let g = 0; g < 2; g++) {
      await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="makan-0"]').click()); await p.waitForTimeout(900);
      if (g === 0) { await p.evaluate(() => ZMixueToko.makan.step()); await p.waitForTimeout(1300); await p.evaluate(() => ZMixueToko.makan.put()); await p.waitForTimeout(1400);
        await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="makan-0"]').click()); await p.waitForTimeout(900); }
      for (let i = 0; i < 10 && await p.evaluate(() => ZMixueToko.makan.isOpen); i++) { await p.evaluate(() => ZMixueToko.makan.step()); await p.waitForTimeout(1100); }
      await p.waitForTimeout(900);
    }
    await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="bersihkan"]').click()); await say();
    await p.evaluate(() => __tk.walk([[385, 882], [1060, 882], [1060, 420], [990, 420]])); await at(p, 990, 418, 'up'); await frames(p, 4); await A(p); await say();
    await p.evaluate(() => __tk.walk([[768, 420], [768, 900]])); await p.waitForTimeout(800);
    const vfin = await p.evaluate(() => ({ stage: ZMixue.state.stage, thrown: ZMixue.state.thrown, ate: ZMixue.state.ate }));
    const vpath = await p.video().path(); await p.ctx.close();
    const mp4 = OUT + 'video/mixue-p1_3-gameplay.mp4';
    try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', vpath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'veryfast', '-movflags', '+faststart', mp4]); fs.rmSync(OUT + 'video/tmp', { recursive: true, force: true }); } catch (e) { console.log('ffmpeg', e.message); }
    ok('gameplay recording: order → pay → pickup → walk to the table → sit → eat cone / drink L milk tea (put down, pick up) → clean → bin → door', fs.existsSync(mp4) && fs.statSync(mp4).size > 100000 && vfin.thrown === 1 && vfin.ate === 2, { mp4: mp4.replace(ROOT + '/', ''), vfin });
  }

  await browser.close(); srv.close();
  fs.writeFileSync(OUT + 'hasil-uji-toko.json', JSON.stringify({ results, report }, null, 1));
  const fail = results.filter(x => !x.pass).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
