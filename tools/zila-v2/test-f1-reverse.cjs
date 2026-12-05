#!/usr/bin/env node
// F1 left <-> right reversal (owner 2026-12-05: investigate the 5.02 u jump; prefer a controller fix
// without sliding). Runs the real preview renderer (tools/zila-v2/f1-preview.html?rev=lr, step()) on
// the combined R3.1 left + PR #86 right set (docs/bedroom-v2/f1-review/motion-lr.json):
//   every walking cel x 5 positions x both directions x 110/165 u/s x 60/30 fps:
//   - the foot that stays planted on the turn frame moves <= 2 u (audit reverseArtLimitU);
//   - it is the SAME anatomical foot (L stays L), grounded in both cels;
//   - the root does not jump on the turn frame (moves at most one frame of walking);
//   - after the turn the planted shoe slips no more than in plain walking (<= 1 cel interval, 5 u);
//   - the old rule (planted point only) is reported for comparison.
//   node tools/zila-v2/test-f1-reverse.cjs
const path = require('path');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const res = []; const ok = (n, pass, info) => { res.push({ name: n, pass: !!pass }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
(async () => {
  let srv, browser;
  try {
    srv = await serve(); browser = await chromium.launch();
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + 'tools/zila-v2/f1-preview.html?rev=lr'); await p.waitForFunction(() => window.F1 && F1.data.lr, null, { timeout: 15000 });
    await p.evaluate(() => { document.getElementById('cmp').checked = false; F1.policy = 'new'; F1.reset(); });
    let M = await p.evaluate(() => {
      const R = F1.data.lr, n = R.n, cel = (d, k) => R.m.dirs[d].cels[k];
      const key = d => ({ dx: { left: -1, right: 1 }[d], dy: 0, dir: d });
      const rows = [];
      for (const v of [110, 165]) for (const fps of [60, 30]) for (const [a, b] of [['left', 'right'], ['right', 'left']]) for (let k = 0; k < n; k++) for (const frac of [0, .25, .5, .75, .95]) {
        F1.speed = v; const dt = 1 / fps;
        const c = F1.mk('lr', 0); c.dir = a; c.x = 680;   // floor 250..1100: room both ways
        c.moving = true; const per = c.cyc / n; c.dist = (n + k + frac) * per;
        F1.step(c, key(a), 1e-6);                         // settle state at this exact phase
        const k0 = Math.floor(c.dist / per) % n, f0 = cel(a, k0).feet, x0 = c.x;
        F1.step(c, key(b), dt);                           // the turn frame
        const k1 = Math.floor(c.dist / per) % n, x1 = c.x, pop = c.pops.find(q => q.type === 'reverse');
        // the cel the controller picked (before this frame's move) and the cel actually on screen after it
        const km = pop && pop.match != null ? pop.match : k1, fm = cel(b, km).feet, f1 = cel(b, k1).feet;
        const common = Object.keys(f0).filter(f => fm[f]);
        const footU = Math.min(...common.map(f => Math.hypot(f0[f][0] - fm[f][0], f0[f][1] - fm[f][1])));
        // world displacement of the kept foot on the turn frame (root move included) vs one frame of plain walking
        const kept = common.filter(f => f1[f]), worldU = kept.length ? Math.min(...kept.map(f => Math.abs((x1 + f1[f][0]) - (x0 + f0[f][0])))) : null;
        const oldU = Math.min(...R.m.dirs[b].cels.map(q => Math.hypot(cel(a, k0).p[0] - q.p[0], cel(a, k0).p[1] - q.p[1])));
        c.slipMax = 0; for (let i = 0; i < Math.round(.6 * fps); i++) F1.step(c, key(b), dt);
        rows.push({ v, fps, from: a, k: k0, frac, to: km, shown: k1, feet: common.join(''), footU: +footU.toFixed(2), worldU: worldU === null ? null : +worldU.toFixed(2), popU: pop ? +pop.u.toFixed(2) : null,
                    rootU: +Math.abs(x1 - x0).toFixed(2), frameU: +(v * dt).toFixed(2), slipAfter: +c.slipMax.toFixed(2), oldU: +oldU.toFixed(2), dir: c.dir });
      }
      // baseline: plain walking (no turn) from every cel, same speed / frame rate, same tracker
      const base = {};
      for (const v of [110, 165]) for (const fps of [60, 30]) for (const d of ['left', 'right']) for (let k = 0; k < n; k++) {
        F1.speed = v; const c = F1.mk('lr', 0); c.dir = d; c.x = d === 'left' ? 1000 : 350; c.moving = true; c.dist = (n + k) * c.cyc / n;
        F1.step(c, key(d), 1e-6); c.slipMax = 0; for (let i = 0; i < Math.round(.6 * fps); i++) F1.step(c, key(d), 1 / fps);
        base[`${v}@${fps}`] = Math.max(base[`${v}@${fps}`] || 0, +c.slipMax.toFixed(2));
      }
      return { rows, base };
    });
    const B = M.base; M = M.rows;
    const max = (f, r = M) => Math.max(...r.map(f));
    ok(`balik arah kiri↔kanan: ${M.length} kasus (12 cel × 5 posisi × 2 arah × 110/165 u/s × 60/30 fps)`, M.length === 480 && M.every(r => r.popU !== null), M.length);
    ok('kaki yang tetap menapak bergeser ≤ 2u saat balik arah (cel pilihan controller, batas art tidak dilonggarkan)', max(r => r.footU) <= 2 && max(r => r.popU) <= 2, { footMaxU: max(r => r.footU), popMaxU: max(r => r.popU) });
    ok('frame balik arah di layar: kaki yang dipertahankan bergeser ≤ lompatan art + satu frame jalan biasa (v·dt)', M.every(r => r.worldU === null || r.worldU <= r.footU + r.frameU + .05),
       { maxWorldU: max(r => r.worldU || 0), at60fps110: max(r => r.worldU || 0, M.filter(r => r.v === 110 && r.fps === 60)) });
    ok('kaki yang sama secara anatomis (L tetap L, R tetap R) menapak di kedua cel', M.every(r => r.feet.length > 0));
    ok('root tidak melompat pada frame balik arah (paling jauh satu frame jalan)', M.every(r => r.rootU <= r.frameU + 1e-6), { maxRootU: max(r => r.rootU), frameMaxU: max(r => r.frameU) });
    // at 165 u/s and 30 fps a frame moves 5.5 u > one cel, so the tracker can miss a contact cel in plain walking too
    ok('sesudah balik arah: geser kaki tumpu tidak lebih dari jalan biasa pada kecepatan/fps yang sama (≤ 5u di 60 fps)',
       M.every(r => r.slipAfter <= Math.max(5.05, B[`${r.v}@${r.fps}`] + .05)) && M.filter(r => r.fps === 60).every(r => r.slipAfter <= 5.05),
       { jalanBiasa: B, sesudahBalik: Object.fromEntries(Object.keys(B).map(k => [k, max(r => r.slipAfter, M.filter(r => `${r.v}@${r.fps}` === k))])) });
    ok('arah akhir benar', M.every(r => r.dir !== r.from));
    const contact = M.filter(r => r.feet.length === 2 || r.oldU > 2);
    console.log('INFO aturan lama (titik tumpu saja, kaki mana pun): maks ' + max(r => r.oldU) + 'u; dengan pemilihan kaki tumpu: maks ' + max(r => r.footU) + 'u');
    console.log('INFO cel kontak (dua kaki menapak): ' + JSON.stringify([...new Set(contact.map(r => `${r.from}${r.k}->${r.to} kaki ${r.feet} ${r.footU}u (lama ${r.oldU}u)`))]));
    ok('tanpa error JavaScript', errs.length === 0, errs);
  } catch (e) { ok('test harness', false, String(e && e.stack || e)); }
  finally { if (browser) await browser.close(); if (srv) srv.close(); }
  const f = res.filter(r => !r.pass).length; console.log(`\n${res.length - f}/${res.length} lolos`); process.exit(f ? 1 : 0);
})();
