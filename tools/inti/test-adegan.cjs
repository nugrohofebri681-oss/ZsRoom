#!/usr/bin/env node
// P1.4 R — ZAdegan, the universal Oyen-style popup with whole frames. Real game page, Playwright Chromium.
//   node tools/inti/test-adegan.cjs            evidence -> docs/p1_4/adegan/
// Checks:
//   R1 player mode: the sample is still under review -> the drink keeps the short form, the Oyen shell stays closed
//   R2 ?seni=review: Brown Sugar Pearl L opens the neutral cup (minum-sedotan-gelas) in the Oyen popup itself (#lBubble, .lAnimation stage, one <img>),
//      idle frame, title / line / buttons; the main action is the first (pink) button
//   R3 one sip plays the 20 whole frames in order (no layer, no item drawn by the engine), buttons locked meanwhile,
//      level 100 -> 80 % at the cue, back to idle, buttons back
//   R4 closing before the cue changes nothing; closing after it keeps exactly one step; the item goes back to the bag
//   R5 one art pack serves several items through config: the neutral cup (minum-sedotan-gelas, Codex #121) plays for
//      Brown Sugar Pearl M and Lemonade L; an outfit without frames (maroon) gets the short form
//   R12 every straw drink of the catalog, every size, opens the same neutral cup, the title keeps name + size; a cone
//      (no reviewed art yet) keeps the short form
//   R13 kamar, through the real bag UI: drink to empty (5 sips), "Selesai" -> the empty cup is kept, no "Minum" left,
//      no duplicate item, nothing left 'pakai'
//   R14 save / load: a half-drunk cup keeps its level after a reload; a page closed with the popup open gives the cup
//      back to the bag at the level it had
//   R15 map change: the game is busy (vBusy) while the popup is open; sip in the room, go to Mixue, continue from the bag there,
//      come back: one item, its level carried across (at Mixue it may be put on the table)
//   R17-R20 Batch P completion: natural repeats, gift content, seated pose, portraits, dialog face
//   R21 K1 without art: treat jar (feeding never dead-ends), desk-mess remark, explicit faces, once-a-day greeting, 256 px portraits
//   R16 the kamar verbs (buka kado, lipstik, camilan Oyen, cium buket) play in ZAdegan as soon as their Codex art is in
//      review (fixture scenes built from the drink frames, test only): the item changes at the frame the art marks
//   R6 the Oyen popup is untouched: before and after a scene it still opens with its two cat frames and its buttons
//   R7 the same popup on another map (Mixue)
//   R8 reduced motion: one still frame per action, no frame cycling
//   R10 owner gate: a scene Claude passed ('lolos') stays hidden from players until the owner sets "approved": true
//   R11 visual stages + heart: a cone scene with "idle@<stage>" / "gigit@<stage>" clips (test fixture) follows the item
//      stage (penuh -> sebagian -> hampir -> habis), the action clip matches the stage it starts from, the heart floats
//   R9 no page errors / 404s; Zila lock untouched (run separately: python3 tools/zila-v2/zila_lock.py --check)
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/p1_4/adegan/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, process.env.FULL ? 4000 : 300) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
async function page(browser, srv, { vp = { width: 1280, height: 800 }, mobile = false, seni = 'review', reduce = false, video = false, fixture = null } = {}) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA, deviceScaleFactor: 2 } : {}),
    ...(reduce ? { reducedMotion: 'reduce' } : {}), ...(video ? { recordVideo: { dir: OUT + 'tmp-video/', size: vp } } : {}) });
  // test fixture only (never committed as art): extra scenes merged into the real manifest
  if (fixture) await ctx.route('**/assets/popup/manifest.json', async r => { const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/popup/manifest.json'))); Object.assign(m.scenes, fixture(m)); r.fulfill({ json: m }); });
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = [];
  // Only Date is fixed (timers and performance.now run normally), so day/night lines do not depend on when the suite runs. Override: ZS_TEST_DATE=2026-12-07T21:00:00
  await p.clock.setFixedTime(new Date(process.env.ZS_TEST_DATE || '2026-12-07T10:00:00'));
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  await p.goto(srv.url + 'index.html' + (seni ? '?seni=' + seni : '')); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof ZTasUI === 'object' && ZV2.manifest && typeof ZAdegan === 'object' && typeof chooseTravel === 'function', null, { timeout: 30000 });
  await p.evaluate(() => ZSeni.ready); await p.waitForTimeout(900);
  return p;
}
const openDrink = (p, o = {}) => p.evaluate(async o => {
  if (o.outfit) L.outfit = o.outfit;
  const i = ZTas.buat(o.type || 'mixue.brown-sugar-pearl', { size: o.size || 'L' });
  window.__put = null; const r = ZKonsumsi.buka(i, { onTaruh: (it, info) => { window.__put = { uid: it.uid, info: info || null }; } });
  await new Promise(r => setTimeout(r, 500));
  return { r, uid: i.uid, scene: ZKonsumsi.adegan, open: ZAdegan.isOpen, lvl: i.level, shell: !document.getElementById('lBubble').hidden, ringkas: !!(window.__put && window.__put.info && window.__put.info.ringkas) };
}, o);
const idle = p => p.waitForFunction(() => !ZAdegan.api || !ZAdegan.api.sibuk, null, { timeout: 8000 });

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch();
  // ------------------------------------------------------------- R1 player mode
  let p = await page(browser, srv, { seni: null });
  const r1 = await openDrink(p);
  ok('R1 player mode: scene status "review" -> short form (one sip 100 -> 80 %, back to the bag), the Oyen shell stays closed',
    r1.r && !r1.scene && !r1.open && !r1.shell && Math.abs(r1.lvl - 0.8) < 1e-6 && r1.ringkas, r1);
  const e1 = p.errs.slice(); await p.ctx.close();

  // ------------------------------------------------------------- R2-R4 review mode, desktop (with video)
  p = await page(browser, srv, { video: true });
  const r2 = await openDrink(p);
  const dom = await p.evaluate(() => ({ inShell: !!document.querySelector('#lBubble .lAnimation.zaStage img.lFrame'), imgs: document.querySelectorAll('#lContent img').length,
    canvas: document.querySelectorAll('#lContent canvas').length, src: document.querySelector('#lContent img').getAttribute('src'), title: lTitle.textContent, line: lSpeech.textContent,
    btns: [...document.querySelectorAll('#lChoices button')].map(b => b.textContent), first: getComputedStyle(document.querySelector('#lChoices button')).backgroundImage.slice(0, 40), popupP14: typeof ZPopup === 'object' && ZPopup.isOpen }));
  ok('R2 ?seni=review: Brown Sugar Pearl L opens the neutral cup in the Oyen popup (#lBubble .lAnimation, one <img>, no canvas), idle frame, title + line, "Minum" first',
    r2.open && r2.scene === 'minum-sedotan-gelas' && dom.inShell && dom.imgs === 1 && dom.canvas === 0 && /idle-00\.webp$/.test(dom.src) && /Brown Sugar Pearl Milk Tea · L/.test(dom.title) && dom.line && dom.btns[0] === 'Minum' && /Simpan dulu · sisa 100%/.test(dom.btns[1]) && !dom.popupP14, dom);
  await p.screenshot({ path: OUT + 'desktop-idle.jpg', quality: 85 });
  // sample the playback: which frame is on screen, every few ms
  const r3 = await p.evaluate(async () => {
    const img = document.querySelector('#lContent img'), seen = [], locked = [], t0 = performance.now(); let lvlAt = null; const i = ZKonsumsi.item;
    ZKonsumsi.langkah();
    await new Promise(res => { const f = () => { const t = performance.now() - t0; const s = img.getAttribute('src').split('/').pop(); if (seen[seen.length - 1] !== s) seen.push(s);
      locked.push([...document.querySelectorAll('#lChoices button')].every(b => b.disabled)); if (lvlAt == null && i.level < 1) lvlAt = Math.round(t);
      if (t < 2400) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    return { seen, lockedDuring: locked.slice(2, 100).every(Boolean), lvl: i.level, lvlAt, after: [...document.querySelectorAll('#lChoices button')].map(b => b.textContent + (b.disabled ? '(x)' : '')) };
  });
  const order = r3.seen.filter(s => /^minum-/.test(s)).map(s => +s.slice(6, 8));
  ok('R3 one sip: whole frames minum-00..19 in order (no frame skipped at 60 fps), buttons locked, level 100 -> 80 % at ~1300 ms, back to idle and buttons back',
    order.length === 20 && order.every((v, k) => v === k) && r3.seen[r3.seen.length - 1] === 'idle-00.webp' && r3.lockedDuring && Math.abs(r3.lvl - 0.8) < 1e-6 && r3.lvlAt > 1250 && r3.lvlAt < 1400 && /sisa 80%/.test(r3.after.join()) && !r3.after.join().includes('(x)'),
    { order: order.join(','), lvlAt: r3.lvlAt, after: r3.after });
  // the frames at the key beats, as they stand on the stage (the frame is held on the <img> only for the screenshot)
  for (const [name, n] of [['angkat', 4], ['minum', 9], ['turun', 16]]) {
    await idle(p); await p.evaluate(n => { const i = document.querySelector('#lContent img'); i.dataset.hold = i.getAttribute('src'); i.src = i.dataset.hold.replace(/[^/]+$/, 'minum-' + String(n).padStart(2, '0') + '.webp'); }, n);
    await p.waitForTimeout(150); await p.locator('#lBubble .lBox').screenshot({ path: OUT + 'desktop-' + name + '.jpg', quality: 85 });
  }
  await p.evaluate(() => { const i = document.querySelector('#lContent img'); i.src = i.dataset.hold; });
  // R4 cancel before / after the cue
  const r4 = await p.evaluate(async () => {
    const i = ZKonsumsi.item, a = i.level; ZKonsumsi.langkah(); await new Promise(r => setTimeout(r, 500)); vEnd();
    const b = i.level, closed = !ZAdegan.isOpen && document.getElementById('lBubble').hidden, put = !!window.__put, inBag = !!ZTas.cari(i.uid);
    window.__put = null; ZKonsumsi.buka(i, { onTaruh: it => { window.__put = { uid: it.uid }; } }); await new Promise(r => setTimeout(r, 300));
    ZKonsumsi.langkah(); await new Promise(r => setTimeout(r, 1600)); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise(r => setTimeout(r, 100));
    return { a, b, c: i.level, closed, put, inBag, closed2: !ZAdegan.isOpen, busy: typeof vBusy === 'function' && vBusy() };
  });
  ok('R4 ✕ before the swallow cue changes nothing; Esc after it keeps exactly one step; the cup goes back to the bag, no lock left',
    Math.abs(r4.a - r4.b) < 1e-6 && Math.abs(r4.c - (r4.a - 0.2)) < 1e-6 && r4.closed && r4.put && r4.inBag && r4.closed2 && !r4.busy, r4);
  // R5 one pack for several items, through config; items it does not represent get the short form
  const r5m = await openDrink(p, { size: 'M' }); const r5mt = await p.evaluate(() => lTitle.textContent); await p.evaluate(() => vEnd());
  const r5l = await openDrink(p, { type: 'mixue.lemonade', size: 'L' }); const r5lt = await p.evaluate(() => lTitle.textContent); await p.evaluate(() => vEnd());
  const r5o = await openDrink(p, { outfit: 'maroon' }); await p.evaluate(() => { L.outfit = 'original'; dialog = null; });
  ok('R5 one neutral cup for every straw drink: Brown Sugar Pearl M and Lemonade L play the same pack (title keeps name + size); the maroon outfit (no frames) gets the short form, never borrowed frames',
    r5m.open && r5m.scene === 'minum-sedotan-gelas' && /· M$/.test(r5mt) && r5l.open && r5l.scene === 'minum-sedotan-gelas' && /Lemonade.*· L$/.test(r5lt) && !r5o.scene && !r5o.open && r5o.ringkas, { r5m: [r5m.scene, r5mt], r5l: [r5l.scene, r5lt], r5o });
  // R6 the Oyen popup itself
  // K1 plays oyen-elus in review mode; the original popup is what players (and other outfits) get: open it in player mode
  const oyen = () => p.evaluate(async () => { dialog = null; vEnd(); const m0 = ZSeni.mode; ZSeni.mode = 'pemain'; lOpen('cat'); ZSeni.mode = m0; await new Promise(r => setTimeout(r, 400));
    const c = document.getElementById('lContent'); const r = { open: !document.getElementById('lBubble').hidden, frames: [...c.querySelectorAll('img.lFrame')].map(i => i.getAttribute('src')), anim: getComputedStyle(c.querySelector('.frameB')).animationName,
      title: lTitle.textContent, btns: [...document.querySelectorAll('#lChoices button')].map(b => b.textContent), heart: !!c.querySelector('.lCatHeart'), scene: ZAdegan.isOpen };
    return r; });
  const o6 = await oyen();
  await p.locator('#lBubble .lBox').screenshot({ path: OUT + 'oyen-acuan.jpg', quality: 85 });
  await p.evaluate(() => vEnd());
  ok('R6 the Oyen popup is untouched after a scene ran in its shell: two cat frames, frameB animation, its own buttons (plus "Kasih camilan" while a treat is in the bag) and heart, no scene state',
    o6.open && o6.frames.length === 2 && /cat-0/.test(o6.frames[0]) && /cat-1/.test(o6.frames[1]) && o6.anim === 'lFrameB' && o6.btns.filter(b => !/^Kasih camilan/.test(b))[0] === 'Elus kepalanya' && o6.heart && !o6.scene, o6);
  const vid = p.video(); const e2 = p.errs.slice(); await p.ctx.close();
  try {   // the review video as MP4 (ffmpeg), the raw WebM is not kept
    const raw = await vid.path(); require('child_process').execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', OUT + 'desktop-review.mp4']);
    fs.rmSync(OUT + 'tmp-video', { recursive: true, force: true }); fs.rmSync(OUT + 'desktop-review.webm', { force: true });
  } catch (e) { console.log('video', e.message); }

  // ------------------------------------------------------------- R7 Mixue, A05 portrait + landscape
  p = await page(browser, srv, { vp: { width: 360, height: 800 }, mobile: true });
  await p.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); });
  await p.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 20000 }); await p.waitForTimeout(600);
  const r7 = await openDrink(p);
  await p.screenshot({ path: OUT + 'a05-portrait-idle.jpg', quality: 85 });
  await p.evaluate(() => ZKonsumsi.langkah()); await p.waitForTimeout(1000); await p.screenshot({ path: OUT + 'a05-portrait-minum.jpg', quality: 85 }); await idle(p);
  const fit = await p.evaluate(() => { const b = document.querySelector('#lBubble .lBox').getBoundingClientRect(), s = document.querySelector('#lContent .lAnimation').getBoundingClientRect();
    return { box: [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], stageH: Math.round(s.height), btnH: Math.min(...[...document.querySelectorAll('#lChoices button')].map(x => x.getBoundingClientRect().height)) }; });
  ok('R7 the same popup at Mixue on A05 portrait (360x800, emulated): opens, fits the screen, stage visible, buttons >= 40 px',
    r7.open && r7.scene && fit.box[0] >= 0 && fit.box[2] <= 360 && fit.box[1] >= 0 && fit.box[3] <= 800 && fit.stageH >= 150 && fit.btnH >= 40, { map: 'mixue', fit });
  await p.evaluate(() => vEnd()); await p.setViewportSize({ width: 800, height: 360 }); await p.waitForTimeout(400);
  await openDrink(p); await p.screenshot({ path: OUT + 'a05-landscape-idle.jpg', quality: 85 });
  const fitL = await p.evaluate(() => { const b = document.querySelector('#lBubble .lBox').getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), scroll: document.querySelector('#lBubble .lBox').scrollHeight > document.querySelector('#lBubble .lBox').clientHeight + 2 }; });
  ok('R7b A05 landscape 800x360 (emulated): the box stays on screen (the Oyen popup scrolls inside its box when short)', fitL.top >= 0 && fitL.bottom <= 360, fitL);
  const e3 = p.errs.slice(); await p.ctx.close();

  // ------------------------------------------------------------- R8 reduced motion
  p = await page(browser, srv, { reduce: true });
  await openDrink(p);
  const r8 = await p.evaluate(async () => { const img = document.querySelector('#lContent img'), seen = new Set(); ZKonsumsi.langkah(); const t0 = performance.now();
    await new Promise(res => { const f = () => { seen.add(img.getAttribute('src').split('/').pop()); if (performance.now() - t0 < 1200) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    return { seen: [...seen], lvl: ZKonsumsi.item.level }; });
  ok('R8 reduced motion: one still frame for the action (no cycling), the state still changes', r8.seen.filter(s => /^minum/.test(s)).length === 1 && Math.abs(r8.lvl - 0.8) < 1e-6, r8);
  const e4 = p.errs.slice(); await p.ctx.close();

  // ------------------------------------------------------------- R10 owner gate (fixture copies of the sample)
  const copy = (m, extra) => Object.assign(JSON.parse(JSON.stringify(m.scenes['minum-sedotan-gelas'])), extra);
  const gate = {};
  for (const appr of [false, true]) {
    p = await page(browser, srv, { seni: null, fixture: m => ({ 'minum-sedotan-gelas': copy(m, { status: 'lolos', approved: appr }) }) });
    gate[appr] = await openDrink(p); await p.ctx.close();
  }
  ok('R10 players: status "lolos" without the owner\'s approval -> short form; with "approved": true (owner only) -> the scene plays',
    !gate[false].open && gate[false].ringkas && gate[true].open && gate[true].scene === 'minum-sedotan-gelas', { tanpa: gate[false].open, dengan: gate[true].open });

  // ------------------------------------------------------------- R11 visual stages + heart (fixture: cone scene built from the sample frames)
  const fx = m => { const o = m.scenes['minum-sedotan-gelas'], d = o.outfits.original.dir, f = n => 'minum-' + String(n).padStart(2, '0') + '.webp';
    return { 'makan-cone': { status: 'review', item: 'dalam-frame', kanvas: o.kanvas, klip: { idle: { ms: 700, ulang: true }, 'idle@sebagian': { ms: 700, ulang: true }, 'idle@hampir': { ms: 700, ulang: true }, 'idle@habis': { ms: 700 }, gigit: { ms: 300 }, 'gigit@hampir': { ms: 300 } },
      outfits: { original: { dir: d, frames: { idle: [f(1), f(2)], 'idle@sebagian': [f(3), f(4)], 'idle@hampir': [f(5)], 'idle@habis': [f(6)], gigit: [f(10), f(11), f(12), f(13), f(14)], 'gigit@hampir': [f(15), f(16), f(17), f(18), f(19)] } } } } }; };
  p = await page(browser, srv, { fixture: fx });
  const r11 = await p.evaluate(async () => {
    const i = ZTas.buat('mixue.king-cone', {}), img = () => document.querySelector('#lContent img').getAttribute('src').split('/').pop(), log = [];
    ZKonsumsi.buka(i, {}); await new Promise(r => setTimeout(r, 500));
    const seen = async ms => { const s = new Set(), t0 = performance.now(); await new Promise(res => { const f = () => { s.add(img()); performance.now() - t0 < ms ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }); return [...s]; };
    log.push({ lvl: i.level, idle: await seen(1500) });
    for (let k = 0; k < 4; k++) {
      const h0 = ZAdegan.stats.hati || 0; ZKonsumsi.langkah(); const act = await seen(1600);
      await new Promise(r => setTimeout(r, 100)); log.push({ lvl: Math.round(i.level * 100), act: act.filter(x => /^minum-1/.test(x)), idle: await seen(800), hati: (ZAdegan.stats.hati || 0) - h0, pet: document.getElementById('lContent').classList.contains('lPet') });
      if (!ZKonsumsi.isOpen) break;
    }
    return { scene: ZKonsumsi.adegan || 'closed', log };
  });
  const L11 = r11.log, has = (a, xs) => xs.every(x => a.includes(x));
  ok('R11 cone: idle follows the stage (penuh -> sebagian -> hampir -> habis), the bite clip of the stage it starts from ("gigit@hampir" once the cone is small; Zila bites her ice cream, Policy R), a heart per bite (Oyen .lPet)',
    has(L11[0].idle, ['minum-01.webp', 'minum-02.webp']) && L11[1].lvl === 75 && has(L11[1].idle, ['minum-03.webp', 'minum-04.webp']) && has(L11[1].act, ['minum-10.webp', 'minum-14.webp']) &&
    L11[2].lvl === 50 && has(L11[2].idle, ['minum-03.webp']) && L11[3].lvl === 25 && has(L11[3].idle, ['minum-05.webp']) && has(L11[3].act, ['minum-10.webp']) &&
    L11[4].lvl === 0 && has(L11[4].act, ['minum-15.webp', 'minum-19.webp']) && L11.slice(1).every(x => x.hati === 1 && x.pet), L11);
  await p.locator('#lBubble .lBox').screenshot({ path: OUT + 'r11-tahap-habis.jpg', quality: 80 }).catch(() => {});
  const e5 = p.errs.slice(); await p.ctx.close();

  // ------------------------------------------------------------- R12 every straw drink, every size
  p = await page(browser, srv);
  const r12 = await p.evaluate(async () => {
    const out = [], sleep = ms => new Promise(r => setTimeout(r, ms));
    for (const pr of MIXUE_KATALOG.products) {
      const form = pr.form, sizes = pr.sizes ? pr.sizes.map(x => x.id) : [null];
      if (form !== 'tall' && form !== 'shake' && pr.id !== 'king-cone') continue;
      for (const size of sizes) {
        const i = ZTas.buat('mixue.' + pr.id, size ? { size } : {}); ZTas.pindah(i, { w: 'pakai' });
        ZKonsumsi.buka(i, { onTaruh: it => ZTas.simpan(it) }); await sleep(60);
        out.push({ id: pr.id, form, size, scene: ZKonsumsi.adegan || null, open: ZAdegan.isOpen, title: ZAdegan.isOpen ? lTitle.textContent : '' });
        dialog = null; vEnd(); await sleep(30);          // ✕ as the player does: the cup goes back to the bag
      }
    }
    return { out, pakai: ZTas.list(i => i.at.w === 'pakai').length };
  });
  const straw = r12.out.filter(x => x.form !== 'cone'), cone = r12.out.find(x => x.form === 'cone');
  ok('R12 all ' + straw.length + ' straw drink / size combinations (' + new Set(straw.map(x => x.id)).size + ' products, tall + shake) open the one neutral cup, title = name · size; the cone opens its own scene (makan-cone, #122); nothing left in use',
    straw.length >= 10 && straw.some(x => x.form === 'shake') && straw.every(x => x.open && x.scene === 'minum-sedotan-gelas' && (!x.size || x.title.endsWith('· ' + x.size))) && cone && cone.open && cone.scene === 'makan-cone' && r12.pakai === 0,
    { n: straw.length, bad: straw.filter(x => !(x.open && x.scene === 'minum-sedotan-gelas' && (!x.size || x.title.endsWith('· ' + x.size)))).slice(0, 3), shake: straw.filter(x => x.form === 'shake').length, cone, pakai: r12.pakai });
  // ------------------------------------------------------------- R13 kamar: the real bag UI, drink to empty
  const btn = (sel, re) => p.evaluate(([sel, re]) => { const b = [...document.querySelectorAll(sel)].find(b => new RegExp(re).test(b.textContent) && !b.disabled); if (b) b.click(); return !!b; }, [sel, re]);
  const quiet = () => p.waitForFunction(() => !ZAdegan.api || !ZAdegan.api.sibuk, null, { timeout: 8000 });
  await p.evaluate(() => { ZTas.list(() => true).forEach(i => ZTas.hapus(i)); window.__cup = ZTas.buat('mixue.brown-sugar-pearl', { size: 'L' }).uid; ZTasUI.buka(window.__cup); });
  await p.waitForTimeout(300);
  const r13 = { map: await p.evaluate(() => currentMap), opened: await btn('.tasActs button', '^Minum'), sips: [] };
  await p.waitForTimeout(400); r13.scene = await p.evaluate(() => ZKonsumsi.adegan);
  for (let k = 0; k < 5; k++) { await btn('#lChoices button', '^Minum'); await p.waitForTimeout(200); await quiet(); r13.sips.push(await p.evaluate(() => Math.round(ZTas.cari(window.__cup).level * 100))); }
  r13.selesai = await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].map(b => b.textContent).join('|'));
  await btn('#lChoices button', '^Selesai'); await p.waitForTimeout(500);
  Object.assign(r13, await p.evaluate(() => { const i = ZTas.cari(window.__cup); return { closed: !ZAdegan.isOpen && document.getElementById('lBubble').hidden, at: i && i.at.w, lvl: i && i.level, tahap: i && ZItem.tahap(i),
    minum: i ? ZAksi.daftar(i).some(a => a.id === 'minum') : null, n: ZTas.list(x => x.type === 'mixue.brown-sugar-pearl').length, pakai: ZTas.list(x => x.at.w === 'pakai').length }; }));
  ok('R13 kamar, bag UI -> Minum: 5 sips 80/60/40/20/0 in the neutral cup, then "Selesai": popup closed, the empty cup is kept (kosong), no "Minum" left, one item, nothing in use',
    r13.map === 'room' && r13.opened && r13.scene === 'minum-sedotan-gelas' && r13.sips.join() === '80,60,40,20,0' && /Selesai/.test(r13.selesai) && r13.closed && r13.lvl === 0 && r13.tahap === 'kosong' && r13.minum === false && r13.n === 1 && r13.pakai === 0, r13);
  // ------------------------------------------------------------- R14 save / load
  const reload = async () => { await p.reload(); await p.waitForFunction(() => typeof ZTasUI === 'object' && typeof ZAdegan === 'object' && ZV2.manifest, null, { timeout: 30000 }); await p.evaluate(() => ZSeni.ready); await p.waitForTimeout(700); };
  await p.evaluate(() => { const i = ZTas.buat('mixue.lemonade', { size: 'M' }); ZTasUI.buka(i.uid); localStorage.setItem('t-uid', i.uid); });
  await p.waitForTimeout(300); await btn('.tasActs button', '^Minum'); await p.waitForTimeout(400);
  for (let k = 0; k < 2; k++) { await btn('#lChoices button', '^Minum'); await p.waitForTimeout(200); await quiet(); }
  await btn('#lChoices button', '^Simpan dulu'); await p.waitForTimeout(400);
  const s14a = await p.evaluate(() => { const i = ZTas.cari(localStorage.getItem('t-uid')); return { lvl: i.level, at: i.at.w }; });
  await reload();
  const s14b = await p.evaluate(() => { const i = ZTas.cari(localStorage.getItem('t-uid')); return i && { lvl: i.level, at: i.at.w, size: i.size, sub: (ZAksi.daftar(i).find(a => a.id === 'minum') || {}).sub }; });
  // a page closed with the popup open (after one sip): back in the bag at the level it had
  await p.evaluate(() => ZTasUI.buka(localStorage.getItem('t-uid'))); await p.waitForTimeout(300); await btn('.tasActs button', '^Minum'); await p.waitForTimeout(400);
  await btn('#lChoices button', '^Minum'); await p.waitForTimeout(200); await quiet();
  const s14c = await p.evaluate(() => ZTas.cari(localStorage.getItem('t-uid')).at.w);
  await reload();
  const s14d = await p.evaluate(() => { const i = ZTas.cari(localStorage.getItem('t-uid')); return { lvl: i && i.level, at: i && i.at.w, n: ZTas.list(x => x.type === 'mixue.lemonade').length, pakai: ZTas.list(x => x.at.w === 'pakai').length }; });
  ok('R14 save/load: Lemonade M drunk to 60 % and put away stays 60 % (bag, size M) after a reload; a reload with the popup open after one more sip gives it back to the bag at 40 %, one item, none in use',
    Math.abs(s14a.lvl - 0.6) < 1e-6 && s14b && Math.abs(s14b.lvl - 0.6) < 1e-6 && s14b.at === 'tas' && s14b.size === 'M' && s14b.sub === 'sisa 60%' && s14c === 'pakai' && Math.abs(s14d.lvl - 0.4) < 1e-6 && s14d.at === 'tas' && s14d.n === 1 && s14d.pakai === 0,
    { s14a, s14b, s14c, s14d });
  // ------------------------------------------------------------- R15 map change
  const go = async to => { await p.evaluate(to => { openTravelMenu(); chooseTravel(to); }, to); await p.waitForFunction(to => currentMap === to && !travelBusy, to, { timeout: 20000 }).catch(async e => { console.log('travel', to, JSON.stringify(await p.evaluate(() => ({ map: currentMap, busy: travelBusy, menu: travelMenuOpen, occ: travelOccupied(), vb: vBusy(), tas: ZTasUI.isOpen, za: ZAdegan.isOpen, bub: !document.getElementById('lBubble').hidden })))); throw e; }); await p.waitForTimeout(600); };
  await p.evaluate(() => { const i = ZTas.buat('mixue.brown-sugar-pearl', { size: 'M' }); localStorage.setItem('t-m', i.uid); ZTasUI.buka(i.uid); });
  await p.waitForTimeout(300); await btn('.tasActs button', '^Minum'); await p.waitForTimeout(400);
  // the game's own gate (vBusy: every menu / interact checks it) holds while the popup is open; interact() opens no travel menu
  const blocked = await p.evaluate(() => { const busy = vBusy(); interact(); const on = travelMenuOpen; if (on) closeTravelMenu(); return busy && !on && ZAdegan.isOpen; });
  await btn('#lChoices button', '^Minum'); await p.waitForTimeout(200); await quiet(); await btn('#lChoices button', '^Simpan dulu'); await p.waitForTimeout(400);
  await go('mixue');
  await p.evaluate(() => ZTasUI.buka(localStorage.getItem('t-m'))); await p.waitForTimeout(300); await btn('.tasActs button', '^Minum'); await p.waitForTimeout(400);
  const atMixue = await p.evaluate(() => ({ map: currentMap, scene: ZKonsumsi.adegan, sub: [...document.querySelectorAll('#lChoices button')].map(b => b.textContent).join('|') }));
  await btn('#lChoices button', '^Minum'); await p.waitForTimeout(200); await quiet(); atMixue.put = await btn('#lChoices button', 'sisa \\d+%'); await p.waitForTimeout(400);
  await go('room');
  const r15 = await p.evaluate(() => { const i = ZTas.cari(localStorage.getItem('t-m')); return { map: currentMap, lvl: i && i.level, at: i && i.at.w, n: ZTas.list(x => x.type === 'mixue.brown-sugar-pearl').length, pakai: ZTas.list(x => x.at.w === 'pakai').length }; });
  ok('R15 map change: the game is busy while the popup is open (vBusy, interact() opens no travel menu); 1 sip in the room (80 %), at Mixue the same cup opens the neutral scene at "sisa 80%", 1 sip, put down there (bag or table), back in the room it is still 60 %, one item',
    blocked && atMixue.map === 'mixue' && atMixue.scene === 'minum-sedotan-gelas' && /sisa 80%/.test(atMixue.sub) && atMixue.put && r15.map === 'room' && Math.abs(r15.lvl - 0.6) < 1e-6 && (r15.at === 'tas' || r15.at === 'tempat') && r15.n === 2 && r15.pakai === 0,
    { blocked, atMixue, r15 });
  const e6 = p.errs.slice(); await p.ctx.close();

  // ------------------------------------------------------------- R16 kamar verbs wired to ZAdegan (fixture scenes, test only)
  const fx16 = m => { const o = m.scenes['minum-sedotan-gelas'], fr = o.outfits.original.frames, sc = (aksi, ubah) => ({ status: 'review', item: 'dalam-frame', kanvas: o.kanvas,
    klip: { idle: o.klip.idle, [aksi]: Object.assign({}, o.klip.minum, ubah != null ? { ubah } : {}) }, outfits: { original: { dir: o.outfits.original.dir, frames: { idle: fr.idle, [aksi]: fr.minum } } } });
    return { 'buka-kado': sc('buka', 1300), 'makeup-lipstik': sc('oles', 1200), 'kucing-camilan': sc('kasih', 1100), 'bunga-cium': sc('cium') }; };
  p = await page(browser, srv, { fixture: fx16 });
  const r16 = await p.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), out = {}, ctx = { map: 'room', dekat: 'cat' };
    const run = async (type, act, probe) => {
      const i = ZTas.buat(type, {}); const before = probe(i);
      const r = ZAksi.jalankan(i, act, ctx); await sleep(300);
      const o = { r, open: ZAdegan.isOpen, id: ZAdegan.id, btn: [...document.querySelectorAll('#lChoices button')].map(b => b.textContent), before };
      const b = document.querySelector('#lChoices button'); b.click(); const t0 = performance.now(); let at = null;
      await new Promise(res => { const f = () => { if (at == null && JSON.stringify(probe(i)) !== JSON.stringify(before)) at = Math.round(performance.now() - t0); ZAdegan.api && ZAdegan.api.sibuk ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
      o.at = at; o.after = probe(i); o.btn2 = [...document.querySelectorAll('#lChoices button')].map(b => b.textContent); dialog = null; vEnd(); await sleep(100); o.closed = !ZAdegan.isOpen;
      return o;
    };
    out.kado = await run('hadiah.kado-kecil', 'buka', i => [ZTas.cari(i.uid).cond || 'baik', ZTas.list(x => x.type === 'koleksi.jepit-pita').length]);
    out.lip = await run('makeup.lipstik', 'pakai', i => (ZTas.cari(i.uid).meta || {}).dipakai || 0);
    out.oyen = await run('alat.camilan-oyen', 'berikan', i => { const x = ZTas.cari(i.uid); return x ? x.qty : 0; });
    out.bunga = await run('bunga.buket-mawar', 'cium', () => 0);
    // ✕ before the marked frame changes nothing
    const g = ZTas.buat('hadiah.kado-kecil', {}); ZAksi.jalankan(g, 'buka', ctx); await sleep(300); document.querySelector('#lChoices button').click(); await sleep(500); vEnd(); await sleep(100);
    out.batal = { cond: ZTas.cari(g.uid).cond || 'baik', open: ZAdegan.isOpen };
    return out;
  });
  const near = (x, t) => x != null && Math.abs(x - t) < 150;
  ok('R16 kamar verbs play in ZAdegan once their art is in review (fixture scenes): kado (opened + hair clip at the marked 1300 ms), lipstik (worn at 1200), Oyen treat (one less at 1100), buket (smell); ✕ before the mark changes nothing',
    r16.kado.open && r16.kado.id === 'buka-hadiah' && r16.kado.after[0] === 'dibuka' && r16.kado.after[1] === r16.kado.before[1] + 1 && near(r16.kado.at, 1300) && /Simpan ke tas/.test(r16.kado.btn2.join()) &&
    r16.lip.open && r16.lip.id === 'lipstik' && r16.lip.after === r16.lip.before + 1 && near(r16.lip.at, 1200) &&
    r16.oyen.open && r16.oyen.id === 'kasih-oyen' && r16.oyen.after === r16.oyen.before - 1 && near(r16.oyen.at, 1100) &&
    r16.bunga.open && r16.bunga.id === 'lihat-bunga' && /Selesai/.test(r16.bunga.btn2.join()) && [r16.kado, r16.lip, r16.oyen, r16.bunga].every(x => x.closed) && r16.batal.cond !== 'dibuka' && !r16.batal.open, r16);
  const e7 = p.errs.slice(); await p.ctx.close();

  // ------------------------------------------------------------- R17-R20 Batch P completion (real art, review mode)
  p = await page(browser, srv);
  const r17 = await p.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), idle = async () => { for (let k = 0; k < 80 && ZAdegan.api && ZAdegan.api.sibuk; k++) await sleep(100); };
    const speech = () => document.getElementById('lSpeech').textContent, out = {};
    // the Oyen popup offers the treat when one is in the bag; the treat is given in the same popup frame
    lOpen('cat'); await sleep(200);
    const btn = document.querySelector('#lChoices button[data-aksi="kasih-camilan"], #lChoices button[data-act="kasih-camilan"]');  out.btn = btn && btn.textContent;   // old popup or the K1 Oyen scene
    btn.click(); await sleep(500); out.scene = document.getElementById('lBubble').dataset.adegan;
    const treat = ZTas.list(i => i.type === 'alat.camilan-oyen')[0], q0 = treat.qty, said = [];
    for (let k = 0; k < 2; k++) { [...document.querySelectorAll('#lChoices button')].find(b => /Kasih/.test(b.textContent)).click(); await sleep(150); await idle(); said.push(speech()); }
    out.oyen = { said, q: ZTas.list(i => i.type === 'alat.camilan-oyen').reduce((a, i) => a + i.qty, 0), q0 }; ZAdegan.api.tutup(); await sleep(200);
    // a gift with another content: its own reaction, short form (the scene art shows the hair clip), the content once
    const g = ZTas.buat('hadiah.kado-kecil', { cond: 'terbungkus', meta: { isi: 'kenangan.polaroid' } }), n0 = ZTas.list(i => i.type === 'kenangan.polaroid').reduce((a, i) => a + i.qty, 0);
    ZKamarInti.bukaKado(g); out.isi = { line: dialog && dialog[0], open: ZAdegan.isOpen, cond: ZTas.cari(g.uid).cond, again: ZKamarInti.bukaKado(ZTas.cari(g.uid)),
      foto: ZTas.list(i => i.type === 'kenangan.polaroid').reduce((a, i) => a + i.qty, 0) - n0 }; dialog = null;
    // the second cup of the same tool does not repeat the first word for word; a half one gets a 'lanjut' line
    const cup = async () => { const i = ZTas.buat('mixue.brown-sugar-pearl', { size: 'M' }); ZKonsumsi.buka(i, {}); await sleep(300); const s0 = speech();
      [...document.querySelectorAll('#lChoices button')].find(b => /Minum/.test(b.textContent)).click(); await sleep(150); await idle(); const s1 = speech(); ZAdegan.api.tutup(); await sleep(200); return [s0, s1]; };
    out.cup1 = await cup(); out.cup2 = await cup();
    const half = ZTas.list(i => i.type === 'mixue.brown-sugar-pearl' && i.level < 1 && i.level > 0)[0]; ZKonsumsi.buka(half, {}); await sleep(300); out.lanjut = speech(); ZAdegan.api.tutup(); await sleep(200);
    return out;
  });
  ok('R17 natural repeats (Policy R): the Oyen popup offers "Kasih camilan", the treat plays there with a different reaction each time (−1 each); a gift with another content reacts to it (short form, content once, not twice); a second cup opens and sips with other lines; a started cup opens with a "lanjut" line',
    /Kasih camilan/.test(r17.btn) && r17.scene === 'kasih-oyen' && r17.oyen.said[0] !== r17.oyen.said[1] && r17.oyen.q === r17.oyen.q0 - 2 &&
    /foto|kita/i.test(r17.isi.line || '') && !r17.isi.open && r17.isi.cond === 'dibuka' && r17.isi.again === false && r17.isi.foto === 1 &&
    r17.cup1[0] !== r17.cup2[0] && r17.cup1[1] !== r17.cup2[1] && /lanjut|sisa|abisin/i.test(r17.lanjut), r17);
  const r18 = await p.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    await ZDuduk.ready; await sleep(400);
    const out = { siap: ZDuduk.siap('up') };
    openTravelMenu(); chooseTravel('mixue'); for (let k = 0; k < 80 && (currentMap !== 'mixue' || travelBusy); k++) await sleep(100); await sleep(600);
    const st = ZMixue.state; st.stage = 'carry'; st.tray = [{ product: ZMixuePesan.byId['oreo-sundae'], size: 'M', toppings: [], level: 1 }];
    Object.assign(P, { x: 385, y: 880, dir: 'up', moving: false }); await sleep(150); interact();
    for (let k = 0; k < 40 && st.stage !== 'seated'; k++) await sleep(100);
    out.duduk = { stage: st.stage, aktif: !!ZDuduk.aktif, di: ZDuduk.di(), y: P.y };
    if (ZUI.sheetApi && ZUI.sheetApi.open) ZUI.sheetApi.close(); vEnd(); await sleep(400);     // the player closes the table sheet
    openTravelMenu(); chooseTravel('room'); for (let k = 0; k < 80 && (currentMap !== 'room' || travelBusy); k++) await sleep(100); await sleep(300);
    out.pulang = { aktif: !!ZDuduk.aktif, map: currentMap };
    return out;
  });
  ok('R18 seated pose (Codex P-D, ZDuduk): ready in review mode; at a Mixue table she sits on the chair (floor point above the front chair base, the chair covers her), leaving the map clears the seat',
    r18.siap && r18.duduk.stage === 'seated' && r18.duduk.aktif && r18.duduk.di && r18.duduk.y < 839 && !r18.pulang.aktif && r18.pulang.map === 'room', r18);
  const e8 = p.errs.slice(); await p.ctx.close();
  // portraits: review mode shows the Codex art following the expression; player mode keeps the monogram (approved:false)
  const potretDi = async mode => { const q = await page(browser, srv, { seni: mode }); const r = await q.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), src = () => { const e = document.querySelector('#lBubble .lTop .zuPortrait img'); return e ? e.getAttribute('src') : 'mono'; };
    ZKamarInti.pakaiLipstik(ZTas.list(i => i.type === 'makeup.lipstik')[0]); await sleep(300);
    const hud = (document.querySelector('#zrAvatar img') || {}).src || 'mono', a = src(); if (ZAdegan.isOpen) ZAdegan.api.tutup(); dialog = null;
    return { hud, a, expr: [ZUI.exprDari('Hahaha PRANK.'), ZUI.exprDari('EH?! Waw..'), ZUI.exprDari('Udah ahh, mau bobo.'), ZUI.exprDari('Emmm.. mau yang mana yaa?'), ZUI.exprDari('Makasih, Kak.', 'senang')] };
  }); const e = q.errs.slice(); await q.ctx.close(); return [r, e]; };
  const [rv, e9] = await potretDi('review'), [rp, e10] = await potretDi(null);
  ok('R19 portraits (Codex #132): in review mode the HUD and the popup show the Policy R portrait of the current expression; players (approved:false) keep the monogram crest',
    /zila-netral\.webp/.test(rv.hud) && /zila-penasaran\.webp/.test(rv.a) && rp.hud === 'mono' && rp.a === 'mono', { rv, rp });
  ok('R20 the RPG dialog face follows the line (keyword table, no engine): ketawa, kaget, ngantuk, penasaran; no cue keeps the default',
    rv.expr.join() === 'ketawa,kaget,ngantuk,penasaran,senang', rv.expr);

  // ------------------------------------------------------------- R21 K1 without art
  const q21 = await page(browser, srv);
  const r21 = await q21.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)), idle = async () => { for (let k = 0; k < 80 && ZAdegan.api && ZAdegan.api.sibuk; k++) await sleep(100); };
    await sleep(2200);
    const n = () => ZTas.list(i => i.type === 'alat.camilan-oyen').reduce((a, i) => a + i.qty, 0), btns = () => [...document.querySelectorAll('#lChoices button')].map(b => b.textContent), out = { awal: [n(), ZToples.stok()] };
    const t = ZTas.list(i => i.type === 'alat.camilan-oyen')[0]; ZTas.hapus(t, 2); dialog = null;
    ZKamarInti.kasihOyen(ZTas.list(i => i.type === 'alat.camilan-oyen')[0]); await sleep(300);
    [...document.querySelectorAll('#lChoices button')].find(b => /Kasih/.test(b.textContent)).click(); await sleep(150); await idle();
    out.habis = btns(); [...document.querySelectorAll('#lChoices button')].find(b => /toples/.test(b.textContent)).click(); await sleep(150);
    out.ambil = [btns(), n(), ZToples.stok()]; ZAdegan.api.tutup(); await sleep(200); dialog = null;
    out.tasPenuh = ZToples.bisa();                                   // bag already holds 3: the jar gives nothing more
    for (const ty of ['buku.catatan', 'kenangan.polaroid', 'makeup.bedak']) ZTas.pindah(ZTas.list(x => x.type === ty)[0], { w: 'tempat', map: 'room', s: 'meja-belajar', o: 0 });
    const seen = new Set(); for (let k = 0; k < 30; k++) { ZDesk.open(); seen.add(document.querySelector('#zuSheet .zuLine, #zuSheet [class*=line]')?.textContent || document.getElementById('zuSheet').innerText); vEnd(); }
    out.meja = { berantakan: [...seen].some(x => ZILA_LINES.deskSheet.berantakan.some(l => x.includes(l))), rapi: [...seen].some(x => ZILA_LINES.deskSheet.rapi.some(l => x.includes(l))) };
    out.expr = [ZUI.exprDari('Panas kaliii di luar. Di kamar aja ahh.'), ZUI.exprDari('Eh, udah sore aja?'), ZUI.exprDari('Hoaam.. lima menit lagi boleh ga sih.')];
    out.sapa = ZR.state().sapa; out.potret = ZUI.potret('zila', 'malu');
    return out;
  });
  const e11 = q21.errs.slice(); await q21.ctx.close();
  ok('R21 K1 without art: the treat jar refills the bag (never more than 3), feeding continues in the same popup; a messy desk gets its remark and never "rapi"; tagged lines show their own face; the greeting ran once; runtime portraits are the 256 px copies',
    r21.awal.join() === '3,6' && r21.habis.some(x => /toples/.test(x)) && r21.ambil[1] === 3 && r21.ambil[2] === 3 && r21.ambil[0].some(x => /Kasih/.test(x)) && r21.tasPenuh === 0
    && r21.meja.berantakan && !r21.meja.rapi && r21.expr.join() === 'capek,kaget,ngantuk' && r21.sapa === true && /potret\/ui\/zila-malu\.webp$/.test(r21.potret), r21);

  const errs = [...e1, ...e2, ...e3, ...e4, ...e5, ...e6, ...e7, ...e8, ...e9, ...e10, ...e11];
  ok('R9 no page errors / 404s in any run', errs.length === 0, errs.slice(0, 4));
  await browser.close(); srv.close();
  const pass = results.filter(r => r.pass).length;
  fs.writeFileSync(OUT + 'hasil.json', JSON.stringify({ pass, total: results.length, results }, null, 1));
  console.log(`\n${pass}/${results.length} passed`); process.exit(pass === results.length ? 0 : 1);
})();
