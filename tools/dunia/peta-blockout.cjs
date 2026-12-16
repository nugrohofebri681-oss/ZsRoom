#!/usr/bin/env node
// Whole-zone blockout plans for the Codex art contracts (issue #170): docs/sprint2/bukti/peta-<zone>.png
// Drawn from the live zone data: ground, walkable area (green tint), solids (red), prop footprints (orange) with their
// drawn bodies, POIs (blue), exits (purple; dashed = walk-in), entries (arrows), NPC routes (dotted), 500-unit grid.
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/sprint2/bukti/'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const srv = await serve(ROOT), b = await chromium.launch(), p = await (await b.newContext()).newPage();
  await p.goto(srv.url + 'index.html?seni=review'); await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia && ZDunia.on); await p.waitForTimeout(500);
  const ids = process.argv[2] ? process.argv[2].split(',') : await p.evaluate(() => Object.keys(ZDunia.zones));   // optional comma list
  for (const id of ids) {
    const url = await p.evaluate(id => {
      const z = ZDunia.zones[id], d = ZLok.defs[id], k = Math.min(1, 1400 / Math.max(z.world.w, z.world.h));
      const c = document.createElement('canvas'); c.width = Math.round(z.world.w * k); c.height = Math.round(z.world.h * k) + 40;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.save(); g.scale(k, k);
      if (d.drawBg) d.drawBg(g);   // zones with installed art have no blockout background
      g.fillStyle = 'rgba(60,180,90,.18)'; for (const r of z.walk) g.fillRect(...r);
      g.fillStyle = 'rgba(220,40,40,.35)'; for (const r of z.solids || []) g.fillRect(...r);
      for (const pr of (z.props || []).slice().sort((a, b) => a.y + a.h - b.y - b.h)) { g.fillStyle = 'rgba(240,140,30,.55)'; g.fillRect(pr.x, pr.y, pr.w, pr.h); g.strokeStyle = 'rgba(120,70,20,.7)'; g.lineWidth = 2 / k; g.strokeRect(pr.x, pr.y - (pr.tinggi || 120) + pr.h, pr.w, pr.tinggi || 120); if (pr.label) { g.fillStyle = '#5a3a10'; g.font = `600 ${16 / k * 0.8}px system-ui`; g.fillText(pr.label, pr.x, pr.y - 4); } }
      const box = (r, col, dash, label) => { g.save(); g.strokeStyle = col; g.lineWidth = 4; if (dash) g.setLineDash([14, 10]); g.strokeRect(r.x, r.y, r.w, r.h); g.fillStyle = col; g.font = `700 ${14 / k * 0.8}px system-ui`; g.fillText(label, r.x, r.y + r.h + 18 / k * 0.8); g.restore(); };
      for (const s of z.spots || []) box(s, '#1f5fbf', false, '● ' + s.name);
      for (const e of z.exits || []) box(e, '#7a2fa8', e.walk, '⇢ ' + e.name);
      g.fillStyle = '#7a2fa8'; for (const [n, e] of Object.entries(z.entries)) { g.beginPath(); g.arc(e.x, e.y, 18, 0, 7); g.fill(); g.font = `700 ${14 / k * 0.8}px system-ui`; g.fillText('masuk:' + n + ' ' + e.dir, e.x + 24, e.y); }
      g.setLineDash([6, 8]); g.strokeStyle = '#333'; g.lineWidth = 3; for (const n of z.npcs || []) { g.beginPath(); n.route.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.fillStyle = '#333'; g.fillText(n.name, n.route[0][0] + 10, n.route[0][1] - 10); }
      g.setLineDash([]); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1 / k; for (let x = 0; x <= z.world.w; x += 500) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, z.world.h); g.stroke(); } for (let y = 0; y <= z.world.h; y += 500) { g.beginPath(); g.moveTo(0, y); g.lineTo(z.world.w, y); g.stroke(); }
      g.restore(); g.fillStyle = '#222'; g.font = '600 15px system-ui';
      g.fillText(`${id} · dunia ${z.world.w}×${z.world.h} u · skala ${k.toFixed(3)} · hijau=jalan, merah=solid, oranye=jejak prop, biru=POI, ungu=keluar/masuk · grid 500 u · BLOCKOUT`, 8, c.height - 14);
      return c.toDataURL('image/png');
    }, id);
    fs.writeFileSync(OUT + 'peta-' + id + '.png', Buffer.from(url.split(',')[1], 'base64')); console.log('peta-' + id + '.png');
  }
  await b.close(); srv.close && srv.close(); process.exit(0);
})();
