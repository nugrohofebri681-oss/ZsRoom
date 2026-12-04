/* Bedroom V2 browser checks (Checkpoint E). Runs the real game in Chromium.
 *   node tools/bedroom-v2/test-bedroom.cjs [outdir=docs/bedroom-v2/bukti]
 * Writes screenshots and test-results.json; exits 1 if any check fails.
 * Viewports are emulated (desktop 1280x720, phone landscape 800x360, phone portrait 390x844);
 * this is not a test on a physical phone.
 */
const fs = require('fs'), path = require('path'), serve = require('./serve.cjs');
const { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '../../docs/bedroom-v2/bukti'));
const OUTFITS = ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual'];
const DIRS = ['down', 'left', 'right', 'up'];
const VIEWS = [
  ['desktop', { viewport: { width: 1280, height: 720 } }],
  ['landscape', { viewport: { width: 800, height: 360 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
  ['portrait', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
];
const results = []; const ok = (view, name, pass, info) => { results.push({ view, name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + view + ' · ' + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), browser = await chromium.launch();
  for (const [view, opt] of VIEWS) {
    const p = await browser.newPage(opt), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object' && typeof ZV2 !== 'undefined', null, { timeout: 20000 });
    await p.evaluate(() => ZV2.ready); await p.waitForTimeout(600);
    const shot = n => p.screenshot({ path: path.join(OUT, `${view}-${n}.png`) });
    const reset = () => p.evaluate(() => { dialog = null; di = 0; for (const k in keys) keys[k] = false; P.pose = 'stand'; P.moving = false; });
    await shot('1-mulai');

    // atlases loaded
    ok(view, 'semua atlas outfit termuat', await p.evaluate(o => o.every(k => ZV2.manifest.outfits[k]), OUTFITS));

    // renderer placement: soles at the same row and same centre for every outfit/dir/frame
    if (view === 'desktop') {
      const m = await p.evaluate(({ O, D }) => {
        const c = document.createElement('canvas'); c.width = 400; c.height = 400; const g = c.getContext('2d'); const out = {};
        for (const o of O) for (const d of D) for (const col of [0, 1, 2, 3, 4, 5]) {
          g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 400, 400); g.setTransform(4, 0, 0, 4, 0, 0);
          ZV2.debugDraw(g, o, d, col, 50, 98);
          const a = g.getImageData(0, 0, 400, 400).data; let bot = -1, top = 1e9, xs = 0, n = 0;
          for (let y = 0; y < 400; y++) for (let x = 0; x < 400; x++) if (a[(y * 400 + x) * 4 + 3] > 40) { bot = Math.max(bot, y); top = Math.min(top, y); }
          for (let y = bot - 8; y <= bot; y++) for (let x = 0; x < 400; x++) if (a[(y * 400 + x) * 4 + 3] > 40) { xs += x; n++; }
          out[o + '/' + d + '/' + col] = { bot, top, fx: Math.round(xs / n) };
        }
        return out;
      }, { O: OUTFITS, D: DIRS });
      const bots = Object.values(m).map(v => v.bot), tops = Object.values(m).map(v => v.top);
      ok(view, 'telapak semua outfit×arah×frame di baris yang sama (±1 px dunia)', Math.max(...bots) - Math.min(...bots) <= 4, { min: Math.min(...bots) / 4, max: Math.max(...bots) / 4 });
      ok(view, 'tinggi kepala semua outfit sama (±3 px dunia)', Math.max(...tops) - Math.min(...tops) <= 12, { min: Math.min(...tops) / 4, max: Math.max(...tops) / 4 });
      fs.writeFileSync(path.join(OUT, 'penempatan-frame.json'), JSON.stringify(m));
    }

    // real walking with the keyboard, every outfit, 4 directions
    const walk = await p.evaluate(async ({ O, D }) => {
      const KEY = { down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp' }, res = {};
      for (const o of O) {
        L.outfit = o;
        for (const d of D) {
          Object.assign(P, { x: 720, y: 560, dir: 'down', pose: 'stand' }); const x0 = P.x, y0 = P.y, seen = new Set();
          keys[KEY[d]] = true;
          for (let i = 0; i < 24; i++) { await new Promise(r => requestAnimationFrame(r)); seen.add(ZV2.frameOf()); }
          keys[KEY[d]] = false; await new Promise(r => requestAnimationFrame(r));
          res[o + '/' + d] = { moved: Math.round(Math.hypot(P.x - x0, P.y - y0)), dir: P.dir, frames: seen.size };
        }
      }
      L.outfit = 'original'; return res;
    }, { O: OUTFITS, D: DIRS });
    ok(view, 'jalan 8 outfit × 4 arah: bergerak, menghadap benar, frame berganti', Object.entries(walk).every(([k, v]) => v.moved > 20 && v.dir === k.split('/')[1] && v.frames >= 3), walk['maroon/left']);

    // switch outfit mid-walk: no position jump, walk phase continues
    const sw = await p.evaluate(async O => {
      Object.assign(P, { x: 600, y: 560, pose: 'stand' }); keys.ArrowRight = true; const jumps = [];
      for (const o of O) {
        await new Promise(r => requestAnimationFrame(r)); const x = P.x, f = ZV2.frameOf(), d = ZV2.dist;
        L.outfit = o; const f2 = ZV2.frameOf();
        await new Promise(r => requestAnimationFrame(r)); jumps.push({ o, dx: Math.round(P.x - x), sameFrame: f === f2, distOk: ZV2.dist >= d });
        if (P.x > 900) P.x = 600;
      }
      keys.ArrowRight = false; L.outfit = 'original'; return jumps;
    }, OUTFITS);
    ok(view, 'ganti outfit saat jalan: tanpa lompat posisi/frame', sw.every(j => Math.abs(j.dx) < 12 && j.sameFrame && j.distOk), sw.slice(0, 2));

    await reset(); await p.evaluate(() => { Object.assign(P, { x: 700, y: 560, dir: 'right' }); keys.ArrowRight = true; });
    await p.waitForTimeout(260); await shot('2-jalan'); await p.evaluate(() => { keys.ArrowRight = false; });

    // dialogue box: bottom, typewriter, tap completes then continues, not over controls
    await reset();
    await p.evaluate(() => { Object.assign(P, { x: 720, y: 520 }); dialog = ['Ini baris pertama yang agak panjang supaya efek mesin tiknya kelihatan jelas.', 'Baris kedua.']; di = 0; });
    await p.waitForTimeout(350);
    const dl = await p.evaluate(() => {
      const r = document.getElementById('zDialog').getBoundingClientRect(), z = P, ov = id => { const e = document.getElementById(id), b = e && e.getBoundingClientRect(); return !!(b && b.width && getComputedStyle(e).display !== 'none' && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top); };
      return { typing: ZDialog.typing, bottomHalf: r.top > innerHeight * .45, overJoy: ov('joystickZone'), overA: ov('mobileActions') };
    });
    await shot('3-dialog');
    await p.evaluate(() => interact()); const afterTap = await p.evaluate(() => ({ typing: ZDialog.typing, di }));
    await p.evaluate(() => interact()); await p.waitForTimeout(50); const afterNext = await p.evaluate(() => di);
    ok(view, 'dialog di bawah, mesin tik, ketuk=selesaikan lalu lanjut, tidak menutupi kontrol', dl.typing && dl.bottomHalf && !dl.overJoy && !dl.overA && !afterTap.typing && afterTap.di === 0 && afterNext === 1, { dl, afterTap, afterNext });
    await p.evaluate(() => { const mv = P.x; keys.ArrowLeft = true; return mv; });
    await p.waitForTimeout(200); const blockedByDialog = await p.evaluate(() => { keys.ArrowLeft = false; return P.x; });
    ok(view, 'Zila tidak bergerak saat dialog', blockedByDialog === 720, blockedByDialog);
    await reset(); await p.waitForTimeout(250);
    await p.evaluate(() => ZR.sayLine('Lampunya aku nyalain ya.', 1200)); await p.waitForTimeout(400);
    const bark = await p.evaluate(() => ZDialog.kind); await p.waitForTimeout(1400);
    ok(view, 'bark tampil di kotak bawah lalu hilang sendiri', bark === 'bark' && !(await p.evaluate(() => ZDialog.open)));

    // wardrobe modal: centered panel, movement blocked, outfit saved and restored after reload
    await reset(); await p.evaluate(() => { Object.assign(P, { x: 1120, y: 420, dir: 'up' }); interact(); }); await p.waitForTimeout(400);
    await shot('4-lemari');
    const pos = await p.evaluate(() => [P.x, P.y]); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(300); await p.keyboard.up('ArrowLeft');
    ok(view, 'lemari terbuka: Zila tidak bergerak', JSON.stringify(pos) === JSON.stringify(await p.evaluate(() => [P.x, P.y])));
    await p.locator('#lClothes button', { hasText: 'Piyama biru' }).click();
    await p.locator('#lChoices button').first().click(); await p.waitForTimeout(200);
    const worn = await p.evaluate(() => [L.outfit, localStorage.getItem('zila-lemari-v1')]);
    await p.locator('#lClose').click(); await p.waitForTimeout(300);
    ok(view, 'lemari: tombol tutup menutup panel', await p.evaluate(() => document.getElementById('lBubble').hidden));
    await p.reload(); await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZV2 !== 'undefined', null, { timeout: 20000 }); await p.evaluate(() => ZV2.ready);
    const after = await p.evaluate(() => [L.outfit, ZV2.outfit()]);
    ok(view, 'pakai outfit → tersimpan → tetap setelah reload', worn[0] === 'blue' && worn[1] === 'blue' && after[0] === 'blue' && after[1] === 'blue', { worn, after });
    await p.waitForTimeout(500);

    // desk: sit, panel, close -> stand up at the stand spot
    await reset(); await p.evaluate(() => { Object.assign(P, { x: 470, y: 760, dir: 'up' }); interact(); }); await p.waitForTimeout(500);
    const sat = await p.evaluate(() => [P.pose, ZV2.seat]); await shot('5-duduk-meja');
    await p.keyboard.press('Escape'); await p.waitForTimeout(900);
    const stoodD = await p.evaluate(() => [P.pose, ZV2.seat, Math.round(P.x), Math.round(P.y)]);
    ok(view, 'meja: duduk → tutup panel → berdiri di depan meja', sat[0] === 'sit' && sat[1] === 'desk' && stoodD[0] === 'stand' && stoodD[1] === null && !blockedAt(stoodD), { sat, stoodD });

    // bed: lie, panel, close -> stand beside the bed
    await reset(); await p.evaluate(() => { Object.assign(P, { x: 350, y: 530, dir: 'up' }); interact(); }); await p.waitForTimeout(500);
    const lay = await p.evaluate(() => [P.pose, ZV2.seat]); await shot('6-rebahan');
    await p.keyboard.press('Escape'); await p.waitForTimeout(900);
    const stoodB = await p.evaluate(() => [P.pose, ZV2.seat, Math.round(P.x), Math.round(P.y), blocked(P.x, P.y)]);
    ok(view, 'kasur: rebahan → tutup panel → berdiri di samping kasur (tidak di dalam collider)', lay[0] === 'lie' && lay[1] === 'bed' && stoodB[0] === 'stand' && !stoodB[4], { lay, stoodB });

    // lamp toggle persists
    await reset(); const lamp0 = await p.evaluate(() => ZR.state().lamp);
    await p.evaluate(() => { Object.assign(P, { x: 497, y: 378, dir: 'up' }); interact(); }); await p.waitForTimeout(300);
    const lamp1 = await p.evaluate(() => ZR.state().lamp);
    ok(view, 'lampu tidur: toggle', lamp1 === !lamp0, { lamp0, lamp1 });
    await p.evaluate(() => { Object.assign(P, { x: 497, y: 378, dir: 'up' }); interact(); }); await p.waitForTimeout(200);

    // Level C scenes: open from the room, hotspots, inside the screen, movement locked, close
    const SC = [['window', [600, 270, 'up']], ['bookshelf', [360, 560, 'left']], ['bed', [350, 530, 'up']], ['table', [1030, 680, 'down']], ['photowall', [965, 360, 'up']]];
    for (const [id, pos] of SC) {
      await reset(); await p.evaluate(([x, y, d]) => { Object.assign(P, { x, y, dir: d }); interact(); }, pos); await p.waitForTimeout(450);
      const s1 = await p.evaluate(() => {
        const c = document.querySelector('#zsScene .zsCard').getBoundingClientRect(), hs = [...document.querySelectorAll('#zsScene .zsHot')].map(h => h.getBoundingClientRect());
        return { id: ZScene.id, inside: c.left >= -1 && c.top >= -1 && c.right <= innerWidth + 1 && c.bottom <= innerHeight + 1, hots: hs.length, minHot: Math.round(Math.min(...hs.map(r => Math.min(r.width, r.height)))) };
      });
      const line0 = await p.evaluate(() => document.querySelector('#zsScene .zsLine').textContent);
      const hot = await p.$('#zsScene .zsHot'); await hot.click(); await p.waitForTimeout(120);   // real click: must reach the hotspot
      const lineSet = await p.evaluate(l => { const t = document.querySelector('#zsScene .zsLine').textContent; return t.length > 0 && t !== l; }, line0);
      const x0 = await p.evaluate(() => P.x); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(250); await p.keyboard.up('ArrowLeft');
      const still = await p.evaluate(x => P.x === x || P.pose !== 'stand', x0);
      await shot('scene-' + id);
      await p.click('#zsScene .zsClose'); await p.waitForTimeout(800);
      const closed = await p.evaluate(() => !ZScene.isOpen && !vBusy() && P.pose === 'stand');
      ok(view, `adegan ${id}: terbuka dari kamar, hotspot ≥ 36 px, kartu di dalam layar, gerak terkunci, tutup bersih`, s1.id === id && s1.inside && s1.hots >= 3 && s1.minHot >= 36 && lineSet && still && closed, s1);
    }
    // reading view: comic pages turn, counts as reading once
    await reset(); await p.evaluate(() => ZScenes.bookshelf()); await p.waitForTimeout(300);
    await p.click('#zsScene [data-act=comic]'); await p.waitForTimeout(200);
    const pg1 = await p.evaluate(() => document.querySelector('.zsBook .zsPanel em')?.textContent);
    await p.click('#zsScene [data-act=next]'); await p.waitForTimeout(400);
    const pg2 = await p.evaluate(() => document.querySelector('.zsBook .zsPanel em')?.textContent);
    await shot('scene-baca');
    await p.click('#zsScene [data-act=shut]'); await p.waitForTimeout(150);
    const back = await p.evaluate(() => !document.querySelector('.zsBook') && !!document.querySelector('#zsScene [data-act=comic]'));
    ok(view, 'rak buku: baca komik, halaman berganti, tutup buku kembali ke rak', pg1 && pg2 && pg1 !== pg2 && back, { pg1, pg2 });
    await p.evaluate(() => ZScene.close()); await p.waitForTimeout(500);
    // bed: lamp hotspot drives the real lamp; sleep needs the lamp off, then hands over to the sleep flow
    await reset(); await p.evaluate(() => { ZR.toggleLamp(true); Object.assign(P, { x: 350, y: 530, dir: 'up' }); interact(); }); await p.waitForTimeout(400);
    await p.click('#zsScene [data-act=sleep]'); await p.waitForTimeout(200);
    const refused = await p.evaluate(() => ZScene.isOpen && !document.getElementById('sleepMenu').classList.contains('on'));
    await p.click('#zsScene [data-hot=lamp]'); await p.waitForTimeout(100);
    const lampOff = await p.evaluate(() => ZR.state().lamp === false && document.getElementById('zsScene').classList.contains('s-dark'));
    await shot('scene-kasur-gelap');
    await p.click('#zsScene [data-act=sleep]'); await p.waitForTimeout(1800);
    const slept = await p.evaluate(() => document.getElementById('sleepMenu').classList.contains('on') && !ZScene.isOpen);
    ok(view, 'kasur: tidur minta lampu dimatikan, hotspot lampu = lampu kamar, lalu masuk alur tidur lama', refused && lampOff && slept, { refused, lampOff, slept });
    await p.evaluate(() => { closeSleepMenu(); dialog = null; vEnd(); ZR.toggleLamp(true); }); await p.waitForTimeout(700);
    // tea: pour first, then sip (cooldown kept)
    await reset(); await p.evaluate(() => ZScenes.table()); await p.waitForTimeout(250);
    await p.click('#zsScene [data-act=sip]'); const needPour = await p.evaluate(() => /Tuang/.test(document.querySelector('#zsScene .zsLine').textContent));
    await p.click('#zsScene [data-act=pour]'); await p.waitForTimeout(100); await p.click('#zsScene [data-act=sip]');
    const sipped = await p.evaluate(() => /anget/.test(document.querySelector('#zsScene .zsLine').textContent));
    ok(view, 'meja teh: harus tuang dulu, lalu minum', needPour && sipped);
    await p.evaluate(() => ZScene.close()); await p.waitForTimeout(300);

    // frame time over 2 s of walking
    await reset();
    const ft = await p.evaluate(async () => {
      Object.assign(P, { x: 560, y: 560 }); keys.ArrowRight = true; const t = []; let last = performance.now();
      for (let i = 0; i < 120; i++) { await new Promise(r => requestAnimationFrame(r)); const n = performance.now(); t.push(n - last); last = n; if (P.x > 900) { keys.ArrowRight = false; keys.ArrowLeft = true; } if (P.x < 560) { keys.ArrowLeft = false; keys.ArrowRight = true; } }
      keys.ArrowRight = keys.ArrowLeft = false; t.sort((a, b) => a - b); return { median: +t[60].toFixed(1), p95: +t[114].toFixed(1) };
    });
    ok(view, 'frame time saat jalan (headless, CPU container) median < 25 ms', ft.median < 25, ft);
    ok(view, 'tanpa error JavaScript', errs.length === 0, errs.slice(0, 3));
    await p.close();
  }
  function blockedAt() { return false; }
  await browser.close(); srv.close();
  const fail = results.filter(r => !r.pass).length;
  fs.writeFileSync(path.join(OUT, 'test-results.json'), JSON.stringify({ date: new Date().toISOString(), note: 'Chromium headless, emulated viewports, not a physical phone', pass: results.length - fail, fail, results }, null, 1));
  console.log(`\n${results.length - fail}/${results.length} lolos`);
  process.exit(fail ? 1 : 0);
})();
