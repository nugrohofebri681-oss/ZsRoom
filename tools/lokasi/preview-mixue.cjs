#!/usr/bin/env node
// P1.1b — in-game preview of a Mixue layout candidate at the real Zila scale.
// Injects a background + layout (walk / openings / solids / occlusion / spots) into ZLok.defs.mixue at runtime
// (no game code changes), then screenshots desktop, portrait 412×915 and landscape 915×412 with Zila at the
// kasir, the pickup counter and a seat; checks reachability with the game's own blocked() and whether both
// counters sit inside the portrait camera.
//   node tools/lokasi/preview-mixue.cjs                         (blockout A2)
//   node tools/lokasi/preview-mixue.cjs --bg path/to/concept.png  (same layout, painted concept — 1536×1024)
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const CAND = arg('--cand', 'A2');
const BG = arg('--bg', 'docs/lhokseumawe/p1_1/latar-preview-' + CAND + '.jpg');
const OUT = path.join(ROOT, arg('--out', 'docs/lhokseumawe/p1_1/preview')); fs.mkdirSync(OUT, { recursive: true });
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/lhokseumawe/p1_1/layout-kandidat.json')))[CAND];
const V = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/lhokseumawe/p1_1/validasi-' + CAND + '.json')));
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };

const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
async function open(browser, srv, vp, mobile, dsf = 1) {
  const p = await browser.newPage({ viewport: vp, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA } : {}) });
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(srv.url + 'index.html'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof chooseTravel === 'function' && typeof ZLok === 'object', null, { timeout: 30000 });
  await p.waitForTimeout(1800);
  await p.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); });
  await p.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 });
  await p.evaluate(([L, bg]) => new Promise(res => {
    const d = ZLok.defs.mixue, img = new Image();
    img.onload = () => {
      d.img = img;
      d.walk = { l: L.walk[0], t: L.walk[1], r: L.walk[2], b: L.walk[3] };
      d.area = { l: 126, t: 40, r: 1412, b: 950 };          // camera bounds = the A2 room; height 910 as P1 so the portrait scale (k) is unchanged
      d.openings = L.openings.map(([x, y, w, h]) => ({ x, y, w, h }));
      d.solids = L.solids.map(([x, y, w, h]) => ({ x, y, w, h }));
      d.occ = L.occ.map(o => ({ base: o.base, rects: [o.rect] }));
      d.spots = L.spots.map(s => ({ id: s.id, name: s.name, verb: s.verb, x: s.rect[0], y: s.rect[1], w: s.rect[2], h: s.rect[3], act: () => ZLok.say(['Zila: (preview ' + s.name + ')']) }));
      d.actors = () => []; d.overlay = null; d.tick = () => {};
      res();
    };
    img.src = bg;
  }), [L, BG]);
  await p.waitForTimeout(300);
  return p;
}
const frames = (p, n = 4) => p.evaluate(n => new Promise(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const place = async (p, [x, y, dir]) => {          // teleport, then wait until the portrait camera has settled on her
  await p.evaluate(([x, y, dir]) => { P.x = x; P.y = y; P.dir = dir; P.moving = false; dialog = null; }, [x, y, dir]);
  let last = null; for (let i = 0; i < 40; i++) { await frames(p, 10); const c = await p.evaluate(() => Math.round(ZLok.view.camX) + ',' + Math.round(ZLok.view.camY)); if (c === last) break; last = c; }
};

(async () => {
  const srv = await serve(), browser = await chromium.launch();
  // poses: at the kasir, at the pickup, in front of table T2 (front-chair seat, back to camera), behind T2 (back-chair
  // side, facing camera: table + back chair cover her legs), behind the Snow King statue
  const S = V.spots, poses = { kasir: S.kasir.stand, ambil: S.ambil.stand, 'depan-meja': S.meja2.seat, 'belakang-meja': [385, 698, 'down'], 'belakang-snowking': [1322, 578, 'down'], 'samping-tali': [637, 560, 'left'] };

  // ------------------------------------------------ desktop: reachability with the game's own blocked()
  const p = await open(browser, srv, { width: 1536, height: 900 }, false);
  const reach = await p.evaluate(S => {
    const step = 6, start = [768, 900], key = (x, y) => x + ',' + y, seen = new Set([key(...start)]), q = [start];
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step]]) { const n = [x + dx, y + dy]; if (seen.has(key(...n)) || blocked(...n)) continue; seen.add(key(...n)); q.push(n); } }
    const snap = v => start[0] % step + Math.round((v - start[0] % step) / step) * step;   // stand points off the 6 u grid: nearest grid node
    const out = {}; for (const [id, s] of Object.entries(S)) { const [x, y] = s.stand; out[id] = !blocked(x, y) && [[0, 0], [step, 0], [-step, 0], [0, step], [0, -step]].some(([dx, dy]) => seen.has(key(snap(x) + dx, snap(y) + dy))); } return out;
  }, S);
  ok('every interaction stand point reachable from the door with the game blocked()', Object.values(reach).every(Boolean), reach);
  const probe = {};
  for (const id of ['kasir', 'ambil', 'meja2', 'meja4', 'rara', 'fadil', 'pasangan', 'snowking']) {
    await place(p, S[id].stand);
    probe[id] = await p.evaluate(() => ZLok.target && ZLok.target.id);
  }
  ok('standing at each stand point targets that spot (game resolve())', Object.entries(probe).every(([k, v]) => v === k), probe);
  const scale = await p.evaluate(() => ({ bg: [ZLok.defs.mixue.img.naturalWidth, ZLok.defs.mixue.img.naturalHeight], world: [W, H] }));
  ok('background is 1536×1024 = world size (1 px = 1 u, no rescale)', scale.bg[0] === 1536 && scale.bg[1] === 1024 && scale.world[0] === 1536 && scale.world[1] === 1024, scale);
  const free = await p.evaluate(P => Object.fromEntries(Object.entries(P).map(([k, [x, y]]) => [k, !blocked(x, y)])), poses);
  ok('every preview pose is a legal standing point (game blocked())', Object.values(free).every(Boolean), free);
  for (const [n, pos] of Object.entries(poses)) { await place(p, pos); await p.screenshot({ path: path.join(OUT, 'desktop-' + n + '.jpg'), quality: 82 }); }

  // ------------------------------------------------ portrait phone: camera framing
  const PW = +arg('--pw', 360), PH = +arg('--ph', 800);          // Samsung A05 class (as tools/zila-v2/test-android-a05.cjs)
  const q = await open(browser, srv, { width: PW, height: PH }, true, 2);
  const frame = {};
  for (const [n, pos] of Object.entries(poses)) {
    await place(q, pos);
    frame[n] = await q.evaluate(() => { const v = ZLok.view; return { k: +v.k.toFixed(3), camX: Math.round(v.camX), camY: Math.round(v.camY), viewW: Math.round(v.viewW), viewH: Math.round(v.viewH) }; });
    await q.screenshot({ path: path.join(OUT, 'portrait-' + n + '.jpg'), quality: 82 });
  }
  const kasirC = L.spots.find(s => s.id === 'kasir').rect, ambilC = L.spots.find(s => s.id === 'ambil').rect;
  const inView = (f, r) => r[0] >= f.camX && r[0] + r[2] <= f.camX + f.viewW && r[1] >= f.camY && r[1] + r[3] <= f.camY + f.viewH;
  const both = Object.fromEntries(['kasir', 'ambil'].map(n => [n, { kasir: inView(frame[n], kasirC), ambil: inView(frame[n], ambilC), view: frame[n] }]));
  ok('portrait: at the kasir AND at the pickup both counters are inside the camera', both.kasir.kasir && both.kasir.ambil && both.ambil.kasir && both.ambil.ambil, both);

  // ------------------------------------------------ landscape phone
  const r = await open(browser, srv, { width: PH, height: PW }, true, 2);
  for (const [n, pos] of Object.entries(poses)) { await place(r, pos); await r.screenshot({ path: path.join(OUT, 'landscape-' + n + '.jpg'), quality: 82 }); }

  fs.writeFileSync(path.join(OUT, 'kamera-portrait.json'), JSON.stringify(frame, null, 1));
  // ?lok=lama: the old Mixue (kit off) for comparison, untouched by the preview
  const o = await browser.newPage({ viewport: { width: 1536, height: 900 } });
  await o.goto(srv.url + 'index.html?lok=lama'); await o.waitForFunction(() => typeof chooseTravel === 'function', null, { timeout: 30000 }); await o.waitForTimeout(1800);
  await o.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); });
  await o.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 }); await o.waitForTimeout(800);
  ok('?lok=lama still opens the old Mixue with the kit off', await o.evaluate(() => ZLok.off && !document.body.classList.contains('zl-on')));
  await o.screenshot({ path: path.join(OUT, 'pembanding-lok-lama.jpg'), quality: 82 });

  const errs = [...p.errs, ...q.errs, ...r.errs];
  ok('no page errors', errs.length === 0, errs.slice(0, 3));
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, 'preview-hasil.json'), JSON.stringify({ cand: CAND, bg: BG, results }, null, 1));
  const fail = results.filter(x => !x.pass).length; console.log(`\n${results.length - fail}/${results.length} pass`); process.exit(fail ? 1 : 0);
})();
