/* ZTempat — surfaces where items can be put down and stay (P1.4A placement). Any map: room desk, tea table,
 * vanity, shelf, the Mixue tables, later a dining table at home or a cafe table in the mall.
 *
 *   ZTempat.daftar({ id, map, name, kind, x, y, base, slots, reach })
 *     kind    'meja' | 'rias' | 'rak' | 'lemari' ...  an item stands here when its def.tempat lists the kind
 *     x, y    world point of the surface top (centre); slots = [[dx, dy] ...] offsets, back row first
 *     base    y used to sort the drawing against Zila and the map occluders (normally the occluder base)
 *     reach   [x, y, w, h] where Zila has to stand to use it (optional: then the map decides)
 *   ZTempat.taruh(inst, sid, map) -> placed inst | null   (one unit: a stack in the bag gives one away)
 *   ZTempat.isi(sid, map) -> items in slot order          ZTempat.ambil(inst, to = 'tas') -> inst
 *   ZTempat.muat(inst, sid, map) -> bool                  ZTempat.dekat(map, x, y) -> nearest reachable surface
 *   ZTempat.aktor(map) -> [{ y, draw }]                    drawn by kota/zlok.js (locations) and inti/kamar.js (room)
 *
 * The position, state and identity of a placed item are the instance itself in ZTas (at = { w:'tempat', map, s, o }),
 * so they survive map changes and reloads, and an item is never in two places.
 */
const ZTempat = (() => {
  'use strict';
  const S = new Map();
  const key = (map, id) => map + ':' + id;
  const SLOTS = [[-28, -6], [0, -6], [28, -6], [-30, 8], [2, 8], [32, 8]];
  function daftar(s) { s.slots = s.slots || SLOTS; s.max = s.max || s.slots.length; s.kind = s.kind || 'meja'; S.set(key(s.map, s.id), s); return s; }
  const get = (sid, map) => S.get(key(map || currentMap, sid)) || null;
  const semua = map => [...S.values()].filter(s => !map || s.map === map);
  function isi(sid, map) {
    map = map || currentMap;
    return ZTas.di('tempat', i => i.at.map === map && i.at.s === sid).sort((a, b) => a.at.o - b.at.o);
  }
  function muat(inst, sid, map) {
    const s = get(sid, map); if (!s) return false;
    const d = ZItem.def(inst.type), ok = d && (d.tempat || ['meja']).includes(s.kind);
    return !!ok && isi(sid, s.map).length < s.max;
  }
  function taruh(inst, sid, map) {
    map = map || currentMap; if (!muat(inst, sid, map)) return null;
    const one = inst.qty > 1 ? ZTas.ambilSatu(inst) : inst, list = isi(sid, map);
    const o = list.length ? list[list.length - 1].at.o + 1 : 0;
    return ZTas.pindah(one, { w: 'tempat', map, s: sid, o });
  }
  const ambil = (inst, to = 'tas') => ZTas.pindah(inst, { w: to });
  function dekat(map, x, y) {
    let best = null, bd = 1e9;
    for (const s of semua(map)) {
      if (s.reach) { const [rx, ry, rw, rh] = s.reach; if (x < rx || x > rx + rw || y < ry || y > ry + rh) continue; }
      const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; }
    }
    return best;
  }
  function aktor(map) {
    const out = [];
    for (const s of semua(map)) {
      const list = isi(s.id, map); if (!list.length) continue;
      out.push({ y: s.base + 0.5, draw: () => list.forEach((it, k) => { const [dx, dy] = s.slots[k] || s.slots[s.slots.length - 1]; ZItem.gambar(X, it, s.x + dx, s.y + dy, 0, 'meja'); }) });
    }
    return out;
  }
  return { daftar, get, semua, isi, muat, taruh, ambil, dekat, aktor, SLOTS };
})();
