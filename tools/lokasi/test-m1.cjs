#!/usr/bin/env node
// M1 (#101) stage-art lookup, node only (no browser): kota/toko/aset.js with the real catalog art table.
//   node tools/lokasi/test-m1.cjs
// S1 the reviewed packs (King Cone, Oreo Sundae, neutral cup) are found for their stages, for every role
// S2 empty: a straw drink with its own empty packaging (M1-S-kosong #158) uses it; one without falls back to the neutral cup;
//    a sundae's empty is its own; a cone has no empty picture
// S3 size L: "<id>@L" is used for L, the M pack never stands in for L (other cup), M keeps the M pack
// S4 a product without stage art returns null (the level-canvas stand-in draws, nothing breaks)
// S5 build_kondisi.py: a second pack cannot silently overwrite a stage already present
// S6 production registry (the builder output, not a fixture): M1-S art for every role and stage, M and L separate files on
//    disk with the product canvas, own empty packaging for the M1-S straw drinks (#158), all 11 sundaes complete (#159)
// S7 empty packaging: a product's own 'kosong' picture always wins over the neutral cup on table / bag / catalog
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '../..');
global.window = global; global.Image = function () {}; global.document = { createElement: () => ({ getContext: () => ({}) }) };
eval(fs.readFileSync(path.join(ROOT, 'kota/data/mixue-aset.js'), 'utf8') + ';global.MIXUE_ASET = MIXUE_ASET;');
eval(fs.readFileSync(path.join(ROOT, 'inti/data/item-kondisi.js'), 'utf8') + ';global.ZKONDISI = ZKONDISI;');
eval(fs.readFileSync(path.join(ROOT, 'kota/toko/aset.js'), 'utf8'));
const res = []; const ok = (n, p, i) => { res.push(!!p); console.log((p ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  ' + JSON.stringify(i).slice(0, 300) : '')); };
const f = k => k && k.r && k.r.file.replace(/^assets\/item\/konsumsi\//, '');
let A = ZToko.Aset(MIXUE_ASET, { kondisi: ZKONDISI.products, cupKosong: 'gelas-netral-opak' });
const roles = ['catalog', 'held', 'table'];
const s1 = roles.map(r => [f(A.kondisi('king-cone', r, 1)), f(A.kondisi('king-cone', r, 0.5)), f(A.kondisi('oreo-sundae', r, 0.2))]);
ok('S1 reviewed packs found per role and stage', s1.every((x, i) => x[0] === `king-cone/${roles[i]}/penuh.png` && x[1] === `king-cone/${roles[i]}/sebagian.png` && x[2] === `oreo-sundae/${roles[i]}/hampir.png`), s1);
const s2 = { tall: A.kondisi('lemonade', 'table', 0), tall2: A.kondisi('ic-jasmine', 'held', 0), shake: A.kondisi('strawberry-shake', 'held', 0), own: A.kondisi('mocha-shake', 'held', 0), sundae: f(A.kondisi('oreo-sundae', 'table', 0)), cone: A.kondisi('king-cone', 'table', 0) };
ok('S2 empty: own packaging where drawn (mocha-shake, strawberry-shake from #160), else the neutral cup (lemonade, ic-jasmine); sundae -> its own; cone -> none',
  s2.tall.netral && s2.tall2.netral && !s2.shake.netral && f(s2.shake) === 'strawberry-shake/held/kosong.png' && !s2.own.netral && f(s2.own) === 'mocha-shake/held/kosong.png' && s2.sundae === 'oreo-sundae/table/kosong.png' && !s2.cone, { tall: f(s2.tall), tall2: f(s2.tall2), shake: f(s2.shake), own: f(s2.own), sundae: s2.sundae, cone: s2.cone });
const KD = Object.assign({}, ZKONDISI.products, {
  'brown-sugar-pearl': { table: { sebagian: { file: 'M.png', w: 64, h: 64, bbox: [0, 0, 64, 64] } } },
  'brown-sugar-pearl@L': { table: { sebagian: { file: 'L.png', w: 64, h: 64, bbox: [0, 0, 64, 64] } } },
  'pearl-milk-tea': { table: { sebagian: { file: 'PM.png', w: 64, h: 64, bbox: [0, 0, 64, 64] } } } });
A = ZToko.Aset(MIXUE_ASET, { kondisi: KD, cupKosong: 'gelas-netral-opak' });
const s3 = { M: A.kondisi('brown-sugar-pearl', 'table', 0.5, 'M'), L: A.kondisi('brown-sugar-pearl', 'table', 0.5, 'L'), noSize: A.kondisi('brown-sugar-pearl', 'table', 0.5),
  pmL: A.kondisi('pearl-milk-tea', 'table', 0.5, 'L'), pmM: A.kondisi('pearl-milk-tea', 'table', 0.5, 'M') };
ok('S3 size L uses "<id>@L", never the M pack; M (and no size) keeps M', s3.M.r.file === 'M.png' && s3.L.r.file === 'L.png' && s3.noSize.r.file === 'M.png' && s3.pmL === null && s3.pmM.r.file === 'PM.png',
  { M: s3.M.r.file, L: s3.L.r.file, noSize: s3.noSize.r.file, pmL: s3.pmL, pmM: s3.pmM.r.file });
ok('S4 no stage art -> null (stand-in draws): products not yet drawn keep the fallback', A.kondisi('lemonade', 'table', 0.5) === null && A.kondisi('ic-jasmine', 'catalog', 0.2, 'M') === null && A.kondisi('pearl-milk-tea', 'held', 0.5, 'L') === null);
// S6: the real registry
A = ZToko.Aset(MIXUE_ASET, { kondisi: ZKONDISI.products, cupKosong: 'gelas-netral-opak' });
const png = file => { const b = fs.readFileSync(path.join(ROOT, file)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const s6 = []; let s6ok = true;
const SUNDAE = Object.keys(MIXUE_ASET.products).filter(id => MIXUE_ASET.products[id].form === 'sundae');
for (const [id, sz, stages] of [['brown-sugar-pearl', 'M', ['sebagian', 'hampir', 'kosong']], ['brown-sugar-pearl', 'L', ['sebagian', 'hampir', 'kosong']], ['mocha-shake', 'M', ['sebagian', 'hampir', 'kosong']],
    ...SUNDAE.map(id => [id, 'M', ['sebagian', 'hampir', 'kosong']])])
  for (const r of roles) for (const st of stages) {
    const k = A.kondisi(id, r, { sebagian: 0.6, hampir: 0.2, kosong: 0 }[st], sz), m = A.meta(id, sz, r);
    const good = k && !k.netral && fs.existsSync(path.join(ROOT, k.r.file)) && k.r.file.includes((sz === 'L' ? id + '@L' : id) + '/' + r + '/' + st) && png(k.r.file).join() === [m.w, m.h].join();
    if (!good) { s6ok = false; s6.push([id, sz, r, st, k && k.r.file]); }
  }
const e6 = { bspM: A.kondisi('brown-sugar-pearl', 'table', 0, 'M'), bspL: A.kondisi('brown-sugar-pearl', 'table', 0, 'L'), mocha: A.kondisi('mocha-shake', 'held', 0) };
ok('S6 production registry: M1-S + kosong + 11 sundaes per role/stage on disk with the product canvas, L separate from M, own empty packaging (not the neutral cup)',
  s6ok && SUNDAE.length === 11 && !e6.bspM.netral && !e6.bspL.netral && !e6.mocha.netral && f(e6.bspL) === 'brown-sugar-pearl@L/table/kosong.png', s6.slice(0, 4));
const KD7 = Object.assign({}, ZKONDISI.products, { 'mocha-shake': Object.assign({}, ZKONDISI.products['mocha-shake'], { table: Object.assign({}, ZKONDISI.products['mocha-shake'].table, { kosong: { file: 'own.png', w: 64, h: 64, bbox: [0, 0, 64, 64] } }) }) });
const s7 = ZToko.Aset(MIXUE_ASET, { kondisi: KD7, cupKosong: 'gelas-netral-opak' }).kondisi('mocha-shake', 'table', 0);
ok('S7 own empty packaging beats the neutral cup', s7 && !s7.netral && s7.r.file === 'own.png', s7 && s7.r.file);
// S5: a temporary copy of the repo files the builder reads
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm1-'));
for (const d of ['tools/inti', 'inti/data', 'art/submissions/p1_4/pe-inventory', 'art/submissions/m1/a', 'art/submissions/m1/b']) fs.mkdirSync(path.join(tmp, d), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'tools/inti/build_kondisi.py'), path.join(tmp, 'tools/inti/build_kondisi.py'));
fs.writeFileSync(path.join(tmp, 'art/submissions/p1_4/pe-inventory/manifest.json'), JSON.stringify({ status: 'review', approved: false, items: {}, products: {} }));
fs.writeFileSync(path.join(tmp, 'x.png'), '');
const e = { file: 'x.png', canvas: [64, 64], bbox: [0, 0, 64, 64] };
fs.writeFileSync(path.join(tmp, 'art/submissions/m1/a/manifest.json'), JSON.stringify({ sumber: 'A', products: { lemonade: { table: { sebagian: e } } } }));
fs.writeFileSync(path.join(tmp, 'art/submissions/m1/b/manifest.json'), JSON.stringify({ sumber: 'B', products: { lemonade: { table: { sebagian: e, hampir: e } } } }));
let clash = ''; try { cp.execFileSync('python3', [path.join(tmp, 'tools/inti/build_kondisi.py')], { stdio: 'pipe' }); } catch (x) { clash = String(x.stderr); }
fs.writeFileSync(path.join(tmp, 'art/submissions/m1/b/manifest.json'), JSON.stringify({ sumber: 'B', revisi: ['lemonade'], products: { lemonade: { table: { sebagian: e, hampir: e } } } }));
let okRev = true; try { cp.execFileSync('python3', [path.join(tmp, 'tools/inti/build_kondisi.py')], { stdio: 'pipe' }); } catch (x) { okRev = false; }
const out = fs.readFileSync(path.join(tmp, 'inti/data/item-kondisi.js'), 'utf8');
ok('S5 a second pack cannot silently overwrite a stage; "revisi" allows a reviewed replacement', /already exists/.test(clash) && okRev && /"sumber":"Codex PR #126 \(P-E\) \+ A \+ B"/.test(out), { clash: clash.split('\n').slice(-2)[0] });
fs.rmSync(tmp, { recursive: true, force: true });
const n = res.filter(Boolean).length; console.log(`\n${n}/${res.length} passed`); process.exit(n === res.length ? 0 : 1);
