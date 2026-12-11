/* ZItem — item registry for the global inventory (P1.4A). Shared by every map: room, house, shops, campus, trips.
 *
 * Categories are configuration (ZItem.KATEGORI), not code paths: a new category is one entry here.
 * An item TYPE is a definition; what Zila owns are INSTANCES of it (inti/tas.js) with their own state.
 *
 *   ZItem.daftar(type, def)                 register one type
 *   ZItem.jenis(prefix, resolve)            register a family lazily: resolve(rest) -> def  (e.g. 'mixue.' -> 40 products)
 *   ZItem.def(type)                         the definition (or null)
 *   ZItem.kat(inst)                         category of an instance (an empty cup is 'sampah', whatever it was)
 *   ZItem.nama(inst) / ZItem.ket(inst)      name / one-line description as the instance is now
 *   ZItem.gambar(g, inst, x, y, size, role, {level}) draw the item art into a box (role 'ikon' | 'detail'), or
 *                                         standing on a world point (role 'meja': bottom-centre on x, y)
 *   ZItem.bbox(inst) -> [x0, y0, x1, y1]    where the drawing sits in its box (0..1), e.g. the straw tip = y0
 *   ZItem.tahap(inst)                       consumption stage: 'penuh' | 'sebagian' | 'setengah' | 'hampir' | 'kosong'
 *
 * def = {
 *   name, desc, cat,                        category id from KATEGORI
 *   art: { src } | { draw(g, inst, x, y, size, role) },   (lazy: an image loads the first time it is drawn)
 *   stack: true,                            identical instances (same state) share one slot with qty
 *   cerita: false,                          story item: cannot be thrown away (no 'buang' action)
 *   konsumsi: { tool: 'sedotan'|'sendok'|'jilat'|'gigit', steps, empty: 'cup'|'habis'|null, act: 'drink'|'eat' },
 *   tempat: ['meja', 'rias', 'rak', ...],   surfaces it may stand on (inti/tempat.js); [] = cannot be placed
 *   aksi: ['pakai', 'berikan', 'buka', ...],extra verbs; the resolver (inti/aksi.js) adds the usual ones
 *   price, data                             data = anything the owner module needs (e.g. the shop product)
 * }
 */
const ZItem = (() => {
  'use strict';
  // order = tab order in the inventory; ikon = small glyph used until the category has its own icon art
  const KATEGORI = {
    makanan: { label: 'Makanan', ikon: '🍦' }, minuman: { label: 'Minuman', ikon: '🧋' },
    makeup: { label: 'Makeup', ikon: '💄' }, skincare: { label: 'Skincare', ikon: '🧴' },
    hadiah: { label: 'Hadiah', ikon: '🎁' }, bunga: { label: 'Bunga', ikon: '💐' },
    pribadi: { label: 'Pribadi', ikon: '👛' }, buku: { label: 'Buku & alat tulis', ikon: '📒' },
    belanja: { label: 'Belanjaan', ikon: '🛍️' }, koleksi: { label: 'Koleksi', ikon: '✨' },
    kenangan: { label: 'Foto & kenangan', ikon: '📷' }, cerita: { label: 'Barang cerita', ikon: '🔖' },
    alat: { label: 'Alat', ikon: '🧸' }, sampah: { label: 'Kemasan kosong', ikon: '🗑️' },
  };
  const defs = new Map(), kinds = [], imgs = new Map();
  function daftar(type, d) { d.type = type; d.cat = KATEGORI[d.cat] ? d.cat : 'pribadi'; if (d.stack === undefined) d.stack = true; defs.set(type, d); return d; }
  function jenis(prefix, resolve) { kinds.push([prefix, resolve]); }
  function def(type) {
    if (!type) return null;
    let d = defs.get(type); if (d) return d;
    for (const [p, r] of kinds) if (type.startsWith(p)) { const x = r(type.slice(p.length)); if (x) return daftar(type, x); }
    return null;
  }
  const isEmpty = i => i.level != null && i.level <= 0.001;
  const kosongJadi = (d, i) => d && d.konsumsi && d.konsumsi.empty === 'cup' && isEmpty(i);
  function kat(i) { const d = def(i.type); return kosongJadi(d, i) ? 'sampah' : d ? d.cat : 'pribadi'; }
  function nama(i) { const d = def(i.type); if (!d) return 'Barang tak dikenal'; return kosongJadi(d, i) ? 'Gelas kosong ' + d.name : d.name; }
  function ket(i) {
    const d = def(i.type); if (!d) return '';
    if (kosongJadi(d, i)) return 'Kemasan kosong. Bisa disimpan dulu, ditaruh, atau dibuang ke tempat sampah.';
    return d.desc || '';
  }
  function tahap(i) {
    if (i.level == null) return null;
    const l = i.level; return l <= 0.001 ? 'kosong' : l >= 0.999 ? 'penuh' : l > 0.6 ? 'sebagian' : l > 0.35 ? 'setengah' : 'hampir';
  }
  function image(src) {
    let e = imgs.get(src); if (e) return e.ok ? e.im : null;
    const im = new Image(); im.decoding = 'async'; e = { im, ok: false }; im.onload = () => { e.ok = true; }; im.src = src; imgs.set(src, e); return null;
  }
  // draw into the box (x, y, size): centred, aspect kept; returns false while the art is loading
  function gambar(g, i, x, y, size, role = 'ikon', opt = {}) {
    const d = def(i.type); if (!d || !d.art) return false;
    if (d.art.draw) return d.art.draw(g, i, x, y, size, role, opt) !== false;
    const im = image(d.art.src); if (!im) return false;
    if (role === 'meja') {                                  // world: bottom-centre on (x, y), height in world units
      const h = d.art.h || 20, w = im.naturalWidth / im.naturalHeight * h;
      g.drawImage(im, x - w / 2, y - h, w, h); return true;
    }
    const k = Math.min(size / im.naturalWidth, size / im.naturalHeight) * (d.art.fill || 0.86), w = im.naturalWidth * k, h = im.naturalHeight * k;
    g.drawImage(im, x + (size - w) / 2, y + (size - h) / 2, w, h); return true;
  }
  const bbox = i => { const d = def(i.type); return (d && d.art && d.art.bbox && d.art.bbox(i)) || [0.07, 0.07, 0.93, 0.93]; };
  return { KATEGORI, bbox, daftar, jenis, def, kat, nama, ket, tahap, gambar, isEmpty, image, all: () => [...defs.values()] };
})();
