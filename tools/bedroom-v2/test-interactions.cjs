#!/usr/bin/env node
// Bedroom V2 1.0 interaction regression (F1_R3_REVIEW.md §23). Real game, default mode (v2, sprite D), real keyboard.
// For every room object: stand where the on-screen cue targets it (same rule as room.js roomClosest), press E, check the
// right panel/dialog opens (popups centred, RPG dialogue at the bottom), Zila does not move or change size, close it,
// check she stands again on free floor at the same scale and can walk. Desk and bed: the sit / lie / stand transitions
// are recorded frame by frame at 1x (crops + silhouette metrics) for every outfit change check as well.
//   node tools/bedroom-v2/test-interactions.cjs [out-dir=docs/bedroom-v2/zila-utama/interaksi]
const fs = require('fs'), path = require('path'), serve = require('./serve.cjs'), { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '../../docs/bedroom-v2/zila-utama/interaksi'));
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
// what each object opens: a centred popup element, a bubble (sayLine), the bottom dialogue, or the travel menu
const EXPECT = {
  wardrobe: ['lBubble'], mirror: ['lBubble'], cat: ['lBubble'], catbed: ['lBubble'], vanity: ['lBubble'],
  desk: ['zuSheet'], bed: ['zsScene'], window: ['zsScene'], bookshelf: ['zsScene'], table: ['zsScene'], photowall: ['zsScene'],
  nightstand: ['lamp'], door: ['travelMenu'],
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), browser = await chromium.launch(), errs = [];
  const p = await browser.newPage({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
  // Deterministic date (P1.4 N1): the three daily goals are picked from the date (room.js pickGoals). On days where
  // opening the objects in this order completes the third goal at the desk, the "Hari yang manis" moment (a real
  // feature, kept) opens instead of the desk sheet and the desk check failed depending on the calendar day.
  // 7 Dec 2026, 10:00 -> goals wardrobe, lamp, tea; tea needs the drink action, so the moment cannot fire mid-run.
  // Only Date is fixed (timers and performance.now run normally). Override: ZS_TEST_DATE=2026-12-03T10:00:00
  const DATE = process.env.ZS_TEST_DATE || '2026-12-07T10:00:00';
  await p.clock.setFixedTime(new Date(DATE));
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(srv.url + 'index.html'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZV2 === 'object' && ZV2.manifest && typeof ZR === 'object', null, { timeout: 30000 });
  await p.evaluate(() => ZV2.ready); await p.waitForTimeout(1500);
  console.log('tanggal uji ' + DATE + ' · target harian ' + JSON.stringify(await p.evaluate(() => ZR.goals().map(g => g.id))));
  ok('mode bawaan v2 (sprite D)', await p.evaluate(() => ZCHAR.mode === 'v2' && !(typeof ZF1 === 'object' && ZF1.on)));
  // helpers in page
  await p.evaluate(() => {
    window.__cue = () => {   // room.js roomClosest(), the object the on-screen cue / A button names
      let fx = P.x, fy = P.y - 18; const r = 52;
      if (P.dir === 'up') fy -= r; if (P.dir === 'down') fy += r; if (P.dir === 'left') fx -= r; if (P.dir === 'right') fx += r;
      let best = null, bd = 1e9;
      for (const o of interactables) { if (!(fx > o.x - 25 && fx < o.x + o.w + 25 && fy > o.y - 25 && fy < o.y + o.h + 25)) continue;
        const d = Math.hypot(Math.max(o.x - fx, 0, fx - o.x - o.w), Math.max(o.y - fy, 0, fy - o.y - o.h)) + o.w * o.h * 1e-6; if (d < bd) { bd = d; best = o; } }
      return best ? best.id : null;
    };
    window.__sil = () => {   // the player alone on a cleared canvas: feet line, head top, height (world px = canvas px at 1x)
      const v = ZR.view; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, C.width, C.height); X.restore();
      X.save(); X.setTransform(v.scale || 1, 0, 0, v.scale || 1, -(v.camX || 0) * (v.scale || 1), -(v.camY || 0) * (v.scale || 1)); drawPlayer(); X.restore();
      // only a column around her: room props drawn in the player's depth pass (the treat jar, placed items) are not her
      const sc = v.scale || 1, px = (P.x - (v.camX || 0)) * sc, x0 = Math.max(0, Math.round(px - 110 * sc)), x1 = Math.min(C.width, Math.round(px + 110 * sc));
      const a = X.getImageData(0, 0, C.width, C.height).data, w = C.width; let top = 1e9, bot = -1, l = 1e9, r = -1;
      for (let i = 3; i < a.length; i += 4 * 2) if (a[i] > 160) { const y = ((i - 3) / 4 / w) | 0, x = ((i - 3) / 4) % w; if (x < x0 || x >= x1) continue; if (y < top) top = y; if (y > bot) bot = y; if (x < l) l = x; if (x > r) r = x; }
      render(); return { top, bot, h: bot - top + 1, w: r - l + 1 };
    };
    window.__vis = () => { const out = []; for (const el of document.querySelectorAll('body *')) { if (!el.id) continue; const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || el.hidden || +cs.opacity === 0) continue; if (!['fixed', 'absolute'].includes(cs.position)) continue;
      const r = el.getBoundingClientRect(); if (r.width * r.height < 40000) continue; out.push({ id: el.id, cx: r.x + r.width / 2, cy: r.y + r.height / 2, top: r.y, bottom: r.bottom }); } return out; };
    window.__free = () => !dialog && !vBusy() && P.pose === 'stand' && !ZV2.seat && !(typeof ZDialog === 'object' && ZDialog.open && ZDialog.kind !== 'bark') && !travelMenuOpen;   // a bark fades by itself and never blocks
  });
  const base = new Set((await p.evaluate(() => __vis())).map(v => v.id));
  const vw = 1536, vh = 1024;
  const closeAll = async () => { for (let i = 0; i < 16 && !(await p.evaluate(() => __free())); i++) {
    const zd = await p.evaluate(() => (typeof ZDialog === 'object' && ZDialog.open && ZDialog.kind !== 'bark') || !!dialog);
    await p.keyboard.press(zd ? 'KeyE' : 'Escape'); await p.waitForTimeout(zd ? 350 : 250); } await p.waitForTimeout(500); };
  const ids = await p.evaluate(() => interactables.map(o => o.id));
  ok('13 objek kamar terdaftar (lemari, meja, kasur, meja rias, cermin, Oyen, lampu, pintu, ...)', ['wardrobe', 'desk', 'bed', 'vanity', 'mirror', 'cat', 'nightstand', 'door'].every(i => ids.includes(i)), ids);
  for (const id of ids) {
    const spot = await p.evaluate(id => { for (const k in keys) keys[k] = false;
      for (let y = 300; y < 880; y += 4) for (let x = 200; x < 1320; x += 4) for (const d of ['up', 'left', 'right', 'down']) {
        if (blocked(x, y)) continue; Object.assign(P, { x, y, dir: d, pose: 'stand', moving: false }); if (__cue() === id) return { x, y, d }; } return null; }, id);
    if (!spot) { ok(`${id}: ada tempat berdiri yang ditandai petunjuk`, false); continue; }
    if (id === 'bed') await p.evaluate(() => ZR.toggleLamp(false));   // the bed asks for the lamp off first (own check below)
    await p.waitForTimeout(300);
    const s0 = await p.evaluate(() => ({ x: P.x, y: P.y, lamp: ZR.state().lamp, sil: __sil() }));
    await p.keyboard.press('KeyE'); await p.waitForTimeout(900);
    const s1 = await p.evaluate(() => ({ x: P.x, y: P.y, pose: P.pose, seat: ZV2.seat, lamp: ZR.state().lamp, dlg: !!dialog || (typeof ZDialog === 'object' && ZDialog.open), vis: __vis(), sil: P.pose === 'stand' ? __sil() : null }));
    await p.screenshot({ path: path.join(OUT, `buka-${id}.jpg`), quality: 80 });
    const opened = s1.vis.filter(v => !base.has(v.id));
    const exp = EXPECT[id] || [];
    const good = exp.every(e => e === 'lamp' ? s1.lamp !== s0.lamp : e.split('|').some(k => k === 'dialog' ? s1.dlg : opened.some(v => v.id === k)));
    const centred = opened.filter(v => v.id !== 'travelMenu').every(v => Math.abs(v.cx - vw / 2) < vw * .18 && Math.abs(v.cy - vh / 2) < vh * .25);
    const sameChar = s1.pose !== 'stand' || (s1.x === s0.x && s1.y === s0.y && Math.abs(s1.sil.h - s0.sil.h) <= 1);
    ok(`${id}: E membuka yang benar (${exp.join(',')}), popup di tengah, Zila tidak bergeser / berubah ukuran`, good && centred && sameChar,
      { at: spot, opened: opened.map(v => v.id), pose: s1.pose, seat: s1.seat, hBefore: s0.sil.h, hAfter: s1.sil && s1.sil.h });
    await closeAll();
    const s2 = await p.evaluate(() => ({ free: __free(), why: { dialog: !!dialog, busy: vBusy(), pose: P.pose, seat: ZV2.seat, zd: typeof ZDialog === 'object' && ZDialog.open && ZDialog.kind, travel: travelMenuOpen }, x: P.x, y: P.y, pose: P.pose, blocked: blocked(P.x, P.y), sil: __sil(), left: __vis().map(v => v.id) }));
    let moved = false;   // some direction is open from every standing spot
    for (const k of ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp']) { if (moved) break; const a = await p.evaluate(() => [P.x, P.y]);
      await p.keyboard.down(k); await p.waitForTimeout(250); await p.keyboard.up(k); await p.waitForTimeout(100);
      moved = await p.evaluate(a => Math.hypot(P.x - a[0], P.y - a[1]) > 5, a); }
    ok(`${id}: tutup → berdiri lagi di lantai bebas, ukuran Zila sama, panel bersih, bisa jalan`,
      s2.free && s2.pose === 'stand' && !s2.blocked && Math.abs(s2.sil.h - s0.sil.h) <= 1 && s2.left.filter(v => !base.has(v)).length === 0 && moved,
      { why: s2.free ? undefined : s2.why, moved, pose: s2.pose, at: [s2.x, s2.y], h: [s0.sil.h, s2.sil.h], leftOpen: s2.left.filter(v => !base.has(v)) });
    if (id === 'nightstand') await p.evaluate(() => ZR.toggleLamp(true));
  }
  // transitions: desk sit / stand and bed lie / stand, frame by frame at 1x, for the original outfit and one other
  for (const o of ['original', 'maroon']) for (const seat of ['desk', 'bed']) {
    await p.evaluate(o => { L.outfit = o; ZR.toggleLamp(false); }, o);
    const spot = await p.evaluate(seat => { for (let y = 300; y < 880; y += 4) for (let x = 200; x < 1320; x += 4) for (const d of ['up', 'left', 'right', 'down']) {
      if (blocked(x, y)) continue; Object.assign(P, { x, y, dir: d, pose: 'stand', moving: false }); if (__cue() === seat) return { x, y, d }; } return null; }, seat);
    await p.waitForTimeout(300);
    const rec = await p.evaluate(async ([seat]) => {
      const frames = [], S = ZV2.SEATS[seat], box = seat === 'desk' ? [330, 400, 240, 380] : [230, 220, 300, 300];
      let prevA = null;
      const grab = tag => {
        const v = ZR.view, k = v.scale || 1, sx = (box[0] - (v.camX || 0)) * k, sy = (box[1] - (v.camY || 0)) * k;
        // the player alone (isolated drawPlayer): visible mass and centre, to catch blinks and jumps
        X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, C.width, C.height); X.restore();
        ZV2.noOccluder = true; X.save(); X.setTransform(k, 0, 0, k, -(v.camX || 0) * k, -(v.camY || 0) * k); drawPlayer(); X.restore(); ZV2.noOccluder = false;
        const a = X.getImageData(sx, sy, box[2] * k, box[3] * k).data, cur = new Float32Array(a.length / 4); let m = 0, d = 0;
        for (let i = 0; i < cur.length; i++) { cur[i] = a[i * 4 + 3] / 255; m += cur[i]; if (prevA) d += Math.abs(cur[i] - prevA[i]); } prevA = cur;
        render();
        const c = document.createElement('canvas'); c.width = box[2]; c.height = box[3];
        c.getContext('2d').drawImage(C, sx, sy, box[2] * k, box[3] * k, 0, 0, box[2], box[3]);
        frames.push({ tag, pose: P.pose, x: P.x, y: P.y, mass: Math.round(m), diff: Math.round(d), url: c.toDataURL('image/png') }); };
      const loop = (ms, tag) => new Promise(res => { const t0 = performance.now(); const f = () => { grab(tag); if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      const h0 = __sil().h; await loop(150, 'berdiri');
      interact(); await loop(700, 'duduk/rebah');
      const seated = P.pose; document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }));
      await loop(800, 'bangun'); const h1 = P.pose === 'stand' ? __sil().h : null;
      return { frames, seated, end: { pose: P.pose, x: P.x, y: P.y, blocked: blocked(P.x, P.y) }, h0, h1, stand: S.stand };
    }, [seat]);
    const dir = path.join(OUT, `transisi-${seat}-${o}`); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    rec.frames.forEach((f, i) => { fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.png'), Buffer.from(f.url.split(',')[1], 'base64')); delete f.url; });
    fs.writeFileSync(path.join(dir, 'frames.json'), JSON.stringify(rec));
    { // no blink and no jump: the player-only image never changes by more than 60 % of a full figure in one frame
      // (a jump or blink at full opacity changes ~100-200 %; a crossfade or the slide into the chair far less)
      const F = rec.frames, full = Math.max(...F.map(f => f.mass)), step = Math.max(...F.slice(1).map(f => f.diff)) / full;
      ok(`transisi ${seat} (${o}): tanpa kedip dan tanpa lompatan (crossfade / geser halus)`, step <= .6, { maxChangePerFrame: +step.toFixed(2), frames: F.length });
    }
    ok(`transisi ${seat} (${o}): ${seat === 'desk' ? 'duduk' : 'rebahan'} → tutup → berdiri di tempat bebas, ukuran sama sebelum/sesudah`,
      rec.seated === (seat === 'desk' ? 'sit' : 'lie') && rec.end.pose === 'stand' && !rec.end.blocked && Math.abs(rec.h1 - rec.h0) <= 1 && rec.end.x === rec.stand.x && rec.end.y === rec.stand.y,
      { from: spot, seated: rec.seated, end: rec.end, h: [rec.h0, rec.h1], frames: rec.frames.length });
    await closeAll();
  }
  await p.evaluate(() => { L.outfit = 'original'; });
  ok('tanpa error JavaScript', errs.length === 0, errs.slice(0, 3));
  fs.writeFileSync(path.join(OUT, 'interaksi-results.json'), JSON.stringify(results, null, 1));
  await browser.close(); srv.close();
  const fail = results.filter(r => !r.pass).length; console.log(`${results.length - fail}/${results.length} lolos`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
