#!/usr/bin/env node
// Owner request 2026-12-08 (F1_R3_REVIEW.md §21): compare, in the REAL bedroom renderer at 1x, the character variants
//   A0  the smooth version the owner liked: a git worktree of commit c690f81 (pass its path), default URL
//   A   this checkout, default (must be identical to A0)
//   B   this checkout, ?zila=lemari  (the wardrobe chain for every outfit, §20)
//   C   this checkout, ?zila=hybrid  (F1 controller + wardrobe drawings of the original outfit)
// for every outfit x direction at 110 and 165 u/s (walk, release, stop) and the 12 turns of the original outfit.
// Per frame the player alone is drawn on a cleared canvas (drawPlayer, no room) and its alpha silhouette is measured
// relative to P: frame-to-frame change (1 - IoU), head top, height, centre, a pose hash. render() crops (with the room)
// are saved for the original outfit and for every outfit walking right, for the sheets.
//   node tools/bedroom-v2/zila-abc-evidence.cjs <out-dir> <a0-worktree> [variants]
// variants (optional, §22): comma list NAME=querystring for this checkout, e.g. "A=?zila=f1,D=" (A0 is always the worktree)
const fs = require('fs'), path = require('path');
const serve = require('./serve.cjs'), { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || 'zila-abc'), A0 = process.argv[3];
const OUTFITS = ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual'], DIRS = ['down', 'left', 'right', 'up'];
const VARIANTS = [['A0', A0, ''], ...(process.argv[4] ? process.argv[4].split(',').map(v => [v.split('=')[0], null, v.slice(v.indexOf('=') + 1)])
  : [['A', null, '?zila=f1'], ['B', null, '?zila=lemari'], ['C', null, '?zila=hybrid']])].filter(v => v[0] !== 'A0' || A0);

(async () => {
  const browser = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  const result = {}, errors = [];
  for (const [V, root, qs] of VARIANTS) {
    const srv = await serve(root ? path.resolve(root) : undefined);
    const p = await browser.newPage({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
    p.on('pageerror', e => errors.push(V + ': ' + e));
    await p.goto(srv.url + 'index.html' + qs); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object' && typeof ZF1 === 'object' && typeof ZV2 === 'object', null, { timeout: 30000 });
    await p.evaluate(() => Promise.all([ZF1.loaded, ZV2.ready, Motion.ready])); await p.waitForTimeout(1500);
    const seqs = [];
    for (const o of OUTFITS) for (const d of DIRS) for (const v of [110, 165]) seqs.push({ o, a: d, b: null, v, crops: o === 'original' || (d === 'right' && v === 110) || ((process.env.ZCROP || '').split(',').includes(o) && ['left', 'right'].includes(d)) });
    for (const a of DIRS) for (const b of DIRS) if (a !== b) seqs.push({ o: 'original', a, b, v: 110, crops: true });
    result[V] = {};
    for (const s of seqs) {
      const fr = await p.evaluate(s => {
        const KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' }, AX = { left: [-1, 0], right: [1, 0], down: [0, 1], up: [0, -1] };
        const line = (x, y, d, n) => { for (let u = 0; u <= n; u += 4) if (blocked(x + AX[d][0] * u, y + AX[d][1] * u)) return false; return true; };
        let O = null;
        for (let y = 330; y < 840 && !O; y += 8) for (let x = 260; x < 1300 && !O; x += 8) {
          if (!line(x, y, s.a, s.b ? 110 : 200)) continue;
          if (s.b) { let g = true; for (let u = 0; u <= 110 && g; u += 10) if (!line(x + AX[s.a][0] * u, y + AX[s.a][1] * u, s.b, 80)) g = false; if (!g) continue; }
          O = { x, y };
        }
        for (const k in keys) keys[k] = false;
        L.outfit = s.o; Object.assign(P, { x: O.x, y: O.y, dir: s.a, pose: 'stand', moving: false, frame: 0 }); ZV2.dist = 0; ZV2.clock = 0; ZF1.reset();
        const out = [], CW = 100, CH = 125;
        let prev = null;
        const grab = (tag, crop) => {
          const px = Math.round(P.x), py = Math.round(P.y);
          X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, C.width, C.height); X.restore(); drawPlayer();
          const a = X.getImageData(px - CW / 2, py - 110, CW, CH).data, m = new Uint8Array(CW * CH);
          let top = CH, bot = -1, sx = 0, n = 0, h = 0;
          for (let i = 0; i < CW * CH; i++) if (a[i * 4 + 3] > 128) { m[i] = 1; const y = (i / CW) | 0, x = i % CW; top = Math.min(top, y); bot = Math.max(bot, y); sx += x; n++; h = (h * 31 + i) >>> 0; }
          // §24: the figure itself = largest 8-connected region: its feet line, head centre (top 30 rows), stray pixels
          const lab = new Int32Array(CW * CH); let best = 0, bestK = 0, k = 0;
          for (let i = 0; i < m.length; i++) if (m[i] && !lab[i]) { k++; let cnt = 0; const st = [i]; lab[i] = k;
            while (st.length) { const j = st.pop(); cnt++; const jy = (j / CW) | 0, jx = j % CW;
              for (let yy = jy - 1; yy <= jy + 1; yy++) for (let xx = jx - 1; xx <= jx + 1; xx++) { if (yy < 0 || yy >= CH || xx < 0 || xx >= CW) continue; const q = yy * CW + xx; if (m[q] && !lab[q]) { lab[q] = k; st.push(q); } } }
            if (cnt > best) { best = cnt; bestK = k; } }
          let ftop = CH, fbot = -1; for (let i = 0; i < m.length; i++) if (lab[i] === bestK) { const yy = (i / CW) | 0; if (yy < ftop) ftop = yy; if (yy > fbot) fbot = yy; }
          let hs = 0, hn = 0; for (let i = ftop * CW; i < Math.min(CH, ftop + 30) * CW; i++) if (lab[i] === bestK) { hs += i % CW; hn++; }
          let inter = 0, uni = 0; if (prev) for (let i = 0; i < m.length; i++) { inter += m[i] & prev[i]; uni += m[i] | prev[i]; }
          const f = { tag, dir: P.dir, mv: !!P.moving, x: +P.x.toFixed(2), y: +P.y.toFixed(2), top: top - 110, h: bot - top + 1, cx: n ? +(sx / n - CW / 2).toFixed(2) : 0, n, hash: h, feet: fbot - 110, headX: hn ? +(hs / hn - CW / 2).toFixed(2) : 0, frag: n - best, chg: prev ? +(1 - inter / Math.max(1, uni)).toFixed(4) : 0 };
          prev = m;
          if (crop) { render(); const c = document.createElement('canvas'); c.width = 110; c.height = 120; c.getContext('2d').drawImage(C, px - 55, py - 105, 110, 120, 0, 0, 110, 120); f.url = c.toDataURL('image/png'); }
          out.push(f);
        };
        const tick = (tag) => { update(1 / 60); grab(tag, s.crops); };
        for (let i = 0; i < 4; i++) tick('idle');
        keys[KEYS[s.a]] = true; keys.ShiftLeft = s.v > 110;
        for (let i = 0; i < (s.b ? 40 : 56); i++) tick('jalan');
        if (s.b) { keys[KEYS[s.a]] = false; keys[KEYS[s.b]] = true; for (let i = 0; i < 24; i++) tick('belok'); keys[KEYS[s.b]] = false; }
        else keys[KEYS[s.a]] = false;
        for (let i = 0; i < 30; i++) tick('stop');
        for (const k in keys) keys[k] = false; L.outfit = 'original'; return out;
      }, s);
      const name = `${s.o}-${s.a}${s.b ? '-' + s.b : ''}-${s.v}`;
      if (s.crops) { const dir = path.join(OUT, V, name); fs.mkdirSync(dir, { recursive: true }); fr.forEach((f, i) => { fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.png'), Buffer.from(f.url.split(',')[1], 'base64')); delete f.url; }); }
      result[V][name] = fr;
    }
    console.log(V, Object.keys(result[V]).length, 'sequences');
    await p.close(); srv.close();
  }
  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify({ variants: VARIANTS.map(v => v[0]), result, errors }));
  await browser.close(); if (errors.length) { console.error(errors); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
