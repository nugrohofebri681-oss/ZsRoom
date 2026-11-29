/* World: scene registry & lifecycle (scene-based lazy loading, release of unused art), collision,
   interaction targeting, tap-to-interact, transitions, rendering, debug overlay. */
(function () {
  'use strict';
  const W = { current: null, debug: false };
  const S = () => ZR.state.data;

  function makeBlocked(sc) {
    return function (nx, ny) {
      const bx = nx - 17, by = ny - 19, bw = 34, bh = 22, w = sc.walk;
      let inside = bx >= w.x0 && bx + bw <= w.x1 && by >= w.y0 && by + bh <= w.y1;
      if (!inside && sc.openings) inside = sc.openings.some((o) => bx > o.x0 && bx + bw < o.x1 && by >= w.y0 && by > o.y0 - 30 && by + bh <= o.y1);
      if (!inside) return true;
      for (const s of sc.solids) if (bx < s.x + s.w && bx + bw > s.x && by < s.y + s.h && by + bh > s.y) return true;
      return false;
    };
  }
  W.init = function () {
    for (const sc of Object.values(ZR.scenes)) { sc.blocked = makeBlocked(sc); sc._grid = null; }
  };

  W.enter = async function (id, spawnKey = 'default', pos) {
    const sc = ZR.scenes[id];
    const prev = W.current;
    await ZR.assets.loadAll([sc.image].concat(sc.preload ? sc.preload() : []));
    if (prev && prev !== sc) ZR.assets.release([prev.image].filter((u) => u !== sc.image && prev.id !== 'bedroom'));
    W.current = sc; S().scene = id;
    const sp = pos ? [pos.x, pos.y, pos.dir] : sc.spawns[spawnKey] || sc.spawns.default;
    ZR.player.place(sp[0], sp[1], sp[2]); ZR.player.pose = null;
    if (sc.blocked(ZR.player.x, ZR.player.y)) { const d = sc.spawns.default; ZR.player.place(d[0], d[1], d[2]); }
    ZR.fx.clear();
    ZR.camera.setScene(sc); ZR.camera.follow(ZR.player.x, ZR.player.y, 0, true);
    ZR.emit('scene:' + id); ZR.emit('scene:enter', sc);
    ZR.hud.location();
  };

  /* door / exit travel with the owner's "otw" motor transition */
  W.travel = async function (dest, spawnKey, txt) {
    const loc = ZR.data.WORLD.flatMap((g) => g.items).find((l) => l.scene === dest);
    ZR.audio.sfx('door');
    const fade = ZR.$('fade'); fade.classList.add('on'); await ZR.sleep(350);
    const otw = ZR.activities.otw((txt && txt.text) || 'sayangg, lagi otw nii hehe', (txt && txt.tiny) || (loc && loc.travel) || '♡');
    fade.classList.remove('on');
    await Promise.all([otw, W.enter(dest, spawnKey)]);
    ZR.time.advanceBy(15); // the trip takes time
    ZR.state.save('travel');
  };

  /* ---------- targeting: original "point in front of Zila" rule, then nearest fallback */
  function hitRects(o) { return o.hit || [o]; }
  W.nearest = function () {
    const sc = W.current, p = ZR.player; if (!sc) return null;
    const reach = 52, v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir];
    const fx = p.x + v[0] * reach, fy = p.y - 18 + v[1] * reach;
    let best = null, bd = 1e9;
    for (const o of sc.interactables) for (const r of hitRects(o)) {
      const inFront = fx > r.x - 25 && fx < r.x + r.w + 25 && fy > r.y - 25 && fy < r.y + r.h + 25;
      // tie-break overlapping rects (e.g. wardrobe vs mirror) by distance to the rect centre
      const d = ZR.distToRect(fx, fy, r) + 0.02 * Math.hypot(fx - (r.x + r.w / 2), fy - (r.y + r.h / 2));
      const near = ZR.distToRect(p.x, p.y - 10, r) < 30;
      if ((inFront || near) && d < bd) { bd = d; best = o; }
    }
    return best;
  };
  W.runInteraction = function (id) {
    if (ZR.busy || !W.current) return;
    ZR.player.cancelPath(); ZR.input.clear();
    const sc = W.current;
    return ZR.lock(async () => { ZR.audio.sfx('select'); try { await sc.interact(id); } finally { ZR.vignette.hide(); } }).catch((e) => console.error('[ZR] interaction', id, e));
  };
  W.tryInteract = function () { const o = W.nearest(); if (o) W.runInteraction(o.id); };

  /* tap / click: walk to floor point, or walk to an object then interact */
  W.tap = function (sx, sy) {
    if (!W.current || ZR.busy) return;
    const w = ZR.camera.toWorld(sx, sy), sc = W.current, p = ZR.player;
    const hit = sc.interactables.find((o) => hitRects(o).some((r) => w.x >= r.x && w.x <= r.x + r.w && w.y >= r.y && w.y <= r.y + r.h));
    if (hit) {
      // already in reach & roughly facing? interact right away
      if (hitRects(hit).some((r) => ZR.distToRect(p.x, p.y - 10, r) < 40)) { p.faceToward(hitRects(hit)[0]); return W.runInteraction(hit.id); }
      const target = approachPoint(hit);
      if (target && p.walkTo(target.x, target.y, () => { p.faceToward(hitRects(hit)[0]); W.runInteraction(hit.id); })) { W.marker = { x: target.x, y: target.y, t: 0 }; return; }
    }
    if (p.walkTo(w.x, w.y)) W.marker = { x: p.path[p.path.length - 1].x, y: p.path[p.path.length - 1].y, t: 0 };
  };
  function approachPoint(o) {
    const sc = W.current, p = ZR.player; let best = null, bd = 1e9;
    for (const r of hitRects(o)) {
      const pts = [];
      for (let x = r.x; x <= r.x + r.w; x += 14) pts.push([x, r.y + r.h + 22], [x, r.y - 8]);
      for (let y = r.y; y <= r.y + r.h + 20; y += 14) pts.push([r.x - 22, y], [r.x + r.w + 22, y]);
      for (const [x, y] of pts) {
        if (sc.blocked(x, y)) continue;
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < bd) { bd = d; best = { x, y }; }
      }
    }
    return best;
  }

  W.update = function (dt) {
    const sc = W.current; if (!sc) return;
    if (sc.update) sc.update(dt);
    if (W.marker) { W.marker.t += dt; if (!ZR.player.path) W.marker = null; }
  };

  /* ---------- rendering */
  W.draw = function (X, now) {
    const sc = W.current, cam = ZR.camera, v = cam.view();
    const im = ZR.assets.get(sc.image);
    if (im) {
      // draw only the visible part of the scene image (cheap on low-end GPUs)
      const ox = sc.origin[0], oy = sc.origin[1];
      const sx = Math.max(0, v.x - ox), sy = Math.max(0, v.y - oy);
      const ex = Math.min(sc.size[0], v.x + v.w - ox), ey = Math.min(sc.size[1], v.y + v.h - oy);
      if (ex > sx && ey > sy) X.drawImage(im, sx, sy, ex - sx, ey - sy, ox + sx, oy + sy, ex - sx, ey - sy);
    }
    if (W.marker && ZR.player.path) {
      const m = W.marker, r = 10 + Math.sin(m.t * 6) * 2;
      X.save(); X.strokeStyle = '#ff9fc4'; X.lineWidth = 3; X.globalAlpha = 0.85;
      X.beginPath(); X.ellipse(m.x, m.y + 2, r * 1.6, r * 0.6, 0, 0, 7); X.stroke(); X.restore();
    }
    if (sc.drawUnder) sc.drawUnder(X, now);
    ZR.player.draw(X);
    if (sc.drawOver) sc.drawOver(X, now);
    if (sc.drawWorld) sc.drawWorld(X, now);
    ZR.fx.drawLighting(X, sc, v, now);
    ZR.fx.draw(X);
    if (W.debug) drawDebug(X);
  };
  /* prompt drawn in screen space so it stays readable at any zoom */
  W.drawPrompt = function (X, dpr) {
    if (ZR.busy || ZR.dlg.open() || ZR.player.pose || ZR.menus.isOpen()) return;
    const o = W.nearest(); if (!o) return;
    const r = hitRects(o)[0], s = ZR.camera.toScreen(r.x + r.w / 2, r.y - 10);
    const key = document.body.classList.contains('touch') ? 'A' : 'E';
    const label = o.label || '';
    X.save(); X.setTransform(dpr, 0, 0, dpr, 0, 0);
    X.font = 'bold 14px ui-monospace,monospace';
    const tw = X.measureText(label).width, w = tw + 40, h = 30, x = Math.round(s.x - w / 2), y = Math.round(Math.max(8, s.y - h - 6 + Math.sin(performance.now() / 250) * 2));
    X.fillStyle = 'rgba(24,16,31,.88)'; X.fillRect(x, y, w, h);
    X.strokeStyle = '#a86d8e'; X.lineWidth = 2; X.strokeRect(x + 1, y + 1, w - 2, h - 2);
    X.fillStyle = '#60405b'; X.fillRect(x + 5, y + 5, 20, 20);
    X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(key, x + 15, y + 16);
    X.fillStyle = '#ffd4e5'; X.textAlign = 'left'; X.fillText(label, x + 32, y + 16);
    X.restore();
  };
  function drawDebug(X) {
    const sc = W.current, w = sc.walk;
    X.save(); X.lineWidth = 2;
    X.strokeStyle = '#00ff88'; X.strokeRect(w.x0, w.y0, w.x1 - w.x0, w.y1 - w.y0);
    (sc.openings || []).forEach((o) => { X.strokeStyle = '#00ffff'; X.strokeRect(o.x0, o.y0, o.x1 - o.x0, o.y1 - o.y0); });
    X.fillStyle = 'rgba(255,0,0,.25)'; X.strokeStyle = '#ff3355';
    sc.solids.forEach((s) => { X.fillRect(s.x, s.y, s.w, s.h); X.strokeRect(s.x, s.y, s.w, s.h); });
    X.strokeStyle = '#ffd400'; X.setLineDash([6, 4]);
    sc.interactables.forEach((o) => hitRects(o).forEach((r) => X.strokeRect(r.x, r.y, r.w, r.h)));
    X.setLineDash([]);
    const p = ZR.player; X.strokeStyle = '#fff'; X.strokeRect(p.x - 17, p.y - 19, 34, 22);
    if (p.path) { X.strokeStyle = '#ff9fc4'; X.beginPath(); X.moveTo(p.x, p.y); p.path.forEach((q) => X.lineTo(q.x, q.y)); X.stroke(); }
    (sc.lights || []).forEach((L) => { X.strokeStyle = L.color; X.beginPath(); X.arc(L.x, L.y, 6, 0, 7); X.stroke(); });
    X.restore();
  }
  ZR.on('input:debug', () => { W.debug = !W.debug; ZR.hud.toast(W.debug ? 'Debug overlay ON (F3)' : 'Debug overlay OFF'); });
  ZR.world = W;
})();
