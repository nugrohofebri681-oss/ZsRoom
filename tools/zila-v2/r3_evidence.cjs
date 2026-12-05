#!/usr/bin/env node
// F1 R3 start/stop evidence at 1x gameplay scale (room canvas pixels, the figure is 95 u tall).
// Drives the real step() of tools/zila-v2/f1-preview.html at 60 Hz: 12 tiles, one per walk phase.
// Each tile starts from idle, walks left and releases the key once the walk reaches that phase,
// then plays whatever the renderer policy shows until idle. Frames go to a temp folder and
// tools/zila-v2/r3_evidence_pack.py turns them into animated WebP.
//   node tools/zila-v2/r3_evidence.cjs <tmpdir> [rev=r3] [dir=left] [fps=60]   (rev r31/k4/lr: only the v2 policy)
// fps = the simulated display rate (dt passed to step()); the WebP plays at 30 fps either way, so at fps 30
// every simulated frame is one WebP frame, as a 30 fps screen would show it.
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs');
const { chromium } = require('playwright');
const TMP = process.argv[2]; if (!TMP) { console.error('usage: r3_evidence.cjs <tmpdir> [rev]'); process.exit(2); }
const REVID = process.argv[3] || 'r3', DIRN = process.argv[4] || 'left', FPS = +(process.argv[5] || 60);

(async () => {
  const srv = await serve(), browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(srv.url + 'tools/zila-v2/f1-preview.html?rev=' + REVID); await p.waitForFunction(id => window.F1 && F1.data[id], REVID, { timeout: 15000 });
  const meta = [];
  for (const policy of REVID === 'r3' ? ['new', 'pr75'] : ['new']) for (const v of [110, 165]) {
    const tag = `${REVID === 'r3' ? '' : REVID + '-'}${DIRN === 'left' ? '' : DIRN + '-'}${policy === 'new' ? 'v2' : 'pr75'}-${v}${FPS === 60 ? '' : '-' + FPS + 'fps'}`; fs.mkdirSync(path.join(TMP, tag), { recursive: true });
    const frames = await p.evaluate(async ({ policy, v, REVID, DIRN, FPS }) => {
      F1.policy = policy; F1.speed = v;
      const R = F1.data[REVID], n = R.n;
      const FW = 224, FH = 272, PX = 112, PY = 264, S = 95 / 246, ROWL = { left: 1, right: 2 }[DIRN], SG = DIRN === 'left' ? 1 : -1;
      const TW = 256, TH = 132, COLS = 4, HEAD = 22, cv = document.createElement('canvas');
      cv.width = TW * COLS; cv.height = HEAD + TH * Math.ceil(n / COLS); const g = cv.getContext('2d');
      const room = new Image(); room.src = '../../assets/kamar/latar-kamar-bersih.webp'; await room.decode();
      const tiles = [...Array(n)].map((_, k) => ({ k, c: Object.assign(F1.mk(REVID, 0), { dir: DIRN, x: DIRN === 'left' ? 826 : 640, y: 578 }), t: 0, phase: 'idle', rel: null, done: 0 }));
      const dt = 1 / FPS, out = []; let f = 0, step = FPS === 60 ? 2 : 1;
      const key = { dx: -SG, dy: 0, dir: DIRN }, none = { dx: 0, dy: 0 };
      while (f < 400 * FPS / 60) {
        for (const T of tiles) {
          const c = T.c; T.t += dt;
          if (T.phase === 'idle' && T.t > .25) T.phase = 'walk';
          if (T.phase === 'walk') {
            const per = c.cyc / n;
            if (c.moving && c.dist >= (n + T.k) * per) { T.phase = 'stop'; T.rel = { x: c.x, cel: Math.floor(c.dist / per) % n }; }
            else F1.step(c, key, dt);
          }
          if (T.phase === 'stop') { F1.step(c, none, dt); if (!c.moving && !c.trans && !c.fin && !(c.finish > 0)) T.done += dt; }
        }
        if (f % step === 0) {   // 30 fps output
          g.fillStyle = '#1c1420'; g.fillRect(0, 0, cv.width, cv.height);
          g.fillStyle = '#fff'; g.font = '600 12px system-ui';
          g.fillText(`Zila F1 ${{ r3: 'R3', r31: 'R3.1', k4: 'R3.1 + K4 R2', k4r: 'R3.1 + K4 R2', lr: 'K4 R2' }[REVID] || REVID} ${DIRN === 'left' ? 'kiri' : 'kanan'} · ${v} u/s · ${FPS} fps · aturan ${policy === 'new' ? 'v2' : 'PR #75 (lama)'} · skala 1× gameplay · titik merah = tombol dilepas`, 8, 15);
          for (const T of tiles) {
            const ox = (T.k % COLS) * TW, oy = HEAD + Math.floor(T.k / COLS) * TH, c = T.c;
            g.save(); g.beginPath(); g.rect(ox + 1, oy + 1, TW - 2, TH - 2); g.clip();
            // the bedroom floor behind the tile at 1:1 (world window follows nothing: the tile is fixed)
            const wx = DIRN === 'left' ? 620 : 590, wy = 470;   // plain rug, no props
            if (room.complete && room.naturalWidth) g.drawImage(room, wx, wy, TW, TH, ox, oy, TW, TH);
            const sx = ox + (c.x - wx), sy = oy + (c.y - wy);
            g.globalAlpha = .2; g.fillStyle = '#211523'; g.beginPath(); g.ellipse(sx, sy - 1, 19, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1;
            g.imageSmoothingQuality = 'high';
            g.drawImage(R.im, F1.colOf(c) * FW, ROWL * FH, FW, FH, sx - PX * S, sy - PY * S, FW * S, FH * S);
            if (T.rel) { g.fillStyle = '#ff3b5c'; g.beginPath(); g.arc(ox + (T.rel.x - wx), sy + 4, 2.5, 0, 7); g.fill(); }
            g.restore();
            g.fillStyle = '#ffffffd0'; g.font = '600 10px system-ui'; g.fillText(`fase ${T.k}` + (T.rel ? ` → lepas cel ${T.rel.cel}` : ''), ox + 5, oy + 12);
            g.strokeStyle = '#ffffff22'; g.strokeRect(ox + .5, oy + .5, TW - 1, TH - 1);
          }
          out.push(cv.toDataURL('image/png'));
        }
        f++;
        if (tiles.every(T => T.done > .5)) break;
      }
      return out;
    }, { policy, v, REVID, DIRN, FPS });
    frames.forEach((d, i) => fs.writeFileSync(path.join(TMP, tag, String(i).padStart(4, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')));
    meta.push({ tag, frames: frames.length }); console.log(tag, frames.length, 'frames');
  }
  fs.writeFileSync(path.join(TMP, 'meta.json'), JSON.stringify(meta));
  if (errs.length) console.log('JS errors:', errs);
  await browser.close(); srv.close();
})();
