#!/usr/bin/env node
// Evidence for #184: the four GWK pilot atlases walking in the game at normal speed (1x), review mode, GWK blockout.
// Guide and security walk left / right, the tourist up / down, the seller plays her activity pose; Zila stands in the
// middle for scale. Output: docs/sprint2/bukti/npc/pilot-gwk-gerak-1x.webm (+ a 2x close-up)
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/sprint2/bukti/npc/'), TMP = path.join(OUT, 'tmp-video');
(async () => {
  const srv = await serve(ROOT), b = await chromium.launch();
  for (const [nm, vp, zoom] of [['pilot-gwk-gerak-1x', { width: 1280, height: 800 }, 1], ['pilot-gwk-gerak-dekat', { width: 640, height: 400 }, 2]]) {
    fs.rmSync(TMP, { recursive: true, force: true });
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: zoom, recordVideo: { dir: TMP, size: { width: vp.width * zoom, height: vp.height * zoom } } }), p = await ctx.newPage();
    await p.goto(srv.url + 'index.html?seni=review'); await p.waitForFunction(() => typeof ZDunia === 'object' && ZDunia && ZDunia.on, null, { timeout: 30000 }); await p.waitForTimeout(600);
    await p.evaluate(() => ZDunia.enter('bali-gwk', { x: 1700, y: 2575, dir: 'down' }));
    await p.waitForFunction(() => currentMap === 'bali-gwk' && !document.querySelector('.zdFade')); await p.waitForTimeout(800);
    await p.evaluate(() => {
      const z = ZDunia.zones['bali-gwk'], list = z._npcs, st = ZDunia.npc['bali-gwk'], at = id => list.findIndex(n => n.id === id);
      for (const n of list) if (n.ambien || n.id === 'penari') { const s = st[list.indexOf(n)]; s.x = -999; s.wait = 1e9; }      // only the pilots in view
      const set = (id, route, speed) => { const i = at(id), n = list[i], s = st[i]; n.route = route; n.speed = speed; n.jeda = 0.8; n.diam = false; s.x = route[0][0]; s.y = route[0][1]; s.i = 1; s.dir = 1; s.wait = 0; };
      set('pemandu', [[1480, 2640], [1920, 2640]], 50); set('satpam', [[1900, 2520], [1500, 2520]], 45); set('wisatawan', [[1600, 2470], [1600, 2700]], 42);
      const pi = at('pedagang'), ps = st[pi]; ps.x = 1810; ps.y = 2470; ps.wait = 0; list[pi].diam = true;
    });
    await p.waitForTimeout(12000); await ctx.close();
    const f = fs.readdirSync(TMP).find(x => x.endsWith('.webm')); fs.renameSync(path.join(TMP, f), path.join(OUT, nm + '.webm'));
  }
  fs.rmSync(TMP, { recursive: true, force: true }); await b.close(); srv.close && srv.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
