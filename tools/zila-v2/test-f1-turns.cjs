#!/usr/bin/env node
// F1 transitions between directions while stopping (owner 2026-12-06: "pengujian transisi bawah↔atas dan antarsemua
// arah, termasuk ketika karakter berhenti dan berbalik arah"). Real preview controller (f1-preview.html, step()) on
// the frozen K4 R2 left + right set (?rev=lr). For every release cel x press delay (walk-out, K4/stop cels, settle,
// idle) x both directions x 110/165 u/s x 60/30 fps: walk, release, wait, then hold the OPPOSITE direction.
// Every rendered frame is checked in world space with the grounded shoes read from the raster (frame_shoes.py):
//   - some grounded shoe stays where it was (<= 2 u, or no worse than plain walking/stopping at that speed/fps);
//   - the root never jumps more than one frame of walking plus the stop cel's art advance;
//   - the character ends walking the new way.
// Down/up and perpendicular pairs run as soon as both directions exist in a rev (listed as WAITING otherwise).
//   node tools/zila-v2/test-f1-turns.cjs [rev]
const path = require('path'), { execFileSync } = require('child_process');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), REV = process.argv[2] || 'lr';
const LR = { left: 'art/submissions/bedroom-v2-f1-r3-1-k4/base', right: 'art/submissions/bedroom-v2-f1-right/base' };
const SRC = { lr: LR, f4: { ...LR, down: 'art/submissions/bedroom-v2-f1-down/base', up: 'art/submissions/bedroom-v2-f1-up/base' } }[REV];
const res = []; const ok = (n, pass, info) => { res.push({ name: n, pass: !!pass }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 700) : '')); };
(async () => {
  let srv, browser;
  try {
    const SH = JSON.parse(execFileSync('python3', [path.join(__dirname, 'frame_shoes.py'), path.join(ROOT, `docs/bedroom-v2/f1-review/motion-${REV}.json`),
      ...Object.entries(SRC).map(([d, s]) => `${d}=${path.join(ROOT, s)}`)], { cwd: ROOT }).toString());
    srv = await serve(); browser = await chromium.launch();
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + `tools/zila-v2/f1-preview.html?rev=${REV}`); await p.waitForFunction(r => window.F1 && F1.data[r], REV, { timeout: 15000 });
    await p.evaluate(() => { document.getElementById('cmp').checked = false; F1.policy = 'new'; F1.reset(); });
    const R = await p.evaluate(({ REV, SH }) => {
      const D = F1.data[REV], n = D.n, dirs = Object.keys(D.m.dirs);
      const AXK = { left: [-1, 0], right: [1, 0], down: [0, 1], up: [0, -1] }, key = d => d ? { dx: AXK[d][0], dy: AXK[d][1], dir: d } : { dx: 0, dy: 0, dir: null };
      const phase = c => c.fin ? 'jalan-keluar' : c.trans ? (c.trans.kind.startsWith('stop') && c.trans.a && c.trans.ci < c.trans.a ? 'K4' : c.trans.kind.split('-')[0]) : c.moving ? 'jalan' : 'idle';
      const pop = (f1, f2) => {     // world: some grounded shoe of frame 1 still under a grounded shoe of frame 2
        const a = (SH[f1.dir] || {})[f1.col], b = (SH[f2.dir] || {})[f2.col];
        if (!a || !b || !a.length || !b.length) return null;
        return Math.min(...a.flatMap(s => b.map(t => Math.hypot((f1.x + s[0]) - (f2.x + t[0]), (f1.y + s[1]) - (f2.y + t[1])))));
      };
      const run = (v, fps, a, b, k, delay) => {
        F1.speed = v; const dt = 1 / fps, c = F1.mk(REV, 0); c.dir = a; c.x = 760; c.y = 565; c.moving = true;
        c.dist = (n + k + .5) * c.cyc / n; F1.step(c, key(a), 1e-9);
        const fr = [], rec = tag => fr.push({ dir: c.dir, col: F1.colOf(c), x: c.x, y: c.y, tag, ph: phase(c) });
        F1.step(c, key(a), dt); rec('jalan');
        for (let i = 0; i < delay; i++) { F1.step(c, key(null), dt); rec('lepas'); }
        const at = b ? phase(c) : null;
        let react = null;   // time from the press until the first frame facing the new direction
        for (let i = 0; i < Math.round(.7 * fps); i++) { F1.step(c, key(b), dt); rec(b ? 'balik' : 'diam'); if (b && react === null && c.dir === b) react = (i + 1) * dt; }
        // frames within one direction vs the frame where the view changes (a perpendicular view change cannot keep a
        // foot: side-view feet lie on the root's line, front/back feet spread in depth; checked against the audit match)
        let worst = 0, wAt = null, root = 0, turnPop = null;
        for (let i = 1; i < fr.length; i++) { const q = pop(fr[i - 1], fr[i]); root = Math.max(root, Math.hypot(fr[i].x - fr[i - 1].x, fr[i].y - fr[i - 1].y));
          if (q === null) continue;
          if (fr[i].dir !== fr[i - 1].dir) { turnPop = Math.max(turnPop || 0, q); continue; }
          if (q > worst) { worst = q; wAt = [fr[i - 1], fr[i]]; } }
        return { v, fps, a, b, k, delay, at, worst: +worst.toFixed(2), wAt, turnPop: turnPop === null ? null : +turnPop.toFixed(2), root: +root.toFixed(2), frameU: +(v * dt).toFixed(2), endDir: c.dir, endMoving: c.moving, react };
      };
      const rows = [], base = [];
      const pairs = []; for (const a of dirs) for (const b of dirs) if (a !== b) pairs.push([a, b]);
      for (const v of [110, 165]) for (const fps of [60, 30]) for (const [a, b] of pairs) for (let k = 0; k < n; k++) for (let d = 0; d <= Math.round(.45 * fps); d++) rows.push(run(v, fps, a, b, k, d));
      for (const v of [110, 165]) for (const fps of [60, 30]) for (const a of dirs) for (let k = 0; k < n; k++) base.push(run(v, fps, a, null, k, 0));
      return { rows, base, dirs, pairs, turns: D.m.transitions.turns };
    }, { REV, SH });
    const { rows: M, base: B } = R;
    const bmax = (v, fps) => Math.max(...B.filter(r => r.v === v && r.fps === fps).map(r => r.worst));
    const BL = Object.fromEntries([[110, 60], [110, 30], [165, 60], [165, 30]].map(([v, f]) => [`${v}@${f}`, bmax(v, f)]));
    ok(`balik arah saat berhenti: ${M.length} kasus (${R.pairs.map(q => q.join('→')).join(', ')}; 12 cel lepas × jeda 0–0,45 s × 110/165 × 60/30 fps)`, M.length > 0);
    const byPh = {}; for (const r of M) (byPh[r.at] = byPh[r.at] || []).push(r);
    console.log('INFO fase saat tombol arah baru ditekan: ' + JSON.stringify(Object.fromEntries(Object.entries(byPh).map(([k, v]) => [k, v.length]))));
    console.log('INFO baseline berhenti tanpa balik (pop terburuk per frame): ' + JSON.stringify(BL));
    for (const [ph, rs] of Object.entries(byPh)) {
      // per rendered frame a held walk cel carries its planted shoe with the root (contract hold slip <= 5 u, cycle/12),
      // so plain stopping already shows up to ~6.9 u frame to frame; a reversal must not be worse than that baseline
      const bad = rs.filter(r => r.worst > Math.max(5.0, BL[`${r.v}@${r.fps}`]) + .05);
      const w = rs.reduce((m, r) => r.worst > m.worst ? r : m, rs[0]);
      ok(`balik arah dari fase "${ph}": kaki tumpu tidak bergeser lebih dari berhenti biasa (slip tahan cel ≤ 5u) (${rs.length} kasus)`, !bad.length,
        { maxU: w.worst, terburuk: { v: w.v, fps: w.fps, dari: w.a, cel: w.k, jeda: w.delay, frame: w.wAt && w.wAt.map(f => `${f.dir}:${f.col}@${f.x.toFixed(1)}(${f.ph})`) }, gagal: bad.length });
    }
    for (const [ph, rs] of Object.entries(byPh)) console.log(`INFO reaksi (tekan → menghadap arah baru) dari "${ph}": maks ${Math.max(...rs.map(r => r.react || 0)).toFixed(3)} s`);
    const slow = M.filter(r => r.react === null || r.react > .15 + 2.01 / r.fps);   // K4 a+b+stop-0 = 150 ms, frame-quantised, + one stop-X-1 frame
    ok('reaksi balik arah ≤ 150 ms + 2 frame dari fase mana pun (tapak diselesaikan dulu bila sedang split)', !slow.length, { maks: Math.max(...M.map(r => r.react || 9)), gagal: slow.slice(0, 3).map(r => [r.at, r.v, r.fps, r.react]) });
    // the view-change frame: the foot jump must not exceed the audit's best match for that pair plus one frame of travel
    const TT = R.turns || {}, lim = r => { const t = TT[`${r.a}->${r.b}`]; return (t ? t.proposedMaxU : 2) + r.frameU + .1; };
    const tBad = M.filter(r => r.turnPop !== null && r.turnPop > lim(r));
    const tMax = {}; for (const r of M) if (r.turnPop !== null) tMax[`${r.a}->${r.b}`] = Math.max(tMax[`${r.a}->${r.b}`] || 0, r.turnPop);
    console.log('INFO lompatan kaki di frame ganti arah (maks per pasangan, u): ' + JSON.stringify(tMax));
    ok('frame ganti arah: kaki tidak lompat lebih dari pencocokan terbaik audit untuk pasangan itu + satu frame jalan', !tBad.length,
       { gagal: tBad.length, contoh: tBad.slice(0, 3).map(r => [r.a, r.b, r.k, r.delay, r.v, r.fps, r.turnPop, +lim(r).toFixed(2)]) });
    const rootBad = M.filter(r => r.root > r.frameU + 5.5 + 1e-6);
    ok('root tidak melompat: paling jauh satu frame jalan + maju cel stop (5,41u)', !rootBad.length, { maxRootU: Math.max(...M.map(r => r.root)), gagal: rootBad.slice(0, 3) });
    ok('berakhir berjalan ke arah baru', M.every(r => r.endDir === r.b && r.endMoving), M.filter(r => !(r.endDir === r.b && r.endMoving)).slice(0, 3));
    const want = ['down', 'up', 'left', 'right'], missing = want.filter(d => !R.dirs.includes(d));
    if (missing.length) console.log(`WAITING arah belum ada di rev ${REV}: ${missing.join(', ')} (bawah↔atas dan belok tegak lurus berjalan otomatis begitu art masuk)`);
    ok('tanpa error JavaScript', errs.length === 0, errs);
  } catch (e) { ok('test harness', false, String(e && e.stack || e)); }
  finally { if (browser) await browser.close(); if (srv) srv.close(); }
  const f = res.filter(r => !r.pass).length; console.log(`\n${res.length - f}/${res.length} lolos`); process.exit(f ? 1 : 0);
})();
