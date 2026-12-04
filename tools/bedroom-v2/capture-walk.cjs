/* Capture exactly what the bedroom draws for Zila, per outfit x direction x walk phase.
 *
 *   node tools/bedroom-v2/capture-walk.cjs <outdir>
 *
 * Each phase is rendered synchronously (set P, call render(), crop the canvas) so the
 * capture is deterministic and shows the real game renderer, not a mock-up.
 * Writes <outdir>/<outfit>-<dir>-<phase>.png and <outdir>/meta.json.
 */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.resolve(process.argv[2] || 'walk-capture');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const OUTFITS = ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual'];
const DIRS = ['down', 'left', 'up', 'right'];
const PHASES = 8;            // 8 samples = two full 4-phase cycles at the game's 8 fps cadence (P.frame += 0.5 each)
(async () => {
  const server = http.createServer((req, rsp) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
    rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(rsp);
  }).listen(0);
  await new Promise(r => server.on('listening', r));
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object', null, { timeout: 20000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => typeof ZV2 !== 'undefined' ? ZV2.ready : true);
  fs.mkdirSync(OUT, { recursive: true });
  const meta = [];
  for (const outfit of OUTFITS) for (const dir of DIRS) for (let k = 0; k < PHASES; k++) {
    const r = await page.evaluate(([outfit, dir, k]) => {
      L.outfit = outfit; 
      Object.assign(P, { x: 768, y: 760, dir, pose: 'stand', moving: true, frame: k * 0.5 });
      if (typeof ZV2 !== 'undefined') { ZV2.dist = k * 7.5; ZV2.clock = 0; }
      render();
      const s = C.width / W, cw = 150, ch = 150, c = document.createElement('canvas');
      c.width = cw * 2; c.height = ch * 2;
      c.getContext('2d').drawImage(C, (P.x - cw / 2) * s, (P.y - 125) * s, cw * s, ch * s, 0, 0, cw * 2, ch * 2);
      return { url: c.toDataURL('image/png'), foot: (125 + 7) * 2 };
    }, [outfit, dir, k]);
    fs.writeFileSync(path.join(OUT, `${outfit}-${dir}-${k}.png`), Buffer.from(r.url.split(',')[1], 'base64'));
    meta.push({ outfit, dir, k, foot: r.foot });
  }
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ outfits: OUTFITS, dirs: DIRS, phases: PHASES, foot: meta[0].foot }));
  await browser.close(); server.close(); console.log('captured', meta.length);
})();
