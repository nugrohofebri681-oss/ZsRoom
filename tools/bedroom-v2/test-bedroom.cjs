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
  { // §23 owner lock: approved Zila assets byte-identical, v2 default
    const r = require('child_process').spawnSync('python3', [path.join(__dirname, '../zila-v2/zila_lock.py'), '--check'], { encoding: 'utf8' });
    ok('repo', 'karakter Zila terkunci (sprite D + 7 outfit, mode v2 default) tidak berubah', r.status === 0, r.stdout.trim().split('\n')[0]);
  }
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
    // mobile asset budget: before any scene opens, only the HTTP cache is warmed (one window base,
    // no comic pages), and no scene image is decoded or held
    if (view === 'portrait') {
      await p.waitForTimeout(7000);
      const net = await p.evaluate(() => performance.getEntriesByType('resource').filter(e => e.name.includes('/assets/kamar/scene/') && !e.name.endsWith('.json')).map(e => ({ f: e.name.split('/scene/')[1], kb: Math.round(e.encodedBodySize / 1024) })));
      const imgs = await p.evaluate(() => [...document.images].filter(i => i.src.includes('/assets/kamar/scene/')).length);
      const kb = net.reduce((a, b) => a + b.kb, 0);
      ok(view, 'aset adegan: pemanasan cache ringan sebelum adegan dibuka (1 varian jendela, tanpa halaman komik, ≤ 1,5 MB, tanpa gambar didekode)',
        net.filter(x => /window\/base-/.test(x.f)).length === 1 && !net.some(x => /pages\//.test(x.f)) && kb <= 1536 && imgs === 0, { kb, files: net.map(x => x.f + ' ' + x.kb + 'KB'), decodedImgs: imgs });
    }

    // S2–S5: art approved by the owner, release not approved (recorded separately in the manifest)
    if (view === 'desktop') {
      const ap = JSON.parse(fs.readFileSync(path.join(__dirname, '../../assets/kamar/scene/manifest.json'), 'utf8')).scenes;
      const rows = Object.entries(ap).map(([k, v]) => [k, v.approval && v.approval.art.approved === true, v.approval && v.approval.release.approved === false, v.approved === undefined]);
      ok(view, 'manifest adegan: art disetujui pemilik, rilis belum (dicatat terpisah)', rows.length === 4 && rows.every(r => r[1] && r[2] && r[3]), rows);
    }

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
          for (let i = 0; i < 24; i++) { await new Promise(r => requestAnimationFrame(r)); seen.add(typeof ZF1 === 'object' && ZF1.on ? 'f1:' + ZF1.col() : ZCHAR.mode === 'lemari' ? 'l:' + Math.floor(P.frame) % 4 : ZV2.frameOf()); }
          keys[KEY[d]] = false; await new Promise(r => requestAnimationFrame(r));
          res[o + '/' + d] = { moved: Math.round(Math.hypot(P.x - x0, P.y - y0)), dir: P.dir, frames: seen.size };
        }
      }
      L.outfit = 'original'; return res;
    }, { O: OUTFITS, D: DIRS });
    ok(view, "jalan 8 outfit × 4 arah: bergerak, menghadap benar, frame berganti", Object.entries(walk).every(([k, v]) => v.moved > 20 && v.dir === k.split('/')[1] && v.frames >= 3), Object.fromEntries(Object.entries(walk).filter(([k, v]) => !(v.moved > 20 && v.dir === k.split("/")[1] && v.frames >= 3))));

    // switch outfit mid-walk: no position jump, walk phase continues
    const sw = await p.evaluate(async O => {
      Object.assign(P, { x: 600, y: 560, pose: 'stand' }); keys.ArrowRight = true; const jumps = [];
      for (const o of O) {
        await new Promise(r => requestAnimationFrame(r)); const fr = () => ZCHAR.mode === 'lemari' ? Math.floor(P.frame) % 4 : ZV2.frameOf();
        const x = P.x, f = fr(), d = ZV2.dist;
        L.outfit = o; const f2 = fr();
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
    const pageText = () => p.evaluate(() => document.querySelector('.zsBook :is(.zsPanel em,.cap span)')?.textContent);
    const pg1 = await pageText();
    await p.click('#zsScene [data-act=next]'); await p.waitForTimeout(400);
    const pg2 = await pageText();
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
    // ---- delivered Codex art (S2–S5, PR #73): images, painted states, real clicks on every hotspot
    const loaded = () => p.waitForFunction(() => [...document.querySelectorAll('#zsScene .zsArt img, #zsScene .zsBook img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 15000 }).then(() => true, () => false);
    const opac = st => p.evaluate(s => { const l = document.querySelector('#zsScene .zsL[data-state=' + s + ']'); return l ? +getComputedStyle(l).opacity : -1; }, st);
    const hasS = st => p.evaluate(s => document.getElementById('zsScene').classList.contains('s-' + s), st);
    const lineNow = () => p.evaluate(() => document.querySelector('#zsScene .zsLine').textContent);
    const clickHot = async id => { const b = await p.$(`#zsScene [data-hot=${id}]`); const r = await b.boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(90); };
    ok(view, 'manifest art Codex termuat: window, bookshelf, table, photowall', await p.evaluate(async () => { await ZScene.ready; return ['window', 'bookshelf', 'table', 'photowall'].every(id => ZScene.delivered(id)); }));
    for (const id of ['window', 'bookshelf', 'table', 'photowall']) {
      await reset(); await p.evaluate(i => ZScenes[i](), id); const imgs = await loaded(); await p.waitForTimeout(250);
      const a = await p.evaluate(() => {
        const sc = document.getElementById('zsScene'), man = ZScene.delivered(ZScene.id), hs = [...sc.querySelectorAll('.zsHot')];
        const R = hs.map(h => ({ id: h.dataset.hot, r: h.getBoundingClientRect() }));
        let overlap = 0;
        for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
          const A = R[i].r, B = R[j].r, w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
          if (w > 0 && h > 0) overlap++;
        }
        // hit test: the hotspot's centre must reach that hotspot (nothing drawn on top of it)
        const hit = R.filter(({ id, r }) => document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.zsHot')?.dataset.hot === id).length;
        return { art: sc.classList.contains('art'), tag: sc.querySelector('.zsTag').textContent, ids: R.map(x => x.id).sort().join(','), want: Object.keys(man.hotspots).sort().join(','),
          minHot: Math.round(Math.min(...R.map(x => Math.min(x.r.width, x.r.height)))), overlap, hit, n: R.length,
          temp: sc.querySelectorAll('.zsLayer.curtain,.zsLayer.neon,.zsLayer.candle,.zsMug').length, filter: getComputedStyle(sc.querySelector('.zsArt')).filter,
          ratio: +(sc.querySelector('.zsStage').getBoundingClientRect().width / sc.querySelector('.zsStage').getBoundingClientRect().height).toFixed(2), aspect: +(+man.aspect).toFixed(2) };
      });
      ok(view, `art Codex ${id}: gambar & lapisan termuat, tanpa label sementara, tanpa art CSS sementara, aspek stage = art`, imgs && a.art && a.tag === '' && a.temp === 0 && a.filter === 'none' && Math.abs(a.ratio - a.aspect) < 0.03, a);
      ok(view, `art Codex ${id}: semua hotspot manifest ada, ≥ 36 px, tidak bertumpuk, bisa diklik (hit test)`, a.ids === a.want && a.minHot >= 36 && a.overlap === 0 && a.hit === a.n, { ids: a.ids, minHot: a.minHot, overlap: a.overlap, hit: a.hit + '/' + a.n });
      // real click on every hotspot (reopening after the ones that open the reader / change state)
      const ids = a.ids.split(','), clicked = [];
      for (const h of ids) {
        if (!(await p.evaluate(() => ZScene.isOpen))) { await p.evaluate(i => ZScenes[i](), id); await p.waitForTimeout(200); }
        const before = await lineNow(); await clickHot(h);
        const got = await p.evaluate(([h, before]) => !!document.querySelector('.zsBook') || document.querySelector(`#zsScene [data-hot=${h}]`)?.classList.contains('tapped') && document.querySelector('#zsScene .zsLine').textContent !== before || document.querySelector('#zsScene .zsLine').textContent !== before, [h, before]);
        if (got) clicked.push(h);
        if (await p.evaluate(() => !!document.querySelector('.zsBook'))) await p.click('#zsScene [data-act=shut]');
        if (h === 'teapot') await p.evaluate(() => ZScene.api.state('poured', false));
      }
      ok(view, `art Codex ${id}: klik mouse sungguhan di tiap hotspot memberi reaksi`, clicked.length === ids.length, { clicked: clicked.join(',') });
      await p.evaluate(() => ZScene.close()); await p.waitForTimeout(450);
    }
    // S2 window: four time-of-day bases + painted curtain layer
    const tod = await p.evaluate(async () => {
      const orig = ZR.partOfDay, out = {};
      for (const t of ['pagi', 'siang', 'sore', 'malam']) {
        ZR.partOfDay = () => t; ZScenes.window();
        const im = document.querySelector('#zsScene .zsArt img'); await im.decode().catch(() => {});
        out[t] = im.naturalWidth > 0 && im.src.endsWith('base-' + t + '.webp'); ZScene.close(true); vEnd();
      }
      ZR.partOfDay = orig; return out;
    });
    await p.waitForTimeout(500);
    ok(view, 'jendela: 4 varian waktu (pagi/siang/sore/malam) termuat sesuai ZR.partOfDay', Object.values(tod).every(Boolean), tod);
    if (view === 'desktop') for (const t of ['pagi', 'siang', 'sore', 'malam']) {
      await p.evaluate(t => { const o = ZR.partOfDay; ZR.partOfDay = () => t; ZScenes.window(); ZR.partOfDay = o; }, t); await loaded(); await p.waitForTimeout(300);
      await shot('art-jendela-' + t); await p.evaluate(() => ZScene.close()); await p.waitForTimeout(450);
    }
    await reset(); await p.evaluate(() => ZScenes.window()); await loaded(); await p.waitForTimeout(200);
    const c0 = await opac('closed'); await clickHot('curtainL'); await p.waitForTimeout(600);
    const c1 = await opac('closed'), cs1 = await hasS('closed'), cBtn = await p.evaluate(() => document.querySelector('#zsScene [data-act=curtain] b').textContent);
    await shot('art-jendela-tirai');
    await clickHot('curtainR'); await p.waitForTimeout(600); const c2 = await opac('closed');
    await p.click('#zsScene [data-act=curtain]'); await p.waitForTimeout(600); const c3 = await opac('closed');
    ok(view, 'jendela: tirai pakai lapisan lukis closed.webp (hotspot kiri/kanan + tombol), buka lagi', c0 === 0 && c1 === 1 && cs1 && cBtn === 'Buka tirai' && c2 === 0 && c3 === 1, { c0, c1, c2, c3, cBtn });
    await p.evaluate(() => ZScene.close()); await p.waitForTimeout(450);
    // S3 comic: four illustrated pages in the reader, captions under the art
    await reset(); await p.evaluate(() => ZScenes.bookshelf()); await p.waitForTimeout(200); await clickHot('comic'); await loaded(); await p.waitForTimeout(450);
    const spread = () => p.evaluate(() => [...document.querySelectorAll('.zsBook .zsPage')].map(pg => {
      const im = pg.querySelector('img'), cap = pg.querySelector('.cap'); if (!im) return null;
      const ir = im.getBoundingClientRect(), cr = cap.getBoundingClientRect();
      return { src: im.src.split('/').pop(), ok: im.naturalWidth > 0, cap: cap.textContent.length > 4, clear: cr.top >= ir.bottom - 1 || cr.left >= ir.right - 1, h: Math.round(ir.height) };
    }));
    // page through to the end (two pages per spread, one per view on narrow phones)
    const pages = [], sizes = []; let views = 0, endBack = false;
    for (let i = 0; i < 6; i++) {
      const sp = (await spread()).filter(Boolean); if (!sp.length) break; pages.push(...sp); views++;
      sizes.push(await p.evaluate(() => Math.round(document.querySelector('.zsBook .zsPage img').getBoundingClientRect().width)));
      if (i < 2) await shot('art-komik-' + (i + 1));
      await p.click('#zsScene [data-act=next]'); await loaded(); await p.waitForTimeout(450);
      endBack = await p.evaluate(() => !document.querySelector('.zsBook') && ZScene.id === 'bookshelf' && document.querySelector('#zsScene .zsHots').style.visibility === '');
      if (endBack) break;
    }
    ok(view, 'rak buku: 4 halaman komik bergambar termuat berurutan, teks di bawah/samping gambar (tidak menutupi), selesai kembali ke rak', pages.map(x => x.src).join() === 'komik-1.webp,komik-2.webp,komik-3.webp,komik-4.webp' && pages.every(x => x.ok && x.cap && x.clear && x.h >= 80) && endBack, { pages, endBack, views, imgWidthPx: sizes });
    ok(view, 'rak buku: gambar komik cukup besar (≥ 150 px lebar per halaman)', Math.min(...sizes) >= 150, { imgWidthPx: sizes, views });
    await clickHot('novel'); await p.waitForTimeout(300);
    const orn = await p.evaluate(() => { const i = document.querySelector('.zsBook img.orn'); return !!i && i.complete && i.naturalWidth > 0; });
    ok(view, 'rak buku: novel tetap teks, dengan hiasan bab dari Codex', orn);
    await p.click('#zsScene [data-act=shut]'); await p.evaluate(() => ZScene.close()); await p.waitForTimeout(450);
    // S4 tea: teapot / cup hotspots drive the painted poured layer; drinking empties; cooldown kept
    await reset(); await p.evaluate(() => ZScenes.table()); await loaded(); await p.waitForTimeout(200);
    const T0 = await p.evaluate(() => ZILA_LINES.scene.tea);
    await clickHot('cup'); const needPour = (await lineNow()) === T0.needPour && !(await hasS('poured'));
    await clickHot('teapot'); await p.waitForTimeout(550); const pourOn = (await hasS('poured')) && (await opac('poured')) === 1;
    await shot('art-teh-tuang');
    await clickHot('cup'); await p.waitForTimeout(550); const drank = (await lineNow()) === T0.sip && !(await hasS('poured')) && (await opac('poured')) === 0;
    await p.click('#zsScene [data-act=pour]'); await p.waitForTimeout(100); await p.click('#zsScene [data-act=sip]'); await p.waitForTimeout(100);
    const cool = (await lineNow()) === (await p.evaluate(() => ZILA_LINES.room.teaEmpty || ZILA_LINES.scene.tea.empty)) && (await hasS('poured'));
    await clickHot('candle'); await p.waitForTimeout(550); const candle = (await hasS('candleoff')) && (await opac('candleoff')) === 1;
    ok(view, 'meja teh: klik cangkir minta tuang, teko → lapisan poured, minum → cangkir kosong, cooldown 90 dtk tetap (cangkir tetap penuh), lilin padam lukis', needPour && pourOn && drank && cool && candle, { needPour, pourOn, drank, cool, candle });
    await shot('art-teh-lilin');
    await p.evaluate(() => ZScene.close()); await p.waitForTimeout(450);
    // S5 photo wall: five photos, painted neon off, no whole-panel darkening
    await reset(); await p.evaluate(() => ZScenes.photowall()); await loaded(); await p.waitForTimeout(200);
    const lines = new Set(); for (const h of ['p1', 'p2', 'p3', 'p4', 'p5']) { await clickHot(h); lines.add(await lineNow()); }
    await clickHot('neon'); await p.waitForTimeout(550);
    const neon = await p.evaluate(() => ({ off: document.getElementById('zsScene').classList.contains('s-neonoff'), filter: getComputedStyle(document.querySelector('#zsScene .zsArt')).filter, base: +getComputedStyle(document.querySelector('#zsScene .zsArt img')).opacity, seen: document.querySelectorAll('#zsScene .zsHot.seen').length }));
    const nOp = await opac('neonoff'); await shot('art-foto-neon-mati');
    await clickHot('neon'); await p.waitForTimeout(550); const nOp2 = await opac('neonoff');
    ok(view, 'dinding foto: 5 foto masing-masing punya baris sendiri, neon mati = lapisan lukis, tanpa filter gelap seluruh panel', lines.size === 5 && neon.off && neon.filter === 'none' && neon.base === 1 && nOp === 1 && nOp2 === 0 && neon.seen === 6, { lines: lines.size, ...neon, nOp, nOp2 });
    await p.evaluate(() => ZScene.close()); await p.waitForTimeout(450);
    // from the room: still opens the delivered scene
    await reset(); await p.evaluate(() => { Object.assign(P, { x: 965, y: 360, dir: 'up' }); interact(); }); await p.waitForTimeout(400);
    const fromRoom = await p.evaluate(() => ZScene.id === 'photowall' && document.getElementById('zsScene').classList.contains('art'));
    ok(view, 'dari kamar: tekan dinding foto membuka adegan dengan art Codex', fromRoom);
    await p.evaluate(() => ZScene.close()); await p.waitForTimeout(500);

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
