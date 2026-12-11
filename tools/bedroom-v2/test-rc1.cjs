#!/usr/bin/env node
// Bedroom V2 1.0 RC1 acceptance extras (owner request "Final Acceptance & Release Preparation", baseline 74ac920).
// Covers what the other suites do not:
//   - door -> travel menu -> every destination -> back to the bedroom (real travel flow, motor transition included);
//   - walk speed per map: the bedroom uses walk contract v2 (110 u/s, Shift 165 u/s); every other map must move exactly
//     like main (compared against a worktree of main when its path is given);
//   - tap-to-walk camera mapping (zrToWorld) only acts in the bedroom;
//   - release identity: ZCHAR.build, the atlas build id, ?versi=1 badge, atlases requested with their cache key (?v=);
//   - no JavaScript errors.
//   node tools/bedroom-v2/test-rc1.cjs [main-worktree]
const fs = require('fs'), path = require('path'), serve = require('./serve.cjs'), { chromium } = require('playwright');
const MAIN = process.argv[2] ? path.resolve(process.argv[2]) : null;
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
const MAN = JSON.parse(fs.readFileSync(path.join(__dirname, '../../assets/karakter/zila/v2-temp/manifest.json')));

async function probe(browser, root, qs = '') {
  const srv = await serve(root || undefined), errs = [], reqs = [];
  const p = await browser.newPage({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => errs.push(e.message)); p.on('request', r => reqs.push(r.url())); const miss = []; p.on('response', r => { if (r.status() >= 400) miss.push(r.status() + ' ' + r.url().replace(srv.url, '')); });
  await p.goto(srv.url + 'index.html' + qs); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof update === 'function' && typeof currentMap === 'string' && typeof chooseTravel === 'function', null, { timeout: 30000 });
  await p.waitForTimeout(2500);
  // speed: drive the real update() chain with real key state from a free spot, 60 fps
  const speed = () => p.evaluate(() => {
    const out = {};
    for (const shift of [false, true]) {
      let spot = null;
      for (let y = 420; y < 960 && !spot; y += 10) for (let x = 200; x < 1100 && !spot; x += 10) {
        let free = true; for (let u = 0; u <= 140; u += 4) if (blocked(x + u, y)) { free = false; break; }
        if (free) spot = [x, y];
      }
      if (!spot) { out[shift ? 'run' : 'walk'] = null; continue; }
      P.x = spot[0]; P.y = spot[1]; P.dir = 'right';
      Object.keys(keys).forEach(k => keys[k] = false); keys.ArrowRight = true; if (shift) keys.ShiftLeft = true;
      const x0 = P.x; for (let i = 0; i < 30; i++) update(1 / 60);
      out[shift ? 'run' : 'walk'] = +((P.x - x0) / .5).toFixed(1);
      Object.keys(keys).forEach(k => keys[k] = false); update(1 / 60);
    }
    return out;
  });
  const travel = async dest => {
    await p.evaluate(d => { dialog = null; openTravelMenu(); chooseTravel(d); }, dest);
    await p.waitForFunction(d => !travelBusy && currentMap === d, dest, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(800);
    return p.evaluate(() => ({ map: currentMap, menu: travelMenuOpen, busy: travelBusy, tap: typeof zrToWorld === 'function' ? zrToWorld(400, 400) : 'n/a' }));
  };
  const R = { start: await p.evaluate(() => currentMap), speed: {}, trips: [] };
  R.speed[R.start] = await speed();
  const dests = await p.evaluate(() => Object.keys(travelDestinations));
  for (const d of dests.filter(d => d !== R.start)) {
    const t = await travel(d); t.dest = d; R.trips.push(t); R.speed[d] = await speed();
    const back = await travel(R.start); back.dest = R.start; R.trips.push(back);
  }
  R.final = await p.evaluate(() => ({ map: currentMap, pose: P.pose, zv2: typeof ZV2 === 'object' && !!ZV2.manifest,
    build: typeof ZCHAR === 'object' ? ZCHAR.build : null, atlas: typeof ZV2 === 'object' && ZV2.manifest ? ZV2.manifest.build : null,
    badge: (document.getElementById('zBuild') || {}).textContent || null }));
  R.atlasReqs = reqs.filter(u => /v2-temp\/\w+\.webp/.test(u)).map(u => u.split('/').pop());
  R.errs = errs; R.miss = miss; await p.close(); srv.close();
  return R;
}

(async () => {
  const browser = await chromium.launch();
  const rc = await probe(browser, null, '?versi=1');
  const main = MAIN ? await probe(browser, MAIN) : null;
  const maps = Object.keys(rc.speed);
  // Lhokseumawe District V1 (P1): district locations on kota/zlok.js use the bedroom's walk contract too
  const V2 = ['room', 'mixue'];
  const core = rc.trips.filter((t, i) => ['mixue', 'dimsum'].includes(t.dest) || ['mixue', 'dimsum'].includes((rc.trips[i - 1] || {}).dest));
  ok('pintu: Mixue dan D’mentai lewat menu perjalanan, lalu kembali ke kamar (transisi motor, menu tertutup, kontrol aktif)',
    core.length === 4 && core.every(t => t.map === t.dest && !t.menu && !t.busy) && rc.final.map === 'room' && rc.final.pose === 'stand', core);
  if (main) {
    const k = t => [t.dest, t.map, t.menu, t.busy].join();
    ok('tujuan perjalanan lain (Jogja, Sabang, Bromo, Bali: cutscene sendiri) bereaksi persis seperti main', rc.trips.map(k).join('|') === main.trips.map(k).join('|'),
      { rc: rc.trips.map(k), main: main.trips.map(k) });
  }
  ok('kamar + lokasi distrik (Mixue): walk contract v2 (110 u/s, Shift 165 u/s ±2%)', V2.every(m => Math.abs(rc.speed[m].walk - 110) <= 2.2 && Math.abs(rc.speed[m].run - 165) <= 3.3), V2.map(m => [m, rc.speed[m]]));
  if (main) {
    const other = maps.filter(m => !V2.includes(m));
    ok('peta lain bergerak persis seperti main (kecepatan jalan dan Shift sama)', other.every(m => main.speed[m] && JSON.stringify(main.speed[m]) === JSON.stringify(rc.speed[m])), { rc: rc.speed, main: main.speed });
    ok('main tanpa error JavaScript (pembanding sah)', !main.errs.length, main.errs.slice(0, 3));
  } else {
    // without a main worktree: the values main has (measured on main f9785bf). Jogja, Sabang, Bromo and Bali are cutscene
    // destinations with no free walking, so main reads 0 there too; walk maps keep main's 165 u/s, Shift x1.55.
    const CUT = ['jogja', 'sabang', 'bromo', 'bali'], walkMaps = maps.filter(m => !V2.includes(m) && !CUT.includes(m));
    ok('peta lain: kecepatan main (peta jalan 165 u/s, Shift ×1.55; tujuan cutscene tanpa jalan bebas = 0 seperti main)',
      walkMaps.every(m => Math.abs(rc.speed[m].walk - 165) <= 3.3 && Math.abs(rc.speed[m].run - 255.75) <= 5.1) &&
      CUT.filter(m => rc.speed[m]).every(m => rc.speed[m].walk === 0 && rc.speed[m].run === 0), rc.speed);
  }
  ok('ketuk-untuk-jalan: pemetaan kamera kamar tidak aktif di peta lain', rc.trips.filter(t => t.map !== 'room').every(t => t.tap === null), rc.trips.map(t => [t.map, t.tap]));
  ok('identitas rilis: ZCHAR.build "Bedroom V2 1.0 RC1", atlas build sama dengan manifest, lencana ?versi=1 tampil',
    rc.final.build === 'Bedroom V2 1.0 RC1' && rc.final.atlas === MAN.build && /Bedroom V2 1\.0 RC1 · atlas [0-9a-f]{8}/.test(rc.final.badge || ''), rc.final);
  ok('atlas dimuat dengan kunci cache (?v=) dari manifest', Object.entries(MAN.outfits).every(([o, d]) => rc.atlasReqs.includes(o + '.webp?v=' + d.v)), rc.atlasReqs);
  ok('tanpa error JavaScript', !rc.errs.length, rc.errs.slice(0, 3));
  ok('semua file yang diminta game ada (tanpa 404), termasuk setelah perjalanan', !rc.miss.length || (main && rc.miss.every(m => main.miss.includes(m))), { rc: rc.miss.slice(0, 8), main: main ? main.miss.slice(0, 8) : null });
  await browser.close();
  const pass = results.filter(r => r.pass).length; console.log(`\n${pass}/${results.length} lolos`);
  process.exit(pass === results.length ? 0 : 1);
})();
