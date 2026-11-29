/* Zila: smooth 4-direction movement with acceleration, axis-separated sliding collision,
   uniform-scale animation (fixes the original per-frame size pumping), path following, poses. */
(function () {
  'use strict';
  const P = {
    x: 780, y: 585, dir: 'up', vx: 0, vy: 0,
    speed: 165, runMul: 1.55,         // original v8.1 values
    frame: 0, moving: false, pose: null, visible: true,
    path: null, onArrive: null, stepAcc: 0
  };
  let atlas = null, meta = null;
  const SCALE = 104 / 95;            // original drew 95px frames at 104px

  P.init = async function () {
    meta = window.ZR_MANIFEST || (await ZR.assets.json('assets/manifest.json'));
    atlas = await ZR.assets.load(meta.zila.atlas);
    await ZR.assets.loadAll(Object.keys(meta.zila.poses).map((k) => `assets/img/chars/zila_pose_${k}.png`));
    P.meta = meta;
  };
  P.place = function (x, y, dir) { P.x = x; P.y = y; if (dir) P.dir = dir; P.vx = P.vy = 0; P.path = null; P.onArrive = null; P.moving = false; };
  P.setPose = function (pose) { P.pose = pose; P.moving = false; P.vx = P.vy = 0; P.path = null; };
  P.stand = function (exit) { P.pose = null; if (exit) P.place(exit[0], exit[1], exit[2]); };

  P.walkTo = function (tx, ty, onArrive) {
    const sc = ZR.world.current;
    const path = ZR.path.find(sc, P.x, P.y, tx, ty);
    if (!path || !path.length) { P.path = null; return false; }
    P.path = path; P.onArrive = onArrive || null; P.target = { x: tx, y: ty };
    return true;
  };
  P.cancelPath = function () { P.path = null; P.onArrive = null; P.target = null; };

  P.update = function (dt) {
    const sc = ZR.world.current;
    if (!sc || P.pose || ZR.busy) { P.moving = false; P.vx = P.vy = 0; return; }
    const st = ZR.state.data.stats;
    const tired = st.energy < 8;
    let mv = ZR.input.move();
    if (mv.mag > 0 && P.path) P.cancelPath();
    if (mv.mag === 0 && P.path) {
      const wp = P.path[0], dx = wp.x - P.x, dy = wp.y - P.y, d = Math.hypot(dx, dy);
      if (d < 5) {
        P.path.shift();
        if (!P.path.length) { const cb = P.onArrive; P.cancelPath(); P.vx = P.vy = 0; if (cb) cb(); return; }
      } else mv = { x: dx / d, y: dy / d, mag: 1 };
    }
    const running = ZR.input.running() && !tired;
    const maxV = P.speed * (running ? P.runMul : 1) * (tired ? 0.7 : 1) * mv.mag;
    const tvx = mv.x * maxV, tvy = mv.y * maxV;
    const k = 1 - Math.exp(-dt * (mv.mag ? 16 : 22));
    P.vx += (tvx - P.vx) * k; P.vy += (tvy - P.vy) * k;
    if (Math.abs(P.vx) < 2 && !mv.mag) P.vx = 0;
    if (Math.abs(P.vy) < 2 && !mv.mag) P.vy = 0;
    const nx = P.x + P.vx * dt;
    if (!sc.blocked(nx, P.y)) P.x = nx; else P.vx = 0;
    const ny = P.y + P.vy * dt;
    if (!sc.blocked(P.x, ny)) P.y = ny; else P.vy = 0;
    const sp = Math.hypot(P.vx, P.vy);
    P.moving = sp > 12;
    if (mv.mag) P.dir = Math.abs(mv.x) > Math.abs(mv.y) * 1.05 ? (mv.x < 0 ? 'left' : 'right') : (mv.y < 0 ? 'up' : 'down');
    if (P.moving) {
      P.frame += dt * 8 * (sp / P.speed);
      P.stepAcc += sp * dt;
      if (P.stepAcc > 46) { P.stepAcc = 0; ZR.audio.sfx('step'); }
      if (running) ZR.state.add('energy', -dt * 0.25);
    } else P.frame = 0;
    if (sc.onMove) sc.onMove(P);
  };

  P.faceToward = function (r) {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, dx = cx - P.x, dy = cy - (P.y - 20);
    P.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  };

  P.draw = function (X) {
    if (!P.visible) return;
    const sc = ZR.world.current;
    if (P.pose && sc.poseRects && sc.poseRects[P.pose]) {
      const im = ZR.assets.get(`assets/img/chars/zila_pose_${P.pose}.png`), r = sc.poseRects[P.pose];
      if (im) { X.drawImage(im, Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h)); return; }
    }
    if (!atlas) return;
    const frames = meta.zila.walk[P.dir] || meta.zila.walk.down;
    const f = frames[P.moving ? Math.floor(P.frame) % frames.length : 0];
    const w = f[2] * SCALE, h = f[3] * SCALE;
    // soft contact shadow
    X.save(); X.globalAlpha = 0.26; X.fillStyle = '#1b1219';
    X.beginPath(); X.ellipse(P.x, P.y + 2, 21, 7, 0, 0, Math.PI * 2); X.fill(); X.restore();
    const bob = P.moving ? 0 : Math.sin(performance.now() / 600) * 0.6; // idle breathing
    X.drawImage(atlas, f[0], f[1], f[2], f[3], Math.round(P.x - w / 2), Math.round(P.y - h + 7 + bob), Math.round(w), Math.round(h));
  };
  P.bbox = () => ({ x: P.x - 30, y: P.y - 100, w: 60, h: 106 });
  ZR.player = P;
})();
