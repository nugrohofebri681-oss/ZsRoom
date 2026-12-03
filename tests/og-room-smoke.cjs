/* Smoke test for the original bedroom (room layers 1 + 2).
 *
 *   node tests/og-room-smoke.cjs            # checks only
 *   SHOTS=out/dir node tests/og-room-smoke.cjs   # also writes screenshots
 *
 * Needs Playwright with Chromium (require('playwright')). Serves the repo with a
 * tiny built-in static server, so nothing else has to run. Exit code 1 on failure.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS;
const OUTFITS = ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const VIEWS = [
  ['desktop', { viewport: { width: 1280, height: 720 } }],
  ['land', { viewport: { width: 800, height: 360 }, isMobile: true, hasTouch: true }],
  ['port', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
];

const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log((ok ? '  ok   ' : '  FAIL ') + msg); };

function serve() {
  return new Promise(res => {
    const s = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(s));
  });
}

(async () => {
  const server = await serve();
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };
  const visible = (p, sel) => p.evaluate(sel => {
    const el = document.querySelector(sel); if (!el) return false;
    const r = el.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
  }, sel);

  for (const [name, opt] of VIEWS) {
    console.log(`\n[${name}]`);
    const p = await browser.newPage(opt), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    p.on('response', r => r.status() >= 400 && errors.push('HTTP ' + r.status() + ' ' + r.url()));
    await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object', null, { timeout: 15000 });
    await p.waitForTimeout(500);

    // --- data / module wiring
    const wiring = await p.evaluate(outfits => ({
      lines: typeof ZILA_LINES === 'object' && !!ZILA_LINES.makeup && !!ZILA_LINES.wardrobe,
      faces: outfits.every(o => M_FACE[o] && M_FACE[o].eL && M_FACE[o].lip),
      trimmed: ['maroon', 'brown', 'black'].flatMap(o => ['left', 'right'].map(d => { const t = L.images[o + '_' + d].trimmed; return !!t && (t[0] > 40 || t[2] > 40); })),
      sameSize: Object.entries(L.images).every(([k, v]) => !v.trimmed || (v.width === v.naturalWidth && v.height > 300)),
      untouched: !L.images.white_left.trimmed && !L.images.cream_down.trimmed,
    }), OUTFITS);
    check(wiring.lines, 'dialog data loaded (ZILA_LINES)');
    check(wiring.faces, 'face anchors exist for all 8 outfits');
    check(wiring.trimmed.every(Boolean), 'stray sheet slivers trimmed on maroon/brown/black side sprites');
    check(wiring.untouched, 'clean sprites left as they are');
    check(wiring.sameSize, 'cleaned sprites keep their size (no scale / pivot shift)');

    // --- wardrobe: open, pick, wear, saved
    await p.evaluate(() => { P.x = 1130; P.y = 450; P.dir = 'up'; P.pose = 'stand'; interact(); });
    await p.waitForTimeout(400);
    check(await p.evaluate(() => L.page === 'wardrobe'), 'wardrobe opens from the cue');
    await p.evaluate(() => [...document.querySelectorAll('#lClothes button')].find(b => /maroon/i.test(b.textContent) && !/rok/i.test(b.textContent)).click());
    check(await visible(p, '#lChoices button'), 'wardrobe action row is inside the screen');
    await shot(p, `${name}-wardrobe`);
    await p.evaluate(() => document.querySelector('#lChoices button').click());
    await p.waitForTimeout(150);
    check(await p.evaluate(() => L.outfit === 'maroon' && localStorage.getItem('zila-lemari-v1') === 'maroon'), 'outfit worn and saved under zila-lemari-v1');
    check(await p.evaluate(() => document.querySelector('#zrHudL .zrAvatar img').src.includes('maroon') || document.body.classList.contains('zr-portrait')), 'HUD avatar follows the outfit');
    await p.evaluate(() => vEnd());

    // --- makeup: targets, apply, persist, finish, mirror
    await p.evaluate(() => { P.x = 800; P.y = 440; P.dir = 'up'; interact(); });
    await p.waitForTimeout(700);
    check(await p.evaluate(() => L.page === 'makeup'), 'vanity opens the makeup panel');
    const t = await p.evaluate(() => { const r = document.querySelector('.mTarget').getBoundingClientRect(); return [r.width, r.height]; });
    check(t[0] >= 44 && t[1] >= 44, `tap targets ≥ 44 px (got ${t.join('x')})`);
    await shot(p, `${name}-makeup`);
    const tapAll = async () => { for (let i = 0; i < 3; i++) { const b = await p.$('.mTarget:not([disabled])'); if (!b) break; await b.click({ force: true }); await p.waitForTimeout(60); } };
    await p.evaluate(() => mSelect('blush')); await tapAll();
    await p.evaluate(() => mSelect('lip')); await tapAll();
    check(await p.evaluate(() => M.done.blush && M.done.lip), 'blush and lipstick applied by tapping');
    check(await p.evaluate(() => JSON.parse(localStorage.getItem('zila-makeup-v1')).done.lip === true), 'look saved under zila-makeup-v1');
    check(await p.evaluate(() => /tersimpan/.test(document.getElementById('mCount').textContent)), 'saved state is labelled');
    await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].find(b => /hasil/.test(b.textContent)).click());
    await p.waitForTimeout(200);
    check(await p.evaluate(() => !!document.getElementById('mBefore') && !!document.getElementById('mAfter')), 'finish shows before / after');
    check(await visible(p, '#lChoices button'), 'result action row is inside the screen');
    await shot(p, `${name}-makeup-result`);
    await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].find(b => /Ngaca/.test(b.textContent)).click());
    await p.waitForTimeout(500);
    check(await p.evaluate(() => (document.querySelector('.lReflection')?.src || '').startsWith('data:image')), 'mirror reflection shows the makeup');
    await shot(p, `${name}-mirror`);
    await p.evaluate(() => vEnd());
    check(await p.evaluate(() => !vBusy() && !L.page && document.getElementById('lBubble').hidden), 'closing leaves the game free to move');

    // clear needs two taps
    await p.evaluate(() => startMakeup()); await p.waitForTimeout(300);
    await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].find(b => /Bersihkan/.test(b.textContent)).click());
    check(await p.evaluate(() => M.done.lip === true), 'first tap on "Bersihkan semua" only asks');
    await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].find(b => /Yakin/.test(b.textContent)).click());
    check(await p.evaluate(() => !Object.keys(M.done).length), 'second tap clears the look');
    await p.evaluate(() => vEnd());

    // --- voice: no theatrical defaults left in the room data
    const loud = await p.evaluate(() => (JSON.stringify(ZILA_LINES).match(/omay|😭|im so pretty/gi) || []).length);
    check(loud === 0, 'room lines free of "omaygaddd" / "😭" defaults');

    check(errors.length === 0, 'no console errors / HTTP ≥ 400' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
    await p.close();
  }
  await browser.close(); server.close();
  console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
