/* F1 motion preview checks (docs/bedroom-v2/F1_MOTION_REVIEW.md).
 *   node tools/zila-v2/test-f1-preview.cjs [outdir=docs/bedroom-v2/f1-review/bukti]
 * Screenshots are PNG (converted to WebP for the repo by hand).
 * Runs tools/zila-v2/f1-preview.html in Chromium (emulated viewports, not a physical phone):
 * sheets load, the fallback to the current renderer works, and the scripted start/stop,
 * reverse, turn and square tests run for R2 under the current game rule and the proposed
 * rule at 72, 90, 110 and 165 u/s. Writes results.json + screenshots; exits 1 on failure.
 */
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs');
const { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '../../docs/bedroom-v2/f1-review/bukti'));
const VIEWS = [
  ['desktop', { viewport: { width: 1280, height: 800 } }],
  ['landscape', { viewport: { width: 800, height: 360 }, isMobile: true, hasTouch: true }],
  ['portrait', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
];
const res = []; const ok = (v, n, p, info) => { res.push({ view: v, name: n, pass: !!p, info }); console.log((p ? 'PASS ' : 'FAIL ') + v + ' · ' + n + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), browser = await chromium.launch(), table = [];
  for (const [view, opt] of VIEWS) {
    const p = await browser.newPage(opt), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + 'tools/zila-v2/f1-preview.html'); await p.waitForFunction(() => window.F1, null, { timeout: 15000 });
    ok(view, 'sheet OG, R1, R2 dan data gerak termuat', await p.evaluate(() => ['og', 'r1', 'r2'].every(k => F1.data[k] && F1.data[k].im.naturalWidth > 0)));
    const fit = await p.evaluate(() => { const c = document.getElementById('cv').getBoundingClientRect(); return c.left >= 0 && c.right <= innerWidth + 1 && c.width > 200; });
    ok(view, 'kanvas muat di layar', fit);
    if (view !== 'desktop') {
      const pad = await p.evaluate(() => [...document.querySelectorAll('#pad button')].map(b => b.getBoundingClientRect()).every(r => r.width >= 44 && r.height >= 44));
      ok(view, 'd-pad sentuh tampil, tombol ≥ 44 px', pad);
      const b = await p.$('#pad [data-k=ArrowLeft]'); await b.scrollIntoViewIfNeeded(); const bb = await b.boundingBox(); const x0 = await p.evaluate(() => F1.A.x);
      await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(500); await p.mouse.up();
      ok(view, 'd-pad menggerakkan Zila', await p.evaluate(x => F1.A.x < x - 20, x0));
    }
    if (view === 'desktop') {
      for (const pol of ['cur', 'new']) for (const v of [72, 90, 110, 165]) {
        const row = { policy: pol, speed: v };
        for (const t of ['startstop', 'reverse', 'turn', 'square']) {
          await p.evaluate(([pol, v, t]) => { F1.policy = pol; F1.speed = v; document.getElementById('rev').value = 'r2'; document.getElementById('cmp').checked = true; document.getElementById('rev2').value = 'og'; F1.runTest(t); }, [pol, v, t]);
          await p.waitForFunction(() => !F1.busy, null, { timeout: 20000 });
          row[t] = await p.evaluate(() => { const f = c => ({ slipMax: +c.slipMax.toFixed(2), pops: c.pops.map(q => ({ ...q, u: q.u === undefined ? undefined : +q.u.toFixed(2) })) }); return { r2: f(F1.A), og: f(F1.B) }; });
        }
        table.push(row);
      }
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
      const get = (pol, v, t) => table.find(r => r.policy === pol && r.speed === v)[t];
      const maxPop = (x, type, who = 'r2') => Math.max(0, ...x[who].pops.filter(q => q.type === type).map(q => q.u));
      const startsAtRest = x => x.r2.pops.filter(q => q.type === 'start').every(q => q.rest);
      ok(view, 'usulan: setiap mulai jalan dimulai di cel yang kaki tumpunya paling dekat dengan idle (semua kecepatan)', [72, 90, 110, 165].every(v => startsAtRest(get('new', v, 'startstop'))));
      const stopPops = pol => [72, 90, 110, 165].flatMap(v => get(pol, v, 'startstop').r2.pops.filter(q => q.type === 'stop').map(q => q.u));
      ok(view, 'usulan: lompat kaki saat berhenti lebih kecil dari aturan sekarang (rata-rata)', mean(stopPops('new')) < mean(stopPops('cur')), { usulan: stopPops('new'), sekarang: stopPops('cur') });
      // the best any renderer rule can do with this art: nearest planted shoe in the opposite view
      const artLimit = await p.evaluate(() => { const m = F1.data.r2.m.dirs, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
        const lim = (a, b) => Math.max(...m[a].cels.map(c => Math.min(...m[b].cels.map(q => d(c.p, q.p))))); return Math.max(lim('left', 'right'), lim('right', 'left')); });
      const pops = (pol, t, type) => [72, 90, 110, 165].flatMap(v => get(pol, v, t).r2.pops.filter(q => q.type === type).map(q => q.u));
      ok(view, 'usulan: balik arah kiri↔kanan, lompat kaki R2 tidak melebihi batas art (cel terdekat)', pops('new', 'reverse', 'reverse').every(u => u <= artLimit + .05), { artLimit: +artLimit.toFixed(2), pops: pops('new', 'reverse', 'reverse') });
      ok(view, 'usulan lebih halus dari aturan game sekarang saat balik arah (rata-rata)', mean(pops('new', 'reverse', 'reverse')) < mean(pops('cur', 'reverse', 'reverse')), { usulan: +mean(pops('new', 'reverse', 'reverse')).toFixed(2), sekarang: +mean(pops('cur', 'reverse', 'reverse')).toFixed(2) });
      ok(view, 'usulan: belok tegak lurus dicatat (dibatasi art, lihat laporan)', pops('new', 'turn', 'turn').length > 0, { usulanMaks: +Math.max(...pops('new', 'turn', 'turn')).toFixed(2), sekarangMaks: +Math.max(...pops('cur', 'turn', 'turn')).toFixed(2) });
      ok(view, 'game sekarang: balik arah R2 lebih besar (bukti masalah aturan lama)', [72, 110, 165].some(v => maxPop(get('cur', v, 'reverse'), 'reverse') > 4), [72, 110, 165].map(v => maxPop(get('cur', v, 'reverse'), 'reverse')));
      ok(view, 'R2: geser kaki saat cel ditahan ≤ 1 interval cel (5u) di semua uji', table.every(r => ['startstop', 'reverse', 'turn', 'square'].every(t => r[t].r2.slipMax <= 5.05)));
      const og = await p.evaluate(() => Object.fromEntries(Object.entries(F1.data.og.m.dirs).map(([k, v]) => [k, v.continuousDriftU])));
      ok(view, 'renderer sekarang (OG, 4 cel / 60u): geser kaki ≥ 10u (bukti masalah atlas lama, dari audit raster)', og.left >= 10 && og.down >= 10, og);
      // screenshots for the review
      await p.evaluate(() => { F1.policy = 'new'; F1.speed = 110; F1.runTest('square'); }); await p.waitForTimeout(1100);
      await p.screenshot({ path: path.join(OUT, 'preview-desktop.png') });
    } else {
      await p.evaluate(() => { F1.policy = 'new'; F1.speed = 110; F1.runTest('turn'); }); await p.waitForTimeout(900);
      await p.screenshot({ path: path.join(OUT, `preview-${view}.png`) });
    }
    ok(view, 'tanpa error JavaScript', errs.length === 0, errs.slice(0, 3));
    await p.close();
  }
  // R3 (walk contract v2): only once Codex has delivered and sheet-r3 / motion-r3 are built
  if (fs.existsSync(path.join(__dirname, '../../docs/bedroom-v2/f1-review/motion-r3.json'))) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + 'tools/zila-v2/f1-preview.html'); await p.waitForFunction(() => window.F1, null, { timeout: 15000 });
    const dirs = await p.evaluate(() => F1.data.r3 && Object.keys(F1.data.r3.m.dirs));
    ok('desktop', 'R3: sheet dan data gerak termuat', !!dirs, dirs);
    await p.evaluate(() => { document.getElementById('rev').value = 'r3'; document.getElementById('cmp').checked = false; F1.policy = 'new'; F1.speed = 110; F1.reset(); });
    const d = dirs && dirs.includes('left') ? ['ArrowLeft', 'left'] : ['ArrowRight', 'right'];
    // deterministic: drive the real step() at 120 Hz; release exactly on every cel onset, at 110 and 165 u/s,
    // and check the frames shown are the ones the audit simulated (motion-r3.json transitionSim.v2)
    const det = await p.evaluate(dn => {
      const out = [], R = F1.data.r3, sim = R.m.transitionSim[dn], tc = R.m.transCols[dn], n = R.n, dt = 1 / 120;
      const ax = { left: -1, right: 1 }[dn], key = { dx: ax, dy: 0, dir: dn };
      const name = col => col <= 1 ? 'idle' : col < 2 + n ? 'walk' + (col - 2) : Object.entries(tc).find(([, v]) => v.includes(col)).map((x, i) => i ? '' : x)[0] + '-' + tc[Object.entries(tc).find(([, v]) => v.includes(col))[0]].indexOf(col);
      for (const v of [110, 165]) {
        F1.speed = v;
        // start: idle -> start-0 -> start-1 -> walk0, root distance-driven
        let c = F1.mk('r3', 0), seq = [], x0 = c.x;
        for (let i = 0; i < 60 && !(c.moving && c.dist > 0); i++) { F1.step(c, key, dt); const nm = name(F1.colOf(c)); if (seq[seq.length - 1]?.f !== nm) seq.push({ f: nm, u: +(Math.abs(c.x - x0)).toFixed(2) }); }
        out.push({ v, kind: 'start', seq });
        for (let k = 0; k < n; k++) {
          c = F1.mk('r3', 0); c.dir = dn; c.moving = true; const per = c.cyc / n; c.dist = (n + k) * per; c.x = 900;
          const xr = c.x, frames = []; let settleX = null, t = 0, moved = false;
          while (t < 2 && (c.moving || c.trans || c.fin)) {
            F1.step(c, { dx: 0, dy: 0 }, dt); t += dt; const nm = name(F1.colOf(c));
            if (frames[frames.length - 1] !== nm) { frames.push(nm); if (nm.startsWith('settle') && settleX === null) settleX = c.x; }
            if (settleX !== null && Math.abs(c.x - settleX) > 1e-6) moved = true;
          }
          const row = sim.v2.stop.find(r => r.cel === k && r.frac === 0);
          out.push({ v, kind: 'stop', k, frames: ['walk' + k, ...frames.filter((f, i) => !(i === 0 && f === 'walk' + k))], want: row.frames, over: +Math.abs(settleX - xr).toFixed(2), wantOver: row.overshootU, rootMovedInSettle: moved, t: +t.toFixed(3) });
        }
        // pressed again during settle-X-0: resumes on the entry cel without a start
        c = F1.mk('r3', 0); c.dir = dn; c.moving = true; c.dist = (n + sim.entryCels.L[0]) * (c.cyc / n);
        F1.step(c, { dx: 0, dy: 0 }, dt); const k0 = c.trans && c.trans.kind; F1.step(c, key, dt);
        out.push({ v, kind: 'repress', settle: k0, moving: c.moving, trans: c.trans && c.trans.kind, cel: Math.floor(c.dist / (c.cyc / n)) % n });
      }
      return { out, sim: { startUnits: sim.startUnits, s1: sim.startCel1Units } };
    }, d[1]);
    for (const v of [110, 165]) {
      const st = det.out.find(r => r.v === v && r.kind === 'start'), f = st.seq.map(s => s.f).join('>'), at = Object.fromEntries(st.seq.map(s => [s.f, s.u]));
      ok('desktop', `R3 ${d[1]} @${v}: mulai = start-0 > start-1 > walk0, akar maju ikut jarak art (${det.sim.s1}u, ${det.sim.startUnits}u)`,
        /^start-0>start-1>walk0/.test(f) && Math.abs(at['start-1'] - det.sim.s1) <= v / 120 + .01 && Math.abs(at.walk0 - det.sim.startUnits) <= v / 120 + .01, st.seq);
      const stops = det.out.filter(r => r.v === v && r.kind === 'stop');
      const bad = stops.filter(r => r.frames.join('>') !== r.want.join('>') || Math.abs(r.over - r.wantOver) > .05 || r.rootMovedInSettle);
      ok('desktop', `R3 ${d[1]} @${v}: lepas di tiap 12 fase → bingkai sama dengan simulasi audit (v2), akar diam saat settle`, bad.length === 0, bad.slice(0, 3));
      const rp = det.out.find(r => r.v === v && r.kind === 'repress');
      ok('desktop', `R3 ${d[1]} @${v}: tekan lagi saat settle-0 → lanjut jalan di cel entri tanpa start`, /^settle-/.test(rp.settle || '') && rp.moving && !rp.trans, rp);
    }
    const other = await p.evaluate(() => ['down', 'up', 'left', 'right'].find(k => !Object.keys(F1.data.r3.m.dirs).includes(k)));
    if (other) {
      const k = { down: 'ArrowDown', up: 'ArrowUp', left: 'ArrowLeft', right: 'ArrowRight' }[other];
      const y0 = await p.evaluate(() => [F1.A.x, F1.A.y]); await p.keyboard.down(k); await p.waitForTimeout(400); await p.keyboard.up(k);
      const y1 = await p.evaluate(() => [F1.A.x, F1.A.y]);
      ok('desktop', `R3: arah ${other} belum dikirim → memakai renderer sekarang (OG) tanpa error`, (y0[0] !== y1[0] || y0[1] !== y1[1]) && errs.length === 0, { y0, y1, errs });
    }
    await p.evaluate(() => { F1.policy = 'pr75'; F1.speed = 110; F1.reset(); document.getElementById('rev').value = 'r3'; F1.reset(); F1.runTest('startstop'); });
    await p.waitForTimeout(600);
    ok('desktop', 'R3: aturan PR #75 tetap bisa diputar untuk banding (tanpa error)', errs.length === 0, errs.slice(0, 3));
    await p.close();
  }
  // fallback: R2 sheet missing -> current renderer art
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await p.route('**/sheet-r2.webp', r => r.abort());
  await p.goto(srv.url + 'tools/zila-v2/f1-preview.html'); await p.waitForFunction(() => window.F1, null, { timeout: 15000 });
  const fb = await p.evaluate(() => ({ r2: F1.data.r2, sel: document.getElementById('rev').value, img: F1.A && F1.data.og.im.naturalWidth > 0 }));
  ok('desktop', 'cadangan: kalau sheet R2 gagal, pratinjau tetap jalan dengan renderer sekarang (OG)', fb.r2 === null && fb.sel === 'og' && fb.img, fb);
  await p.close();
  await browser.close(); srv.close();
  const fail = res.filter(r => !r.pass).length;
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ date: new Date().toISOString(), note: 'Chromium headless, emulated viewports, not a physical phone', pass: res.length - fail, fail, results: res, runs: table }, null, 1));
  console.log(`\n${res.length - fail}/${res.length} lolos`); process.exit(fail ? 1 : 0);
})();
