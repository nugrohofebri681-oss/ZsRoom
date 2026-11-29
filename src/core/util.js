/* ZR — Zila's Room Remaster namespace + small helpers + event bus.
   Classic scripts (no bundler) so the game also runs from file:// and on any static host. */
(function () {
  'use strict';
  const ZR = (window.ZR = window.ZR || {});
  ZR.VERSION = '9.0.0-remaster';

  ZR.$ = (id) => document.getElementById(id);
  ZR.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  ZR.lerp = (a, b, t) => a + (b - a) * t;
  ZR.rand = (a, b) => a + Math.random() * (b - a);
  ZR.pick = (arr) => arr[(Math.random() * arr.length) | 0];
  ZR.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  ZR.rupiah = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
  ZR.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  ZR.rectsOverlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  ZR.distToRect = (px, py, r) => {
    const cx = Math.max(r.x, Math.min(px, r.x + r.w));
    const cy = Math.max(r.y, Math.min(py, r.y + r.h));
    return Math.hypot(px - cx, py - cy);
  };
  /* deterministic RNG for per-day content */
  ZR.seeded = (seed) => () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  /* ---------- event bus */
  const handlers = {};
  ZR.on = (name, fn) => ((handlers[name] = handlers[name] || []).push(fn), () => ZR.off(name, fn));
  ZR.off = (name, fn) => { const h = handlers[name]; if (h) h.splice(h.indexOf(fn) >>> 0, 1); };
  ZR.emit = (name, data) => {
    (handlers[name] || []).slice().forEach((fn) => { try { fn(data); } catch (e) { console.error('[ZR]', name, e); } });
    (handlers['*'] || []).slice().forEach((fn) => { try { fn(name, data); } catch (e) { console.error(e); } });
  };

  /* ---------- busy lock: while > 0 the player cannot move / start new interactions */
  ZR.busy = 0;
  ZR.lock = async (fn) => {
    ZR.busy++;
    try { return await fn(); } finally { ZR.busy = Math.max(0, ZR.busy - 1); }
  };

  /* ---------- tiny DOM helpers */
  ZR.show = (el, on = true) => { (typeof el === 'string' ? ZR.$(el) : el).classList.toggle('on', on); };
  ZR.isTouch = () => matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
})();
