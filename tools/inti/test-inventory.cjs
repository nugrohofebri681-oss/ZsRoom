#!/usr/bin/env node
// P1.4 — global inventory, placement, interaction popups, save / load. Real game page, Playwright Chromium.
//   node tools/inti/test-inventory.cjs            evidence -> docs/p1_4/bukti/
// Checks:
//   A. store: starter items once, no duplicates over reloads, independent instance state (stack only when equal),
//      versioned load: old save without inventory, broken JSON kept aside, newer version kept aside, other saves untouched
//   B. cross-map: Mixue order picked up -> carried out of the shop ("bawa pulang") -> bag -> travel home -> drink part of it
//      in the bedroom -> rest persists over reload (Brown Sugar Pearl L, 40 % left)
//   C. consumption popup per tool (sedotan / jilat / sendok): level per step, cone leaves nothing, a cup leaves packaging,
//      cancel before the swallow cue changes nothing, cancel after it keeps exactly one step
//   D. PoC verbs: gift (open -> clip), lipstick (vanity look saved), cat treat (only next to Oyen, one less), flowers
//   E. placement: put on the tea table, leave the room and come back, reload: same place, same state, same uid; pick up
//   F. popup engine: input locked (no movement), keys stop, 30 open/close cycles without leaks, rAF stops, vBusy false,
//      outfit change -> the close-up uses the new outfit; audio cues logged
//   G. inventory UI: desktop, A05 portrait 360x800 and landscape 800x360 (emulated, not a physical phone): fits, touch
//      targets, category filter, detail, actions; screenshots
//   H. performance: FPS in the room with placed items and with the popup open (desktop, and A05 emulation CPU x4)
//   Q. owner rule Q: sections A-H test the popup ENGINE with stand-ins (?seni=sementara). Q tests what players get: no
//      reviewed art -> short form, no popup, no stand-in; reviewed frames (fixture) play frame by frame with item + finger
//      layers; a delivery under review only in ?seni=review; an outfit without frames never borrows another
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/p1_4/bukti/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 400) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const report = {};
const frames = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
async function page(browser, srv, { vp = { width: 1280, height: 800 }, mobile = false, clear = true, seni = 'sementara', manifest = null } = {}) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA } : {}) });
  if (manifest) await ctx.route('**/assets/popup/manifest.json', r => r.fulfill({ json: manifest }));   // test fixture only, never committed
  // a save written before the page runs (a reload would otherwise save the live inventory over it on pagehide)
  await ctx.addInitScript(() => { const d = sessionStorage.getItem('__inject'); if (d) { sessionStorage.removeItem('__inject'); localStorage.setItem('zsroom-tas-v1', d); } });
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  await p.goto(srv.url + 'index.html' + (seni ? '?seni=' + seni : '')); if (clear) { await p.evaluate(() => localStorage.clear()); await p.reload(); }
  await ready(p); return p;
}
async function ready(p) {
  await p.waitForFunction(() => typeof ZTasUI === 'object' && typeof ZMixueToko === 'object' && ZV2.manifest && typeof chooseTravel === 'function', null, { timeout: 30000 });
  await p.waitForTimeout(900);
}
const reload = async p => { await p.evaluate(() => ZTas.simpanSekarang()); await p.reload(); await ready(p); };
const waitIdle = p => p.waitForFunction(() => !ZPopup.api || !ZPopup.api.sibuk, null, { timeout: 8000 });
async function travel(p, to) {
  await p.evaluate(to => { if (typeof vEnd === 'function') vEnd(); openTravelMenu(); chooseTravel(to); }, to);
  await p.waitForFunction(to => currentMap === to && !travelBusy, to, { timeout: 20000 }); await frames(p, 4);
}
async function drinkSteps(p, n) { for (let k = 0; k < n; k++) { await waitIdle(p); await p.evaluate(() => ZKonsumsi.langkah()); await frames(p, 2); await waitIdle(p); } }

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch();
  let p = await page(browser, srv);

  // ------------------------------------------------------------- A. store
  const a0 = await p.evaluate(() => ({ n: ZTas.jumlah, types: ZTas.tas().map(i => i.type), cek: ZTas.cek(), saved: JSON.parse(localStorage.getItem(ZTas.KEY)) }));
  await reload(p); await reload(p);
  const a1 = await p.evaluate(() => ({ n: ZTas.jumlah, cek: ZTas.cek(), uids: ZTas.list().map(i => i.uid) }));
  ok('A1 fresh save: 8 starter entries (10 things), saved as v1, seeded once (two reloads, same uids, no duplicate)',
    a0.n === 10 && a0.types.length === 8 && a0.saved.v === 1 && a0.saved.seeded && a1.n === 10 && a1.cek.length === 0 && new Set(a1.uids).size === a1.uids.length, { a0: a0.n, a1: a1.n });
  const a2 = await p.evaluate(() => {
    const x = ZTas.buat('mixue.pearl-milk-tea', { size: 'L' }), y = ZTas.buat('mixue.pearl-milk-tea', { size: 'L' });
    const z = ZTas.buat('mixue.pearl-milk-tea', { size: 'L', level: 0.4 }), w = ZTas.buat('mixue.pearl-milk-tea', { size: 'M' });
    const r = { same: x === y, qty: x.qty, z: z !== x && z.qty === 1, w: w !== x, entries: ZTas.tas(i => i.type === 'mixue.pearl-milk-tea').length };
    const one = ZTas.ambilSatu(x); r.split = one !== x && x.qty === 1 && one.qty === 1 && one.uid !== x.uid; ZTas.simpan(one); r.merged = x.qty === 2;
    ZTas.tas(i => i.type === 'mixue.pearl-milk-tea').forEach(i => ZTas.hapus(i)); return r;
  });
  ok('A2 instances: two identical full L stack (qty 2), a 40 % one and an M stay separate; split one off and merge back', a2.same && a2.qty === 2 && a2.z && a2.w && a2.entries === 3 && a2.split && a2.merged, a2);
  // old save: other features' saves exist, no inventory yet
  const a3 = await p.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem('zila-lemari-v1', 'maroon'); localStorage.setItem('zila-makeup-v1', JSON.stringify({ done: { blush: true }, colors: {} }));
    localStorage.setItem('zsroom-kamar-v1', JSON.stringify({ mood: 61 })); return true;
  });
  await p.reload(); await ready(p);
  const a3b = await p.evaluate(() => ({ n: ZTas.jumlah, lem: localStorage.getItem('zila-lemari-v1'), mk: JSON.parse(localStorage.getItem('zila-makeup-v1')).done.blush, inv: JSON.parse(localStorage.getItem(ZTas.KEY)).v, outfit: L.outfit }));
  ok('A3 old save without inventory: migrated to v1 with the starter items; outfit / makeup saves untouched', a3b.n === 10 && a3b.lem === 'maroon' && a3b.mk === true && a3b.inv === 1 && a3b.outfit === 'maroon', a3b);
  await p.evaluate(() => { sessionStorage.setItem('__inject', '{"v":1,"items":[{"type":'); });
  await p.reload(); await ready(p);
  const a4 = await p.evaluate(() => ({ kept: Object.keys(localStorage).filter(k => k.startsWith(ZTas.KEY + '-rusak-')).length, galat: ZTas.galat, n: ZTas.jumlah }));
  await p.evaluate(() => { sessionStorage.setItem('__inject', JSON.stringify({ v: 9, items: [{ type: 'x.future', uid: 'f1' }] })); });
  await p.reload(); await ready(p);
  const a5 = await p.evaluate(() => ({ kept: Object.keys(localStorage).filter(k => k.startsWith(ZTas.KEY + '-baru-')).length, galat: ZTas.galat, cek: ZTas.cek() }));
  ok('A4 broken inventory JSON is kept aside (-rusak-), the game starts with a working inventory; a newer save version is kept aside (-baru-), never overwritten blindly',
    a4.kept === 1 && a4.galat === 'json' && a4.n === 10 && a5.kept === 1 && a5.galat === 'newer' && a5.cek.length === 0, { a4, a5 });
  await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await ready(p);

  // ------------------------------------------------------------- B. cross-map: Mixue -> home
  await travel(p, 'mixue');
  const b0 = await p.evaluate(() => {
    const st = ZMixue.state, S = ZMixuePesan;
    st.pending = [{ product: S.byId['brown-sugar-pearl'], size: 'L', toppings: [], level: 1, price: 0 }, { product: S.byId['king-cone'], size: 'M', toppings: [], level: 1 }];
    st.stage = 'ready'; st.ticket = 7;
    ZLok.defs.mixue.spots.find(s => s.id === 'ambil').act(); return { stage: st.stage, tray: st.tray.map(i => i.type + ':' + i.at.w), bag: ZTas.tas().length };
  });
  while (await p.evaluate(() => !!dialog)) { await p.keyboard.press('KeyE'); await frames(p, 2); }
  await p.evaluate(() => { P.x = 768; P.y = 900; P.dir = 'down'; }); await frames(p, 3);
  const door = await p.evaluate(() => { const s = ZLok.defs.mixue.spots.find(s => s.id === 'pintu'); s.act(); return { verb: typeof s.verb === 'function' ? s.verb() : s.verb }; });
  while (await p.evaluate(() => !!dialog)) { await p.keyboard.press('KeyE'); await frames(p, 2); }
  await p.waitForFunction(() => travelMenuOpen, null, { timeout: 5000 }).catch(() => {});
  const b1 = await p.evaluate(() => ({ menu: travelMenuOpen, held: ZTas.pegang().length, bag: ZTas.tas(i => i.type.startsWith('mixue.')).map(i => i.type + ':' + i.size + ':' + i.level + ':' + (i.src && i.src.ticket)) }));
  await p.evaluate(() => chooseTravel('room')); await p.waitForFunction(() => currentMap === 'room' && !travelBusy, null, { timeout: 20000 }); await frames(p, 4);
  ok('B1 Mixue pickup -> carried (tray, ZTas "tangan") -> door "bawa pulang" -> in the bag with ticket and size -> travel menu -> home',
    b0.stage === 'carry' && b0.tray.length === 2 && b1.menu && b1.held === 0 && b1.bag.includes('mixue.brown-sugar-pearl:L:1:A-07') && b1.bag.includes('mixue.king-cone:M:1:A-07'), { b0, b1 });
  // drink 3 of 5 steps of the L milk tea in the bedroom, put it away
  const tea = await p.evaluate(() => ZTas.tas(i => i.type === 'mixue.brown-sugar-pearl')[0].uid);
  await p.evaluate(u => ZAksi.jalankan(ZTas.cari(u), 'minum'), tea); await frames(p, 3);
  await p.screenshot({ path: OUT + 'b-minum-awal.jpg', quality: 86 });
  await drinkSteps(p, 2);
  await p.evaluate(() => ZKonsumsi.langkah()); await p.waitForTimeout(900);
  await p.screenshot({ path: OUT + 'b-minum-sedot.jpg', quality: 86 });
  await waitIdle(p);
  await p.evaluate(() => ZKonsumsi.taruh()); await frames(p, 3);
  const b2 = await p.evaluate(u => { const i = ZTas.cari(u); return { lvl: i.level, at: i.at.w, popup: ZPopup.isOpen, busy: vBusy() }; }, tea);
  await reload(p);
  const b3 = await p.evaluate(u => { const i = ZTas.cari(u); return i && { lvl: i.level, at: i.at.w, size: i.size, name: ZItem.nama(i), stage: ZItem.tahap(i) }; }, tea);
  ok('B2 in the bedroom: drink 3 sips of 5 (sedotan popup), "Simpan dulu" -> the bag holds it at 40 %; after a reload the same instance is still 40 %',
    Math.abs(b2.lvl - 0.4) < 1e-6 && b2.at === 'tas' && !b2.popup && !b2.busy && b3 && Math.abs(b3.lvl - 0.4) < 1e-6 && b3.at === 'tas' && b3.size === 'L', { b2, b3 });

  // ------------------------------------------------------------- C. consumption per tool, cancel
  const c = {};
  for (const [id, tool] of [['king-cone', 'jilat'], ['oreo-sundae', 'sendok'], ['mocha-shake', 'sedotan']]) {
    const count = id => p.evaluate(id => ZTas.list(i => i.type === 'mixue.' + id).reduce((a, i) => a + i.qty, 0), id);
    const n0 = await count(id);
    const u = await p.evaluate(id => ZTas.buat('mixue.' + id, { size: 'M' }).uid, id);   // may stack with an identical one: one unit is split off to eat
    await p.evaluate(u => ZAksi.jalankan(ZTas.cari(u), 'makan') || ZAksi.jalankan(ZTas.cari(u), 'minum'), u); await frames(p, 3);
    const r = { tool: await p.evaluate(() => ZPopup.id), levels: [], eaten: await p.evaluate(() => ZKonsumsi.item && ZKonsumsi.item.uid) };
    for (let k = 0; k < 8 && await p.evaluate(() => ZKonsumsi.isOpen); k++) {
      await waitIdle(p); if (k === 1) { await p.evaluate(() => ZKonsumsi.langkah()); await p.waitForTimeout(tool === 'sendok' ? 800 : 700); await p.screenshot({ path: OUT + 'c-' + tool + '.jpg', quality: 86 }); await waitIdle(p); }
      else { await p.evaluate(() => ZKonsumsi.langkah()); await frames(p, 2); await waitIdle(p); }
      const l = await p.evaluate(() => ZKonsumsi.item && ZKonsumsi.item.level); if (l != null) r.levels.push(+l.toFixed(2));
    }
    r.after = await p.evaluate(u => { const i = ZTas.cari(u); return i ? { lvl: i.level, kat: ZItem.kat(i), name: ZItem.nama(i), at: i.at.w } : null; }, r.eaten);
    r.count = [n0, await count(id)];
    c[tool] = r;
  }
  ok('C1 cone (jilat): 4 licks 0.75/0.5/0.25/0, the finished cone leaves nothing', c.jilat.tool === 'konsumsi-jilat' && c.jilat.levels.join() === '0.75,0.5,0.25,0' && c.jilat.after === null && c.jilat.count[1] === c.jilat.count[0], c.jilat);
  ok('C2 sundae (sendok): 5 spoonfuls, the empty cup stays as packaging (category "sampah", in the bag)', c.sendok.tool === 'konsumsi-sendok' && c.sendok.levels.join() === '0.8,0.6,0.4,0.2,0' && c.sendok.after && c.sendok.after.kat === 'sampah' && c.sendok.after.at === 'tas', c.sendok);
  ok('C3 shake (sedotan): 5 sips, empty glass packaging', c.sedotan.tool === 'konsumsi-sedotan' && c.sedotan.levels.join() === '0.8,0.6,0.4,0.2,0' && c.sedotan.after && /^Gelas kosong/.test(c.sedotan.after.name), c.sedotan);
  // cancel before / after the swallow cue
  const cc = {};
  for (const [tag, lo, hi] of [['sebelum', 0.05, 0.4], ['sesudah', 0.7, 0.95]]) {
    const u = await p.evaluate(() => ZTas.buat('mixue.lemonade', { size: 'M' }).uid);
    await waitIdle(p);
    cc[tag + 'Open'] = await p.evaluate(u => ({ ran: ZAksi.jalankan(ZTas.cari(u), 'minum'), busy0: ZPopup.isOpen, dlg: !!dialog }), u); await frames(p, 3);
    // inside the page: start a sip, wait (rAF) until the timeline is in the window, press Esc there
    cc[tag + 'P'] = await p.evaluate(([lo, hi]) => new Promise(res => {
      ZKonsumsi.langkah(); const t0 = performance.now();
      const f = () => { const a = ZPopup.api, q = a && a.p;
        if (q != null && q > lo && q < hi) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); res(+q.toFixed(2)); return; }
        if (performance.now() - t0 > 6000) { res('timeout ' + q); return; } requestAnimationFrame(f); };
      requestAnimationFrame(f); }), [lo, hi]);
    await frames(p, 3);
    cc[tag] = await p.evaluate(u => { const i = ZTas.cari(u); return { lvl: i && i.level, at: i && i.at.w, open: ZPopup.isOpen, busy: vBusy(), same: ZTas.list(x => x.type === 'mixue.lemonade').length }; }, u);
    await p.evaluate(u => ZTas.hapus(ZTas.cari(u)), u);
  }
  ok('C4 cancel (Esc) during a sip: before the swallow cue the level is unchanged, after it exactly one step; the drink is back in the bag, never lost or doubled',
    cc.sebelum.lvl === 1 && cc.sesudah.lvl === 0.8 && cc.sebelum.at === 'tas' && cc.sesudah.at === 'tas' && !cc.sebelum.open && !cc.sesudah.busy && cc.sebelum.same === 1 && cc.sesudah.same === 1, cc);

  // ------------------------------------------------------------- D. PoC verbs
  const kado = await p.evaluate(() => ZTas.tas(i => i.type === 'hadiah.kado-kecil')[0]);
  const d0 = await p.evaluate(() => { const k = ZTas.tas(i => i.type === 'hadiah.kado-kecil')[0]; return ZAksi.daftar(k).map(a => a.id); });
  await p.evaluate(() => ZAksi.jalankan(ZTas.tas(i => i.type === 'hadiah.kado-kecil')[0], 'buka')); await frames(p, 3);
  await p.evaluate(() => ZPopup.el.querySelector('[data-act="buka"]').click()); await p.waitForTimeout(1750);
  await p.screenshot({ path: OUT + 'd-kado.jpg', quality: 86 }); await waitIdle(p);
  const d1 = await p.evaluate(() => ({ cond: ZTas.tas(i => i.type === 'hadiah.kado-kecil')[0].cond, clip: ZTas.tas(i => i.type === 'koleksi.jepit-pita').length, log: ZSuara.log.slice(-8) }));
  await p.evaluate(() => ZPopup.el.querySelector('.zpActs .primary').click()); await frames(p, 2);
  ok('D1 gift: no "buang" (story item); open -> ribbon / paper sounds, the gift is "dibuka" and a hair clip joins the collection', !d0.includes('buang') && d0[0] === 'buka' && d1.cond === 'dibuka' && d1.clip === 1 && !(await p.evaluate(() => ZPopup.isOpen)), { d0, d1 });
  await p.evaluate(() => { M.done.lip = false; mSave(); ZAksi.jalankan(ZTas.tas(i => i.type === 'makeup.lipstik')[0], 'pakai'); }); await frames(p, 3);
  await p.evaluate(() => ZPopup.el.querySelector('[data-act="oles"]').click()); await p.waitForTimeout(1000);
  await p.screenshot({ path: OUT + 'd-lipstik.jpg', quality: 86 }); await waitIdle(p);
  const d2 = await p.evaluate(() => ({ lip: M.done.lip, saved: JSON.parse(localStorage.getItem('zila-makeup-v1')).done.lip }));
  await p.evaluate(() => ZPopup.tutup());
  ok('D2 lipstick "pakai": applied in the popup, the vanity look "lip" is on and saved (same store as the vanity)', d2.lip && d2.saved, d2);
  // cat treat: not offered away from Oyen, offered next to him
  const far = await p.evaluate(() => { P.x = 500; P.y = 800; return ZAksi.daftar(ZTas.tas(i => i.type === 'alat.camilan-oyen')[0]).map(a => a.id); });
  await p.evaluate(() => { P.x = 948; P.y = 640; P.dir = 'up'; }); await frames(p, 4);
  const near = await p.evaluate(() => ({ ctx: ZAksi.konteks().dekat, acts: ZAksi.daftar(ZTas.tas(i => i.type === 'alat.camilan-oyen')[0]).map(a => a.id) }));
  await p.evaluate(() => ZAksi.jalankan(ZTas.tas(i => i.type === 'alat.camilan-oyen')[0], 'berikan')); await frames(p, 3);
  await p.evaluate(() => ZPopup.el.querySelector('[data-act="kasih"]').click()); await p.waitForTimeout(1350);
  await p.screenshot({ path: OUT + 'd-oyen.jpg', quality: 86 }); await waitIdle(p);
  const d3 = await p.evaluate(() => ({ qty: ZTas.tas(i => i.type === 'alat.camilan-oyen')[0].qty, meong: ZSuara.log.includes('meong') }));
  await p.evaluate(() => ZPopup.tutup());
  ok('D3 cat treat: "Kasih ke Oyen" only next to Oyen; the treat goes to him (old 2-frame cat art), one less (3 -> 2), meow', !far.includes('berikan') && near.acts.includes('berikan') && d3.qty === 2 && d3.meong, { far, near, d3 });
  await p.evaluate(() => { ZAksi.jalankan(ZTas.tas(i => i.type === 'bunga.buket-mawar')[0], 'cium'); }); await frames(p, 3);
  await p.evaluate(() => ZPopup.el.querySelector('[data-act="cium"]').click()); await p.waitForTimeout(900);
  await p.screenshot({ path: OUT + 'd-bunga.jpg', quality: 86 }); await waitIdle(p); await p.evaluate(() => ZPopup.tutup());
  ok('D4 flowers: "Cium wanginya" plays and closes cleanly', !(await p.evaluate(() => ZPopup.isOpen || vBusy())));
  const sfxLog = await p.evaluate(() => ZSuara.log);                // before the reloads of E

  // ------------------------------------------------------------- E. placement
  await p.evaluate(() => { P.x = 1030; P.y = 830; P.dir = 'up'; }); await frames(p, 3);
  const e0 = await p.evaluate(() => {
    const ctx = ZAksi.konteks(), pol = ZTas.tas(i => i.type === 'kenangan.polaroid')[0], bq = ZTas.tas(i => i.type === 'bunga.buket-mawar')[0], cup = ZTas.tas(i => ZItem.kat(i) === 'sampah')[0];
    const acts = ZAksi.daftar(pol, ctx).map(a => a.id);
    ZAksi.jalankan(pol, 'letakkan', ctx); ZAksi.jalankan(bq, 'letakkan', ctx); if (cup) ZAksi.jalankan(cup, 'letakkan', ctx);
    return { surface: ctx.permukaan && ctx.permukaan.id, acts, on: ZTempat.isi('meja-teh', 'room').map(i => i.uid), total: ZTas.list().length };
  });
  await frames(p, 3);
  await p.screenshot({ path: OUT + 'e-meja-teh.jpg', quality: 86, clip: { x: 0, y: 0, width: 1280, height: 800 } });
  await travel(p, 'mixue'); await travel(p, 'room'); await reload(p);
  const e1 = await p.evaluate(() => ({ on: ZTempat.isi('meja-teh', 'room').map(i => i.uid), total: ZTas.list().length, cek: ZTas.cek() }));
  const e2 = await p.evaluate(() => { const i = ZTempat.isi('meja-teh', 'room')[0]; const acts = ZAksi.daftar(i).map(a => a.id); ZAksi.jalankan(i, 'ambil'); return { acts, on: ZTempat.isi('meja-teh', 'room').length, bag: i.at.w }; });
  ok('E1 placement: "Letakkan" offered at the tea table; polaroid, flowers, an empty cup stand there (drawn in the room); after Mixue and back and a reload: same uids, same place, nothing lost or doubled',
    e0.surface === 'meja-teh' && e0.acts.includes('letakkan') && e0.on.length >= 2 && JSON.stringify(e1.on) === JSON.stringify(e0.on) && e1.total === e0.total && e1.cek.length === 0, { e0, e1 });
  ok('E2 pick up again: "Ambil kembali" -> back in the bag, one less on the table', e2.acts[0] === 'ambil' && e2.bag === 'tas' && e2.on === e0.on.length - 1, e2);

  // ------------------------------------------------------------- F. popup engine
  const f0 = await p.evaluate(async () => {
    const u = ZTas.buat('mixue.lemonade', { size: 'M' }); ZAksi.jalankan(u, 'minum');
    const x0 = P.x; keys.ArrowRight = true; await new Promise(r => setTimeout(r, 400)); keys.ArrowRight = false;
    const moved = Math.abs(P.x - x0); ZPopup.tutup(); return { moved, busy: vBusy() };
  });
  await p.evaluate(() => ZAksi.jalankan(ZTas.tas(i => i.type === 'mixue.lemonade')[0], 'minum')); await frames(p, 2);
  const x1 = await p.evaluate(() => P.x); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(400); await p.keyboard.up('ArrowRight');
  const keyMoved = Math.abs(await p.evaluate(() => P.x) - x1); await p.keyboard.press('Escape'); await frames(p, 2);
  ok('F1 input locked while a popup is open: held arrow keys do not move Zila; Esc closes it, the map is free again', f0.moved === 0 && keyMoved === 0 && !(await p.evaluate(() => vBusy())), { f0, keyMoved });
  const f1 = await p.evaluate(async () => {
    const s0 = Object.assign({}, ZPopup.stats), nodes0 = document.querySelectorAll('*').length, it = ZTas.tas(i => i.type === 'mixue.lemonade')[0];
    for (let k = 0; k < 30; k++) { ZAksi.jalankan(it, 'minum'); await new Promise(r => requestAnimationFrame(r)); if (k % 3 === 0) ZKonsumsi.langkah(); await new Promise(r => setTimeout(r, 30)); k % 2 ? ZPopup.tutup() : document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
    await new Promise(r => setTimeout(r, 200));
    const fr = ZPopup.stats.frames; await new Promise(r => setTimeout(r, 300));
    return { opened: ZPopup.stats.opened - s0.opened, closed: ZPopup.stats.closed - s0.closed, nodes: document.querySelectorAll('*').length - nodes0, rafAfter: ZPopup.stats.frames - fr, busy: vBusy(),
      lemonade: ZTas.list(i => i.type === 'mixue.lemonade').reduce((a, i) => a + i.qty, 0), lvl: ZTas.list(i => i.type === 'mixue.lemonade').map(i => i.level), cek: ZTas.cek() };
  });
  ok('F2 30 open / step / close cycles (✕ and Esc): opened = closed, no DOM growth, the render loop stops after close, vBusy false, the lemonade is still one item (no loss / duplicate)',
    f1.opened === 30 && f1.closed === 30 && f1.nodes <= 2 && f1.rafAfter === 0 && !f1.busy && f1.lemonade === 1 && f1.cek.length === 0, f1);
  // outfit change: the close-up follows the outfit
  const shots = {};
  for (const o of ['original', 'black']) {
    await p.evaluate(o => { L.outfit = o; ZAksi.jalankan(ZTas.tas(i => i.type === 'mixue.lemonade')[0], 'minum'); }, o); await p.waitForTimeout(500);
    shots[o] = await p.evaluate(() => { const c = ZPopup.el.querySelector('canvas'), g = c.getContext('2d'); const d = g.getImageData(c.width * 0.5 | 0, c.height * 0.8 | 0, 4, 4).data; return [d[0], d[1], d[2]]; });
    await p.screenshot({ path: OUT + 'f-outfit-' + o + '.jpg', quality: 86 }); await p.evaluate(() => ZPopup.tutup());
  }
  await p.evaluate(() => { L.outfit = 'original'; });
  ok('F3 the close-up uses the outfit she wears (pink dress vs black tank top: different torso colour at the same stage point)', shots.original.join() !== shots.black.join(), shots);
  const f4 = sfxLog.concat(await p.evaluate(() => ZSuara.log));
  ok('F4 audio cues fired by the timelines (straw, glass, unwrap, paper, makeup, meow, into the bag)', ['sedot', 'gelas', 'buka', 'kertas', 'makeup', 'meong', 'masuk'].every(x => f4.includes(x)), [...new Set(f4)]);
  ok('F5 no page errors / 404s on desktop', p.errs.length === 0, p.errs.slice(0, 5));
  report.desktopErrs = p.errs;

  // ------------------------------------------------------------- G0. bag title contrast on every map (room + Mixue)
  const g0 = {};
  for (const map of ['mixue', 'room']) {
    await travel(p, map); await p.evaluate(() => vEnd()); await p.waitForTimeout(300);
    await p.evaluate(() => ZTasUI.buka()); await p.waitForTimeout(400);
    g0[map] = await p.evaluate(() => {
      const rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(Number), lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
      const t = ZTasUI.el.querySelector('.zuTitle'), card = ZTasUI.el.querySelector('.tasCard'), fg = rgb(getComputedStyle(t).color);
      const stops = (getComputedStyle(card).backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(rgb);
      return { color: getComputedStyle(t).color, min: +Math.min(...stops.map(b => ratio(fg, b))).toFixed(2), stops: stops.length };
    });
    await p.evaluate(() => ZTasUI.tutup()); await p.waitForTimeout(200);
  }
  ok('G0 bag title "Tas Zila" readable on the cream card on every map: contrast >= 4.5:1 in Mixue and in the bedroom', g0.mixue.stops >= 2 && g0.mixue.min >= 4.5 && g0.room.min >= 4.5, g0);
  // ------------------------------------------------------------- G. inventory UI (desktop + A05 emulation)
  const ui = {};
  for (const [tag, vp, mobile] of [['desktop', { width: 1280, height: 800 }, false], ['a05-portrait', { width: 360, height: 800 }, true], ['a05-landscape', { width: 800, height: 360 }, true]]) {
    const q = tag === 'desktop' ? p : await page(browser, srv, { vp, mobile });
    if (tag !== 'desktop') await q.evaluate(() => { ZTas.buat('mixue.brown-sugar-pearl', { size: 'L', level: 0.4, src: { map: 'mixue', ticket: 'A-07' } }); ZTas.buat('mixue.oreo-sundae', { size: 'M', level: 0 }); });
    await q.evaluate(() => vEnd()); await q.waitForTimeout(450);
    const btn = await q.evaluate(() => { const r = ZTasUI.btn.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { r: [r.x, r.y, r.width, r.height].map(Math.round), top: hit === ZTasUI.btn || ZTasUI.btn.contains(hit), vis: !ZTasUI.btn.classList.contains('hide') }; });
    if (mobile) await q.tap('#tasBtn'); else await q.click('#tasBtn');
    await q.waitForTimeout(600);
    await q.screenshot({ path: OUT + 'g-tas-' + tag + '.jpg', quality: 86 });
    const m = await q.evaluate(() => {
      const card = ZTasUI.el.querySelector('.tasCard').getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
      const small = [...ZTasUI.el.querySelectorAll('button')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 36).map(b => b.className + ':' + Math.round(b.getBoundingClientRect().height));
      return { fits: card.left >= -1 && card.top >= -1 && card.right <= vw + 1 && card.bottom <= vh + 1, hscroll: document.documentElement.scrollWidth > vw, small, n: ZTasUI.el.querySelectorAll('.tasItem').length, acts: [...ZTasUI.el.querySelectorAll('.tasActs button')].map(b => b.dataset.act) };
    });
    // category filter + an item with state
    await q.evaluate(() => ZTasUI.el.querySelector('.tasCats [data-cat="minuman"]')?.click()); await frames(q, 2);
    const flt = await q.evaluate(() => [...ZTasUI.el.querySelectorAll('.tasGrid .tasItem')].map(b => ZItem.kat(ZTas.cari(b.dataset.uid))));
    await q.screenshot({ path: OUT + 'g-tas-' + tag + '-minuman.jpg', quality: 86 });
    await q.evaluate(() => ZTasUI.tutup());
    ui[tag] = { btn, ...m, flt, errs: q.errs };
    ok('G ' + tag + ': bag button visible and tappable; panel fits the screen, no horizontal scroll, touch targets >= 36 px, category filter shows only that category',
      btn.vis && btn.top && m.fits && !m.hscroll && m.small.length === 0 && m.n > 0 && flt.length > 0 && flt.every(k => k === 'minuman') && q.errs.length === 0, ui[tag]);
    if (tag !== 'desktop') {
      // the drink popup on the phone
      await q.evaluate(() => ZAksi.jalankan(ZTas.tas(i => i.type === 'mixue.brown-sugar-pearl')[0], 'minum')); await q.waitForTimeout(500);
      const pm = await q.evaluate(() => { const c = ZPopup.el.querySelector('.zpCard').getBoundingClientRect(), b = [...ZPopup.el.querySelectorAll('.zpActs button')].map(x => Math.round(x.getBoundingClientRect().height)); return { fits: c.left >= -1 && c.top >= -1 && c.right <= innerWidth + 1 && c.bottom <= innerHeight + 1, b }; });
      await q.screenshot({ path: OUT + 'g-popup-' + tag + '.jpg', quality: 86 });
      ok('G ' + tag + ': drink popup fits, buttons >= 40 px', pm.fits && pm.b.every(h => h >= 40), pm);
      // performance (CPU x4 like the P1.3 A05 runs)
      const cdp = await q.ctx.newCDPSession(q); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const fps = await q.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : r(n / 3); }; requestAnimationFrame(f); }));
      await q.evaluate(() => ZPopup.tutup());
      const fpsRoom = await q.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : r(n / 3); }; requestAnimationFrame(f); }));
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      report['fps-' + tag] = { popup: +fps.toFixed(1), room: +fpsRoom.toFixed(1) };
      await q.ctx.close();
    }
  }
  report.ui = ui;
  // ------------------------------------------------------------- H. performance desktop
  await p.evaluate(() => { const s = ['meja-teh', 'meja-belajar', 'meja-rias']; for (let k = 0; k < 10; k++) { const i = ZTas.buat('kenangan.polaroid'); ZTempat.taruh(i, s[k % 3], 'room'); } });
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : r(n / 3); }; requestAnimationFrame(f); }));
  await p.evaluate(() => ZAksi.jalankan(ZTas.tas(i => i.type === 'mixue.lemonade')[0], 'minum'));
  const fpsPop = await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : r(n / 3); }; requestAnimationFrame(f); }));
  const heap = await p.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e5) / 10 : null);
  await p.evaluate(() => ZPopup.tutup());
  await p.screenshot({ path: OUT + 'h-kamar-barang.jpg', quality: 86 });
  report.fpsDesktop = { room10placed: +fps.toFixed(1), popup: +fpsPop.toFixed(1), heapMB: heap };
  ok('H performance: desktop room with 10+ placed items and with the popup open >= 55 fps; A05 emulation (CPU x4) room / popup measured', fps >= 55 && fpsPop >= 55, report);

  // ------------------------------------------------------------- Q. owner rule Q: what PLAYERS see (no ?seni=)
  // no reviewed art yet -> no popup, no stand-in drawing; every verb still works in its short form
  const pl = await page(browser, srv, { seni: null });
  await pl.evaluate(() => { window.__bust = 0; const b = ZDekat.bust; ZDekat.bust = function () { window.__bust++; return b.apply(this, arguments); }; });
  await travel(pl, 'mixue'); await travel(pl, 'room');
  const q0 = await pl.evaluate(() => { const t = ZTas.buat('mixue.brown-sugar-pearl', { size: 'L', src: { map: 'mixue', ticket: 'A-07' } }); return { mode: ZSeni.mode, scenes: ['konsumsi-sedotan', 'konsumsi-jilat', 'konsumsi-sendok', 'buka-kado', 'makeup-lipstik', 'kucing-camilan', 'bunga-cium'].map(id => ZSeni.boleh(id)), uid: t.uid }; });
  // through the real bag UI
  await pl.click('#tasBtn'); await pl.waitForTimeout(400);
  await pl.evaluate(u => ZTasUI.el.querySelector('.tasItem[data-uid="' + u + '"]').click(), q0.uid); await frames(pl, 2);
  await pl.evaluate(() => ZTasUI.el.querySelector('.tasActs [data-act="minum"]').click()); await frames(pl, 4);
  const q1 = await pl.evaluate(u => { const i = ZTas.cari(u); return { lvl: i.level, at: i.at.w, popup: ZPopup.isOpen, opened: ZPopup.stats.opened, dialog: dialog && dialog[0], sfx: ZSuara.log.slice(-3) }; }, q0.uid);
  await pl.screenshot({ path: OUT + 'q-pemain-minum.jpg', quality: 86 });
  while (await pl.evaluate(() => !!dialog)) { await pl.keyboard.press('KeyE'); await frames(pl, 2); }
  ok('Q1 player mode: no scene has reviewed art yet, so the drink runs in the short form: one sip (100 -> 80 %), a line in the dialog bar, the straw sound, back in the bag; no popup opens',
    q0.mode === 'pemain' && q0.scenes.every(b => !b) && Math.abs(q1.lvl - 0.8) < 1e-6 && q1.at === 'tas' && !q1.popup && q1.opened === 0 && /sisa 80%/.test(q1.dialog || '') && q1.sfx.includes('sedot'), { q0, q1 });
  const q2 = await pl.evaluate(() => {
    const say = () => { const d = dialog && dialog[0]; dialog = null; di = 0; return d; }, r = {};
    const gift = ZTas.tas(i => i.type === 'hadiah.kado-kecil')[0]; r.gift = ZAksi.jalankan(gift, 'buka'); r.giftCond = ZTas.cari(gift.uid).cond; r.clip = ZTas.tas(i => i.type === 'koleksi.jepit-pita').length; r.l1 = say();
    M.done.lip = false; r.lip = ZAksi.jalankan(ZTas.tas(i => i.type === 'makeup.lipstik')[0], 'pakai'); r.lipOn = M.done.lip; r.l2 = say();
    P.x = 948; P.y = 640; return r; });
  await frames(pl, 4);
  const q3 = await pl.evaluate(() => {
    const say = () => { const d = dialog && dialog[0]; dialog = null; di = 0; return d; }, t = ZTas.tas(i => i.type === 'alat.camilan-oyen')[0], n = t.qty, r = {};
    r.cat = ZAksi.jalankan(t, 'berikan'); r.qty = [n, (ZTas.cari(t.uid) || { qty: 0 }).qty]; r.l3 = say();
    r.flower = ZAksi.jalankan(ZTas.tas(i => i.type === 'bunga.buket-mawar')[0], 'cium'); r.l4 = say();
    return Object.assign(r, { opened: ZPopup.stats.opened, bust: window.__bust, busy: vBusy() }); });
  ok('Q2 player mode: gift opens (clip added), lipstick saved, Oyen gets a treat (one less), flowers smell: same state changes in the short form, still no popup and the stand-in close-up is never drawn',
    q2.gift && q2.giftCond === 'dibuka' && q2.clip === 1 && q2.lip && q2.lipOn && q3.cat && q3.qty[1] === q3.qty[0] - 1 && q3.flower && q3.opened === 0 && q3.bust === 0 && !q3.busy && [q2.l1, q2.l2, q3.l3, q3.l4].every(Boolean), { q2, q3 });
  // the Mixue table in player mode (P1.3 adapter): one spoonful in the short form, the cup back on the table, a line on the sheet
  const q4 = await pl.evaluate(() => { const it = ZTas.buat('mixue.oreo-sundae', { size: 'M' }); let put = null; const ok = ZMixueToko.makan.open(it, { onPut: (x, info) => { put = info; if (info) info.shown = true; } }); return { ok, lvl: it.level, put, popup: ZPopup.isOpen, opened: ZPopup.stats.opened }; });
  ok('Q3 player mode at a shop table: the P1.3 consume adapter runs the short form (one spoonful, onPut with the line), no popup', q4.ok && Math.abs(q4.lvl - 0.8) < 1e-6 && q4.put && q4.put.ringkas && /sisa 80%/.test(q4.put.line) && !q4.popup && q4.opened === 0, q4);
  report.pemainErrs = pl.errs;
  ok('Q4 player mode: no page errors / 404s', pl.errs.length === 0, pl.errs.slice(0, 3));
  await pl.ctx.close();

  // reviewed art plays, frame by frame, with the item layer and the finger layer over it (fixture manifest, test only)
  const D = 'assets/kamar/', fx = { approved: false, scenes: { 'konsumsi-sedotan': { status: 'lolos', approved: true, kanvas: [480, 360], fps: 12, item: 'layer', itemUkuran: 120,
    fase: { angkat: [0, 525], minum: [525, 1510], turun: [1510, 2100] },
    outfits: { original: { dir: D, frames: { idle: ['makeup-blush.webp'], angkat: ['makeup-brush.webp', 'makeup-brush.webp'], minum: ['makeup-concealer.webp', 'makeup-concealer.webp'], turun: ['makeup-cushion.webp'] },
      jari: { angkat: ['makeup-liner.webp', 'makeup-liner.webp'], minum: ['makeup-liner.webp', 'makeup-liner.webp'], turun: ['makeup-liner.webp'] },
      tangan: { angkat: [[200, 250], [210, 200]], minum: [[220, 140], [220, 140]], turun: [[200, 250]] } } } },
    'buka-kado': { status: 'review', kanvas: [480, 360], fps: 12, item: 'dalam-frame', fase: { buka: [0, 2600] }, outfits: { original: { dir: D, frames: { idle: ['makeup-blush.webp'], buka: ['makeup-powder.webp'] } } } } } };
  const fr = {};
  for (const mode of [null, 'review']) {
    const f = await page(browser, srv, { seni: mode, manifest: fx });
    await f.evaluate(() => { window.__bust = 0; const b = ZDekat.bust; ZDekat.bust = function () { window.__bust++; return b.apply(this, arguments); };
      window.__drawn = []; const d = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (im) { if (!window.__inItem && this.canvas.closest && this.canvas.closest('#zpPopup') && im && im.src) window.__drawn.push(im.src.split('/').pop()); return d.apply(this, arguments); };
      const gi = ZItem.gambar; ZItem.gambar = function () { if (ZPopup.isOpen) window.__drawn.push('ITEM'); window.__inItem = true; try { return gi.apply(this, arguments); } finally { window.__inItem = false; } }; });   // the item layer's own pictures (product / stage art) count as ITEM
    await f.waitForFunction(() => ZSeni.manifest && ZSeni.manifest.scenes, null, { timeout: 5000 });
    const r = await f.evaluate(() => ({ sedotan: ZSeni.boleh('konsumsi-sedotan'), kado: ZSeni.boleh('buka-kado') }));
    const t = await f.evaluate(() => ZTas.buat('mixue.lemonade', { size: 'M' }).uid);
    await f.evaluate(u => ZAksi.jalankan(ZTas.cari(u), 'minum'), t); await f.waitForTimeout(400);
    await f.evaluate(() => { window.__drawn.length = 0; ZKonsumsi.langkah(); }); await f.waitForTimeout(2300);
    r.seq = await f.evaluate(() => { const s = []; for (const x of window.__drawn) if (s[s.length - 1] !== x) s.push(x); return s; });
    r.lvl = await f.evaluate(u => ZTas.cari(u).level, t); r.bust = await f.evaluate(() => window.__bust);
    if (!mode) await f.screenshot({ path: OUT + 'q-pemutar-frame.jpg', quality: 86 });
    await f.evaluate(() => ZPopup.tutup());
    // outfit she wears without delivered frames: never shown in another outfit -> short form
    r.black = await f.evaluate(u => { L.outfit = 'black'; const o = ZPopup.stats.opened; ZAksi.jalankan(ZTas.cari(u) || ZTas.buat('mixue.lemonade', { size: 'M' }), 'minum'); const out = { boleh: ZSeni.boleh('konsumsi-sedotan'), popup: ZPopup.isOpen, opened: ZPopup.stats.opened - o }; L.outfit = 'original'; dialog = null; return out; }, t);
    r.errs = f.errs; fr[mode || 'pemain'] = r; await f.ctx.close();
  }
  const sq = fr.pemain.seq.join(' ');
  ok('Q5 reviewed and owner-approved scene (status "lolos", approved true) plays for players frame by frame: idle -> angkat -> minum -> turun, the engine draws the item layer at the hand anchor and the finger layer over it, the level drops; the stand-in is never drawn',
    fr.pemain.sedotan && /makeup-brush\.webp ITEM makeup-liner\.webp/.test(sq) && /makeup-concealer\.webp ITEM makeup-liner\.webp/.test(sq) && /makeup-cushion\.webp/.test(sq) && sq.indexOf('makeup-brush') < sq.indexOf('makeup-concealer') && sq.indexOf('makeup-concealer') < sq.indexOf('makeup-cushion') && Math.abs(fr.pemain.lvl - 0.8) < 1e-6 && fr.pemain.bust === 0 && !fr.pemain.errs.length, fr.pemain);
  ok('Q6 a delivery under review (status "review") is hidden from players and plays only in ?seni=review; an outfit without delivered frames gets the short form, never another outfit',
    !fr.pemain.kado && fr.review.kado && fr.review.sedotan && !fr.pemain.black.boleh && !fr.pemain.black.popup && fr.pemain.black.opened === 0, { pemain: { kado: fr.pemain.kado, black: fr.pemain.black }, review: { kado: fr.review.kado } });

  fs.writeFileSync(OUT + 'hasil-uji-inventory.json', JSON.stringify({ when: new Date().toISOString(), note: 'A05 = Chromium emulation (360x800 / 800x360, touch, Android UA, CPU x4). Not a physical phone.', results, report }, null, 1));
  const fail = results.filter(r => !r.pass).length;
  console.log('\n' + (results.length - fail) + '/' + results.length + ' passed');
  await browser.close(); srv.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
