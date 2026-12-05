#!/usr/bin/env node
// F1 R3.1 integration test on Codex's real delivery (PR #84). Official tools only:
//   check_frames.py --r31, motion_audit.py --r31 (via f1_review_build.py --r31 -> docs/bedroom-v2/f1-review/motion-r31.json)
// then the real preview renderer (tools/zila-v2/f1-preview.html?rev=r31, step()) at 110 and 165 u/s:
//   every walking phase x 5 release positions, frames and roots = audit simulation, total stopping
//   distance (release -> idle, stop cels included) <= 15 u, start, re-press, reversal, no JS errors.
//   node tools/zila-v2/test-r31.cjs [delivery-dir=art/submissions/bedroom-v2-f1-r3-1]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), REV = path.join(ROOT, 'docs/bedroom-v2/f1-review');
const DIR = path.resolve(process.argv[2] || path.join(ROOT, 'art/submissions/bedroom-v2-f1-r3-1'));
const K4 = ['L', 'R'].every(x => ['a', 'b'].every(i => fs.existsSync(path.join(DIR, 'base', `stop-left-${x}-${i}.png`))));   // K4 inserted cels delivered
const TAG = K4 ? 'k4' : 'r31', NCEL = K4 ? 28 : 24;
const info = (n, v) => console.log('INFO ' + n + '  ' + JSON.stringify(v));
const res = []; const ok = (n, pass, info) => { res.push({ name: n, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
const run = args => { try { return { code: 0, out: execFileSync('python3', args, { cwd: ROOT }).toString() }; } catch (e) { return { code: e.status, out: e.stdout.toString() }; } };
(async () => {
  let srv, browser;
  try {
    console.log('R3.1 delivery: ' + path.relative(ROOT, DIR) + (K4 ? ' (dengan cel sisipan K4)' : ''));
    const cf = run(['tools/zila-v2/check_frames.py', DIR, K4 ? '--k4' : '--r31']);
    ok(`check_frames ${K4 ? '--k4' : '--r31'}: ${NCEL} cel lolos (12 jalan, idle, start, settle, stop${K4 ? ', stop-a/b' : ''})`, cf.code === 0 && new RegExp(NCEL + ' checks, 0 failing').test(cf.out), cf.out.trim().split('\n').pop());
    const cfOld = run(['tools/zila-v2/check_frames.py', 'art/submissions/bedroom-v2-f1-r3', '--r31']);
    ok('check_frames --r31: kiriman R3 lama tanpa cel stop ditolak', cfOld.code !== 0 && /stop-L for left missing/.test(cfOld.out));
    const ma = run(['tools/zila-v2/motion_audit.py', path.join(DIR, 'base'), '--cycle', '60', '--gate', '110', K4 ? '--k4' : '--r31', '--manifest', path.join(DIR, 'manifest.json')]);
    ok(`motion_audit ${K4 ? '--k4' : '--r31'} --gate 110: PASS`, ma.code === 0 && /GATE .*R3\.1.*: PASS/.test(ma.out), ma.out.split('\n').filter(l => /GATE|FAIL/.test(l)));
    run(['tools/zila-v2/f1_review_build.py', K4 ? '--k4' : '--r31', path.join(DIR, 'base')]);
    const M = JSON.parse(fs.readFileSync(path.join(REV, `motion-${TAG}.json`))), T = M.transitionSim.left, V2 = T.v2;
    ok('pendaratan antarcel ≤ 2u (termasuk 11 → 0, K1)', T.walkLoop.landingMaxU <= 2, T.walkLoop.landingMaxU);
    ok('jarak berhenti TOTAL (lepas → idle, termasuk cel stop) ≤ 15u, 12 fase × 100 posisi', V2.travelMaxU <= 15 && V2.dense.travelMaxU <= 15, { travelMaxU: V2.travelMaxU, at: V2.dense.worstTravelAt, walkMaxU: V2.overshootMaxU });
    ok('lompatan kaki saat berhenti ≤ 2u di semua posisi lepas', V2.stopVisiblePopMaxU <= 2, V2.stopVisiblePopMaxU);
    ok('lepas → idle ≤ 0,35 s di 110 dan 165 u/s', V2['timeToIdleMaxS@110'] <= .35 && V2['timeToIdleMaxS@165'] <= .35, [V2['timeToIdleMaxS@110'], V2['timeToIdleMaxS@165']]);
    ok('mulai ≤ 2u; tekan lagi ≤ 2u', T.start.distanceDrivenVisiblePopU <= 2 && T.repressVisiblePopMaxU <= 2, [T.start.distanceDrivenVisiblePopU, T.repressVisiblePopMaxU]);
    const used = new Set(V2.stop.filter(r => r.entry.kind === 'stop').map(r => r.entry.side + '@' + r.entry.cel));
    ok('kedua pasang stop dipakai (L dan R), dari kaki depan maupun kaki belakang', ['L', 'R'].every(x => [...used].some(u => u.startsWith(x))), [...used]);
    const w = T.stopCels.weightTorsoVsFrontShoeU;
    ok('perpindahan berat: badan bergerak maju ke kaki depan, tidak mundur, berakhir seperti idle', ['L', 'R'].every(x => w[x][0] <= w[x][1] && Math.abs(w[x][2] - w[x][1]) <= .5), w);
    // K4 (owner 2026-12-05): leading leg pulled back between shown frames, at EVERY release position (12 x 100)
    const LB = V2.legBackU;
    if (K4) {
      ok('K4: kaki ayun mundur ≤ 9u antar frame di semua posisi lepas (12 × 100 + grid)', LB.stopMaxU <= 9, LB);
      ok('K4: sepatu tumpu stop-X-a/b = sepatu belakang stop-X-0 (≤ 0,5u), kaki tumpu diam', Object.values(T.stopCels.approachRearShiftU).every(u => u <= .5), T.stopCels.approachRearShiftU);
    } else info('kaki ayun mundur antar frame (diagnostik, belum ada cel K4)', LB);

    srv = await serve(); browser = await chromium.launch();
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + 'tools/zila-v2/f1-preview.html?rev=' + TAG); await p.waitForFunction(tag => window.F1 && F1.data[tag], TAG, { timeout: 15000 });
    await p.evaluate(() => { document.getElementById('cmp').checked = false; F1.policy = 'new'; F1.reset(); });
    const det = await p.evaluate(({ TAG, K4 }) => {
      const R = F1.data[TAG], sim = R.m.transitionSim.left, tc = R.m.transCols.left, n = R.n, dt = 1 / 240;
      const key = d => ({ dx: { left: -1, right: 1 }[d], dy: 0, dir: d }), none = { dx: 0, dy: 0 };
      const name = col => { if (col <= 1) return 'idle'; if (col < 2 + n) return 'walk' + (col - 2); const k = Object.keys(tc).find(k => tc[k].includes(col)); return /-[ab]$/.test(k) ? k : k + '-' + tc[k].indexOf(col); };
      const mk = () => { const c = F1.mk(TAG, 0); c.dir = 'left'; c.x = 1000; return c; };
      const out = { stops: [], starts: [], repress: [] };
      const FR = [...new Set(sim.v2.stop.map(r => r.frac))];
      for (const v of [110, 165]) {
        F1.speed = v;
        for (let k = 0; k < n; k++) for (const frac of FR) {
          const c = mk(), per = c.cyc / n; c.moving = true; c.dist = (n + k + frac) * per;
          const x0 = c.x, frames = [], roots = []; let t = 0, back = false, lastX = c.x;
          while (t < 1.5) {
            F1.step(c, none, dt); t += dt;
            if (c.x > lastX + 1e-9) back = true; lastX = c.x;
            const nm = name(F1.colOf(c)).replace('-left', '');
            if (frames[frames.length - 1] !== nm) { frames.push(nm); roots.push(+(x0 - c.x).toFixed(2)); }
            if (!c.moving && !c.trans && !c.fin) break;
          }
          const row = sim.v2.stop.find(r => r.cel === k && r.frac === frac);
          const want = row.frames.map(f => f.replace(/^(settle|stop)-/, '$1-'));
          out.stops.push({ v, k, frac, frames: ['walk' + k, ...frames.filter((f, i) => !(i === 0 && f === 'walk' + k))], want, roots, wantRoots: row.roots,
            travel: +(x0 - c.x).toFixed(2), wantTravel: row.travelU, back, t: +t.toFixed(3) });
        }
        let c = mk(); const sx = c.x, seq = [];
        for (let i = 0; i < 120 && !(c.moving && c.dist > 0); i++) { F1.step(c, key('left'), dt); const nm = name(F1.colOf(c)); if (seq[seq.length - 1]?.f !== nm) seq.push({ f: nm, u: +Math.abs(c.x - sx).toFixed(2) }); }
        out.starts.push({ v, seq });
        // re-press during stop-X-0 (resume walking) and stop-X-1 (start again): release in cel 4 (stop-R via the rear shoe)
        for (const when of [.02, .1 + (K4 ? .075 : 0)]) {
          c = mk(); c.moving = true; c.dist = (n + 4) * (c.cyc / n);
          let g = 0; while (!(c.trans && c.trans.kind.startsWith('stop')) && g++ < 2000) F1.step(c, none, dt);
          const kind = c.trans && c.trans.kind; let tt = 0;
          while (tt < when) { F1.step(c, none, dt); tt += dt; }
          const cel = c.trans && c.trans.ci - (c.trans.a || 0), x1 = c.x;
          F1.step(c, key('left'), dt);
          out.repress.push({ v, when, kind, cel, moving: c.moving, trans: c.trans && c.trans.kind, jumpU: +Math.abs(c.x - x1).toFixed(2) });
        }
      }
      F1.speed = 110; let c = mk(), xs = [];
      for (let i = 0; i < 120; i++) F1.step(c, key('left'), 1 / 60); xs.push(c.x);
      for (let i = 0; i < 60; i++) F1.step(c, key('right'), 1 / 60); xs.push(c.x);
      for (let i = 0; i < 60; i++) F1.step(c, key('left'), 1 / 60); xs.push(c.x);
      const c2 = mk(); c2.moving = true; c2.dist = n * (c2.cyc / n); let g = 0;
      while (!(c2.trans && c2.trans.kind.startsWith('stop')) && g++ < 2000) F1.step(c2, none, dt);
      const k2 = c2.trans && c2.trans.kind, xb = c2.x; for (let i = 0; i < 60; i++) F1.step(c2, key('right'), 1 / 60);
      out.reverse = { xs, dirs: c.dir, duringStop: k2, movedRight: c2.x > xb + 20, dir2: c2.dir };
      // variable delta time (owner 2026-12-05): 60 fps, 30 fps, random jitter, frame drops of 100 and 250 ms.
      // dt is passed to step() unclamped (the preview's own loop clamps to 50 ms: this is stricter).
      const lead = sim.plan.leadU, seed = { s: 7 }, rnd = () => (seed.s = (seed.s * 16807) % 2147483647) / 2147483647;
      const PROF = { '60fps': i => 1 / 60, '30fps': i => 1 / 30, 'jitter': i => 1 / 144 + rnd() * (1 / 20 - 1 / 144),
        'drop': i => (i % 23 === 5 ? .25 : i % 7 === 3 ? .1 : 1 / 60) };
      out.vdt = [];
      for (const [pn, pf] of Object.entries(PROF)) for (const v of [110, 165]) {
        F1.speed = v;
        for (let k = 0; k < n; k++) for (let fi = 0; fi < 10; fi++) {
          const frac = fi / 10, c = mk(), per = c.cyc / n; c.moving = true; c.dist = (n + k + frac) * per;
          const x0 = c.x, shown = []; let t = 0, i = 0, back = false, lastX = c.x;
          shown.push({ f: 'walk' + k, u: 0 });
          while (t < 2) {
            const dt = pf(i++); F1.step(c, none, dt); t += dt;
            if (c.x > lastX + 1e-9) back = true; lastX = c.x;
            shown.push({ f: name(F1.colOf(c)).replace('-left', ''), u: x0 - c.x });
            if (!c.moving && !c.trans && !c.fin) break;
          }
          // the audit's plan for this exact release position
          const trans = shown.filter(s => !s.f.startsWith('walk') && s.f !== 'idle').map(s => s.f).filter((f, j, a) => f !== a[j - 1]);
          let lb = 0; for (let j = 0; j + 1 < shown.length; j++) { const a = shown[j], b = shown[j + 1]; if (lead[a.f] == null || lead[b.f] == null) continue; lb = Math.max(lb, (a.u + lead[a.f]) - (b.u + lead[b.f])); }
          const roots = {}; for (const s of shown) if (!s.f.startsWith('walk') && s.f !== 'idle' && roots[s.f] == null) roots[s.f] = s.u;
          const still = {}; for (const s of shown) if (!s.f.startsWith('walk')) (still[s.f] = still[s.f] || []).push(s.u);
          const drift = Math.max(0, ...Object.values(still).map(a => Math.max(...a) - Math.min(...a)));
          out.vdt.push({ pn, v, k, frac, trans, roots, legBack: +lb.toFixed(2), travel: +(x0 - c.x).toFixed(2), back, drift: +drift.toFixed(3), t: +t.toFixed(3) });
        }
      }
      // walking baseline under the same frame times: the leading leg's own backward jumps while walking
      out.walkLb = {};
      for (const [pn, pf] of Object.entries(PROF)) {
        F1.speed = 110; const c = mk(); c.moving = true; c.dist = n * (c.cyc / n); const x0 = c.x; let i = 0, prev = null, m = 0;
        for (let t = 0; t < 3;) { const dt = pf(i++); F1.step(c, key('left'), dt); t += dt;
          const f = name(F1.colOf(c)).replace('-left', ''), w = x0 - c.x + lead[f]; if (prev != null) m = Math.max(m, prev - w); prev = w; }
        out.walkLb[pn] = +m.toFixed(2);
      }
      return out;
    }, { TAG, K4 });
    for (const v of [110, 165]) {
      const st = det.stops.filter(r => r.v === v);
      const badF = st.filter(r => r.frames.join('>') !== r.want.join('>'));
      ok(`@${v}: lepas di 12 fase × 5 posisi → bingkai renderer = simulasi audit`, !badF.length, badF.slice(0, 2));
      // transition frames: root where the audit placed it (the anchored foot lands where it was measured)
      const rootAt = (r, f) => { const fs = r.frames.slice(r.frames.length - r.roots.length); return r.roots[fs.indexOf(f)]; };
      const badR = st.filter(r => r.want.some((f, i) => !f.startsWith('walk') && !(Math.abs(rootAt(r, f) - r.wantRoots[i]) <= .06)));
      ok(`@${v}: akar setiap cel transisi = simulasi (±0,06u), jadi kaki tumpu tidak bergeser`, !badR.length, badR.slice(0, 2).map(r => [r.k, r.frac, r.frames, r.roots, r.wantRoots]));
      ok(`@${v}: jarak berhenti total di renderer = simulasi (±0,05u) dan ≤ 15u`, st.every(r => Math.abs(r.travel - r.wantTravel) <= .05 && r.travel <= 15.01), Math.max(...st.map(r => r.travel)));
      ok(`@${v}: akar tidak pernah mundur saat berhenti`, st.every(r => !r.back));
      ok(`@${v}: lepas → idle ≤ 0,35 s di renderer`, st.every(r => r.t <= .35 + 1 / 240), Math.max(...st.map(r => r.t)));
      const sm = det.starts.find(r => r.v === v), sf = sm.seq.map(s => s.f).join('>'), at = Object.fromEntries(sm.seq.map(s => [s.f, s.u]));
      ok(`@${v}: mulai = start-0 > start-1 > walk0, akar ikut jarak art`, /^start-0>start-1>walk0/.test(sf) && Math.abs(at.walk0 - M.transitionSim.left.startUnits) <= v / 240 + .01, sm.seq);
      const rp = det.repress.filter(r => r.v === v);
      ok(`@${v}: tekan lagi saat ${K4 ? 'stop-a' : 'stop-0'} → lanjut jalan dari akar yang sama; saat stop-1 → start`, rp[0].kind && rp[0].kind.startsWith('stop') && rp[0].cel === (K4 ? -2 : 0) && rp[0].moving && !rp[0].trans && rp[0].jumpU <= v / 240 + .01 && rp[1].cel === 1 && rp[1].trans === 'start', rp);
    }
    const r = det.reverse;
    ok('balik arah kiri → kanan → kiri (kanan memakai OG): bergerak ke arah yang ditekan', r.xs[1] > r.xs[0] + 50 && r.xs[2] < r.xs[1] - 50 && r.dirs === 'left', r);
    ok('balik arah saat cel stop: transisi batal, Zila jalan ke kanan', /^stop/.test(r.duringStop || '') && r.movedRight && r.dir2 === 'right', r);
    // variable dt: compare with the audit's plan for the same release position (stop_frames on the dense grid)
    const plan = JSON.parse(run(['-c', `
import sys, json; sys.path.insert(0, 'tools/zila-v2'); import motion_audit as MA
print(json.dumps(MA.plan_dump(${JSON.stringify(path.join(DIR, 'base'))}, 'left', [i / 10 for i in range(10)])))`]).out);
    for (const pn of ['60fps', '30fps', 'jitter', 'drop']) {
      const rs = det.vdt.filter(r => r.pn === pn), key = r => r.k + '@' + r.frac;
      const skip = rs.filter(r => r.trans.join('>') !== plan[key(r)].trans.join('>'));
      ok(`dt ${pn}: tidak ada cel transisi terlewat (urutan = rencana audit, ${rs.length} lepas)`, !skip.length, skip.slice(0, 2).map(r => [r.v, key(r), r.trans, plan[key(r)].trans]));
      const rootBad = rs.filter(r => plan[key(r)].trans.some((f, i) => Math.abs(r.roots[f] - plan[key(r)].roots[i]) > .06));
      ok(`dt ${pn}: akar tiap cel transisi = rencana (±0,06u) dan diam selama cel tampil → kaki tumpu tidak meluncur`, !rootBad.length && Math.max(...rs.map(r => r.drift)) <= 1e-6, { rootBad: rootBad.slice(0, 2).map(r => [r.v, key(r), r.roots, plan[key(r)].roots]), maxDrift: Math.max(...rs.map(r => r.drift)) });
      ok(`dt ${pn}: jarak total = rencana (±0,05u) dan ≤ 15u; akar tidak mundur`, rs.every(r => Math.abs(r.travel - plan[key(r)].travel) <= .05 && r.travel <= 15.01 && !r.back), Math.max(...rs.map(r => r.travel)));
      const lb = Math.max(...rs.map(r => r.legBack)), wantLb = Math.max(...rs.map(r => plan[key(r)].legBack));
      if (K4) ok(`dt ${pn}: kaki ayun mundur ≤ 9u antar frame yang tampil`, lb <= 9, { lb, audit: wantLb, jalanBiasa: det.walkLb[pn] });
      else info(`dt ${pn}: kaki ayun mundur antar frame yang tampil (diagnostik)`, { lb, audit: wantLb, jalanBiasa: det.walkLb[pn] });
      const tmax = Math.max(...rs.map(r => r.t)), frame = { '60fps': 1 / 60, '30fps': 1 / 30 }[pn];
      if (frame) ok(`dt ${pn}: lepas → idle ≤ 0,35 s (+ 1 frame tampilan ${(frame * 1000).toFixed(0)} ms)`, tmax <= .35 + frame + 1e-6, tmax);
      else info(`dt ${pn}: lepas → idle maks (termasuk waktu frame drop)`, tmax);
    }
    ok('tanpa error JavaScript', errs.length === 0, errs.slice(0, 3));
  } finally {
    if (browser) await browser.close(); if (srv) srv.close();
  }
  const fail = res.filter(r => !r.pass).length; console.log(`\n${res.length - fail}/${res.length} lolos`); process.exitCode = fail ? 1 : 0;
})();
