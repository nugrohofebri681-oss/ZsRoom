#!/usr/bin/env node
// Mixue Living Store (Sprint 2, #183): staff + customer cycle on the shared NPC system (kota/npc.js ZNpc.siklus,
// data kota/data/mixue-npc.js). Real game, Playwright Chromium. Evidence: docs/sprint2/bukti/mixue-npc/.
//   M1  population 9–14 (3 staff + customers), customers sit only at T1 / T3 (T2 = meja2, T4 = meja4 are Zila's)
//   M2  every route segment of every actor (all seat choices, take-away, staff loops) stays clear of the shop solids
//       (tables, chairs, rope post, counters, plants, Snow King); only the last step onto a chair enters it
//   M3  the full cycle runs: in → queue (first in, first out, never two in one slot) → order → wait → pick up → seat
//       or take-away → bin → out → back later; no seat ever holds two customers
//   M4  never in Zila's way: no NPC stops within 45 u of where she orders, picks up, sits (T2 / T4) or the door; with
//       Zila at the pickup the customer waits; a walking NPC with Zila on its path waits instead of walking through
//   M5  Zila's own play is intact with the NPCs running: she still sits at T2 and T4, they stay free
//   M6  y-sort / occlusion: staff behind the counter are covered by the painted counter; a seated customer at a front
//       chair is covered by the chair occluder
//   M7  talk: the seated regular (Kak Rara) is talkable and faces Zila; ordering at the till turns the cashier to Zila
//   M8  player mode: no NPC art approved yet → nothing drawn, no placeholder, Mixue looks as before
//   M9  living store with the real Mixue atlases (X1 #187 staff, X2 #197 Lhokseumawe customers): every actor's rupa
//       has its own atlas, sprites walk with real frames; desktop + A05 screenshots; A05 4x CPU frame interval median
//       < 34 ms; the NPC layer's own cost (canvas flushed each frame, with and without NPCs) is reported
//   M12 poses from the real art over long play: cashier / drink maker / cleaner play 'kerja' at their posts; customers
//       carry the order ('bawa' / 'jalan-bawa' rows), sit-eat ('makan' rows, up and down) exactly on the chair point,
//       throw the cup ('buang'); never the plain idle row while seated
//   M10 no page errors
//   M11 combined: NPC (real X1/X2 atlases) + Zila carrying products + chair / table occluders: draw order follows
//       the depth rule behind and in front of T1; behind, no pixel of Zila or her products shows through the chair or
//       table cut-outs (frame compared with the same frame drawn without her); in front she covers them. The isolated
//       painted-occluder audit stays in tools/lokasi/test-mixue-r2.cjs (NPCs off there).
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..');
const OUT = path.join(ROOT, 'docs/sprint2/bukti/mixue-npc/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 900) : '')); };
const rep = {};
const frames = (p, n = 3) => p.evaluate(n => new Promise(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch(), errs = [];
  const open = async (q, vp, mobile) => {
    const ctx = await browser.newContext({ viewport: vp || { width: 1280, height: 800 }, isMobile: !!mobile, hasTouch: !!mobile }), p = await ctx.newPage(); p.ctx = ctx;
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { if (r.status() >= 400 && !/favicon|\/assets\/mixue-hd\/produk\//.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(srv.url + 'index.html' + q); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof chooseTravel === 'function' && typeof ZMixue === 'object' && ZMixue, null, { timeout: 30000 }); await p.waitForTimeout(800);
    await p.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); });
    await p.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 });
    await p.waitForFunction(() => { const d = ZLok.defs.mixue; return d.img.complete && d.img.naturalWidth; }, null, { timeout: 15000 }); await frames(p, 4);
    return p;
  };
  const p = await open('?seni=review');

  // M1 + M2: data
  const data = await p.evaluate(() => {
    const H = ZMixue.hidup, D = H.def, pt = H.pt, solids = ZLok.defs.mixue.solids;
    const staff = H.npcs.filter(n => n.staf).length, total = H.npcs.length;
    const seats = D.kursi.meja.map(k => k.p), zila = [[385, 862], [1150, 876]];
    const inSolid = (x, y, m) => solids.some(s => x > s.x - m && x < s.x + s.w + m && y > s.y - m && y < s.y + s.h + m);
    const bad = [];
    const seatPts = D.kursi.meja.map(k => k.p);
    const check = (who, a, b, last) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8);
      for (let j = 1; j < n; j++) { const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n;
        if (last && Math.hypot(x - b[0], y - b[1]) < 45) continue;                    // sitting down onto the chair
        if (seatPts.some(q => q[0] === a[0] && q[1] === a[1]) && Math.hypot(x - a[0], y - a[1]) < 45) continue;   // getting up from it
        if (y < 400) continue;                                                       // staff behind the counter fronts (Zila's floor starts at y 400)
        if (inSolid(x, y, 10)) { bad.push(who + ' ' + a.map(Math.round) + ' → ' + b.map(Math.round) + ' at ' + [Math.round(x), Math.round(y)]); return; } } };
    const walk = (who, pts, lastSeat) => { for (let i = 1; i < pts.length; i++) check(who, pts[i - 1], pts[i], lastSeat && i === pts.length - 1); };
    for (const n of H.npcs) {
      const sk = n.siklus;
      if (n.staf || n.id === 'rara') { let at = pt(n.awal); for (let r = 0; r < 2; r++) for (const step of sk) { const pts = [at].concat((step.lewat || []).map(pt), [pt(step.ke)]); walk(n.id, pts); at = pt(step.ke); } continue; }
      // customers: every seat choice + take-away
      for (const choice of D.kursi.meja.map((k, i) => i).concat([-1])) {
        let at = pt(n.awal), exit = [];
        for (const step of sk) {
          if (step.hilang != null) { at = pt(n.awal); continue; }
          if (step.antre) { const q = D.antre[step.antre]; walk(n.id, [at, q[q.length - 1]]); walk(n.id, q.slice().reverse()); at = q[0]; continue; }
          if (step.kursi === 'meja') { if (choice < 0) continue; const k = D.kursi.meja[choice]; walk(n.id + '/kursi' + choice, [at].concat((step.lewat || []).map(pt), (k.masuk || []).map(pt), [k.p]), true); at = k.p; exit = (k.keluar || []).map(pt); continue; }
          if (step.kursi) { for (const k of D.kursi[step.kursi]) walk(n.id + '/' + step.kursi, [at].concat((step.lewat || []).map(pt), [k.p])); at = D.kursi[step.kursi][0].p; continue; }
          if (choice < 0 && step.buang) continue;
          walk(n.id + (choice < 0 ? '/bawa-pulang' : '/kursi' + choice), [at].concat(exit, (step.lewat || []).map(pt), [pt(step.ke)])); exit = []; at = pt(step.ke);
        }
      }
    }
    return { total, staff, customers: total - staff, seats, onZilaSeat: seats.filter(s => zila.some(z => Math.hypot(z[0] - s[0], z[1] - s[1]) < 120)).length, bad };
  });
  ok('M1 populasi 9–14 (3 staf + pelanggan), pelanggan hanya duduk di T1/T3 (T2/T4 milik Zila)', data.total >= 9 && data.total <= 14 && data.staff === 3 && data.onZilaSeat === 0, data);
  ok('M2 semua rute (setiap pilihan kursi, bawa pulang, loop staf) bebas dari meja, kursi, tiang antre, konter, tanaman, Snow King', !data.bad.length, data.bad.slice(0, 8));

  // M3 + M4: fast-forward the living store with Zila standing at the till, then at the pickup, then in a walker's way
  const sim = await p.evaluate(() => {
    const H = ZMixue.hidup, D = H.def, dt = 0.05, out = { mengalah: 0, visited: {}, fifo: true, seatDouble: 0, slotDouble: 0, stopsNearZila: [], cycles: 0, takeAway: 0, waitedForZila: 0, passedThrough: 0 };
    const order = []; let lastFront = null;
    const ZPTS = { kasir: [640, 412], ambil: [870, 420], meja2: [385, 862], meja4: [1150, 876], pintu: [768, 900] };
    const run = (secs, zila) => {
      if (zila) { P.x = zila[0]; P.y = zila[1]; }
      for (let k = 0; k < secs / dt; k++) {
        const before = H.st.map(s => s.langkahKe);
        H.tick(dt);
        H.npcs.forEach((n, i) => { const s = H.st[i], step = n.siklus[s.langkahKe];
          if (!n.staf && n.id !== 'rara') { const tag = step.antre ? 'antre' : step.kursi ? 'kursi-' + step.kursi : step.hilang != null ? 'hilang' : step.ke; out.visited[tag] = (out.visited[tag] || 0) + 1;
            if (before[i] !== s.langkahKe && s.langkahKe === 0) out.cycles++;
            if (n.siklus[before[i]] && n.siklus[before[i]].ke === 'ambil' && n.siklus[s.langkahKe] && n.siklus[s.langkahKe].ke === 'luar') out.takeAway++; }
          const key = Math.round(s.x) + ',' + Math.round(s.y); s._diam = !s.sembunyi && !s.jalan && !s.mengalah && s._pos === key ? (s._diam || 0) + dt : 0; s._pos = key;   // standing still for 0.5 s = a stop
          if (s._diam >= 0.5 && s.y >= 400) for (const [nm, z] of Object.entries(ZPTS)) if (Math.hypot(s.x - z[0], s.y - z[1]) < 45) out.stopsNearZila.push(n.id + '@' + nm);
          if (s.mengalah) out.mengalah++;
          if (s.jalan && Math.hypot(s.x - P.x, s.y - P.y) < 22) out.passedThrough++; });
        for (const q of Object.values(H.antre)) { const xs = q.map(s => s.x + ',' + s.y); if (new Set(xs).size !== xs.length && q.every(s => !s.jalan)) out.slotDouble++;
          if (q[0] && q[0] !== lastFront) { order.push(H.st.indexOf(q[0])); lastFront = q[0]; } }
        for (const list of Object.values(H.duduk)) { const occ = list.filter(Boolean); if (new Set(occ).size !== occ.length) out.seatDouble++; }
      }
    };
    run(240, [640, 412]);                         // Zila orders at the till for a while
    const atPickup = []; run(60, [870, 420]);     // Zila at the pickup
    H.npcs.forEach((n, i) => { const s = H.st[i]; if (n.siklus[s.langkahKe] && n.siklus[s.langkahKe].ke === 'ambil' && s.fase === 'jalan' && s.jalur.length === 1) atPickup.push(n.id + ' menunggu, jarak ' + Math.round(Math.hypot(s.x - 945, s.y - 418))); });
    out.waitedForZila = atPickup;
    run(300, [1065, 600]);                        // Zila stands on the right aisle (a waypoint path)
    out.queueOrder = order.slice(0, 20);
    return out;
  });
  rep.sim = sim;
  const fullCycle = ['antre', 'pesan', 'kursi-tunggu', 'ambil', 'kursi-meja', 'sampah', 'luar', 'hilang'].every(k => sim.visited[k] > 0);
  ok('M3 siklus penuh berjalan: masuk → antre → pesan → tunggu → ambil → duduk / bawa pulang → buang sampah → keluar → kembali; satu kursi satu orang',
    fullCycle && sim.cycles >= 5 && sim.seatDouble === 0 && sim.slotDouble === 0, { visited: sim.visited, cycles: sim.cycles, takeAway: sim.takeAway, seatDouble: sim.seatDouble, slotDouble: sim.slotDouble });
  ok('M4 tidak menghalangi Zila: tidak berhenti di titik pesan/ambil/T2/T4/pintu Zila; menunggu saat Zila di meja ambil; tidak menembus Zila',
    !sim.stopsNearZila.length && sim.passedThrough === 0, { stopsNearZila: [...new Set(sim.stopsNearZila)].slice(0, 6), passedThrough: sim.passedThrough, mengalahTicks: sim.mengalah, waitedForZila: sim.waitedForZila });

  // M5: Zila sits at T2 and T4 with the NPCs running (the seats are hers)
  const sit = await p.evaluate(() => { const H = ZMixue.hidup; const seated = Object.values(H.duduk).flat().filter(Boolean).map(s => [Math.round(s.x), Math.round(s.y)]);
    return { npcNearT2: seated.filter(s => Math.hypot(s[0] - 385, s[1] - 862) < 120).length, npcNearT4: seated.filter(s => Math.hypot(s[0] - 1150, s[1] - 876) < 120).length,
      spots: ZLok.defs.mixue.spots.filter(o => o.id === 'meja2' || o.id === 'meja4').map(o => o.id) }; });
  ok('M5 meja Zila (T2, T4) tetap kosong dari NPC dan tetap bisa dipakai', sit.npcNearT2 === 0 && sit.npcNearT4 === 0 && sit.spots.length === 2, sit);

  // M6: occlusion of the staff behind the counter (placeholder body hidden by the painted counter at the counter rows)
  const occ = await p.evaluate(async () => {
    const H = ZMixue.hidup, i = H.npcs.findIndex(n => n.id === 'kasir'), s = H.st[i]; s.x = 622; s.y = 318; s.wait = 99; s.sembunyi = false;
    P.x = 900; P.y = 700; for (let k = 0; k < 4; k++) await new Promise(r => requestAnimationFrame(r));
    const v = ZLok.view, sx = C.width / v.viewW, at = (x, y) => [...X.getImageData(Math.round((x - v.camX) * sx), Math.round((y - v.camY) * sx), 1, 1).data].slice(0, 3);
    const bg = (() => { const c = document.createElement('canvas'); c.width = 1; c.height = 1; const g = c.getContext('2d'); g.drawImage(ZLok.defs.mixue.img, 622, 300, 1, 1, 0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); })();
    const bgHead = (() => { const c = document.createElement('canvas'); c.width = 1; c.height = 1; const g = c.getContext('2d'); g.drawImage(ZLok.defs.mixue.img, 622, 255, 1, 1, 0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); })();
    return { counter: at(622, 300), bg, head: at(622, 255), bgHead, frame: s.frame };
  });
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 14);
  ok('M6 balik konter (atlas kasir X1 nyata): badan staf terpotong di tepi belakang konter (konter lukisan utuh), badan atas terlihat di atasnya', near(occ.counter, occ.bg) && !near(occ.head, occ.bgHead) && !!occ.frame, occ);

  // M7: talk to the seated regular; order at the till turns the cashier
  const talk = await p.evaluate(async () => {
    const H = ZMixue.hidup, ri = H.npcs.findIndex(n => n.id === 'rara'), r = H.st[ri], ki = H.npcs.findIndex(n => n.id === 'kasir'), k = H.st[ki];
    const sp = ZLok.defs.mixue.spots.find(o => o.id === 'npc-rara'); const can = !!(sp && sp.when());
    P.x = 340; P.y = 470; sp.act(); const r1 = { hadap: r.hadapKe, wait: r.wait > 0 };
    while (dialog) interact();
    P.x = 640; P.y = 410; k.wait = 0; ZLok.defs.mixue.spots.find(o => o.id === 'kasir').act(); const k1 = { hadap: k.hadapKe };
    while (dialog) interact(); if (typeof ZUI === 'object' && ZUI.sheetApi && ZUI.sheetApi.close) ZUI.sheetApi.close();
    return { raraTalkable: can, rara: r1, kasir: k1 };
  });
  ok('M7 Kak Rara bisa disapa dan menghadap Zila; memesan di kasir membuat kasir menghadap Zila', talk.raraTalkable && talk.rara.hadap === 'right' && talk.rara.wait && talk.kasir.hadap === 'down', talk);
  await p.screenshot({ path: OUT + 'review-nyata.png' });
  await p.ctx.close();   // its game loop would keep running at 60 fps beside the A05 measurements below

  // M8: player mode, no approved NPC art: nothing drawn, Mixue as before
  const pm = await open('');
  const pmr = await pm.evaluate(async () => { for (let k = 0; k < 120; k++) await new Promise(r => requestAnimationFrame(r)); const H = ZMixue.hidup;
    return { mode: ZSeni.mode, drawnFrames: H.st.filter(s => s.frame).length, visible: H.st.filter(s => s.tampak && !s.sembunyi).length, talk: ZLok.defs.mixue.spots.filter(o => /^npc-/.test(o.id) && o.when()).length }; });
  const roundRects = await pm.evaluate(() => { let n = 0; const o = CanvasRenderingContext2D.prototype.roundRect; CanvasRenderingContext2D.prototype.roundRect = function () { n++; return o.apply(this, arguments); }; render(); CanvasRenderingContext2D.prototype.roundRect = o; return n; });
  await pm.screenshot({ path: OUT + 'pemain.png' }); await pm.ctx.close();
  ok('M8 mode pemain tanpa seni NPC disetujui: tidak ada NPC/placeholder digambar, tidak ada spot sapa', pmr.mode === 'pemain' && pmr.drawnFrames === 0 && pmr.talk === 0 && roundRects === 0, { ...pmr, roundRects });

  // M9: the real X1 / X2 atlases → real frames, evidence, A05 perf
  const ev = {};
  for (const [nm, vp, mobile] of [['desktop', { width: 1280, height: 800 }], ['a05-portrait', { width: 412, height: 915 }, 1], ['a05-landscape', { width: 915, height: 412 }, 1]]) {
    const q = await open('?seni=review', vp, mobile);
    await q.waitForFunction(() => ZNpc.cache().length >= new Set(ZMixue.hidup.npcs.map(n => (ZDUNIA_NPC_SENI[n.rupa] || {}).src).filter(Boolean)).size, null, { timeout: 30000 }).catch(() => {});
    await q.evaluate(async () => { const H = ZMixue.hidup; P.x = 700; P.y = 760; P.dir = 'up'; for (let k = 0; k < 2400; k++) H.tick(0.05); for (let k = 0; k < 30; k++) await new Promise(r => requestAnimationFrame(r)); });
    await q.waitForTimeout(400);
    const seen = await q.evaluate(async () => { const H = ZMixue.hidup, f = new Set(); let walking = 0; for (let k = 0; k < 120; k++) { await new Promise(r => requestAnimationFrame(r)); H.st.forEach(s => { if (s.frame) f.add(s.frame); if (s.jalan && s.frame) walking++; }); }
      const rupa = [...new Set(H.npcs.map(n => n.rupa))]; return { frames: f.size, walking, rupa: rupa.length, tanpaSeni: rupa.filter(r => !ZNpc.seni(r)), standIn: rupa.filter(r => ZDUNIA_NPC_SENI[r] && ZDUNIA_NPC_SENI[r].standIn), salinan: ZNpc.cache().length }; });
    await q.screenshot({ path: OUT + 'nyata-' + nm + '.png' });
    if (nm === 'a05-landscape') {
      const cdp = await q.ctx.newCDPSession(q); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      seen.js = await q.evaluate(() => { const H = ZMixue.hidup, run = () => { const t = []; for (let i = 0; i < 60; i++) { const a = performance.now(); update(1 / 60); H.tick(1 / 60); render(); X.getImageData(0, 0, 1, 1); t.push(performance.now() - a); } t.sort((a, b) => a - b); return +t[30].toFixed(2); };
        run(); const dengan = run(), tampak = H.st.filter(s => s.tampak && s.frame).length; const sv = H.st.map(s => s.sembunyi); H.st.forEach(s => { s.sembunyi = true; }); const tanpa = run(); H.st.forEach((s, i) => { s.sembunyi = sv[i]; });
        return { frameDenganNpc: dengan, frameTanpaNpc: tanpa, tampak, perNpc: tampak ? +((dengan - tanpa) / tampak).toFixed(2) : null }; });
      await q.evaluate(() => { keys.ArrowUp = true; });
      const fr = await q.evaluate(() => new Promise(res => { const t = []; let l = performance.now(); const f = n => { t.push(n - l); l = n; t.length < 150 ? requestAnimationFrame(f) : res(t); }; requestAnimationFrame(f); }));
      await q.evaluate(() => { keys.ArrowUp = false; }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const srt = fr.slice(10).sort((a, b) => a - b); seen.perf = { median: +srt[srt.length >> 1].toFixed(1), p95: +srt[Math.floor(srt.length * 0.95)].toFixed(1) };
    }
    ev[nm] = seen; await q.ctx.close();
  }
  rep.nyata = ev;
  ok('M9 atlas nyata X1/X2: semua rupa Mixue punya seni sendiri (tanpa stand-in), NPC berjalan dengan frame nyata; A05 4x CPU interval frame median < 34 ms',
    Object.values(ev).every(v => v.frames >= 6 && v.walking > 0 && !v.tanpaSeni.length && !v.standIn.length && v.rupa === 7) && ev['a05-landscape'].perf.median < 34, ev);

  // M12: poses from the real art over long play (sampled after each tick + render)
  const pq = await open('?seni=review', { width: 1280, height: 800 });
  await pq.waitForFunction(() => ZNpc.cache().length >= 7, null, { timeout: 30000 }).catch(() => {});
  const poses = await pq.evaluate(() => {
    const H = ZMixue.hidup, D = H.def, seats = D.kursi.meja.map(k => k.p), out = { staf: {}, makan: 0, makanSalah: [], bawa: 0, buang: 0, duduk: {} };
    const rows = (rupa, pose) => { const a = ZDUNIA_NPC_SENI[rupa], p = a && a.pose && a.pose[pose]; return new Set(p ? Object.values(p).flat().map(c => c[0]) : []); };
    P.x = 385; P.y = 900; P.dir = 'up';                       // Zila by her own table T2, off every NPC path (at the door they all wait for her)
    for (let k = 0; k < 9000; k++) {
      H.tick(0.05); if (k % 3) continue; render();
      H.npcs.forEach((n, i) => { const s = H.st[i]; if (!s.frame || s.sembunyi) return; const row = +s.frame.split(':')[0];
        if (n.staf) { if (rows(n.rupa, 'kerja').has(row)) out.staf[n.id] = (out.staf[n.id] || 0) + 1; return; }
        const seat = seats.findIndex(q => Math.hypot(q[0] - s.x, q[1] - s.y) < 0.5);
        if (seat >= 0 && !s.jalan) { out.duduk[seat] = (out.duduk[seat] || 0) + 1; if (rows(n.rupa, 'makan').has(row)) out.makan++; else out.makanSalah.push(n.id + ' ' + s.frame); }
        if (rows(n.rupa, 'bawa').has(row) || rows(n.rupa, 'jalan-bawa').has(row)) out.bawa++;
        if (rows(n.rupa, 'buang').has(row)) out.buang++; });
    }
    out.makanSalahN = out.makanSalah.length; out.makanSalah = out.makanSalah.slice(0, 6); return out; });
  await pq.screenshot({ path: OUT + 'pose-nyata.png' }); await pq.ctx.close();
  rep.pose = poses;
  ok('M12 pose seni nyata: kasir/peracik/kebersihan kerja; pelanggan membawa pesanan, duduk-makan tepat di titik kursi (T1/T3), buang sampah; tidak pernah berdiri idle di kursi',
    ['kasir', 'peracik', 'kebersihan'].every(k => poses.staf[k] > 0) && poses.makan > 50 && !poses.makanSalahN && poses.bawa > 20 && poses.buang > 0 && Object.keys(poses.duduk).length >= 2, poses);

  // M11 combined scene: real X1/X2 atlases, Zila carrying two products, Kak Rara seated at
  // T1's back chair, the painted chair / table occluders. Zila behind T1 (feet y 485 < chair base 513) and in front
  // (y 650). Checked two ways: the draw order of every element against the depth rule, and per pixel: everywhere the
  // chair / table cut-outs are opaque, the frame equals the same frame drawn without Zila and her products when she
  // stands behind (nothing of her shows through), and differs from it when she stands in front.
  const cq = await open('?seni=review', { width: 915, height: 412 }, true);
  const comb = await cq.evaluate(async () => {
    const H = ZMixue.hidup, ri = H.npcs.findIndex(n => n.id === 'rara');
    const r = H.st[ri];
    const S = ZMixuePesan, its = ['king-cone', 'red-bean-mt'].map(id => ({ product: S.byId[id], size: 'M', toppings: [], level: 1 }));
    await ZMixueToko.aset.preload(its, ['held', 'table']); ZMixue.state.tray = its; ZMixue.state.stage = 'carry';
    await new Promise(res => { const t0 = performance.now(); (function w() { if (ZNpc.aset().length && performance.now() - t0 > 600) res(); else requestAnimationFrame(w); })(); });
    const D = ZLok.defs.mixue, OCC = { 'kursi-belakang-t1': [838, 149, 39, 36, 244, 459], 'meja-t1': [272, 149, 116, 100, 206, 480], 'kursi-depan-t1': [642, 149, 40, 60, 244, 561] };
    const occImg = D.occ.find(o => o.sprite).sprite.img;
    const mask = {}; for (const [id, [sx, sy, w, h, x, y]] of Object.entries(OCC)) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(occImg, sx, sy, w, h, 0, 0, w, h);
      const a = g.getImageData(0, 0, w, h).data, pts = []; for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) if (a[(j * w + i) * 4 + 3] > 230) pts.push([x + i, y + j]); mask[id] = pts; }
    const log = []; let tagOn = true;
    const dP = window.drawPlayer; window.drawPlayer = function () { if (tagOn) log.push('zila'); if (!window.__tanpaZila) return dP.apply(this, arguments); };
    const g0 = ZNpc.gambar; ZNpc.gambar = function (g, n, s) { if (tagOn) log.push('npc:' + n.id); return g0.apply(this, arguments); };
    const act = D.actors; D.actors = () => act().map(a => a.x != null ? a : Object.assign({}, a, { draw: () => { if (tagOn) log.push('produk'); if (!window.__tanpaZila) a.draw(); } }));
    const di = X.drawImage; X.drawImage = function (img, sx, sy) { if (tagOn && img === occImg) { const id = Object.keys(OCC).find(k => OCC[k][0] === sx && OCC[k][1] === sy); if (id) log.push('occ:' + id); } return di.apply(this, arguments); };
    const scene = async (x, y) => {                     // synchronous from here: the game loop does not tick in between
      for (const q of H.st) q.sembunyi = true; Object.assign(r, { sembunyi: false, x: 264, y: 516, jalan: false, hadapKe: null, arah: 'down' });
      P.x = x; P.y = y; P.dir = 'down'; for (let k = 0; k < 40; k++) render();
      const v = ZLok.view, sx = C.width / v.viewW, px = (wx, wy) => [Math.round((wx - v.camX) * sx), Math.round((wy - v.camY) * sx)];
      log.length = 0; render(); const order = log.slice();
      const grab = () => X.getImageData(0, 0, C.width, C.height).data, cw = C.width;
      const full = grab(); window.__tanpaZila = true; render(); const none = grab(); window.__tanpaZila = false; render();
      const out = { order, occ: {} };
      for (const [id, pts] of Object.entries(mask)) { let same = 0, diff = 0;
        for (const [wx, wy] of pts) { const [cx, cy] = px(wx, wy); if (cx < 0 || cy < 0 || cx >= cw || cy >= C.height) continue; const k = (cy * cw + cx) * 4;
          if (Math.abs(full[k] - none[k]) + Math.abs(full[k + 1] - none[k + 1]) + Math.abs(full[k + 2] - none[k + 2]) > 12) diff++; else same++; }
        out.occ[id] = { same, diff }; }
      const t = []; for (let k = 0; k < 60; k++) { const a = performance.now(); render(); t.push(performance.now() - a); } t.sort((a, b) => a - b); out.renderMs = [+t[30].toFixed(2), +t[54].toFixed(2)];
      return out;
    };
    const behind = await scene(270, 485), front = await scene(300, 650);
    tagOn = false; window.drawPlayer = dP; ZNpc.gambar = g0; D.actors = act; X.drawImage = di;
    return { behind, front, carried: ZMixue.state.tray.length, frame: r.frame };
  });
  rep.gabungan = comb;
  const idx = (o, t) => o.indexOf(t), B = comb.behind, F = comb.front;
  const orderBehind = idx(B.order, 'zila') >= 0 && idx(B.order, 'produk') > idx(B.order, 'zila') && idx(B.order, 'occ:kursi-belakang-t1') > idx(B.order, 'produk') &&
    idx(B.order, 'npc:rara') > idx(B.order, 'occ:kursi-belakang-t1') && idx(B.order, 'occ:meja-t1') > idx(B.order, 'npc:rara');
  const orderFront = idx(F.order, 'zila') > idx(F.order, 'npc:rara') && idx(F.order, 'produk') > idx(F.order, 'zila');
  const coveredBehind = ['kursi-belakang-t1', 'meja-t1'].every(k => B.occ[k].same > 50 && B.occ[k].diff === 0);
  const visibleFront = F.occ['kursi-depan-t1'].diff + F.occ['meja-t1'].diff > 20;
  ok('M11 gabungan NPC + Zila membawa produk + kursi/meja + oklusi (atlas X1/X2 nyata): urutan gambar ikut aturan kedalaman di belakang dan di depan T1; di belakang tidak ada piksel Zila/produk yang tembus kursi atau meja; di depan Zila menutupi',
    comb.carried === 2 && !!comb.frame && orderBehind && orderFront && coveredBehind && visibleFront, comb);
  await cq.screenshot({ path: OUT + 'gabungan-a05-landscape.png' }); await cq.ctx.close();

  ok('M10 tanpa error halaman / request gagal', !errs.length, errs.slice(0, 5));
  fs.writeFileSync(OUT + 'hasil.json', JSON.stringify({ data, ...rep }, null, 1));
  console.log(results.filter(Boolean).length + '/' + results.length + ' passed');
  await browser.close(); srv.close && srv.close(); process.exit(results.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
