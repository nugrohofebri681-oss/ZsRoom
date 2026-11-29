/* Camera: smooth follow with dead-zone, bounds clamping, user zoom (fit .. fit*2.4),
   minimum on-screen character size so phones are never "too far" nor "too close". */
(function () {
  'use strict';
  const cam = { x: 0, y: 0, zoom: 1, user: 1, vw: 1, vh: 1, fit: 1, minZ: 1, maxZ: 2, bounds: null, content: null };
  const CHAR_H = 104;            // Zila's on-screen height in world px
  const MIN_CHAR_CSS = 54;       // never render Zila smaller than this (css px)

  cam.resize = function (vw, vh) { cam.vw = vw; cam.vh = vh; cam.recalc(); };
  cam.setScene = function (scene) {
    cam.bounds = { x: scene.origin[0], y: scene.origin[1], w: scene.size[0], h: scene.size[1] };
    cam.content = scene.content || cam.bounds;
    cam.recalc();
  };
  cam.recalc = function () {
    if (!cam.content) return;
    const c = cam.content;
    // leave room for the desktop side panels when they are shown
    const compact = document.body.classList.contains('compact');
    const sidePad = compact ? 0 : Math.min(470, cam.vw * 0.3);
    cam.padB = compact ? 0 : 96;   // keep the hotbar from covering the bottom wall/door
    cam.fit = Math.min((cam.vw - sidePad) / c.w, (cam.vh - 24 - cam.padB) / c.h);
    const minChar = cam.vh > cam.vw ? 66 : MIN_CHAR_CSS;   // portrait phones: a bit closer, camera follows sideways
    cam.minZ = Math.max(cam.fit, minChar / CHAR_H);
    cam.maxZ = Math.max(cam.minZ * 2.4, 1.6);
    cam.zoom = ZR.clamp(cam.minZ * cam.user, cam.minZ, cam.maxZ);
  };
  cam.zoomBy = function (f) {
    cam.user = ZR.clamp(cam.user * f, 1, cam.maxZ / cam.minZ);
    cam.recalc();
    ZR.emit('camera:zoom', cam.user);
  };
  cam.setUserZoom = function (u) { cam.user = u || 1; cam.recalc(); };
  function clampAxis(center, viewSize, bMin, bSize) {
    if (viewSize >= bSize) return bMin + bSize / 2;           // scene smaller than view: center it
    return ZR.clamp(center, bMin + viewSize / 2, bMin + bSize - viewSize / 2);
  }
  cam.follow = function (tx, ty, dt, snap) {
    const viewW = cam.vw / cam.zoom, viewH = (cam.vh - (cam.padB || 0)) / cam.zoom, c = cam.content, shift = (cam.padB || 0) / 2 / cam.zoom;
    let gx = clampAxis(tx, viewW, c.x, c.w), gy = clampAxis(ty - 40, viewH, c.y, c.h) + shift;
    if (snap) { cam.x = gx; cam.y = gy; return; }
    // dead-zone: only chase when the target leaves the inner 30% box
    const dzx = viewW * 0.15, dzy = viewH * 0.12;
    const ex = gx - cam.x, ey = gy - cam.y;
    const wantX = Math.abs(ex) > dzx ? gx - Math.sign(ex) * dzx : cam.x;
    const wantY = Math.abs(ey) > dzy ? gy - Math.sign(ey) * dzy : cam.y;
    const k = 1 - Math.exp(-dt * 6);
    cam.x += (wantX - cam.x) * k; cam.y += (wantY - cam.y) * k;
    cam.x = clampAxis(cam.x, viewW, c.x, c.w); cam.y = clampAxis(cam.y - shift, viewH, c.y, c.h) + shift;
  };
  cam.toWorld = (sx, sy) => ({ x: cam.x + (sx - cam.vw / 2) / cam.zoom, y: cam.y + (sy - cam.vh / 2) / cam.zoom });
  cam.toScreen = (wx, wy) => ({ x: (wx - cam.x) * cam.zoom + cam.vw / 2, y: (wy - cam.y) * cam.zoom + cam.vh / 2 });
  cam.view = () => ({ x: cam.x - cam.vw / 2 / cam.zoom, y: cam.y - cam.vh / 2 / cam.zoom, w: cam.vw / cam.zoom, h: cam.vh / cam.zoom });
  ZR.camera = cam;
})();
