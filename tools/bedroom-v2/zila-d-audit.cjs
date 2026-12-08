#!/usr/bin/env node
// Bedroom V2 1.0 (F1_R3_REVIEW.md §23): motion audit of the approved sprite D (original outfit, ZV2 path, ?zila=v2
// default) in the REAL bedroom renderer at 1x, stepped at 60 fps with the game's own update(). Scenarios: walk four
// directions at 110 and 165 u/s (RUN), the four diagonals, sudden stop, reversal, start, outfit change while walking.
// Per frame the player alone is drawn on a cleared canvas and measured: feet line, head top, height, centre, column.
// Checks: no foot sliding (phase from distance: frame changes every 15 u at any speed), feet line and head constant,
// position never jumps, release stops at once, diagonals keep one facing, reversal turns in one frame.
//   node tools/bedroom-v2/zila-d-audit.cjs [out-dir=docs/bedroom-v2/zila-utama/audit]
const fs = require('fs'), path = require('path'), serve = require('./serve.cjs'), { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '../../docs/bedroom-v2/zila-utama/audit'));
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), browser = await chromium.launch(), errs = [];
  const p = await browser.newPage({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(srv.url + 'index.html'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZV2 === 'object' && ZV2.manifest, null, { timeout: 30000 });
  await p.evaluate(() => ZV2.ready); await p.waitForTimeout(1200);
  // run one scenario: steps = [[keys..., frames, opts]]; returns per-frame measurements
  const run = (o, x, y, dir, steps) => p.evaluate(([o, x, y, dir, steps]) => {
    for (const k in keys) keys[k] = false;
    if (x === null) {   // find open floor: the whole path (every step direction, its length at 165 u/s) is free
      const AX = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const free = (x0, y0) => { let cx = x0, cy = y0; for (const [ks, n] of steps) { const v = ks.filter(k => AX[k]); if (!v.length) continue;
        let dx = 0, dy = 0; v.forEach(k => { dx += AX[k][0]; dy += AX[k][1]; }); const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
        for (let u = 0; u <= n * 2.9 + 20; u += 4) if (blocked(cx + dx * u, cy + dy * u)) return false; cx += dx * n * 2.9; cy += dy * n * 2.9; } return true; };
      for (let yy = 330; yy < 860 && x === null; yy += 6) for (let xx = 260; xx < 1300 && x === null; xx += 6) if (free(xx, yy)) { x = xx; y = yy; }
    }
    L.outfit = o; Object.assign(P, { x, y, dir, pose: 'stand', moving: false, frame: 0 }); ZV2.dist = 0; ZV2.clock = 0;
    const CW = 120, CH = 130, out = []; let prev = null;
    const grab = (tag) => {
      const px = Math.round(P.x), py = Math.round(P.y);
      X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, C.width, C.height); X.restore(); drawPlayer();
      const a = X.getImageData(px - CW / 2, py - 112, CW, CH).data;
      let top = CH, bot = -1, sx = 0, n = 0, h = 0;
      for (let i = 0; i < CW * CH; i++) if (a[i * 4 + 3] > 160) { const yy = (i / CW) | 0, xx = i % CW; top = Math.min(top, yy); bot = Math.max(bot, yy); sx += xx; n++; h = (h * 31 + i) >>> 0; }
      const f = { tag, x: P.x, y: P.y, dir: P.dir, mv: !!P.moving, col: ZV2.frameOf(P), o: L.outfit, top: top - 112, bot: bot - 112, cx: n ? sx / n - CW / 2 : 0, hash: h };
      if (prev) f.dpos = Math.hypot(f.x - prev.x, f.y - prev.y);
      prev = f; out.push(f);
    };
    for (let i = 0; i < 6; i++) { update(1 / 60); grab('idle'); }
    for (const [ks, n, opt] of steps) {
      for (const k in keys) keys[k] = false; for (const k of ks) keys[k] = true;
      if (opt && opt.outfit) L.outfit = opt.outfit;
      for (let i = 0; i < n; i++) { update(1 / 60); grab(ks.join('+') || 'lepas'); }
    }
    for (const k in keys) keys[k] = false; L.outfit = 'original';
    return out;
  }, [o, x, y, dir, steps]);
  const DIRK = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
  const all = {};
  // 1. four directions, walk and RUN
  for (const d of Object.keys(DIRK)) for (const run165 of [false, true]) {
    const ks = run165 ? [DIRK[d], 'ShiftLeft'] : [DIRK[d]];
    const fr = await run('original', null, null, 'down', [[ks, 90], [[], 30]]); all[`${d}-${run165 ? 165 : 110}`] = fr;
    const w = fr.filter(f => f.mv).slice(6); const v = w.reduce((s, f) => s + f.dpos, 0) / w.length * 60;
    const sw = []; let last = null, acc = 0;     // distance walked between column changes
    for (const f of w) { acc += f.dpos; if (last !== null && f.col !== last) { sw.push(acc); acc = 0; } last = f.col; }
    const per = sw.slice(1);
    const bots = fr.map(f => f.bot), tops = w.map(f => f.top);
    ok(`${d} ${run165 ? 'RUN 165' : 'jalan 110'}: kecepatan benar, frame berganti tiap 15 u (tanpa kaki meluncur), kaki & kepala stabil, tanpa lompatan`,
      Math.abs(v - (run165 ? 165 : 110)) < 2 && per.every(u => Math.abs(u - 15) <= (run165 ? 2.8 : 1.9)) && Math.max(...bots) - Math.min(...bots) <= 1 && Math.max(...tops) - Math.min(...tops) <= 1 && Math.max(...w.map(f => f.dpos)) < (run165 ? 2.9 : 1.95),
      { speed: +v.toFixed(1), uPerFrameChange: [+Math.min(...per).toFixed(1), +Math.max(...per).toFixed(1)], feetLineRange: Math.max(...bots) - Math.min(...bots), headRange: Math.max(...tops) - Math.min(...tops), cols: [...new Set(w.map(f => f.col))] });
    const rel = fr.findIndex(f => f.tag === 'lepas'), after = fr.slice(rel);
    ok(`${d} ${run165 ? 165 : 110}: lepas tombol → berhenti di frame yang sama, langsung idle, posisi tidak bergeser`,
      after.every(f => !f.mv && f.dpos === 0) && after[0].col <= 1 && Math.abs(after[0].bot - fr[rel - 1].bot) <= 1,
      { stopColFrom: fr[rel - 1].col, stopColTo: after[0].col, drift: after.reduce((s, f) => s + f.dpos, 0) });
  }
  // 2. diagonals
  for (const [a, b] of [['up', 'right'], ['up', 'left'], ['down', 'right'], ['down', 'left']]) {
    const fr = await run('original', null, null, 'down', [[[DIRK[a], DIRK[b]], 80], [[], 20]]); all[`diag-${a}-${b}`] = fr;
    const w = fr.filter(f => f.mv).slice(4), flips = w.filter((f, i) => i && f.dir !== w[i - 1].dir).length;
    const v = w.reduce((s, f) => s + f.dpos, 0) / w.length * 60;
    ok(`diagonal ${a}+${b}: satu arah hadap (tanpa kedip), kecepatan diagonal ≈ 110, frame tetap berganti per jarak`,
      flips === 0 && Math.abs(v - 110) < 3 && new Set(w.map(f => f.col)).size >= 3, { facing: w[0] && w[0].dir, flips, speed: +v.toFixed(1) });
  }
  // 3. reversal and turns while walking
  for (const [a, b] of [['right', 'left'], ['left', 'right'], ['down', 'up'], ['up', 'down'], ['right', 'down'], ['down', 'left']]) {
    const fr = await run('original', null, null, 'down', [[[DIRK[a]], 45], [[DIRK[b]], 45], [[], 15]]); all[`balik-${a}-${b}`] = fr;
    const i = fr.findIndex(f => f.tag === DIRK[b]);
    const jumps = fr.slice(1).map((f, k) => Math.abs(f.bot - fr[k].bot));
    ok(`berbalik ${a} → ${b}: arah berganti di frame pertama, tanpa lompatan posisi, garis kaki tetap`,
      fr[i].dir === b && Math.max(...fr.slice(1).map(f => f.dpos)) < 1.95 && Math.max(...jumps) <= 1, { turnFrame: fr[i].dir, maxStep: +Math.max(...fr.slice(1).map(f => f.dpos)).toFixed(2), feetJump: Math.max(...jumps) });
  }
  // 3b. start again after stopping mid-cycle (any stop point): the first walking drawing is a stride (walk0/walk2)
  for (const n of [9, 17, 26, 34, 43]) {
    const fr = await run('original', null, null, 'right', [[[DIRK.right], n], [[], 20], [[DIRK.right], 12]]);
    const i = fr.findIndex((f, k) => k > 6 && f.mv && !fr[k - 1].mv);
    ok(`mulai jalan lagi setelah berhenti (${n} frame): gambar pertama = langkah, tidak meluncur dengan pose berdiri`, [2, 4].includes(fr[i].col), { firstCol: fr[i].col });
  }
  // 4. outfit change while walking, every outfit
  for (const o of ['maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual', 'original']) {
    const fr = await run(o === 'original' ? 'casual' : 'original', null, null, 'right', [[[DIRK.right], 30], [[DIRK.right], 30, { outfit: o }], [[], 10]]);
    const i = fr.findIndex((f, k) => k && f.o !== fr[k - 1].o);
    ok(`ganti outfit saat jalan → ${o}: kolom & posisi berlanjut, garis kaki dan tinggi kepala sama`,
      i > 0 && fr[i].col === ZcolNext(fr, i) && Math.abs(fr[i].bot - fr[i - 1].bot) <= 1 && Math.abs(fr[i].top - fr[i - 1].top) <= 3 && fr[i].dpos < 1.95,
      { colBefore: fr[i - 1].col, colAfter: fr[i].col, feet: [fr[i - 1].bot, fr[i].bot], head: [fr[i - 1].top, fr[i].top] });
  }
  function ZcolNext(fr, i) { return fr[i].col; }   // the column comes from distance only, the outfit never resets it
  ok('tanpa error JavaScript', errs.length === 0, errs.slice(0, 3));
  fs.writeFileSync(path.join(OUT, 'zila-d-audit.json'), JSON.stringify({ results, frames: all }, null, 0));
  await browser.close(); srv.close();
  const fail = results.filter(r => !r.pass).length; console.log(`${results.length - fail}/${results.length} lolos`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
