#!/usr/bin/env node
// Sprint 3 geometry freeze (World Visual Harmonization). The owner accepted the Sprint 2 geometry; the style revision
// must not move anything. This records, per map, a fingerprint of everything the game plays on, read from the LIVE
// game data (same path as the player):
//   world size, walk, lajur, solids, props (footprint + solid/tembus + door), spots (rect), exits (rect + target +
//   entry), entries, named NPC routes, crowds and parked/moving vehicles, and the occlusion ids with their base y.
// Art (tiles, occlusion pixels and their alpha bbox) is NOT part of the fingerprint: that is what Sprint 3 repaints.
//   node tools/dunia/beku-geometri.cjs          write docs/sprint3/GEOMETRI_BEKU.json
//   node tools/dunia/beku-geometri.cjs --cek    compare with it; exit 1 and list the maps whose geometry changed
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), FILE = path.join(ROOT, 'docs/sprint3/GEOMETRI_BEKU.json');
const cek = process.argv.includes('--cek');
(async () => {
  const srv = await serve(ROOT), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await p.goto(srv.url + 'index.html?seni=review');
  await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia.on); await p.waitForTimeout(500);
  const data = await p.evaluate(() => {
    const veh = id => [typeof KENDARAAN !== 'undefined' && KENDARAAN[id], typeof KENDARAAN3 !== 'undefined' && KENDARAAN3[id],
      typeof KENDARAAN4 !== 'undefined' && KENDARAAN4[id]].filter(Boolean);
    const out = {};
    for (const id of Object.keys(ZDUNIA_SENI).sort()) {
      const z = ZDunia.zones[id], seni = ZDUNIA_SENI[id];
      out[id] = JSON.parse(JSON.stringify({
        world: z.world, walk: z.walk, lajur: z.lajur || [], solids: z.solids || [],
        props: (z.props || []).map(q => [q.label || q.bentuk || '', q.x, q.y, q.w, q.h, !q.tembus, q.pintu || null]),
        spots: (z.spots || []).map(s => [s.id, s.x, s.y, s.w, s.h, !!s.opsional]),
        exits: (z.exits || []).map(e => [e.id, e.x, e.y, e.w, e.h, e.to, e.entry || null, e.via || null]),
        entries: z.entries, npcs: (z.npcs || []).map(n => [n.id, n.route]),
        keramaian: (typeof ZDUNIA_KERAMAIAN !== 'undefined' && ZDUNIA_KERAMAIAN[id]) || [], kendaraan: veh(id),
        oklusiBase: (seni.occ || []).map(o => [o[0], o[1]]),
      }, (k, v) => typeof v === 'function' ? undefined : v));
    }
    return out;
  });
  await b.close(); srv.close && srv.close();
  const peta = {};
  for (const [id, g] of Object.entries(data)) {
    const s = JSON.stringify(g);
    peta[id] = { sha256: crypto.createHash('sha256').update(s).digest('hex'), props: g.props.length, spots: g.spots.length,
      exits: g.exits.length, oklusi: g.oklusiBase.length, oklusiBase: Object.fromEntries(g.oklusiBase) };
  }
  if (!cek) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify({ catatan: 'Geometri Sprint 2 dibekukan untuk Sprint 3 (harmonisasi visual). Dibuat oleh tools/dunia/beku-geometri.cjs dari data game hidup. Seni boleh berubah; sidik geometri tidak.', basis: '3cfdf06960ca3a31e849a797f9a05f9e5197c88d', jumlahPeta: Object.keys(peta).length, peta }, null, 1) + '\n');
    console.log('tulis', path.relative(ROOT, FILE), Object.keys(peta).length, 'peta'); process.exit(0);
  }
  const lama = JSON.parse(fs.readFileSync(FILE, 'utf8')).peta, beda = [];
  for (const id of new Set(Object.keys(lama).concat(Object.keys(peta))))
    if (!lama[id] || !peta[id] || lama[id].sha256 !== peta[id].sha256) beda.push(id);
  if (beda.length) { console.log('GEOMETRI BERUBAH:', beda.join(', ')); process.exit(1); }
  console.log('geometri beku utuh:', Object.keys(peta).length, 'peta'); process.exit(0);
})();
