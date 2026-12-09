#!/usr/bin/env node
// Lhokseumawe District V1 — P1 Mixue on the shared location kit (kota/zlok.js, kota/mixue.js).
// Real game, real input chain (interact / update / render), Playwright Chromium.
//   node tools/lokasi/test-mixue.cjs            (evidence screenshots: docs/lhokseumawe/bukti/)
// Since P1.1f the default Mixue layout is R2; this suite pins the P1 layout with ?mixue=p1.
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../docs/lhokseumawe/bukti/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };

async function open(browser, srv, vp, mobile, qs = '?mixue=p1') {   // P1 layout (old art); R2: test-mixue-r2.cjs
  const p = await browser.newPage({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(srv.url + 'index.html' + qs); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof chooseTravel === 'function' && typeof ZLok === 'object', null, { timeout: 30000 });
  await p.waitForTimeout(2200);
  return p;
}
const frames = (p, n = 3) => p.evaluate(n => new Promise(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const at = (p, x, y, dir) => p.evaluate(([x, y, dir]) => { P.x = x; P.y = y; P.dir = dir; P.moving = false; }, [x, y, dir]);
const A = async p => { await p.evaluate(() => interact()); await frames(p); };
async function finishTalk(p, max = 12) {          // advance the current conversation to its end (completing typewriter lines)
  for (let i = 0; i < max && await p.evaluate(() => !!dialog); i++) { await A(p); if (await p.evaluate(() => !!dialog)) await A(p); }
}

(async () => {
  const srv = await serve(), browser = await chromium.launch();

  // ------------------------------------------------------------------ desktop: full flow
  const p = await open(browser, srv, { width: 1536, height: 900 }, false);
  ok('kit loaded, Mixue registered, kit on by default', await p.evaluate(() => ZLok.has('mixue') && !ZLok.off && typeof ZMixue === 'object'));

  // room door -> travel menu -> Mixue (real travel chain with the motor transition)
  await p.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); });
  await p.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 }); await frames(p, 4);
  ok('travel room -> Mixue, enters at the door facing in', await p.evaluate(() => ({ map: currentMap, x: P.x, y: P.y, dir: P.dir, on: document.body.classList.contains('zl-on'), room: document.body.classList.contains('zr-room') }))
    .then(r => (r.map === 'mixue' && r.on && !r.room && r.y > 880 && r.dir === 'up') || r));

  // walk contract v2 (as the bedroom) on the real update chain
  const sp = await p.evaluate(() => { const o = {}; for (const shift of [false, true]) { P.x = 700; P.y = 640; P.dir = 'right'; Object.keys(keys).forEach(k => keys[k] = false); keys.ArrowRight = true; if (shift) keys.ShiftLeft = true; const x0 = P.x; for (let i = 0; i < 30; i++) update(1 / 60); o[shift ? 'run' : 'walk'] = +((P.x - x0) / .5).toFixed(1); Object.keys(keys).forEach(k => keys[k] = false); update(1 / 60); } return o; });
  ok('walk 110 u/s, Shift 165 u/s (Bedroom V2 contract)', Math.abs(sp.walk - 110) < 1 && Math.abs(sp.run - 165) < 1.5, sp);

  // sprite D (ZV2 atlas) draws Zila here, not the old chibi sheet
  const drawn = await p.evaluate(() => { const seen = []; const o = X.drawImage; X.drawImage = function (im) { seen.push(im && (im.src || im.currentSrc || '')); return o.apply(this, arguments); }; try { drawPlayer(); } finally { X.drawImage = o; } return seen; });
  ok('Zila drawn with sprite D (ZV2 atlas)', drawn.some(s => /v2-temp\//.test(s)), drawn.map(s => s.replace(/^.*\/assets\//, '')));

  // collision: furniture, walls, the doorway
  const col = await p.evaluate(() => ({ table: blocked(950, 850), rope: blocked(500, 560), fadil: blocked(1088, 842), wallL: blocked(395, 700), wallR: blocked(1135, 700),
    floor: blocked(760, 700), door: blocked(745, 945), outside: blocked(745, 990), sideOfDoor: blocked(600, 945) }));
  ok('collision: tables / rope / customer / walls solid, floor + doorway free, outside the door solid',
    col.table && col.rope && col.fadil && col.wallL && col.wallR && !col.floor && !col.door && col.outside && col.sideOfDoor, col);

  // occlusion: Zila behind the lower-right table is hidden by it, in front of it she covers it
  const occ = await p.evaluate(() => {
    const bg = document.createElement('canvas'); bg.width = C.width; bg.height = C.height; const g = bg.getContext('2d');
    g.drawImage(ZLok.defs.mixue.img, 0, 0, C.width, C.height);
    const px = (cx, wx, wy) => { const x = Math.round(wx * C.width / W), y = Math.round(wy * C.height / H); return Array.from(cx.getImageData(x, y, 1, 1).data.slice(0, 3)); };
    const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 6);
    const r = {};
    for (const [name, y, wy] of [['behind', 850, 830], ['front', 930, 860]]) {
      P.x = 950; P.y = y; P.dir = 'down'; P.moving = false; dialog = ['…']; render(); dialog = null;   // dialog: no target highlight in the sample
      let covered = 0, n = 0; for (let dx = -14; dx <= 14; dx += 7) for (let dy = -10; dy <= 10; dy += 5) { n++; if (!same(px(X, 950 + dx, wy + dy), px(g, 950 + dx, wy + dy))) covered++; }
      r[name] = +(covered / n).toFixed(2);
    }
    return r;
  });
  ok('occlusion: table hides Zila behind it, Zila covers the table in front of it', occ.behind < 0.1 && occ.front > 0.5, occ);

  // kasir: proximity target + verb on A, dialogue, then the menu sheet
  await at(p, 650, 500, 'up'); await frames(p, 3);
  const tgt = await p.evaluate(() => ({ id: ZLok.target && ZLok.target.id, a: interactBtn.textContent, cue: document.getElementById('zrCue').textContent }));
  ok('kasir: nearest target in front of Zila, A shows the verb, cue shows name + verb', tgt.id === 'kasir' && tgt.a === 'Pesan' && /Kasir Mixue/.test(tgt.cue), tgt);
  await A(p); await p.waitForTimeout(300);
  const dlg = await p.evaluate(() => ({ open: ZDialog.open, kind: ZDialog.kind, who: (document.querySelector('#zDialog .zdName, #zDialog [class*=name]') || {}).textContent, cvs: typeof dialog }));
  ok('kasir greets in the bottom dialogue box with the speaker name', dlg.open && dlg.kind === 'say' && /Dani/i.test(dlg.who || ''), dlg);
  await p.screenshot({ path: OUT + 'p1-desk-dialog.jpg', quality: 82 });
  const lock = await p.evaluate(() => { const x = P.x, y = P.y; keys.ArrowDown = true; for (let i = 0; i < 20; i++) update(1 / 60); keys.ArrowDown = false; return Math.hypot(P.x - x, P.y - y); });
  ok('movement locked while the dialogue is open', lock === 0, lock);
  await finishTalk(p); await p.waitForTimeout(250);
  const sheet = await p.evaluate(() => ({ on: document.getElementById('zuSheet').classList.contains('on'), acts: [...document.querySelectorAll('#zuSheet .zuAct')].map(b => b.textContent.trim().slice(0, 24)) }));
  ok('menu opens in the centred sheet (3 items + "Nanti dulu")', sheet.on && sheet.acts.length === 4, sheet);
  await p.screenshot({ path: OUT + 'p1-desk-menu.jpg', quality: 82 });
  const lock2 = await p.evaluate(() => { const x = P.x, y = P.y; keys.ArrowDown = true; for (let i = 0; i < 20; i++) update(1 / 60); keys.ArrowDown = false; return Math.hypot(P.x - x, P.y - y); });
  ok('movement locked while the sheet is open', lock2 === 0, lock2);
  await p.click('#zuSheet .zuAct >> nth=0'); await frames(p, 3);
  const ord = await p.evaluate(() => ({ sheet: document.getElementById('zuSheet').classList.contains('on'), stage: ZMixue.state.stage, item: ZMixue.state.item, ticket: ZMixue.ticket(), }));
  ok('choosing an item closes the sheet, order placed with a queue number', !ord.sheet && ord.stage === 'ordered' && ord.item === 'twin' && ord.ticket === 'A-01', ord);
  await finishTalk(p);
  const free = await p.evaluate(() => { const x = P.y; keys.ArrowDown = true; for (let i = 0; i < 20; i++) update(1 / 60); keys.ArrowDown = false; return P.y - x; });
  ok('control returns after the sheet + dialogue close', free > 10, free);

  // waiting: the pickup counter is a target only while there is an order; early pickup is refused
  await at(p, 990, 500, 'up'); await frames(p, 3);
  const wait = await p.evaluate(() => ({ id: ZLok.target && ZLok.target.id, verb: interactBtn.textContent }));
  await A(p); const early = await p.evaluate(() => ({ stage: ZMixue.state.stage, line: dialog && dialog[0] })); await finishTalk(p);
  ok('while waiting: pickup counter says "Cek", taking it early is refused', wait.id === 'ambil' && wait.verb === 'Cek' && early.stage === 'ordered' && /dibikin/.test(early.line), { wait, early });
  await p.evaluate(() => { ZMixue.state.readyAt = 0; }); await frames(p, 3); await p.waitForTimeout(150);
  const ready = await p.evaluate(() => ({ stage: ZMixue.state.stage, bark: ZDialog.kind, verb: interactBtn.textContent }));
  ok('order ready: the cashier calls the number (bark), pickup verb becomes "Ambil"', ready.stage === 'ready' && ready.bark === 'bark' && ready.verb === 'Ambil', ready);
  await p.screenshot({ path: OUT + 'p1-desk-ready.jpg', quality: 82 });
  await A(p); await finishTalk(p);
  ok('pickup: Zila carries the order', await p.evaluate(() => ZMixue.state.stage === 'carry' && mixueSelected === 'twin'));

  // tables before / with the order; the first time the existing selfie, then the eating scene
  await at(p, 950, 745, 'up'); await frames(p, 3);
  const tb = await p.evaluate(() => ({ id: ZLok.target && ZLok.target.id, verb: interactBtn.textContent }));
  ok('table with the order in hand: "Duduk"', tb.id === 'meja1' && tb.verb === 'Duduk', tb);
  await A(p); await finishTalk(p);
  await p.waitForFunction(() => mixueSelfieBusy, null, { timeout: 4000 }).catch(() => {});
  ok('first visit: the selfie scene plays', await p.evaluate(() => mixueSelfieBusy));
  await p.waitForFunction(() => !mixueSelfieBusy && !!dialog, null, { timeout: 6000 });
  await finishTalk(p);
  await p.waitForFunction(() => mixueEating, null, { timeout: 4000 });
  const lock3 = await p.evaluate(() => { const x = P.x, y = P.y; keys.ArrowDown = true; for (let i = 0; i < 20; i++) update(1 / 60); keys.ArrowDown = false; return Math.hypot(P.x - x, P.y - y); });
  ok('eating scene runs (existing activity panel), movement locked during it', lock3 === 0 && await p.evaluate(() => !document.getElementById('vAction').hidden), lock3);
  await p.waitForFunction(() => !document.getElementById('vActionNext').disabled, null, { timeout: 8000 });
  await p.screenshot({ path: OUT + 'p1-desk-eat.jpg', quality: 82 });
  await p.click('#vActionNext');
  await p.waitForFunction(() => !mixueEating && !!dialog, null, { timeout: 8000 }); await finishTalk(p); await frames(p, 3);
  const done = await p.evaluate(() => ({ stage: ZMixue.state.stage, ate: ZMixue.state.ate, consumed: [...mixueConsumed] }));
  ok('after eating the order is finished and Zila can order again', done.stage === 'none' && done.ate === 1 && done.consumed.includes('twin'), done);
  await at(p, 950, 745, 'up'); await frames(p, 3); await A(p);
  const empty = await p.evaluate(() => ({ verb: ZMixue.def.spots.find(s => s.id === 'meja1').verb(), line: dialog && dialog[0] })); await finishTalk(p);
  ok('empty-handed at a table: a real answer, not a dead button', empty.verb === 'Lihat' && /kosong/.test(empty.line), empty);

  // customers + Snow King
  const talk = async (x, y, dir, id) => { await at(p, x, y, dir); await frames(p, 3); const t = await p.evaluate(() => ZLok.target && ZLok.target.id); await A(p); const l = await p.evaluate(() => dialog && dialog.slice()); await finishTalk(p); return { t, l: l && l[0], ok: t === id && !!l }; };
  const rara = await talk(560, 760, 'left', 'rara'), fadil = await talk(1010, 800, 'right', 'fadil'), snow = await talk(1110, 820, 'right', 'snowking');
  ok('customers and Snow King answer with their own lines', rara.ok && fadil.ok && snow.ok, { rara, fadil, snow });
  const steps = await p.evaluate(() => ZMixue.def.steps().filter(s => s[1]).length);
  ok('all five "di sini" steps done', steps === 5, steps);
  await p.screenshot({ path: OUT + 'p1-desk-steps.jpg', quality: 82 });

  // door -> travel menu -> back to the bedroom; the bedroom layer takes over again
  await at(p, 745, 905, 'down'); await frames(p, 3);
  const door = await p.evaluate(() => ({ id: ZLok.target && ZLok.target.id, verb: interactBtn.textContent }));
  await A(p);
  const menu = await p.evaluate(() => travelMenuOpen);
  ok('door: "Keluar" opens the travel menu', door.id === 'pintu' && door.verb === 'Keluar' && menu, { door, menu });
  await p.evaluate(() => chooseTravel('room'));
  await p.waitForFunction(() => currentMap === 'room' && !travelBusy, null, { timeout: 15000 }); await frames(p, 4);
  const back = await p.evaluate(() => ({ zl: document.body.classList.contains('zl-on'), zr: document.body.classList.contains('zr-room'), hud: document.getElementById('zlHud').hidden, a: interactBtn.textContent, speed: (update(1 / 60), P.speed) }));
  ok('back in the bedroom: location layer off, bedroom layer on, speed 110', !back.zl && back.zr && back.hud && back.speed === 110, back);
  ok('no JavaScript errors (desktop)', p.errs.length === 0, p.errs);
  await p.close();

  // ------------------------------------------------------------------ Android portrait (412x915): camera + deck + tap
  const m = await open(browser, srv, { width: 412, height: 915 }, true);
  await m.evaluate(() => dsSwitch('mixue')); await frames(m, 4);
  await at(m, 650, 500, 'up'); await frames(m, 6);
  const pv = await m.evaluate(() => { const r = C.getBoundingClientRect(); return { cls: document.body.className, cam: ZLok.view.cam, cw: C.width, rw: Math.round(r.width), rh: Math.round(r.height), ch: C.height, deck: document.getElementById('zrDeckInfo').textContent, a: interactBtn.textContent }; });
  ok('portrait: camera view above the control deck, canvas matches its box', /zl-portrait/.test(pv.cls) && pv.cam && Math.abs(pv.cw / pv.ch - pv.rw / pv.rh) < 0.02 && pv.rh < 915 * 0.8, pv);
  ok('portrait: deck names the nearby object and the A button its verb', /KASIR/.test(pv.deck) && pv.a === 'Pesan', { deck: pv.deck, a: pv.a });
  await m.screenshot({ path: OUT + 'p1-port-kasir.jpg', quality: 82 });
  const c1 = await m.evaluate(() => ZLok.view.camX); await at(m, 1080, 600, 'right'); await frames(m, 40);
  const c2 = await m.evaluate(() => ZLok.view.camX);
  ok('portrait: camera follows Zila', c2 > c1 + 100, { c1: Math.round(c1), c2: Math.round(c2) });
  const tap = await m.evaluate(() => { const v = ZLok.view, r = C.getBoundingClientRect(); const wx = 760, wy = 700; const cx = r.left + (wx - v.camX) * v.k, cy = r.top + (wy - v.camY) * v.k; const w = window.zrToWorld(cx, cy); return { wx: Math.round(w.x), wy: Math.round(w.y), cx, cy }; });
  ok('portrait: tap maps to the right world point (camera)', Math.abs(tap.wx - 760) < 2 && Math.abs(tap.wy - 700) < 2, tap);
  await m.touchscreen.tap(tap.cx, tap.cy); await m.waitForTimeout(4500);
  const walked = await m.evaluate(() => ({ x: Math.round(P.x), y: Math.round(P.y) }));
  ok('portrait: tap-to-walk walks there', Math.hypot(walked.x - 760, walked.y - 700) < 40, walked);
  await at(m, 650, 500, 'up'); await frames(m, 3); await A(m); await finishTalk(m); await m.waitForTimeout(250);
  const ps = await m.evaluate(() => { const c = document.querySelector('#zuSheet .zuCard').getBoundingClientRect(); return { on: document.getElementById('zuSheet').classList.contains('on'), bottom: Math.round(c.bottom), w: Math.round(c.width) }; });
  ok('portrait: menu is a bottom sheet across the width', ps.on && ps.bottom >= 910 && ps.w >= 410, ps);
  await m.screenshot({ path: OUT + 'p1-port-menu.jpg', quality: 82 });
  await m.click('#zuSheet .zuAct >> nth=1'); await frames(m, 2); await m.screenshot({ path: OUT + 'p1-port-dialog.jpg', quality: 82 }); await finishTalk(m);
  ok('no JavaScript errors (portrait)', m.errs.length === 0, m.errs);
  await m.close();

  // ------------------------------------------------------------------ Android landscape (915x412): controls do not overlap
  const l = await open(browser, srv, { width: 915, height: 412 }, true);
  await l.evaluate(() => dsSwitch('mixue')); await at(l, 650, 500, 'up'); await frames(l, 6);
  const lr = await l.evaluate(() => { const rect = id => { const e = document.getElementById(id); if (!e || getComputedStyle(e).display === 'none' || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null; }; return { a: rect('interactBtn'), run: rect('runBtn'), act: rect('vActivityBtn'), ds: rect('dsPanel'), hudR: rect('zlHudR') }; });
  const ov = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  ok('landscape: nothing covers the A / RUN buttons', lr.a && !ov(lr.a, lr.act) && !ov(lr.a, lr.ds) && !ov(lr.run, lr.act) && !ov(lr.a, lr.hudR), lr);
  await l.screenshot({ path: OUT + 'p1-land.jpg', quality: 82 });
  ok('no JavaScript errors (landscape)', l.errs.length === 0, l.errs);
  await l.close();

  // ------------------------------------------------------------------ ?lok=lama: the old Mixue unchanged
  const o = await open(browser, srv, { width: 1536, height: 900 }, false, '?lok=lama');
  await o.evaluate(() => dsSwitch('mixue')); await at(o, 650, 500, 'up'); await frames(o, 3);
  await o.evaluate(() => interact()); const od = await o.evaluate(() => dialog && dialog[0]);
  await o.evaluate(() => { interact(); interact(); }); const om = await o.evaluate(() => document.getElementById('mixueMenu').classList.contains('on'));
  ok('?lok=lama: kit off, the old Mixue counter + menu work as before', await o.evaluate(() => ZLok.off && !ZLok.has('mixue') && !document.body.classList.contains('zl-on')) && /Karyawan Mixue/.test(od || '') && om, { od, om });
  ok('no JavaScript errors (?lok=lama)', o.errs.length === 0, o.errs);
  await o.close();

  // ------------------------------------------------------------------ out of scope maps unchanged
  const d = await open(browser, srv, { width: 1536, height: 900 }, false);
  await d.evaluate(() => dsSwitch('dimsum')); await frames(d, 3);
  const ds = await d.evaluate(() => { update(1 / 60); return { speed: P.speed, zl: document.body.classList.contains('zl-on'), v2: zWalkV2() }; });
  ok("D'mentai untouched in P1 (165 u/s, old renderer, no location layer)", ds.speed === 165 && !ds.zl && !ds.v2, ds);
  await d.close();

  await browser.close(); srv.close();
  const failed = results.filter(r => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  fs.writeFileSync(OUT + 'test-mixue.json', JSON.stringify(results, null, 1));
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
