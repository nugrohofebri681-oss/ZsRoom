#!/usr/bin/env node
// P1 neutral A/B evidence: both Codex candidates in the real ZDialog at 96 px (desktop 1280x800)
// and 64 px (phone 390x844, touch). Writes element screenshots + measured geometry, then
// tools/p1/portrait_ab_sheet.py composes the comparison sheet.  node tools/p1/portrait_ab_evidence.cjs <outdir>
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs');
const { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '../../docs/bedroom-v2/p1/netral-ab'));
const SRC = { A: 'art/submissions/p1-portrait/zila/', B: 'art/submissions/p1-portrait/zila/r2/' };
const VIEWS = { desktop: { viewport: { width: 1280, height: 800 } }, mobile: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), browser = await chromium.launch(), res = [];
  for (const [view, opt] of Object.entries(VIEWS)) for (const v of ['A', 'B']) {
    const ctx = await browser.newContext(opt), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + 'tools/p1/dialog-preview.html?potret=' + encodeURIComponent('../../' + SRC[v]) + (view === 'mobile' ? '&touch' : ''));
    await p.waitForSelector('#zDialog .zdPort img', { timeout: 15000 });
    await p.waitForFunction(() => { const i = document.querySelector('#zDialog .zdPort img'); return i && i.complete && i.naturalWidth > 0; });
    await p.waitForTimeout(1600);   // typewriter + cross-fade settle
    const geo = await p.evaluate(() => { const r = e => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
      const im = document.querySelector('#zDialog .zdPort img'); return { dialog: r(document.getElementById('zDialog')), port: r(document.querySelector('#zDialog .zdPort')), img: r(im), src: im.getAttribute('src'), temp: document.querySelector('#zDialog .zdPort').dataset.temp }; });
    const [dx, dy, dw, dh] = geo.dialog;   // the name tab sits above the box: pad the clip
    await p.screenshot({ path: path.join(OUT, `${view}-${v}.png`), clip: { x: Math.max(0, dx - 6), y: Math.max(0, dy - 18), width: dw + 12, height: dh + 24 } });
    await p.screenshot({ path: path.join(OUT, `${view}-${v}-layar.png`) });
    res.push({ view, v, ...geo, errs }); await ctx.close();
  }
  fs.writeFileSync(path.join(OUT, 'geometry.json'), JSON.stringify(res, null, 1));
  for (const r of res) console.log(r.view, r.v, 'port', r.port, 'img', r.img, r.src, r.errs.length ? r.errs : '');
  // checks: both candidates sit in the same real slot (96 / 64 px), are art (not the crest), no JS errors
  const fails = [];
  for (const view of Object.keys(VIEWS)) {
    const [a, b] = ['A', 'B'].map(v => res.find(r => r.view === view && r.v === v)), want = view === 'desktop' ? 96 : 64;
    if (a.port[2] !== want || a.port[3] !== want) fails.push(`${view}: slot ${a.port[2]}x${a.port[3]}, want ${want}`);
    if (JSON.stringify(a.port) !== JSON.stringify(b.port) || JSON.stringify(a.img) !== JSON.stringify(b.img)) fails.push(`${view}: A and B geometry differ`);
    for (const r of [a, b]) { if (r.temp) fails.push(`${view} ${r.v}: crest placeholder shown`); if (r.errs.length) fails.push(`${view} ${r.v}: ${r.errs[0]}`); }
  }
  console.log(fails.length ? 'FAIL\n  ' + fails.join('\n  ') : 'PASS: A/B in the same 96 px and 64 px slot, art loaded, no JS errors');
  process.exitCode = fails.length ? 1 : 0;
  await browser.close(); srv.close();
})();
