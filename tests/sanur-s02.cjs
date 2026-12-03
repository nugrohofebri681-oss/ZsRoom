/* Sanur S02 playable (sanur-s02.html, Codex art PR #68): layers, shore collision, navigation,
 * occlusion, interactions, portrait deck, and that the player's real saves are never written.
 *
 *   node tests/sanur-s02.cjs
 *   SHOTS=out/dir node tests/sanur-s02.cjs     # also writes screenshots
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
let bytes = 0;

function serve() {
  return new Promise(res => {
    const s = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      bytes += fs.statSync(p).size;
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(s));
  });
}

(async () => {
  const server = await serve();
  const url = `http://localhost:${server.address().port}/sanur-s02.html`;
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
    bytes = 0;
    await p.reload();
    await p.evaluate(() => POC.ready); await p.waitForTimeout(400);
    const loadBytes = bytes;
    await p.evaluate(() => { POC.fast = true; });
    const settle = async () => { for (let i = 0; i < 90; i++) { await p.waitForTimeout(100); if (await p.evaluate(() => !POC.P.moving)) { await p.waitForTimeout(120); if (await p.evaluate(() => !POC.P.moving)) break; } } };
    const walkTo = async (x, y) => { await p.evaluate(([x, y]) => POC.walkTo(x, y), [x, y]); await settle(); };
    const put = (x, y) => p.evaluate(([x, y]) => { POC.P.x = x; POC.P.y = y; POC.F.x = x + 60; POC.F.y = y + 4; }, [x, y]);
    const hot = id => p.evaluate(id => POC.M.hotspots.find(h => h.id === id), id);
    const closeAll = () => p.evaluate(() => { if (ZUI.sheetApi) ZUI.sheetApi.close(); const m = document.getElementById('zuMoment'); if (m.classList.contains('on')) m.click(); });

    // --- scale & camera
    const cam = await p.evaluate(() => ({ s: POC.cam.s, mode: POC.cam.mode }));
    check(Math.abs(95 * cam.s - zilaPx) < 1.5, `Zila shows at ${(95 * cam.s).toFixed(1)} CSS px (room contract ${zilaPx}) — ${cam.mode}`);

    // --- layers: S02 ground + decal + y-sort props + foreground, each exactly once
    const fr = await p.evaluate(() => ({ frame: POC.perf.frame, layers: POC.M.layers }));
    const count = id => fr.frame.filter(x => x === id).length;
    const ysort = Object.entries(fr.layers).filter(([, l]) => l.mode === 'y-sort').map(([id]) => id);
    check(ysort.length === 9 && ysort.every(id => count(id) === 1), `9 y-sort props drawn once each (${ysort.join(', ')})`);
    check(count('ground') === 1 && count('alas-layangan') === 1 && count('foreground') === 1 && count('zila') === 1 && count('febri') === 1,
      'ground, kite decal, foreground, Zila and Febri each drawn once per frame');
    check(fr.frame[0] === 'ground' && fr.frame[1] === 'alas-layangan' && fr.frame[fr.frame.length - 1] === 'foreground', 'order: ground → decal → y-sorted → foreground');
    check(!fr.frame.some(x => /semak|full|clean/.test(x)), 'no composite board and no separate shrub layers on top of the foreground');

    // --- shore collision against the painted foam
    const shore = await p.evaluate(() => {
      const M = POC.M, out = { surf: [], wet: [] };
      const inSolid = (x, y) => M.solids.some(s => x + 20 > s.x && x - 20 < s.x + s.w && y + 4 > s.y && y - 14 < s.y + s.h);
      for (const [x, y] of M.foam) {
        if (x < 128) continue;
        if (!POC.blocked(x, y - 4)) out.surf.push(x);                 // standing in the foam must be refused
        if (x > 128 && x < 1248 && !inSolid(x, y + 16) && POC.blocked(x, y + 16)) out.wet.push(x);  // the wet sand just below must be open
      }
      return Object.assign(out, { sea: POC.blocked(768, 300), n: M.foam.length });
    });
    check(shore.sea && shore.surf.length === 0, `feet cannot enter sea or foam at any of the ${shore.n} traced shore columns` + (shore.surf.length ? ' — open at x ' + shore.surf : ''));
    check(shore.wet.length === 0, 'wet sand 16 u below the foam stays walkable (open shore x 192–1216; the warung corner and garden flank step on purpose)' + (shore.wet.length ? ' — blocked at x ' + shore.wet : ''));
    await put(768, 640);
    await p.keyboard.down('ArrowUp'); await p.waitForTimeout(2200); await p.keyboard.up('ArrowUp'); await p.waitForTimeout(150);
    const north = await p.evaluate(() => { const f = POC.M.foam.find(f => f[0] === 768); return { y: POC.P.y, foam: f[1] }; });
    check(north.y >= north.foam + 11 && north.y <= north.foam + 30, `holding ↑ from the paving stops on wet sand (feet y ${Math.round(north.y)}, foam ${north.foam})`);
    await shot(p, `${name}-buih`);

    // --- every hotspot reachable with the game's pathfinder; spawn and spots not inside collision
    const free = await p.evaluate(() => [POC.M.spawn.zila, ...POC.M.hotspots.map(h => [h.x, h.y])].every(([x, y]) => !POC.blocked(x, y)));
    check(free, 'spawn and all 6 hotspots stand on free ground');
    await put(700, 900);
    for (const id of ['kite', 'warung', 'aside', 'boat', 'ubud', 'uluwatu']) {
      const h = await hot(id); await walkTo(h.x, h.y);
      const d = await p.evaluate(h => Math.hypot(POC.P.x - h.x, POC.P.y - h.y), h);
      check(d < 24, `path reaches ${id} (${Math.round(d)} u)`);
      if (name === 'desktop' && SHOTS) await shot(p, `${name}-jalan-${id}`);
    }

    // --- occlusion: reachable spots behind and in front of the tall pieces
    const OCC = [['warung', 130, 520, 130, 640], ['lampu-tengah', 966, 528, 966, 600], ['pagar-kiri', 310, 507, 310, 560], ['taman', 1300, 512, 1300, 600]];
    for (const [id, bx, by, fx, fy] of OCC) {
      const r = await p.evaluate(([id, bx, by, fx, fy]) => {
        const o = {}; o.freeB = !POC.blocked(bx, by); o.freeF = !POC.blocked(fx, fy);
        POC.P.x = bx; POC.P.y = by; o.behind = POC.drawOrder(); POC.P.x = fx; POC.P.y = fy; o.front = POC.drawOrder();
        return o;
      }, [id, bx, by, fx, fy]);
      const i = (a, k) => a.indexOf(k);
      check((id === 'taman' || r.freeB) && r.freeF && i(r.behind, 'zila') < i(r.behind, id) && i(r.front, 'zila') > i(r.front, id),
        `Zila can stand behind${id === 'taman' ? ' (edge)' : ''} and in front of ${id}, y-sort flips`);
      if (SHOTS && id !== 'taman') { await put(bx, by); await p.evaluate(([x]) => { POC.F.x = x + 200; }, [bx]); await p.waitForTimeout(150); await shot(p, `${name}-oklusi-${id}`); }
    }
    await put(256, 994);
    check(await p.evaluate(() => !POC.blocked(256, 994) && POC.perf.frame.indexOf('foreground') > POC.perf.frame.indexOf('zila')), 'shrub foreground covers Zila at the lower-left edge');
    await p.waitForTimeout(120); await shot(p, `${name}-oklusi-semak`);

    // --- kite (3 steps) → stamp in sandbox
    const kite = await hot('kite');
    await put(700, 900); await walkTo(kite.x, kite.y);
    check(await p.evaluate(() => !document.getElementById('act').disabled && /layangan/i.test(document.getElementById('act').textContent)), 'action button offers "Terbangkan layangan"');
    await p.evaluate(() => document.getElementById('act').click()); await p.waitForTimeout(200);
    check(await p.evaluate(() => document.getElementById('zuSheet').classList.contains('on')), 'kite sheet opens');
    await shot(p, `${name}-layangan`);
    for (const a of ['ulur', 'tarik', 'ulur']) { await p.evaluate(a => document.querySelector(`#zuActs [data-act=${a}]`).click(), a); await p.waitForTimeout(120); }
    check(await p.evaluate(() => document.getElementById('zuMoment').classList.contains('on')), 'kite activity completes with the Sanur stamp card');
    await p.evaluate(() => document.getElementById('zuMoment').click()); await p.waitForTimeout(800);
    await shot(p, `${name}-layangan-terbang`);
    check(await p.evaluate(() => JSON.parse(localStorage.getItem(POC.KEY)).stamp === true), 'stamp saved in sandbox key zsroom-sanur-s02-v1');

    // --- warung + boat sheets
    for (const id of ['warung', 'boat']) {
      const h = await hot(id); await walkTo(h.x, h.y);
      await p.evaluate(() => POC.interact()); await p.waitForTimeout(150);
      check(await p.evaluate(() => document.getElementById('zuSheet').classList.contains('on')), `${id} interaction opens`);
      if (id === 'warung') await shot(p, `${name}-warung`);
      await closeAll(); await p.waitForTimeout(100);
    }

    // --- photo moment (stable album id) in the sandbox only
    const aside = await hot('aside');
    await walkTo(aside.x, aside.y);
    await p.evaluate(() => POC.interact()); await p.waitForTimeout(150);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => document.querySelector('#zuActs [data-act=next]').click()); await p.waitForTimeout(80); }
    await p.evaluate(() => document.querySelector('#zuActs [data-act=foto]').click()); await p.waitForTimeout(150);
    await p.evaluate(() => document.querySelector('#zuBody [data-pose="1"]').click()); await p.waitForTimeout(400);
    check(await p.evaluate(() => document.getElementById('zuMoment').classList.contains('on') && /bali-sanur-1/.test(document.getElementById('zuMCard').textContent)), 'photo flow ends with polaroid bali-sanur-1');
    await shot(p, `${name}-foto`);
    await p.evaluate(() => document.getElementById('zuMoment').click()); await p.waitForTimeout(150);
    check(await p.evaluate(() => JSON.parse(localStorage.getItem(POC.KEY)).photos['bali-sanur-1'] === 1), 'photo recorded in the sandbox');

    // --- dormant routes
    for (const id of ['ubud', 'uluwatu']) {
      const h = await hot(id); await walkTo(h.x, h.y);
      await p.evaluate(() => POC.interact()); await p.waitForTimeout(150);
      check(await p.evaluate(() => /belum dipindah/.test(document.getElementById('zuSheet').textContent)), `${id} exit stays on hold until the Sanur review`);
      await closeAll(); await p.waitForTimeout(100);
    }

    // --- tap to walk on the world
    await put(700, 820); await p.waitForTimeout(100);
    const before = await p.evaluate(() => ({ x: POC.P.x, y: POC.P.y }));
    const tap = await p.evaluate(() => POC.toScreen(POC.P.x + 120, 880));
    if (opt.hasTouch) await p.touchscreen.tap(tap.x, tap.y); else await p.mouse.click(tap.x, tap.y);
    await p.waitForTimeout(1500);
    const after = await p.evaluate(() => ({ x: POC.P.x, y: POC.P.y }));
    check(Math.hypot(after.x - before.x, after.y - before.y) > 80, 'tapping the paving walks Zila there');

    // --- layout
    const ui = await p.evaluate(() => {
      const r = el => el.getBoundingClientRect(), a = r(document.getElementById('act')), i = r(document.getElementById('info'));
      const s = POC.toScreen(POC.P.x, POC.P.y - 50);
      return { act: a.top >= 0 && a.bottom <= innerHeight && a.right <= innerWidth && a.height >= 44, btn: i.height >= 44,
        zila: s.x > 0 && s.x < innerWidth && s.y > 0 && s.y < innerHeight };
    });
    check(ui.act && ui.btn, 'action and HUD buttons inside the screen, ≥ 44 px');
    check(ui.zila, 'camera keeps Zila on screen');
    if (cam.mode === 'follow') {
      const deck = await p.evaluate(() => {
        const d = document.getElementById('deck').getBoundingClientRect(), m = document.getElementById('mini').getBoundingClientRect();
        const worldTop = POC.cam.oy, worldBottom = POC.cam.oy + 1024 * POC.cam.s, hud = document.querySelector('.hud').getBoundingClientRect();
        const a = document.getElementById('act').getBoundingClientRect();
        return { gapTop: worldTop - hud.bottom, joint: Math.abs(d.top - worldBottom), deckBottom: d.bottom, vh: innerHeight, mini: m.height,
          actInDeck: a.top >= d.top && a.bottom <= d.bottom, worldTop };
      });
      check(deck.gapTop >= 0 && deck.gapTop < 20 && deck.joint < 1.5 && Math.abs(deck.deckBottom - deck.vh) < 1,
        `portrait: header → world → deck stack with no empty bar (world top ${Math.round(deck.worldTop)} px, deck joins at the world edge)`);
      check(deck.mini >= 100 && deck.actInDeck, `portrait deck holds the map strip (${Math.round(deck.mini)} px) and the action button`);
      const m = await p.evaluate(() => { const r = document.getElementById('mini').getBoundingClientRect(), h = POC.M.hotspots.find(h => h.id === 'kite');
        return { x: r.left + h.x / 1536 * r.width, y: r.top + (h.y - 380) / (1024 - 380) * r.height }; });
      await put(1200, 640); await p.waitForTimeout(100);
      await p.touchscreen.tap(m.x, m.y); await settle(); await p.waitForTimeout(300);
      check(await p.evaluate(() => document.getElementById('zuSheet').classList.contains('on') && /pagi Sanur/.test(document.getElementById('zuSheet').textContent)),
        'tapping the kite on the map strip walks there and opens the activity');
      await shot(p, `${name}-peta-layangan`);
      await closeAll();
    }

    // --- performance numbers (headless Chromium, not a phone)
    const perf = await p.evaluate(() => { const a = POC.perf.ms.slice(-120); a.sort((x, y) => x - y); return { avg: a.reduce((s, v) => s + v, 0) / a.length, p95: a[Math.floor(a.length * .95)], mem: POC.imgBytes() }; });
    console.log(`  info update+render avg ${perf.avg.toFixed(2)} ms, p95 ${perf.p95.toFixed(2)} ms · decoded images ${(perf.mem / 1048576).toFixed(1)} MB · page load ${(loadBytes / 1048576).toFixed(2)} MB`);

    // --- reload: sandbox progress kept, real saves untouched
    await p.reload(); await p.evaluate(() => POC.ready); await p.waitForTimeout(200);
    await shot(p, `${name}-mulai`);
    const st = await p.evaluate(keys => ({ poc: JSON.parse(localStorage.getItem('zsroom-sanur-s02-v1')), prod: Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])), all: Object.keys(localStorage) }), Object.keys(PROD));
    check(st.poc.stamp === true && st.poc.photos['bali-sanur-1'] === 1, 'reload keeps the sandbox progress');
    check(Object.entries(PROD).every(([k, v]) => st.prod[k] === v), 'player saves (Bali, Bali photos, album) unchanged byte for byte');
    check(st.all.sort().join() === [...Object.keys(PROD), 'zsroom-sanur-s02-v1'].sort().join(), 'no other storage key written (' + st.all.length + ' keys)');
    await p.evaluate(() => document.getElementById('info').click()); await p.waitForTimeout(150);
    check(await p.evaluate(() => /cap Sanur ✓, foto Sanur 1\/2/.test(document.getElementById('zuSheet').textContent)), 'info reads the real save (read-only)');
    await closeAll();

    check(errors.length === 0, 'no console errors / HTTP ≥ 400' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
    await p.close();
  }
  await browser.close(); server.close();
  console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
  process.exit(failures.length ? 1 : 0);
})();
