/* ZToko.Meja — products standing on a shop's tables (P1.3, on the global P1.4 placement since P1.4A).
 *
 * The tables are ZTempat surfaces of the shop's map (inti/tempat.js): what stands on them is the item instance itself
 * in the global inventory (ZTas, at = { w:'tempat', map, s }), so it keeps its fill level, survives leaving the shop
 * and a reload, and is drawn by the location layer (kota/zlok.js -> ZTempat.aktor). Up to six places per table,
 * back row first. A plain shop item ({ product, size, toppings, level }) put here joins the inventory (ZTas.adopsi).
 *
 *   const M = ZToko.Meja({ aset, map, tables: { id: { x, y, base, name } } })
 *   M.put(id, items) -> n placed   M.take(id, i) -> item (now held 'lepas' until the caller decides)   M.items(id)
 *   M.empties(id)  M.full(id)  M.clean(id) -> removed empties   M.spaces(id)   M.reset() (tests: clears the tables)
 */
var ZToko = window.ZToko || (window.ZToko = {});
ZToko.Meja = function (cfg) {
  'use strict';
  const T = cfg.tables, MAP = cfg.map || 'mixue', MAX = 6;
  const SLOTS = [[-28, -6], [0, -6], [28, -6], [-30, 8], [2, 8], [32, 8]];   // back row (further), then front row
  for (const id in T) ZTempat.daftar({ id, map: MAP, name: T[id].name || 'Meja', kind: 'meja', x: T[id].x, y: T[id].y, base: T[id].base, slots: SLOTS, max: MAX });
  const isEmpty = it => it.level <= 0.001;
  const items = id => (T[id] ? ZTempat.isi(id, MAP) : []);
  const spaces = id => MAX - items(id).length;
  function put(id, list) {
    let n = 0;
    for (const it of list) { if (spaces(id) <= 0) break; const inst = ZTas.adopsi(it); if (ZTempat.taruh(inst, id, MAP)) n++; }
    return n;
  }
  function take(id, i) { const it = items(id)[i]; if (!it) return null; return ZTas.pindah(it, { w: 'lepas' }); }
  const empties = id => items(id).filter(isEmpty);
  const full = id => items(id).filter(it => !isEmpty(it));
  function clean(id) { const e = empties(id); for (const it of e) ZTas.pindah(it, { w: 'lepas' }); return e; }
  const reset = () => { for (const id in T) for (const it of items(id)) ZTas.hapus(it); };
  return { put, take, items, empties, full, clean, actors: () => [], reset, spaces, tables: T, MAX, map: MAP };
};
