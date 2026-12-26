#!/usr/bin/env node
// Sprint 3 pilot review frames for docs/sprint3/pratinjau/: the real renderer with the locked Zila sprite, the same
// camera (Zila at the contract's zilaDunia) for Bedroom V2, Sprint 2 and the Sprint 3 pilot rounds (R1, R2), in landscape (back-buffer,
// 1 u = 1 px) and on a phone in portrait (page screenshot at 412x915 css px, dpr 2). The pilot is applied with
// ZDunia.pasangSeni from docs/sprint3/pratinjau/aset/<zone>/seni-r1.json and aset-r2/<zone>/seni-r2.json: assets/ and
// dunia/data/ stay untouched.
//   node tools/dunia/pratinjau-s3.cjs <outdir> [--versi=s2,r1,r2] [--tanpa-kamar] [zone ...]
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = process.argv[2], ARG = process.argv.slice(3);
const VERSI = (ARG.find(a => a.startsWith('--versi=')) || '--versi=s2,r1,r2').slice(8).split(','), KAMAR = !ARG.includes('--tanpa-kamar');
const ZONA = ARG.filter(a => !a.startsWith('--')).length ? ARG.filter(a => !a.startsWith('--')) : ['bali-kuta', 'bali-ubud', 'bromo-kawah'];
const SENI = { r1: z => path.join(ROOT, 'docs/sprint3/pratinjau/aset', z, 'seni-r1.json'), r2: z => path.join(ROOT, 'docs/sprint3/pratinjau/aset-r2', z, 'seni-r2.json') };
const VP = { lanskap: { viewport: { width: 1280, height: 800 } }, potret: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(ROOT), b = await chromium.launch();
  const jobs = [];
  for (const v of Object.keys(VP)) { if (KAMAR) jobs.push(['kamar', null, v]); for (const z of ZONA) for (const m of VERSI) jobs.push([z, m, v]); }
  for (const [z, m, v] of jobs) {
    const p = await (await b.newContext(VP[v])).newPage();
    await p.goto(srv.url + 'index.html?seni=review');
    await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia.on && typeof C === 'object', null, { timeout: 20000 });
    if (z !== 'kamar') {
      const k = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/sprint3/pilot', z, 'kontrak-pilot.json'), 'utf8')), [x, y] = k.kameraGameplay.zilaDunia;
      if (SENI[m]) await p.evaluate(([z, e]) => ZDunia.pasangSeni(z, e), [z, JSON.parse(fs.readFileSync(SENI[m](z), 'utf8'))]);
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
