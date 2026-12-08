#!/usr/bin/env node
// Android playable check of Bedroom V2, emulating a Samsung A05 class phone, for a character mode (kamar/zila-mode.js):
// f1 (default, F1 locomotion), hybrid (F1 controller + wardrobe drawings) or lemari (wardrobe chain). Phone:
// portrait 360x800 CSS px at DPR 2, touch, CPU throttled 4x, REAL time (requestAnimationFrame, not stepped).
// All input is real multi-touch through CDP (Input.dispatchTouchEvent) on the on-screen controls: joystick, RUN, A.
// Every animation frame is sampled (P, facing, F1 cel, camera) to check: four directions, direction changes on the
// joystick, release -> stop -> idle, RUN 165 u/s, no position jumps, smooth camera, character never clipped by the
// camera, A opens an interaction and Zila stays put, tap on the floor walks, landscape, no JS errors.
// 'frame' is the F1 sheet cel in f1 mode and the walk frame index (P.frame) in lemari mode. Not a physical phone test.
//   node tools/zila-v2/test-android-a05.cjs [outdir|-] [mode=f1 (default)|hybrid|lemari]
const fs = require('fs'), path = require('path');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const MODE = process.argv[3] || 'f1', F1 = ['f1', 'hybrid'].includes(MODE), TAG = MODE === 'lemari' ? 'a05' : 'a05-' + MODE;   // f1 and hybrid share the F1 controller
const OUT = path.resolve(process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : path.join(__dirname, { f1: '../../docs/bedroom-v2/f1-review/android', hybrid: '../../docs/bedroom-v2/zila-abc/android', v2: '../../docs/bedroom-v2/zila-utama/android', lemari: '../../docs/bedroom-v2/zila-lemari/android' }[MODE]));
const res = []; const ok = (n, pass, info) => { res.push({ name: n, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 700) : '')); };

(async () => {
  const srv = await serve(), browser = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  const errors = [];
  const open = async (w, h) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' });
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await p.goto(srv.url + 'index.html?zila=' + MODE); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object' && typeof ZF1 === 'object', null, { timeout: 30000 });
    await p.evaluate(() => ZF1.loaded); await p.waitForTimeout(1500);
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    // per-frame recorder
    await p.evaluate(() => {
      window.__rec = []; window.__on = false;
      const tick = t => { if (window.__on) { const v = ZR.view, s = ZF1.state; const f1 = ZF1.on; window.__rec.push({ t, gt: time, x: P.x, y: P.y, dir: P.dir, f1, col: f1 ? ZF1.col() : Math.floor(P.frame) % 4, mv: f1 ? !!(s && (s.moving || s.trans || s.fin)) : !!P.moving, cx: v.camX, cy: v.camY, vw: v.viewW, vh: v.viewH }); } requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    const rect = async sel => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
    const touches = new Map();
    const send = async type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...touches.values()] });
    const T = {
      down: async (id, x, y) => { touches.set(id, { x, y, id, radiusX: 8, radiusY: 8, force: 1 }); await send('touchStart'); },
      move: async (id, x, y) => { touches.set(id, { x, y, id, radiusX: 8, radiusY: 8, force: 1 }); await send('touchMove'); },
      // CDP touchEnd releases exactly the points it lists (checked: the other finger stays down)
      up: async id => { const t = touches.get(id); touches.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [t] }); },
    };
    return { p, ctx, cdp, rect, T };
  };
  const rec = async (p, on) => p.evaluate(on => { if (on) window.__rec = []; window.__on = on; return on ? null : window.__rec; }, on);
  // a start point with a free straight path of n units in direction d (furniture differs per spot)
  const free = (p, d, n, near) => p.evaluate(([d, n, near]) => {
    const A = { left: [-1, 0], right: [1, 0], down: [0, 1], up: [0, -1] }[d]; let best = null;
    for (let y = 300; y < 860; y += 8) for (let x = 230; x < 1310; x += 8) {
      let g = true; for (let u = 0; u <= n && g; u += 3) if (blocked(x + A[0] * u, y + A[1] * u)) g = false;
      if (g) { const k = Math.hypot(x - near[0], y - near[1]); if (!best || k < best.k) best = { x, y, k }; }
    }
    return [best.x, best.y];
  }, [d, n, near]);
  const place = (p, x, y, dir) => p.evaluate(([x, y, dir]) => { for (const k in keys) keys[k] = false; Object.assign(P, { x, y, dir, pose: 'stand', moving: false }); ZF1.reset(); }, [x, y, dir]);
  // after a test teleport the camera eases in (0.14 per frame): wait until it rests so its catch-up is not measured
  const settle = p => p.waitForFunction(() => { const v = ZR.view, a = [v.camX, v.camY], w = window.__cs; window.__cs = a; return w && Math.hypot(a[0] - w[0], a[1] - w[1]) < .05; }, null, { polling: 100, timeout: 8000 }).catch(() => {});
  // frame analysis: max jump of P per frame beyond the allowed speed (the contract lets the pivot recentre by up to 5.5 u
  // at a stop cel change while the shoes stay planted; visible foot pop is gated separately in test-f1-room), camera step, visibility
  const analyse = (fr, maxV) => {
    let worst = null, jump = 0, camStep = 0, out = 0, dirs = new Set(), slow = 0;
    for (let i = 1; i < fr.length; i++) {
      const a = fr[i - 1], b = fr[i], dt = Math.min((b.t - a.t) / 1000, .1), d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d - maxV * dt > jump) { jump = d - maxV * dt; worst = { i, d: +d.toFixed(2), dtMs: +(dt * 1000).toFixed(1), from: [a.dir, a.col, a.mv], to: [b.dir, b.col, b.mv] }; } camStep = Math.max(camStep, Math.hypot(b.cx - a.cx, b.cy - a.cy)); if (dt > .05) slow++;
      if (b.x < b.cx + 10 || b.x > b.cx + b.vw - 10 || b.y - 90 < b.cy - 1 || b.y + 8 > b.cy + b.vh + 1) out++;
      dirs.add(b.dir);
    }
    const dts = fr.slice(1).map((f, i) => f.t - fr[i].t).sort((a, b) => a - b);
    return { frames: fr.length, extraJumpU: +jump.toFixed(2), camStepU: +camStep.toFixed(2), offscreen: out, dirs: [...dirs], medianFrameMs: +(dts[dts.length >> 1] || 0).toFixed(1), longFrames: slow, worst };
  };

  const ph = await open(360, 800);
  const { p, T, rect } = ph;
  ok(`A05 potret: mode potret, karakter mode ${MODE}`, await p.evaluate(([M, F1]) => ZR.mode.portrait && ZCHAR.mode === M && ZF1.on === F1, [MODE, F1]));
  const joy = await rect('#joystickZone'), run = await rect('#runBtn'), act = await rect('#interactBtn');
  const ROOT = 5.5, R = 34, AXJ = { left: [-R, 0], right: [R, 0], up: [0, -R], down: [0, R] }, AX = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

  // 1. each direction on the joystick: walk 0.9 s, release, stop to idle
  const starts = { down: [760, 430], up: [760, 760], left: [1000, 600], right: [520, 600] };
  for (const d of ['down', 'up', 'left', 'right']) {
    await place(p, ...await free(p, d, 170, starts[d]), d === 'down' ? 'up' : 'down'); await settle(p); await rec(p, true);
    await T.down(1, joy.x, joy.y); await T.move(1, joy.x + AXJ[d][0], joy.y + AXJ[d][1]); await p.waitForTimeout(900); await T.up(1); await p.waitForTimeout(900);
    const fr = await rec(p, false), a = analyse(fr, 110 * 1.05), first = fr[0], last = fr[fr.length - 1];
    const along = (last.x - first.x) * AX[d][0] + (last.y - first.y) * AX[d][1], cels = new Set(fr.filter(f => f.mv).map(f => f.col));
    ok(`joystick ${d}: jalan ke ${d} dengan frame jalan, lepas → idle, tanpa lompatan, kamera halus`, last.dir === d && along > 70 && cels.size >= (F1 ? 8 : 3) && !last.mv && (!F1 || last.col <= 1) && a.extraJumpU <= ROOT && a.camStepU <= 12 && !a.offscreen && fr.every(f => f.f1 === F1),
      { along: +along.toFixed(1), cels: cels.size, end: { dir: last.dir, col: last.col, mv: last.mv }, ...a });
  }
  await p.screenshot({ path: path.join(OUT, TAG + '-potret-jalan.jpg'), type: 'jpeg', quality: 85 });

  // 2. direction changes on the joystick without lifting the thumb: down -> left -> up -> right -> down, and diagonals
  await place(p, 760, 560, 'down'); await settle(p); await rec(p, true);
  await T.down(1, joy.x, joy.y);
  const seq = ['down', 'left', 'up', 'right', 'down', 'up', 'left', 'right'];
  for (const d of seq) { await T.move(1, joy.x + AXJ[d][0], joy.y + AXJ[d][1]); await p.waitForTimeout(450); }
  await T.up(1); await p.waitForTimeout(900);
  let fr = await rec(p, false), a = analyse(fr, 110 * 1.05);
  const order = fr.map(f => f.dir).filter((d, i, s) => i === 0 || d !== s[i - 1]);
  ok('joystick berputar tanpa diangkat (8 belokan termasuk berbalik): urutan arah benar, tanpa lompatan posisi, kamera halus, tidak keluar layar',
    JSON.stringify(order) === JSON.stringify(seq) && a.extraJumpU <= ROOT && a.camStepU <= 12 && !a.offscreen && !fr[fr.length - 1].mv, { order, ...a });
  // diagonal wobble: facing must not flicker
  await place(p, 760, 600, 'down'); await settle(p); await rec(p, true); await T.down(1, joy.x, joy.y);
  for (let i = 0; i < 24; i++) { await T.move(1, joy.x - 24 + (i % 2 ? 5 : -5), joy.y - 24 + (i % 2 ? -5 : 5)); await p.waitForTimeout(40); }
  await T.up(1); await p.waitForTimeout(800); fr = await rec(p, false); a = analyse(fr, 110 * 1.05);
  const flips = fr.map(f => f.dir).filter((d, i, s) => i && d !== s[i - 1]).length;
  ok('joystick diagonal bergoyang: arah hadap tidak berkedip', flips <= 2 && a.extraJumpU <= 1, { flips, ...a });

  // 3. RUN held with the second thumb while walking (multi-touch): 165 u/s, then release RUN keeps walking at 110
  await place(p, ...await free(p, 'right', 400, [300, 600]), 'right'); await settle(p); await rec(p, true);
  await T.down(1, joy.x, joy.y); await T.move(1, joy.x + R, joy.y); await p.waitForTimeout(300);
  const now = () => p.evaluate(() => performance.now());
  await T.down(2, run.x, run.y); const r0 = await now(); await p.waitForTimeout(900); const r1 = await now(); await T.up(2); const r2 = await now();
  await p.waitForTimeout(700); const r3 = await now(); await T.up(1); await p.waitForTimeout(900);
  fr = await rec(p, false); a = analyse(fr, 165 * 1.05);
  // speed per GAME time: the loop caps dt at 33 ms (index.html), so a frame longer than that slows the world on purpose
  const seg = (t0, t1) => { const s = fr.filter(f => f.t >= t0 && f.t <= t1); return (s[s.length - 1].x - s[0].x) / (s[s.length - 1].gt - s[0].gt); };
  const vRun = seg(r0 + 300, r1), vWalk = seg(r2 + 400, r3);
  ok('RUN (sentuhan kedua) saat joystick ditahan: ±165 u/s, lepas RUN → kembali ±110 u/s, berhenti normal', Math.abs(vRun - 165) / 165 < .06 && Math.abs(vWalk - 110) / 110 < .06 && !fr[fr.length - 1].mv && a.extraJumpU <= ROOT && !a.offscreen,
    { vRun: +vRun.toFixed(1), vWalk: +vWalk.toFixed(1), ...a });
  await p.screenshot({ path: path.join(OUT, TAG + '-potret-run.jpg'), type: 'jpeg', quality: 85 });

  // 4. walls: push into the right wall with the joystick: she faces it and does not walk in place
  await place(p, 1290, 600, 'right'); await settle(p); await rec(p, true); await T.down(1, joy.x, joy.y); await T.move(1, joy.x + R, joy.y); await p.waitForTimeout(900); await T.up(1); await p.waitForTimeout(500);
  fr = await rec(p, false); const wall = fr.slice(-20);
  ok('dinding: ditahan ke dinding → menghadap dinding, berdiri, tanpa jalan di tempat', fr[fr.length - 1].dir === 'right' && wall.every(f => !f.mv) && fr.every(f => f.x <= 1400), { x: +fr[fr.length - 1].x.toFixed(1), end: fr[fr.length - 1] });

  // 5. A button: wardrobe (lemari) opens, the joystick then does not move Zila, close it
  await place(p, 1120, 420, 'up'); await p.waitForTimeout(300);
  await T.down(3, act.x, act.y); await T.up(3); await p.waitForTimeout(500);
  const opened = await p.evaluate(() => !document.getElementById('lBubble').hidden);
  const before = await p.evaluate(() => [P.x, P.y]);
  await T.down(1, joy.x, joy.y); await T.move(1, joy.x - R, joy.y); await p.waitForTimeout(500); await T.up(1);
  const after = await p.evaluate(() => [P.x, P.y]);
  await p.screenshot({ path: path.join(OUT, TAG + '-potret-lemari.jpg'), type: 'jpeg', quality: 85 });
  await p.locator('#lClose').click(); await p.waitForTimeout(400);
  ok('tombol A (sentuh) di depan lemari: lemari terbuka, joystick tidak menggerakkan Zila, tutup berfungsi', opened && JSON.stringify(before) === JSON.stringify(after) && await p.evaluate(() => document.getElementById('lBubble').hidden), { opened, before, after });

  // 6. tap on the floor: tap-to-walk route with F1 walk cels and an F1 stop
  await place(p, 600, 650, 'down'); await settle(p); await rec(p, true);
  const tgt = await p.evaluate(() => { const v = ZR.view, r = C.getBoundingClientRect(), sx = r.width / v.viewW; return { x: r.left + (760 - v.camX) * sx, y: r.top + (560 - v.camY) * sx }; });
  await p.touchscreen.tap(tgt.x, tgt.y); await p.waitForFunction(() => { const s = ZF1.state; return (ZF1.on ? s && !s.moving && !s.trans && !s.fin : !P.moving) && Math.hypot(P.x - 600, P.y - 650) > 60; }, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(400);
  fr = await rec(p, false); a = analyse(fr, 110 * 1.1);
  const tcels = new Set(fr.filter(f => f.mv).map(f => f.col)), tl = fr[fr.length - 1], moved = Math.hypot(tl.x - 600, tl.y - 650);
  ok('ketuk lantai (sentuh): Zila berjalan dengan frame jalan lalu berhenti idle, tanpa lompatan', moved > 60 && tcels.size >= (F1 ? 6 : 3) && !tl.mv && a.extraJumpU <= ROOT && !a.offscreen, { moved: +moved.toFixed(1), cels: tcels.size, ...a });

  // 7. bottom of the room in portrait: walk down to the door area, feet and head inside the camera
  await place(p, 753, 700, 'down'); await settle(p); await rec(p, true);
  await T.down(1, joy.x, joy.y); await T.move(1, joy.x, joy.y + R); await p.waitForTimeout(1400);
  const bottomShot = path.join(OUT, TAG + '-potret-bawah.jpg'); await p.screenshot({ path: bottomShot, type: 'jpeg', quality: 85 }); await T.up(1); await p.waitForTimeout(900);
  fr = await rec(p, false); a = analyse(fr, 110 * 1.05);
  ok('potret, jalan ke bawah kamar: kamera mengikuti, kaki dan kepala tidak terpotong', !a.offscreen && a.camStepU <= 12 && a.extraJumpU <= 1, { mapNow: await p.evaluate(() => currentMap), ...a });
  const perf = analyse(fr, 999);
  console.log('INFO frame time (CPU 4x lebih lambat):', JSON.stringify({ medianMs: perf.medianFrameMs, longFrames: perf.longFrames, frames: perf.frames }));
  await ph.ctx.close();

  // 8. landscape (phone turned): controls work, F1 walks and stops
  const ls = await open(800, 360), lj = await ls.rect('#joystickZone');
  await place(ls.p, ...await free(ls.p, 'left', 150, [760, 560]), 'down'); await settle(ls.p); await rec(ls.p, true);
  await ls.T.down(1, lj.x, lj.y); await ls.T.move(1, lj.x - R, lj.y); await ls.p.waitForTimeout(800); await ls.T.up(1); await ls.p.waitForTimeout(800);
  fr = await rec(ls.p, false); a = analyse(fr, 110 * 1.05);
  await ls.p.screenshot({ path: path.join(OUT, TAG + '-lanskap.jpg'), type: 'jpeg', quality: 85 });
  ok('lanskap 800×360: joystick jalan kiri lalu berhenti, tanpa lompatan, tidak keluar layar', fr[fr.length - 1].dir === 'left' && fr[0].x - fr[fr.length - 1].x > 60 && !fr[fr.length - 1].mv && a.extraJumpU <= ROOT && !a.offscreen, a);
  await ls.ctx.close();

  ok('tidak ada error JS', !errors.length, errors.slice(0, 5));
  fs.writeFileSync(path.join(OUT, TAG + '-results.json'), JSON.stringify(res, null, 1));
  await browser.close(); srv.close();
  const fail = res.filter(r => !r.pass).length; console.log(`\n${res.length - fail}/${res.length} lolos`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
