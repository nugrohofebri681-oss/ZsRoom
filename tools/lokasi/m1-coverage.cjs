#!/usr/bin/env node
// M1 coverage matrix from the production registry (inti/data/item-kondisi.js after build_kondisi.py), not a hand list.
//   node tools/lokasi/m1-coverage.cjs            -> docs/m1/COVERAGE.md (+ prints the totals)
// A cell is done only when catalog, held and table pictures all exist on disk for that stage. 'penuh' is the P1.2
// product art (always present). Straw drinks (tall, shake) need sebagian/hampir/kosong (kosong = own packaging; the
// neutral cup is only the popup's), sundaes sebagian/hampir/kosong, the cone sebagian/hampir (eaten = gone).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..');
global.window = global;
eval(fs.readFileSync(path.join(ROOT, 'kota/data/mixue-aset.js'), 'utf8') + ';global.MIXUE_ASET = MIXUE_ASET;');
eval(fs.readFileSync(path.join(ROOT, 'inti/data/item-kondisi.js'), 'utf8') + ';global.ZKONDISI = ZKONDISI;');
const P = MIXUE_ASET.products, K = ZKONDISI.products, ROLES = ['catalog', 'held', 'table'];
const need = form => form === 'cone' ? ['sebagian', 'hampir'] : ['sebagian', 'hampir', 'kosong'];
const ada = (key, st) => ROLES.every(r => { const e = K[key] && K[key][r] && K[key][r][st]; return e && fs.existsSync(path.join(ROOT, e.file)); });
const rows = []; let done = 0, total = 0;
for (const [id, p] of Object.entries(P)) for (const sz of Object.keys(p.sizes)) {
  if (sz !== 'M' && sz !== 'L') continue;
  const key = sz === 'L' ? id + '@L' : id, st = need(p.form), got = st.map(s => ada(key, s));
  total += st.length; done += got.filter(Boolean).length;
  rows.push({ key, name: p.name || id, form: p.form, cells: st.map((s, i) => [s, got[i]]), full: got.every(Boolean) });
}
const fams = {}; for (const r of rows) { const f = fams[r.form] = fams[r.form] || { n: 0, full: 0 }; f.n++; if (r.full) f.full++; }
const mark = b => (b ? '✅' : '·');
let md = '# M1 · matriks coverage kondisi produk Mixue\n\n' +
  'Dibuat otomatis oleh `node tools/lokasi/m1-coverage.cjs` dari registry produksi (`inti/data/item-kondisi.js`). Jangan diedit tangan.\n\n' +
  'Sel ✅ berarti gambar catalog, held, dan table untuk tahap itu ada di disk. `penuh` selalu ada (gambar produk P1.2).\n' +
  '`kosong` minuman sedotan = kemasan asli produk. Gelas netral hanya untuk popup minum.\n\n' +
  `**Total: ${done}/${total} sel tahap (${Math.round(done / total * 100)} %) · ${rows.filter(r => r.full).length}/${rows.length} produk-ukuran lengkap.**\n\n` +
  '| Keluarga | Lengkap |\n|---|---|\n' + Object.entries(fams).map(([f, v]) => `| ${f} | ${v.full}/${v.n} |`).join('\n') + '\n\n' +
  '| Produk | Bentuk | sebagian | hampir | kosong |\n|---|---|---|---|---|\n' +
  rows.map(r => { const c = Object.fromEntries(r.cells); return `| \`${r.key}\` | ${r.form} | ${mark(c.sebagian)} | ${mark(c.hampir)} | ${'kosong' in c ? mark(c.kosong) : '— (habis = hilang)'} |`; }).join('\n') + '\n';
fs.mkdirSync(path.join(ROOT, 'docs/m1'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs/m1/COVERAGE.md'), md);
console.log(`${done}/${total} stage cells, ${rows.filter(r => r.full).length}/${rows.length} product-sizes complete`, JSON.stringify(fams));
