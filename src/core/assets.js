/* Asset loader: cached, scene-scoped lazy loading with progress + missing-asset reporting. */
(function () {
  'use strict';
  const cache = new Map();
  const missing = [];
  function load(url) {
    if (cache.has(url)) return cache.get(url).promise;
    const entry = { img: null, promise: null };
    entry.promise = new Promise((resolve) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { entry.img = im; resolve(im); };
      im.onerror = () => { missing.push(url); console.warn('[ZR] missing asset', url); resolve(null); };
      im.src = url;
    });
    cache.set(url, entry);
    return entry.promise;
  }
  async function loadAll(urls, onProgress) {
    let done = 0;
    const out = await Promise.all(urls.map((u) => load(u).then((im) => { done++; onProgress && onProgress(done / urls.length, u); return im; })));
    return out;
  }
  function get(url) { const e = cache.get(url); return e ? e.img : null; }
  function json(url) { return fetch(url).then((r) => r.json()); }
  /* release scene images that are no longer needed (memory on low-end devices) */
  function release(urls) { urls.forEach((u) => { const e = cache.get(u); if (e && e.img) e.img.src = ''; cache.delete(u); }); }
  ZR.assets = { load, loadAll, get, json, release, missing };
})();
