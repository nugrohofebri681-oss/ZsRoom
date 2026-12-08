#!/usr/bin/env node
// 1x evidence for the owner's character decision (F1_R3_REVIEW.md §20): Zila in the REAL bedroom renderer with the
// wardrobe-menu sprites (?zila=lemari, default) for every outfit and direction, and side by side with the inactive F1
// alternative (?zila=f1). Viewport 1536x1024 at DPR 1, so the room canvas is 1 world unit = 1 px. The room update chain
// is stepped at 60 fps with the key held and render() draws the real frame.
//   node tools/bedroom-v2/zila-lemari-evidence.cjs <out-dir>
// Writes <out-dir>/frames.json + PNG crops; tools/bedroom-v2/zila-lemari-evidence.py builds the sheets.
const fs = require('fs'), path = require('path');
const serve = require('./serve.cjs'), { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || 'zila-lemari-frames');
const OUTFITS = ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual'], DIRS = ['down', 'left', 'right', 'up'];
(async () => {
  const srv = await serve(), browser = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  const meta = {}, errors = [];
  for (const mode of ['lemari', 'f1']) {
    const p = await browser.newPage({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
    p.on('pageerror', e => errors.push(mode + ': ' + e));
    await p.goto(srv.url + 'index.html?zila=' + mode); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object' && typeof ZF1 === 'object' && typeof ZV2 === 'object', null, { timeout: 30000 });
    await p.evaluate(() => Promise.all([ZF1.loaded, ZV2.ready, Motion.ready])); await p.waitForTimeout(1500);
    if (await p.evaluate(() => C.width / W) !== 1) throw new Error('canvas not 1x');
    const outfits = mode === 'f1' ? ['original'] : OUTFITS;   // F1 exists for the original outfit only
    for (const o of outfits) for (const d of DIRS) {
      const fr = await p.evaluate(({ o, d }) => {
        const KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' }, A = { left: [-1, 0], right: [1, 0], down: [0, 1], up: [0, -1] }[d];
        for (const k in keys) keys[k] = false;
        let O = null;   // start with 160 u of free floor ahead
        for (let y = 330; y < 840 && !O; y += 8) for (let x = 260; x < 1300 && !O; x += 8) { let g = true; for (let u = 0; u <= 160 && g; u += 4) if (blocked(x + A[0] * u, y + A[1] * u)) g = false; if (g) O = { x, y }; }
        L.outfit = o; Object.assign(P, { x: O.x, y: O.y, dir: d, pose: 'stand', moving: false, frame: 0 }); ZF1.reset();
        const out = [], grab = tag => {
          render(); const c = document.createElement('canvas'); c.width = 110; c.height = 120;
          c.getContext('2d').drawImage(C, Math.round(P.x) - 55, Math.round(P.y) - 105, 110, 120, 0, 0, 110, 120);
          out.push({ url: c.toDataURL('image/png'), tag, dir: P.dir, f: ZF1.on ? 'c' + ZF1.col() : 'f' + Math.floor(P.frame) % 4 });
        };
        for (let i = 0; i < 4; i++) { update(1 / 60); grab('idle'); }
        keys[KEYS[d]] = true; for (let i = 0; i < 48; i++) { update(1 / 60); grab('jalan'); }
        keys[KEYS[d]] = false; for (let i = 0; i < 24; i++) { update(1 / 60); grab('stop'); }
        L.outfit = 'original'; return out;
      }, { o, d });
      const name = `${mode}-${o}-${d}`, dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true });
      fr.forEach((f, i) => fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.png'), Buffer.from(f.url.split(',')[1], 'base64')));
      meta[name] = fr.map(({ url, ...r }) => r); console.log(name, fr.length);
    }
    // the wardrobe menu itself (its preview sprite is the reference)
    if (mode === 'lemari') {
      await p.evaluate(() => { Object.assign(P, { x: 1120, y: 420, dir: 'up', pose: 'stand' }); interact(); }); await p.waitForTimeout(600);
      await p.screenshot({ path: path.join(OUT, 'menu-lemari.png') });
      await p.locator('#lClose').click(); await p.waitForTimeout(300);
    }
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify({ outfits: OUTFITS, dirs: DIRS, seqs: meta, errors }, null, 1));
  await browser.close(); srv.close(); if (errors.length) { console.error(errors); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
