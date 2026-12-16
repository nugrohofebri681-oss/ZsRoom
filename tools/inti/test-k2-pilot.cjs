#!/usr/bin/env node
// K2 pilot (Piyama biru) through normal play, real art only (Codex #150, #154-#157), no fixture.
//   node tools/inti/test-k2-pilot.cjs          evidence -> docs/k2/bukti/pilot-*.jpg + pilot-hasil.json
// She wears blue from the saved wardrobe, walks to each room object and presses E like a player:
//   P1 Oyen: E -> oyen-elus from blue/, Elus plays blue frames, no "Ajak main" (no blue oyen-main yet)
//   P2 mirror: E -> mirror -> cermin-ngaca blue, "Coba pose" plays the blue ngaca clip
//   P3 bed: lamp off, E -> sheet "Tidur" -> kasur-tidur blue: Bobo (tidur clip) -> Bangunin (bangun clip) -> Selesai
//   P4 popup portraits are the blue set (assets/potret/ui/blue/), core faces only
//   P5 desk: E -> she sits, the seated pose is the blue one (assets/duduk/blue/)
//   P6 not one request for Pink art of these scenes, Pink portraits or the Pink seated pose while blue is on
//   P7 player mode (no ?seni): nothing under review shows; still not one Pink request for those scenes
//   P8 A05 portrait: the blue tidur popup fits the screen
//   P9 no page errors / 404s
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/k2/bukti/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 420) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const PINK = /popup\/(oyen-elus|oyen-main|cermin-ngaca|kasur-tidur)\/original\/|potret\/ui\/zila-|duduk\/original\//;
const rel = u => String(u || '').replace(/^.*?assets\//, 'assets/');

async function page(browser, srv, { seni = 'review', vp = { width: 1280, height: 800 }, mobile = false } = {}) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA, deviceScaleFactor: 2 } : {}) });
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = []; p.req = [];
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  p.on('request', r => p.req.push(rel(r.url())));
  await p.goto(srv.url + 'index.html' + (seni ? '?seni=' + seni : ''));
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('zila-lemari-v1', 'blue'); });   // the saved wardrobe choice
  p.req.length = 0; await p.reload();
  await p.waitForFunction(() => window.ZKamarK1 && ZV2.manifest && L.ready && typeof ZDuduk === 'object', null, { timeout: 30000 });
  await p.evaluate(() => Promise.all([ZSeni.ready, ZDuduk.ready])); await p.waitForTimeout(1200);
  await p.evaluate(() => {
    window.__cue = () => { const r = 34; let fx = P.x, fy = P.y;
      if (P.dir === 'up') fy -= r; if (P.dir === 'down') fy += r; if (P.dir === 'left') fx -= r; if (P.dir === 'right') fx += r;
      let best = null, bd = 1e9;
      for (const o of interactables) { if (!(fx > o.x - 25 && fx < o.x + o.w + 25 && fy > o.y - 25 && fy < o.y + o.h + 25)) continue;
        const d = Math.hypot(Math.max(o.x - fx, 0, fx - o.x - o.w), Math.max(o.y - fy, 0, fy - o.y - o.h)) + o.w * o.h * 1e-6; if (d < bd) { bd = d; best = o; } }
      return best ? best.id : null; };
    window.__img = () => rel((document.querySelector('#lContent img.lFrame') || {}).src);
    window.__face = () => rel((document.querySelector('#lBubble .lTop .zuPortrait img') || document.querySelector('#lBubble .zuPortrait img') || {}).src);
    window.__btn = () => [...document.querySelectorAll('#lChoices button')].map(b => b.dataset.act || b.textContent.trim());
    function rel(u) { return String(u || '').replace(/^.*?assets\//, 'assets/'); }
  });
  return p;
}
// stand next to the object like a player (a free floor spot whose interaction cue is that object), then press E
async function pergi(p, id) {
  const spot = await p.evaluate(id => { for (const k in keys) keys[k] = false;
    for (let y = 300; y < 880; y += 4) for (let x = 200; x < 1320; x += 4) for (const d of ['up', 'left', 'right', 'down']) {
      if (blocked(x, y)) continue; Object.assign(P, { x, y, dir: d, pose: 'stand', moving: false }); if (__cue() === id) return { x, y, d }; } return null; }, id);
  await p.waitForTimeout(200); await p.keyboard.press('KeyE'); await p.waitForTimeout(700); return spot;
}
const idle = p => p.waitForFunction(() => !ZAdegan.api || !ZAdegan.api.sibuk, null, { timeout: 20000 });
// play a button and collect every frame the popup shows while the clip runs
async function main(p, act) {
  await p.evaluate(() => { window.__seen = new Set(); clearInterval(window.__iv); window.__iv = setInterval(() => __seen.add(__img()), 30); });
  await p.click(`#lChoices button[data-act="${act}"]`); await p.waitForTimeout(150); await idle(p); await p.waitForTimeout(100);
  return p.evaluate(() => { clearInterval(__iv); return [...__seen].filter(Boolean); });
}
const tutup = p => p.evaluate(() => { if (ZAdegan.isOpen) ZAdegan.api.tutup(); if (typeof ZScene === 'object' && ZScene.close) ZScene.close(); vEnd(); dialog = null; });
const only = (list, s) => list.length > 0 && list.every(u => u.includes(s));

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch(); const errs = []; const faces = new Set(); const pinkAll = [];
  let p = await page(browser, srv);
  const outfit = await p.evaluate(() => L.outfit);
  // P1 Oyen
  const s1 = await pergi(p, 'cat');
  const o1 = await p.evaluate(() => ({ id: ZAdegan.isOpen && ZAdegan.id, img: __img(), btn: __btn(), face: __face() })); faces.add(o1.face);
  const elus = await main(p, 'elus'); faces.add(await p.evaluate(() => __face()));
  await p.screenshot({ path: OUT + 'pilot-oyen.jpg', quality: 78 });
  ok('P1 Oyen via E: blue oyen-elus, Elus plays only blue frames, no "Ajak main"', outfit === 'blue' && s1 && o1.id === 'oyen-elus' && o1.img.includes('oyen-elus/blue/') &&
    only(elus, 'oyen-elus/blue/') && elus.some(u => /elus-0[2-4]/.test(u)) && !o1.btn.includes('main') && o1.btn.includes('elus'), { o1, frames: elus.length });
  await tutup(p); await p.waitForTimeout(300);
  // P2 mirror
  const s2 = await pergi(p, 'mirror');
  const o2 = await p.evaluate(() => ({ id: ZAdegan.isOpen && ZAdegan.id, img: __img(), btn: __btn() }));
  const pose = o2.btn.includes('pose') ? await main(p, 'pose') : []; faces.add(await p.evaluate(() => __face()));
  await p.screenshot({ path: OUT + 'pilot-cermin.jpg', quality: 78 });
  ok('P2 mirror via E: blue cermin-ngaca, "Coba pose" plays only blue ngaca frames', s2 && o2.id === 'ngaca' && o2.img.includes('cermin-ngaca/blue/') && only(pose, 'cermin-ngaca/blue/') && pose.some(u => /ngaca-0[2-5]/.test(u)), { o2, frames: pose.length });
  await tutup(p); await p.waitForTimeout(300);
  // P3 bed
  await p.evaluate(() => ZR.toggleLamp(false));
  const s3 = await pergi(p, 'bed');
  const sheet = await p.evaluate(() => [...document.querySelectorAll('button[data-act]')].filter(b => b.offsetParent).map(b => b.dataset.act));
  if (sheet.includes('sleep')) await p.click('button[data-act="sleep"]'); await p.waitForTimeout(600);
  const o3 = await p.evaluate(() => ({ id: ZAdegan.isOpen && ZAdegan.id, img: __img(), btn: __btn() }));
  const bobo = o3.btn.includes('tidur') ? await main(p, 'tidur') : [];
  await p.screenshot({ path: OUT + 'pilot-tidur.jpg', quality: 78 });
  const btn3 = await p.evaluate(() => __btn());
  const bangun = btn3.includes('bangun') ? await main(p, 'bangun') : []; faces.add(await p.evaluate(() => __face()));
  await p.screenshot({ path: OUT + 'pilot-bangun.jpg', quality: 78 });
  const btn4 = await p.evaluate(() => __btn());
  if (btn4.includes('selesai')) await p.click('#lChoices button[data-act="selesai"]'); await p.waitForTimeout(500);
  const end3 = await p.evaluate(() => ({ open: ZAdegan.isOpen, pose: P.pose, kasur: ZR.state && window.ZKamarK1 && ZKamarK1.dunia() }));
  ok('P3 bed via E -> Tidur: blue kasur-tidur, Bobo plays blue tidur frames, Bangunin plays blue bangun frames (with 04b), Selesai frees her',
    s3 && sheet.includes('sleep') && o3.id === 'tidur' && o3.img.includes('kasur-tidur/blue/') && only(bobo, 'kasur-tidur/blue/') && bobo.some(u => /tidur-0[1-3]/.test(u)) &&
    only(bangun, 'kasur-tidur/blue/') && bangun.some(u => /bangun-04b/.test(u)) && !end3.open && end3.pose === 'stand', { o3, tidur: bobo.length, bangun: bangun.length, end3 });
  await tutup(p); await p.evaluate(() => ZR.toggleLamp(true)); await p.waitForTimeout(300);
  // P4 portraits
  const fl = [...faces].filter(Boolean);
  ok('P4 popup portraits come from the blue set only (8 core faces)', fl.length > 0 && fl.every(f => /potret\/ui\/blue\/zila-(netral|senang|ketawa|malu|iseng|kaget|ngantuk|kesal)\.webp/.test(f)), fl);
  // P5 desk seat
  const s5 = await pergi(p, 'desk'); await p.waitForTimeout(900);
  const seat = await p.evaluate(() => ({ pose: P.pose, seat: ZV2.seat, siap: ZDuduk.siap('up') }));
  const seatReq = p.req.filter(u => /duduk\/blue\//.test(u));
  await p.screenshot({ path: OUT + 'pilot-duduk.jpg', quality: 78 });
  ok('P5 desk via E: she sits with the blue seated pose (duduk/blue/)', s5 && seat.pose === 'sit' && seat.siap && seatReq.length > 0, { seat, seatReq });
  await tutup(p);
  const pink = p.req.filter(u => PINK.test(u)); pinkAll.push(...pink);
  ok('P6 not one request for Pink art of these scenes, Pink portraits or the Pink seated pose while blue is on', pink.length === 0, pink.slice(0, 6));
  errs.push(...p.errs); await p.ctx.close();
  // P7 player mode
  p = await page(browser, srv, { seni: null });
  await pergi(p, 'cat'); const g1 = await p.evaluate(() => ({ id: ZAdegan.isOpen && ZAdegan.id, page: L.page })); await tutup(p);
  await pergi(p, 'mirror'); const g2 = await p.evaluate(() => ({ id: ZAdegan.isOpen && ZAdegan.id })); await tutup(p);
  const pink7 = p.req.filter(u => PINK.test(u) || /popup\/(oyen-elus|cermin-ngaca|kasur-tidur)\/blue\//.test(u));
  ok('P7 player mode: blue scenes under review stay hidden (old popups), no Pink or blue K1 frames requested', !g1.id && !g2.id && pink7.length === 0, { g1, g2, req: pink7.slice(0, 4) });
  errs.push(...p.errs); await p.ctx.close();
  // P8 A05
  p = await page(browser, srv, { vp: { width: 412, height: 915 }, mobile: true });
  await p.evaluate(() => ZR.toggleLamp(false)); await p.evaluate(() => ZKamarK1.tidur()); await p.waitForTimeout(600);
  const fit = await p.evaluate(() => { const r = document.getElementById('lBubble').getBoundingClientRect(); return { id: ZAdegan.id, img: __img(), fit: r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1 }; });
  await p.screenshot({ path: OUT + 'pilot-a05-tidur.jpg', quality: 78 });
  ok('P8 A05 portrait: the blue tidur popup fits the screen', fit.id === 'tidur' && fit.img.includes('kasur-tidur/blue/') && fit.fit, fit);
  errs.push(...p.errs); await p.ctx.close();
  ok('P9 no page errors / 404s', errs.length === 0, errs.slice(0, 6));
  fs.writeFileSync(OUT + 'pilot-hasil.json', JSON.stringify({ results }, null, 1));
  const n = results.filter(r => r.pass).length; console.log(`\n${n}/${results.length} passed`);
  await browser.close(); srv.close && srv.close(); process.exit(n === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
