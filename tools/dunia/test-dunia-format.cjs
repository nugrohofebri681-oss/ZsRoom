#!/usr/bin/env node
// Sprint 2 regional wave 1, brief A/D/E/F: format lock, occlusion, art pipeline, lazy load, NPCs, location save, B1.
//   node tools/dunia/test-dunia-format.cjs        evidence -> docs/sprint2/bukti/format/
// F1 format lock: pixels per world unit (k) and the visible window of a zone equal Bedroom V2 in the same viewport
//    (desktop 1280x800, A05 landscape 915x412, A05 portrait 412x915); Mixue keeps its own values, unchanged
// F2 camera follows Zila in a large world (landscape scroll, portrait camera), clamps at the world edge, tap-to-walk
//    converts screen -> world with the camera
// F3 occlusion on the real GWK painting (#188): behind the kain & ukiran kiosk she is covered, in front she covers it
// F4 art pipeline (the Mixue method): a whole painting + one occluder cut from it -> tools/dunia/potong_zona.py ->
//    tiles + occlusion atlas; in game only the chunks in view are requested, the occluder covers her from behind
//    only, leaving the zone releases every picture; potong_zona --cek rejects a repainted occluder
// F5 NPCs never block: an NPC standing on the narrow cliff stairs, Zila walks straight through
// F6 location save: walk somewhere in GWK, reload -> starts in the room, the atlas offers "Lanjut di GWK", which
//    puts her back on the same spot
// F7 B1 #171 on the old Bromo map: Bu Rini -> Teh manis -> the scene replaces the last panel step (bromo-maroon);
//    another drink, the cocoa jacket (not painted) and player mode keep the old panel
// F8 A05: GWK with the real painting + occluders + NPCs at 4x CPU, A05 landscape + portrait, frame interval median
// F9 no page errors / failed requests (fixture files excepted after they are deleted)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/sprint2/bukti/format/'); fs.mkdirSync(OUT, { recursive: true });
const FIX = path.join(ROOT, 'tmp-uji-dunia');      // fixture art, deleted at the end (never committed)
const results = [], rep = {}; const ok = (name, pass, info) => { results.push(!!pass); rep[name] = { pass: !!pass, info }; console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
const frames = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const settle = (p, z) => p.waitForFunction(z => currentMap === z && !document.querySelector('.zdFade'), z, { timeout: 8000 }).then(() => frames(p, 4));
const A05L = { width: 915, height: 412 }, A05P = { width: 412, height: 915 };
const near = (a, b, e = 1e-3) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a));

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch(), errs = [];
  const mk = async (q, vp, mobile) => {
    const ctx = await browser.newContext({ viewport: vp, isMobile: !!mobile, hasTouch: !!mobile }), p = await ctx.newPage(); p.ctx = ctx;
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(srv.url + 'index.html' + q);
    await p.waitForFunction(() => typeof ZDunia !== 'undefined' && typeof ZR === 'object' && typeof chooseTravel === 'function', null, { timeout: 30000 }); await p.waitForTimeout(700);
    return p;
  };
  const enter = async (p, z, at) => { await p.evaluate(([z, at]) => ZDunia.enter(z, at), [z, at || null]); await settle(p, z); };
  const room = async p => { await p.evaluate(() => { if (ZAdegan.isOpen) ZAdegan.tutup(); dsSwitch('room'); }); await p.waitForFunction(() => currentMap === 'room'); await frames(p, 6); };

  // F1 format lock
  const f1 = {};
  for (const [nm, vp, mob] of [['desktop', { width: 1280, height: 800 }], ['a05-landscape', A05L, 1], ['a05-portrait', A05P, 1]]) {
    const p = await mk('?seni=review', vp, mob);
    const kR = await p.evaluate(() => ({ k: ZR.view.k, ox: ZR.view.ox, oy: ZR.view.oy, vw: ZR.view.viewW, vh: ZR.view.viewH }));
    await p.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); }); await p.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 20000 }); await frames(p, 6);
    const kM = await p.evaluate(() => ({ k: ZLok.view.k, vh: ZLok.view.viewH }));
    await room(p); await enter(p, 'bali-gwk', { x: 1700, y: 2000, dir: 'up' });
    const kZ = await p.evaluate(() => ({ k: ZLok.view.k, ox: ZLok.view.ox, oy: ZLok.view.oy, vw: ZLok.view.viewW, vh: ZLok.view.viewH, cam: ZLok.view.cam, scroll: ZLok.view.scroll }));
    await p.screenshot({ path: OUT + 'gwk-' + nm + '.png' });
    f1[nm] = { kamar: +kR.k.toFixed(4), mixue: +kM.k.toFixed(4), zona: +kZ.k.toFixed(4), jendelaKamar: [Math.round(kR.vw), Math.round(kR.vh)], jendelaZona: [Math.round(kZ.vw), Math.round(kZ.vh)], mixueVH: Math.round(kM.vh) };
    f1[nm].sama = near(kR.k, kZ.k) && (nm === 'a05-portrait' ? near(kR.vh, kZ.vh, 0.01) : near(kR.ox, kZ.ox) && near(kR.oy, kZ.oy) && kZ.vw === 1536 && kZ.vh === 1024 && kZ.scroll);
    await p.ctx.close();
  }
  ok('F1 skala & jendela zona = Bedroom V2 (desktop, A05 landscape, A05 portrait)', Object.values(f1).every(v => v.sama), f1);

  const p = await mk('?seni=review', { width: 1280, height: 800 });
  await p.evaluate(() => localStorage.removeItem('zila-dunia-v1'));
  // F2 camera
  await enter(p, 'bali-gwk', { x: 1000, y: 2500, dir: 'right' });
  const c0 = await p.evaluate(() => ZLok.view.camX); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(1600); await p.keyboard.up('ArrowRight'); await frames(p, 30);
  const c1 = await p.evaluate(() => ({ camX: ZLok.view.camX, x: P.x, mid: (P.x - ZLok.view.camX) / 1536 }));
  await p.evaluate(() => { P.x = 2700; P.y = 2700; }); await frames(p, 60);
  const edge = await p.evaluate(() => ZLok.view.camX);
  const tw = await p.evaluate(() => { const c = C.getBoundingClientRect(), v = ZLok.view; const sx = c.left + v.ox + (2400 - v.camX) * v.k, sy = c.top + v.oy + (2600 - v.camY) * v.k; return zrToWorld(sx, sy); });
  ok('F2 kamera mengikuti, berhenti di tepi dunia, ketuk-jalan memakai kamera', c1.camX > c0 + 100 && Math.abs(c1.mid - 0.5) < 0.08 && near(edge, 3400 - 1536, 0.01) && Math.abs(tw.x - 2400) < 2 && Math.abs(tw.y - 2600) < 2, { c0: Math.round(c0), c1, edge: Math.round(edge), tw });

  // F3 occlusion on the real GWK painting (#188): the 'Kain & ukiran' kiosk occluder (base y 2767, opaque at x 905
  // from y 2495 down to 2768). Her torso is sampled 40 u above the feet: behind the kiosk the painted kiosk shows,
  // in front she covers it. References are read with Zila out of the way, the camera frozen.
  const px = (wx, wy) => p.evaluate(([wx, wy]) => { const v = ZLok.view, s = C.width / 1536; const d = X.getImageData(Math.round((wx - v.camX) * s), Math.round((wy - v.camY) * s), 1, 1).data; return [d[0], d[1], d[2]]; }, [wx, wy]);
  const sama = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 10);
  const nyata = await p.evaluate(() => !!ZDunia.seni['bali-gwk']);
  await p.evaluate(() => { P.x = 905; P.y = 2700; P.dir = 'up'; }); await frames(p, 30);
  await p.evaluate(() => { ZLok.view.scroll = false; ZDunia.npc['bali-gwk'].forEach(s => { s.x = -9999; s.y = -9999; s.wait = 1e9; }); P.x = 905; P.y = 2300; }); await frames(p, 4);
  const ref = { behind: await px(905, 2660), front: await px(905, 2760) };
  await p.evaluate(() => { P.x = 905; P.y = 2700; }); await frames(p, 4);
  const behind = await px(905, 2660);
  await p.evaluate(() => { P.x = 905; P.y = 2800; }); await frames(p, 4);
  const front = await px(905, 2760);
  await p.screenshot({ path: OUT + 'oklusi-seni-gwk.png' });
  await p.evaluate(() => { ZLok.view.scroll = true; });
  ok('F3 oklusi lukisan GWK nyata: di belakang kios tertutup, di depan menutupi', nyata && sama(behind, ref.behind) && !sama(front, ref.front), { nyata, ref, behind, front });

  // F4 art pipeline with a fixture painting made from the GWK blockout (not art; deleted afterwards)
  const asli = await p.evaluate(() => ZDUNIA_SENI['bali-gwk']); await room(p); await p.evaluate(() => ZDunia.pasangSeni('bali-gwk', null));
  fs.rmSync(FIX, { recursive: true, force: true }); fs.mkdirSync(path.join(FIX, 'art/oklusi'), { recursive: true });
  await enter(p, 'bali-gwk', { x: 760, y: 2286, dir: 'up' });
  const shot = await p.evaluate(() => {
    const z = ZDunia.zones['bali-gwk'], c = document.createElement('canvas'); c.width = z.world.w; c.height = z.world.h;
    const g = c.getContext('2d'); ZLok.defs['bali-gwk'].drawBg(g);
    // an obvious painted pattern so tiles can be recognised in the game
    g.fillStyle = '#2f6f9f'; for (let y = 0; y < z.world.h; y += 256) for (let x = 0; x < z.world.w; x += 256) g.fillRect(x + 120, y + 120, 16, 16);
    // the "painted" souvenir shop body (what an occluder is cut from)
    g.fillStyle = '#8a3b6b'; g.fillRect(700, 2150, 330, 230);
    const o = document.createElement('canvas'); o.width = z.world.w; o.height = z.world.h; o.getContext('2d').drawImage(c, 700, 2150, 330, 230, 700, 2150, 330, 230);
    return { latar: c.toDataURL('image/png'), okl: o.toDataURL('image/png') };
  });
  fs.writeFileSync(path.join(FIX, 'art/latar.png'), Buffer.from(shot.latar.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(FIX, 'art/oklusi/toko-suvenir.png'), Buffer.from(shot.okl.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(FIX, 'art/seni.json'), JSON.stringify({ zona: 'bali-gwk', oklusi: { 'toko-suvenir': 2380 }, sumber: 'fixture uji (blockout), bukan seni' }));
  const py = (args) => { try { return { out: execFileSync('python3', [path.join(ROOT, 'tools/dunia/potong_zona.py'), ...args], { cwd: ROOT, encoding: 'utf8' }), rc: 0 }; } catch (e) { return { out: (e.stdout || '') + (e.stderr || ''), rc: e.status }; } };
  const build = py([path.join(FIX, 'art'), '--keluar', 'tmp-uji-dunia/assets', '--data', 'tmp-uji-dunia/seni-zona.js']);
  // a repainted occluder (pixels not from the painting) must be refused
  fs.mkdirSync(path.join(FIX, 'salah/oklusi'), { recursive: true }); fs.copyFileSync(path.join(FIX, 'art/latar.png'), path.join(FIX, 'salah/latar.png'));
  fs.copyFileSync(path.join(FIX, 'art/seni.json'), path.join(FIX, 'salah/seni.json'));
  const bad = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 3400; c.height = 3200; const g = c.getContext('2d'); g.fillStyle = '#00ff00'; g.fillRect(700, 2150, 330, 230); return c.toDataURL('image/png'); });
  fs.writeFileSync(path.join(FIX, 'salah/oklusi/toko-suvenir.png'), Buffer.from(bad.split(',')[1], 'base64'));
  const cek = py([path.join(FIX, 'salah'), '--cek']);
  const entry = JSON.parse(/ZDUNIA_SENI = (\{[\s\S]*\});/.exec(fs.readFileSync(path.join(FIX, 'seni-zona.js'), 'utf8'))[1])['bali-gwk'];
  await room(p);
  const reqs = []; p.on('request', r => { if (/tmp-uji-dunia\/assets/.test(r.url())) reqs.push(r.url().split('/').pop()); });
  const on = await p.evaluate(e => ZDunia.pasangSeni('bali-gwk', e), entry);
  await enter(p, 'bali-gwk', { x: 760, y: 2286, dir: 'up' }); await p.waitForTimeout(900); await frames(p, 6);
  const loaded = await p.evaluate(() => ZLok.defs['bali-gwk'].tiles.filter(t => t.img).length);
  const artBehind = await px(760, 2246);
  await p.evaluate(() => { P.x = 760; P.y = 2400; P.dir = 'up'; }); await frames(p, 6);
  const artFront = await px(760, 2360), painted = await px(1152, 2432);
  await p.screenshot({ path: OUT + 'oklusi-seni-fixture.png' });
  await room(p);
  const released = await p.evaluate(() => ({ tiles: ZLok.defs['bali-gwk'].tiles.filter(t => t.img).length, occ: ZDunia.seni['bali-gwk'].dimuat }));
  const ungu = [0x8a, 0x3b, 0x6b];
  ok('F4 jalur seni: lukisan utuh → tile + atlas oklusi; lazy load; oklusi per-piksel; dilepas saat keluar; --cek menolak oklusi yang dilukis ulang',
    build.rc === 0 && cek.rc === 1 && /tidak sama dengan latar/.test(cek.out) && on && entry.approved === false && entry.tiles.length === 16 && loaded > 0 && loaded <= 9 &&
    reqs.filter(r => /tanah/.test(r)).length === loaded && sama(artBehind, ungu) && !sama(artFront, ungu) && sama(painted, [0x2f, 0x6f, 0x9f]) && released.tiles === 0 && released.occ === false,
    { build: build.out.trim().split('\n').pop(), cek: cek.out.trim().split('\n').slice(-1)[0], tiles: entry.tiles.length, loaded, reqs, artBehind, artFront, painted, released });

  // F5 NPCs never block: the guard stands in the corridor, Zila walks straight through him
  await p.evaluate(e => ZDunia.pasangSeni('bali-gwk', e), asli); await enter(p, 'bali-gwk', { x: 1665, y: 1925, dir: 'up' });
  await p.evaluate(() => { const s = ZDunia.npc['bali-gwk'][6]; s.x = 1665; s.y = 1840; s.wait = 1e9; });
  const solid = await p.evaluate(() => blocked(1665, 1840));
  await p.keyboard.down('ArrowUp'); await p.waitForTimeout(2600); await p.keyboard.up('ArrowUp'); await frames(p, 2);
  const passed = await p.evaluate(() => P.y);
  ok('F5 NPC tidak menghalangi (lewat menembus petugas di tangga tebing)', !solid && passed < 1790, { solid, y: Math.round(passed) });

  // F6 location save
  await p.evaluate(() => { P.x = 2900; P.y = 1300; P.dir = 'left'; }); await p.waitForTimeout(3400); await frames(p, 2);
  await p.reload(); await p.waitForFunction(() => typeof ZDunia !== 'undefined' && typeof chooseTravel === 'function'); await p.waitForTimeout(700);
  const m0 = await p.evaluate(() => currentMap);
  await p.evaluate(() => { openTravelMenu(); chooseTravel('dunia'); }); await frames(p, 3);
  const offer = await p.evaluate(() => [...document.querySelectorAll('#zuSheet button')].map(b => b.innerText.split('\n')[0]).find(t => /Lanjut di/.test(t)) || null);
  await p.evaluate(() => [...document.querySelectorAll('#zuSheet button')].find(b => /Lanjut di/.test(b.innerText)).click()); await settle(p, 'bali-gwk');
  const back = await p.evaluate(() => [Math.round(P.x), Math.round(P.y), P.dir]);
  ok('F6 simpan lokasi: reload ke kamar, atlas menawarkan lanjut di tempat terakhir', m0 === 'room' && /GWK/.test(offer) && Math.abs(back[0] - 2900) < 4 && Math.abs(back[1] - 1300) < 4 && back[2] === 'left', { m0, offer, back });

  // F7 B1 on the old Bromo map
  const kedai = async (pg, drink, set) => {
    await room(pg);
    await pg.evaluate(set => { bData.outfit = set; B.ready = true; bEnter(); }, set); await pg.waitForFunction(() => currentMap === 'bromo'); await frames(pg, 4);
    await pg.evaluate(drink => { bCoffee(); [...b$('bDrinkChoices').querySelectorAll('button')].find(b => b.textContent === drink).click(); }, drink);
    for (let i = 0; i < 4; i++) { await pg.evaluate(() => b$('bCoffeeNext') && b$('bCoffeeNext').click()); await frames(pg, 2); }
    await pg.waitForTimeout(400);
    return pg.evaluate(() => ({ outfit: ZSeni.outfit(), scene: ZAdegan.isOpen ? ZAdegan.id : null, panel: B.mode, mark: !!bData.marks.drink }));
  };
  const teh = await kedai(p, 'Teh manis', 'maroon');
  let sips = 0; for (let i = 0; i < 3; i++) { if (await p.evaluate(() => { const b = [...document.querySelectorAll('#lBubble button')].find(b => /Teguk/.test(b.innerText)); if (b) b.click(); return !!b; })) sips++; await p.waitForTimeout(1800); }
  const end = await p.evaluate(() => ({ open: ZAdegan.isOpen, line: (document.querySelector('#lBubble') || {}).innerText || '' }));
  await p.screenshot({ path: OUT + 'b1-bromo-lama.png' });
  const coklat = await kedai(p, 'Coklat hangat', 'maroon'); await p.evaluate(() => bClose());
  const cocoa = await kedai(p, 'Teh manis', 'cocoa'); await p.evaluate(() => bClose());
  const pemain = await mk('', { width: 1280, height: 800 }); const pm = await kedai(pemain, 'Teh manis', 'maroon'); await pemain.ctx.close();
  ok('F7 B1 #171 di kedai Bu Rini (peta Bromo lama): teh manis → adegan; minuman lain / jaket cocoa / pemain → panel lama',
    teh.outfit === 'bromo-maroon' && teh.scene === 'bromo-teh-manis' && teh.panel === null && teh.mark && /habis|Makasih|Habis/i.test(end.line) &&
    coklat.scene === null && coklat.panel === 'coffee' && cocoa.outfit === 'bromo-cocoa' && cocoa.scene === null && cocoa.panel === 'coffee' && pm.scene === null && pm.panel === 'coffee',
    { teh, sips, end: end.line.slice(0, 80), coklat, cocoa, pemain: pm });

  // F8 A05 performance on the real GWK painting
  await p.ctx.close();   // its game loop would keep running beside the A05 measurements
  const perf = {};
  for (const [nm, vp] of [['a05-landscape', A05L], ['a05-portrait', A05P]]) {
    const q = await mk('?seni=review', vp, 1);
    await enter(q, 'bali-gwk', { x: 1700, y: 2700, dir: 'up' }); await q.waitForTimeout(800);
    const cdp = await q.ctx.newCDPSession(q); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await q.evaluate(() => { keys.ArrowUp = true; });
    const fr = await q.evaluate(() => new Promise(r => { const t = []; let l = performance.now(); const f = n => { t.push(n - l); l = n; t.length < 150 ? requestAnimationFrame(f) : r(t); }; requestAnimationFrame(f); }));
    await q.evaluate(() => { keys.ArrowUp = false; }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const srt = fr.slice(10).sort((a, b) => a - b); perf[nm] = { median: +srt[srt.length >> 1].toFixed(1), p95: +srt[Math.floor(srt.length * 0.95)].toFixed(1), tiles: await q.evaluate(() => ZLok.defs['bali-gwk'].tiles.filter(t => t.img).length) };
    await q.screenshot({ path: OUT + 'a05-' + nm + '-gwk.png' }); await q.ctx.close();
  }
  ok('F8 performa A05 (4x CPU, lukisan GWK nyata 3400x3200 + 13 oklusi + NPC) median < 34 ms', Object.values(perf).every(v => v.median < 34), perf);

  fs.rmSync(FIX, { recursive: true, force: true });
  const realErrs = errs.filter(e => !/tmp-uji-dunia/.test(e));
  ok('F9 tanpa error halaman / request gagal', !realErrs.length, realErrs.slice(0, 5));
  fs.writeFileSync(OUT + 'hasil-format.json', JSON.stringify(rep, null, 1));
  console.log(results.filter(Boolean).length + '/' + results.length + ' passed');
  await browser.close(); srv.close && srv.close(); process.exit(results.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e); try { fs.rmSync(FIX, { recursive: true, force: true }); } catch (x) {} process.exit(1); });
