// Before/after screenshots for the docs.   node tests/screenshots.mjs  → docs/screenshots/*.jpg
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { serve } from './server.mjs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const OUT = new URL('../docs/screenshots/', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
const snap = (p, n) => p.screenshot({ path: OUT + n + '.jpg', type: 'jpeg', quality: 82 });

const srv = await serve(0), base = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch();

async function original(ctxOpts, name) {
  const c = await b.newContext(ctxOpts), p = await c.newPage();
  await p.goto(base + 'original/index.html'); await p.waitForTimeout(2500);
  await snap(p, name); await c.close();
}
async function remaster(ctxOpts, name, fn) {
  const c = await b.newContext(ctxOpts), p = await c.newPage();
  await p.goto(base + 'index.html'); await p.waitForFunction(() => window.__zrReady);
  await p.evaluate(() => localStorage.clear());
  await p.click('#tNew'); await p.waitForFunction(() => window.__zrStarted); await p.waitForTimeout(900);
  await p.evaluate(() => { for (let i = 0; i < 10; i++) ZR.dlg.advance(); });
  await p.waitForTimeout(6800); // let toasts clear
  if (fn) await fn(p);
  await snap(p, name); await c.close();
}
const desk = { viewport: { width: 1440, height: 900 } };
await original({ viewport: { width: 1440, height: 960 } }, 'before_desktop_v81');
await original(devices['Pixel 7 landscape'], 'before_mobile_landscape_v81');
await remaster(desk, 'after_desktop_morning');
await remaster(desk, 'after_desktop_night', (p) => p.evaluate(() => { ZR.state.data.minutes = 22 * 60 + 30; ZR.emit('time:minute'); ZR.player.place(600, 640, 'down'); }));
await remaster(desk, 'after_desktop_golden', (p) => p.evaluate(() => { ZR.state.data.minutes = 17 * 60 + 30; ZR.emit('time:minute'); }));
await remaster(desk, 'after_oyen_pose', async (p) => { await p.evaluate(() => { ZR.world.runInteraction('cat'); }); await p.waitForTimeout(600); });
await remaster(desk, 'after_debug_collision', (p) => p.evaluate(() => { ZR.emit('input:debug'); }).then(() => p.waitForTimeout(2600)));
await remaster(desk, 'after_mixue', async (p) => { await p.evaluate(() => { ZR.world.enter('mixue', 'door'); }); await p.waitForTimeout(800); });
await remaster(desk, 'after_dimsum', async (p) => { await p.evaluate(() => { ZR.world.enter('dimsum', 'door'); }); await p.waitForTimeout(500); await p.evaluate(() => ZR.player.place(750, 373, 'down')); await p.waitForTimeout(400); });
await remaster(desk, 'after_journal_map', async (p) => { await p.evaluate(() => { ZR.menus.journal('map'); }); await p.waitForTimeout(400); });
await remaster(devices['Pixel 7 landscape'], 'after_mobile_landscape');
await remaster(devices['Pixel 7'], 'after_mobile_portrait');
await b.close(); srv.close();
console.log('screenshots →', OUT);
