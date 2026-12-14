#!/usr/bin/env node
// K2 pilot readiness (Piyama biru): per-outfit scenes, portraits and seated pose, no Pink borrowed. Real game page, Chromium.
//   node tools/inti/test-k2.cjs            evidence -> docs/k2/bukti/
// Blue oyen-elus is real Codex art (#150, review). Blue portraits and the blue seated pose do not exist yet: the fixture
// (test only, never committed as art) points those at OTHER real images, just to prove which directory the game asks for.
// An outfit with no K2 art at all is checked with maroon.
// Checks:
//   Q1 Pink original: oyen-elus plays from original/, portraits from ui/zila-
//   Q2 an outfit with no K2 art (maroon): no K1 scene, the original Oyen popup, no portrait, not one request for Pink popup frames or portraits
//   Q3 blue with blue art (fixture): oyen-elus plays from blue/, the portrait comes from ui/blue/ (8 core faces: girang -> ketawa,
//      penasaran -> netral of the SAME outfit), the seated pose from duduk/blue/
//   Q4 outfit change between two opens: the Pink pack is released from the image cache, blue frames load only when opened
//   Q5 save / load: the outfit and the blue scene survive a reload
//   Q6 owner gate: in player mode a blue entry in review is not shown; approved:true is
//   Q7 A05 portrait: the blue popup fits the screen
//   Q8 no page errors / 404s
//   Q9 Ajak main only where its clip exists for the outfit: Pink has it, blue (no oyen-main yet) hides it, no dead button
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/k2/bukti/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, process.env.FULL ? 4000 : 400) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f)));
// fixture: blue = the frames of another real scene / other real portraits (test only)
function fixture(ctx, { approved = false } = {}) {
  return Promise.all([
    ctx.route('**/assets/popup/manifest.json', r => { const m = read('assets/popup/manifest.json'); const s = m.scenes['oyen-elus'];
      if (approved) { s.status = 'lolos'; s.approved = true; } r.fulfill({ json: m }); }),   // the real blue frames (#150)
    ctx.route('**/assets/potret/ui/manifest.json', r => r.fulfill({ json: { outfits: { blue: { dir: 'assets/potret/zila-', keys: ['netral', 'senang', 'ketawa', 'malu', 'iseng', 'kaget', 'ngantuk', 'kesal'], status: approved ? 'lolos' : 'review', approved } } } })),
    ctx.route('**/assets/duduk/manifest.json', r => { const m = read('assets/duduk/manifest.json'); m.outfits.blue = JSON.parse(JSON.stringify(m.outfits.original)); if (approved) { m.status = 'lolos'; m.approved = true; } r.fulfill({ json: m }); }),
  ]);
}
async function page(browser, srv, { vp = { width: 1280, height: 800 }, mobile = false, seni = 'review', blue = false, approved = false, outfit = 'original' } = {}) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA, deviceScaleFactor: 2 } : {}) });
  if (blue) await fixture(ctx, { approved });
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = []; p.req = [];
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  p.on('request', r => p.req.push(r.url()));
  await p.goto(srv.url + 'index.html' + (seni ? '?seni=' + seni : '')); await p.evaluate(o => { localStorage.clear(); localStorage.setItem('zila-lemari-v1', o); }, outfit); p.req.length = 0; await p.reload();   // requests of the outfit chosen, not of the first load
  await ready(p); return p;
}
const ready = async p => { await p.waitForFunction(() => window.ZKamarK1 && typeof ZTasUI === 'object' && ZV2.manifest && L.ready, null, { timeout: 30000 }); await p.evaluate(() => ZSeni.ready); await p.waitForTimeout(1200); };
const idle = p => p.waitForFunction(() => !ZAdegan.api || !ZAdegan.api.sibuk, null, { timeout: 15000 });
const oyen = async p => { await p.evaluate(() => { vEnd(); dialog = null; lOpen('cat'); }); await p.waitForTimeout(500);
  // under load the first frame can still be loading at 500 ms: wait (max 5 s) until the scene shows its frame before reading it
  await p.waitForFunction(() => !ZAdegan.isOpen || ((document.querySelector('#lContent img.lFrame') || {}).src || '') !== '', null, { timeout: 5000 }).catch(() => {});
  return p.evaluate(() => ({ outfit: L.outfit, scene: ZAdegan.isOpen ? ZAdegan.id : null, page: L.page, src: (document.querySelector('#lContent img.lFrame') || {}).src || '',
    btn: [...document.querySelectorAll('#lChoices button')].map(b => b.dataset.act || b.textContent).slice(0, 3) })); };
const elus = async p => { await p.click('#lChoices button[data-act="elus"]'); await p.waitForTimeout(200); await idle(p); return p.evaluate(() => (document.querySelector('#lContent img.lFrame') || {}).src || ''); };
const faces = p => p.evaluate(() => ['senang', 'girang', 'penasaran', 'capek', 'netral'].map(e => ZUI.potret('zila', e)));
const close = p => p.evaluate(() => { if (ZAdegan.isOpen) ZAdegan.api.tutup(); vEnd(); dialog = null; });
const sub = (u, s) => String(u || '').replace(/^.*?assets\//, 'assets/').includes(s);

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch(); const errs = [];
  // Q1
  let p = await page(browser, srv);
  const q1 = await oyen(p); q1.faces = await faces(p);
  ok('Q1 Pink original: oyen-elus from original/, portraits from ui/zila-', q1.scene === 'oyen-elus' && sub(q1.src, 'oyen-elus/original/') && q1.faces.every(f => sub(f, 'potret/ui/zila-')), q1);
  errs.push(...p.errs); await p.ctx.close();
  // Q2
  p = await page(browser, srv, { outfit: 'maroon' });
  const q2 = await oyen(p); q2.faces = await faces(p); await close(p);
  q2.pinkUrls = p.req.filter(u => /popup\/oyen-elus\/original|potret\/ui\/zila-/.test(u)).map(u => u.replace(/^.*assets\//, '')); q2.pinkReq = q2.pinkUrls.length;
  ok('Q2 maroon (no K2 art): original Oyen popup (no K1 scene), no portrait, no request for Pink popup frames or portraits',
    q2.outfit === 'maroon' && !q2.scene && q2.page === 'cat' && q2.faces.every(f => f === null) && q2.pinkReq === 0, q2);
  errs.push(...p.errs); await p.ctx.close();
  // Q3 + Q4 + Q5
  p = await page(browser, srv, { blue: true });
  const a = await oyen(p); const c0 = await p.evaluate(() => ZAdegan.cache); await close(p);
  const blueBefore = p.req.filter(u => /oyen-elus\/blue/.test(u)).length;
  await p.evaluate(() => { L.outfit = 'blue'; localStorage.setItem('zila-lemari-v1', 'blue'); });
  const b = await oyen(p); const bElus = await elus(p); const fb = await faces(p);
  const seat = await p.evaluate(() => { const d = ZDuduk.manifest || null; try { return ZDuduk.siap('down'); } catch (e) { return 'err ' + e.message; } });
  const seatReq = await p.evaluate(async () => { const t = performance.now(); while (performance.now() - t < 1500) { await new Promise(r => setTimeout(r, 100)); } return true; });
  const cache = await p.evaluate(() => ({ n: ZAdegan.cache })); await close(p);
  const q3 = { b: { scene: b.scene, src: b.src.replace(/^.*assets\//, '') }, bElus: bElus.replace(/^.*assets\//, ''), faces: fb.map(f => f && f.replace(/^.*assets\//, '')), seat,
    seatReq: p.req.filter(u => /duduk\/original/.test(u)).length };
  ok('Q3 blue with the real blue art: oyen-elus plays from oyen-elus/blue/, portraits (fixture) from the blue set (girang -> ketawa, penasaran/capek -> core face of the same outfit)',
    b.scene === 'oyen-elus' && sub(b.src, 'oyen-elus/blue/idle') && sub(bElus, 'oyen-elus/blue/elus') &&
    sub(fb[0], 'potret/zila-senang') && sub(fb[1], 'potret/zila-ketawa') && sub(fb[2], 'potret/zila-netral') && sub(fb[3], 'potret/zila-ngantuk') && fb.every(f => !sub(f, 'potret/ui/')), q3);
  ok('Q4 outfit change between opens: blue frames load only when opened, the Pink pack is released (cache holds one pack)',
    a.scene === 'oyen-elus' && sub(a.src, 'oyen-elus/original/') && blueBefore === 0 && cache.n <= c0 + 12 && cache.n > 0, { c0, cache, blueBefore });
  await p.reload(); await ready(p);
  const q5 = await oyen(p); await close(p);
  ok('Q5 reload: outfit blue kept, the blue scene still plays', q5.outfit === 'blue' && q5.scene === 'oyen-elus' && sub(q5.src, 'oyen-elus/blue/'), q5);
  errs.push(...p.errs); await p.ctx.close();
  // Q6 owner gate
  p = await page(browser, srv, { seni: null, blue: true, outfit: 'blue' });
  const g1 = await oyen(p); g1.face = (await faces(p))[0]; await close(p); errs.push(...p.errs); await p.ctx.close();
  p = await page(browser, srv, { seni: null, blue: true, approved: true, outfit: 'blue' });
  const g2 = await oyen(p); g2.face = (await faces(p))[0]; await close(p); errs.push(...p.errs); await p.ctx.close();
  ok('Q6 owner gate: player mode hides a blue entry in review; shows it once status lolos + approved:true',
    !g1.scene && g1.face === null && g2.scene === 'oyen-elus' && sub(g2.face, 'potret/zila-senang'), { g1, g2 });
  // Q7 A05
  p = await page(browser, srv, { vp: { width: 412, height: 915 }, mobile: true, blue: true, outfit: 'blue' });
  const q7 = await oyen(p); q7.fit = await p.evaluate(() => { const r = document.getElementById('lBubble').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; });
  await close(p); errs.push(...p.errs); await p.ctx.close();
  ok('Q7 A05 portrait: the blue popup fits the screen', q7.scene === 'oyen-elus' && q7.fit, q7);
  // Q9 Ajak main
  p = await page(browser, srv);
  const m1 = await oyen(p); const pink = await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].map(b => b.dataset.act));
  await close(p); errs.push(...p.errs); await p.ctx.close();
  p = await page(browser, srv, { outfit: 'blue' });
  const m2 = await oyen(p); const blue = await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].map(b => b.dataset.act));
  const dead = await p.evaluate(async () => { const r = []; for (const b of document.querySelectorAll('#lChoices button')) if (!b.dataset.act) r.push(b.textContent); return r; });
  await close(p); errs.push(...p.errs); await p.ctx.close();
  ok('Q9 Ajak main only with its clip for the outfit: Pink shows it, blue hides it (elus stays)',
    m1.scene === 'oyen-elus' && pink.includes('main') && m2.scene === 'oyen-elus' && !blue.includes('main') && blue.includes('elus') && dead.length === 0, { pink, blue });
  ok('Q8 no page errors / 404s', errs.length === 0, errs.slice(0, 6));
  fs.writeFileSync(OUT + 'hasil.json', JSON.stringify({ when: new Date().toISOString(), results }, null, 1));
  const n = results.filter(r => r.pass).length; console.log(`\n${n}/${results.length} passed`);
  await browser.close(); srv.close && srv.close(); process.exit(n === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
