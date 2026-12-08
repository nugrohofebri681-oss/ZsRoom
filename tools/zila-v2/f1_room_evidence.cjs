#!/usr/bin/env node
// 1x evidence of F1 four-direction locomotion in the REAL bedroom renderer (index.html + kamar/zila-f1.js).
// Viewport 1536x1024 at DPR 1, so the canvas is the room at 1 world unit = 1 px. The room's update chain is stepped at
// 60 fps with the keys held, render() draws the real frame, and a 150x150 u window around Zila is cropped per frame.
//   node tools/zila-v2/f1_room_evidence.cjs <frames-out-dir> [rev]   (then f1_room_evidence.py builds strips and GIFs)
// Sequences: per direction idle -> start -> walk -> release -> stop -> idle (normal and Shift), and the 12 turns
// (walking a, press b), and <dir>-k4: release in walk cel 3 + 0.3 (rear-anchored stop, K4 cels). Portrait phone screenshots of the bottom of the room check camera clipping.
const fs = require('fs'), path = require('path');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || 'f1-room-frames'), REV = process.argv[3] || 'f4';
(async () => {
  const srv = await serve(), browser = await chromium.launch();
  const open = async opt => {
    const p = await browser.newPage(opt); await p.goto(srv.url + 'index.html?zila=f1&f1rev=' + REV); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object' && typeof ZF1 === 'object', null, { timeout: 20000 });
    await p.evaluate(() => ZF1.loaded); await p.waitForTimeout(800); return p;
  };
  fs.mkdirSync(OUT, { recursive: true });
  const p = await open({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
  const scale = await p.evaluate(() => C.width / W);
  if (Math.abs(scale - 1) > 1e-6) throw new Error('canvas is not 1x: ' + scale);
  const seqs = [];
  for (const d of ['down', 'left', 'right', 'up']) for (const shift of [false, true]) seqs.push({ name: `${d}${shift ? '-shift' : ''}`, a: d, b: null, shift });
  for (const a of ['down', 'left', 'right', 'up']) for (const b of ['down', 'left', 'right', 'up']) if (a !== b) seqs.push({ name: `turn-${a}-${b}`, a, b, shift: false });
  // rear-anchored stop (release in walk cel 3 at 0.3 of the cel: the K4 path and the longest stop)
  for (const d of ['down', 'left', 'right', 'up']) seqs.push({ name: `${d}-k4`, a: d, b: null, shift: false, release: 60 + 3 * 5 + 1.5 });
  const meta = [];
  for (const s of seqs) {
    const fr = await p.evaluate(({ a, b, shift, release }) => {
      const KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' }, AXK = { left: [-1, 0], right: [1, 0], down: [0, 1], up: [0, -1] };
      const clear = () => { for (const k of Object.values(KEYS)) keys[k] = false; keys.ShiftLeft = false; };
      const line = (x, y, d, n) => { for (let u = 0; u <= n; u += 3) if (blocked(x + AXK[d][0] * u, y + AXK[d][1] * u)) return false; return true; };
      let O = null;
      for (let y = 300; y < 840 && !O; y += 8) for (let x = 230; x < 1310 && !O; x += 8) {
        if (!line(x, y, a, b ? 140 : 200)) continue; if (b) { let g = true; for (let u = 0; u <= 140; u += 10) if (!line(x + AXK[a][0] * u, y + AXK[a][1] * u, b, 120)) g = false; if (!g) continue; }
        O = { x, y };
      }
      clear(); Object.assign(P, { x: O.x, y: O.y, dir: a, pose: 'stand', moving: false }); ZF1.reset();
      const out = [], grab = tag => {
        render();
        const c = document.createElement('canvas'); c.width = 150; c.height = 150;
        c.getContext('2d').drawImage(C, Math.round(P.x) - 75, Math.round(P.y) - 120, 150, 150, 0, 0, 150, 150);
        out.push({ url: c.toDataURL('image/png'), tag, dir: P.dir, col: ZF1.col(), x: +P.x.toFixed(2), y: +P.y.toFixed(2) });
      };
      for (let i = 0; i < 6; i++) { update(1 / 60); grab('idle'); }
      keys[KEYS[a]] = true; keys.ShiftLeft = shift;
      const walkF = b ? 50 : 70;
      if (release) { let n = 0; while (n++ < 300) { update(1 / 60); grab('jalan'); const c = ZF1.state; if (c.moving && !c.trans && c.dist >= release) break; } }
      else for (let i = 0; i < walkF; i++) { update(1 / 60); grab('jalan'); }
      if (b) { keys[KEYS[a]] = false; keys[KEYS[b]] = true; for (let i = 0; i < 30; i++) { update(1 / 60); grab('belok'); } keys[KEYS[b]] = false; }
      else { keys[KEYS[a]] = false; }
      for (let i = 0; i < 40; i++) { update(1 / 60); grab('berhenti'); }
      clear(); return out;
    }, s);
    const dir = path.join(OUT, s.name); fs.mkdirSync(dir, { recursive: true });
    fr.forEach((f, i) => fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.png'), Buffer.from(f.url.split(',')[1], 'base64')));
    meta.push({ ...s, frames: fr.map(({ url, ...r }) => r) });
    console.log(s.name, fr.length);
  }
  await p.close();
  // portrait phone: bottom of the room, every direction, real camera (DPR 2 screenshot)
  const ph = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  for (const d of ['down', 'up', 'left', 'right']) {
    await ph.evaluate(d => { Object.assign(P, { x: 753, y: 846, dir: d, pose: 'stand', moving: false }); ZF1.reset(); }, d);
    await ph.waitForTimeout(1500); await ph.screenshot({ path: path.join(OUT, `potret-bawah-${d}.png`) });
  }
  // walk down to the bottom in portrait (camera follows) and stop
  await ph.evaluate(() => { Object.assign(P, { x: 753, y: 700, dir: 'down', pose: 'stand', moving: false }); ZF1.reset(); keys.ArrowDown = true; });
  await ph.waitForTimeout(1400); await ph.screenshot({ path: path.join(OUT, 'potret-jalan-bawah.png') });
  await ph.evaluate(() => { keys.ArrowDown = false; }); await ph.waitForTimeout(900); await ph.screenshot({ path: path.join(OUT, 'potret-berhenti-bawah.png') });
  await ph.close();
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ rev: REV, scale, seqs: meta }, null, 1));
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
