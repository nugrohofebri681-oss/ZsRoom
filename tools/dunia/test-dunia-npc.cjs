#!/usr/bin/env node
// Sprint 2 regional NPC & living world (#183): node tools/dunia/test-dunia-npc.cjs. Evidence: docs/sprint2/bukti/npc/
// N1 population per zone (named + ambient) inside the #183 proposal, deterministic (same crowd after reload)
// N2 every route point and segment on walkable floor; no stop on an exit (60 u), entry (90 u) or interaction spot (40 u)
// N3 no identical rupa side by side (ambient stops within 160 u)
// N4 real sprite frames with a fixture atlas installed by pasang_npc.py: walk row = direction of travel, walk cols while
//    moving, idle cols while paused, faces Zila when talked to and resumes the route afterwards; feet on the pivot
// N5 y-sort: an NPC behind a building is hidden by it, in front it covers it
// N6 culling + lazy loading: off-screen NPCs are not drawn, atlases load on entering and are released on leaving
// N7 player mode without art: no placeholder shapes, ambient hidden, named NPCs stand still on the legacy sheet
// N8 no duplicated NPCs after travel and reload
// N9 A05 4x CPU with every NPC animated from the fixture atlas (GWK 20, Malioboro 24): frame median < 34 ms
// N10 pasang_npc.py --cek (format v1.1) rejects an atlas whose feet are off the pivot or whose head/hat is clipped by the cell
// N14 density with the real Wave 1 atlases (Malioboro), A05 4x CPU frame interval, NPC layer cost and copy memory
// N13 repeated travel GWK <-> room <-> Mixue with real atlases: runtime copies released, no growth
// N12 real Codex pilot atlases (#184): distance-locked walk, activity pose, faces Zila, side-by-side evidence, A05
// N11 no page errors / failed requests
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/sprint2/bukti/npc/'); fs.mkdirSync(OUT, { recursive: true });
const FIX = path.join(ROOT, 'tmp-uji-npc');
const results = [], rep = {}; const ok = (name, pass, info) => { results.push(!!pass); rep[name] = { pass: !!pass, info }; console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 700) : '')); };
const frames = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const settle = (p, z) => p.waitForFunction(z => currentMap === z && !document.querySelector('.zdFade'), z, { timeout: 8000 }).then(() => frames(p, 4));
const ZONES = ['bali-gwk', 'jogja-malioboro', 'jogja-beringharjo', 'sabang-iboih', 'bromo-penanjakan', 'bromo-cemoro-lawang',
  'bali-sanur', 'bali-uluwatu', 'bali-pandawa', 'jogja-keraton', 'jogja-prambanan', 'sabang-rubiah', 'sabang-km0', 'bromo-lautan-pasir',
  'bali-ubud', 'bali-tegallalang', 'bali-kuta', 'jogja-kotagede', 'jogja-merapi', 'bromo-savana', 'sabang-balohan', 'sabang-kota',
  'bali-tanah-lot', 'bali-bedugul', 'jogja-parangtritis', 'jogja-borobudur', 'sabang-anoi-itam', 'sabang-gua-sarang', 'bromo-kawah'];
const TARGET = { 'bali-gwk': [16, 24], 'jogja-malioboro': [22, 32], 'jogja-beringharjo': [12, 18], 'sabang-iboih': [10, 16], 'bromo-penanjakan': [10, 16], 'bromo-cemoro-lawang': [10, 16],
  'bali-sanur': [9, 16], 'bali-uluwatu': [14, 20], 'bali-pandawa': [8, 14], 'jogja-keraton': [10, 16], 'jogja-prambanan': [10, 16], 'sabang-rubiah': [7, 13], 'sabang-km0': [6, 12], 'bromo-lautan-pasir': [7, 13],
  'bali-ubud': [8, 14], 'bali-tegallalang': [6, 11], 'bali-kuta': [10, 16], 'jogja-kotagede': [8, 13], 'jogja-merapi': [5, 10], 'bromo-savana': [6, 11], 'sabang-balohan': [7, 12], 'sabang-kota': [8, 13],
  'bali-tanah-lot': [7, 13], 'bali-bedugul': [7, 13], 'jogja-parangtritis': [5, 10], 'jogja-borobudur': [6, 12], 'sabang-anoi-itam': [5, 10], 'sabang-gua-sarang': [4, 9], 'bromo-kawah': [5, 10] };
const ROWS = { down: [220, 60, 60], left: [60, 200, 60], right: [60, 90, 230], up: [230, 210, 40], pose: [200, 60, 200] };

function fixtureAtlas(rupa, bad) {
  // format v1.1 like Codex's packages: 256×256 cells, foot pivot (128,224), 2 px/u; rows 0-3 = down/left/right/up with
  // col 0 idle and cols 1-4 walk, row 4 = poses (kerja 4 frames, duduk 2). Row colour = direction (pose magenta), a dark
  // foot bar on the pivot line. bad: 'kaki' = feet 20 px below the pivot, 'tinggi' = a 112 u figure that hits the top.
  const d = path.join(FIX, 'art', rupa); fs.mkdirSync(d, { recursive: true });
  const tinggi = bad === 'tinggi' ? 112 : 95;
  const py = `
from PIL import Image, ImageDraw
im = Image.new('RGBA', (1280, 256*5), (0,0,0,0)); g = ImageDraw.Draw(im)
rows = ${JSON.stringify(Object.values(ROWS))}
for r in range(5):
  for c in range(5):
    x0, y0 = c*256, r*256; h = ${tinggi * 2}; foot = 225 + (${bad === 'kaki' ? 20 : 0})
    g.rectangle([x0+98, y0+max(0, foot-h), x0+158, y0+foot-9], fill=tuple(rows[r])+(255,))
    g.rectangle([x0+108, y0+foot-8, x0+148, y0+foot-1], fill=(20,20,20,255))
    g.rectangle([x0+100+c*8, y0+max(0, foot-h)+10, x0+106+c*8, y0+max(0, foot-h)+16], fill=(255,255,255,255))
im.save('${d}/master-atlas.png')`;
  execFileSync('python3', ['-c', py]);
  const dir4 = f => Object.fromEntries(['down', 'left', 'right', 'up'].map((k, r) => [k, f(r)]));
  fs.writeFileSync(path.join(d, 'seni.json'), JSON.stringify({ npcId: rupa, frame: [256, 256], pivotKaki: [128, 224], pixelPerUnit: 2, tinggiTargetU: tinggi,
    layout: { idle: dir4(r => [r, 0]), walk: dir4(r => [1, 2, 3, 4].map(c => [r, c])), kerja: { down: [[4, 0], [4, 1], [4, 2], [4, 3]] }, duduk: dir4(() => [[4, 0], [4, 1]]) } }));
  return d;
}

(async () => {
  fs.rmSync(FIX, { recursive: true, force: true });
  const rupas = Object.keys(eval(fs.readFileSync(path.join(ROOT, 'dunia/data/npc-wave1.js'), 'utf8') + ';ZDUNIA_RUPA'));
  // N10 + install every rupa from the fixture atlas into tmp (the real assets/ and seni-npc.js stay untouched)
  const cekRc = d => { try { execFileSync('python3', [path.join(ROOT, 'tools/dunia/pasang_npc.py'), '--cek', d], { stdio: 'pipe' }); return 0; } catch (e) { return e.status; } };
  const rc = cekRc(fixtureAtlas('uji-kaki', 'kaki')), rcTinggi = cekRc(fixtureAtlas('uji-tinggi', 'tinggi'));
  const dirs = rupas.map(r => fixtureAtlas(r));
  execFileSync('python3', [path.join(ROOT, 'tools/dunia/pasang_npc.py'), ...dirs, '--keluar', path.join(FIX, 'assets'), '--data', path.join(FIX, 'seni-npc.js')]);
  const fixSeni = JSON.parse(/ZDUNIA_NPC_SENI = (\{[\s\S]*\});/.exec(fs.readFileSync(path.join(FIX, 'seni-npc.js'), 'utf8'))[1]);
  ok('N10 pasang_npc.py (format v1.1): atlas sah terpasang; kaki di luar pivot dan kepala/topi terpotong sel ditolak',
    rc === 1 && rcTinggi === 1 && Object.keys(fixSeni).length === rupas.length, { cekKaki: rc, cekTinggi: rcTinggi, terpasang: Object.keys(fixSeni).length });

  const srv = await serve(ROOT), browser = await chromium.launch(), errs = [];
  const mk = async (q, vp, mobile) => {
    const ctx = await browser.newContext({ viewport: vp || { width: 1280, height: 800 }, isMobile: !!mobile, hasTouch: !!mobile }), p = await ctx.newPage(); p.ctx = ctx;
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(srv.url + 'index.html' + q);
    await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia.on && typeof chooseTravel === 'function', null, { timeout: 30000 }); await p.waitForTimeout(600);
    return p;
  };
  const enter = async (p, z, at) => { await p.evaluate(([z, at]) => ZDunia.enter(z, at), [z, at || null]); await settle(p, z); };
  const pasang = p => p.evaluate(s => Object.assign(ZDUNIA_NPC_SENI, s), Object.fromEntries(Object.entries(fixSeni).map(([k, v]) => [k, { ...v, src: 'tmp-uji-npc/assets/' + k + '.webp' }])));
  const p = await mk('?seni=review');

  // N1-N3 data checks in the live game
  const data = await p.evaluate(ZONES => {
    const out = {};
    for (const id of ZONES) {
      const z = ZDunia.zones[id], list = z._npcs;
      const inR = (r, x, y, m) => x > r[0] - m && x < r[0] + r[2] + m && y > r[1] - m && y < r[1] + r[3] + m;
      const solid = (z.solids || []).concat((z.props || []).filter(q => !q.tembus).map(q => [q.x, q.y, q.w, q.h]));
      const lajur = (x, y) => (z.lajur || []).some(r => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]);   // vehicle lanes (road, water)
      const floor = (x, y) => (z.walk || []).some(r => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) && !solid.some(s => x + 15 > s[0] && x - 15 < s[0] + s[2] && y + 3 > s[1] && y - 14 < s[1] + s[3]);
      const bad = [];
      for (const n of list) {
        const behindCounter = n.pose === 'kerja' && n.diam;     // sellers stand behind their counter (inside the footprint)
        const kend = ((ZDUNIA_RUPA[n.rupa] || {}).kendaraan), lantai = (x, y) => floor(x, y) || (kend && lajur(x, y));
        n.route.forEach((q, i) => {
          if (!behindCounter && !lantai(q[0], q[1])) bad.push(n.id + ' titik ' + i + ' bukan lantai ' + q);
          if ((z.exits || []).some(e => inR([e.x, e.y, e.w, e.h], q[0], q[1], 60))) bad.push(n.id + ' berhenti di exit ' + q);
          if (Object.values(z.entries || {}).some(e => Math.hypot(e.x - q[0], e.y - q[1]) < 90)) bad.push(n.id + ' berhenti di pintu masuk ' + q);
          if ((z.spots || []).some(s => inR([s.x, s.y, s.w, s.h], q[0], q[1], 40)) && n.ambien) bad.push(n.id + ' berhenti di titik interaksi ' + q);
          if (i) { const a = n.route[i - 1], k = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 20); for (let j = 1; j < k; j++) { const x = a[0] + (q[0] - a[0]) * j / k, y = a[1] + (q[1] - a[1]) * j / k; if (!lantai(x, y)) { bad.push(n.id + ' segmen ' + i + ' menembus ' + [Math.round(x), Math.round(y)]); break; } } }
        });
      }
      const amb = list.filter(n => n.ambien), twins = [];
      for (let i = 0; i < amb.length; i++) for (let j = i + 1; j < amb.length; j++) {
        const a = amb[i].route[0], b = amb[j].route[0]; if (amb[i].rupa === amb[j].rupa && Math.hypot(a[0] - b[0], a[1] - b[1]) < 160) twins.push(amb[i].id + '=' + amb[j].id);
      }
      const kendaraan = list.filter(n => (ZDUNIA_RUPA[n.rupa] || {}).kendaraan).length;   // vehicles are not population
      out[id] = { named: list.filter(n => !n.ambien).length, ambient: amb.length - kendaraan, kendaraan, total: list.length - kendaraan, bad, twins, sig: JSON.stringify(list.map(n => [n.rupa, n.route])).length + ':' + list.map(n => n.route.flat().join(',')).join('|').slice(0, 80) };
    }
    return out;
  }, ZONES);
  const pop = Object.fromEntries(ZONES.map(z => [z, data[z].named + '+' + data[z].ambient + '=' + data[z].total + (data[z].kendaraan ? ' +' + data[z].kendaraan + ' kendaraan' : '')]));
  const p2 = await mk('?seni=review'); const sig2 = await p2.evaluate(ZONES => ZONES.map(id => { const l = ZDunia.zones[id]._npcs; return JSON.stringify(l.map(n => [n.rupa, n.route])).length + ':' + l.map(n => n.route.flat().join(',')).join('|').slice(0, 80); }), ZONES); await p2.ctx.close();
  ok('N1 populasi per zona sesuai usulan #183 dan sama setelah reload', ZONES.every((z, i) => data[z].total >= TARGET[z][0] && data[z].total <= TARGET[z][1] && sig2[i] === data[z].sig), pop);
  const bad = ZONES.flatMap(z => data[z].bad.map(b => z + ': ' + b));
  ok('N2 rute di lantai sah; tidak berhenti di exit, pintu masuk, atau titik interaksi', !bad.length, bad.slice(0, 8));
  const twins = ZONES.flatMap(z => data[z].twins.map(b => z + ': ' + b));
  ok('N3 tidak ada NPC kembar berdampingan', !twins.length, twins.slice(0, 6));

  // N4 sprite playback (fixture atlas)
  await pasang(p); await enter(p, 'bali-gwk', { x: 2500, y: 1300, dir: 'left' }); await p.waitForTimeout(500);
  const wi = await p.evaluate(() => ZDunia.zones['bali-gwk']._npcs.findIndex(n => n.id === 'wisatawan'));
  const walkObs = await p.evaluate(async wi => {
    const s = ZDunia.npc['bali-gwk'][wi], seen = []; s.x = 2100; s.y = 1440; s.i = 2; s.dir = 1; s.wait = 0; for (let k = 0; k < 90; k++) { await new Promise(r => requestAnimationFrame(r)); if (s.tampak) seen.push([s.jalan, s.arah, s.frame, s.wait > 0]); } return seen;
  }, wi);
  const ROWI = { down: 0, left: 1, right: 2, up: 3 };
  const walking = walkObs.filter(o => o[0] && o[2]), still = walkObs.filter(o => !o[0] && o[2]);
  const walkOk = walking.length > 5 && walking.every(o => +o[2].split(':')[0] === ROWI[o[1]] && +o[2].split(':')[1] >= 1);
  const walkCols = [...new Set(walking.map(o => o[2].split(':')[1]))];
  // talk: put the tourist next to Zila, talk, she faces Zila (row), stays, then resumes
  const talk = await p.evaluate(async wi => {
    const s = ZDunia.npc['bali-gwk'][wi]; s.x = P.x + 70; s.y = P.y; s.wait = 0; P.dir = 'right';
    for (let k = 0; k < 3; k++) await new Promise(r => requestAnimationFrame(r));
    const spot = ZLok.defs['bali-gwk'].spots.find(q => q.id === 'npc-wisatawan'); spot.act(); const x0 = s.x;
    for (let k = 0; k < 20; k++) await new Promise(r => requestAnimationFrame(r));
    const during = { frame: s.frame, hadap: s.hadapKe, moved: Math.abs(s.x - x0) };
    ZLok.closeDialog ? ZLok.closeDialog() : 0; s.wait = 0.05;
    for (let k = 0; k < 40; k++) await new Promise(r => requestAnimationFrame(r));
    return { during, after: { jalan: s.jalan, hadap: s.hadapKe, moved: Math.abs(s.x - x0) > 1 } };
  }, wi);
  await p.evaluate(() => { const d = document.querySelector('#zlDialog,.zlDialog'); if (d) d.click(); });
  // feet on the pivot: dark foot bar right above the NPC's (x, y)
  const foot = await p.evaluate(async wi => {
    const s = ZDunia.npc['bali-gwk'][wi]; s.x = P.x - 160; s.y = P.y + 140; s.wait = 99; s.hadapKe = null;   // in front of the painted lotus fence (occluder base 1410)
    for (let k = 0; k < 3; k++) await new Promise(r => requestAnimationFrame(r));
    const v = ZLok.view, sx = C.width / v.viewW, at = (x, y) => [...X.getImageData(Math.round((x - v.camX) * sx), Math.round((y - v.camY) * sx), 1, 1).data].slice(0, 3);
    return { bar: at(s.x, s.y - 1.5), body: at(s.x, s.y - 60), frame: s.frame };
  }, wi);
  await p.screenshot({ path: OUT + 'gwk-npc-fixture.png' });
  const dark = c => c.every(v => v < 60);
  ok('N4 frame sprite nyata: baris = arah jalan, kolom jalan saat bergerak, menghadap Zila saat diajak bicara lalu lanjut; kaki di pivot',
    walkOk && walkCols.length >= 3 && still.every(o => +o[2].split(':')[1] === 0) && talk.during.hadap === 'left' && talk.during.frame && +talk.during.frame.split(':')[0] === 1 && talk.during.moved < 1 && talk.after.moved && dark(foot.bar),
    { walking: walking.length, walkCols, idle: still.length, talk, foot });

  // N5 y-sort against a painted building: the 'Kain & ukiran' kiosk occluder of the GWK master (#188, base y 2767,
  // opaque at x 905 from y 2495 to 2768)
  const ys = await p.evaluate(async () => {
    const z = ZDunia.zones['bali-gwk'], list = z._npcs, i = list.findIndex(n => n.id === 'pedagang'), s = ZDunia.npc['bali-gwk'][i];
    P.x = 1200; P.y = 2700; for (let k = 0; k < 30; k++) await new Promise(r => requestAnimationFrame(r));
    const v = ZLok.view, sx = C.width / v.viewW, at = (x, y) => [...X.getImageData(Math.round((x - v.camX) * sx), Math.round((y - v.camY) * sx), 1, 1).data].slice(0, 3);
    s.x = 905; s.y = 2700; s.wait = 99; await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r));
    const behind = at(905, 2700 - 60);
    s.x = 905; s.y = 2800; await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r));
    return { behind, front: at(905, 2800 - 60) };
  });
  const isFix = c => Object.values(ROWS).some(r => r.every((v, i) => Math.abs(v - c[i]) < 12));   // a fixture atlas colour (the seller plays her 'kerja' pose)
  ok('N5 y-sort: di belakang toko tertutup bangunan, di depan menutupinya', !isFix(ys.behind) && isFix(ys.front), ys);

  // N6 culling + lazy load / release
  const rupaZona = await p.evaluate(() => new Set(ZDunia.zones['bali-gwk']._npcs.map(n => n.rupa)).size);
  const cull = await p.evaluate(() => { const l = ZDunia.npc['bali-gwk']; return { drawn: l.filter(s => s.tampak).length, total: l.length }; });
  const loaded = await p.evaluate(() => ZDunia.npcAset().length);
  await p.evaluate(() => dsSwitch('room')); await p.waitForFunction(() => currentMap === 'room'); await frames(p, 4);
  const released = await p.evaluate(() => ZDunia.npcAset().length);
  const reqs = await p.evaluate(() => performance.getEntriesByType('resource').filter(r => /tmp-uji-npc\/assets/.test(r.name)).map(r => r.name.split('/').pop()));
  ok('N6 culling: hanya NPC di layar yang digambar; atlas dimuat saat masuk zona dan dilepas saat keluar', cull.drawn > 0 && cull.drawn < cull.total && loaded === rupaZona && released === 0,
    { ...cull, atlasDimuat: loaded, rupaZona, setelahKeluar: released, permintaan: reqs.length });

  // N8 no duplicates after travel + reload
  await enter(p, 'jogja-malioboro'); await enter(p, 'bali-gwk', { x: 1700, y: 2600, dir: 'up' });
  const after = await p.evaluate(() => ({ gwk: ZDunia.npc['bali-gwk'].length, list: ZDunia.zones['bali-gwk']._npcs.length, ids: new Set(ZDunia.zones['bali-gwk']._npcs.map(n => n.id)).size }));
  await p.evaluate(() => { ZDunia.save && 0; }); await p.waitForTimeout(3300);
  await p.reload(); await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia.on, null, { timeout: 30000 }); await p.waitForTimeout(500);
  await p.evaluate(() => { const pos = ZDunia.save.pos; ZDunia.enter(pos.z, { x: pos.x, y: pos.y, dir: pos.dir }); }); await settle(p, 'bali-gwk');
  const re = await p.evaluate(() => ({ gwk: ZDunia.npc['bali-gwk'].length, list: ZDunia.zones['bali-gwk']._npcs.length }));
  ok('N8 tidak ada NPC ganda setelah pindah zona dan reload', after.gwk === data['bali-gwk'].total && after.list === after.gwk && after.ids === after.gwk && re.gwk === after.gwk, { after, reload: re });
  await p.ctx.close();

  // N7 player mode, no art: no placeholder shapes, ambient hidden, named NPCs still on the legacy sheet
  const q = await mk('?dunia=1');
  await enter(q, 'bali-gwk', { x: 1700, y: 2600, dir: 'up' });
  const pm = await q.evaluate(async () => {
    let rr = 0, legacy = 0; const R0 = CanvasRenderingContext2D.prototype.roundRect, L0 = window.dsDrawNPC;
    CanvasRenderingContext2D.prototype.roundRect = function () { rr++; return R0.apply(this, arguments); };
    window.dsDrawNPC = function () { legacy++; return L0.apply(this, arguments); };
    const pos0 = ZDunia.npc['bali-gwk'].map(s => s.x + ',' + s.y).join(';');
    for (let k = 0; k < 60; k++) await new Promise(r => requestAnimationFrame(r));
    CanvasRenderingContext2D.prototype.roundRect = R0; window.dsDrawNPC = L0;
    return { mode: ZSeni.mode, placeholder: rr, legacy, still: pos0 === ZDunia.npc['bali-gwk'].map(s => s.x + ',' + s.y).join(';'), frames: ZDunia.npc['bali-gwk'].filter(s => s.frame).length };
  });
  await q.screenshot({ path: OUT + 'gwk-pemain-legacy.png' }); await q.ctx.close();
  ok('N7 mode pemain tanpa seni: tanpa bentuk placeholder, NPC bernama diam dengan sprite lama, kerumunan tidak tampil', pm.mode === 'pemain' && pm.placeholder === 0 && pm.legacy > 0 && pm.still && pm.frames === 0, pm);

  // N12 the real GWK pilot atlases from Codex (#184, installed in assets/npc, review mode): frames from the art,
  // walk frames locked to distance (one frame per measured langkah), the seller plays her activity pose, talking
  // turns the guide to Zila, all four side by side with Zila for the owner (desktop + A05 portrait), A05 4x CPU
  const PILOT = { pemandu: 'bali-pemandu', pedagang: 'bali-pedagang', wisatawan: 'wisatawan-a', satpam: 'petugas' };
  const real = {};
  for (const [nm, vp, mobile] of [['desktop', { width: 1280, height: 800 }], ['a05-portrait', { width: 412, height: 915 }, 1], ['a05-landscape', { width: 915, height: 412 }, 1]]) {
    const r = await mk('?seni=review', vp, mobile); await enter(r, 'bali-gwk', { x: 1700, y: 2660, dir: 'down' }); await r.waitForTimeout(400);
    const o = await r.evaluate(async PILOT => {
      const z = ZDunia.zones['bali-gwk'], list = z._npcs, st = ZDunia.npc['bali-gwk'], idx = id => list.findIndex(n => n.id === id);
      const raf = () => new Promise(res => requestAnimationFrame(res));
      await new Promise(res => { const t = setInterval(() => { if (Object.values(PILOT).every(r => ZDunia.npcAset().includes(r))) { clearInterval(t); res(); } }, 50); });
      await new Promise(res => setTimeout(res, 600));
      const seat = { satpam: [1490, 2570, 'down'], pedagang: [1590, 2575, 'down'], pemandu: [1810, 2570, 'down'], wisatawan: [1910, 2575, 'down'] };
      for (const [id, [x, y, d]] of Object.entries(seat)) { const s = st[idx(id)]; s.x = x; s.y = y; s.wait = 99; s.arah = d; s.hadapKe = null; }
      for (let k = 0; k < 6; k++) await raf();
      const drawn = Object.fromEntries(Object.keys(seat).map(id => [id, st[idx(id)].frame]));
      const meta = ZDUNIA_NPC_SENI;
      // distance-locked walk: guide walks 330 u to the right, count frame changes
      const gi = idx('pemandu'), g = st[gi], n = list[gi]; const sv = n.route; n.route = [[g.x, g.y], [g.x + 330, g.y]]; g.i = 1; g.dir = 1; g.wait = 0; g.jarak = 0;
      const seen = []; for (let k = 0; k < 600 && g.jalan !== false || k < 3; k++) { await raf(); if (g.frame) seen.push([+g.jarak.toFixed(1), g.frame]); if (k > 3 && !g.jalan) break; }
      n.route = sv; const changes = seen.filter((q, i) => i && q[1] !== seen[i - 1][1]).length, dist = seen.length ? seen[seen.length - 1][0] : 0;
      // talk: Zila stands left of the guide, the guide turns left
      g.x = P.x + 80; g.y = P.y; g.wait = 0; for (let k = 0; k < 2; k++) await raf();
      ZLok.defs['bali-gwk'].spots.find(q => q.id === 'npc-pemandu').act(); for (let k = 0; k < 6; k++) await raf();
      const talk = { hadap: g.hadapKe, frame: g.frame, idleLeft: JSON.stringify(meta['bali-pemandu'].idle.left) };
      ZLok.closeDialog ? ZLok.closeDialog() : 0;
      const seller = st[idx('pedagang')]; const sf = new Set(); for (let k = 0; k < 90; k++) { await raf(); sf.add(seller.frame); }
      return { drawn, langkah: meta['bali-pemandu'].langkah, changes, dist, perFrame: changes ? +(dist / changes).toFixed(1) : 0, talk, sellerFrames: [...sf], loaded: ZDunia.npcAset() };
    }, PILOT);
    for (let k = 0; k < 6 && await r.evaluate(() => ZDialog.kind === 'say'); k++) await r.evaluate(() => interact());   // read the guide's lines to the end
    await r.evaluate(async () => { const st = ZDunia.npc['bali-gwk'], list = ZDunia.zones['bali-gwk']._npcs, i = list.findIndex(n => n.id === 'pemandu'); st[i].x = 1810; st[i].y = 2570; P.x = 1700; P.y = 2580; P.dir = 'down'; st[i].wait = 99; st[i].hadapKe = null; st[i].arah = 'down'; for (let k = 0; k < 4; k++) await new Promise(res => requestAnimationFrame(res)); });
    await r.waitForTimeout(500); await r.screenshot({ path: OUT + 'pilot-gwk-' + nm + '.png' });
    if (nm === 'a05-landscape') {
      const cdp = await r.ctx.newCDPSession(r); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await r.evaluate(() => { keys.ArrowUp = true; });
      const fr = await r.evaluate(() => new Promise(res => { const t = []; let l = performance.now(); const f = n => { t.push(n - l); l = n; t.length < 150 ? requestAnimationFrame(f) : res(t); }; requestAnimationFrame(f); }));
      await r.evaluate(() => { keys.ArrowUp = false; }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const srt = fr.slice(10).sort((a, b) => a - b); o.perf = { median: +srt[srt.length >> 1].toFixed(1), p95: +srt[Math.floor(srt.length * 0.95)].toFixed(1) };
    }
    real[nm] = o; await r.ctx.close();
  }
  const d0 = real.desktop;
  ok('N12 pilot GWK nyata (#184): 4 atlas dari seni Codex, jalan terkunci jarak (1 frame per langkah terukur), pose kerja pedagang, pemandu menghadap Zila, A05 4x CPU < 34 ms',
    Object.values(real).every(o => Object.values(o.drawn).every(Boolean) && Object.values(PILOT).every(r => o.loaded.includes(r))) &&
    Math.abs(d0.perFrame - d0.langkah) < 1.5 && d0.changes >= 20 && d0.talk.hadap === 'left' && d0.talk.idleLeft.includes('[' + d0.talk.frame.replace(':', ',') + ']') &&
    d0.sellerFrames.length >= 3 && d0.sellerFrames.every(f => f && f.startsWith(JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/npc/bali-pedagang.json'))).pose.kerja.down[0][0] + ':')) && real['a05-landscape'].perf.median < 34, real);

  // N14 density with the REAL Wave 1 atlases (#186 #194 #195 #196, one file per rupa, nothing shared): Malioboro, 22
  // NPCs, A05 landscape, 4x CPU. One runtime copy per atlas file; NPCs drawn with real frames; frame interval median
  // < 34 ms (the N9 budget). The cost of the NPC layer alone is measured with the canvas flushed every frame (with a
  // painted zone a plain update+render timer also counts the deferred raster of the painting): reported, per NPC.
  {
    const r = await mk('?seni=review', { width: 915, height: 412 }, 1);
    await enter(r, 'jogja-malioboro', { x: 700, y: 2300, dir: 'down' });
    const n = await r.evaluate(() => new Set(ZDunia.zones['jogja-malioboro']._npcs.map(n => (ZDUNIA_NPC_SENI[n.rupa] || {}).src).filter(Boolean)).size);
    await r.waitForFunction(n => ZNpc.cache().length >= n, n, { timeout: 30000 }).catch(() => {});
    await frames(r, 10);
    const cdp = await r.ctx.newCDPSession(r); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const fi = await r.evaluate(() => new Promise(res => { const t = []; let l = performance.now(); const f = n => { t.push(n - l); l = n; t.length < 160 ? requestAnimationFrame(f) : res(t); }; requestAnimationFrame(f); }));
    const d = await r.evaluate(() => {
      const st = ZDunia.npc['jogja-malioboro'];
      const run = () => { const t = []; for (let i = 0; i < 60; i++) { const a = performance.now(); update(1 / 60); render(); X.getImageData(0, 0, 1, 1); t.push(performance.now() - a); } t.sort((a, b) => a - b); return t[30]; };
      run(); const dengan = run(), tampak = st.filter(s => s.tampak && s.frame).length;
      st.forEach(s => { s.sembunyi = true; }); const tanpa = run(); st.forEach(s => { s.sembunyi = false; });
      return { npc: st.length, digambar: tampak, salinan: ZNpc.cache().length, mb: +(ZNpc.cache().reduce((a, b) => a + b, 0) / 1048576).toFixed(1),
        frameDenganNpc: +dengan.toFixed(1), frameTanpaNpc: +tanpa.toFixed(1), perNpc: tampak ? +((dengan - tanpa) / tampak).toFixed(2) : null }; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const srt = fi.slice(10).sort((a, b) => a - b); d.median = +srt[srt.length >> 1].toFixed(1); d.p95 = +srt[Math.floor(srt.length * 0.95)].toFixed(1);
    d.atlasBerbeda = n; rep.kepadatan = d; await r.screenshot({ path: OUT + 'kepadatan-malioboro-a05-landscape.png' }); await r.ctx.close();
    ok('N14 kepadatan Malioboro dengan ' + n + ' atlas nyata berbeda: 1 salinan per atlas, NPC tergambar dengan frame nyata, A05 4x CPU interval frame median < 34 ms', d.salinan === n && n >= 8 && d.digambar > 0 && d.median < 34, d);
  }

  // N13 no cache leak over repeated travel: six round trips GWK <-> room <-> Mixue, all with real NPC atlases (Wave 1 +
  // #187 #197). In each place exactly one reduced runtime copy per atlas file it uses; none in the room; nothing piles up.
  {
    const r = await mk('?seni=review', { width: 915, height: 412 }, 1), trips = [];
    const files = (r2, list) => r2.evaluate(l => new Set(l().map(n => (ZDUNIA_NPC_SENI[n.rupa] || {}).src).filter(Boolean)).size, list);
    for (let k = 0; k < 6; k++) {
      await enter(r, 'bali-gwk', { x: 1700, y: 2660, dir: 'down' });
      const fg = await r.evaluate(() => new Set(ZDunia.zones['bali-gwk']._npcs.map(n => (ZDUNIA_NPC_SENI[n.rupa] || {}).src).filter(Boolean)).size);
      await r.waitForFunction(n => ZNpc.cache().length >= n, fg, { timeout: 20000 }).catch(() => {});
      const g = await r.evaluate(() => ({ aset: ZNpc.aset().length, salinan: ZNpc.cache().length, mb: +(ZNpc.cache().reduce((a, b) => a + b, 0) / 1048576).toFixed(1),
        heap: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }));
      g.file = fg;
      await r.evaluate(() => { ZLok.close(); dsSwitch('room'); }); await r.waitForFunction(() => currentMap === 'room', null, { timeout: 15000 });   // "Pulang ke kamar"
      await frames(r, 4); const kamar = await r.evaluate(() => ZNpc.cache().length);
      await r.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); }); await r.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 });
      const fm = await r.evaluate(() => new Set(ZNpc.aset().map(k => (ZDUNIA_NPC_SENI[k] || {}).src).filter(Boolean)).size);
      await r.waitForFunction(n => ZNpc.cache().length >= n, fm, { timeout: 20000 }).catch(() => {}); await frames(r, 4);
      const m = await r.evaluate(() => ({ aset: ZNpc.aset().length, salinan: ZNpc.cache().length, mb: +(ZNpc.cache().reduce((a, b) => a + b, 0) / 1048576).toFixed(1) }));
      m.file = fm;
      trips.push({ gwk: g, kamar, mixue: m });
    }
    rep.travel = trips; await r.ctx.close();
    ok('N13 travel berulang GWK -> kamar -> Mixue x6 (atlas nyata): 1 salinan per file atlas di GWK dan Mixue, 0 di kamar, tidak menumpuk (tanpa kebocoran cache)',
      trips.every(t => t.gwk.salinan === t.gwk.file && t.gwk.file >= 8 && t.kamar === 0 && t.mixue.salinan === t.mixue.file && t.mixue.file >= 1) &&
      trips[5].gwk.aset === trips[0].gwk.aset && trips[5].mixue.aset === trips[0].mixue.aset, trips);
  }

  // N9 A05 performance with every NPC animated
  const perf = {};
  for (const [nm, vp, z, at] of [['gwk-landscape', { width: 915, height: 412 }, 'bali-gwk', { x: 1700, y: 2650, dir: 'up' }], ['gwk-portrait', { width: 412, height: 915 }, 'bali-gwk', { x: 1700, y: 2650, dir: 'up' }],
    ['malioboro-landscape', { width: 915, height: 412 }, 'jogja-malioboro', { x: 1250, y: 1600, dir: 'down' }]]) {
    const r = await mk('?seni=review', vp, 1); await pasang(r); await enter(r, z, at); await r.waitForTimeout(800);
    const cdp = await r.ctx.newCDPSession(r); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await r.evaluate(() => { keys.ArrowUp = true; });
    const fr = await r.evaluate(() => new Promise(res => { const t = []; let l = performance.now(); const f = n => { t.push(n - l); l = n; t.length < 150 ? requestAnimationFrame(f) : res(t); }; requestAnimationFrame(f); }));
    await r.evaluate(() => { keys.ArrowUp = false; }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const srt = fr.slice(10).sort((a, b) => a - b);
    perf[nm] = { median: +srt[srt.length >> 1].toFixed(1), p95: +srt[Math.floor(srt.length * 0.95)].toFixed(1), npc: await r.evaluate(z => ZDunia.npc[z].length, z), digambar: await r.evaluate(z => ZDunia.npc[z].filter(s => s.tampak).length, z) };
    await r.screenshot({ path: OUT + 'a05-' + nm + '.png' }); await r.ctx.close();
  }
  ok('N9 performa A05 4x CPU, semua NPC beranimasi: median < 34 ms', Object.values(perf).every(v => v.median < 34), perf);

  fs.rmSync(FIX, { recursive: true, force: true });
  const realErrs = errs.filter(e => !/tmp-uji-npc/.test(e));
  ok('N11 tanpa error halaman / request gagal', !realErrs.length, realErrs.slice(0, 5));
  fs.writeFileSync(OUT + 'hasil-npc.json', JSON.stringify(rep, null, 1));
  console.log(results.filter(Boolean).length + '/' + results.length + ' passed');
  await browser.close(); srv.close && srv.close(); process.exit(results.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e); try { fs.rmSync(FIX, { recursive: true, force: true }); } catch (x) {} process.exit(1); });
