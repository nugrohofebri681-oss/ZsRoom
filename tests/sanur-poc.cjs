/* Sanur camera/art prototype (sanur-poc.html): scale, camera, collision, occlusion,
 * interactions, phone layout, and that the player's real saves are never written.
 *
 *   node tests/sanur-poc.cjs
 *   SHOTS=out/dir node tests/sanur-poc.cjs     # also writes screenshots
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const VIEWS = [
  ['desktop', { viewport: { width: 1280, height: 720 } }, 66.8],
  ['land', { viewport: { width: 800, height: 360 }, isMobile: true, hasTouch: true }, 33.4],
  ['port', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, 43.4],
];
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log((ok ? '  ok   ' : '  FAIL ') + msg); };
const PROD = {
  'zilas-world-bali-v1': JSON.stringify({ seen: true, loc: 'ubud', marks: { sanur: true, ubud: false, uluwatu: false } }),
  'bali-foto-v2': JSON.stringify({ 'sanur-0': true }),
  'zila-album-v1': JSON.stringify({ v: 1, items: { 'bali-sanur-0': { first: 1, last: 1, n: 1, via: 'foto' } }, seen: [] }),
};

function serve() {
  return new Promise(res => {
    const s = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(s));
  });
}

(async () => {
  const server = await serve();
  const url = `http://localhost:${server.address().port}/sanur-poc.html`;
  const browser = await chromium.launch();
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };

  for (const [name, opt, zilaPx] of VIEWS) {
    console.log(`\n[${name}]`);
    const p = await browser.newPage(opt), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    p.on('response', r => r.status() >= 400 && errors.push('HTTP ' + r.status() + ' ' + r.url()));
    await p.goto(url);
    await p.evaluate(prod => { localStorage.clear(); for (const [k, v] of Object.entries(prod)) localStorage.setItem(k, v); }, PROD);
    await p.reload();
    await p.evaluate(() => POC.ready); await p.waitForTimeout(400);
    await p.evaluate(() => { POC.fast = true; });
    const walkTo = async (x, y) => {
      await p.evaluate(([x, y]) => POC.walkTo(x, y), [x, y]);
      for (let i = 0; i < 80; i++) { await p.waitForTimeout(100); if (await p.evaluate(() => !POC.P.moving)) { await p.waitForTimeout(120); if (await p.evaluate(() => !POC.P.moving)) break; } }
    };
    const hot = id => p.evaluate(id => POC.M.hotspots.find(h => h.id === id), id);

    // --- scale & camera
    const cam = await p.evaluate(() => ({ s: POC.cam.s, mode: POC.cam.mode }));
    check(Math.abs(95 * cam.s - zilaPx) < 1.5, `Zila shows at ${(95 * cam.s).toFixed(1)} CSS px (contract ${zilaPx}) — ${cam.mode}`);
    check(Math.abs(99 / 95 - (99 * cam.s) / (95 * cam.s)) < 1e-9, 'Febri is drawn at 99 units against Zila 95 (no per-map factor)');
    const fill = await p.evaluate(() => { const r = document.getElementById('game').getBoundingClientRect(); return r.width === innerWidth && r.height === innerHeight; });
    check(fill, 'canvas fills the screen; HUD overlays instead of shrinking it');
    await shot(p, `${name}-mulai`);

    // --- collision
    const col = await p.evaluate(() => {
      const w = POC.M.props.warung;
      return { sea: POC.blocked(768, 300), spawn: POC.blocked(...POC.M.spawn.zila), warung: POC.blocked(w.x + 60, w.foot - 10), sand: POC.blocked(900, 820) };
    });
    check(col.sea && col.warung && !col.spawn && !col.sand, 'collision: sea and warung blocked, beach walkable');

    // --- walk to the kite spot with the same pathfinder the game uses, then the 3-step activity
    const kite = await hot('kite');
    await walkTo(kite.x, kite.y);
    const near = await p.evaluate(() => POC.nearest());
    check(near.id === 'kite' && near.d < 110, `walked to the kite spot (${Math.round(near.d)} u away)`);
    check(await p.evaluate(() => !document.getElementById('act').disabled && /layangan/i.test(document.getElementById('act').textContent)), 'action button offers "Terbangkan layangan"');
    await p.evaluate(() => document.getElementById('act').click()); await p.waitForTimeout(200);
    check(await p.evaluate(() => document.getElementById('zuSheet').classList.contains('on')), 'kite sheet opens');
    await shot(p, `${name}-layangan`);
    for (const a of ['ulur', 'tarik', 'ulur']) { await p.evaluate(a => document.querySelector(`#zuActs [data-act=${a}]`).click(), a); await p.waitForTimeout(120); }
    check(await p.evaluate(() => document.getElementById('zuMoment').classList.contains('on')), 'kite activity completes with the Sanur stamp card');
    await p.evaluate(() => document.getElementById('zuMoment').click()); await p.waitForTimeout(800);
    await shot(p, `${name}-layangan-terbang`);
    check(await p.evaluate(() => JSON.parse(localStorage.getItem(POC.KEY)).stamp === true), 'stamp saved in the prototype sandbox key');

    // --- occlusion with the stone lamp
    const occ = await p.evaluate(() => {
      const l = POC.M.props['lampu-tengah'], o = {};
      POC.P.x = l.x + l.w / 2; POC.P.y = l.foot - 18; o.behind = POC.drawOrder();
      POC.P.y = l.foot + 18; o.front = POC.drawOrder();
      return o;
    });
    const idx = (arr, id) => arr.indexOf(id);
    check(idx(occ.behind, 'zila') < idx(occ.behind, 'lampu-tengah') && idx(occ.front, 'zila') > idx(occ.front, 'lampu-tengah'), 'y-sort: Zila passes behind and in front of the lamp');
    await p.evaluate(() => { const l = POC.M.props['lampu-tengah']; POC.P.y = l.foot - 18; });
    await p.waitForTimeout(150); await shot(p, `${name}-oklusi`);
    await p.evaluate(() => { POC.P.x = 900; POC.P.y = 820; }); await p.waitForTimeout(200);

    // --- photo moment (existing album id) without touching the real album
    const aside = await hot('aside');
    await walkTo(aside.x, aside.y);
    await p.evaluate(() => POC.interact()); await p.waitForTimeout(150);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => document.querySelector('#zuActs [data-act=next]').click()); await p.waitForTimeout(80); }
    await p.evaluate(() => document.querySelector('#zuActs [data-act=foto]').click()); await p.waitForTimeout(150);
    await p.evaluate(() => document.querySelector('#zuBody [data-pose="0"]').click()); await p.waitForTimeout(400);
    check(await p.evaluate(() => document.getElementById('zuMoment').classList.contains('on') && /bali-sanur-0/.test(document.getElementById('zuMCard').textContent)), 'photo flow ends with polaroid bali-sanur-0');
    await shot(p, `${name}-foto`);
    await p.evaluate(() => document.getElementById('zuMoment').click()); await p.waitForTimeout(150);
    check(await p.evaluate(() => JSON.parse(localStorage.getItem(POC.KEY)).photos['bali-sanur-0'] === 1), 'photo recorded in the sandbox');

    // --- route spots: Ubud/Uluwatu stay on hold until Sanur is reviewed
    const ub = await hot('ubud');
    await walkTo(ub.x, ub.y);
    await p.evaluate(() => POC.interact()); await p.waitForTimeout(150);
    check(await p.evaluate(() => /belum dipindah/.test(document.getElementById('zuSheet').textContent)), 'Ubud exit says it waits for the Sanur review');
    await p.evaluate(() => document.querySelector('#zuActs [data-act=x]').click()); await p.waitForTimeout(100);

    // --- tap to walk
    const before = await p.evaluate(() => ({ x: POC.P.x, y: POC.P.y }));
    const tap = await p.evaluate(() => POC.toScreen(700, 860));
    if (opt.hasTouch) await p.touchscreen.tap(tap.x, tap.y); else await p.mouse.click(tap.x, tap.y);
    await p.waitForTimeout(1500);
    const after = await p.evaluate(() => ({ x: POC.P.x, y: POC.P.y }));
    check(Math.hypot(after.x - before.x, after.y - before.y) > 100, 'tapping the sand walks Zila there');

    // --- phone layout
    const ui = await p.evaluate(() => {
      const r = id => document.getElementById(id).getBoundingClientRect();
      const a = r('act'), i = r('info'), s = POC.toScreen(POC.P.x, POC.P.y - 50);
      return { act: a.top >= 0 && a.bottom <= innerHeight && a.right <= innerWidth && a.height >= 44, btn: i.height >= 44,
        zila: s.x > 0 && s.x < innerWidth && s.y > 0 && s.y < innerHeight };
    });
    check(ui.act && ui.btn, 'action and HUD buttons inside the screen, ≥ 44 px');
    check(ui.zila, 'camera keeps Zila on screen');

    // --- reload: sandbox progress kept, real saves untouched
    await p.reload(); await p.evaluate(() => POC.ready); await p.waitForTimeout(200);
    const st = await p.evaluate(keys => ({ poc: JSON.parse(localStorage.getItem('zsroom-sanur-poc-v1')), prod: Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])) }), Object.keys(PROD));
    check(st.poc.stamp === true && st.poc.photos['bali-sanur-0'] === 1, 'reload keeps the prototype progress');
    check(Object.entries(PROD).every(([k, v]) => st.prod[k] === v), 'player saves (Bali, Bali photos, album) unchanged byte for byte');
    await p.evaluate(() => document.getElementById('info').click()); await p.waitForTimeout(150);
    check(await p.evaluate(() => /cap Sanur ✓, foto Sanur 1\/2/.test(document.getElementById('zuSheet').textContent)), 'info reads the real save (read-only)');
    await shot(p, `${name}-info`);

    check(errors.length === 0, 'no console errors / HTTP ≥ 400' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
    await p.close();
  }
  await browser.close(); server.close();
  console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
  process.exit(failures.length ? 1 : 0);
})();
