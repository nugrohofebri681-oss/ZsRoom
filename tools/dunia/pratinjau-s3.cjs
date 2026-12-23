#!/usr/bin/env node
// Sprint 3 pilot review frames for docs/sprint3/pratinjau/: the real renderer with the locked Zila sprite, the same
// camera (Zila at the contract's zilaDunia) for Bedroom V2, Sprint 2 and the Sprint 3 pilot, in landscape (back-buffer,
// 1 u = 1 px) and on a phone in portrait (page screenshot at 412x915 css px, dpr 2). The pilot is applied with
// ZDunia.pasangSeni from docs/sprint3/pratinjau/aset/<zone>/seni-s3.json: assets/ and dunia/data/ stay untouched.
//   node tools/dunia/pratinjau-s3.cjs <outdir> [zone ...]
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = process.argv[2], ZONA = process.argv.slice(3).length ? process.argv.slice(3) : ['bali-kuta', 'bali-ubud', 'bromo-kawah'];
const VP = { lanskap: { viewport: { width: 1280, height: 800 } }, potret: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(ROOT), b = await chromium.launch();
  const jobs = [];
  for (const v of Object.keys(VP)) { jobs.push(['kamar', null, v]); for (const z of ZONA) for (const m of ['s2', 's3']) jobs.push([z, m, v]); }
  for (const [z, m, v] of jobs) {
    const p = await (await b.newContext(VP[v])).newPage();
    await p.goto(srv.url + 'index.html?seni=review');
    await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia.on && typeof C === 'object', null, { timeout: 20000 });
    if (z !== 'kamar') {
      const k = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/sprint3/pilot', z, 'kontrak-pilot.json'), 'utf8')), [x, y] = k.kameraGameplay.zilaDunia;
      if (m === 's3') await p.evaluate(([z, e]) => ZDunia.pasangSeni(z, e), [z, JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/sprint3/pratinjau/aset', z, 'seni-s3.json'), 'utf8'))]);
      await p.evaluate(([z, x, y]) => ZDunia.enter(z, { x, y, dir: 'down' }), [z, x, y]);
      await p.waitForFunction(z => currentMap === z && !document.querySelector('.zdFade'), z, { timeout: 10000 });
    }
    await p.waitForTimeout(2500);
    const f = path.join(OUT, [z, m, v].filter(Boolean).join('-') + '.png');
    if (v === 'lanskap') {
      const u = await p.evaluate(() => C.toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
    } else await p.screenshot({ path: f });
    console.log(f);
    await p.context().close();
  }
  await b.close(); srv.close && srv.close(); process.exit(0);
})();
