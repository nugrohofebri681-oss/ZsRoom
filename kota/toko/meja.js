/* ZToko.Meja — products standing on tables (P1.3, reusable for every shop).
 *
 * Each table has a top (the point where products stand, world units) and the base line of its art occluder, so the
 * products are drawn on the table and behind anything in front of it. Products use the 'table' art (64 px, anchor on
 * the bottom) at the chosen size. Up to six places per table, back row first. A product keeps its fill level while it
 * stands on the table, so Zila can put it down half eaten and pick it up again; an empty cup stays as packaging until
 * the table is cleaned.
 *
 *   const M = ZToko.Meja({ aset, tables: { id: { x, y, base } } })
 *   M.put(id, items)  M.take(id, i) -> item   M.items(id)   M.empties(id)   M.clean(id) -> removed empties
 *   M.actors() -> [{y, draw}]   M.reset()
 */
var ZToko = window.ZToko || (window.ZToko = {});
ZToko.Meja = function (cfg) {
  'use strict';
  const A = cfg.aset, T = cfg.tables, MAX = 6;
  const SLOTS = [[-28, -6], [0, -6], [28, -6], [-30, 8], [2, 8], [32, 8]];   // back row (further), then front row
  const on = {}; for (const id in T) on[id] = [];
  const isEmpty = it => it.level <= 0;
  const spaces = id => MAX - on[id].length;
  function put(id, items) {
    const add = items.slice(0, spaces(id));
    on[id].push(...add);
    return add.length;
  }
  const take = (id, i) => on[id].splice(i, 1)[0] || null;
  const items = id => on[id] || [];
  const empties = id => (on[id] || []).filter(isEmpty);
  const full = id => (on[id] || []).filter(it => !isEmpty(it));
  function clean(id) { const e = empties(id); on[id] = on[id].filter(it => !isEmpty(it)); return e; }
  function actors() {
    const out = [];
    for (const id in T) {
      if (!on[id].length) continue;
      const t = T[id];
      out.push({ y: t.base + 0.5, draw: () => {
        on[id].forEach((it, i) => { const [dx, dy] = SLOTS[i]; A.draw(X, it.product.id, it.size, 'table', t.x + dx, t.y + dy, { level: it.level }); });
      } });
    }
    return out;
  }
  const reset = () => { for (const id in T) on[id] = []; };
  return { put, take, items, empties, full, clean, actors, reset, spaces, tables: T, MAX };
};
