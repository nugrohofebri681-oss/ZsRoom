// Load-time / memory / fps comparison: original v8.1 vs remaster, with 4x CPU throttle (low-end laptop proxy).
import { createRequire } from 'node:module';
import { serve } from './server.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const srv = await serve(0), base = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch();
async function measure(url, ready, throttle) {
  const c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  let bytes = 0; p.on('response', async (r) => { try { bytes += (await r.body()).length; } catch {} });
  const t0 = Date.now();
  await p.goto(base + url, { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await p.waitForFunction(ready, null, { timeout: 60000 });
  const readyMs = Date.now() - t0;
  if (url === 'index.html') { await p.click('#tNew'); await p.waitForFunction(() => window.__zrStarted); await p.evaluate(() => { for (let i = 0; i < 10; i++) ZR.dlg.advance(); ZR.input.keys.KeyD = true; }); }
  await p.waitForTimeout(1000);
  const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(n / 3); })(); }));
  const heap = (await cdp.send('Runtime.getHeapUsage')).usedSize;
  await c.close();
  return { url, throttle, downloadedKB: Math.round(bytes / 1024), loadMs, readyMs, fps: Math.round(fps), heapMB: +(heap / 1048576).toFixed(1) };
}
const out = [];
for (const t of [1, 4]) {
  out.push(await measure('original/index.html', () => document.readyState === 'complete', t));
  out.push(await measure('index.html', () => window.__zrReady, t));
}
console.table(out);
console.log(JSON.stringify(out));
await b.close(); srv.close();
