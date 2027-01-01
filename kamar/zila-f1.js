/* F1 four-direction locomotion in the real bedroom (review branch only, F1_R3_REVIEW.md §16).
 *
 * Runs the same controller as tools/zila-v2/f1-preview.html (kamar/zila-f1-core.js: start/stop/settle/K4 cels, turns
 * that keep a grounded shoe, Shift 165 u/s, display-cel rules for long frames) on the review sheet
 * docs/bedroom-v2/f1-review/sheet-<rev>.webp. Default rev f4 = the F1 art of all four directions (left/right R3.1+K4,
 * down/up R3), owner-approved and frozen 2026-12-06 (F1_FREEZE.json, F1_R3_REVIEW.md §19).
 *
 * Scope: room map, outfit 'original', standing pose. Seated/lying poses, gestures, other outfits and other maps fall
 * through to the existing renderers (ZV2 / Motion / OG). Default (kamar/zila-mode.js); ?zila=hybrid keeps this controller
 * but draws the wardrobe drawings of the original outfit (ZV2 atlas, see hybridCol); ?f1rev=lr picks another review rev,
 * ?f1=0 turns it off.
 *
 * Movement keeps the room rules: every busy/dialog wrapper in the update chain still decides whether Zila may move
 * (detected from whether the base update moved P; that movement is then undone), collision is blocked() per axis, tap-to-walk routes
 * still move P (F1 shows walk cels from the distance and plays its stop when the route ends). Four-way: when two axes
 * are held the current facing axis is kept (no flicker on a diagonal joystick), else vertical wins like the base update.
 * Loaded after zila-v2.js, so its drawPlayer/update wrappers are the outermost.
 */
const ZF1 = (() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  const REV = q.get('f1rev') || 'f4', MODE = typeof ZCHAR === 'object' ? ZCHAR.mode : 'f1',
        OFF = q.get('f1') === '0' || !['f1', 'hybrid'].includes(MODE), HYB = MODE === 'hybrid', BASE = 'docs/bedroom-v2/f1-review/';
  const UNITS = 95, FEET = 7, SPEED = 110;
  const data = {}; let core = null, c = null, ready = false, navWas = false, mine = null;
  const st = { frames: 0, resets: 0, blockedStops: 0 };

  function move(ch, dx, dy) {
    const nx = ch.x + dx; if (!blocked(nx, ch.y)) ch.x = nx;
    const ny = ch.y + dy; if (!blocked(ch.x, ny)) ch.y = ny;
  }
  const loaded = OFF ? Promise.resolve(false) : Promise.all([
    fetch(BASE + 'motion-' + REV + '.json').then(r => { if (!r.ok) throw new Error('motion'); return r.json(); }),
    new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = BASE + 'sheet-' + REV + '.webp'; }),
  ]).then(([m, im]) => {
    if (!['down', 'left', 'right', 'up'].every(d => m.dirs[d])) throw new Error('rev ' + REV + ' lacks a direction');
    data[REV] = { m, im, n: m.walkCels };
    core = ZilaF1Core({ data, policy: 'new', get speed() { return SPEED; }, move, log: null });
    ready = true; return true;
  }).catch(e => { console.warn('ZF1 off:', e && e.message); return false; });

  const outfitOk = () => !(typeof L === 'object' && L.outfit && L.outfit !== 'original');
  const gesture = () => typeof V === 'object' && V.gesture && performance.now() < V.gesture.until;
  const active = () => ready && currentMap === 'room' && P.pose === 'stand' && outfitOk() && !gesture();

  function reset() {
    c = core.mk(REV, 0); Object.assign(c, { x: P.x, y: P.y, dir: P.dir || 'down', moving: false });
    mine = { x: P.x, y: P.y, dir: c.dir }; st.resets++;
  }
  // four-way input from the keys (keyboard and the joystick both write keys)
  function input() {
    const Lk = keys.ArrowLeft || keys.KeyA, Rk = keys.ArrowRight || keys.KeyD, Uk = keys.ArrowUp || keys.KeyW, Dk = keys.ArrowDown || keys.KeyS;
    const hx = Lk && !Rk ? -1 : Rk && !Lk ? 1 : 0, hy = Uk && !Dk ? -1 : Dk && !Uk ? 1 : 0;
    let dx = hx, dy = hy;
    if (hx && hy) { if (c && core.AX[c.dir][0] !== 0 && (c.moving || c.trans)) dy = 0; else dx = 0; }
    const dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : dy > 0 ? 'down' : null;
    return { dx, dy, dir, boost: !!(keys.ShiftLeft || keys.ShiftRight) };
  }

  const prevUpdate = update;
  update = function (dt) {
    if (!active()) { c = null; navWas = false; prevUpdate(dt); return; }
    if (!c) reset();
    // something else placed Zila (seat, scene, door, interaction facing): follow it
    if (Math.hypot(P.x - mine.x, P.y - mine.y) > .01 || P.dir !== mine.dir) reset();
    const inp = input();
    // run the room's update chain as is (busy checks, tap-to-walk, energy, prompts), then take the base key movement
    // back: it only tells us whether Zila was allowed to move this frame (a dialog / menu / busy wrapper returns early)
    const d0 = P.dir, x0 = P.x, y0 = P.y;
    prevUpdate(dt);
    const moved = P.x !== x0 || P.y !== y0;
    if (moved && !inp.dir) {
      // no key held but P moved: tap-to-walk (navigation.js) walked its route: show walk cels from the distance, stop with F1 cels when it ends
      const d = Math.hypot(P.x - x0, P.y - y0);
      if (P.dir !== c.dir) { c.dir = P.dir; c.disp = null; c.stance = null; }
      Object.assign(c, { x: P.x, y: P.y, trans: null, fin: null, finish: 0 });
      if (d > 0) { c.moving = true; c.dist += d; c.idleT = 0; core.track(c, false); }
      navWas = true; mine = { x: P.x, y: P.y, dir: P.dir }; return;
    }
    navWas = false; P.x = x0; P.y = y0;   // undo the base key movement: F1 moves Zila below
    if (inp.dir) P.dir = d0;              // the base update turned her to the key; F1 decides when to turn
    else if (P.dir !== d0 && !c.moving) { c.dir = P.dir; c.disp = null; }   // facing set by an interaction (tap target)
    // not moved by the base although a key is held: either a wall/furniture (face it) or a busy state (ignore input)
    const wall = inp.dir && blocked(c.x + inp.dx * 2, c.y + inp.dy * 2);
    let use = inp.dir && (moved || wall) ? inp : { dx: 0, dy: 0, dir: null, boost: inp.boost };
    if (use.dir && wall) {
      // walking into furniture or a wall: face it, plant the feet (F1 stop), do not walk in place
      if (!c.moving && !c.trans) c.dir = use.dir;
      if (c.moving) st.blockedStops++;
      use = { dx: 0, dy: 0, dir: null, boost: use.boost };
    }
    core.step(c, use, dt); st.frames++;
    P.x = c.x; P.y = c.y; P.dir = c.dir; P.moving = !!(c.moving || c.fin || c.finish > 0 || (c.trans && c.trans.kind === 'start'));
    mine = { x: P.x, y: P.y, dir: P.dir };
  };

  // candidate C (F1_R3_REVIEW.md §21): F1 sheet column -> ZV2 atlas column of the wardrobe drawings
  // (0/1 idle, 2..5 = contact A, pass, contact B, pass). F1 walk cel k (0..11): contacts at 0 and 6, passing at 3 and 9,
  // so the nearest of the 4 phases is round(k/3). Start/stop/settle/K4 columns have no wardrobe drawing: idle.
  function hybridCol(col) {
    if (col <= 1) return col;
    if (col <= 13) return 2 + Math.round((col - 2) / 3) % 4;
    return 0;
  }
  function draw() {
    if (!active() || !c) return false;
    if (HYB) {
      if (typeof ZV2 !== 'object' || !ZV2.manifest) return false;
      const x = Math.round(c.x), y = Math.round(c.y);
      X.save(); X.globalAlpha = .2; X.fillStyle = '#211523'; X.beginPath(); X.ellipse(x, y - 1, 19, 5, 0, 0, 7); X.fill(); X.restore();
      return ZV2.debugDraw(X, 'original', c.dir, hybridCol(core.colOf(c)), x, y);
    }
    const R = data[REV], col = core.colOf(c), r = core.frameRect(R, c.dir, col), [px, py] = R.m.pivot || [112, 264];
    const s = UNITS / 246, x = Math.round(c.x), y = Math.round(c.y);
    X.save(); X.globalAlpha = .2; X.fillStyle = '#211523'; X.beginPath(); X.ellipse(x, y - 1, 19, 5, 0, 0, 7); X.fill(); X.restore();
    X.save(); X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high';
    X.drawImage(R.im, r.sx, r.sy, r.fw, r.fh, x - px * s, y + FEET - py * s, r.fw * s, r.fh * s);
    X.restore(); return true;
  }
  const prevDraw = drawPlayer;
  drawPlayer = function () { if (draw()) return; prevDraw(); };

  return {
    loaded, rev: REV, get on() { return active(); }, get state() { return c; }, get core() { return core; }, stats: st,
    col: () => c && core.colOf(c), hybridCol, mode: MODE, reset: () => { if (ready) reset(); },
  };
})();
