/* ZToko.Aset — product art for a shop, by product, size and role (P1.3, reusable).
 *   const A = ZToko.Aset(MIXUE_ASET)          table from tools/toko/build_aset.py (file + anchor per role)
 *   A.size(id, size)       the size key that has art: 'L' only where a variant exists, else 'M'
 *   A.meta(id, size, role) { file, w, h, ax, ay, bbox }   role: 'catalog' (512 px card) | 'held' | 'table' (64 px world)
 *   A.img(id, size, role)  the loaded HTMLImageElement, or null while it loads / when it failed (starts the load)
 *   A.preload(items, roles) -> Promise   load what an order needs before it is shown in the world
 *   A.draw(g, id, size, role, x, y, {level, scale, base})   draw with the anchor on (x, y); base:true puts the
 *                          product's bottom on (x, y) instead of the held grip point; level 0..1 = how full it is
 *   A.stats()              load audit: requests, loaded, failed, bytes, decoded bytes, load times per role
 *
 * Fill level (P1.3 stand-in until Codex delivers state art, docs/lhokseumawe/CODEX_BRIEF_KONSUMSI.md): the delivered
 * art is the full product. A lower level is drawn from that art only: cone -> the scoop is eaten from the top;
 * cup / glass -> the part above the level is washed out to a clear empty cup. Level 0 of a cone draws nothing (eaten);
 * level 0 of a cup is the empty packaging that goes in the bin.
 * World roles are drawn 1 art pixel = 1 world unit; the anchor goes on the hand (held) or the table top (table).
 *
 * Stage art (P1.4, Codex P-E PR #126): opt.kondisi = { <product id>: { catalog|held|table: { penuh|sebagian|hampir|
 * kosong: {file, w, h, bbox, anchor} } } }. Where a product has a picture for the stage it replaces the stand-in above;
 * opt.cupKosong names a pack whose 'kosong' is the empty cup of every straw drink (the neutral cup of the popup),
 * standing on the product's own bottom. Until a picture has loaded the stand-in is drawn, so nothing blinks.
 */
var ZToko = window.ZToko || (window.ZToko = {});
ZToko.Aset = function (table, opt) {
  'use strict';
  const P = table.products, cache = new Map(), seen = new Set();
  const st = { requests: 0, loaded: 0, failed: 0, bytes: 0, decoded: 0, ms: { catalog: [], held: [], table: [] } };
  const size = (id, s) => (P[id] && s && P[id].sizes[s] ? s : 'M');
  const meta = (id, s, role) => (P[id] && P[id].sizes[size(id, s)][role]) || null;
  const file = (id, s, role) => { const m = meta(id, s, role); return m && m.file; };
  function load(m, role) {
    let e = cache.get(m.file);
    if (e) return e;
    const im = new Image(), t0 = performance.now(); im.decoding = 'async';
    e = { im, ok: false, done: null };
    e.done = new Promise(res => {
      im.onload = () => { e.ok = true; st.loaded++; st.bytes += m.bytes || 0; st.decoded += m.w * m.h * 4; st.ms[role] && st.ms[role].push(performance.now() - t0); res(true); };
      im.onerror = () => { st.failed++; res(false); };
    });
    st.requests++; seen.add(m.file); im.src = m.file; cache.set(m.file, e);
    return e;
  }
  function img(id, s, role) {
    const m = meta(id, s, role); if (!m) return null;
    const e = load(m, role); return e.ok ? e.im : null;
  }
  function preload(items, roles = ['held', 'table']) {
    const ps = [];
    for (const it of items) for (const r of roles) { const m = meta(it.product.id, it.size, r); if (m) ps.push(load(m, r).done); }
    return Promise.all(ps);
  }
  // the catalog UI loads cards through <img>; it reports the urls so the audit counts them too
  const note = url => { if (url && !seen.has(url)) { seen.add(url); st.requests++; } };
  // ---------------------------------------------------------------- fill level (stand-in, see header)
  const STEP = 20, lvlCache = new Map();
  function levelCanvas(m, im, form, level) {
    const q = Math.max(0, Math.min(STEP, Math.round(level * STEP)));
    if (q >= STEP) return im;
    const key = m.file + '|' + q; let c = lvlCache.get(key);
    if (c) return c;
    c = document.createElement('canvas'); c.width = m.w; c.height = m.h; const g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    const [x0, y0, x1, y1] = m.bbox, h = y1 - y0, lv = q / STEP;
    if (form === 'cone') {                                   // scoop = top 56 % of the drawing, eaten from the top
      const cut = y0 + (1 - lv) * 0.56 * h;
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(0, 0, m.w, Math.ceil(cut));
    } else {
      const top = y0 + (form === 'tall' ? 0.27 : 0.04) * h, bot = y1 - 0.06 * h;   // tall: keep the sealed lid + straw
      const line = top + (1 - lv) * (bot - top);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(246,240,244,0.74)'; g.fillRect(0, top, m.w, line - top);
    }
    lvlCache.set(key, c);
    return c;
  }
  // ---------------------------------------------------------------- stage art (see header)
  opt = opt || {}; const KD = opt.kondisi || {}, STRAW = ['tall', 'shake'];
  const tahap = l => (l >= 0.999 ? 'penuh' : l <= 0.001 ? 'kosong' : l > 0.35 ? 'sebagian' : 'hampir');
  // a size other than M with its own product art (the 6 L drinks) uses only its own stage art "<id>@L": an M picture
  // would be the wrong cup, so without it the L product keeps its level-canvas stand-in (M1, #101)
  const pack = (id, s) => (s && s !== 'M' && P[id] && P[id].sizes[s] ? KD[id + '@' + s] : KD[id]);
  function kondisi(id, role, level, s) {                    // -> { r, netral } or null
    const st = tahap(level == null ? 1 : level), pk = pack(id, s);
    if (pk && pk[role] && pk[role][st]) return { r: pk[role][st], netral: false };
    const nk = opt.cupKosong && KD[opt.cupKosong];
    if (st === 'kosong' && nk && nk[role] && nk[role].kosong && P[id] && STRAW.includes(P[id].form)) return { r: nk[role].kosong, netral: true };
    return null;
  }
  function kondisiImg(id, role, level, s) {                 // the loaded stage picture, or null (starts the load)
    const k = kondisi(id, role, level, s); if (!k) return null;
    const e = load(k.r, role); return e.ok ? Object.assign({ im: e.im }, k) : null;
  }
  function draw(g, id, s, role, x, y, o = {}) {
    const m = meta(id, s, role); if (!m) return false;
    const level = o.level == null ? 1 : o.level, form = P[id].form;
    if (form === 'cone' && level <= 0) return true;         // a finished cone is gone
    const kk = kondisiImg(id, role, level, s);
    if (kk) {
      // same canvas as the product art: its own grip / table anchor; the neutral cup stands on the product's bottom
      const r = kk.r, sc = o.scale || 1;
      if (!kk.netral) { const ay = o.base ? m.bbox[3] : m.ay; g.drawImage(kk.im, x - m.ax * sc, y - ay * sc, r.w * sc, r.h * sc); return true; }
      const k = sc;                                          // Codex drew it at world scale (64 px, 1 px = 1 unit)
      const bx = x + ((m.bbox[0] + m.bbox[2]) / 2 - m.ax) * sc, by = o.base ? y : y + (m.bbox[3] - m.ay) * sc;
      g.drawImage(kk.im, bx - (r.bbox[0] + r.bbox[2]) / 2 * k, by - r.bbox[3] * k, r.w * k, r.h * k); return true;
    }
    const im = img(id, s, role); if (!im) return false;
    const src = levelCanvas(m, im, form, level), k = o.scale || 1;
    const ay = o.base ? m.bbox[3] : m.ay;
    g.drawImage(src, x - m.ax * k, y - ay * k, m.w * k, m.h * k);
    return true;
  }

  return {
    size, meta, file, img, preload, note, draw, levelCanvas, kondisi, kondisiImg, has: id => !!P[id], ids: Object.keys(P),
    stats: () => ({ ...st, ms: Object.fromEntries(Object.entries(st.ms).map(([k, v]) => [k, { n: v.length, max: v.length ? Math.round(Math.max(...v)) : 0, avg: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0 }])) }),
    table,
  };
};
