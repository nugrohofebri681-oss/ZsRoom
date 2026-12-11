/* ZTas — Zila's global inventory (P1.4A): one store for every map, persistent, versioned.
 *
 * What Zila owns are instances of item types (inti/item.js). Each instance keeps its own state, so a Brown Sugar
 * Milk Tea at 100 % and one at 40 % are two entries; identical ones in the bag share one entry with qty.
 *
 *   inst = { uid, type, qty, size, toppings, level, cond, at, src, own, price, meta, t }
 *     size / toppings   variant + options (e.g. 'L', ['boba'])          level  0..1 for consumables (null otherwise)
 *     cond              'baik' | 'dibuka' | 'layu' ... (free text per item)  own  'zila' | 'hadiah:<from>' ...
 *     src               where it came from { map, ticket, t }           meta   anything else (JSON only)
 *     at                where it is now:
 *        { w: 'tas' }                         in the bag (the inventory grid)
 *        { w: 'tangan' }                      carried visibly in the world (contextual, e.g. the Mixue tray)
 *        { w: 'pakai' }                       in use right now (being eaten in a popup); never saved as such
 *        { w: 'tempat', map, s, o }           standing on surface s of a map (inti/tempat.js), o = order on it
 *   inst.product   (not saved) the owner module's data for the type, e.g. the Mixue catalog product
 *
 *   ZTas.buat(type, fields) -> inst      ZTas.adopsi(obj) -> inst (a plain shop item {product,size,...} becomes one)
 *   ZTas.list(filter) / di(w, test)      ZTas.tas() bag   ZTas.pegang() carried   ZTas.cari(uid)
 *   ZTas.pindah(inst, at)  ZTas.simpan(inst|list)  ZTas.ambilSatu(inst) -> 1 split from a stack
 *   ZTas.ubah(inst, patch)  ZTas.hapus(inst, n)  ZTas.on(fn)   ZTas.ekspor() / ZTas.impor(data)   ZTas.cek() -> problems
 *
 * Storage: localStorage 'zsroom-tas-v1' = { v, n, items }. Loaded on first use (after every script has registered
 * its types and starter items). Unknown future versions and broken JSON are kept aside, never overwritten blindly.
 * Items carried or in use when the page closes are back in the bag on the next load: nothing is lost, no duplicate.
 */
const ZTas = (() => {
  'use strict';
  const KEY = 'zsroom-tas-v1', V = 1;
  const FIELDS = ['uid', 'type', 'qty', 'size', 'toppings', 'level', 'cond', 'at', 'src', 'own', 'price', 'meta', 't'];
  let items = null, n = 0, timer = 0, lastError = null;
  const subs = new Set(), adopters = [], awal = [];

  // ------------------------------------------------------------- persistence
  function read() {
    let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { lastError = 'storage'; }
    if (raw == null) return null;
    try { return JSON.parse(raw); } catch (e) {
      try { localStorage.setItem(KEY + '-rusak-' + Date.now(), raw); } catch (_) {}      // keep the broken save aside
      lastError = 'json'; return null;
    }
  }
  // migrations: from version k to k+1. v0 = no inventory yet (every save from before P1.4).
  const MIGRASI = {
    0: d => ({ v: 1, n: 0, items: [], seeded: false, from: d && d.v != null ? d.v : 'none' }),
  };
  function load() {
    if (items) return;
    let d = read(), fresh = !d;
    if (d && d.v > V) { lastError = 'newer'; try { localStorage.setItem(KEY + '-baru-' + Date.now(), JSON.stringify(d)); } catch (_) {} d = null; }
    if (!d) d = { v: 0 };
    while ((d.v || 0) < V) d = MIGRASI[d.v || 0](d);
    items = []; n = d.n || 0;
    for (const raw of d.items || []) { const i = clean(raw); if (i) items.push(hydrate(i)); }
    for (const i of items) if (i.at.w !== 'tempat' && i.at.w !== 'tas') i.at = { w: 'tas' };   // carried / in use -> bag
    dedupe();
    if (!d.seeded) { for (const s of awal) if (!items.some(i => i.type === s.type && i.src && i.src.awal)) put(make(s.type, Object.assign({ src: { awal: true } }, s))); }
    if (fresh || !d.seeded || d.from !== undefined) save(true);
  }
  function clean(raw) {
    if (!raw || typeof raw.type !== 'string') return null;
    const i = {}; for (const f of FIELDS) if (raw[f] !== undefined) i[f] = raw[f];
    i.uid = typeof i.uid === 'string' ? i.uid : uid(); i.qty = Math.max(1, Math.floor(+i.qty || 1));
    i.at = i.at && typeof i.at === 'object' ? i.at : { w: 'tas' };
    if (i.level != null) i.level = Math.max(0, Math.min(1, +i.level));
    return i;
  }
  function dedupe() { const seen = new Set(); items = items.filter(i => { if (seen.has(i.uid)) return false; seen.add(i.uid); return true; }); }
  function data() { return { v: V, n, seeded: true, items: items.map(pick) }; }
  const pick = i => { const o = {}; for (const f of FIELDS) if (i[f] !== undefined && i[f] !== null) o[f] = i[f]; if (o.at && o.at.w === 'pakai') o.at = { w: 'tas' }; return o; };
  function save(now) {
    clearTimeout(timer);
    const w = () => { try { localStorage.setItem(KEY, JSON.stringify(data())); } catch (e) { lastError = 'write'; } };
    if (now) w(); else timer = setTimeout(w, 250);
  }
  addEventListener('pagehide', () => { if (items) save(true); });

  // ------------------------------------------------------------- instances
  const uid = () => 'i' + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 5);
  function hydrate(i) {
    if (!Object.getOwnPropertyDescriptor(i, 'product')) Object.defineProperty(i, 'product', { configurable: true, enumerable: false, get() { const d = ZItem.def(this.type); return d ? d.data : undefined; } });
    return i;
  }
  function make(type, f = {}) {
    const d = ZItem.def(type);
    const i = { uid: uid(), type, qty: Math.max(1, f.qty || 1), t: Date.now() };
    for (const k of ['size', 'toppings', 'cond', 'src', 'own', 'price', 'meta']) if (f[k] !== undefined) i[k] = f[k];
    i.level = f.level != null ? f.level : d && d.konsumsi ? 1 : null;
    if (i.level == null) delete i.level;
    i.at = f.at || { w: 'tas' };
    return hydrate(i);
  }
  const sig = i => [i.type, i.size || '', (i.toppings || []).slice().sort().join('+'), i.level == null ? '' : i.level.toFixed(3), i.cond || '', i.own || '', JSON.stringify(i.meta || null)].join('|');
  function put(i) {
    const d = ZItem.def(i.type);
    if (i.at.w === 'tas' && (!d || d.stack !== false)) {
      const s = sig(i), same = items.find(x => x !== i && x.at.w === 'tas' && sig(x) === s);
      if (same) { same.qty += i.qty; const k = items.indexOf(i); if (k >= 0) items.splice(k, 1); emit('ubah', same); save(); return same; }
    }
    if (!items.includes(i)) items.push(i);
    emit('tambah', i); save(); return i;
  }
  function buat(type, f) { load(); if (!ZItem.def(type)) throw new Error('ZTas.buat: unknown type ' + type); return put(make(type, f)); }
  // a plain object from a shop module ({ product, size, toppings, level }) joins the store; the same object is kept
  function adopsi(o) {
    load();
    if (o && items.includes(o)) return o;
    if (o && o.uid && o.type) { o.at = o.at || { w: 'tas' }; o.qty = o.qty || 1; hydrate(o); items.push(o); emit('tambah', o); save(); return o; }
    let type = null; for (const a of adopters) if ((type = a(o))) break;
    if (!type) throw new Error('ZTas.adopsi: unknown item');
    o.uid = uid(); o.type = type; o.qty = o.qty || 1; o.t = Date.now(); o.at = o.at || { w: 'tas' }; if (o.level == null && ZItem.def(type).konsumsi) o.level = 1;
    items.push(o); emit('tambah', o); save(); return o;
  }
  function pindah(i, at) {
    load(); if (!items.includes(i)) adopsi(i);
    i.at = Object.assign({}, at);
    if (at.w === 'tas') return put(i);
    emit('pindah', i); save(); return i;
  }
  const simpan = x => (Array.isArray(x) ? x : [x]).map(i => pindah(i, { w: 'tas' }));
  function ambilSatu(i) {
    load(); if (i.qty <= 1) return i;
    i.qty--; const one = hydrate(Object.assign(clean(JSON.parse(JSON.stringify(pick(i)))), { uid: uid(), qty: 1 }));
    items.push(one); emit('ubah', i); save(); return one;
  }
  function ubah(i, patch) { load(); Object.assign(i, patch); emit('ubah', i); save(); return i; }
  function hapus(i, k) {
    load(); const at = items.indexOf(i); if (at < 0) return false;
    if (k && i.qty > k) { i.qty -= k; emit('ubah', i); } else { items.splice(at, 1); emit('hapus', i); }
    save(); return true;
  }
  const list = (f = () => true) => { load(); return items.filter(f); };
  const di = (w, f = () => true) => list(i => i.at.w === w && f(i));
  function emit(kind, i) { for (const fn of subs) { try { fn(kind, i); } catch (e) { console.error(e); } } }
  function cek() {
    load(); const out = [], seen = new Set();
    for (const i of items) {
      if (seen.has(i.uid)) out.push('uid ganda ' + i.uid); seen.add(i.uid);
      if (!ZItem.def(i.type)) out.push('tipe tak dikenal ' + i.type);
      if (!(i.qty >= 1)) out.push('qty ' + i.uid);
      if (i.level != null && !(i.level >= 0 && i.level <= 1)) out.push('level ' + i.uid);
    }
    return out;
  }
  return {
    KEY, V, buat, adopsi, pindah, simpan, ambilSatu, ubah, hapus, list, di, cek,
    tas: f => di('tas', f), pegang: f => di('tangan', f), cari: u => list(i => i.uid === u)[0] || null,
    on: fn => (subs.add(fn), () => subs.delete(fn)),
    adopter: fn => adopters.push(fn), awal: s => awal.push(s),
    simpanSekarang: () => { load(); save(true); },
    ekspor: () => { load(); return JSON.parse(JSON.stringify(data())); },
    impor(d) { items = null; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} load(); emit('muat', null); },
    muatUlang() { items = null; load(); emit('muat', null); },
    get galat() { return lastError; },
    get jumlah() { load(); return items.reduce((a, i) => a + i.qty, 0); },
  };
})();
