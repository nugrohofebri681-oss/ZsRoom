#!/usr/bin/env node
// F1 four-direction locomotion in the REAL bedroom (index.html + kamar/zila-f1.js, F1_R3_REVIEW.md §16).
// The room's own update chain is stepped synchronously at a fixed dt (60 / 30 fps), with the keys the keyboard and the
// joystick write. Grounded shoes are read from the raster (frame_shoes.py) and checked in world space every frame.
//   node tools/zila-v2/test-f1-room.cjs [rev]
const path = require('path'), { execFileSync } = require('child_process');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), REV = process.argv[2] || 'f4';
const LR = { left: 'art/submissions/bedroom-v2-f1-r3-1-k4/base', right: 'art/submissions/bedroom-v2-f1-right/base' };
const SRC = { lr: LR, f4: { ...LR, down: 'art/submissions/bedroom-v2-f1-down/base', up: 'art/submissions/bedroom-v2-f1-up/base' } }[REV];
const res = []; const ok = (n, pass, info) => { res.push({ name: n, pass: !!pass }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 900) : '')); };
(async () => {
  let srv, browser;
  try {
    const SH = JSON.parse(execFileSync('python3', [path.join(__dirname, 'frame_shoes.py'), path.join(ROOT, `docs/bedroom-v2/f1-review/motion-${REV}.json`),
      ...Object.entries(SRC).map(([d, s]) => `${d}=${path.join(ROOT, s)}`)], { cwd: ROOT }).toString());
    srv = await serve(); browser = await chromium.launch();
    const open = async (opt, q = '') => {
      const p = await browser.newPage(opt), errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(srv.url + 'index.html?zila=f1&f1rev=' + REV + q); await p.evaluate(() => localStorage.clear()); await p.reload();
      await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object' && typeof ZF1 === 'object', null, { timeout: 20000 });
      await p.evaluate(() => ZF1.loaded); await p.waitForTimeout(500); return { p, errs };
    };
    const { p, errs } = await open({ viewport: { width: 1280, height: 800 } });
    ok('ZF1 aktif di kamar (outfit original, berdiri) dengan rev ' + REV, await p.evaluate(() => { L.outfit = 'original'; Object.assign(P, { pose: 'stand' }); return ZF1.on; }));

    // ---------------------------------------------------------------- matrix: walk, release, wait, press another way
    const R = await p.evaluate(({ SH }) => {
      const KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' }, dirs = ['down', 'left', 'right', 'up'];
      const AXK = { left: [-1, 0], right: [1, 0], down: [0, 1], up: [0, -1] };
      const clear = () => { for (const k of Object.values(KEYS)) keys[k] = false; keys.ShiftLeft = false; };
      const hold = d => { clear(); if (d) keys[KEYS[d]] = true; };
      const pop = (f1, f2) => { const a = (SH[f1.dir] || {})[f1.col], b = (SH[f2.dir] || {})[f2.col]; if (!a || !b || !a.length || !b.length) return null;
        return Math.min(...a.flatMap(s => b.map(t => Math.hypot((f1.x + s[0]) - (f2.x + t[0]), (f1.y + s[1]) - (f2.y + t[1]))))); };
      // starts with a free straight path: per direction (speed: 300 u) and per pair (a for 150 u, then b for 140 u from any point of a)
      const line = (x, y, d, n) => { for (let u = 0; u <= n; u += 3) if (blocked(x + AXK[d][0] * u, y + AXK[d][1] * u)) return false; return true; };
      const find = ok => { for (let y = 300; y < 840; y += 8) for (let x = 230; x < 1310; x += 8) if (ok(x, y)) return { x, y }; return null; };
      const O = {}, miss = [];
      for (const a of dirs) { O[a] = find((x, y) => line(x, y, a, 300)); if (!O[a]) miss.push(a); }
      for (const a of dirs) for (const b of dirs) if (a !== b) { O[a + b] = find((x, y) => { if (!line(x, y, a, 150)) return false; for (let u = 0; u <= 150; u += 10) if (!line(x + AXK[a][0] * u, y + AXK[a][1] * u, b, 140)) return false; return true; }); if (!O[a + b]) miss.push(a + b); }
      const place = (d, key) => { clear(); const o = O[key || d] || { x: 760, y: 560 }; Object.assign(P, { x: o.x, y: o.y, dir: d, pose: 'stand', moving: false }); ZF1.reset(); update(1 / 60); };
      const fr = [], rec = () => { const c = ZF1.state; fr.push({ dir: P.dir, col: ZF1.col(), x: c.x, y: c.y, rx: Math.round(c.x), ry: Math.round(c.y), mv: P.moving }); };
      const run = (v, fps, a, b, k, delay, keep) => {
        const dt = 1 / fps; place(a, b ? a + b : a); keys.ShiftLeft = v > 110; fr.length = 0;
        hold(a); keys.ShiftLeft = v > 110;
        // walk until the walk phase reaches cel k after one full cycle (by distance: 5.5 u per frame can skip a cel)
        let n = 0; while (n++ < 4 * fps) { update(dt); rec(); const c = ZF1.state; if (c.moving && !c.trans && c.dist >= 60 + 5 * k) break; }
        const i0 = fr.length;
        if (!keep) { hold(null); keys.ShiftLeft = v > 110; for (let i = 0; i < delay; i++) { update(dt); rec(); } }
        hold(b); keys.ShiftLeft = v > 110; let react = null;
        for (let i = 0; i < Math.round(.7 * fps); i++) { update(dt); rec(); if (b && react === null && P.dir === b) react = (i + 1) * dt; }
        hold(null); keys.ShiftLeft = false;
        let worst = 0, turnPop = null, root = 0, dirFlip = 0, wAt = null;
        for (let i = i0; i < fr.length; i++) { const f0 = fr[i - 1], f1 = fr[i];
          root = Math.max(root, Math.hypot(f1.x - f0.x, f1.y - f0.y)); if (f1.dir !== f0.dir) dirFlip++;
          const q = pop(f0, f1); if (q === null) continue;
          if (f1.dir !== f0.dir) { turnPop = Math.max(turnPop || 0, q); continue; }
          if (q > worst) { worst = q; wAt = [f0.dir + ':' + f0.col, f1.dir + ':' + f1.col]; } }
        const last = fr[fr.length - 1];
        return { v, fps, a, b, k, delay, keep: !!keep, worst: +worst.toFixed(2), wAt, turnPop: turnPop === null ? null : +turnPop.toFixed(2), root: +root.toFixed(2),
                 frameU: +(v * dt).toFixed(2), dirFlip, react, endDir: last.dir, endMv: last.mv, badCol: fr.some(f => f.col == null || f.col < 0) };
      };
      const rows = [], base = [];
      for (const v of [110, 165]) for (const fps of [60, 30]) {
        for (const a of dirs) for (let k = 0; k < 12; k++) base.push(run(v, fps, a, null, k, 0));
        for (const a of dirs) for (const b of dirs) if (a !== b) for (let k = 0; k < 12; k++) {
          rows.push(run(v, fps, a, b, k, 0, true));                                        // turn while walking
          for (const d of [0, .07, .17, .33]) rows.push(run(v, fps, a, b, k, Math.round(d * fps)));   // release, wait, press
        }
      }
      // speed: steady state over the last 0.5 s of a 1.5 s walk
      const speed = [];
      for (const v of [110, 165]) for (const fps of [60, 30]) for (const a of dirs) {
        place(a); hold(a); keys.ShiftLeft = v > 110; const dt = 1 / fps, xs = [];
        for (let i = 0; i < 1.5 * fps; i++) { update(dt); xs.push([P.x, P.y]); }
        const m = Math.round(.5 * fps), A = xs[xs.length - 1 - m], B = xs[xs.length - 1];
        speed.push({ v, fps, a, us: +(Math.hypot(B[0] - A[0], B[1] - A[1]) / (m * dt)).toFixed(1) }); clear();
      }
      // variable frame timing: seeded random dt 8-50 ms (120 Hz to 20 fps drops), walk, release at any cel, press another way
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const jit = [];
      for (const v of [110, 165]) for (const a of dirs) for (const b of [null, ...dirs.filter(q => q !== a)]) for (let k = 0; k < 12; k += 1) {
        place(a, b ? a + b : a); hold(a); keys.ShiftLeft = v > 110; let n = 0, root = 0, skipped = 0, seen = new Map(), px = P.x, py = P.y;
        const tick = () => { const dt = .008 + rnd() * .042; update(dt); const c = ZF1.state;
          root = Math.max(root, Math.hypot(P.x - px, P.y - py) - v * dt); px = P.x; py = P.y;
          if (c.trans && c.trans.dur) { const id = c.trans; if (!seen.has(id)) seen.set(id, new Set()); seen.get(id).add(c.trans.ci); } };
        while (n++ < 400) { tick(); const c = ZF1.state; if (c.moving && !c.trans && c.dist >= 60 + 5 * k) break; }
        hold(null); keys.ShiftLeft = v > 110; for (let i = 0; i < 4 + (k % 5); i++) tick();
        if (b) { hold(b); keys.ShiftLeft = v > 110; for (let i = 0; i < 25; i++) tick(); hold(null); }
        for (let i = 0; i < 40; i++) tick();
        for (const [T, cs] of seen) for (let i = 0; i < T.dur.length; i++) if (!cs.has(i) && T.ci >= i) skipped++;
        jit.push({ v, a, b, k, root: +root.toFixed(2), skipped, end: P.dir, idle: !P.moving && ZF1.col() <= 1 });
      }
      clear(); return { O, miss, rows, base, speed, jit };
    }, { SH });
    const turns = JSON.parse(require('fs').readFileSync(path.join(ROOT, `docs/bedroom-v2/f1-review/motion-${REV}.json`))).transitions.turns;
    ok('titik awal dengan jalur bebas untuk tiap arah dan pasangan', !R.miss.length, { tidakAda: R.miss, contoh: [R.O.up, R.O.left] });
    const BL = {}; for (const r of R.base) BL[`${r.v}@${r.fps}`] = Math.max(BL[`${r.v}@${r.fps}`] || 0, r.worst);
    console.log('INFO baseline berhenti biasa di kamar (pop terburuk per frame, u):', JSON.stringify(BL));
    const M = R.rows; ok(`kamar: ${M.length} kasus (12 pasangan arah × 12 cel × belok saat jalan + lepas 0/0,07/0,17/0,33 s × 110/165 × 60/30 fps)`, M.length === 12 * 12 * 5 * 4);
    const BLX = Math.max(...Object.values(BL));   // same art event (held walk cel -> stop cel, contract hold slip <= 5 u) at any speed
    const bad = M.filter(r => r.worst > Math.max(5, BLX) + .05), w = M.reduce((a, r) => r.worst > a.worst ? r : a, M[0]);
    ok('kaki tumpu tidak bergeser lebih dari berhenti biasa terburuk (dalam satu arah, ' + BLX + ' u)', !bad.length, { maxU: w.worst, terburuk: [w.a, w.b, w.k, w.delay, w.v, w.fps, w.wAt], gagal: bad.length });
    const lim = r => (turns[`${r.a}->${r.b}`] ? turns[`${r.a}->${r.b}`].proposedMaxU : 2) + r.frameU + .1;
    const tBad = M.filter(r => r.turnPop !== null && r.turnPop > lim(r)), tMax = {};
    for (const r of M) if (r.turnPop !== null) tMax[`${r.a}->${r.b}`] = Math.max(tMax[`${r.a}->${r.b}`] || 0, r.turnPop);
    console.log('INFO lompatan kaki di frame ganti arah, kamar (maks, u):', JSON.stringify(tMax));
    ok('frame ganti arah: ≤ pencocokan terbaik audit + satu frame jalan', !tBad.length, { gagal: tBad.length, contoh: tBad.slice(0, 3).map(r => [r.a, r.b, r.k, r.delay, r.keep, r.turnPop, +lim(r).toFixed(2)]) });
    const rootBad = M.filter(r => r.root > r.frameU + 5.5 + 1e-6);
    ok('root tidak melompat (≤ satu frame jalan + maju cel stop 5,5u)', !rootBad.length, { maxRootU: Math.max(...M.map(r => r.root)), contoh: rootBad.slice(0, 2) });
    ok('tidak berkedip arah: tepat satu ganti arah per kasus', M.every(r => r.dirFlip === 1), M.filter(r => r.dirFlip !== 1).slice(0, 3).map(r => [r.a, r.b, r.k, r.delay, r.dirFlip]));
    const slow = M.filter(r => r.react === null || r.react > .15 + 2.01 / r.fps);
    ok('reaksi ≤ 150 ms + 2 frame', !slow.length, { maks: Math.max(...M.map(r => r.react || 9)), contoh: slow.slice(0, 3).map(r => [r.a, r.b, r.k, r.delay, r.v, r.fps, r.react]) });
    ok('berakhir berjalan ke arah baru; kolom sheet selalu valid', M.every(r => r.endDir === r.b && r.endMv && !r.badCol), M.filter(r => !(r.endDir === r.b && r.endMv)).slice(0, 3));
    const sBad = R.speed.filter(s => Math.abs(s.us - s.v) > s.v * .03);
    const J = R.jit, jb = J.filter(r => r.root > 5.5 + 1e-6 || r.skipped || r.end !== (r.b || r.a) || !r.idle);
    ok(`waktu frame acak 8–50 ms (${J.length} kasus: berhenti dan belok, 110/165): root ≤ 1 frame + 5,5u, tidak ada cel transisi/K4 terlewat, berakhir idle ke arah benar`, !jb.length,
       { maxRootLebihU: Math.max(...J.map(r => r.root)), gagal: jb.length, contoh: jb.slice(0, 3) });
    ok('kecepatan 110/165 u/s ±3% di 60/30 fps, empat arah', !sBad.length, { contoh: R.speed.filter((s, i) => i % 4 === 0), gagal: sBad });

    // ---------------------------------------------------------------- walls, busy, head height
    const misc = await p.evaluate(() => {
      const clear = () => { keys.ArrowLeft = keys.ArrowRight = keys.ArrowUp = keys.ArrowDown = keys.ShiftLeft = false; };
      const out = {};
      // walk left into the west wall: stops with F1 cels, never walks in place
      clear(); Object.assign(P, { x: 260, y: 600, dir: 'left', pose: 'stand' }); ZF1.reset(); keys.ArrowLeft = true;
      const cols = []; for (let i = 0; i < 240; i++) { update(1 / 60); cols.push(ZF1.col()); }
      const tail = cols.slice(-60); out.wall = { x: +P.x.toFixed(1), blocked: blocked(P.x - 2, P.y), idleTail: tail.every(c => c <= 1), moving: P.moving };
      clear(); for (let i = 0; i < 60; i++) update(1 / 60);
      // facing a wall from idle turns without walking
      Object.assign(P, { x: 260, y: 600, dir: 'down', pose: 'stand' }); ZF1.reset(); for (let i = 0; i < 40; i++) update(1 / 60);
      const x0 = P.x; keys.ArrowLeft = true; for (let i = 0; i < 30; i++) update(1 / 60); clear();
      out.face = { dir: P.dir, dx: +(P.x - x0).toFixed(2), col: ZF1.col() };
      // busy (activity panel): keys ignored
      Object.assign(P, { x: 760, y: 560, dir: 'down', pose: 'stand' }); ZF1.reset(); V.busy = true; keys.ArrowRight = true;
      for (let i = 0; i < 30; i++) update(1 / 60); out.busy = { dx: +(P.x - 760).toFixed(2), dir: P.dir }; V.busy = false; clear();
      for (let i = 0; i < 30; i++) update(1 / 60);
      // other outfit: ZF1 off, old renderer walks
      L.outfit = 'maroon'; out.otherOutfitOff = !ZF1.on; L.outfit = 'original';
      return out;
    });
    ok('jalan ke dinding: berhenti dengan cel F1, tidak jalan di tempat', misc.wall.blocked && misc.wall.idleTail && !misc.wall.moving, misc.wall);
    ok('menekan arah ke dinding dari diam: menghadap tanpa bergeser', misc.face.dir === 'left' && misc.face.dx === 0, misc.face);
    ok('saat panel aktivitas sibuk (V.busy): tombol diabaikan', misc.busy.dx === 0, misc.busy);
    ok('outfit lain: ZF1 tidak aktif (renderer lama tetap)', misc.otherOutfitOff);

    // head top / lowest sole per frame from the sheet itself
    const geo = await p.evaluate(async rev => {
      const m = await (await fetch('docs/bedroom-v2/f1-review/motion-' + rev + '.json')).json();
      const im = new Image(); im.src = 'docs/bedroom-v2/f1-review/sheet-' + rev + '.webp'; await im.decode();
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
      const s = 95 / 246, out = {};
      for (const d of ['down', 'left', 'right', 'up']) {
        const [fw, fh] = m.frames[d], y0 = m.rowY[d], cols = Math.floor(im.width / fw), hs = [], ls = [];
        for (let col = 0; col < cols; col++) {
          const px = g.getImageData(col * fw, y0, fw, fh).data; let top = null, low = null;
          for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (px[(y * fw + x) * 4 + 3] > 40) { if (top === null) top = y; low = y; }
          if (top === null) continue; hs.push([col, +((264 - top) * s - 7).toFixed(1)]); ls.push([col, +((low - 264) * s + 7).toFixed(1)]);
        }
        out[d] = { idleHead: hs.filter(h => h[0] <= 1).map(h => h[1]), headRange: [Math.min(...hs.map(h => h[1])), Math.max(...hs.map(h => h[1]))], lowestSole: Math.max(...ls.map(l => l[1])) };
      }
      return out;
    }, REV);
    console.log('INFO kepala di atas P.y / sol terendah di bawah P.y per arah (u):', JSON.stringify(geo));
    const idle = Object.values(geo).flatMap(g => g.idleHead);
    ok('tinggi kepala idle konsisten antararah (selisih ≤ 3 u = 3 px di 1×)', Math.max(...idle) - Math.min(...idle) <= 3, { idle: Object.fromEntries(Object.entries(geo).map(([d, g]) => [d, g.idleHead])) });
    await p.close();

    // ---------------------------------------------------------------- portrait phone: camera bottom, joystick, tap-to-walk
    const ph = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const cam = await ph.p.evaluate(async geo => {
      const out = [];
      const frame = () => new Promise(r => requestAnimationFrame(r));
      for (const d of ['down', 'left', 'right', 'up']) for (const at of [{ x: 400, y: 846 }, { x: 753, y: 846 }]) {
        keys.ArrowDown = false; Object.assign(P, { ...at, dir: d, pose: 'stand' }); ZF1.reset();
        for (let i = 0; i < 90; i++) await frame();
        const V2 = ZR.view, bottom = V2.camY + V2.viewH, sole = P.y + geo[d].lowestSole, head = P.y - Math.max(...geo[d].idleHead);
        out.push({ d, x: at.x, y: +P.y.toFixed(1), portrait: !!ZR.mode.portrait, viewBottom: +bottom.toFixed(1), sole: +sole.toFixed(1), head: +head.toFixed(1), viewTop: +V2.camY.toFixed(1) });
      }
      // walk down through the doorway as far as the room lets her: deepest point
      Object.assign(P, { x: 753, y: 800, dir: 'down', pose: 'stand' }); ZF1.reset(); keys.ArrowDown = true;
      let maxY = 0; for (let i = 0; i < 120; i++) { await frame(); if (currentMap === 'room') maxY = Math.max(maxY, P.y); } keys.ArrowDown = false;
      for (let i = 0; i < 60; i++) await frame();
      return { out, doorMaxY: +maxY.toFixed(1), map: currentMap, door: { viewBottom: ZR.view.camY + ZR.view.viewH } };
    }, geo);
    const clip = cam.out.filter(c => c.sole > c.viewBottom + .01 || c.head < c.viewTop - .01);
    ok('kamera potret: kaki (sol terendah semua frame) dan kepala tidak terpotong di batas bawah kamar', cam.out.every(c => c.portrait) && !clip.length, { contoh: cam.out.slice(0, 2), terpotong: clip });
    console.log('INFO pintu bawah: y terdalam di kamar', cam.doorMaxY, 'peta sesudah:', cam.map);
    // joystick (emulated pointer on the real #joystickZone): walk left, release, F1 stop to idle
    const joy = await ph.p.evaluate(() => { Object.assign(P, { x: 760, y: 560, dir: 'down', pose: 'stand' }); ZF1.reset(); const r = document.getElementById('joystickZone').getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
    const x0 = await ph.p.evaluate(() => P.x);
    await ph.p.mouse.move(joy.cx, joy.cy); await ph.p.mouse.down(); await ph.p.mouse.move(joy.cx - 40, joy.cy + 4, { steps: 3 });
    const seen = new Set(); for (let i = 0; i < 25; i++) { await ph.p.waitForTimeout(40); seen.add(await ph.p.evaluate(() => ZF1.col())); }
    const mid = await ph.p.evaluate(() => ({ x: P.x, dir: P.dir }));
    await ph.p.mouse.up(); await ph.p.waitForTimeout(1200);
    const end = await ph.p.evaluate(() => ({ x: P.x, dir: P.dir, col: ZF1.col(), moving: P.moving }));
    ok('joystick (pointer emulasi): jalan kiri dengan cel F1, lepas → berhenti ke idle', mid.dir === 'left' && x0 - mid.x > 40 && seen.size >= 5 && end.col <= 1 && !end.moving, { dx: +(x0 - mid.x).toFixed(1), cels: seen.size, end });
    // joystick on a near-diagonal: no facing flicker
    await ph.p.evaluate(() => { Object.assign(P, { x: 760, y: 560, dir: 'down', pose: 'stand' }); ZF1.reset(); });
    await ph.p.mouse.move(joy.cx, joy.cy); await ph.p.mouse.down(); await ph.p.mouse.move(joy.cx - 30, joy.cy - 22, { steps: 2 });
    const dirs = []; for (let i = 0; i < 20; i++) { await ph.p.waitForTimeout(30); await ph.p.mouse.move(joy.cx - 30 + (i % 2 ? 6 : -6), joy.cy - 26 + (i % 2 ? -6 : 6)); dirs.push(await ph.p.evaluate(() => P.dir)); }
    await ph.p.mouse.up(); await ph.p.waitForTimeout(600);
    const flips = dirs.filter((d, i) => i && d !== dirs[i - 1]).length;
    ok('joystick diagonal bergoyang: arah hadap tidak berkedip (≤ 1 ganti)', flips <= 1, { dirs: [...new Set(dirs)], flips });
    await ph.p.close();

    // tap-to-walk on desktop: route walks with F1 walk cels and ends with F1 stop cels
    const tp = await open({ viewport: { width: 1280, height: 800 } });
    const tap = await tp.p.evaluate(() => { Object.assign(P, { x: 600, y: 600, dir: 'down', pose: 'stand' }); ZF1.reset();
      const r = C.getBoundingClientRect(), k = Math.min(r.width / W, r.height / H), ox = r.left + (r.width - W * k) / 2, oy = r.top + (r.height - H * k) / 2;
      return { sx: ox + 900 * k, sy: oy + 600 * k }; });
    await tp.p.mouse.click(tap.sx, tap.sy);
    const tcols = new Set(); let tmax = 0;
    for (let i = 0; i < 70; i++) { await tp.p.waitForTimeout(40); const s = await tp.p.evaluate(() => ({ col: ZF1.col(), x: P.x })); tcols.add(s.col); tmax = Math.max(tmax, s.x); }
    const tend = await tp.p.evaluate(() => ({ x: P.x, col: ZF1.col(), moving: P.moving, dir: P.dir }));
    const walkCels = [...tcols].filter(c => c >= 2 && c < 14).length, transCels = [...tcols].filter(c => c >= 14).length;
    ok('ketuk-untuk-jalan: rute berjalan dengan cel jalan F1, berhenti dengan cel stop/settle F1 lalu idle', tmax - 600 > 200 && walkCels >= 6 && transCels >= 1 && tend.col <= 1 && !tend.moving,
       { maju: +(tmax - 600).toFixed(1), walkCels, transCels, tend });
    ok('tanpa error JavaScript', !errs.length && !ph.errs.length && !tp.errs.length, [...errs, ...ph.errs, ...tp.errs].slice(0, 3));
    await tp.p.close();
  } catch (e) { ok('test harness', false, String(e && e.stack || e)); }
  finally { if (browser) await browser.close(); if (srv) srv.close(); }
  const f = res.filter(r => !r.pass).length; console.log(`\n${res.length - f}/${res.length} lolos`); process.exit(f ? 1 : 0);
})();
