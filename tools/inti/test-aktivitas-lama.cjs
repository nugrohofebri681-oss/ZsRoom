#!/usr/bin/env node
// Owner rule Q on the older activity popups (aktivitas-seni.js). Real game page, Playwright Chromium.
//   node tools/inti/test-aktivitas-lama.cjs      evidence -> docs/q/bukti/
// Checks: a pose made for the activity is shown still (no CSS rotate / shift wobble); an activity without a pose made
// for it shows no walking sprite and no emoji / CSS stand-in props, but keeps its text, steps and progress; the
// hug uses the place's hug illustration instead of two tilted walking sprites; no page errors.
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/q/bukti/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (n, pass, info) => { results.push({ n, pass: !!pass }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 500) : '')); };
(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(srv.url + 'index.html'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof vAction === 'function' && V.ready, null, { timeout: 30000 }); await p.waitForTimeout(800);
  const look = () => p.evaluate(() => { const z = v$('vActionZila'), cs = getComputedStyle(z), st = v$('vActionStage');
    const vis = el => !!el && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';
    return { zila: vis(z), src: (z.getAttribute('src') || '').split('/').pop(), anim: cs.animationName, props: [...st.querySelectorAll('.vProp,.vSteam,.vMakeup,.vBox')].filter(vis).length,
      text: v$('vActionText').textContent.length > 0, next: !v$('vActionNext').hidden, stage: vis(st) }; });
  const r = {};
  for (const [k, run] of [['stretch', () => vAction('stretch', 'Mmm', 'Regangkan badan.')], ['pack', () => vAction('pack', 'Bungkus', 'Masukkan dimsum.')],
    ['tidy', () => vAction('tidy', 'Beresin', 'Satu dulu.')], ['breathe', () => vAction('breathe', 'Pelan', 'Tarik napas.')], ['steam', () => vAction('steam', 'Kukusan', 'Cek.')],
    ['makeup', () => startMakeup()], ['focus', () => vFocus()]]) {
    await p.evaluate(run); await p.waitForTimeout(350); r[k] = await look();
    if (['stretch', 'tidy', 'makeup'].includes(k)) await p.screenshot({ path: OUT + 'aktivitas-' + k + '.jpg', quality: 84 });
    await p.evaluate(() => vEnd()); await p.waitForTimeout(150);
  }
  ok('pose made for the activity (stretch, pack, focus seated): shown, still (no wobble animation)', ['stretch', 'pack', 'focus'].every(k => r[k].zila && r[k].anim === 'none') && r.stretch.src === 'aksi-zila-stretch.webp' && r.focus.src === 'aksi-zila-seated.webp', { stretch: r.stretch, pack: r.pack, focus: r.focus });
  ok('no pose made for it (tidy, breathe, steam, makeup): no walking sprite standing in, no emoji / CSS stand-in props; text, steps and button stay; the empty stage folds away (breathe keeps its guide circle)', ['tidy', 'breathe', 'steam', 'makeup'].every(k => !r[k].zila && r[k].props === 0 && r[k].text && r[k].next) && r.breathe.stage && !r.tidy.stage && !r.steam.stage && !r.makeup.stage && r.focus.stage, { tidy: r.tidy, breathe: r.breathe, steam: r.steam, makeup: r.makeup });
  // the hug card in Jogja and Sabang (the scene itself is opened the way tHug opens it)
  const hug = {};
  for (const m of ['jogja', 'sabang']) {
    hug[m] = await p.evaluate(async m => { const old = currentMap; currentMap = m; const s = document.getElementById('tHugScene'); s.hidden = false; await new Promise(r => setTimeout(r, 400));
      const im = s.querySelector('.qPeluk'), sp = [...s.querySelectorAll('#tHugZ,#tHugF')].filter(e => getComputedStyle(e).display !== 'none').length;
      const out = { img: im && im.getAttribute('src'), loaded: !!(im && im.complete && im.naturalWidth), sprites: sp }; return out; }, m);
    await p.screenshot({ path: OUT + 'peluk-' + m + '.jpg', quality: 84 });
    await p.evaluate(() => { document.getElementById('tHugScene').hidden = true; currentMap = 'room'; });
  }
  ok('hug (Jogja, Sabang): the place\'s hug illustration, still; the two walking sprites are not slid / tilted any more', ['jogja', 'sabang'].every(m => hug[m].img === 'assets/' + m + '/foto-peluk.webp' && hug[m].loaded && hug[m].sprites === 0), hug);
  ok('no page errors / 404s', errs.length === 0, errs.slice(0, 3));
  const fail = results.filter(x => !x.pass).length; console.log('\n' + (results.length - fail) + '/' + results.length + ' passed');
  await browser.close(); srv.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
