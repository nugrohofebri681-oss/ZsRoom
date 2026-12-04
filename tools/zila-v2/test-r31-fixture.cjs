#!/usr/bin/env node
// R3.1 (K2) pipeline test BEFORE Codex delivers: builds a TEST FIXTURE (R3 frames reused as stop cels,
// tools/zila-v2/make_r31_fixture.py), runs the audit and drives the real preview step() on it:
// every walking phase x 3 release positions at 110 and 165 u/s, start, re-press, reversal, release->idle.
// The fixture inherits R3's art faults (K1 landing pop), so the gate is expected to fail on those only.
// Output files (sheet/motion-r31fx) are removed at the end.   node tools/zila-v2/test-r31-fixture.cjs
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), REV = path.join(ROOT, 'docs/bedroom-v2/f1-review');
const res = []; const ok = (n, pass, info) => { res.push({ name: n, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
// --delivery <dir>: run the same checks on Codex's real R3.1 delivery (then the gate must PASS)
const DELIV = process.argv.includes('--delivery') ? path.resolve(process.argv[process.argv.indexOf('--delivery') + 1]) : null;
const FX = DELIV || fs.mkdtempSync(path.join(os.tmpdir(), 'r31fx-'));
const outs = ['sheet-r31fx.webp', 'motion-r31fx.json'].map(f => path.join(REV, f));
(async () => {
  let srv, browser;
  try {
    if (!DELIV) execFileSync('python3', ['tools/zila-v2/make_r31_fixture.py', 'art/submissions/bedroom-v2-f1-r3', FX], { cwd: ROOT });
    console.log(DELIV ? 'R3.1 delivery: ' + DELIV : 'R3.1 TEST FIXTURE (R3 frames reused, not art)');
    const cf = execFileSync('python3', ['tools/zila-v2/check_frames.py', FX, '--r31'], { cwd: ROOT }).toString();
    ok('check_frames --r31: fixture lengkap (stop-L/R ×2 dikenali)', /0 failing/.test(cf), cf.trim().split('\n').pop());
    let cfMissing = ''; try { execFileSync('python3', ['tools/zila-v2/check_frames.py', 'art/submissions/bedroom-v2-f1-r3', '--r31'], { cwd: ROOT }); } catch (e) { cfMissing = e.stdout.toString(); }
    ok('check_frames --r31: kiriman R3 tanpa cel stop ditolak', /stop-L for left missing/.test(cfMissing) && /stop-R for left missing/.test(cfMissing));
    execFileSync('python3', ['tools/zila-v2/f1_review_build.py', '--r31', path.join(FX, 'base'), '--tag', 'r31fx'], { cwd: ROOT });
    const M = JSON.parse(fs.readFileSync(outs[1])), T = M.transitionSim.left, V2 = T.v2;
    ok('audit: cel stop terbaca, kontak L=0 R=6, sepatu tumpu diam (≤2u)', T.stopCels.present && T.stopCels.contactCels.L === 0 && T.stopCels.contactCels.R === 6 && Math.max(...Object.values(T.stopCels.holdU)) <= 2, T.stopCels);
    ok('audit: jalan sesudah lepas ≤ 15u di semua 12 fase × 3 posisi', V2.overshootMaxU <= 15, V2.overshootMaxU);
    ok('audit: lepas → idle ≤ 0,35 s di 110 u/s (dan 165)', V2['timeToIdleMaxS@110'] <= .35 && V2['timeToIdleMaxS@165'] <= .35, [V2['timeToIdleMaxS@110'], V2['timeToIdleMaxS@165']]);
    const fails = M.gate.fails;
    if (DELIV) ok('gerbang motion_audit --r31: LOLOS (0 gagal)', fails.length === 0, fails);
    else ok('gerbang: yang gagal hanya warisan K1 R3 (pendaratan 11→0 dan fase 9–11 lewat 11→0)', fails.length && fails.every(f => /11->0|cel\(s\) \[9, 10, 11\]/.test(f)), fails);
    srv = await serve(); browser = await chromium.launch();
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + 'tools/zila-v2/f1-preview.html?fixture&rev=r31fx'); await p.waitForFunction(() => window.F1 && F1.data.r31fx, null, { timeout: 15000 });
    await p.evaluate(() => { document.getElementById('cmp').checked = false; F1.policy = 'new'; F1.reset(); });
    const det = await p.evaluate(() => {
      const R = F1.data.r31fx, sim = R.m.transitionSim.left, tc = R.m.transCols.left, n = R.n, dt = 1 / 240, AXL = -1;
      const key = d => ({ dx: { left: -1, right: 1 }[d], dy: 0, dir: d }), none = { dx: 0, dy: 0 };
      const name = col => { if (col <= 1) return 'idle'; if (col < 2 + n) return 'walk' + (col - 2); const k = Object.keys(tc).find(k => tc[k].includes(col)); return k + '-' + tc[k].indexOf(col); };
      const mk = () => { const c = F1.mk('r31fx', 0); c.dir = 'left'; c.x = 1000; return c; };
      const out = { stops: [], starts: [], repress: [], reverse: null };
      for (const v of [110, 165]) {
        F1.speed = v;
        for (let k = 0; k < n; k++) for (const frac of [0, .25, .5]) {
          const c = mk(), per = c.cyc / n; c.moving = true; c.dist = (n + k + frac) * per;
          const x0 = c.x, frames = []; let t = 0, back = false, lastX = c.x, walked = 0, transX = null;
          while (t < 2 && (c.moving || c.trans || c.fin)) {
            F1.step(c, none, dt); t += dt; const nm = name(F1.colOf(c));
            if (frames[frames.length - 1] !== nm) { frames.push(nm); if (!nm.startsWith('walk') && transX === null) transX = c.x; }
            if ((c.x - lastX) * AXL < -1e-6) back = true; lastX = c.x;
          }
          const row = sim.v2.stop.find(r => r.cel === k && r.frac === frac);
          out.stops.push({ v, k, frac, frames: ['walk' + k, ...frames.filter((f, i) => !(i === 0 && f === 'walk' + k))], want: row.frames,
            walked: +Math.abs(transX - x0).toFixed(2), wantWalk: row.overshootU, travel: +Math.abs(c.x - x0).toFixed(2), wantTravel: row.travelU, back, t: +t.toFixed(3) });
        }
        // start from idle
        let c = mk(); const sx = c.x, seq = [];
        for (let i = 0; i < 120 && !(c.moving && c.dist > 0); i++) { F1.step(c, key('left'), dt); const nm = name(F1.colOf(c)); if (seq[seq.length - 1]?.f !== nm) seq.push({ f: nm, u: +Math.abs(c.x - sx).toFixed(2) }); }
        out.starts.push({ v, seq });
        // re-press during stop-L-0 (resume walking) and stop-L-1 (start again)
        for (const when of [.02, .1]) {
          c = mk(); c.moving = true; c.dist = n * (c.cyc / n);          // release on the L contact onset
          F1.step(c, none, dt); const kind = c.trans && c.trans.kind; let tt = dt;
          while (tt < when) { F1.step(c, none, dt); tt += dt; }
          const at = c.trans && c.trans.kind, cel = c.trans && Math.min(1, Math.floor(c.trans.t / .075));
          F1.step(c, key('left'), dt);
          out.repress.push({ v, when, kind, at, cel, moving: c.moving, trans: c.trans && c.trans.kind });
        }
      }
      // reversal: walking left (R3.1 fixture), then right (not delivered: OG fallback), then left again; also during stop-L-0
      F1.speed = 110; let c = mk(), xs = [];
      for (let i = 0; i < 120; i++) F1.step(c, key('left'), 1 / 60); xs.push(c.x);
      for (let i = 0; i < 60; i++) F1.step(c, key('right'), 1 / 60); xs.push(c.x);
      for (let i = 0; i < 60; i++) F1.step(c, key('left'), 1 / 60); xs.push(c.x);
      const c2 = mk(); c2.moving = true; c2.dist = n * (c2.cyc / n); F1.step(c2, none, dt); const k2 = c2.trans && c2.trans.kind;
      const xb = c2.x; for (let i = 0; i < 60; i++) F1.step(c2, key('right'), 1 / 60);
      out.reverse = { xs, dirs: c.dir, duringStop: k2, movedRight: c2.x > xb + 20, dir2: c2.dir };
      return out;
    });
    for (const v of [110, 165]) {
      const st = det.stops.filter(r => r.v === v);
      const badF = st.filter(r => r.frames.join('>') !== r.want.join('>'));
      ok(`@${v}: lepas di 12 fase × 3 posisi → bingkai renderer = simulasi audit (settle dan stop dari kontak)`, !badF.length, badF.slice(0, 2));
      const badW = st.filter(r => Math.abs(r.walked - r.wantWalk) > .05 || Math.abs(r.travel - r.wantTravel) > .05);
      ok(`@${v}: jarak jalan sesudah lepas dan jarak total = simulasi (±0,05u)`, !badW.length, badW.slice(0, 2).map(r => [r.k, r.frac, r.walked, r.wantWalk, r.travel, r.wantTravel]));
      ok(`@${v}: jalan sesudah lepas ≤ 15u`, st.every(r => r.walked <= 15.01), Math.max(...st.map(r => r.walked)));
      ok(`@${v}: akar tidak pernah mundur saat berhenti`, st.every(r => !r.back));
      const needStop = st.filter(r => [4, 5, 10, 11].includes(r.k) || ([3, 9].includes(r.k) && r.frac === .5));
      ok(`@${v}: stop dari kontak dipakai di fase yang di R3 harus jalan sampai 27,5u (4–5, 10–11, dan 3/9 lewat ½ cel)`, needStop.every(r => r.frames.some(f => f.startsWith('stop'))), needStop.filter(r => !r.frames.some(f => f.startsWith('stop'))).map(r => [r.k, r.frac]));
      const sm = det.starts.find(r => r.v === v), sf = sm.seq.map(s => s.f).join('>'), at = Object.fromEntries(sm.seq.map(s => [s.f, s.u]));
      ok(`@${v}: mulai = start-0 > start-1 > walk0, akar ikut jarak art`, /^start-0>start-1>walk0/.test(sf) && Math.abs(at.walk0 - M.transitionSim.left.startUnits) <= v / 240 + .01, sm.seq);
      const rp = det.repress.filter(r => r.v === v);
      ok(`@${v}: tekan lagi saat stop-L-0 → lanjut jalan; saat stop-L-1 → start`, rp[0].kind === 'stop-L' && rp[0].cel === 0 && rp[0].moving && !rp[0].trans && rp[1].cel === 1 && rp[1].trans === 'start', rp);
    }
    const r = det.reverse;
    ok('balik arah kiri → kanan → kiri (kanan memakai OG): bergerak ke arah yang ditekan', r.xs[1] > r.xs[0] + 50 && r.xs[2] < r.xs[1] - 50 && r.dirs === 'left', r);
    ok('balik arah saat stop-L-0: transisi batal, Zila jalan ke kanan', r.duringStop === 'stop-L' && r.movedRight && r.dir2 === 'right', r);
    ok('tanpa error JavaScript', errs.length === 0, errs.slice(0, 3));
  } finally {
    if (browser) await browser.close(); if (srv) srv.close();
    for (const f of outs) if (fs.existsSync(f)) fs.unlinkSync(f);
    if (!DELIV) fs.rmSync(FX, { recursive: true, force: true });
  }
  const fail = res.filter(r => !r.pass).length; console.log(`\n${res.length - fail}/${res.length} lolos`); process.exitCode = fail ? 1 : 0;
})();
