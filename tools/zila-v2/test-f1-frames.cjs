#!/usr/bin/env node
// F1 V2 frame geometry (owner 2026-12-06): down/up 224x312, left/right 224x272 (frozen, checksums kept), ONE world
// pivot (112,264) for all four directions, so a change of direction never shifts Zila, her hitbox or her feet.
// Runs the whole pipeline on the frozen left/right art + a SYNTHETIC down/up fixture (tools/zila-v2/vfixture.py,
// flat placeholder shapes, not art): validator -> sheet builder -> preview renderer/controller -> room renderer.
//   node tools/zila-v2/test-f1-frames.cjs
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), REVDIR = path.join(ROOT, 'docs/bedroom-v2/f1-review');
const res = []; const ok = (n, pass, info) => { res.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
const py = (args, opt = {}) => execFileSync('python3', args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], ...opt }).toString();
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'f1frames-')), syn = path.join(tmp, 'base');
  const made = ['sheet-syn.webp', 'motion-syn.json'].map(f => path.join(REVDIR, f));
  let srv, browser;
  try {
    fs.mkdirSync(syn);
    for (const d of ['art/submissions/bedroom-v2-f1-r3-1-k4/base', 'art/submissions/bedroom-v2-f1-right/base'])
      for (const f of fs.readdirSync(path.join(ROOT, d))) fs.symlinkSync(path.join(ROOT, d, f), path.join(syn, f));
    for (const d of ['down', 'up']) py([path.join(__dirname, 'vfixture.py'), syn, '--dir', d, '--trans']);
    py([path.join(__dirname, 'f1_freeze.py'), '--check']);
    ok('art kiri/kanan beku tidak berubah (f1_freeze --check)', true);

    // validator: down/up must be 224x312, left/right stay 224x272
    let v = ''; try { v = py([path.join(__dirname, 'check_frames.py'), tmp, '--k4']); } catch (e) { v = e.stdout.toString(); }
    const sizeErr = v.split('\n').filter(l => /size \(/.test(l));
    ok('validator --k4: cel bawah/atas 224×312 dan kiri/kanan 224×272 diterima (tanpa galat ukuran)', !sizeErr.length, sizeErr.slice(0, 3));
    const bad = path.join(tmp, 'bad'); fs.mkdirSync(path.join(bad, 'base'), { recursive: true });
    py([path.join(__dirname, 'vfixture.py'), path.join(bad, 'base'), '--dir', 'down', '--h', '272', '--trans']);
    let vb = ''; try { vb = py([path.join(__dirname, 'check_frames.py'), bad, '--k4']); } catch (e) { vb = e.stdout.toString(); }
    ok('validator --k4: cel bawah 224×272 ditolak (kanvas lama)', /size \(224, 272\) != \(224, 312\)/.test(vb));

    // sheet: per-direction row heights, pivot recorded
    py([path.join(__dirname, 'f1_review_build.py'), '--k4', syn, '--tag', 'syn']);
    const M = JSON.parse(fs.readFileSync(made[1]));
    ok('sheet: baris bawah/atas 312 px, kiri/kanan 272 px, pivot (112,264)', JSON.stringify(M.frames) === JSON.stringify({ down: [224, 312], left: [224, 272], right: [224, 272], up: [224, 312] }) &&
       JSON.stringify(M.rowY) === JSON.stringify({ down: 0, left: 312, right: 584, up: 856 }) && M.pivot[0] === 112 && M.pivot[1] === 264, { frames: M.frames, rowY: M.rowY });
    // alpha per row of every source cel, to compare with what the preview cuts out of the sheet
    const want = JSON.parse(py(['-c', `
import json,sys
from PIL import Image
d=sys.argv[1]; out={}
for dn in ('down','left','right','up'):
  for nm in ('walk-%s-0'%dn,'idle-%s-0'%dn):
    a=Image.open(d+'/'+nm+'.png').convert('RGBA').getchannel('A'); w,h=a.size; px=a.load()
    out[nm]={'h':h,'rows':[sum(1 for x in range(w) if px[x,y]>128) for y in range(h)]}
print(json.dumps(out))`, syn]));

    srv = await serve(); browser = await chromium.launch();
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + 'tools/zila-v2/f1-preview.html?rev=syn'); await p.waitForFunction(() => window.F1 && F1.data.syn, null, { timeout: 15000 });
    await p.evaluate(() => { document.getElementById('cmp').checked = false; F1.policy = 'new'; F1.reset(); });
    const cut = await p.evaluate(() => {
      const R = F1.data.syn, out = {};
      for (const dn of ['down', 'left', 'right', 'up']) for (const [nm, col] of [[`walk-${dn}-0`, 2], [`idle-${dn}-0`, 0]]) {
        const r = F1.frameRect(R, dn, col), cv = document.createElement('canvas'); cv.width = r.fw; cv.height = r.fh;
        const g = cv.getContext('2d'); g.drawImage(R.im, r.sx, r.sy, r.fw, r.fh, 0, 0, r.fw, r.fh);
        const d = g.getImageData(0, 0, r.fw, r.fh).data, rows = [];
        for (let y = 0; y < r.fh; y++) { let n = 0; for (let x = 0; x < r.fw; x++) n += d[(y * r.fw + x) * 4 + 3] > 128; rows.push(n); }
        out[nm] = { h: r.fh, rows };
      }
      return out;
    });
    const diff = Object.keys(want).map(k => ({ k, h: cut[k].h === want[k].h, maxRowDiff: Math.max(...want[k].rows.map((n, y) => Math.abs(n - cut[k].rows[y]))) }));
    ok('preview memotong setiap cel dari sheet dengan tinggi dan baris yang benar (alpha per baris = PNG sumber, toleransi kompresi 2 px)', diff.every(d => d.h && d.maxRowDiff <= 2), diff);
    ok('sol depan bawah saat kontak (baris ≈303) ikut tergambar, tidak terpotong', cut['walk-down-0'].rows.slice(296, 306).some(n => n > 0) && cut['walk-down-0'].rows[311] === 0,
       { rows296_311: cut['walk-down-0'].rows.slice(296, 312) });

    // on screen: idle soles of all four directions land on the same screen row for the same world point
    const feet = await p.evaluate(async () => {
      const c = F1.A, cv = document.getElementById('cv'), g = cv.getContext('2d'), out = {};
      document.getElementById('zoom').checked = false; document.getElementById('ovl').checked = false;   // the overlay label sits 16 px under the feet
      const grab = () => g.getImageData(560, 360, 400, 400).data;
      for (const dn of ['down', 'left', 'right', 'up']) {
        c.moving = false; c.trans = null; c.fin = null; c.idleT = 0; c.dir = dn; c.x = 760; c.y = 640;
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const a = grab();
        c.x = 300; c.y = 360; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const b = grab();
        let low = -1, top = 1e9;
        for (let y = 0; y < 400; y++) for (let x = 0; x < 400; x++) { const i = (y * 400 + x) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 90) { low = Math.max(low, y); top = Math.min(top, y); } }
        out[dn] = { soleRow: 360 + low, headRow: 360 + top };
      }
      return out;
    });
    const rows = Object.values(feet).map(f => f.soleRow);
    ok('di layar: sol idle keempat arah di baris yang sama untuk titik dunia yang sama (≤ 2 px), pivot tidak bergeser', Math.max(...rows) - Math.min(...rows) <= 2 && Math.abs(rows[0] - 640) <= 3 && Object.values(feet).every(f => Math.abs(f.headRow - (640 - (264 - 18) * 95 / 246)) <= 3), feet);

    // controller: every direction change (12 pairs) while walking, with Shift, and stop-then-turn; root continuous
    const T = await p.evaluate(() => {
      const AX = { left: [-1, 0], right: [1, 0], down: [0, 1], up: [0, -1] }, key = (d, boost) => d ? { dx: AX[d][0], dy: AX[d][1], dir: d, boost } : { dx: 0, dy: 0, dir: null };
      const R = F1.data.syn, out = []; const D = ['down', 'left', 'right', 'up'];
      for (const v of [110, 165]) for (const fps of [60, 30]) for (const a of D) for (const b of D) if (a !== b) for (const boost of [false, true]) for (const gap of [0, 3, 8, 20]) {
        F1.speed = v; const dt = 1 / fps, c = F1.mk('syn', 0); c.x = 760; c.y = 560; c.dir = a; let jump = 0, colBad = 0;
        const go = (d, nF) => { for (let i = 0; i < nF; i++) { const x = c.x, y = c.y; F1.step(c, key(d, boost), dt); jump = Math.max(jump, Math.hypot(c.x - x, c.y - y) - v * (boost ? 1.5 : 1) * dt);
          const col = F1.colOf(c), r = F1.frameRect(R, c.dir, col); if (col < 0 || r.sx + r.fw > R.im.width || r.sy + r.fh > R.im.height || r.fh !== R.m.frames[c.dir][1]) colBad++; } };
        go(a, Math.round(.5 * fps)); go(null, gap); go(b, Math.round(.6 * fps));
        out.push({ v, fps, a, b, boost, gap, jump: +jump.toFixed(2), colBad, end: c.dir, moving: c.moving });
      }
      return out;
    });
    ok(`belok antarsemua arah (12 pasangan × jalan/Shift × jeda 0/3/8/20 frame × 110/165 × 60/30 fps = ${T.length} kasus): root tidak melompat`, T.every(r => r.jump <= 5.5 + 1e-6), { maxExtraU: Math.max(...T.map(r => r.jump)) });
    ok('setiap frame memakai sel sheet yang sah dengan tinggi kanvas arah itu', T.every(r => !r.colBad), T.filter(r => r.colBad).slice(0, 3));
    ok('berakhir berjalan ke arah baru', T.every(r => r.end === r.b && r.moving), T.filter(r => !(r.end === r.b && r.moving)).slice(0, 3));

    // room renderer (kamar/zila-v2.js): same geometry rule, old uniform manifest unchanged
    await p.goto(srv.url); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof ZV2 === 'object' && ZV2.manifest, null, { timeout: 20000 });
    const room = await p.evaluate(() => {
      const m = ZV2.manifest, old = ['down', 'left', 'right', 'up'].map(d => ZV2.frameRect(d, 3));
      const a0 = ['down', 'left', 'right', 'up'].map(d => ZV2.anchor(d, 3, 500, 600));
      m.frames = { down: [224, 312], left: [224, 272], right: [224, 272], up: [224, 312] }; m.rowY = { down: 0, left: 312, right: 584, up: 856 };
      const nw = ['down', 'left', 'right', 'up'].map(d => ZV2.anchor(d, 3, 500, 600));
      delete m.frames; delete m.rowY;
      return { old, a0, nw, fr: m.frame };
    });
    // §24: the uniform ZV2 atlas is 256x272 now; the rule (cut exactly by the manifest's uniform frame) is unchanged
    ok(`kamar: atlas seragam (${room.fr.join('×')}, dari manifest) dipotong persis seperti sebelumnya`, room.fr[1] === 272 && room.old.every((r, i) => r.sx === 3 * room.fr[0] && r.sy === i * room.fr[1] && r.fw === room.fr[0] && r.fh === room.fr[1]), room.old);
    ok('kamar: dengan baris 312/272 titik pivot tetap sama untuk keempat arah (dx, dy identik; tinggi hanya menambah ke bawah)',
       room.nw.every(r => r.dx === room.a0[0].dx && r.dy === room.a0[0].dy) && room.nw[0].fh === 312 && room.nw[1].fh === 272 && room.nw[3].sy === 856, room.nw);
    ok('hitbox kamar tidak bergantung pada sprite: tabrakan memakai P.x/P.y (blocked), bukan ukuran frame', await p.evaluate(() => typeof blocked === 'function' && !/frame|fh|fw/.test(blocked.toString())));
    // Bedroom V2 camera: at the lowest walkable point the 312 px frame (front sole +15 u) stays inside the room art /
    // portrait camera (bottom ROOM.b = 876); at the highest the head stays below the top
    const cam = await p.evaluate(() => { let lo = 0, hi = 1e9; for (let x = 200; x < 1330; x += 4) for (let y = 300; y < 900; y++) if (!blocked(x, y)) { lo = Math.max(lo, y); hi = Math.min(hi, y); }
      const s = 95 / ZV2.manifest.figure; return { lo, hi, frameBottom: lo + 7 + (312 - 264) * s, frontSole: lo + 7 + 15, headTop: hi + 7 - (264 - 18) * s, roomBottom: 876, roomTop: 6 }; });
    ok('kamera Bedroom V2: kaki depan dan dasar kanvas 312 px tetap di dalam bingkai kamar di titik jalan terendah; kepala di dalam di titik tertinggi',
       cam.frameBottom <= cam.roomBottom && cam.headTop >= cam.roomTop, cam);
    ok('tanpa error JavaScript', errs.length === 0, errs);
  } catch (e) { ok('test harness', false, String(e && e.stack || e)); }
  finally {
    if (browser) await browser.close(); if (srv) srv.close();
    for (const f of made) if (fs.existsSync(f)) fs.unlinkSync(f);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const f = res.filter(r => !r).length; console.log(`\n${res.length - f}/${res.length} lolos`); process.exit(f ? 1 : 0);
})();
