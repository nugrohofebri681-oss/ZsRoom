#!/usr/bin/env node
// Batch K1 — bedroom activities in ZAdegan (Codex PR #133-#143). Real game page, Playwright Chromium.
//   node tools/inti/test-k1.cjs            evidence -> docs/p1_4/k1/
// Checks:
//   K1 player mode (no ?seni): the scenes are still under review -> every object keeps its old popup / sheet; the jar works
//   K2 every activity opens from its normal room route (Oyen, bed sheet, desk sheet, mirror, vanity, jar), one <img>, no canvas
//   K3 cancel before the cue (Esc / button mid-clip) changes nothing: tidur, rapikan, surat, rias, jurnal, belajar
//   K4 continuity: tidy desk stays tidy (idle@rapi) after reopen and reload; an opened letter stays opened (idle@dibuka);
//      skincare counts once, at the cue; journal / study never progress twice; woke up -> idle@bangun
//   K5 treat jar: stock -> picture (6 penuh, 3 sedikit, 0 kosong), taking from the jar and feeding never double-count,
//      stock + bag survive a reload, no item duplicated
//   K6 repeats rotate their lines (three opens of the same activity are not the same sentence)
//   K7 map change: popup open = busy, travel refused; closed -> Mixue (no K1 scene, no jar drawn) -> room, state intact
//   K8 close by button and by Esc; switching activity (Oyen elus -> main, belajar -> rapikan) stays one popup
//   K9 A05 portrait 412x915 and landscape 915x412 (DPR 2, 4x CPU throttle): popup inside the screen, timings
//   K10 performance: first open, frame pacing during clips, 20x open/close, image cache bounded, JS heap
//   K12 world state: with no listed patch nothing is requested or drawn; with listed patches (test fixture) the desk,
//       letter and bed patches follow the state (set at the cue, not on cancel), load lazily, survive a reload, the
//       unmade bed resets on a new day, players see only owner-approved patches
//   K13 the real K1-D patches (#148, review / approved:false): review mode by state, players nothing
//   K11 no page errors / 404s
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/p1_4/k1/'); fs.mkdirSync(OUT, { recursive: true });
const VIDEO = process.argv.includes('--video');
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, process.env.FULL ? 5000 : 400) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
async function page(browser, srv, { vp = { width: 1280, height: 800 }, mobile = false, seni = 'review', video = false, keep = false, dunia = null } = {}) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA, deviceScaleFactor: 2 } : {}),
    ...(video ? { recordVideo: { dir: OUT + 'tmp-video/', size: vp } } : {}) });
  // test fixture only (never committed as art): world-state patches pointing at existing room images
  if (dunia) await ctx.route('**/assets/kamar/dunia/manifest.json', r => r.fulfill({ json: { overlays: dunia } }));
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = []; p.req = [];
  p.on('request', r => p.req.push(r.url()));
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  await p.goto(srv.url + 'index.html' + (seni ? '?seni=' + seni : '')); if (!keep) { await p.evaluate(() => localStorage.clear()); await p.reload(); }
  await ready(p);
  return p;
}
const ready = async p => { await p.waitForFunction(() => window.ZKamarK1 && typeof ZTasUI === 'object' && ZV2.manifest && L.ready && typeof chooseTravel === 'function', null, { timeout: 30000 }); await p.evaluate(() => ZSeni.ready); await p.waitForTimeout(1200); };
const reload = async p => { await p.reload(); await ready(p); };
const idle = p => p.waitForFunction(() => !ZAdegan.api || !ZAdegan.api.sibuk, null, { timeout: 15000 });
const st = p => p.evaluate(() => ({ id: ZAdegan.isOpen ? ZAdegan.id : null, title: document.getElementById('lTitle').textContent, line: document.getElementById('lSpeech').textContent, src: (document.querySelector('#lContent img.lFrame') || {}).src || '',
  btn: [...document.querySelectorAll('#lChoices button')].map(b => b.dataset.act || b.textContent) }));
const click = async (p, act) => { await p.click(`#lChoices button[data-act="${act}"]`); await p.waitForTimeout(150); await idle(p); await p.waitForTimeout(120); return st(p); };
const sheet = async (p, act) => { await p.click(`#zuSheet.on button[data-act="${act}"], #zsScene button[data-act="${act}"]`); await p.waitForTimeout(450); return st(p); };
const closeAll = p => p.evaluate(() => { if (ZAdegan.isOpen) ZAdegan.api.tutup(); if (typeof ZScene === 'object' && ZScene.isOpen) ZScene.close(); if (typeof ZUI === 'object' && ZUI.closeSheet) ZUI.closeSheet(); vEnd(); dialog = null; });
const desk = async (p, act) => { await closeAll(p); await p.evaluate(() => ZDesk.open()); await p.waitForTimeout(350); return sheet(p, act); };
const bed = async (p, act) => { await closeAll(p); await p.evaluate(() => ZBed.open()); await p.waitForTimeout(350); return sheet(p, act); };
// press the action, then Esc while the clip runs, before its cue (earliest K1 cue: 520 ms)
const cancelMid = async (p, act) => { await p.click(`#lChoices button[data-act="${act}"]`); await p.waitForTimeout(140); const busy = await p.evaluate(() => !!(ZAdegan.api && ZAdegan.api.sibuk)); await p.keyboard.press('Escape'); await p.waitForTimeout(300); return busy && !(await p.evaluate(() => ZAdegan.isOpen)); };
const room = p => p.evaluate(() => { const s = ZR.state(); return { meja: s.meja || null, surat: Object.keys((s.surat || {}).dibuka || {}), study: s.study && s.study.day === s.day ? s.study.n : 0, journal: !!(s.journal && s.journal[s.day]),
  pel: ((ZTas.list(i => i.type === 'skincare.pelembap')[0] || {}).meta || {}).dipakai || 0, bed: ((ZTas.list(i => i.type === 'makeup.bedak')[0] || {}).meta || {}).dipakai || 0,
  skin: !!(typeof M === 'object' && M.done && M.done.skin), toples: ZToples.stok(), tas: ZTas.list(i => i.type === 'alat.camilan-oyen').reduce((a, i) => a + i.qty, 0), treatStacks: ZTas.list(i => i.type === 'alat.camilan-oyen').length,
  kondisi: ZKamarK1.toplesKondisi(), ev: JSON.stringify(s.done || s.goals || null) }; });

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch({ args: ['--enable-precise-memory-info'] });
  const allErrs = [];

  // ------------------------------------------------------------- K1 player mode
  let p = await page(browser, srv, { seni: null });
  const k1 = await p.evaluate(async () => {
    const out = { siap: ['oyen-elus', 'tidur', 'main-hp', 'belajar', 'rapikan-meja', 'baca-surat', 'jurnal', 'komputer', 'ngaca', 'skincare'].filter(k => ZKamarK1.siap(k)) };
    lOpen('cat'); await new Promise(r => setTimeout(r, 400)); out.cat = { za: ZAdegan.isOpen, page: L.page, bubble: !document.getElementById('lBubble').hidden }; vEnd();
    out.tidur = ZKamarK1.tidur(); out.rias = ZKamarK1.rias();
    return out;
  });
  const k1sheet = await (async () => { await p.evaluate(() => ZDesk.open()); await p.waitForTimeout(350); return p.evaluate(() => [...document.querySelectorAll('#zuSheet button')].map(b => b.dataset.act)); })();
  ok('K1 player mode: no K1 scene is playable (status review, approved:false), Oyen opens the original popup, the desk sheet has no K1-only rows',
    k1.siap.length === 0 && !k1.cat.za && k1.cat.bubble && k1.cat.page === 'cat' && k1.tidur === false && k1.rias === false && !k1sheet.includes('rapikan') && !k1sheet.includes('surat'), { ...k1, k1sheet });
  allErrs.push(...p.errs); await p.ctx.close();

  // ------------------------------------------------------------- K2..K8 review mode, desktop
  p = await page(browser, srv, { video: VIDEO });
  // K2 routes: every activity from its object
  const routes = {};
  await p.evaluate(() => lOpen('cat')); await p.waitForTimeout(400); routes.oyen = (await st(p)).id;
  routes.oyenMain = (await click(p, 'main')).id;
  routes.tidur = (await bed(p, 'sleep')).id; routes.hp = (await bed(p, 'scroll')).id;
  routes.belajar = (await desk(p, 'focus')).id; routes.rapikan = (await desk(p, 'rapikan')).id; routes.surat = (await desk(p, 'surat')).id;
  routes.jurnal = (await desk(p, 'journal')).id; routes.laptop = (await desk(p, 'laptop')).id;
  await closeAll(p); await p.evaluate(() => lOpen('mirror')); await p.waitForTimeout(400); routes.cermin = (await st(p)).id;
  await closeAll(p); await p.evaluate(() => startMakeup()); await p.waitForTimeout(400); routes.rias = (await st(p)).id;
  const dom = await p.evaluate(() => ({ imgs: document.querySelectorAll('#lContent img').length, canvas: document.querySelectorAll('#lContent canvas').length, inShell: !!document.querySelector('#lBubble .zaStage img.lFrame') }));
  await closeAll(p);
  const want = { oyen: 'oyen-elus', oyenMain: 'oyen-main', tidur: 'tidur', hp: 'main-hp', belajar: 'belajar', rapikan: 'rapikan-meja', surat: 'baca-surat', jurnal: 'jurnal', laptop: 'komputer', cermin: 'ngaca', rias: 'skincare' };
  ok('K2 every activity opens from its room object (cat, bed sheet, desk sheet, mirror, vanity) in the Oyen popup shell, one <img>, no canvas',
    Object.keys(want).every(k => routes[k] === want[k]) && dom.imgs === 1 && dom.canvas === 0 && dom.inShell, { routes, dom });

  // K3 cancel before the cue changes nothing
  const before = await room(p);
  const c = {};
  await bed(p, 'sleep'); c.tidur = await cancelMid(p, 'tidur');
  await desk(p, 'rapikan'); c.rapikan = await cancelMid(p, 'rapikan');
  await desk(p, 'surat'); c.surat = await cancelMid(p, 'buka');
  await closeAll(p); await p.evaluate(() => startMakeup()); await p.waitForTimeout(400); c.rias = await cancelMid(p, 'pelembap');
  await desk(p, 'journal'); await click(p, 'rasa-senang'); c.jurnal = await cancelMid(p, 'kalimat-0');
  await desk(p, 'focus'); c.belajar = await cancelMid(p, 'step');
  const after = await room(p);
  ok('K3 Esc mid-clip, before the cue, changes nothing (tidur, rapikan, surat, rias, jurnal, belajar)',
    Object.values(c).every(Boolean) && JSON.stringify(before) === JSON.stringify(after), { c, before, after });

  // K4 continuity
  const k4 = {};
  await desk(p, 'rapikan'); await click(p, 'rapikan'); k4.rapi = (await room(p)).meja; await closeAll(p);
  k4.reopen = await desk(p, 'rapikan'); await closeAll(p);
  await desk(p, 'surat'); await click(p, 'buka'); await closeAll(p);
  k4.surat1 = (await room(p)).surat;
  await closeAll(p); await p.evaluate(() => startMakeup()); await p.waitForTimeout(400); await click(p, 'pelembap'); k4.pel1 = (await room(p)).pel; await closeAll(p);
  await desk(p, 'journal'); await click(p, 'rasa-senang'); await click(p, 'kalimat-0'); await closeAll(p); await p.waitForTimeout(300); await p.evaluate(() => { const m = document.querySelector('#zuMoment'); if (m) m.click(); vEnd(); });
  k4.jurnal2 = await desk(p, 'journal'); await closeAll(p);
  await desk(p, 'focus'); for (let i = 0; i < 3; i++) await click(p, 'step'); k4.study = (await room(p)).study;
  k4.beres = await st(p); await closeAll(p);
  k4.belajar2 = await desk(p, 'focus'); await closeAll(p); k4.study2 = (await room(p)).study;
  k4.mejaAfterStudy = (await room(p)).meja;
  await bed(p, 'sleep'); await click(p, 'tidur'); const tidurSrc = (await st(p)).src; await click(p, 'bangun'); await p.waitForTimeout(500); const bangunSrc = (await st(p)).src; await closeAll(p);
  await reload(p);
  k4.reload = await room(p);
  k4.suratReload = await desk(p, 'surat'); await closeAll(p);   // the next letter is a new one; the opened one stays opened
  for (let i = 0; i < 2; i++) { await desk(p, 'surat'); await click(p, 'buka'); await closeAll(p); }
  await reload(p); k4.suratLama = await desk(p, 'surat'); k4.semua = (await room(p)).surat; await closeAll(p);
  await p.screenshot({ path: OUT + 'desktop-room.jpg', quality: 82 });
  ok('K4 continuity: desk tidy stays tidy (idle@rapi, "Selesai" only), letter stays opened after reload (idle@dibuka, "Baca"), pelembap counted once at the cue, journal and study never twice, studying makes the desk messy again, woke up -> idle@bangun',
    k4.rapi === 'rapi' && /rapi/.test(k4.reopen.src) && k4.reopen.btn.join() === 'selesai' && k4.surat1.length === 1 && k4.pel1 === 1 &&
    k4.jurnal2.btn.includes('baca') && !k4.jurnal2.btn.some(b => /^rasa-/.test(b)) && k4.study === 3 && k4.study2 === 3 && k4.belajar2.btn[0] === 'selesai' && k4.mejaAfterStudy === 'berantakan' &&
    /tidur/.test(tidurSrc) && /bangun/.test(bangunSrc) && k4.reload.surat.length === 1 && k4.reload.pel === 1 && k4.reload.journal && k4.reload.study === 3 && k4.suratReload.btn[0] === 'buka' && !/sahabat/i.test(k4.suratReload.title) && k4.suratLama.btn[0] === 'baca' && /dibuka/.test(k4.suratLama.src),
    { ...k4, tidurSrc: tidurSrc.split('/').slice(-2).join('/'), bangunSrc: bangunSrc.split('/').slice(-2).join('/') });

  // K5 treat jar
  const k5 = {};
  await p.evaluate(() => { for (const t of ZTas.list(i => i.type === 'alat.camilan-oyen')) ZTas.hapus(t, t.qty); });
  k5.awal = await room(p); await closeAll(p);
  const keToples = async () => { for (let i = 0; i < 20; i++) { await p.evaluate(() => { if (typeof ZR.batal === 'function') ZR.batal(); P.x = 1100; P.y = 640; P.dir = 'up'; }); await p.waitForTimeout(150);
    if (/toples/i.test(await p.evaluate(() => (document.getElementById('zrCue') || {}).textContent || ''))) return true; } return false; };
  k5.dekat = await keToples();
  await p.keyboard.press('KeyE'); await p.waitForTimeout(400); k5.ambil = await room(p); k5.cue = await p.evaluate(() => (document.getElementById('zrCue') || {}).textContent);
  await keToples(); await p.keyboard.press('KeyE'); await p.waitForTimeout(400); k5.ambil2 = await room(p);   // bag full: nothing more taken
  await closeAll(p); await p.evaluate(() => lOpen('cat')); await p.waitForTimeout(400); k5.oyenBtns = (await st(p)).btn;
  await click(p, 'kasih-camilan'); const feedBtns = (await st(p)).btn; k5.feedBtns = feedBtns;
  const feedAct = feedBtns.find(b => /kasih|beri|suap/.test(b)) || feedBtns[0];
  await click(p, feedAct); await p.waitForTimeout(400); k5.feed = await room(p); await closeAll(p);
  await reload(p); k5.reload = await room(p);
  const pics = {};
  // stock down through the real jar (take, then put the bag treats away), up with the daily refill helper
  const stokKe = n => p.evaluate(n => { ZToples.isi(Math.max(0, n - ZToples.stok())); let g = 0;
    while (ZToples.stok() > n && g++ < 20) { for (const t of ZTas.list(i => i.type === 'alat.camilan-oyen')) ZTas.hapus(t, t.qty); const k = Math.min(ZToples.bisa(), ZToples.stok() - n); if (!k) break;
      const t = ZToples.ambil(); if (t && t.qty > k) { ZToples.isi(t.qty - k); } for (const x of ZTas.list(i => i.type === 'alat.camilan-oyen')) ZTas.hapus(x, x.qty); }
    return [ZToples.stok(), ZKamarK1.toplesKondisi()]; }, n);
  for (const n of [6, 3, 1, 0]) pics[n] = await stokKe(n);
  await p.evaluate(() => ZToples.isi(6 - ZToples.stok()));
  await p.evaluate(() => { P.x = 1100; P.y = 650; }); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'toples.jpg', quality: 85, clip: { x: 940, y: 470, width: 320, height: 240 } });
  ok('K5 treat jar: 6 -> 3 into the bag, a second press with a full bag takes nothing, feeding Oyen uses exactly one, stock + bag kept after reload, picture follows stock (penuh / sedikit / kosong)',
    k5.awal.toples === 6 && k5.ambil.toples === 3 && k5.ambil.tas === 3 && k5.ambil2.toples === 3 && k5.ambil2.tas === 3 && k5.oyenBtns.includes('kasih-camilan') &&
    k5.feed.tas === 2 && k5.feed.toples === 3 && k5.reload.tas === 2 && k5.reload.toples === 3 && k5.reload.treatStacks === 1 && pics[6].join() === '6,penuh' && pics[3].join() === '3,sedikit' && pics[1].join() === '1,sedikit' && pics[0].join() === '0,kosong', { ...k5, pics });

  // K6 repeats rotate
  const lines6 = [];
  for (let i = 0; i < 3; i++) { await bed(p, 'scroll'); lines6.push((await st(p)).line); await closeAll(p); }
  const elus6 = []; await p.evaluate(() => lOpen('cat')); await p.waitForTimeout(400);
  for (let i = 0; i < 3; i++) { await click(p, 'elus'); elus6.push((await st(p)).line); }
  await closeAll(p);
  ok('K6 repeats rotate: three HP opens and three pets each give different lines', new Set(lines6).size === 3 && new Set(elus6).size === 3, { lines6, elus6 });

  // K7 map change
  const k7 = {};
  await bed(p, 'scroll');
  // the real way out is E at the door: stand at the door with the popup open and press E / walk keys
  await p.evaluate(() => { P.x = 753; P.y = 860; P.dir = 'down'; });
  await p.keyboard.press('KeyE'); await p.keyboard.down('ArrowDown'); await p.waitForTimeout(400); await p.keyboard.up('ArrowDown');
  k7.busy = await p.evaluate(() => ({ b: vBusy(), menu: travelMenuOpen, za: ZAdegan.isOpen, y: Math.round(P.y) }));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await closeAll(p);
  const go = async to => { await p.evaluate(to => { openTravelMenu(); chooseTravel(to); }, to); await p.waitForFunction(to => currentMap === to && !travelBusy, to, { timeout: 20000 }); await p.waitForTimeout(600); };
  k7.pre = await room(p);
  await go('mixue'); k7.mixue = await p.evaluate(() => ({ siap: ZKamarK1.siap('tidur'), oyen: (lOpen('cat'), ZAdegan.isOpen) })); await closeAll(p);
  await go('room'); k7.back = await room(p); k7.siapBack = await p.evaluate(() => ZKamarK1.siap('tidur'));
  ok('K7 map change: popup open = busy (travel menu stays shut), Mixue has no K1 scene, back in the room everything is kept',
    k7.busy.b && !k7.busy.menu && !k7.mixue.siap && !k7.mixue.oyen && k7.siapBack && JSON.stringify(k7.back) === JSON.stringify(k7.pre), k7);

  // K8 close by button / Esc, switching activities
  const k8 = {};
  await bed(p, 'scroll'); await p.click('#lClose'); await p.waitForTimeout(250); k8.button = await p.evaluate(() => !ZAdegan.isOpen && document.getElementById('lBubble').hidden && !vBusy());
  await bed(p, 'scroll'); await p.keyboard.press('Escape'); await p.waitForTimeout(250); k8.esc = await p.evaluate(() => !ZAdegan.isOpen && document.getElementById('lBubble').hidden && !vBusy());
  await p.evaluate(() => lOpen('cat')); await p.waitForTimeout(300); const o0 = await p.evaluate(() => ZAdegan.stats.opened);
  await click(p, 'main'); await click(p, 'elus');
  k8.switch = await p.evaluate(o0 => ({ id: ZAdegan.id, opened: ZAdegan.stats.opened - o0, bubbles: document.querySelectorAll('#lBubble').length, imgs: document.querySelectorAll('#lContent img').length }), o0);
  await closeAll(p);
  ok('K8 close by the X button and by Esc frees the game; Oyen elus <-> main switches inside one popup (one <img>)',
    k8.button && k8.esc && k8.switch.id === 'oyen-elus' && k8.switch.bubbles === 1 && k8.switch.imgs === 1, k8);

  // K10 performance on desktop: frame pacing during clips, 20x open/close, cache, heap
  const perf = await p.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const heap = () => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576 * 10) / 10 : null;
    const out = { heap0: heap() };
    // first open of a scene never opened this session (cold image cache for that pack)
    const t0 = performance.now(); ZKamarK1.ngaca(); const el = () => document.querySelector('#lContent img.lFrame');
    while (!(el() && el().complete && el().naturalWidth) && performance.now() - t0 < 5000) await sleep(5);
    out.firstOpen = Math.round(performance.now() - t0); ZAdegan.api.tutup(); vEnd();
    // frame pacing while a clip plays
    lOpen('cat'); await sleep(300);
    const gaps = []; let last = performance.now(), run = true; (function f(t) { gaps.push(t - last); last = t; if (run) requestAnimationFrame(f); })(last);
    document.querySelector('#lChoices button[data-act="elus"]').click(); await sleep(200); while (ZAdegan.api && ZAdegan.api.sibuk) await sleep(20); run = false; await sleep(30);
    gaps.shift(); out.frames = gaps.length; out.late = gaps.filter(g => g > 34).length; out.worst = Math.round(Math.max(...gaps)); out.avg = Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length * 10) / 10;
    ZAdegan.api.tutup(); vEnd();
    // 20 opens / closes across activities
    const fns = [() => ZKamarK1.hp(), () => ZKamarK1.belajar(), () => ZKamarK1.surat(), () => ZKamarK1.rias(), () => ZKamarK1.ketik()];
    const times = []; let maxCache = 0;
    for (let i = 0; i < 20; i++) { const s = performance.now(); fns[i % 5](); await sleep(60); times.push(performance.now() - s); maxCache = Math.max(maxCache, ZAdegan.cache); ZAdegan.api.tutup(); vEnd(); await sleep(40); }
    out.reopenAvg = Math.round(times.reduce((a, b) => a + b, 0) / times.length); out.maxCache = maxCache; out.cache = ZAdegan.cache;
    if (window.gc) gc(); await sleep(500); out.heap1 = heap(); out.open = ZAdegan.isOpen; out.busy = vBusy();
    return out;
  });
  ok('K10 performance (desktop): first open shows a frame quickly, clip frames on time, 20x open/close leaves nothing open, image cache bounded to one pack, heap stable',
    perf.firstOpen < 1500 && perf.late <= Math.max(2, perf.frames * 0.05) && !perf.open && !perf.busy && perf.maxCache <= 40 && (perf.heap0 == null || perf.heap1 - perf.heap0 < 30), perf);
  allErrs.push(...p.errs); await p.ctx.close();
  if (VIDEO) { const v = fs.readdirSync(OUT + 'tmp-video/').filter(f => f.endsWith('.webm'))[0]; if (v) console.log('video', OUT + 'tmp-video/' + v); }

  // ------------------------------------------------------------- K12 world state overlays
  const k12 = {};
  p = await page(browser, srv, { dunia: {} });
  k12.kosong = await p.evaluate(() => ZKamarK1.dunia()); k12.kosongReq = p.req.filter(u => /kamar\/dunia\/(?!manifest)/.test(u)).length;
  allErrs.push(...p.errs); await p.ctx.close();
  const FIX = { 'meja-rapi': { file: '../toples-camilan/penuh.webp', x: 400, y: 560, w: 64, h: 64, status: 'review' }, 'meja-berantakan': { file: '../toples-camilan/sedikit.webp', x: 400, y: 560, w: 64, h: 64, status: 'review' },
    'surat-tertutup': { file: '../toples-camilan/kosong.webp', x: 470, y: 580, w: 40, h: 40, status: 'review' }, 'surat-terbuka': { file: '../toples-camilan/kosong.webp', x: 470, y: 580, w: 40, h: 40, status: 'review' },
    'kasur-kusut': { file: '../toples-camilan/sedikit.webp', x: 300, y: 300, w: 64, h: 64, status: 'review', approved: true } };
  p = await page(browser, srv, { dunia: FIX });
  const dn = () => p.evaluate(() => ZKamarK1.dunia().sort());
  k12.awal = await dn();
  await bed(p, 'sleep'); await cancelMid(p, 'tidur'); k12.batalTidur = await dn();
  await bed(p, 'sleep'); await click(p, 'tidur'); await closeAll(p); k12.tidur = await dn();
  await desk(p, 'rapikan'); await click(p, 'rapikan'); await closeAll(p); k12.rapi = await dn();
  await desk(p, 'surat'); await click(p, 'buka'); await closeAll(p); k12.surat = await dn();
  await desk(p, 'focus'); await click(p, 'step'); await closeAll(p); k12.belajar = await dn();
  k12.lazy = p.req.filter(u => /toples-camilan\/sedikit/.test(u)).length > 0;
  await p.evaluate(() => ZR.save()); await reload(p); k12.reload = await dn();
  await p.evaluate(() => { const s = ZR.state(); s.kasurHari = '2000-1-1'; ZR.save(); }); await reload(p); k12.hariBaru = await dn();
  allErrs.push(...p.errs); await p.ctx.close();
  p = await page(browser, srv, { seni: null, dunia: FIX });
  await p.evaluate(() => { const s = ZR.state(); s.meja = 'rapi'; s.kasur = 'kusut'; s.kasurHari = s.day; ZR.save(); }); await reload(p); k12.pemain = await dn();
  allErrs.push(...p.errs); await p.ctx.close();
  // K13 the real K1-D art (#148): review shows the patches by state, players (approved:false) get none and fetch none
  const k13 = {};
  p = await page(browser, srv);
  k13.awal = await p.evaluate(() => ZKamarK1.dunia().sort());
  await p.evaluate(() => { const s = ZR.state(); s.meja = 'berantakan'; s.kasur = 'kusut'; s.kasurHari = s.day; ZR.save(); }); await reload(p);
  k13.review = await p.evaluate(() => ZKamarK1.dunia().sort());
  await p.waitForTimeout(800);
  k13.reqReview = [...new Set(p.req.filter(u => /kamar\/dunia\/(?!manifest)/.test(u)).map(u => u.split('/').pop()))].sort();
  allErrs.push(...p.errs); await p.ctx.close();
  p = await page(browser, srv, { seni: null });
  await p.evaluate(() => { const s = ZR.state(); s.meja = 'berantakan'; s.kasur = 'kusut'; s.kasurHari = s.day; ZR.save(); }); await reload(p); await p.waitForTimeout(800);
  k13.pemain = await p.evaluate(() => ZKamarK1.dunia()); k13.reqPemain = p.req.filter(u => /kamar\/dunia\/(?!manifest)/.test(u)).length;
  allErrs.push(...p.errs); await p.ctx.close();
  ok('K13 real K1-D art (review/approved:false): review shows the patches by state and loads only those; players see none and fetch none',
    JSON.stringify(k13.awal) === '["surat-tertutup"]' && JSON.stringify(k13.review) === '["kasur-kusut","meja-berantakan","surat-tertutup"]' &&
    JSON.stringify(k13.reqReview) === '["kasur-kusut.webp","meja-berantakan.webp","surat-tertutup.webp"]' && k13.pemain.length === 0 && k13.reqPemain === 0, k13);
  ok('K12 world state: nothing listed -> nothing requested or drawn; listed patches follow the state at the cue (not on cancel), load lazily, survive a reload, the bed resets on a new day, players see only approved patches',
    k12.kosong.length === 0 && k12.kosongReq === 0 && JSON.stringify(k12.awal) === '["surat-tertutup"]' && JSON.stringify(k12.batalTidur) === '["surat-tertutup"]' &&
    JSON.stringify(k12.tidur) === '["kasur-kusut","surat-tertutup"]' && JSON.stringify(k12.rapi) === '["kasur-kusut","meja-rapi","surat-tertutup"]' &&
    JSON.stringify(k12.surat) === '["kasur-kusut","meja-rapi","surat-terbuka"]' && JSON.stringify(k12.belajar) === '["kasur-kusut","meja-berantakan","surat-terbuka"]' && k12.lazy &&
    JSON.stringify(k12.reload) === JSON.stringify(k12.belajar) && JSON.stringify(k12.hariBaru) === '["meja-berantakan","surat-terbuka"]' && JSON.stringify(k12.pemain) === '["kasur-kusut"]', k12);

  // ------------------------------------------------------------- K9 Android A05, portrait + landscape, 4x CPU throttle
  const a05 = {};
  for (const [nama, vp] of [['portrait', { width: 412, height: 915 }], ['landscape', { width: 915, height: 412 }]]) {
    p = await page(browser, srv, { vp, mobile: true });
    const cdp = await p.ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await p.evaluate(async () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms)), out = { fit: [], open: [] };
      const box = () => { const b = document.getElementById('lBubble').getBoundingClientRect(); return b.left >= -1 && b.top >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1; };
      const list = [['oyen', () => lOpen('cat')], ['tidur', () => ZKamarK1.tidur()], ['hp', () => ZKamarK1.hp()], ['belajar', () => ZKamarK1.belajar()], ['rapikan', () => ZKamarK1.rapikan()],
        ['surat', () => ZKamarK1.surat()], ['jurnal', () => ZKamarK1.jurnal()], ['ketik', () => ZKamarK1.ketik()], ['ngaca', () => ZKamarK1.ngaca()], ['rias', () => ZKamarK1.rias()]];
      for (const [n, f] of list) {
        const t0 = performance.now(); f(); const el = () => document.querySelector('#lContent img.lFrame');
        while (!(el() && el().complete && el().naturalWidth) && performance.now() - t0 < 6000) await sleep(10);
        out.open.push([n, Math.round(performance.now() - t0)]); if (!box()) out.fit.push(n);
        const btn = [...document.querySelectorAll('#lChoices button')]; out[n] = btn.length && btn.every(b => b.getBoundingClientRect().bottom <= innerHeight + 1);
        if (ZAdegan.isOpen) ZAdegan.api.tutup(); vEnd(); await sleep(80);
      }
      // one clip under throttle: frame pacing
      lOpen('cat'); await sleep(300);
      const gaps = []; let last = performance.now(), run = true; (function f(t) { gaps.push(t - last); last = t; if (run) requestAnimationFrame(f); })(last);
      document.querySelector('#lChoices button[data-act="elus"]').click(); await sleep(200); while (ZAdegan.api && ZAdegan.api.sibuk) await sleep(20); run = false; await sleep(30);
      gaps.shift(); out.late = gaps.filter(g => g > 50).length; out.frames = gaps.length; out.worst = Math.round(Math.max(...gaps)); ZAdegan.api.tutup(); vEnd();
      return out;
    });
    await p.evaluate(() => ZKamarK1.belajar()); await p.waitForTimeout(700); await p.screenshot({ path: OUT + 'a05-' + nama + '.jpg', quality: 80 });
    a05[nama] = { ...r, maxOpen: Math.max(...r.open.map(x => x[1])), buttons: Object.keys(r).filter(k => r[k] === false) };
    delete a05[nama].open; allErrs.push(...p.errs); await p.ctx.close();
  }
  ok('K9 A05 portrait + landscape (DPR 2, CPU 4x): every K1 popup fits the screen with its buttons, opens < 2 s, clip frames mostly on time',
    ['portrait', 'landscape'].every(n => a05[n].fit.length === 0 && a05[n].buttons.length === 0 && a05[n].maxOpen < 2000 && a05[n].late <= Math.max(3, a05[n].frames * 0.1)), a05);

  ok('K11 no page errors / 404s', allErrs.length === 0, allErrs.slice(0, 6));
  fs.writeFileSync(OUT + 'hasil.json', JSON.stringify({ when: new Date().toISOString(), results }, null, 1));
  const n = results.filter(r => r.pass).length; console.log(`\n${n}/${results.length} passed`);
  await browser.close(); srv.close && srv.close(); process.exit(n === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
