// End-to-end QA for Zila's Room Remaster.   node tests/e2e.mjs [--shots DIR]
// Requires the `playwright` package (npm i -D playwright, or a global install via NODE_PATH).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { serve } from './server.mjs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const shotsDir = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
const results = [];
let server, base;

async function test(name, fn) {
  const t0 = Date.now();
  try { const info = await fn(); results.push({ name, ok: true, ms: Date.now() - t0, info: info || '' }); console.log(`  ✓ ${name}${info ? ' — ' + info : ''}`); }
  catch (e) { results.push({ name, ok: false, ms: Date.now() - t0, info: String(e && e.message || e).split('\n')[0] }); console.log(`  ✗ ${name}\n      ${e && e.stack || e}`); }
}
const assert = (c, m) => { if (!c) throw new Error('assert: ' + m); };

async function newGamePage(browser, ctxOpts = {}, { fresh = true } = {}) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page._errors = []; page._404 = [];
  page.on('console', (m) => { if (m.type() === 'error') page._errors.push(m.text()); });
  page.on('pageerror', (e) => page._errors.push('pageerror: ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400) page._404.push(r.url()); });
  await page.goto(base + 'index.html');
  await page.waitForFunction(() => window.__zrReady, null, { timeout: 20000 });
  if (fresh) await page.evaluate(() => localStorage.clear());
  return { ctx, page };
}
async function start(page, cont = false) {
  await page.click(cont ? '#tContinue' : '#tNew');
  await page.waitForFunction(() => window.__zrStarted);
  await page.waitForTimeout(cont ? 200 : 900);   // new game shows a short intro dialogue
  await drain(page);
}
/* finish whatever dialogue / overlay is open; picks the LAST choice (the "cancel" option) */
async function drain(page, max = 60) {
  for (let i = 0; i < max; i++) {
    const st = await page.evaluate(() => ({ busy: ZR.busy, dlg: ZR.dlg.open(), menu: ZR.menus.isOpen(), ov: ZR.activities.overlayOpen(), choices: document.querySelectorAll('#dChoices button').length }));
    if (!st.busy && !st.dlg && !st.menu && !st.ov) return;
    if (st.menu) await page.evaluate(() => ZR.menus.close());
    else if (st.ov) await page.evaluate(() => ZR.activities.escape());
    else if (st.dlg) {
      if (st.choices) await page.click('#dChoices button:last-child'); else await page.evaluate(() => ZR.dlg.advance());
    }
    await page.waitForTimeout(90);
  }
  throw new Error('could not drain UI state');
}
const S = (page) => page.evaluate(() => JSON.parse(JSON.stringify({ ...ZR.state.data, px: ZR.player.x, py: ZR.player.y, pose: ZR.player.pose, scene: ZR.world.current.id })));
async function advanceUntilChoices(page) {
  for (let i = 0; i < 20; i++) {
    if (await page.locator('#dChoices button').count()) return;
    await page.evaluate(() => ZR.dlg.advance()); await page.waitForTimeout(80);
  }
  throw new Error('no choices appeared');
}
async function interactAt(page, id) { await page.evaluate((id) => { ZR.world.runInteraction(id); }, id); await page.waitForTimeout(80); }
/* wait for a condition while auto-advancing plain dialogue lines */
async function until(page, pred, ms = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await page.evaluate(pred)) return;
    await page.evaluate(() => { if (ZR.dlg.open() && !document.querySelectorAll('#dChoices button').length) ZR.dlg.advance(); });
    await page.waitForTimeout(120);
  }
  throw new Error('timeout waiting for ' + pred);
}
async function shot(page, name) { if (shotsDir) await page.screenshot({ path: `${shotsDir}/${name}.png` }); }

(async () => {
  server = await serve(0);
  base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  console.log('Zila\'s Room Remaster — E2E');

  /* ================= desktop */
  const { page } = await newGamePage(browser, { viewport: { width: 1440, height: 900 } });
  await test('startup: title + assets load without errors', async () => {
    await shot(page, '01_title');
    const missing = await page.evaluate(() => ZR.assets.missing);
    assert(!missing.length, 'missing ' + missing);
    return 'ready';
  });
  await test('new game: intro dialogue, HUD visible', async () => {
    await start(page);
    assert(await page.isVisible('#hudStatus'), 'status panel');
    const s = await S(page);
    assert(s.day === 1 && s.minutes >= 390 && s.stats.love === 100, 'initial state');
    await shot(page, '02_bedroom_start');
  });
  await test('keyboard movement + 4-direction facing', async () => {
    const a = await S(page);
    await page.keyboard.down('KeyD'); await page.waitForTimeout(500); await page.keyboard.up('KeyD');
    const b = await S(page);
    assert(b.px > a.px + 40, `moved right ${a.px}->${b.px}`);
    assert(await page.evaluate(() => ZR.player.dir) === 'right', 'facing right');
    await page.keyboard.down('KeyS'); await page.waitForTimeout(300); await page.keyboard.up('KeyS');
    assert(await page.evaluate(() => ZR.player.dir) === 'down', 'facing down');
    return `Δx=${Math.round(b.px - a.px)}`;
  });
  await test('run (Shift) is faster than walk', async () => {
    await page.evaluate(() => ZR.player.place(600, 640, 'right'));
    await page.keyboard.down('KeyD'); await page.waitForTimeout(400); await page.keyboard.up('KeyD');
    const walk = (await S(page)).px - 600;
    await page.evaluate(() => ZR.player.place(600, 640, 'right'));
    await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyD'); await page.waitForTimeout(400); await page.keyboard.up('KeyD'); await page.keyboard.up('ShiftLeft');
    const run = (await S(page)).px - 600;
    assert(run > walk * 1.25, `run ${run} walk ${walk}`);
    return `walk ${Math.round(walk)} / run ${Math.round(run)}`;
  });
  await test('collision: cannot enter furniture or leave the room', async () => {
    await page.evaluate(() => ZR.player.place(792, 460, 'up'));
    await page.keyboard.down('KeyW'); await page.waitForTimeout(900); await page.keyboard.up('KeyW');
    let s = await S(page); assert(s.py > 423, 'blocked by stool ' + s.py);
    await page.evaluate(() => ZR.player.place(1100, 500, 'right'));
    await page.keyboard.down('KeyD'); await page.waitForTimeout(1500); await page.keyboard.up('KeyD');
    s = await S(page); assert(s.px < 1326, 'right wall ' + s.px);
    // random walk fuzz: player must never stand in a blocked spot
    const bad = await page.evaluate(async () => {
      let bad = 0; const keys = ['KeyW', 'KeyA', 'KeyS', 'KeyD'];
      ZR.player.place(780, 600, 'up');
      for (let i = 0; i < 40; i++) {
        const k = keys[(Math.random() * 4) | 0]; ZR.input.keys[k] = true; ZR.input.keys.ShiftLeft = Math.random() < 0.5;
        await new Promise((r) => setTimeout(r, 70)); ZR.input.keys[k] = false;
        if (ZR.world.current.blocked(ZR.player.x, ZR.player.y)) bad++;
      }
      ZR.input.keys.ShiftLeft = false; return bad;
    });
    assert(bad === 0, 'stood in blocked cell ' + bad);
    await drain(page);
  });
  await test('doorway is bounded (v8.1 bug: could walk off the map)', async () => {
    await page.evaluate(() => ZR.player.place(755, 790, 'down'));
    await page.keyboard.down('KeyS'); await page.waitForTimeout(1200); await page.keyboard.up('KeyS');
    const s = await S(page);
    assert(s.py < 880, 'y bounded ' + s.py);
    const opened = await page.evaluate(() => ZR.dlg.open());
    await drain(page);
    return opened ? 'door prompt opened' : 'bounded';
  });
  await test('interaction: mirror (original line + vignette pop-up + close)', async () => {
    await page.evaluate(() => ZR.player.place(1145, 465, 'right'));
    await page.keyboard.press('KeyE'); await page.waitForTimeout(150);
    const txt = await page.evaluate(() => (ZR.dlg.advance(), document.getElementById('dText').textContent));
    assert(txt.includes('cantik bangeeet'), 'mirror line: ' + txt);
    const vg = await page.evaluate(() => ({ id: ZR.vignette.current, on: document.getElementById('vignette').classList.contains('on'), pose: ZR.player.pose, dir: ZR.player.dir }));
    assert(vg.id === 'mirror' && vg.on && vg.pose === null, 'vignette pop-up instead of stacked pose ' + JSON.stringify(vg));
    assert(vg.dir === 'right', 'Zila faces the mirror');
    await shot(page, '03_mirror_vignette');
    await drain(page);
    assert(!(await page.evaluate(() => document.getElementById('vignette').classList.contains('on'))), 'pop-up closed');
  });
  await test('NPC Oyen: talk + pet advances quest & daily routine', async () => {
    await interactAt(page, 'cat');
    await advanceUntilChoices(page);
    await shot(page, '04_oyen_choices');
    await page.click('#dChoices button:nth-child(1)'); // pet
    await drain(page);
    const s = await S(page);
    assert(s.quests.q_morning.step >= 1, 'quest step ' + JSON.stringify(s.quests.q_morning));
    assert(s.oyen.pettedDay === 1, 'petted');
  });
  await test('Oyen play mini-game resolves', async () => {
    await interactAt(page, 'cat'); await advanceUntilChoices(page);
    await page.click('#dChoices button:nth-child(3)');
    await page.waitForSelector('#ometer');
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Space'); await page.waitForTimeout(800); }
    await page.waitForTimeout(1200); await drain(page);
    assert((await S(page)).oyen.playedDay === 1, 'played');
  });
  await test('vanity makeup overlay (v8.1) + mood', async () => {
    const m0 = (await S(page)).stats.mood;
    await interactAt(page, 'vanity');
    await page.evaluate(() => ZR.dlg.advance()); await page.evaluate(() => ZR.dlg.advance());
    await page.waitForSelector('#makeupScene.on', { timeout: 3000 });
    await shot(page, '05_makeup');
    await page.waitForFunction(() => !document.querySelector('#makeupScene.on'), null, { timeout: 8000 });
    await drain(page);
    const s = await S(page);
    assert(s.stats.mood > m0, 'mood up'); assert(s.quests.q_morning.step >= 2, 'quest step makeup');
  });
  await test('ZILA-PC laptop: app loads lazily in iframe', async () => {
    await interactAt(page, 'desk');
    for (let i = 0; i < 8 && !(await page.evaluate(() => ZR.activities.overlayOpen())); i++) { await page.evaluate(() => ZR.dlg.advance()); await page.waitForTimeout(80); }
    await page.waitForSelector('#zilaLaptop.on');
    await shot(page, '06_laptop');
    await page.click('[data-app="heavy-days"]');
    const frame = page.frameLocator('#zframe');
    await frame.locator('body').waitFor({ timeout: 5000 });
    const len = await frame.locator('body').evaluate((b) => b.innerText.length);
    assert(len > 50, 'app content');
    await page.click('#zback'); await page.click('#zClose'); await drain(page);
    const s = await S(page); assert(s.quests.q_morning.status === 'done', 'morning quest done');
    return 'quest "Selamat pagi" completed';
  });
  await test('click-to-move pathfinding around furniture', async () => {
    await page.evaluate(() => ZR.player.place(600, 470, 'down'));
    const target = await page.evaluate(() => { const s = ZR.camera.toScreen(1000, 520); return s; });
    await page.mouse.click(target.x, target.y);
    await page.waitForTimeout(3500);
    const s = await S(page);
    assert(Math.hypot(s.px - 1000, s.py - 520) < 30, `arrived ${s.px},${s.py}`);
  });
  await test('click an object → walk there → interact (catbed)', async () => {
    await page.evaluate(() => ZR.player.place(400, 800, 'up'));
    const t = await page.evaluate(() => ZR.camera.toScreen(1140, 640));
    await page.mouse.click(t.x, t.y);
    await page.waitForFunction(() => ZR.dlg.open(), null, { timeout: 8000 });
    const txt = await page.evaluate(() => (ZR.dlg.advance(), document.getElementById('dText').textContent));
    assert(txt.includes('purrrr'), txt);
    await drain(page);
  });
  await test('all original v8.1 interactables still respond (regression)', async () => {
    const ids = ['bed', 'nightstand', 'window', 'vanity', 'wardrobe', 'mirror', 'desk', 'bookshelf', 'cat', 'catbed', 'table', 'door'];
    const firsts = {};
    for (const id of ids) {
      await interactAt(page, id);
      firsts[id] = await page.evaluate(() => (ZR.dlg.advance(), document.getElementById('dText').textContent));
      await drain(page);
    }
    const orig = await page.evaluate(() => ZR.data.ORIGINAL_LINES);
    for (const id of ['bed', 'nightstand', 'vanity', 'mirror', 'bookshelf', 'catbed', 'table']) assert(firsts[id] === orig[id][0], `${id}: "${firsts[id]}"`);
    return ids.length + ' objects';
  });
  await test('door → Mixue: travel, order, pap, eat (v9 flow) → home', async () => {
    await interactAt(page, 'door');
    await advanceUntilChoices(page);
    await page.click('#dChoices button:nth-child(1)');
    await until(page, () => ZR.world.current.id === 'mixue' && !ZR.activities.overlayOpen() && !ZR.busy);
    await drain(page);
    await shot(page, '07_mixue');
    const money0 = (await S(page)).money;
    await interactAt(page, 'counter');
    for (let i = 0; i < 6 && !(await page.evaluate(() => ZR.menus.isOpen())); i++) { await page.evaluate(() => ZR.dlg.advance()); await page.waitForTimeout(80); }
    await page.click('[data-k="twin"][data-m="here"]');
    await drain(page);
    let s = await S(page);
    assert(s.money === money0 - 16000 && s.mixue.carry === 'twin', 'paid & carrying');
    await interactAt(page, 'table2');
    await until(page, () => !!document.querySelector('.selfie')); await page.waitForTimeout(900); await shot(page, '08_selfie');
    await drain(page, 120);
    s = await S(page);
    assert(s.mixue.consumed.includes('twin') && s.photos.length >= 1, 'ate + photo');
    await interactAt(page, 'exit');
    await until(page, () => ZR.world.current.id === 'bedroom' && !ZR.activities.overlayOpen() && !ZR.busy);
    s = await S(page); assert(s.quests.q_jajan.status === 'done', 'jajan quest');
  });
  await test('Dimsum cashier mini-game: 1 correct order', async () => {
    await page.evaluate(() => { ZR.world.travel('dimsum', 'door'); });
    await until(page, () => ZR.world.current.id === 'dimsum' && !ZR.activities.overlayOpen());
    await page.evaluate(() => ZR.player.place(750, 373, 'down'));
    await page.waitForTimeout(200); await shot(page, '09_dimsum');
    const done0 = (await S(page)).dimsum.done;
    await interactAt(page, 'pos');
    await until(page, () => !!document.querySelector('#pos'));
    const qty = await page.evaluate(() => ZR.data.DIMSUM_ORDERS[ZR.state.data.dimsum.done % ZR.data.DIMSUM_ORDERS.length].qty);
    for (let i = 0; i < 3; i++) for (let k = 0; k < qty[i]; k++) await page.click(`[data-d="${i}"][data-v="1"]`);
    await page.click('[data-a="check"]');
    const correct = await page.evaluate(() => { const D = ZR.data, o = D.DIMSUM_ORDERS[ZR.state.data.dimsum.done % D.DIMSUM_ORDERS.length]; return o.cash - o.qty.reduce((a, q, i) => a + q * D.DIMSUM_MENU[i].price, 0); });
    await page.click(`[data-pay="${correct}"]`);
    await page.click('[data-a="finish"]');
    await drain(page);
    const s = await S(page);
    assert(s.dimsum.done === done0 + 1, 'served');
    await page.evaluate(() => { ZR.world.travel('bedroom', 'door'); });
    await until(page, () => ZR.world.current.id === 'bedroom' && !ZR.activities.overlayOpen());
    return `served → ${s.dimsum.done}, money ${s.money}`;
  });
  await test('time system + night lighting + sleep ends the day', async () => {
    await page.evaluate(() => { ZR.state.data.minutes = 22 * 60 + 10; ZR.emit('time:minute'); });
    await page.waitForTimeout(300); await shot(page, '10_night');
    await interactAt(page, 'bed');
    await until(page, () => !!document.querySelector('#sleepMenu.on'));
    await page.click('[data-sleep="call"]');
    await page.click('[data-call="whatsapp"]');
    await page.click('#sleepNowBtn');
    await page.waitForSelector('#modal.on', { timeout: 5000 });
    await shot(page, '11_day_summary');
    await drain(page);
    const s = await S(page);
    assert(s.day === 2 && s.minutes === 390 && s.stats.energy >= 99, `day ${s.day} ${s.minutes} ${s.stats.energy}`);
    assert(s.quests.q_malam.status === 'done', 'night quest');
    assert(s.daily.day === 2, 'daily reset');
  });
  await test('save → reload → continue restores progress', async () => {
    await page.evaluate(() => { ZR.state.save('manual'); });
    const before = await S(page);
    await page.reload(); await page.waitForFunction(() => window.__zrReady);
    assert(!(await page.isDisabled('#tContinue')), 'continue enabled');
    await start(page, true);
    const after = await S(page);
    assert(after.day === before.day && after.money === before.money && after.xp === before.xp, 'restored');
    assert(Math.abs(after.px - before.px) < 2, 'position restored');
    return `day ${after.day}, Lv ${after.level}, ${after.xp} XP`;
  });
  await test('menus: pause / journal tabs / settings persist', async () => {
    await page.keyboard.press('Escape'); await page.waitForSelector('#modal.on');
    await shot(page, '12_pause');
    await page.click('[data-a="journal"]');
    for (const t of ['quest', 'daily', 'map', 'bag', 'controls']) { await page.click(`.tabs [data-t="${t}"]`); await page.waitForTimeout(60); }
    await page.click('.tabs [data-t="map"]'); await shot(page, '13_journal_map');
    await page.keyboard.press('Escape');
    await page.evaluate(() => { ZR.menus.settings(); });
    await page.selectOption('#s_textSpeed', '2');
    await page.keyboard.press('Escape');
    const ts = await page.evaluate(() => JSON.parse(localStorage.getItem('zsroom.remaster.settings.v1')).textSpeed);
    assert(ts === 2, 'setting saved');
  });
  await test('hotbar: number keys / item use', async () => {
    await page.evaluate(() => ZR.state.give('original', 1));
    const e0 = (await S(page)).stats.energy;
    await page.evaluate(() => { ZR.state.data.stats.energy = 50; });
    const key = await page.evaluate(() => ZR.hud.slots.find((x) => x.id === 'original').key);
    await page.keyboard.press('Digit' + key); await page.waitForTimeout(200); await drain(page);
    const s = await S(page);
    assert(s.inv.original === 0 && s.stats.energy > 50, 'consumed');
    await page.keyboard.press('Digit2'); await page.waitForSelector('#modal.on'); await page.keyboard.press('Escape');
    return 'energy 50 → ' + s.stats.energy;
  });
  await test('zoom: wheel / keys stay inside limits', async () => {
    for (let i = 0; i < 20; i++) await page.keyboard.press('Equal');
    const z1 = await page.evaluate(() => [ZR.camera.zoom, ZR.camera.maxZ]);
    assert(z1[0] <= z1[1] + 1e-6, 'max');
    for (let i = 0; i < 30; i++) await page.keyboard.press('Minus');
    const z2 = await page.evaluate(() => [ZR.camera.zoom, ZR.camera.minZ]);
    assert(Math.abs(z2[0] - z2[1]) < 1e-6, 'min');
  });
  await test('performance: frame rate over 3 s (headless desktop)', async () => {
    await page.evaluate(() => ZR.player.place(780, 600, 'up'));
    await page.keyboard.down('KeyD'); await page.waitForTimeout(1500); await page.keyboard.up('KeyD');
    const fps = await page.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(n / 3); })(); }));
    assert(fps > 30, 'fps ' + fps);
    return `${fps.toFixed(0)} fps`;
  });
  await test('no console errors / no 404 on desktop run', async () => {
    const errs = page._errors.filter((e) => !/favicon/.test(e));
    assert(!errs.length, errs.join(' | '));
    assert(!page._404.length, page._404.join(', '));
  });
  await page.context().close();

  /* ================= mobile */
  for (const [label, dev] of [['android-landscape', { ...devices['Pixel 7 landscape'] }], ['android-portrait', { ...devices['Pixel 7'] }], ['celeron-laptop-1366', { viewport: { width: 1366, height: 768 } }]]) {
    const { page: m } = await newGamePage(browser, dev);
    await test(`${label}: layout + controls`, async () => {
      await start(m);
      const compact = await m.evaluate(() => document.body.classList.contains('compact'));
      const touch = await m.isVisible('#joystickZone');
      if (dev.hasTouch) assert(touch, 'joystick visible');
      await shot(m, `20_${label}`);
      if (dev.hasTouch) {
        const box = await m.locator('#joystickZone').boundingBox();
        const before = await S(m);
        const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
        await m.evaluate(({ cx, cy }) => {
          const z = document.getElementById('joystickZone');
          const ev = (t, x, y) => z.dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: x, clientY: y, bubbles: true, pointerType: 'touch' }));
          ev('pointerdown', cx, cy); ev('pointermove', cx + 60, cy); window._joyEnd = () => ev('pointerup', cx + 60, cy);
        }, { cx, cy });
        await m.waitForTimeout(700);
        await m.evaluate(() => window._joyEnd());
        const after = await S(m);
        assert(after.px > before.px + 30, `joystick moved ${before.px}->${after.px}`);
        await m.evaluate(() => ZR.player.place(1145, 465, 'right'));
        await m.locator('#interactBtn').dispatchEvent('pointerdown');
        await m.waitForTimeout(150);
        assert(await m.evaluate(() => ZR.dlg.open()), 'A button interacts');
        await shot(m, `21_${label}_dialog`);
        await drain(m);
      }
      const z = await m.evaluate(() => ZR.camera.zoom * 104);
      assert(z >= 53, 'character readable: ' + z);
      const errs = m._errors; assert(!errs.length, errs.join('|'));
      return `compact=${compact}, Zila ≈ ${Math.round(z)}px tall`;
    });
    await m.context().close();
  }

  /* ================= original preserved */
  await test('original v8.1 build still loads (backup preserved)', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(base + 'original/index.html'); await p.waitForTimeout(2500);
    await shot(p, '00_original_v81');
    await ctx.close();
    assert(!errs.length, errs.join('|'));
  });

  await browser.close(); server.close();
  const pass = results.filter((r) => r.ok).length;
  console.log(`\n${pass}/${results.length} passed`);
  fs.writeFileSync(new URL('./last-results.json', import.meta.url), JSON.stringify({ date: new Date().toISOString(), results }, null, 1));
  process.exit(pass === results.length ? 0 : 1);
})();
