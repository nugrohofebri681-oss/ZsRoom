/* ZDuduk — the universal seated pose in the world (P1.4 Batch P-D, issue #120 / #99). Any map with a chair uses it.
 *
 * Art: Codex PR #124, assets/duduk/manifest.json (status review, approved:false). Seen by players only once the pose
 * is "lolos" and the owner set "approved": true; ?seni=review / sementara shows it for review. Only the outfits
 * delivered in the manifest have the pose; any other outfit (or no approval yet) keeps the old way of each map
 * (the standing sprite at the seat). Nothing is drawn from borrowed art.
 *
 *   ZDuduk.siap(dir)                  the pose for Zila's outfit can be drawn now ('up' = back to the camera, 'down')
 *   ZDuduk.gambar(g, dir, x, y, a)    draw it with the HIP on world point (x, y), alpha a; false while not ready
 *   ZDuduk.duduk({ dir, angkat })     a map seats Zila: the player is drawn seated, hip = (P.x, P.y - angkat)
 *   ZDuduk.berdiri()                  she stands up again (the map's own walk sprite takes over)
 *   ZDuduk.aktif / ZDuduk.di()        the current seat { dir, angkat, map, x, y } or null / she is still on it
 *
 * angkat = how far the hip sits above the floor point the map keeps in P.y (the point that sorts her against the
 * room's occluders), in world units. The chair / table occluders of the map keep covering her as before.
 */
const ZDuduk = (() => {
  'use strict';
  let man = null, aktif = null; const imgs = {};
  const ready = fetch('assets/duduk/manifest.json').then(r => (r.ok ? r.json() : null)).then(m => { man = m; muat(); return m; }).catch(() => null);
  // load the poses of her outfit up front (small), so the first time she sits the pose is already there
  function muat() { const o = man && man.outfits && man.outfits[outfit()]; if (o && boleh()) Object.keys(o.directions).forEach(pose); }
  const outfit = () => (typeof ZSeni === 'object' ? ZSeni.outfit() : 'original');
  const boleh = () => !!man && ((typeof ZSeni === 'object' && ZSeni.mode !== 'pemain') || (man.status === 'lolos' && man.approved === true));
  function pose(dir) {
    if (!boleh()) return null;
    const o = man.outfits && man.outfits[outfit()], d = o && o.directions[dir]; if (!d) return null;
    const src = o.dir + d.file; let im = imgs[src];
    if (!im) { im = imgs[src] = new Image(); im.decoding = 'async'; im.src = src; }
    return im.complete && im.naturalWidth ? { im, d, k: 1 / man.pixelsPerWorldUnit } : null;
  }
  function gambar(g, dir, x, y, a = 1) {
    const p = pose(dir); if (!p) return false;
    const { im, d, k } = p;
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha *= a;
    g.drawImage(im, Math.round(x - d.hip[0] * k), Math.round(y - d.hip[1] * k), im.naturalWidth * k, im.naturalHeight * k);
    g.restore(); return true;
  }
  return {
    ready, siap: dir => !!pose(dir), gambar, muat,
    // the seat is where she is now (map + floor point); walking away from it ends the seated drawing by itself
    duduk(s) { aktif = { dir: s.dir || 'up', angkat: s.angkat || 0, map: typeof currentMap === 'string' ? currentMap : null, x: P.x, y: P.y }; pose(aktif.dir); return aktif; },
    di: () => !!aktif && (typeof currentMap !== 'string' || aktif.map === currentMap) && Math.hypot(P.x - aktif.x, P.y - aktif.y) < 3,
    berdiri() { aktif = null; },
    get aktif() { return aktif; }, get manifest() { return man; },
  };
})();
