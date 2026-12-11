/* ZAksi — context resolver + interaction controller for items (P1.4B).
 *
 *   ZAksi.konteks() -> { map, permukaan, dekat, duduk }   where Zila is and what is around her right now
 *   ZAksi.daftar(inst, ctx) -> [{ id, label, sub, primary, ghost, bahaya, fn }]   the verbs that make sense now
 *   ZAksi.jalankan(inst, id, ctx)                          run one verb (the inventory UI and tests use this)
 *   ZAksi.tambah({ id, label, sub, when(inst, ctx), fn(inst, ctx), urut })   register a verb (a map, a feature)
 *
 * Built-in verbs: minum / makan (consumable with something left), letakkan (a free surface in reach that accepts it),
 * simpan (carried -> bag), buang (not for story items; asks twice), plus the type's own verbs (def.aksi ids that
 * some module registered: pakai, berikan, buka, baca, lihat-foto ...). Detail is always the inventory's own view.
 * An action never silently drops an item: every path ends in the bag, on a surface, in use, or deleted on purpose.
 */
const ZAksi = (() => {
  'use strict';
  const extra = [];
  function konteks() {
    const map = typeof currentMap === 'string' ? currentMap : 'room';
    const permukaan = typeof ZTempat === 'object' && typeof P === 'object' ? ZTempat.dekat(map, P.x, P.y) : null;
    let dekat = null;
    try { if (map === 'room' && typeof ROOM_NEAREST === 'function') { const o = ROOM_NEAREST(); dekat = o && o.id; } else if (typeof ZLok === 'object' && ZLok.target) dekat = ZLok.target.id; } catch (_) {}
    return { map, permukaan, dekat, duduk: !!(typeof ZV2 === 'object' && ZV2.seat) };
  }
  const kons = i => (ZItem.def(i.type) || {}).konsumsi;
  function konsumsi(i, ctx, done) {
    const asal = i.at && i.at.w === 'tangan' ? 'tangan' : 'tas';      // the short form (no reviewed art) puts it back here
    const one = i.qty > 1 ? ZTas.ambilSatu(i) : i;
    ZTas.pindah(one, { w: 'pakai' });
    const back = it => (asal === 'tangan' ? ZTas.pindah(it, { w: 'tangan' }) : ZTas.simpan(it));
    const s = ctx.permukaan && ZTempat.muat(one, ctx.permukaan.id, ctx.map) ? ctx.permukaan : null;
    return ZKonsumsi.buka(one, {
      kicker: ctx.map === 'room' ? 'Di kamar' : 'Bawaan',
      taruh: s ? 'Taruh di ' + s.name.toLowerCase() : 'Simpan dulu',
      onTaruh: (it, info) => { if (info && info.ringkas) back(it); else if (s && ZTempat.taruh(it, s.id, ctx.map)) ZSuara.main('taruh'); else ZTas.simpan(it); done && done(it); },
      onSelesai: (it, info) => {
        const k = kons(it);
        if (k && k.empty === 'cup') { if (info && info.ringkas) back(it); else if (s && ZTempat.taruh(it, s.id, ctx.map)) ZSuara.main('taruh'); else ZTas.simpan(it); }
        else ZTas.hapus(it);                                 // a cone is eaten with the ice cream: nothing left
        done && done(it);
      },
    });
  }
  function daftar(i, ctx = konteks()) {
    const d = ZItem.def(i.type) || {}, out = [], k = kons(i), placed = i.at.w === 'tempat';
    if (k && i.level > 0.001 && !placed) out.push({ id: k.act === 'drink' ? 'minum' : 'makan', label: k.act === 'drink' ? 'Minum' : 'Makan', sub: 'sisa ' + Math.round(i.level * 100) + '%', primary: true, urut: 0 });
    for (const x of extra) if ((d.aksi || []).includes(x.id) || x.semua) { if (!x.when || x.when(i, ctx)) out.push(Object.assign({ urut: 5 }, x)); }
    if (placed) out.push({ id: 'ambil', label: 'Ambil kembali', sub: 'masuk tas', urut: 1 });
    else if (ctx.permukaan && ZTempat.muat(i, ctx.permukaan.id, ctx.map)) out.push({ id: 'letakkan', label: 'Letakkan', sub: 'di ' + ctx.permukaan.name.toLowerCase(), urut: 6 });
    if (i.at.w === 'tangan') out.push({ id: 'simpan', label: 'Simpan ke tas', urut: 7 });
    if (!d.cerita && !placed) out.push({ id: 'buang', label: 'Buang', sub: i.qty > 1 ? 'satu' : null, ghost: true, bahaya: true, urut: 9 });
    out.sort((a, b) => a.urut - b.urut);
    if (out.length && !out.some(a => a.primary)) out[0].primary = true;
    return out;
  }
  function jalankan(i, id, ctx = konteks(), done) {
    const d = ZItem.def(i.type) || {};
    switch (id) {
      case 'minum': case 'makan': return konsumsi(i, ctx, done);
      case 'letakkan': { const r = ctx.permukaan && ZTempat.taruh(i, ctx.permukaan.id, ctx.map); if (r) ZSuara.main('taruh'); return !!r; }
      case 'ambil': ZTempat.ambil(i, 'tas'); ZSuara.main('masuk'); return true;
      case 'simpan': ZTas.simpan(i); ZSuara.main('masuk'); return true;
      case 'buang': if (d.cerita) return false; ZTas.hapus(i, 1); ZSuara.main('keluar'); return true;
    }
    const x = extra.find(a => a.id === id); return x ? x.fn(i, ctx, done) : false;
  }
  return { konteks, daftar, jalankan, tambah: a => extra.push(a) };
})();
