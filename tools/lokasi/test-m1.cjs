#!/usr/bin/env node
// M1 (#101) stage-art lookup, node only (no browser): kota/toko/aset.js with the real catalog art table.
//   node tools/lokasi/test-m1.cjs
// Every missing-art case runs on an isolated in-memory fixture (a copy of the registry with entries removed);
// production artwork and the production registry are never edited by this test.
// S1 the reviewed packs (King Cone, Oreo Sundae) are found for their stages, for every role
// S2 production: every straw drink (tall + shake, M and L) empties into its OWN packaging, never the neutral cup;
//    every sundae empties into its own cup; a finished cone has no picture (it is gone)
// S3 size L: "<id>@L" is used for L, the M pack never stands in for L (other cup), M keeps the M pack (fixture)
// S4 fallback (fixture): a product / one stage / one role / an L pack / an empty packaging taken out of a copy of the
//    registry -> that cell alone falls back (null -> level-canvas stand-in; straw kosong -> neutral cup), the rest still resolves
// S5 build_kondisi.py: a second pack cannot silently overwrite a stage already present
// S6 production registry: 46 product-sizes x 3 stages x 3 roles = 411 combinations (137 stage cells); 135 straw/sundae
//    cells x 3 roles resolve to their own file on disk with the product canvas; the 2 cone cells x 3 roles too; cone
//    'kosong' is not a cell (habis = hilang) and resolves to nothing for every role
// S7 empty packaging: a product's own 'kosong' picture always wins over the neutral cup (fixture)
// S8 registry integrity: no two cells share a file, every referenced file exists, no stage PNG on disk is unreferenced,
//    every registry key is a catalog product (or "<id>@L" of a product that has L, or the neutral cup); M and L are
//    different files with different content for every L cell (no borrowing)
// S9 runtime missing file (fixture): a stage PNG that fails to load (404) leaves the level-canvas stand-in drawn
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
const PRODUCTS = Object.keys(MIXUE_ASET.products), FORM = id => MIXUE_ASET.products[id].form;
const SIZES = PRODUCTS.flatMap(id => Object.keys(MIXUE_ASET.products[id].sizes).map(sz => [id, sz]));
const key = (id, sz) => (sz === 'M' ? id : id + '@' + sz);
const s2 = []; let s2ok = true;
for (const [id, sz] of SIZES) for (const r of roles) {
  const k = A.kondisi(id, r, 0, sz), form = FORM(id);
  const good = form === 'cone' ? k === null : !!k && !k.netral && f(k) === `${key(id, sz)}/${r}/kosong.png`;
  if (!good) { s2ok = false; s2.push([id, sz, r, k && f(k)]); }
}
ok('S2 production empty state: every straw drink and sundae (M and L) uses its own packaging on catalog / held / table, never the neutral cup; a finished cone has none',
  s2ok && SIZES.length === 46, s2.slice(0, 4));
const KD = Object.assign({}, ZKONDISI.products, {
  'brown-sugar-pearl': { table: { sebagian: { file: 'M.png', w: 64, h: 64, bbox: [0, 0, 64, 64] } } },
  'brown-sugar-pearl@L': { table: { sebagian: { file: 'L.png', w: 64, h: 64, bbox: [0, 0, 64, 64] } } },
  'pearl-milk-tea': { table: { sebagian: { file: 'PM.png', w: 64, h: 64, bbox: [0, 0, 64, 64] } } } });
delete KD['pearl-milk-tea@L'];                           // fixture: an L drink whose L pack is missing (production has one)
A = ZToko.Aset(MIXUE_ASET, { kondisi: KD, cupKosong: 'gelas-netral-opak' });
const s3 = { M: A.kondisi('brown-sugar-pearl', 'table', 0.5, 'M'), L: A.kondisi('brown-sugar-pearl', 'table', 0.5, 'L'), noSize: A.kondisi('brown-sugar-pearl', 'table', 0.5),
  pmL: A.kondisi('pearl-milk-tea', 'table', 0.5, 'L'), pmM: A.kondisi('pearl-milk-tea', 'table', 0.5, 'M') };
ok('S3 size L uses "<id>@L", never the M pack; M (and no size) keeps M', s3.M.r.file === 'M.png' && s3.L.r.file === 'L.png' && s3.noSize.r.file === 'M.png' && s3.pmL === null && s3.pmM.r.file === 'PM.png',
  { M: s3.M.r.file, L: s3.L.r.file, noSize: s3.noSize.r.file, pmL: s3.pmL, pmM: s3.pmM.r.file });
const clone = o => JSON.parse(JSON.stringify(o)), REG = ZKONDISI.products;
const F4 = clone(REG);
delete F4['lemonade'];                                   // a whole product missing
delete F4['ic-jasmine'].table.hampir;                    // one stage of one role missing
delete F4['oreo-sundae'].held;                           // one role missing
delete F4['pearl-milk-tea@L'];                           // the L pack missing (M must not stand in)
delete F4['mocha-shake'].table.kosong;                   // own empty packaging missing -> neutral cup
const A4 = ZToko.Aset(MIXUE_ASET, { kondisi: F4, cupKosong: 'gelas-netral-opak' });
const s4 = {
  gone: ['sebagian', 'hampir'].map((st, i) => A4.kondisi('lemonade', 'table', [0.6, 0.2][i])), goneK: A4.kondisi('lemonade', 'table', 0),
  stage: A4.kondisi('ic-jasmine', 'table', 0.2), stageOther: f(A4.kondisi('ic-jasmine', 'table', 0.6)), stageRole: f(A4.kondisi('ic-jasmine', 'held', 0.2)),
  role: A4.kondisi('oreo-sundae', 'held', 0.6), roleOther: f(A4.kondisi('oreo-sundae', 'table', 0.6)),
  L: A4.kondisi('pearl-milk-tea', 'table', 0.6, 'L'), LM: f(A4.kondisi('pearl-milk-tea', 'table', 0.6, 'M')),
  kosong: A4.kondisi('mocha-shake', 'table', 0), kosongHeld: f(A4.kondisi('mocha-shake', 'held', 0)),
};
ok('S4 fallback on an isolated fixture: a missing product / stage / role / L pack -> null (stand-in) for that cell only; missing own empty packaging -> neutral cup; production untouched',
  s4.gone.every(x => x === null) && s4.goneK && s4.goneK.netral && s4.stage === null && s4.stageOther === 'ic-jasmine/table/sebagian.png' && s4.stageRole === 'ic-jasmine/held/hampir.png'
  && s4.role === null && s4.roleOther === 'oreo-sundae/table/sebagian.png' && s4.L === null && s4.LM === 'pearl-milk-tea/table/sebagian.png'
  && s4.kosong && s4.kosong.netral && s4.kosongHeld === 'mocha-shake/held/kosong.png' && !!REG['lemonade'] && !!REG['ic-jasmine'].table.hampir,
  { gone: s4.gone, stage: s4.stage, role: s4.role, L: s4.L, kosong: s4.kosong && f(s4.kosong), goneK: s4.goneK && f(s4.goneK) });
// S6: the real registry
A = ZToko.Aset(MIXUE_ASET, { kondisi: ZKONDISI.products, cupKosong: 'gelas-netral-opak' });
const png = file => { const b = fs.readFileSync(path.join(ROOT, file)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const STAGES = ['sebagian', 'hampir', 'kosong'], LV = { sebagian: 0.6, hampir: 0.2, kosong: 0 };
const s6 = []; let combos = 0, verified = 0, cells = 0, coneGone = 0;
for (const [id, sz] of SIZES) for (const st of STAGES) {
  const isCell = !(FORM(id) === 'cone' && st === 'kosong'); if (isCell) cells++;
  for (const r of roles) {
    combos++;
    const k = A.kondisi(id, r, LV[st], sz), m = A.meta(id, sz, r);
    if (!isCell) { if (k === null) coneGone++; else s6.push([id, sz, r, st, 'cone kosong has a picture']); continue; }
    const good = k && !k.netral && f(k) === `${key(id, sz)}/${r}/${st}.png` && fs.existsSync(path.join(ROOT, k.r.file)) && png(k.r.file).join() === [m.w, m.h].join() && [k.r.w, k.r.h].join() === [m.w, m.h].join();
    if (good) verified++; else s6.push([id, sz, r, st, k && k.r.file]);
  }
}
const nCone = SIZES.filter(([id]) => FORM(id) === 'cone').length;
ok(`S6 production registry: ${combos} stage x role combinations, ${verified} resolve to their own file on disk with the product canvas, ${coneGone} cone 'habis' resolve to nothing; ${cells} stage cells`,
  combos === 414 && cells === 137 && verified === 411 && coneGone === 3 * nCone && s6.length === 0, s6.slice(0, 4));
const KD7 = Object.assign({}, ZKONDISI.products, { 'mocha-shake': Object.assign({}, ZKONDISI.products['mocha-shake'], { table: Object.assign({}, ZKONDISI.products['mocha-shake'].table, { kosong: { file: 'own.png', w: 64, h: 64, bbox: [0, 0, 64, 64] } }) }) });
const s7 = ZToko.Aset(MIXUE_ASET, { kondisi: KD7, cupKosong: 'gelas-netral-opak' }).kondisi('mocha-shake', 'table', 0);
ok('S7 own empty packaging beats the neutral cup', s7 && !s7.netral && s7.r.file === 'own.png', s7 && s7.r.file);
// S8: registry integrity
const crypto = require('crypto'), refs = new Map(), s8 = [];
for (const [k, pk] of Object.entries(REG)) {
  const base = k.split('@')[0], sz = k.includes('@') ? k.split('@')[1] : 'M';
  if (k !== 'gelas-netral-opak' && !(MIXUE_ASET.products[base] && MIXUE_ASET.products[base].sizes[sz])) s8.push(['unknown key', k]);
  for (const [r, stages] of Object.entries(pk)) for (const [st, e] of Object.entries(stages)) {
    if (refs.has(e.file)) s8.push(['shared file', e.file, refs.get(e.file), `${k}/${r}/${st}`]);
    refs.set(e.file, `${k}/${r}/${st}`);
    if (!fs.existsSync(path.join(ROOT, e.file))) s8.push(['missing', e.file]);
  }
}
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? walk(path.join(d, x.name)) : [path.join(d, x.name)]);
const onDisk = walk(path.join(ROOT, 'assets/item/konsumsi')).filter(x => x.endsWith('.png')).map(x => path.relative(ROOT, x));
for (const x of onDisk) if (!refs.has(x)) s8.push(['orphan', x]);
const sha = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');
let lCells = 0;
for (const [id, sz] of SIZES.filter(([, z]) => z !== 'M')) for (const r of roles) for (const st of STAGES) {
  const L = REG[key(id, sz)][r][st].file, M = REG[id][r][st].file; lCells++;
  if (L === M || sha(L) === sha(M)) s8.push(['L borrows M', L]);
}
ok(`S8 registry integrity: ${refs.size} files, each referenced once and present, ${onDisk.length} PNGs on disk all referenced, keys are catalog products; ${lCells} L cells are their own pictures (not M copies)`,
  s8.length === 0 && lCells === 6 * 9 && refs.size === onDisk.length, s8.slice(0, 4));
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
// S9: a stage picture that fails to load at runtime (fixture Image: that one url errors)
(async () => {
  const FAIL = 'assets/item/konsumsi/lemonade/table/sebagian.png';
  global.performance = global.performance || { now: () => Date.now() };
  global.Image = class { set src(v) { this._s = v; setTimeout(() => (v === FAIL ? this.onerror() : this.onload()), 0); } get src() { return this._s; } };
  const calls = [], g = { drawImage: (im, ...a) => calls.push(im && im.src ? im.src : 'canvas') };
  global.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, fillRect() {} }) }) };
  const A9 = ZToko.Aset(MIXUE_ASET, { kondisi: REG, cupKosong: 'gelas-netral-opak' });
  const draw = (id, lv) => { calls.length = 0; const d = A9.draw(g, id, 'M', 'table', 100, 100, { level: lv }); return [d, calls.slice()]; };
  draw('lemonade', 0.6); draw('ic-jasmine', 0.6); await new Promise(r => setTimeout(r, 30));
  const bad = draw('lemonade', 0.6), good = draw('ic-jasmine', 0.6), st = A9.stats();
  ok('S9 runtime 404 of one stage picture: that drink falls back to the level-canvas stand-in, a drink whose picture loads draws its stage art',
    bad[0] === true && bad[1][0] === 'canvas' && good[0] === true && good[1][0] === 'assets/item/konsumsi/ic-jasmine/table/sebagian.png' && st.failed === 1, { bad, good, failed: st.failed });
  const n = res.filter(Boolean).length; console.log(`\n${n}/${res.length} passed`); process.exit(n === res.length ? 0 : 1);
})();
