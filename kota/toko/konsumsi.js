/* ZToko.Konsumsi — eating / drinking a shop product at the table (P1.3 API, on the universal P1.4 popup).
 *
 * Since P1.4C the animation lives in inti/konsumsi.js (ZKonsumsi: one popup per tool, the level changes at the
 * swallow cue, cancel keeps what was eaten) so the same scene plays at a shop table, at home, anywhere. This adapter
 * keeps the P1.3 calls of the shops:
 *   const K = ZToko.Konsumsi({ aset, forms, id })
 *   K.open(item, { onStep(level), onPut(item), onDone(item) })   K.step()  K.put()  K.close()  K.item  K.busy  K.isOpen
 * ✕ / Esc in the popup counts as "put it back on the table" (onPut), never as losing the product.
 */
var ZToko = window.ZToko || (window.ZToko = {});
ZToko.Konsumsi = function (cfg) {
  'use strict';
  function open(item, cb = {}) {
    const inst = ZTas.adopsi(item);
    ZTas.pindah(inst, { w: 'pakai' });
    return ZKonsumsi.buka(inst, { kicker: cfg.kicker || 'Di meja', taruh: 'Taruh di meja',
      onLangkah: l => cb.onStep && cb.onStep(l, inst), onTaruh: (it, info) => cb.onPut && cb.onPut(it, info), onSelesai: (it, info) => cb.onDone && cb.onDone(it, info) });
  }
  return { open, close: () => ZKonsumsi.tutup(), step: () => ZKonsumsi.langkah(), put: () => ZKonsumsi.taruh(),
    get item() { return ZKonsumsi.item; }, get busy() { return ZKonsumsi.sibuk; }, get isOpen() { return ZKonsumsi.isOpen; } };
};
