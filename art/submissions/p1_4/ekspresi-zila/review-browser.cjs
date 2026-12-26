const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = process.cwd();
const pack = path.join(root, 'art/submissions/p1_4/ekspresi-zila');
const manifest = JSON.parse(fs.readFileSync(path.join(pack, 'manifest.json')));
const runtime = Object.fromEntries(
  Object.entries(manifest.expressions).map(([key, data]) => [key, data.runtime])
);
const serve = require(path.join(root, 'tools/bedroom-v2/serve.cjs'));

(async () => {
  const server = await serve();
  const browser = await chromium.launch({
    executablePath: process.env.ZSROOM_CHROMIUM,
    args: ['--no-sandbox'],
  });
  const results = [];
  try {
    for (const [name, width, height] of [['desktop', 1366, 800], ['android', 360, 800]]) {
      const mobile = name === 'android';
      const ctx = await browser.newContext({
        viewport: { width, height }, hasTouch: mobile, isMobile: mobile,
        deviceScaleFactor: mobile ? 2 : 1,
      });
      const p = await ctx.newPage();
      const errors = [], requests = new Set();
      p.on('pageerror', err => errors.push(err.message));
      p.on('response', r => {
        if (!r.url().includes('/assets/potret/zila-')) return;
        assert.equal(r.status(), 200);
        requests.add(r.url());
      });
      await p.goto(server.url + 'index.html');
      await p.waitForFunction(() => typeof ZUI === 'object' && L.ready);
      const data = await p.evaluate(async runtime => {
        const fallback = ZUI.portrait({ who: 'zila', expr: 'antusias' }).querySelector('img');
        const baseline = { runtimeMapEmpty: Object.keys(ZUI.PORTRAITS.zila).length === 0, fallback: !fallback };
        Object.assign(ZUI.PORTRAITS.zila, runtime);
        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:426px;';
        for (const key of Object.keys(runtime)) {
          const row = document.createElement('div');
          row.style.cssText = 'display:grid;justify-items:center;gap:3px;padding:4px 0;';
          row.append(ZUI.portrait({ who: 'zila', expr: key, label: false }));
          const compact = ZUI.portrait({ who: 'zila', expr: key, size: 'sm', label: false });
          row.append(compact);
          const label = document.createElement('small');
          label.textContent = key;
          row.append(label);
          grid.append(row);
        }
        ZUI.sheet({
          kicker: 'Policy R', title: 'Ekspresi Zila', expr: 'antusias',
          line: 'Coba lihat ekspresinya.', body: grid,
        });
        const images = [...grid.querySelectorAll('img')];
        await Promise.all(images.map(i => i.decode()));
        return {
          ...baseline,
          keys: [...new Set([...grid.querySelectorAll('.zuPortrait')].map(x => x.dataset.expr))],
          widths: [...new Set([...grid.querySelectorAll('.zuPortrait')].map(x => x.offsetWidth))],
          images: images.length,
          dimensions: [...new Set(images.map(i => i.naturalWidth + 'x' + i.naturalHeight))],
          accessibleNames: [...grid.querySelectorAll('.zuPortrait')].every(x => x.getAttribute('aria-label')?.includes(x.dataset.expr)),
        };
      }, runtime);
      assert.ok(data.runtimeMapEmpty && data.fallback);
      assert.equal(data.images, 30);
      assert.equal(data.keys.length, 15);
      assert.deepEqual(data.dimensions, ['512x512']);
      assert.ok(data.widths.includes(52) && data.widths.includes(26));
      assert.ok(data.accessibleNames);
      assert.equal(requests.size, 15);
      assert.deepEqual(errors, []);
      await p.screenshot({ path: path.join(pack, name + '.png') });
      if (mobile) {
        await p.locator('#zuBody .zuPortrait').last().scrollIntoViewIfNeeded();
        await p.screenshot({ path: path.join(pack, 'android-bawah.png') });
      }
      results.push({name, requests: requests.size, errors, ...data});
      await ctx.close();
    }
    fs.writeFileSync(path.join(pack, 'browser.json'), JSON.stringify(results, null, 2) + '\n');
    console.log(results.map(r => [r.name, r.requests, r.widths]));
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
