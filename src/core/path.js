/* Grid A* pathfinding over a scene's collision function, with string-pulling smoothing. */
(function () {
  'use strict';
  const CELL = 12;
  function buildGrid(scene) {
    const x0 = scene.walk.x0 - 20, y0 = scene.walk.y0 - 20;
    const cols = Math.ceil((scene.walk.x1 - x0 + 60) / CELL), rows = Math.ceil((scene.walk.y1 - y0 + 80) / CELL);
    const free = new Uint8Array(cols * rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = x0 + c * CELL + CELL / 2, wy = y0 + r * CELL + CELL / 2;
      free[r * cols + c] = scene.blocked(wx, wy) ? 0 : 1;
    }
    return { x0, y0, cols, rows, free };
  }
  function cellOf(g, x, y) { return [Math.floor((x - g.x0) / CELL), Math.floor((y - g.y0) / CELL)]; }
  function isFree(g, c, r) { return c >= 0 && r >= 0 && c < g.cols && r < g.rows && g.free[r * g.cols + c] === 1; }
  function nearestFree(g, c, r, maxR = 12) {
    if (isFree(g, c, r)) return [c, r];
    for (let d = 1; d <= maxR; d++) {
      let best = null, bd = 1e9;
      for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
        if (isFree(g, c + dx, r + dy)) { const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = [c + dx, r + dy]; } }
      }
      if (best) return best;
    }
    return null;
  }
  function lineFree(scene, ax, ay, bx, by) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 6);
    for (let i = 1; i <= n; i++) { const t = i / n; if (scene.blocked(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; }
    return true;
  }
  function find(scene, sx, sy, tx, ty) {
    const g = scene._grid || (scene._grid = buildGrid(scene));
    const s = nearestFree(g, ...cellOf(g, sx, sy), 3), t = nearestFree(g, ...cellOf(g, tx, ty));
    if (!s || !t) return null;
    const idx = (c, r) => r * g.cols + c, N = g.cols * g.rows;
    const gs = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const open = [[0, s[0], s[1]]]; gs[idx(s[0], s[1])] = 0;
    const h = (c, r) => Math.hypot(c - t[0], r - t[1]);
    let found = false, iter = 0;
    while (open.length && iter++ < 20000) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
      const [, c, r] = open.splice(bi, 1)[0], ci = idx(c, r);
      if (closed[ci]) continue; closed[ci] = 1;
      if (c === t[0] && r === t[1]) { found = true; break; }
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nc = c + dx, nr = r + dy;
        if (!isFree(g, nc, nr)) continue;
        if (dx && dy && (!isFree(g, c + dx, r) || !isFree(g, c, r + dy))) continue; // no corner cutting
        const ni = idx(nc, nr), ng = gs[ci] + (dx && dy ? 1.414 : 1);
        if (ng < gs[ni]) { gs[ni] = ng; from[ni] = ci; open.push([ng + h(nc, nr), nc, nr]); }
      }
    }
    if (!found) return null;
    let pts = [], cur = idx(t[0], t[1]);
    while (cur !== -1) { const c = cur % g.cols, r = (cur / g.cols) | 0; pts.push({ x: g.x0 + c * CELL + CELL / 2, y: g.y0 + r * CELL + CELL / 2 }); cur = from[cur]; }
    pts.reverse();
    if (!scene.blocked(tx, ty)) pts[pts.length - 1] = { x: tx, y: ty };
    // string pulling
    const out = []; let anchor = { x: sx, y: sy }, i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !lineFree(scene, anchor.x, anchor.y, pts[j].x, pts[j].y)) j--;
      out.push(pts[j]); anchor = pts[j]; i = j + 1;
    }
    return out;
  }
  ZR.path = { find, buildGrid, CELL };
})();
