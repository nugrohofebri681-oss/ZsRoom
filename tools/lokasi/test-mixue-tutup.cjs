#!/usr/bin/env node
// Mixue closure audit (Sprint 1 finalization): the gaps the other Mixue suites do not already cover.
//   node tools/lokasi/test-mixue-tutup.cjs        evidence -> docs/mixue/tutup/
// The rest of the closure checklist is covered by test-mixue (38), test-mixue-r2 (37), test-mixue-pesan (42),
// test-mixue-toko (29), test-m1 (9), test-inventory (34); see docs/mixue/PENUTUPAN_MIXUE.md.
// U1 save/load while carrying: reload -> the game starts in the bedroom, the carried order is in the bag (not lost)
// U2 save/load with drinks on a Mixue table: after reload + travel back they are still on that table, same level
// U3 stage art in the world: a tall drink on the table at 60 % / 20 % / 0 % draws its own stage picture
//    (sebagian / hampir / kosong, the original packaging when empty), the neutral cup is never drawn on the table
// U4 Policy R: Zila's lines in the Mixue flow are her short spontaneous lines (no old neutral instructive line);
//    staff lines carry the speaker name; every portrait key used resolves (no broken face)
// U5 audio: the shop SFX fire (bag, throw away, take home); errors none
// U6 travel loop: room -> Mixue -> room three times, the shop state resets, no DOM growth, no errors
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/mixue/tutup/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 400) : '')); };
const frames = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
async function ready(p) {
  await p.waitForFunction(() => typeof ZTasUI === 'object' && typeof ZMixue === 'object' && typeof chooseTravel === 'function', null, { timeout: 30000 }); await p.waitForTimeout(900);
  await p.evaluate(() => { window.__sfx = []; const m = ZSuara.main; ZSuara.main = function (id) { window.__sfx.push(id); return m.apply(this, arguments); }; });   // SFX log (test only)
}
async function travel(p, to) {
  await p.evaluate(to => { if (typeof vEnd === 'function') vEnd(); openTravelMenu(); chooseTravel(to); }, to);
  await p.waitForFunction(to => currentMap === to && !travelBusy, to, { timeout: 20000 }); await frames(p, 4);
}
const closeDialog = async p => { for (let k = 0; k < 12 && await p.evaluate(() => !!dialog); k++) { await p.keyboard.press('KeyE'); await frames(p, 2); } };
const order = (p, list) => p.evaluate(list => { const st = ZMixue.state, S = ZMixuePesan;
  st.pending = list.map(([id, size]) => ({ product: S.byId[id], size, toppings: [], level: 1, price: 0 })); st.stage = 'ready'; st.ticket = 9;
  ZLok.defs.mixue.spots.find(s => s.id === 'ambil').act(); }, list);

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(srv.url + 'index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await ready(p);

  // U1 reload while carrying
  await travel(p, 'mixue'); await order(p, [['lemonade', 'M']]); await closeDialog(p);
  const u1a = await p.evaluate(() => ({ stage: ZMixue.state.stage, held: ZTas.pegang().length }));
  await p.evaluate(() => ZTas.simpanSekarang()); await p.reload(); await ready(p);
  const u1b = await p.evaluate(() => ({ map: currentMap, held: ZTas.pegang().length, bag: ZTas.tas(i => i.type === 'mixue.lemonade').map(i => i.level) }));
  ok('U1 reload while carrying an order: the game starts in the bedroom, the carried drink is in the bag (full), nothing lost', u1a.stage === 'carry' && u1a.held === 1 && u1b.map === 'room' && u1b.held === 0 && u1b.bag.join() === '1', { u1a, u1b });

  // U2 reload with drinks on a table
  await travel(p, 'mixue'); await order(p, [['pearl-milk-tea', 'L'], ['strawberry-shake', 'M']]); await closeDialog(p);
  const u2a = await p.evaluate(() => { const m = ZMixueToko.meja; const st = ZMixue.state;
    const n = m.put('meja2', st.tray); st.tray.length = 0; st.stage = 'none';
    const it = m.items('meja2'); it[0].level = 0.4; ZTas.simpanSekarang(); return { n, lv: it.map(i => i.type + ':' + i.level) }; });
  await p.reload(); await ready(p); await travel(p, 'mixue');
  const u2b = await p.evaluate(() => { const m = ZMixueToko.meja; return m.items('meja2').map(i => i.type + ':' + i.level); });
  ok('U2 reload with drinks on a Mixue table: after travelling back they are on the same table with the same level', u2a.n === 2 && u2b.sort().join() === u2a.lv.sort().join(), { u2a, u2b });

  // U3 stage art drawn in the world on the table
  const u3 = {};
  for (const [lv, st] of [[0.6, 'sebagian'], [0.2, 'hampir'], [0, 'kosong']]) {
    await p.evaluate(lv => { const m = ZMixueToko.meja; m.items('meja2').forEach(i => { i.level = lv; });
      window.__drawn = []; if (!window.__hook) { window.__hook = 1; const d = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (im) { if (window.__drawn && im && im.src) window.__drawn.push(im.src.replace(/^.*\/assets\//, '')); return d.apply(this, arguments); }; } }, lv);
    await p.evaluate(() => { P.x = 560; P.y = 760; }); await p.waitForTimeout(700); await frames(p, 6);
    u3[st] = await p.evaluate(() => [...new Set(window.__drawn.filter(s => /item\/konsumsi\//.test(s)))]);
  }
  await p.screenshot({ path: OUT + 'meja-kosong-kemasan-asli.jpg', quality: 86 });
  const want = (id, st) => `item/konsumsi/${id}/table/${st}.png`;
  ok('U3 stage art in the world: on the table each drink shows its own sebagian / hampir / kosong picture (L uses @L), the neutral cup never appears on the table',
    ['sebagian', 'hampir', 'kosong'].every(st => u3[st].includes(want('pearl-milk-tea@L', st)) && u3[st].includes(want('strawberry-shake', st))) && !Object.values(u3).flat().some(s => /gelas-netral/.test(s)), u3);

  // U4 Policy R
  const u4 = await p.evaluate(() => {
    const src = [...document.scripts].map(s => s.src).find(s => /kota\/mixue\.js/.test(s));
    return fetch(src).then(r => r.text()).then(t => {
      const old = ['Mejanya kosong dan bersih.', 'Silakan pesan di kasir.', 'Pesanan sudah diambil.'].filter(l => t.includes(l));
      const staff = (t.match(/say\(\[\s*(KASIR|'Staf Mixue)[^\]]*/g) || []).length;
      const keys = [...new Set((t.match(/expr:\s*'([a-z]+)'/g) || []).map(x => x.split("'")[1]))];
      return { old, staff, keys };
    });
  });
  // portraits are approved:false, so player mode shows none by design; the key must resolve where they show (?seni=review)
  const pr = await ctx.newPage(); await pr.goto(srv.url + 'index.html?seni=review'); await ready(pr);
  u4.potret = await pr.evaluate(keys => keys.map(k => [k, ZUI.potret('zila', k)]), u4.keys); await pr.close();
  ok('U4 Policy R: no old neutral instructive Zila line left in Mixue, staff lines carry the speaker name, every face key used resolves to its own portrait (review mode; player mode shows none until approved)',
    u4.old.length === 0 && u4.staff >= 4 && u4.keys.length > 0 && u4.potret.every(([k, v]) => v && v.endsWith('zila-' + k + '.webp')), u4);

  // U5 audio
  await p.evaluate(() => { const m = ZMixueToko.meja; m.items('meja2').forEach(i => { i.level = 0; }); });
  const u5a = await p.evaluate(() => { window.__sfx.length = 0; ZTasUI.buka(); ZTasUI.tutup(); const m = ZMixueToko.meja; const st = ZMixue.state;
    st.tray.push(...m.clean('meja2').map(i => { ZTas.pindah(i, { w: 'tangan' }); return i; })); st.stage = 'carry'; ZLok.defs.mixue.spots.find(s => s.id === 'sampah').act(); return window.__sfx.slice(); });
  await closeDialog(p);
  await order(p, [['king-cone', 'M']]); await closeDialog(p);
  const u5b = await p.evaluate(() => { window.__sfx.length = 0; ZLok.defs.mixue.spots.find(s => s.id === 'pintu').act(); return null; });
  await closeDialog(p); const sfx2 = await p.evaluate(() => window.__sfx.slice());
  await p.evaluate(() => { if (typeof travelMenuOpen !== 'undefined' && travelMenuOpen) chooseTravel('room'); }); await p.waitForFunction(() => currentMap === 'room' && !travelBusy, null, { timeout: 20000 });
  ok('U5 audio: bag open SFX, throwing empties away SFX, taking the order home SFX', u5a.includes('buka') && u5a.includes('keluar') && sfx2.includes('masuk'), { u5a, sfx2, u5b });

  // U6 travel loop
  const dom0 = await p.evaluate(() => document.getElementsByTagName('*').length), loop = [];
  for (let k = 0; k < 3; k++) { await travel(p, 'mixue'); loop.push(await p.evaluate(() => ZMixue.state.stage)); await travel(p, 'room'); }
  const dom1 = await p.evaluate(() => document.getElementsByTagName('*').length);
  ok('U6 travel loop room -> Mixue -> room x3: shop state starts fresh each visit, no DOM growth, no page errors / 404s', loop.every(s => s === 'none') && dom1 - dom0 <= 5 && errs.length === 0, { loop, dom0, dom1, errs: errs.slice(0, 3) });

  await browser.close(); srv.close && srv.close();
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} passed`); process.exit(n === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
