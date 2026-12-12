#!/usr/bin/env node
// P1.4 R — ZAdegan, the universal Oyen-style popup with whole frames. Real game page, Playwright Chromium.
//   node tools/inti/test-adegan.cjs            evidence -> docs/p1_4/adegan/
// Checks:
//   R1 player mode: the sample is still under review -> the drink keeps the short form, the Oyen shell stays closed
//   R2 ?seni=review: Brown Sugar Pearl L opens in the Oyen popup itself (#lBubble, .lAnimation stage, one <img>),
//      idle frame, title / line / buttons; the main action is the first (pink) button
//   R3 one sip plays the 20 whole frames in order (no layer, no item drawn by the engine), buttons locked meanwhile,
//      level 100 -> 80 % at the cue, back to idle, buttons back
//   R4 closing before the cue changes nothing; closing after it keeps exactly one step; the item goes back to the bag
//   R5 shapes / outfits without art: M cup and the maroon outfit get the short form, never the L frames
//   R6 the Oyen popup is untouched: before and after a scene it still opens with its two cat frames and its buttons
//   R7 the same popup on another map (Mixue)
//   R8 reduced motion: one still frame per action, no frame cycling
//   R9 no page errors / 404s; Zila lock untouched (run separately: python3 tools/zila-v2/zila_lock.py --check)
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/p1_4/adegan/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 300) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
async function page(browser, srv, { vp = { width: 1280, height: 800 }, mobile = false, seni = 'review', reduce = false, video = false } = {}) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA, deviceScaleFactor: 2 } : {}),
    ...(reduce ? { reducedMotion: 'reduce' } : {}), ...(video ? { recordVideo: { dir: OUT + 'tmp-video/', size: vp } } : {}) });
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = [];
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
  ok('R2 ?seni=review: Brown Sugar Pearl L opens in the Oyen popup (#lBubble .lAnimation, one <img>, no canvas), idle frame, title + line, "Minum" first',
    r2.open && r2.scene === 'minum-sedotan-tall-l' && dom.inShell && dom.imgs === 1 && dom.canvas === 0 && /idle-00\.webp$/.test(dom.src) && /Brown Sugar Pearl Milk Tea · L/.test(dom.title) && dom.line && dom.btns[0] === 'Minum' && /Simpan dulu · sisa 100%/.test(dom.btns[1]) && !dom.popupP14, dom);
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
  // R5 shapes / outfits without art
  const r5m = await openDrink(p, { size: 'M' });
  const r5o = await openDrink(p, { outfit: 'maroon' }); await p.evaluate(() => { L.outfit = 'original'; });
  ok('R5 no art for the M cup or the maroon outfit: short form, the L frames are never borrowed', !r5m.scene && !r5m.open && r5m.ringkas && !r5o.scene && !r5o.open && r5o.ringkas, { r5m, r5o });
  // R6 the Oyen popup itself
  const oyen = () => p.evaluate(async () => { dialog = null; vEnd(); lOpen('cat'); await new Promise(r => setTimeout(r, 400));
    const c = document.getElementById('lContent'); const r = { open: !document.getElementById('lBubble').hidden, frames: [...c.querySelectorAll('img.lFrame')].map(i => i.getAttribute('src')), anim: getComputedStyle(c.querySelector('.frameB')).animationName,
      title: lTitle.textContent, btns: [...document.querySelectorAll('#lChoices button')].map(b => b.textContent), heart: !!c.querySelector('.lCatHeart'), scene: ZAdegan.isOpen };
    return r; });
  const o6 = await oyen();
  await p.locator('#lBubble .lBox').screenshot({ path: OUT + 'oyen-acuan.jpg', quality: 85 });
  await p.evaluate(() => vEnd());
  ok('R6 the Oyen popup is untouched after a scene ran in its shell: two cat frames, frameB animation, its buttons and heart, no scene state',
    o6.open && o6.frames.length === 2 && /cat-0/.test(o6.frames[0]) && /cat-1/.test(o6.frames[1]) && o6.anim === 'lFrameB' && o6.btns[0] === 'Elus kepalanya' && o6.heart && !o6.scene, o6);
  const vid = p.video(); const e2 = p.errs.slice(); await p.ctx.close();
  try { fs.renameSync(await vid.path(), OUT + 'desktop-review.webm'); fs.rmSync(OUT + 'tmp-video', { recursive: true, force: true }); } catch (e) { console.log('video', e.message); }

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

  const errs = [...e1, ...e2, ...e3, ...e4];
  ok('R9 no page errors / 404s in any run', errs.length === 0, errs.slice(0, 4));
  await browser.close(); srv.close();
  const pass = results.filter(r => r.pass).length;
  fs.writeFileSync(OUT + 'hasil.json', JSON.stringify({ pass, total: results.length, results }, null, 1));
  console.log(`\n${pass}/${results.length} passed`); process.exit(pass === results.length ? 0 : 1);
})();
