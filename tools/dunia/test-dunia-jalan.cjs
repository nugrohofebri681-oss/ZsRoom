#!/usr/bin/env node
// Sprint 2 Wave 1 final QA: NORMAL journeys with the player controls.   node tools/dunia/test-dunia-jalan.cjs
// Zila enters each zone the normal way (its entry point) and walks to every point of interest with the arrow keys only:
// no teleport, no fixture, NPCs stay in the world. A route planner (breadth-first search on the live blocked()) only
// decides WHICH key to hold, exactly like a player who knows the way; collision, speed and NPC behaviour are the game's.
// At each spot she faces it (one short key tap), the proximity target must be that spot and E must answer.
// J1  GWK: gate -> Street Theatre -> landing -> cliff stairs -> Lotus Pond -> Amfiteater -> Indraloka -> Plaza Wisnu
//     (Wisnu figure on screen) -> Plaza Garuda -> back down to the three signposts; all 15 POIs on foot, NPCs also
//     reach the upper level (the guard's route climbs the stairs)
// J2  Malioboro: the two painted benches (sit), every POI, the market door both ways on foot
// J3  Iboih: every POI on foot; no NPC stands on a roof / inside a building / sits without a seat
// J4  Penanjakan: through both balustrade openings to the warung terrace and the bench terrace; NPCs use them too
//     (sits where her outfit has the seated pose, otherwise rests standing: Bromo's jacket has none)
// J5  stuck check: no leg of any journey stalls (> 1.5 s without progress) and the total time is plausible for 110 u/s
// Video of every journey (1x) in docs/sprint2/bukti/jalan/. J=2 (or J=1,3) runs only those journeys.
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/sprint2/bukti/jalan/'); fs.mkdirSync(OUT, { recursive: true });
const results = [], rep = {}; const ok = (name, pass, info) => { results.push(!!pass); rep[name] = { pass: !!pass, info }; console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 700) : '')); };
const frames = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const settle = (p, z) => p.waitForFunction(z => currentMap === z && !document.querySelector('.zdFade'), z, { timeout: 8000 }).then(() => frames(p, 3));
const closeDialog = async p => { for (let k = 0; k < 14 && await p.evaluate(() => !!dialog); k++) { await p.keyboard.press('KeyE'); await frames(p, 2); } };

// in-page planner (cells keep a 4 u margin from walls except within 40 u of her start, e.g. the 5 u strip in front of the Malioboro bench seat): shortest walkable path (12 u grid on the live blocked()) from Zila to a cell from which the 52 u
// proximity probe lands on the target rect; returns turn points only
const PLAN = ([tx, ty, tw, th, mode, tid]) => {
  const d = ZLok.defs[currentMap], S = 12, R = 52;
  const ox = P.x - Math.round(P.x / S) * S, oy = P.y - Math.round(P.y / S) * S;   // grid anchored on Zila's real position (a player is not on a grid)
  const i0 = Math.round(P.x / S), j0 = Math.round(P.y / S), key = (i, j) => i * 4096 + j, prev = new Map([[key(i0, j0), -1]]), q = [[i0, j0]];
  const hit = (x, y) => {
    if (mode === 'masuk') return x >= tx && x <= tx + tw && y >= ty && y <= ty + th ? 'down' : null;
    // the cell counts only where ZLok's own resolve() (same probe, same distance rule) would pick THIS spot
    for (const [dir, fx, fy] of [['up', x, y - 18 - R], ['down', x, y - 18 + R], ['left', x - R, y - 18], ['right', x + R, y - 18]]) {
      if (!(fx > tx - 8 && fx < tx + tw + 8 && fy > ty - 8 && fy < ty + th + 8)) continue;
      const bestAt = (fx, fy) => { let best = null, bd = 1e9;
        for (const o of d.spots) {
          if (o.when && !o.when()) continue;
          if (!(fx > o.x - 25 && fx < o.x + o.w + 25 && fy > o.y - 25 && fy < o.y + o.h + 25)) continue;
          const d2 = Math.hypot(Math.max(o.x - fx, 0, fx - o.x - o.w), Math.max(o.y - fy, 0, fy - o.y - o.h)) + o.w * o.h * 1e-6;
          if (d2 < bd) { bd = d2; best = o; }
        }
        return best && best.id; };
      // also within the 3 u she may stop short of the cell
      if (!tid || [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([u, v]) => bestAt(fx + u, fy + v) === tid)) return dir;
    }
    return null;
  };
  let end = null, dir = null;
  for (let h = 0; h < q.length && !end; h++) {
    const [i, j] = q[h];
    if ((dir = hit(ox + i * S, oy + j * S))) { end = [i, j]; break; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = key(i + a, j + b); if (prev.has(k)) continue; const x = ox + (i + a) * S, y = oy + (j + b) * S;
      if (x < 0 || y < 0 || x > d.WW || y > d.WH || (Math.hypot(x - P.x, y - P.y) <= 40 ? blocked(x, y) : [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].some(([u, v]) => blocked(x + u, y + v)))) continue; prev.set(k, key(i, j)); q.push([i + a, j + b]);
    }
  }
  if (!end) return null;
  const cells = []; for (let k = key(...end); k !== -1; k = prev.get(k)) cells.unshift([ox + Math.floor(k / 4096) * S, oy + (k % 4096) * S]);
  const pts = cells.filter((c, n) => n === 0 || n === cells.length - 1 || (cells[n - 1][0] !== cells[n + 1][0] && cells[n - 1][1] !== cells[n + 1][1]));
  return { pts, dir, len: cells.length * S };
};

const KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
// hold the arrow keys towards each turn point; returns { ok, stall, ms, track }
async function walk(p, pts) {
  const held = new Set(), set = async want => { for (const k of [...held]) if (!want.has(k)) { await p.keyboard.up(k); held.delete(k); } for (const k of want) if (!held.has(k)) { await p.keyboard.down(k); held.add(k); } };
  const t0 = Date.now(), track = [], peta = await p.evaluate(() => currentMap); let stall = 0;
  for (const [x, y] of pts.slice(1)) {
    let last = await p.evaluate(() => [P.x, P.y]), since = Date.now();
    for (;;) {
      const [px, py, m, fade] = await p.evaluate(() => [P.x, P.y, currentMap, !!document.querySelector('.zdFade')]); track.push([Math.round(px), Math.round(py)]);
      if (m !== peta || fade) { await set(new Set()); return { ok: true, pindah: true, stall, ms: Date.now() - t0, track }; }   // a walk-out exit took her to the next zone
      const dx = x - px, dy = y - py; if (Math.abs(dx) <= 3 && Math.abs(dy) <= 3) break;
      if (Math.abs(dx) < 14 && Math.abs(dy) < 14) {   // close: one-frame taps, like a player lining up (about 2 u each)
        await set(new Set()); const k = Math.abs(dx) > 3 ? (dx > 0 ? KEYS.right : KEYS.left) : (dy > 0 ? KEYS.down : KEYS.up);
        await p.keyboard.down(k); await frames(p, 1); await p.keyboard.up(k); await frames(p, 1);
      } else {
        const want = new Set(); if (Math.abs(dx) > 3) want.add(dx > 0 ? KEYS.right : KEYS.left); if (Math.abs(dy) > 3) want.add(dy > 0 ? KEYS.down : KEYS.up);
        await set(want);
      }
      if (Math.hypot(px - last[0], py - last[1]) > 1) { last = [px, py]; since = Date.now(); }
      else if (Date.now() - since > 1500) { await set(new Set()); return { ok: false, stall: [Math.round(px), Math.round(py), x, y], ms: Date.now() - t0, track }; }
      await p.waitForTimeout(30);
    }
  }
  await set(new Set()); await frames(p, 2);
  return { ok: true, stall, ms: Date.now() - t0, track };
}
// face the target with a tap shorter than one step
async function hadap(p, dir) { await p.keyboard.down(KEYS[dir]); await frames(p, 1); await p.keyboard.up(KEYS[dir]); await frames(p, 3); }

async function kunjungi(p, zone, kind, id, mode) {
  const r = await p.evaluate(([z, kind, id]) => { const o = ZDunia.zones[z][kind].find(s => s.id === id); return [o.x, o.y, o.w, o.h]; }, [zone, kind, id]);
  const plan = await p.evaluate(PLAN, [...r, mode, mode === 'masuk' ? null : (kind === 'exits' ? 'ke-' + id : id)]);
  if (!plan) return { id, ok: false, why: 'tidak ada jalan' };
  const w = await walk(p, plan.pts); if (!w.ok) return { id, ok: false, why: 'macet', stall: w.stall };
  if (mode === 'masuk') return { id, ok: true, ms: w.ms, len: plan.len };
  await hadap(p, plan.dir);
  const tgt = await p.evaluate(() => ZLok.target && ZLok.target.id);
  return { id, ok: tgt === (kind === 'exits' ? 'ke-' + id : id), tgt, ms: w.ms, len: plan.len, dir: plan.dir };
}
async function tanya(p) { await p.keyboard.press('KeyE'); await frames(p, 4); const got = await p.evaluate(() => ({ line: dialog ? String(dialog[di] || '') : '', scene: typeof ZAdegan === 'object' && ZAdegan.isOpen ? ZAdegan.id : null, sheet: !!document.querySelector('#zuSheet.on') })); if (got.scene) { await p.evaluate(() => ZAdegan.tutup()); await frames(p, 3); } if (got.sheet) { await p.evaluate(() => ZUI.sheetApi.close()); await frames(p, 3); } await closeDialog(p); return got; }

// NPC audit (all NPCs of the zone, named + crowd, at their current position): feet on walkable floor (not on a roof, not
// inside a building, not in the sea); a seated NPC only on a seat anchor measured from the painting (zone field `kursi`)
const NPC_AUDIT = () => {
  const z = currentMap, defs = ZDunia.zones[z]._npcs || [], st = ZDunia.npc[z] || [], kursi = ZDunia.zones[z].kursi || [], out = [];
  defs.forEach((n, i) => {
    const s = st[i], foot = [Math.round(s.x), Math.round(s.y)];
    // a vehicle (ZDUNIA_RUPA[rupa].kendaraan, KONTRAK_KENDARAAN.md, Wave 4) may also be on the zone's lajur (road, water),
    // the same rule as test-dunia-npc.cjs; everyone else must stand on walkable floor
    const kend = (ZDUNIA_RUPA[n.rupa] || {}).kendaraan, lajur = (ZDunia.zones[z].lajur || []).some(r => s.x >= r[0] && s.x <= r[0] + r[2] && s.y >= r[1] && s.y <= r[1] + r[3]);
    if (blocked(s.x, s.y) && !(kend && lajur)) out.push({ id: n.id + '/' + n.rupa, foot, why: kend ? 'kendaraan di luar lantai dan lajur' : 'tidak di lantai' });
    if (n.pose === 'duduk' && !kursi.some(([x, y]) => Math.hypot(x - s.x, y - s.y) <= 6)) out.push({ id: n.id + '/' + n.rupa, foot, why: 'duduk tanpa kursi' });
  });
  // plus every NPC that stood on a solid at ANY frame since the zone opened (walkers between their route points)
  for (const [id, foot] of Object.entries((window.__lacak || {}).__bad || {})) if (!out.some(o => o.id.startsWith(id + '/'))) out.push({ id, foot, why: 'pernah di atas solid' });
  return { n: defs.length, duduk: defs.filter(n => n.pose === 'duduk').length, bad: out };
};

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch(), errs = [];
  const mk = async name => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, recordVideo: { dir: OUT + 'tmp-' + name, size: { width: 1280, height: 800 } } });
    const p = await ctx.newPage(); p.ctx = ctx; p.nama = name;
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(srv.url + 'index.html?seni=review');
    await p.waitForFunction(() => typeof ZDunia !== 'undefined' && typeof ZUI === 'object' && typeof chooseTravel === 'function', null, { timeout: 30000 });
    await p.evaluate(() => localStorage.removeItem('zila-dunia-v1')); await p.waitForTimeout(600);
    return p;
  };
  const tutup = async p => { const v = p.video(); await p.ctx.close(); const f = await v.path(); fs.renameSync(f, OUT + p.nama + '.webm'); fs.rmSync(path.dirname(f), { recursive: true, force: true }); };
  const tur = async (p, zone, langkah) => {
    await p.evaluate(z => ZDunia.enter(z), zone); await settle(p, zone);
    // track every NPC's highest and lowest y from the moment the zone opens (used for the level checks)
    await p.evaluate(z => { const L = window.__lacak = {}; const f = () => { if (currentMap !== z) return; (ZDunia.zones[z]._npcs || []).forEach((n, i) => { const s = ZDunia.npc[z][i], o = L[n.id] = L[n.id] || { lo: 1e9, hi: -1e9 }; o.lo = Math.min(o.lo, Math.round(s.y)); o.hi = Math.max(o.hi, Math.round(s.y)); if (blocked(s.x, s.y) && !((ZDUNIA_RUPA[n.rupa] || {}).kendaraan && (ZDunia.zones[z].lajur || []).some(r => s.x >= r[0] && s.x <= r[0] + r[2] && s.y >= r[1] && s.y <= r[1] + r[3]))) { const b = L.__bad = L.__bad || {}; b[n.id] = b[n.id] || [Math.round(s.x), Math.round(s.y)]; } }); requestAnimationFrame(f); }; f(); }, zone);
    const log = [], said = [];
    for (const [kind, id, mode] of langkah) {
      const r = await kunjungi(p, zone, kind, id, mode); log.push(r);
      if (r.ok && kind === 'spots') { const g = await tanya(p); r.jawab = !!(g.line || g.scene); said.push(r.jawab); }
      if (!r.ok) break;
    }
    return log;
  };
  const ringkas = log => log.map(r => r.id + (r.ok ? (r.jawab === false ? ':diam' : '') : ':' + (r.why || ('target=' + r.tgt)) + (r.stall ? '@' + r.stall.join(',') : '')));
  const semua = log => log.every(r => r.ok && r.jawab !== false);

  // J1 GWK, all 15 POIs in a natural order, then the signposts
  if (!process.env.J || process.env.J.split(',').includes('1')) {
    const p = await mk('gwk');
    const log = await tur(p, 'bali-gwk', [['spots', 'loket', 'lacak']].slice(1).concat([['spots', 'loket'], ['spots', 'ukiran'], ['spots', 'suvenir'], ['spots', 'tari'], ['spots', 'kedai'], ['spots', 'meja'],
      ['spots', 'tebing'], ['spots', 'lotus'], ['spots', 'foto-lotus'], ['spots', 'amfiteater'], ['spots', 'bale'], ['spots', 'foto-indraloka'],
      ['spots', 'wisnu'], ['spots', 'foto-wisnu']]));
    // the whole Wisnu figure (crown at world y ~25 in #198) is on screen at the photo point, normal zoom, once the camera
    // has settled
    await p.waitForTimeout(1500);
    const wisnu = await p.evaluate(() => { const v = ZLok.view; // crown at y ~40, the Wisnu figure x 1640-1780, Garuda's wings x 1360-2040, podium base y ~810 (#198 painting)
      return { camX: Math.round(v.camX), camY: Math.round(v.camY), viewW: Math.round(v.viewW), viewH: Math.round(v.viewH), P: [Math.round(P.x), Math.round(P.y)],
        tampak: v.camY <= 40 && v.camY + v.viewH >= 830 && v.camX <= 1640 && v.camX + v.viewW >= 1780,
        sayapTampak: +((Math.min(2040, v.camX + v.viewW) - Math.max(1360, v.camX)) / 680).toFixed(2) }; });
    await p.screenshot({ path: OUT + 'gwk-plaza-wisnu.jpg', quality: 82, type: 'jpeg' });
    log.push(...await (async () => { const more = []; for (const id of ['garuda']) { const r = await kunjungi(p, 'bali-gwk', 'spots', id); if (r.ok) { const g = await tanya(p); r.jawab = !!(g.line || g.scene); } more.push(r); if (!r.ok) break; } return more; })());
    const turun = [];
    for (const id of ['kuta', 'uluwatu', 'pandawa']) { const r = await kunjungi(p, 'bali-gwk', 'exits', id); turun.push(r); if (!r.ok) break; }
    await p.screenshot({ path: OUT + 'gwk-papan-arah.jpg', quality: 82, type: 'jpeg' });
    // NPCs on the upper level: the guard's route climbs from the landing in front of the stage to the Lotus Pond
    const naik = await p.evaluate(() => window.__lacak.satpam);
    const audit = await p.evaluate(NPC_AUDIT);
    ok('J1 GWK: 15 POI + papan arah dengan kontrol pemain, NPC sampai lantai atas', semua(log) && log.length === 15 && turun.every(r => r.ok) && naik.lo < 1480 && naik.hi > 2050 && wisnu.tampak && !audit.bad.length,
      { poi: ringkas(log), papan: ringkas(turun), detik: Math.round(log.concat(turun).reduce((a, r) => a + (r.ms || 0), 0) / 1000), satpamY: naik, wisnu, audit });
    await tutup(p);
  }
  // J2 Malioboro: every POI, the painted bench (seated pose), the market door both ways on foot
  if (!process.env.J || process.env.J.split(',').includes('2')) {
    const p = await mk('malioboro');
    const log = await tur(p, 'jogja-malioboro', [['spots', 'tugu'], ['spots', 'teras'], ['spots', 'andong'], ['spots', 'angkringan'], ['spots', 'bangku']]);
    const duduk = await p.evaluate(() => ({ siap: typeof ZDuduk === 'object' && ZDuduk.siap('down'), di: typeof ZDuduk === 'object' && ZDuduk.di(), P: [Math.round(P.x), Math.round(P.y)] }));
    await p.screenshot({ path: OUT + 'malioboro-bangku.jpg', quality: 82, type: 'jpeg' });
    const sisa = []; for (const id of ['vredeburg', 'titiknol']) { const r = await kunjungi(p, 'jogja-malioboro', 'spots', id); if (r.ok) { const g = await tanya(p); r.jawab = !!(g.line || g.scene); } sisa.push(r); if (!r.ok) break; }
    const berdiri = await p.evaluate(() => typeof ZDuduk === 'object' && !ZDuduk.di());
    // the market door: walk up to it, E, then walk back out of the market on foot
    const pintu = await kunjungi(p, 'jogja-malioboro', 'exits', 'pasar'); if (pintu.ok) { await p.keyboard.press('KeyE'); await settle(p, 'jogja-beringharjo'); }
    await p.waitForTimeout(1000);
    const keluar = pintu.ok ? await kunjungi(p, 'jogja-beringharjo', 'exits', 'keluar', 'masuk') : { ok: false };
    if (keluar.ok) await settle(p, 'jogja-malioboro');
    const balik = await p.evaluate(() => ({ map: currentMap, P: [Math.round(P.x), Math.round(P.y)] }));
    const audit = await p.evaluate(NPC_AUDIT);
    ok('J2 Malioboro: semua POI, duduk di bangku, pintu pasar dua arah dengan kontrol pemain', semua(log) && semua(sisa) && sisa.length === 2 && duduk.siap && duduk.di && berdiri && pintu.ok && keluar.ok && balik.map === 'jogja-malioboro' && !audit.bad.length,
      { poi: ringkas(log.concat(sisa)), duduk, berdiri, pintu: pintu.ok, keluar: keluar.ok, balik, audit });
    await tutup(p);
  }
  // J3 Iboih: every POI on foot, NPC audit over the whole visit (roofs, buildings, seats)
  if (!process.env.J || process.env.J.split(',').includes('3')) {
    const p = await mk('iboih');
    const log = await tur(p, 'sabang-iboih', [['spots', 'kedai'], ['spots', 'snorkel'], ['spots', 'pantai'], ['spots', 'rujak'], ['spots', 'ayunan'], ['spots', 'lereng'], ['spots', 'homestay']]);
    const audit = await p.evaluate(NPC_AUDIT);
    await p.screenshot({ path: OUT + 'iboih-homestay.jpg', quality: 82, type: 'jpeg' });
    // the renderer view of the #199 review screenshot (jetty + kiosks), with every NPC in place
    await kunjungi(p, 'sabang-iboih', 'spots', 'snorkel'); await p.waitForTimeout(2500);
    await p.screenshot({ path: OUT + 'iboih-dermaga.jpg', quality: 82, type: 'jpeg' });
    const audit2 = await p.evaluate(NPC_AUDIT);
    ok('J3 Iboih: 7 POI dengan kontrol pemain; tidak ada NPC di atap, di dalam bangunan atau duduk tanpa kursi', semua(log) && log.length === 7 && !audit.bad.length && !audit2.bad.length,
      { poi: ringkas(log), audit, audit2: audit2.bad });
    await tutup(p);
  }
  // J4 Penanjakan: up the stairs from the jeep park, through the west opening to the warung, through the east opening to
  // the terrace bench (seated pose), up to the deck; an NPC walks through the openings
  if (!process.env.J || process.env.J.split(',').includes('4')) {
    const p = await mk('penanjakan');
    const log = await tur(p, 'bromo-penanjakan', [['spots', 'tangga'], ['spots', 'warung'], ['spots', 'bangku-teras']]);
    // her Bromo outfit (maroon jacket) has no seated pose (#124 has original / blue only): she must then rest STANDING at
    // the bench (no seat active, no borrowed pose) and the verb says 'Istirahat'; with a pose she must sit
    const duduk = await p.evaluate(() => { const siap = typeof ZDuduk === 'object' && ZDuduk.siap('down'), o = ZLok.defs[currentMap].spots.find(s => s.id === 'bangku-teras');
      return { outfit: ZSeni.outfit(), siap, di: typeof ZDuduk === 'object' && ZDuduk.di(), aktif: !!(typeof ZDuduk === 'object' && ZDuduk.aktif), verb: typeof o.verb === 'function' ? o.verb(o) : o.verb, P: [Math.round(P.x), Math.round(P.y)] }; });
    duduk.ok = duduk.siap ? duduk.di && duduk.verb === 'Duduk' : !duduk.aktif && duduk.verb === 'Istirahat';
    await p.screenshot({ path: OUT + 'penanjakan-bangku-teras.jpg', quality: 82, type: 'jpeg' });
    const atas = []; for (const id of ['bangku', 'sunrise', 'foto']) { const r = await kunjungi(p, 'bromo-penanjakan', 'spots', id); if (r.ok) { const g = await tanya(p); r.jawab = !!(g.line || g.scene); } atas.push(r); if (!r.ok) break; }
    // an NPC on the terraces: one of the crowd walks between the two openings (x < 857 and x > 1148 at y 1190-1336)
    const npc = await p.evaluate(() => { const z = ZDunia.zones['bromo-penanjakan'], i = z._npcs.findIndex(n => n.ambien && n.route && n.route.length > 1 && n.route.every(([, y]) => y > 1180 && y < 1340));
      return i < 0 ? null : { route: z._npcs[i].route, barat: z._npcs[i].route.some(([x]) => x < 905), timur: z._npcs[i].route.some(([x]) => x > 1100) }; });
    const audit = await p.evaluate(NPC_AUDIT);
    ok('J4 Penanjakan: celah balustrade ke warung dan bangku teras dengan kontrol pemain, NPC lewat celah', semua(log) && log.length === 3 && duduk.ok && semua(atas) && atas.length === 3 && npc && (npc.barat || npc.timur) && !audit.bad.length,
      { poi: ringkas(log.concat(atas)), duduk, npc, audit });
    await tutup(p);
  }
  console.log(results.filter(Boolean).length + '/' + results.length + ' passed');
  fs.writeFileSync(OUT + 'hasil-jalan.json', JSON.stringify({ rep, errs }, null, 1));
  await browser.close(); srv.close(); process.exit(results.every(Boolean) && !errs.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
