#!/usr/bin/env node
// Production contracts for the wave-1 zones (Sprint 2, issue #170), generated from the LIVE zone data so the contract
// and the game can never disagree:
//   docs/sprint2/kontrak/<zone>.json          geometry + camera + occlusion bases + expected files (machine-readable for Codex)
//   docs/sprint2/kontrak/<zone>-zila-1u1px.png a real game frame at 1 u = 1 px (the landscape back-buffer is 1536×1024 world
//                                              units), Zila standing at the zone entry: the character/scale reference
// Run: node tools/dunia/kontrak-zona.cjs   (then node tools/dunia/peta-blockout.cjs for the plan images)
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/sprint2/kontrak/'); fs.mkdirSync(OUT, { recursive: true });
const WAVE1 = ['bali-gwk', 'jogja-malioboro', 'jogja-beringharjo', 'sabang-iboih', 'bromo-penanjakan', 'bromo-cemoro-lawang'];
const WAVE2 = ['bali-sanur', 'bali-uluwatu', 'bali-pandawa', 'jogja-keraton', 'jogja-prambanan', 'sabang-rubiah', 'sabang-km0', 'bromo-lautan-pasir'];
// node tools/dunia/kontrak-zona.cjs [zone,zone,...]   (default: every zone of waves 1-4)
const WAVE3 = ['bali-ubud', 'bali-tegallalang', 'bali-kuta', 'jogja-kotagede', 'jogja-merapi', 'bromo-savana', 'sabang-balohan', 'sabang-kota'];
const WAVE4 = ['bali-tanah-lot', 'bali-bedugul', 'jogja-parangtritis', 'jogja-borobudur', 'sabang-anoi-itam', 'sabang-gua-sarang', 'bromo-kawah'];
const ZONES = process.argv[2] ? process.argv[2].split(',') : WAVE1.concat(WAVE2, WAVE3, WAVE4);
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
(async () => {
  const srv = await serve(ROOT), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await p.goto(srv.url + 'index.html?seni=review');
  await p.waitForFunction(() => typeof ZDunia !== 'undefined' && ZDunia.on && typeof ZR === 'object'); await p.waitForTimeout(700);
  for (const id of ZONES) {
    const z = await p.evaluate(id => JSON.parse(JSON.stringify(ZDunia.zones[id], (k, v) => typeof v === 'function' ? undefined : v)), id);
    const seen = {}, props = (z.props || []).map(pr => {
      let n = slug(pr.label || pr.bentuk || 'prop'); seen[n] = (seen[n] || 0) + 1; if (seen[n] > 1 || (z.props.filter(q => slug(q.label || q.bentuk || 'prop') === n).length > 1)) n += '-' + seen[n];
      return { id: n, label: pr.label || null, jejak: [pr.x, pr.y, pr.w, pr.h], base: pr.y + pr.h, tinggiBlockout: pr.tinggi || 120, solid: !pr.tembus, pintu: pr.pintu || null };
    });
    const entry = Object.entries(z.entries)[0];
    await p.evaluate(([id, e]) => ZDunia.enter(id, e), [id, entry[1]]);
    await p.waitForFunction(id => currentMap === id && !document.querySelector('.zdFade'), id, { timeout: 8000 }); await p.waitForTimeout(900);
    const shot = await p.evaluate(() => ({ url: C.toDataURL('image/png'), w: C.width, h: C.height, cam: [ZLok.view.camX, ZLok.view.camY], P: [P.x, P.y] }));
    fs.writeFileSync(OUT + id + '-zila-1u1px.png', Buffer.from(shot.url.split(',')[1], 'base64'));
    const c = {
      zona: id, versi: 2, status: 'kontrak produksi · seni approved:false sampai owner menyetujui', sumberData: 'dunia/data/zona-wave' + (WAVE4.includes(id) ? 4 : WAVE3.includes(id) ? 3 : WAVE2.includes(id) ? 2 : 1) + '.js', gelombang: WAVE4.includes(id) ? 4 : WAVE3.includes(id) ? 3 : WAVE2.includes(id) ? 2 : 1,
      dunia: z.world, kanvasLatar: { w: z.world.w, h: z.world.h, satuan: '1 u = 1 px', file: `art/dunia/${id}/latar.png` },
      kamera: { jendelaLandscapeDesktop: [1536, 1024], tinggiPandangPotret: z.viewH || 870, catatan: 'sama dengan Bedroom V2; kamera mengikuti Zila, berhenti di tepi dunia', kTerukur: { 'desktop 1280×800': 0.7813, 'A05 landscape 915×412': 0.4023, 'A05 potret 412×915': 0.7572 } },
      zila: { tinggi: 95, kakiKotak: { kiri: -15, kanan: 15, atas: -14, bawah: 3 }, jalan: 110, lari: 165, probeInteraksi: '52 u di depan dada (y-18), kotak ±25', referensi: `docs/sprint2/kontrak/${id}-zila-1u1px.png`, posisiReferensi: shot.P },
      walk: z.walk, lajur: z.lajur || [], solids: z.solids || [], props,
      spots: (z.spots || []).map(s => ({ id: s.id, nama: s.name, verb: s.verb, rect: [s.x, s.y, s.w, s.h], opsional: !!s.opsional })),
      exits: (z.exits || []).map(e => ({ id: e.id, nama: e.name, rect: [e.x, e.y, e.w, e.h], ke: e.to, jalanMasuk: !!e.walk })),
      entries: z.entries,
      npcs: (z.npcs || []).map(n => ({ id: n.id, nama: n.name, rute: n.route, kecepatan: n.speed, jeda: n.jeda || 1, solid: false })),
      oklusi: { aturan: 'setiap prop yang bisa dilewati Zila di belakangnya dipotong dari latar.png yang sama ke oklusi/<id>.png (kanvas penuh, piksel identik); base = garis kaki prop (y bawah jejak); tools/dunia/potong_zona.py --cek menolak piksel yang dilukis ulang', kandidat: props.filter(q => q.tinggiBlockout > 40).map(q => ({ id: q.id, base: q.base })) },
      fileYangDiharapkan: [`art/dunia/${id}/latar.png`, `art/dunia/${id}/oklusi/<id>.png`, `art/dunia/${id}/atas/<id>.png (opsional: kanopi/kabel/dahan di atas kepala)`, `art/dunia/${id}/seni.json  {zona, oklusi:{id: base}}`],
    };
    fs.writeFileSync(OUT + id + '.json', JSON.stringify(c, null, 1) + '\n');
    console.log(id, 'walk', z.walk.length, 'props', props.length, 'spots', c.spots.length, 'exits', c.exits.length, 'npcs', c.npcs.length, 'frame', shot.w + 'x' + shot.h);
    await p.evaluate(() => dsSwitch('room')); await p.waitForTimeout(300);
  }
  await b.close(); srv.close && srv.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
