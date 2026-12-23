#!/usr/bin/env node
// Sprint 3: a real gameplay frame at 1 u = 1 px (the landscape back-buffer is the 1536x1024 camera window, the same
// window as Bedroom V2), with Zila standing where asked. Used for the pilot packs (Zila composite on the gameplay
// camera) and to review a repainted sector in the game.
//   node tools/dunia/pilot-kamera.cjs kamar:out.png bali-kuta:1500:1488:out.png [...]
// "kamar" captures the bedroom as the game opens (the golden reference). A zone frame is captured after NPCs settle.
// Standing at the centre of a sector puts the whole sector in the camera window (camera clamps at the world edge).
// --seni=<file.js> (before the jobs): use the ZDUNIA_SENI entries of that generated file (potong_zona --data) for the
// following zone jobs, through ZDunia.pasangSeni: a repainted pilot is seen in the game without touching assets/.
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..');
(async () => {
  const srv = await serve(ROOT), b = await chromium.launch();
  let seni = null;
  for (const job of process.argv.slice(2)) {
    if (job.startsWith('--seni=')) {
      const t = fs.readFileSync(job.slice(7), 'utf8'); seni = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); continue;
    }
    const bag = job.split(':'), out = bag.pop(), [z, x, y] = bag;
    const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    await p.goto(srv.url + 'index.html?seni=review');
    await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia.on && typeof C === 'object', null, { timeout: 20000 });
    if (z !== 'kamar') {
      if (seni && seni[z]) await p.evaluate(([z, e]) => ZDunia.pasangSeni(z, e), [z, seni[z]]);
      await p.evaluate(([z, x, y]) => ZDunia.enter(z, { x: +x, y: +y, dir: 'down' }), [z, x, y]);
      await p.waitForFunction(z => currentMap === z && !document.querySelector('.zdFade'), z, { timeout: 10000 });
    }
    await p.waitForTimeout(2500);
    const shot = await p.evaluate(() => ({ url: C.toDataURL('image/png'), w: C.width, h: C.height,
      cam: typeof ZLok === 'object' && ZLok.view ? [ZLok.view.camX, ZLok.view.camY] : null }));
    fs.writeFileSync(out, Buffer.from(shot.url.split(',')[1], 'base64'));
    console.log(out, shot.w + 'x' + shot.h, 'kamera', JSON.stringify(shot.cam));
    await p.context().close();
  }
  await b.close(); srv.close && srv.close(); process.exit(0);
})();
