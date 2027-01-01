/* Album "Foto Kita" (issue #60): registry, unlock, migration, persistence, UI.
 *
 *   node tests/og-album.cjs                 # checks only
 *   SHOTS=out/dir node tests/og-album.cjs   # also writes screenshots
 *
 * Same tiny static server as og-room-smoke.cjs. Exit code 1 on failure.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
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
const ready = p => p.waitForFunction(() => typeof ZAlbum === 'object' && typeof L === 'object' && L.ready, null, { timeout: 15000 });

(async () => {
  const server = await serve();
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };
  const inView = (p, sel) => p.evaluate(sel => { const r = document.querySelector(sel)?.getBoundingClientRect(); return !!r && r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; }, sel);

  for (const [name, opt] of VIEWS) {
    console.log(`\n[${name}]`);
    const p = await browser.newPage(opt), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    p.on('response', r => r.status() >= 400 && errors.push('HTTP ' + r.status() + ' ' + r.url()));
    await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload(); await ready(p);

    // --- registry
    const reg = await p.evaluate(() => ({ n: ZAlbum.total, ids: ZAlbum.defs().map(d => d.id) }));
    check(reg.n === 20 && new Set(reg.ids).size === 20, 'registry has 20 stable photo ids');
    const missing = await p.evaluate(async () => {
      const bad = [];
      for (const d of ZAlbum.defs()) for (const u of [d.src, d.thumb]) { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok) bad.push(u); }
      return bad;
    });
    check(missing.length === 0, 'every photo and thumbnail exists' + (missing.length ? ': ' + missing.join(', ') : ''));

    // --- empty state from the desk, back to the desk sheet
    check(await p.evaluate(() => ZAlbum.count === 0), 'fresh save starts with an empty album');
    await p.evaluate(() => { P.x = 470; P.y = 760; P.dir = 'up'; P.pose = 'stand'; interact(); });
    await p.waitForTimeout(250);
    check(await p.evaluate(() => /kosong/.test(document.querySelector('[data-act=photos] small').textContent)), 'desk says the album is empty');
    await p.evaluate(() => document.querySelector('[data-act=photos]').click());
    await p.waitForTimeout(250);
    check(await p.evaluate(() => ZAlbum.isOpen && !!document.querySelector('.zaEmpty') && !document.querySelector('.zaTile[data-photo]')), 'empty state shown, no photo pretends to be earned');
    check(await p.evaluate(() => document.querySelectorAll('.zaTile.lock').length === 20), 'all 20 slots shown as locked');
    await shot(p, `${name}-kosong`);
    await p.evaluate(() => ZAlbum.close()); await p.waitForTimeout(150);
    check(await p.evaluate(() => document.getElementById('zuSheet').classList.contains('on')), 'closing the album returns to the desk sheet');
    await p.evaluate(() => vEnd());

    // --- real camera event in Jogja -> room -> album -> reload
    await p.evaluate(() => jEnter()); await p.waitForTimeout(1200);
    check(await p.evaluate(() => currentMap === 'jogja'), 'travel to Jogja');
    await p.evaluate(() => { vEnd(); vPhoto('jogja', 'peluk'); }); await p.waitForTimeout(1000);
    check(await p.evaluate(() => ZAlbum.count === 0), 'opening the camera alone does not add a photo');
    await p.evaluate(() => vCapture()); await p.waitForTimeout(4000);
    check(await p.evaluate(() => ZAlbum.has('jogja-peluk') && ZAlbum.count === 1), 'finished capture adds jogja-peluk');
    await p.evaluate(() => vCapture()); await p.waitForTimeout(4000);
    check(await p.evaluate(() => ZAlbum.count === 1 && ZAlbum.state().items['jogja-peluk'].n === 2), 're-taking the same pose does not duplicate (n = 2)');
    await p.evaluate(() => { vEnd(); jExit('room'); }); await p.waitForTimeout(1200);
    check(await p.evaluate(() => currentMap === 'room'), 'back in the room');
    await p.reload(); await ready(p);
    check(await p.evaluate(() => ZAlbum.has('jogja-peluk') && ZAlbum.count === 1), 'photo still there after reload');
    // ZILA-PC entry point
    await p.evaluate(() => { P.x = 470; P.y = 760; P.dir = 'up'; P.pose = 'stand'; interact(); });
    await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('[data-act=laptop]').click());
    await p.evaluate(() => document.getElementById('zAlbumApp').click());
    await p.waitForTimeout(300);
    check(await p.evaluate(() => ZAlbum.isOpen && document.querySelectorAll('.zaTile[data-photo]').length === 1), 'ZILA-PC "Foto Kita" shows the same photo');
    check(await p.evaluate(() => !!document.querySelector('.zaTile.fresh')), 'unseen photo marked "baru"');
    check(await inView(p, '#zaClose'), 'album close button inside the screen');
    await shot(p, `${name}-album`);
    await p.evaluate(() => document.querySelector('.zaTile[data-photo]').click()); await p.waitForTimeout(400);
    check(await p.evaluate(() => /Peluk/.test(document.getElementById('zaTitle').textContent) && /diambil/.test(document.querySelector('.zaPolaroid small').textContent)), 'photo opens large with place, title and date');
    check(await inView(p, '.zaPolaroid figcaption b'), 'caption visible');
    await shot(p, `${name}-foto`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    check(await p.evaluate(() => ZAlbum.isOpen && !document.querySelector('.zaBody.viewing')), 'Esc goes back to the grid');
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    check(await p.evaluate(() => !ZAlbum.isOpen && document.getElementById('zilaLaptop').classList.contains('on')), 'Esc closes the album, ZILA-PC stays open');
    check(await p.evaluate(() => !ZAlbum.state().items['jogja-peluk'] || ZAlbum.unseen === 0), 'seen state saved');
    await p.evaluate(() => closeLaptop());
    check(await p.evaluate(() => !vBusy()), 'game free after closing ZILA-PC');

    // --- live Bromo hook and Bali (same-origin iframe -> storage event)
    await p.evaluate(() => { B.photo = { set: 'cocoa', pose: 2 }; bData.photos.push('cocoa-2'); bMark('photo'); });
    check(await p.evaluate(() => ZAlbum.has('bromo-cocoa-2')), 'Bromo capture adds bromo-cocoa-2');
    await p.evaluate(() => new Promise(res => {
      const f = document.createElement('iframe'); f.src = 'cek-file.html'; f.style.display = 'none';
      f.onload = () => { f.contentWindow.localStorage.setItem('bali-foto-v2', JSON.stringify({ 'ubud-1': true })); setTimeout(() => { f.remove(); res(); }, 300); };
      document.body.append(f);
    }));
    check(await p.evaluate(() => ZAlbum.has('bali-ubud-1')), 'Bali iframe save reaches the album (bali-ubud-1)');

    // --- migration of old saves: safe, idempotent, read-only
    const legacy = {
      'zila-jogja-v1': { met: true, photo: true },
      'zila-sabang-v1': { met: true, photo: true },
      'zila-febri-together-v1': { hand: false, sunset: false, unlocked: ['Foto lucu di sabang', 'Gandengan'], quizBest: 0 },
      'zila-bromo-v1': { visited: true, photos: ['maroon-1', 'blue-2', 'tidak-ada'], marks: { photo: true } },
      'bali-foto-v2': { 'sanur-0': true, 'uluwatu-1': true, 'ubud-0': false },
      'zila-lemari-v1': 'maroon',
      'zila-makeup-v1': JSON.stringify({ done: { lip: true }, colors: {} }),
    };
    await p.evaluate(l => { localStorage.clear(); for (const [k, v] of Object.entries(l)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, legacy);
    await p.reload(); await ready(p);
    const mig = await p.evaluate(() => ({ ids: Object.keys(ZAlbum.state().items).sort(), assumed: ZAlbum.state().items['jogja-rangkul']?.assumed }));
    check(JSON.stringify(mig.ids) === JSON.stringify(['bali-sanur-0', 'bali-uluwatu-1', 'bromo-blue-2', 'bromo-maroon-1', 'jogja-rangkul', 'sabang-lucu']),
      'old saves migrated to 6 photos (got ' + mig.ids.join(', ') + ')');
    check(mig.assumed === true, 'Jogja without a recorded pose is marked as assumed default pose');
    await p.reload(); await ready(p);
    check(await p.evaluate(() => ZAlbum.count === 6 && ZAlbum.sync() === 0), 'migration is idempotent (reload + sync add nothing)');
    const kept = await p.evaluate(keys => keys.every(k => localStorage.getItem(k) !== null), Object.keys(legacy));
    check(kept, 'old saves left untouched');
    check(await p.evaluate(l => JSON.parse(localStorage.getItem('zila-bromo-v1')).photos.length === l, legacy['zila-bromo-v1'].photos.length), 'Bromo save not rewritten');
    check(await p.evaluate(() => L.outfit === 'maroon' && M.done.lip === true), 'wardrobe and makeup progress kept');
    await p.evaluate(() => ZAlbum.open('pc')); await p.waitForTimeout(250);
    check(await p.evaluate(() => /dari progres lama/.test((document.querySelector('.zaTile[data-photo]') && (document.querySelector('.zaTile[data-photo]').click(), document.querySelector('.zaPolaroid small').textContent)) || '')), 'migrated photo labelled "dari progres lama"');
    await p.evaluate(() => { ZAlbum.close(); ZAlbum.close(); });
    await p.evaluate(() => ZAlbum.open('pc')); await p.waitForTimeout(250);
    await shot(p, `${name}-migrasi`);
    await p.evaluate(() => ZAlbum.close());

    // --- trips still start normally (album hooks must not break travel)
    const travel = async d => {
      await p.evaluate(d => { openTravelMenu(); chooseTravel(d); }, d);
      for (let t = 0; t < 60; t++) { const s = await p.evaluate(() => ({ m: currentMap, b: travelBusy })); if (s.m === d && !s.b) return true; await p.waitForTimeout(300); }
      return false;
    };
    await p.reload(); await ready(p);
    check(await travel('mixue') && await travel('room') && await travel('dimsum') && await travel('room'), 'Mixue and D\'mentai round trips still work');
    const trip = async (d, probe) => { await p.evaluate(d => { openTravelMenu(); chooseTravel(d); }, d); await p.waitForTimeout(2500); const ok = await p.evaluate(probe); await p.reload(); await ready(p); return ok; };
    check(await trip('sabang', () => document.getElementById('sVN')?.classList.contains('on')), 'Sabang trip opens its story');
    check(await trip('bromo', () => typeof B === 'object' && !!B.mode), 'Bromo trip opens its story');
    check(await trip('bali', () => !!document.querySelector('iframe[src="bali.html"]')), 'Bali trip opens the Bali map');
    check(await p.evaluate(() => ZAlbum.count) > 0, 'album still filled after trips');
    check(errors.length === 0, 'no console errors / HTTP ≥ 400' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
    await p.close();
  }
  await browser.close(); server.close();
  console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
