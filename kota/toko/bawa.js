/* ZToko.Bawa — products in Zila's hand (P1.3, reusable for every shop).
 *
 * The product sits on the grip point of Zila's RIGHT hand in the cel the renderer is drawing right now
 * (kota/data/zila-tangan.js, measured from the locked atlases by tools/toko/measure_hands.py; the atlases and the walk
 * animation are not touched). Her right hand never changes, so turning never moves the product to the other hand:
 *   down / right  the hand is visible        -> product drawn in front of her
 *   left / up     the hand is behind her body -> product drawn behind her (only what sticks out shows)
 * One product: the held art (64 px, 1 px = 1 world unit) with its grip anchor on the hand.
 * Two or more: a small tray on the same hand, up to three products standing on it (+N badge for the rest).
 * Size L uses the L held art (taller), so M/L is visible in the world.
 *
 *   const B = ZToko.Bawa({ aset })            aset = ZToko.Aset(...)
 *   B.actors(items)   -> [{y, draw}] for ZLok actors; items = [{product, size, level}]
 *   B.hand()          -> {x, y, behind, dir, col, outfit} the grip point this frame (tests / other shops)
 */
var ZToko = window.ZToko || (window.ZToko = {});
ZToko.Bawa = function (cfg) {
  'use strict';
  const A = cfg.aset, H = cfg.hands || (typeof ZILA_TANGAN === 'object' ? ZILA_TANGAN : null);
  const TRAY_MAX = 3;
  // ZV2 advances its walk distance when it draws Zila; a product drawn BEFORE her (behind) must use the cel she is
  // about to get, so the walk phase is predicted with ZV2's own rule (kamar/zila-v2.js tick + frameOf).
  const pr = { lx: null, ly: null, moving: false, frame: -1, col: 0 };
  function predictCol(man) {
    const f = typeof frameCount === 'number' ? frameCount : performance.now();
    if (pr.frame === f) return pr.col;
    pr.frame = f;
    const walk = man.cols.map((c, i) => c.startsWith('walk') ? i : -1).filter(i => i >= 0);
    let dist = ZV2.dist;
    const cyc = (man.walk && man.walk.cycleUnits) || 60;
    if (P.moving && !pr.moving) { const half = cyc / 2; dist = Math.floor(dist / half) * half; }
    if (pr.lx !== null) { const d = Math.hypot(P.x - pr.lx, P.y - pr.ly); if (d < 40) dist += d; }
    pr.col = P.moving ? walk[Math.floor(dist / (cyc / walk.length)) % walk.length] : 0;   // idle0 / idle1 share the hand point
    return pr.col;
  }
  function track() { pr.lx = P.x; pr.ly = P.y; pr.moving = !!P.moving; }

  function hand(after) {
    if (typeof ZV2 !== 'object' || !ZV2.manifest || !H || P.pose !== 'stand') return null;
    const man = ZV2.manifest, dir = P.dir || 'down', outfit = ZV2.outfit();
    const col = after ? ZV2.frameOf() : predictCol(man);
    const e = (H.outfits[outfit] || H.outfits.original)[dir + '/' + man.cols[col]];
    if (!e || !e.pt) return null;
    const a = ZV2.anchor(dir, col, Math.round(P.x), Math.round(P.y)), s = a.dw / a.fw;
    return { x: a.dx + e.pt[0] * s, y: a.dy + e.pt[1] * s, behind: !!e.behind, dir, col, outfit, how: e.how };
  }

  function drawHeld(g, it, hx, hy) {
    const m = A.meta(it.product.id, it.size, 'held'); if (!m) return false;
    return A.draw(g, it.product.id, it.size, 'held', hx, hy, { level: it.level });
  }
  function drawTray(g, items, hx, hy, dir) {
    const n = Math.min(items.length, TRAY_MAX), w = 16 + n * 17, toward = dir === 'down' ? 1 : dir === 'up' ? -1 : 0;
    const cx = hx + toward * 8, top = hy - 3;                 // tray rim just above the fingers, shifted toward her body
    g.save(); g.fillStyle = '#c9506f'; g.strokeStyle = '#5a1f33'; g.lineWidth = 2;
    g.beginPath(); g.roundRect(cx - w / 2, top, w, 6, 3); g.fill(); g.stroke(); g.restore();
    items.slice(0, TRAY_MAX).forEach((it, i) => {
      const x = cx - w / 2 + 8 + 8.5 + i * 17;
      A.draw(g, it.product.id, it.size, 'table', x, top + 1, { level: it.level, scale: 0.72, base: true });
    });
    if (items.length > TRAY_MAX) {
      g.save(); g.font = '900 11px monospace'; g.fillStyle = '#fff'; g.strokeStyle = '#2a1222'; g.lineWidth = 3;
      g.strokeText('+' + (items.length - TRAY_MAX), cx + w / 2 - 6, top - 2); g.fillText('+' + (items.length - TRAY_MAX), cx + w / 2 - 6, top - 2); g.restore();
    }
  }
  function actors(items) {
    if (!items || !items.length) { track(); return []; }
    const pre = hand(false);                                  // decide front / behind from the predicted cel
    if (!pre) { track(); return []; }
    const y = P.y + (pre.behind ? -0.5 : 0.5);
    const draw = () => {
      const h = pre.behind ? pre : hand(true) || pre;         // in front: the cel Zila was just drawn with
      if (items.length === 1) drawHeld(X, items[0], h.x, h.y); else drawTray(X, items, h.x, h.y, h.dir);
      last = { x: h.x, y: h.y, behind: h.behind, col: h.col, dir: h.dir, outfit: h.outfit, n: items.length };
      track();
    };
    return [{ y, draw }];
  }
  let last = null;
  return { actors, hand: () => hand(true), get last() { return last; }, TRAY_MAX };
};
