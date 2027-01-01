#!/usr/bin/env node
// Sprint 3 full-map review frames: the real renderer with the locked Zila sprite, the same camera for Sprint 2
// (runtime assets/) and the Sprint 3 painting (applied with ZDunia.pasangSeni from a seni JSON produced by
// potong_zona.py, never assets/). Zila stands at every point of <outdir>/<zone>-titik.json ({titik:[{id,x,y,dir}]}:
// the entries plus a walkable approach point for every POI and exit, e.g. from the Codex renderer.json). Without that
// file the points are the entries and the centres of the POI / exit rects (not always walkable).
//   node tools/dunia/tinjau-peta.cjs <outdir> --seni=<zone>:<seni.json>[,...] [--potret] [zone ...]
// Writes <outdir>/<zone>-<point>-<s2|s3>-lanskap.png (back-buffer, 1536x1024, 1 u = 1 px) and, with --potret, the
// phone portrait page screenshot (412x915 css px, dpr 2) as -potret.png; <outdir>/<zone>-titik.json lists the points,
// where Zila stood and the camera. Nothing under assets/ or dunia/data/ is written.
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = process.argv[2], ARG = process.argv.slice(3);
const SENI = Object.fromEntries(((ARG.find(a => a.startsWith('--seni=')) || '--seni=').slice(7)).split(',').filter(Boolean).map(s => s.split(':')));
const POTRET = ARG.includes('--potret'), ZONA = ARG.filter(a => !a.startsWith('--'));
const VP = { lanskap: { viewport: { width: 1280, height: 800 } }, potret: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(ROOT), b = await chromium.launch();
  const buka = async (vp) => {
    const p = await (await b.newContext(VP[vp])).newPage(); await p.goto(srv.url + 'index.html?seni=review');
    await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia.on && typeof C === 'object', null, { timeout: 30000 }); return p;
  };
  for (const z of ZONA) {
    const p0 = await buka('lanskap');
    // points: entries as they are; POIs and exits: the walkable cell nearest to the rect's centre (the game's walk test)
    const titik = await p0.evaluate(z => {
      const Z = ZDunia.zones[z], ok = (x, y) => (ZDunia.bisaJalan ? ZDunia.bisaJalan(z, x, y) : true), o = [];
      for (const [id, e] of Object.entries(Z.entries || {})) o.push({ id: 'masuk-' + id, x: e.x, y: e.y, dir: e.dir || 'down' });
      const dekat = (r) => { const cx = r.x + r.w / 2, cy = r.y + r.h / 2; return { x: Math.round(cx), y: Math.round(cy) }; };
      for (const s of Z.spots || []) o.push(Object.assign({ id: 'poi-' + (s.id || s.name), dir: 'up', rect: [s.x, s.y, s.w, s.h] }, dekat(s)));
      for (const e of Z.exits || []) o.push(Object.assign({ id: 'keluar-' + e.id, dir: 'down', rect: [e.x, e.y, e.w, e.h] }, dekat(e)));
      return o;
    }, z);
    await p0.context().close();
    const titikFile = path.join(OUT, z + '-titik.json'), hasil = [];
    const manual = fs.existsSync(titikFile) ? JSON.parse(fs.readFileSync(titikFile, 'utf8')) : null;
    for (const t of (manual ? manual.titik : titik)) {
      for (const v of ['s2', 's3']) for (const vp of POTRET ? ['lanskap', 'potret'] : ['lanskap']) {
        const p = await buka(vp);
        if (v === 's3') await p.evaluate(([z, e]) => ZDunia.pasangSeni(z, e), [z, JSON.parse(fs.readFileSync(SENI[z], 'utf8'))]);
        await p.evaluate(([z, t]) => ZDunia.enter(z, { x: t.x, y: t.y, dir: t.dir }), [z, t]);
        await p.waitForFunction(z => currentMap === z && !document.querySelector('.zdFade'), z, { timeout: 15000 });
        await p.waitForTimeout(2500);
        const st = await p.evaluate(() => ({ p: typeof P === 'object' ? [Math.round(P.x), Math.round(P.y)] : null,
          cam: typeof ZLok === 'object' && ZLok.view ? [Math.round(ZLok.view.camX), Math.round(ZLok.view.camY)] : null }));
        const f = path.join(OUT, [z, t.id, v, vp].join('-') + '.png');
        if (vp === 'lanskap') { const u = await p.evaluate(() => C.toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); }
        else await p.screenshot({ path: f });
        if (vp === 'lanskap') hasil.push(Object.assign({ versi: v, zila: st.p, kamera: st.cam }, t));
        console.log(path.relative(ROOT, f), JSON.stringify(st)); await p.context().close();
      }
    }
    fs.writeFileSync(titikFile, JSON.stringify({ zona: z, titik: manual ? manual.titik : titik, hasil }, null, 1));
  }
  await b.close(); srv.close && srv.close(); process.exit(0);
})();
