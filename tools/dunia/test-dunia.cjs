#!/usr/bin/env node
// Sprint 2 regional world (issue #170): wave-1 walkable zones on ZLok.   node tools/dunia/test-dunia.cjs  -> docs/sprint2/bukti/
// D1  players (no ?seni) never see the blockouts: no atlas entry, no zone defined, the old travel menu unchanged
// D2  atlas: 28 exploration zones (Bali 9, Jogja 7, Sabang 7, Bromo 5) + interiors, every link points to a real zone,
//     every wave-1 zone has data and is playable in review
// D3  reachability (per zone, flood fill on the real blocked()): from the entry every POI, NPC route point and exit can
//     be reached and the proximity probe (52 u in front of Zila, room.js rule) lands on it; every entry stands free
// D4  travel loop with real input: room -> travel menu -> Atlas -> Bali -> GWK, walk with the keyboard (collision stops at
//     the pond), parking exit opens the Bali atlas, "Pulang ke kamar" returns to the room
// D5  zone links: Malioboro -> Beringharjo door -> walk out -> back on Malioboro at the market door; Cemoro Lawang
//     jeep -> Penanjakan -> jeep back; Lautan Pasir -> crater path (wave 4); a destination without data answers in
//     Zila's voice and stays
// D6  every POI answers (dialogue), is remembered, the HUD steps count; reload starts in the room with progress kept
// D7  inside a zone the travel button opens the region atlas (no crash on unknown map); the old menu never lists zones
// D8  NPCs walk their routes and stop to talk
// D9  performance: GWK at 4x CPU throttle (A05 class), frame interval median; portrait phone 390x844 renders
// D9b the same 4x CPU frame check in the heaviest wave-2 zones (Sanur S02+S03, Keraton, Prambanan, Lautan Pasir) and wave-3
//     zones with the most occluders and crowd (Ubud, Kuta, Kota Sabang, Kotagede)
// D10 no page errors / failed requests anywhere
// D11 normal travel through every exit between two playable HD zones lands on the target entry
// D12 the Ubud "Atur" POI plays the legacy three-gate subak puzzle and stores the shared Ubud stamp
// D13 after Wave 4 no exit and no atlas link answers "nanti": every one reaches a playable zone
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/sprint2/bukti/'); fs.mkdirSync(OUT, { recursive: true });
const results = [], rep = {}; const ok = (name, pass, info) => { results.push(!!pass); rep[name] = { pass: !!pass, info }; console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 500) : '')); };
const frames = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const WAVE1 = ['bali-gwk', 'jogja-malioboro', 'jogja-beringharjo', 'sabang-iboih', 'bromo-cemoro-lawang', 'bromo-penanjakan'];
// Wave 2 blockouts (docs/sprint2/KONTRAK_ZONA_WAVE2.md): the same checks D3 (reachability) and D6 (every POI answers)
const WAVE2 = ['bali-sanur', 'bali-uluwatu', 'bali-pandawa', 'jogja-keraton', 'jogja-prambanan', 'sabang-rubiah', 'sabang-km0', 'bromo-lautan-pasir'];
// Wave 3 blockouts (docs/sprint2/KONTRAK_ZONA_WAVE3.md): same D3 / D6 / D11 checks
const WAVE3 = ['bali-ubud', 'bali-tegallalang', 'bali-kuta', 'jogja-kotagede', 'jogja-merapi', 'bromo-savana', 'sabang-balohan', 'sabang-kota'];
// Wave 4 blockouts (docs/sprint2/KONTRAK_ZONA_WAVE4.md), the last regional wave: same D3 / D6 / D11 checks
const WAVE4 = ['bali-tanah-lot', 'bali-bedugul', 'jogja-parangtritis', 'jogja-borobudur', 'sabang-anoi-itam', 'sabang-gua-sarang', 'bromo-kawah'];
const WAVE = WAVE1.concat(WAVE2, WAVE3, WAVE4);
async function ready(p, extra = '') {
  await p.waitForFunction(() => typeof chooseTravel === 'function' && typeof ZDunia !== 'undefined' && typeof ZUI === 'object', null, { timeout: 30000 });
  await p.waitForTimeout(700);
}
const settle = (p, z) => p.waitForFunction(z => currentMap === z && !document.querySelector('.zdFade'), z, { timeout: 8000 }).then(() => frames(p, 3));
const closeDialog = async p => { for (let k = 0; k < 14 && await p.evaluate(() => !!dialog); k++) { await p.keyboard.press('KeyE'); await frames(p, 2); } };
const sheetOn = p => p.evaluate(() => !!document.getElementById('zuSheet') && document.getElementById('zuSheet').classList.contains('on'));
const sheetText = p => p.evaluate(() => document.getElementById('zuSheet').innerText);
const clickAction = (p, id) => p.evaluate(id => { const b = document.querySelector('#zuSheet [data-id="' + id + '"]') || [...document.querySelectorAll('#zuSheet button')].find(b => b.dataset.act === id || b.id === id); if (!b) return false; b.click(); return true; }, id);

// flood fill on the live blocked(): returns for every spot / exit a standing cell + direction from which resolve() reaches it
const PLAN = (zone, from) => {
  const d = ZLok.defs[zone], Z = ZDunia.zones[zone], S = 12;
  const e = from || Object.values(Z.entries)[0];
  const key = (i, j) => i + ',' + j, seen = new Set(), q = [[Math.round(e.x / S), Math.round(e.y / S)]];
  seen.add(key(...q[0]));
  while (q.length) { const [i, j] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (seen.has(k)) continue; const x = (i + a) * S, y = (j + b) * S; if (x < 0 || y < 0 || x > d.WW || y > d.WH || blocked(x, y)) continue; seen.add(k); q.push([i + a, j + b]); } }
  const cells = [...seen].map(k => k.split(',').map(n => n * S));
  // a standing cell counts only where ZLok's resolve() (same probe, same distance rule) picks THIS spot / exit, not a
  // neighbour (the Malioboro bench is 2 u from the market door, #200)
  const bestAt = (fx, fy) => { let best = null, bd = 1e9;
    for (const o of d.spots) {
      if (o.when && !o.when()) continue;
      if (!(fx > o.x - 25 && fx < o.x + o.w + 25 && fy > o.y - 25 && fy < o.y + o.h + 25)) continue;
      const d2 = Math.hypot(Math.max(o.x - fx, 0, fx - o.x - o.w), Math.max(o.y - fy, 0, fy - o.y - o.h)) + o.w * o.h * 1e-6;
      if (d2 < bd) { bd = d2; best = o; }
    }
    return best && best.id; };
  const R = 52, find = (r, id) => {
    for (const [x, y] of cells) for (const [dir, fx, fy] of [['up', x, y - 18 - R], ['down', x, y - 18 + R], ['left', x - R, y - 18], ['right', x + R, y - 18]])
      if (fx > r.x - 25 && fx < r.x + r.w + 25 && fy > r.y - 25 && fy < r.y + r.h + 25 && bestAt(fx, fy) === id) return { x, y, dir };
    return null;
  };
  const inside = (r) => cells.find(([x, y]) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  const near = (x, y) => cells.some(([a, b]) => Math.abs(a - x) <= S && Math.abs(b - y) <= S);
  return {
    cells: cells.length,
    spots: (Z.spots || []).map(s => ({ id: s.id, at: find(s, s.id) })),
    exits: (Z.exits || []).map(x => ({ id: x.id, walk: !!x.walk, at: x.walk ? (inside(x) ? { x: inside(x)[0], y: inside(x)[1] } : null) : find(x, 'ke-' + x.id) })),
    entries: Object.entries(Z.entries).map(([k, v]) => ({ id: k, free: !blocked(v.x, v.y), reach: near(v.x, v.y) })),
    npc: (Z.npcs || []).map(n => ({ id: n.id, route: n.route.every(([x, y]) => near(x, y) || !blocked(x, y)) })),
  };
};

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch(), errs = [];
  const mk = async (q, vp = { width: 1280, height: 800 }) => {
    const ctx = await browser.newContext({ viewport: vp }), p = await ctx.newPage(); p.ctx = ctx;
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(srv.url + 'index.html' + q); await ready(p); return p;
  };

  // D1 player gate
  const pl = await mk('');
  const d1 = await pl.evaluate(() => { openTravelMenu(); const t = travelOverlay.innerText; closeTravelMenu();
    return { on: ZDunia ? ZDunia.on : null, entry: !!travelDestinations.dunia, defs: ['bali-gwk', 'sabang-iboih'].map(z => ZLok.has(z)), atlas: /Atlas/.test(t) }; });
  ok('D1 pemain tidak melihat blockout', d1.on === false && !d1.entry && !d1.defs.some(Boolean) && !d1.atlas, d1);
  await pl.ctx.close();

  const p = await mk('?seni=review'); await p.evaluate(() => localStorage.removeItem('zila-dunia-v1'));
  // D2 atlas
  const d2 = await p.evaluate(W => { const A = ZDUNIA_ATLAS, zs = Object.entries(A.zones), out = zs.filter(([, z]) => !z.interior);
    const per = {}; out.forEach(([, z]) => per[z.region] = (per[z.region] || 0) + 1);
    const bad = zs.flatMap(([k, z]) => (z.ke || []).filter(t => !A.zones[t]).map(t => k + '->' + t)).concat(zs.filter(([, z]) => !A.regions[z.region]).map(([k]) => k + ':region'));
    const exitBad = Object.entries(ZDunia.zones).flatMap(([k, z]) => (z.exits || []).filter(e => !['atlas', 'rumah'].includes(e.to) && !A.zones[e.to]).map(e => k + '->' + e.to));
    const hubs = Object.values(A.regions).every(r => A.zones[r.hub]);
    return { total: out.length, per, interior: zs.length - out.length, bad, exitBad, hubs, playable: W.map(z => ZDunia.playable(z)) }; }, WAVE);
  ok('D2 atlas 28 kawasan, tautan valid, wave 1–4 playable (22 zona HD + 7 blockout Wave 4)', d2.total === 28 && d2.per.bali === 9 && d2.per.jogja === 7 && d2.per.sabang === 7 && d2.per.bromo === 5 && !d2.bad.length && !d2.exitBad.length && d2.hubs && d2.playable.every(Boolean), d2);

  await p.evaluate(src => { window.PLAN_ = eval('(' + src + ')'); }, PLAN.toString());
  // D3 reachability per zone
  // Every spot, exit, entry and named-NPC route must be reachable from the zone entry on foot. GWK (#198): the cliff stairs
  // land in front of the stage, so the upper level (Lotus Pond, Plaza Wisnu, Indraloka, Amfiteater, Plaza Garuda) is
  // part of the same walkable floor; no list of exceptions is allowed any more.
  const MENUNGGU_SENI = {};
  const plans = {};
  const missing = pl3 => [...pl3.spots.filter(s => !s.at).map(s => 'spot:' + s.id), ...pl3.exits.filter(s => !s.at).map(s => 'exit:' + s.id), ...pl3.entries.filter(e => !e.free || !e.reach).map(e => 'entry:' + e.id), ...pl3.npc.filter(n => !n.route).map(n => 'npc:' + n.id)];
  for (const z of WAVE) {
    await p.evaluate(z => ZDunia.enter(z), z); await settle(p, z);
    const pl3 = plans[z] = await p.evaluate(PLAN, z);
    const miss = missing(pl3), tunggu = MENUNGGU_SENI[z];
    let atas = null;
    if (tunggu) {   // the upper level checked from inside it: everything there must be reachable
      const up = await p.evaluate(([z, f]) => PLAN_(z, f), [z, tunggu.dari]).catch(() => null);
      atas = up && tunggu.miss.filter(m => { const [k, id] = m.split(':'); return k === 'spot' ? !up.spots.find(s => s.id === id).at : k === 'npc' ? !up.npc.find(n => n.id === id).route : true; });
      for (const s of plans[z].spots) if (!s.at && up) s.at = up.spots.find(u => u.id === s.id).at;   // D6 probes them from the upper level
    }
    const pass = tunggu ? JSON.stringify(miss) === JSON.stringify(tunggu.miss) && atas && !atas.length : !miss.length;
    ok('D3 jangkauan ' + z + (tunggu ? ' (level atas menunggu perbaikan seni #188)' : ''), pass && pl3.cells > 500, { cells: pl3.cells, spots: pl3.spots.length, exits: pl3.exits.length, miss, menungguSeni: tunggu ? tunggu.miss : undefined, atasTidakTerjangkau: atas });
    await p.screenshot({ path: OUT + 'zona-' + z + '.png' });
  }

  // D4 real travel loop + keyboard walking + collision
  await p.evaluate(() => { dsSwitch('room'); }); await p.waitForFunction(() => currentMap === 'room'); await frames(p, 4);
  await p.evaluate(() => openTravelMenu()); await frames(p, 2);
  const listed = await p.evaluate(() => [...travelOverlay.querySelectorAll('.travelChoice')].map(b => b.innerText.replace(/\s+/g, ' ')));
  await p.evaluate(() => chooseTravel('dunia')); await frames(p, 3);
  const a1 = await sheetOn(p) && /Mau jalan-jalan ke mana/.test(await sheetText(p));
  await p.evaluate(() => [...document.querySelectorAll('#zuSheet button')].find(b => /Bali/.test(b.innerText)).click()); await frames(p, 3);
  const a2 = /Garuda|GWK/.test(await sheetText(p));
  await p.evaluate(() => [...document.querySelectorAll('#zuSheet button')].find(b => /GWK/.test(b.innerText)).click());
  await settle(p, 'bali-gwk');
  const y0 = await p.evaluate(() => P.y); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(1500); await p.keyboard.up('ArrowUp'); await frames(p, 3);
  const y1 = await p.evaluate(() => P.y);
  // walk straight at the pond from the south lawn: she stops at its edge
  await p.evaluate(() => { P.x = 1700; P.y = 1425; P.dir = 'up'; }); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(1600); await p.keyboard.up('ArrowUp'); await frames(p, 2);
  const pond = await p.evaluate(() => P.y);
  const ex = plans['bali-gwk'].exits.find(e => e.id === 'parkir').at;
  await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; }, ex); await frames(p, 3); await p.keyboard.press('KeyE'); await frames(p, 3);
  const a3 = await sheetOn(p) && /ATLAS · BALI/i.test(await sheetText(p));
  await p.evaluate(() => [...document.querySelectorAll('#zuSheet button')].find(b => /Wilayah lain/.test(b.innerText)).click()); await frames(p, 2);
  await p.evaluate(() => [...document.querySelectorAll('#zuSheet button')].find(b => /Pulang ke kamar/.test(b.innerText)).click());
  await p.waitForFunction(() => currentMap === 'room' && !document.querySelector('.zdFade'), null, { timeout: 8000 });
  ok('D4 kamar → atlas → GWK → jalan → parkir → pulang', !listed.some(t => /GWK|Malioboro|Iboih/.test(t)) && listed.some(t => /Atlas/.test(t)) && a1 && a2 && y1 < y0 - 100 && pond > 1352 && pond < 1376 && a3,
    { listed, a1, a2, walked: Math.round(y0 - y1), pondStop: Math.round(pond), a3 });

  // D5 links
  const at = (z, kind, id) => plans[z][kind].find(e => e.id === id).at;
  await p.evaluate(() => ZDunia.enter('jogja-malioboro')); await settle(p, 'jogja-malioboro');
  await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; }, at('jogja-malioboro', 'exits', 'pasar')); await frames(p, 3); await p.keyboard.press('KeyE');
  await settle(p, 'jogja-beringharjo'); const inPos = await p.evaluate(() => [P.x, P.y]);
  await p.waitForTimeout(950); await p.keyboard.down('ArrowDown'); await p.waitForTimeout(1200); await p.keyboard.up('ArrowDown');
  await settle(p, 'jogja-malioboro'); const back = await p.evaluate(() => [P.x, P.y, P.dir]);
  await p.evaluate(() => ZDunia.enter('bromo-cemoro-lawang')); await settle(p, 'bromo-cemoro-lawang');
  await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; }, at('bromo-cemoro-lawang', 'exits', 'penanjakan')); await frames(p, 3); await p.keyboard.press('KeyE');
  await settle(p, 'bromo-penanjakan');
  await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; }, at('bromo-penanjakan', 'exits', 'pulang')); await frames(p, 3); await p.keyboard.press('KeyE');
  await settle(p, 'bromo-cemoro-lawang'); const jeep = await p.evaluate(() => [P.x, P.y]);
  await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; }, at('bromo-cemoro-lawang', 'exits', 'pasir')); await frames(p, 3); await p.keyboard.press('KeyE');
  await settle(p, 'bromo-lautan-pasir'); const pasir = await p.evaluate(() => [P.x, P.y]);
  // Wave 4 made the crater path playable: the Lautan Pasir `kawah` exit now walks up to its `bawah` entry. The "nanti"
  // answer for a destination without data (old saves, future content) stays guarded through ZDunia.go
  await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; }, at('bromo-lautan-pasir', 'exits', 'kawah')); await frames(p, 3); await p.keyboard.press('KeyE');
  await settle(p, 'bromo-kawah'); const kawah = await p.evaluate(() => [P.x, P.y]);
  await p.evaluate(() => ZDunia.go({ id: 'uji', to: 'zona-belum-ada', via: 'jalan' })); await frames(p, 3);
  const later = await p.evaluate(() => ({ map: currentMap, line: dialog ? (dialog[di] || '') + '' : '' }));
  await closeDialog(p);
  const E = await p.evaluate(() => ({ pintu: ZDunia.zones['jogja-beringharjo'].entries.pintu, pasar: ZDunia.zones['jogja-malioboro'].entries.pasar, jeep: ZDunia.zones['bromo-cemoro-lawang'].entries.jeep, pasir: ZDunia.zones['bromo-lautan-pasir'].entries.jeep, kawah: ZDunia.zones['bromo-kawah'].entries.bawah }));
  ok('D5 pintu pasar, jalan keluar, jeep pp, jeep ke Lautan Pasir, jalan ke kawah (Wave 4), tujuan tanpa data menjawab', inPos[0] === E.pintu.x && inPos[1] === E.pintu.y && back[0] === E.pasar.x && back[1] === E.pasar.y && jeep[0] === E.jeep.x && jeep[1] === E.jeep.y && pasir[0] === E.pasir.x && pasir[1] === E.pasir.y && kawah[0] === E.kawah.x && kawah[1] === E.kawah.y && later.map === 'bromo-kawah' && /nanti/.test(later.line), { inPos, back, jeep, pasir, kawah, later, E });

  // D6 POIs + save + reload
  const d6 = {}, scenes = {}, d6gagal = {};
  for (const z of WAVE) {
    await p.evaluate(z => ZDunia.enter(z), z); await settle(p, z); let n = 0;
    // NPCs step aside while each POI is probed one by one (they are tested in D8)
    const keep = await p.evaluate(z => ZDunia.npc[z].map(s => { const k = { ...s }; s.x = -9999; s.y = -9999; s.wait = 1e9; return k; }), z);
    for (const s of plans[z].spots) {
      await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; P.moving = false; }, s.at); await frames(p, 3);
      const tgt = await p.evaluate(() => ZLok.target && ZLok.target.id); await p.keyboard.press('KeyE'); await frames(p, 3);
      const got = await p.evaluate(() => ({ d: !!dialog, scene: ZAdegan.isOpen ? ZAdegan.id : (ZUI.sheetApi.open && document.querySelector('.ubudAir') ? 'subak' : null) }));
      if (tgt === s.id && (got.d || got.scene)) n++; else (d6gagal[z] = d6gagal[z] || []).push(s.id + '>' + tgt); if (got.scene) { (scenes[z] = scenes[z] || []).push(s.id + ':' + got.scene); await p.evaluate(() => { if (ZAdegan.isOpen) ZAdegan.tutup(); else ZUI.sheetApi.close(); }); await frames(p, 3); }
      await closeDialog(p);
    }
    await p.evaluate(([z, keep]) => keep.forEach((k, i) => Object.assign(ZDunia.npc[z][i], k)), [z, keep]);
    const steps = await p.evaluate(z => ZLok.defs[z].steps(), z);
    d6[z] = { said: n + '/' + plans[z].spots.length, steps: steps.filter(s => s[1]).length + '/' + steps.length };
  }
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('zila-dunia-v1')));
  await p.reload(); await ready(p);
  const after = await p.evaluate(() => ({ map: currentMap, visited: Object.keys(ZDunia.save.visited).length, poi: Object.keys(ZDunia.save.poi).length }));
  const allSaid = Object.entries(d6).every(([z, v]) => v.said === plans[z].spots.length + '/' + plans[z].spots.length);
  ok('D6 semua titik menjawab, diingat, reload ke kamar dengan progres; warung Bromo membuka adegan teh #171, pintu air Ubud membuka puzzle subak', allSaid && JSON.stringify(scenes) === JSON.stringify({ 'bromo-cemoro-lawang': ['warung:bromo-teh-manis'], 'bromo-penanjakan': ['warung:bromo-teh-manis'], 'bali-ubud': ['pintu-air:subak'] }) && after.map === 'room' && after.visited === WAVE.length && after.poi === Object.values(plans).reduce((a, b) => a + b.spots.length, 0), { d6, d6gagal, scenes, after, savedKeys: Object.keys(saved) });

  // D7 travel button inside a zone
  await p.evaluate(() => ZDunia.enter('sabang-iboih')); await settle(p, 'sabang-iboih');
  await p.evaluate(() => openTravelMenu()); await frames(p, 3);
  const d7 = { sheet: await sheetOn(p) && /SABANG/i.test(await sheetText(p)), old: await p.evaluate(() => travelOverlay.classList.contains('on')) };
  await p.evaluate(() => ZUI.sheetApi.close()); await frames(p, 2);
  ok('D7 tombol perjalanan di zona membuka atlas wilayah', d7.sheet && !d7.old, d7);

  // D8 NPCs
  const n0 = await p.evaluate(() => ZDunia.npc['sabang-iboih'].map(s => [s.x, s.y])); await p.waitForTimeout(1500);
  const n1 = await p.evaluate(() => ZDunia.npc['sabang-iboih'].map(s => [s.x, s.y]));
  const moved = n0.filter((a, i) => Math.hypot(a[0] - n1[i][0], a[1] - n1[i][1]) > 5).length;
  const talk = await p.evaluate(() => { const s = ZDunia.npc['sabang-iboih'][1]; P.x = s.x; P.y = s.y + 70; P.dir = 'up'; return true; }); await frames(p, 2);
  const tid = await p.evaluate(() => ZLok.target && ZLok.target.id); await p.keyboard.press('KeyE'); await frames(p, 2);
  const said = await p.evaluate(() => dialog ? dialog[di] + '' : ''); const waiting = await p.evaluate(() => ZDunia.npc['sabang-iboih'][1].wait > 0);
  await closeDialog(p);
  ok('D8 NPC berjalan dan berhenti saat diajak bicara', moved >= 2 && tid === 'npc-anak' && /Anak pantai/.test(said) && waiting, { moved, tid, said, waiting });

  // D11 normal travel: every exit between two playable HD zones, used with E from its standing cell, lands on the target
  //     entry (exit.entry, else the target's first entry) on free floor; exits to research zones answer and stay
  const d11 = { ok: [], bad: [] };
  for (const z of WAVE) {
    const ex = await p.evaluate(z => ZDunia.zones[z].exits.map(e => ({ id: e.id, to: e.to, entry: e.entry || null })), z);
    for (const e of ex) {
      if (!WAVE.includes(e.to)) continue;
      await p.evaluate(z => ZDunia.enter(z), z); await settle(p, z);
      const pl = plans[z].exits.find(x => x.id === e.id);
      if (!pl || !pl.at) { d11.bad.push(z + ':' + e.id + ' tanpa titik berdiri'); continue; }
      await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; P.moving = false; }, pl.at); await frames(p, 3); await p.keyboard.press('KeyE');
      try { await settle(p, e.to); } catch (_) { d11.bad.push(z + ':' + e.id + ' tidak sampai ' + e.to); await closeDialog(p); continue; }
      const r = await p.evaluate(([to, en]) => { const Z = ZDunia.zones[to], E = (en && Z.entries[en]) || Z.entries[Object.keys(Z.entries)[0]];
        return { at: [Math.round(P.x), Math.round(P.y)], E: [E.x, E.y], free: !ZLok.defs[to].blocked(P.x, P.y) }; }, [e.to, e.entry]);
      if (r.at[0] === r.E[0] && r.at[1] === r.E[1] && r.free) d11.ok.push(z + '>' + e.to); else d11.bad.push(z + ':' + e.id + ' ' + JSON.stringify(r));
    }
  }
  ok('D11 perjalanan normal: semua exit antar-zona sampai di entry tujuan, berdiri bebas', d11.bad.length === 0 && d11.ok.length >= 52, { n: d11.ok.length, bad: d11.bad });

  // D13 Wave 4 is the last regional wave of Sprint 2: no exit in any zone and no atlas link answers "nanti" any more;
  //     every exit goes to the atlas, home, or a zone with data that is playable in review
  const d13 = await p.evaluate(W => {
    const out = { exit: [], atlas: [] }, A = ZDunia.A.zones;
    for (const z of W) for (const e of ZDunia.zones[z].exits) if (e.to !== 'atlas' && e.to !== 'rumah' && !ZDunia.playable(e.to)) out.exit.push(z + ':' + e.id + '>' + e.to);
    for (const [id, a] of Object.entries(A)) { if (!ZDunia.playable(id)) out.atlas.push(id); (a.ke || []).forEach(k => { if (!ZDunia.playable(k)) out.atlas.push(id + '>' + k); }); }
    return out;
  }, WAVE);
  ok('D13 tidak ada lagi pintu "nanti": semua exit dan tautan atlas menuju zona yang bisa dijelajah', !d13.exit.length && !d13.atlas.length, d13);

  // D12 Ubud "Atur" plays the real legacy three-gate subak puzzle (bali.html activity 'ubud'): legacy art, three gates that
  //     cycle Tutup / Kecil / Sedang, a wrong setting keeps the puzzle open, small-medium-small solves it and writes the
  //     legacy Ubud stamp into the shared Bali save without touching the other stamps
  await p.evaluate(() => localStorage.setItem('zilas-world-bali-v1', JSON.stringify({ seen: true, loc: 'sanur', marks: { sanur: true, ubud: false, uluwatu: false } })));
  await p.evaluate(() => ZDunia.enter('bali-ubud')); await settle(p, 'bali-ubud');
  await p.evaluate(z => ZDunia.npc[z].forEach(s => { s.x = -9999; s.y = -9999; s.wait = 1e9; }), 'bali-ubud');
  const pa = plans['bali-ubud'].spots.find(s => s.id === 'pintu-air');
  await p.evaluate(a => { P.x = a.x; P.y = a.y; P.dir = a.dir; P.moving = false; }, pa.at); await frames(p, 3);
  const d12 = { target: await p.evaluate(() => ZLok.target && ZLok.target.id) };
  await p.keyboard.press('KeyE'); await frames(p, 4);
  const lihat = () => p.evaluate(() => ({ open: ZUI.sheetApi.open, title: document.getElementById('zuTitle').textContent, acts: [...document.querySelectorAll('#zuActs .zuAct')].map(b => b.dataset.act),
    alir: [...document.querySelectorAll('.ubudAir [data-pintu]')].map(g => +g.dataset.alir), img: (() => { const i = document.querySelector('#zuArt img, .zuArt img, img[src*="spot-ubud-water"]'); return i ? i.getAttribute('src') : null; })() }));
  d12.awal = await lihat();
  await p.waitForFunction(() => { const i = document.querySelector('img[src*="spot-ubud-water"]'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 }).then(() => { d12.artOk = true; }).catch(() => { d12.artOk = false; });
  const klik = async id => { await p.click('#zuActs [data-act="' + id + '"]'); await frames(p, 3); };
  await klik('pintu-1'); await klik('pintu-1'); d12.salah = await lihat();          // gate 1 on medium: not solved
  await klik('pintu-1'); await klik('pintu-1');                                       // around to small
  await klik('pintu-2'); await klik('pintu-2'); d12.hampir = await lihat();           // small, medium, closed
  await klik('pintu-3'); d12.akhir = await lihat();
  d12.cap = await p.evaluate(() => JSON.parse(localStorage.getItem('zilas-world-bali-v1')).marks);
  await klik('cap'); d12.tutup = await p.evaluate(() => ZUI.sheetApi.open);
  ok('D12 Atur di Ubud memainkan puzzle tiga pintu air legacy: urutan kecil-sedang-kecil, cap Ubud tersimpan',
    d12.target === 'pintu-air' && d12.awal.title === 'Tiga pintu air' && JSON.stringify(d12.awal.alir) === '[0,0,0]' && d12.artOk &&
    ['pintu-1', 'pintu-2', 'pintu-3', 'kembali'].every(a => d12.awal.acts.includes(a)) && d12.salah.title === 'Tiga pintu air' && JSON.stringify(d12.salah.alir) === '[2,0,0]' &&
    JSON.stringify(d12.hampir.alir) === '[1,2,0]' && d12.akhir.title === 'Airnya sampai ke tiga petak' && d12.cap.ubud === true && d12.cap.sanur === true && d12.cap.uluwatu === false && d12.tutup === false, d12);

  // D9 performance + portrait
  await p.evaluate(() => ZDunia.enter('bali-gwk')); await settle(p, 'bali-gwk'); await p.evaluate(() => { P.x = 1500; P.y = 1500; });
  const cdp = await p.ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.keyboard.down('ArrowUp');
  const fr = await p.evaluate(() => new Promise(r => { const t = []; let last = performance.now(); const f = now => { t.push(now - last); last = now; t.length < 150 ? requestAnimationFrame(f) : r(t); }; requestAnimationFrame(f); }));
  await p.keyboard.up('ArrowUp'); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const med = fr.slice(10).sort((a, b) => a - b)[Math.floor((fr.length - 10) / 2)], p95 = fr.slice(10).sort((a, b) => a - b)[Math.floor((fr.length - 10) * 0.95)];
  const ph = await mk('?seni=review', { width: 390, height: 844 }); await ph.evaluate(() => ZDunia.enter('jogja-malioboro')); await settle(ph, 'jogja-malioboro');
  await ph.evaluate(() => { P.x = 500; P.y = 2000; }); await frames(ph, 20);
  await ph.keyboard.down('ArrowDown'); await ph.waitForTimeout(1200); await ph.keyboard.up('ArrowDown'); await frames(ph, 3);
  const cam = await ph.evaluate(() => ({ cam: ZLok.view.cam, camY: Math.round(ZLok.view.camY), y: Math.round(P.y) }));
  await ph.screenshot({ path: OUT + 'potret-malioboro.png' }); await ph.ctx.close();
  const d9b = {};
  for (const [z, x, y] of [['bali-sanur', 760, 1100], ['jogja-keraton', 1600, 600], ['jogja-prambanan', 1750, 1300], ['bromo-lautan-pasir', 1800, 1500], ['bali-ubud', 1300, 900], ['bali-kuta', 1500, 900], ['sabang-kota', 1400, 700], ['jogja-kotagede', 1300, 1050]]) {
    await p.evaluate(z => ZDunia.enter(z), z); await settle(p, z); await p.evaluate(([x, y]) => { P.x = x; P.y = y; }, [x, y]); await frames(p, 10);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.keyboard.down('ArrowDown');
    const t = await p.evaluate(() => new Promise(r => { const t = []; let last = performance.now(); const f = now => { t.push(now - last); last = now; t.length < 150 ? requestAnimationFrame(f) : r(t); }; requestAnimationFrame(f); }));
    await p.keyboard.up('ArrowDown'); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const v = t.slice(10).sort((a, b) => a - b); d9b[z] = +v[Math.floor(v.length / 2)].toFixed(1);
  }
  ok('D9b performa 4x CPU di zona Wave 2 dan Wave 3 terberat (median < 34 ms)', Object.values(d9b).every(m => m < 34), d9b);
  ok('D9 performa 4x CPU dan potret ponsel', med < 34 && cam.cam && cam.camY > 1000 && cam.camY < cam.y, { medianMs: +med.toFixed(1), p95Ms: +p95.toFixed(1), cam });

  ok('D10 tanpa error halaman / request gagal', !errs.length, errs.slice(0, 5));
  fs.writeFileSync(OUT + 'hasil-dunia.json', JSON.stringify(rep, null, 1));
  console.log(results.filter(Boolean).length + '/' + results.length + ' passed');
  await browser.close(); srv.close && srv.close(); process.exit(results.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
