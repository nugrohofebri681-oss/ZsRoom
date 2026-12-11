/* Mixue on the ZToko shop modules (P1.3). Everything shop-specific is configuration here: the catalog data, the
 * asset table of the approved-for-integration product art (PR #103, still approved:false until the owner reviews),
 * the cashier kicker and the tables of the R2 room. The gameplay that uses them is kota/mixue.js.
 * Another shop (e.g. D'Mentai, later) makes its own file like this one with its own data, art and tables.
 */
const ZMixueToko = (() => {
  'use strict';
  if (typeof ZToko !== 'object' || typeof MIXUE_KATALOG !== 'object' || typeof MIXUE_ASET !== 'object') return null;
  const aset = ZToko.Aset(MIXUE_ASET);
  const shop = ZToko.Katalog({ data: MIXUE_KATALOG, aset, id: 'mxShop', kicker: 'MIXUE · KASIR', ticketPrefix: 'A-', maxItems: 6 });
  const bawa = ZToko.Bawa({ aset });
  // table tops of the R2 painting (where products stand) and the base line of each table's occluder
  const meja = ZToko.Meja({ aset, tables: { meja2: { x: 385, y: 752, base: 799 }, meja4: { x: 1150, y: 767, base: 814 } } });
  const makan = ZToko.Konsumsi({ aset, forms: MIXUE_KATALOG.forms, id: 'mxEat' });
  return { aset, shop, bawa, meja, makan };
})();
// the P1.2 name of the catalog, kept for tests and tools
const ZMixuePesan = ZMixueToko ? ZMixueToko.shop : null;
