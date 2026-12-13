/* Mixue on the ZToko shop modules (P1.3). Everything shop-specific is configuration here: the catalog data, the
 * asset table of the approved-for-integration product art (PR #103, still approved:false until the owner reviews),
 * the cashier kicker and the tables of the R2 room. The gameplay that uses them is kota/mixue.js.
 * Another shop (e.g. D'Mentai, later) makes its own file like this one with its own data, art and tables.
 */
const ZMixueToko = (() => {
  'use strict';
  if (typeof ZToko !== 'object' || typeof MIXUE_KATALOG !== 'object' || typeof MIXUE_ASET !== 'object') return null;
  const aset = ZToko.Aset(MIXUE_ASET, { kondisi: typeof ZKONDISI === 'object' ? ZKONDISI.products : null, cupKosong: 'gelas-netral-opak' });
  const shop = ZToko.Katalog({ data: MIXUE_KATALOG, aset, id: 'mxShop', kicker: 'MIXUE · KASIR', ticketPrefix: 'A-', maxItems: 6 });
  const bawa = ZToko.Bawa({ aset });
  // table tops of the R2 painting (where products stand) and the base line of each table's occluder
  // P1.4: the 40 products are item types of the global inventory ('mixue.<id>'), with their size / toppings / level
  const byId = {}; for (const p of MIXUE_KATALOG.products) byId[p.id] = p;
  const F = MIXUE_KATALOG.forms;
  ZItem.jenis('mixue.', id => {
    const p = byId[id]; if (!p) return null;
    const f = F[p.form];
    return {
      name: p.name, desc: p.desc, cat: f.act === 'drink' ? 'minuman' : 'makanan', price: p.price, data: p, stack: true,
      konsumsi: { tool: f.tool, steps: f.steps, empty: f.empty, act: f.act }, tempat: ['meja'],
      art: {
        // icon / detail: the 512 px catalog card at the item's level; world: the 64 px table art on its anchor
        draw(g, i, x, y, size, role, o = {}) {
          const level = o.level != null ? o.level : i.level;
          if (role === 'meja') return aset.draw(g, id, i.size, 'table', x, y, { level });
          const m = aset.meta(id, i.size, 'catalog'), im = aset.img(id, i.size, 'catalog'); if (!m || !im) return false;
          if (p.form === 'cone' && level <= 0.001) return true;
          const kk = aset.kondisiImg(id, 'catalog', level, i.size);  // Codex stage art (P-E / M1) where it exists, per size
          if (kk) { g.drawImage(kk.im, x, y, size, size); return true; }
          g.drawImage(aset.levelCanvas(m, im, p.form, level), x, y, size, size); return true;
        },
        bbox(i) { const m = aset.meta(id, i.size, 'catalog'); return m ? m.bbox.map(v => v / m.w) : null; },
      },
    };
  });
  ZTas.adopter(o => (o && o.product && byId[o.product.id] ? 'mixue.' + o.product.id : null));
  const meja = ZToko.Meja({ aset, map: 'mixue', tables: { meja2: { x: 385, y: 752, base: 799, name: 'Meja kiri depan' }, meja4: { x: 1150, y: 767, base: 814, name: 'Meja kanan depan' } } });
  const makan = ZToko.Konsumsi({ aset, forms: MIXUE_KATALOG.forms, id: 'mxEat', kicker: 'Mixue · di meja' });
  return { aset, shop, bawa, meja, makan };
})();
// the P1.2 name of the catalog, kept for tests and tools
const ZMixuePesan = ZMixueToko ? ZMixueToko.shop : null;
