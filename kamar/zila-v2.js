/* Zila V2 character renderer for the original bedroom (docs/bedroom-v2/ZILA_V2_SPEC.md).
 *
 * One renderer for every outfit. Outfit choice only picks an atlas; frame size, pivot,
 * scale, shadow and timing are identical for all of them (Character Art Bible v2):
 *   atlas  assets/karakter/zila/v2-temp/<outfit>.webp   (rows down,left,right,up;
 *          cols idle0 idle1 walk0..3; 224x272 frames, pivot (112,264), figure 246 px;
 *          F1 V2: down/up frames 224x312 with the same pivot, see frameRect)
 *   Zila   95 world units tall, feet 7 u below P.y (same as every older room renderer)
 *   walk   phase from distance walked (15 u per phase = half a ~30 u step), so the feet do
 *          not slide at walk or run speed
 *   idle   breathing frame 0.6 s every 2.4 s
 * Poses the room needed but never drew correctly (the old seated/lying art only existed in
 * pink, and drawPlayer checked pose names setPose never used):
 *   'sit' at the desk: back view, lower body behind the chair back cut from the room art
 *   'lie' in bed: head on the left pillow, body under the blanket cut from the room art
 * Both work for every outfit, use short sit-down / stand-up transitions, and stand Zila up
 * automatically once every activity panel opened from that seat is closed.
 *
 * The atlases are TEMPORARY: normalised OG artwork (tools/zila-v2/build_atlas.py). When the
 * real V2 frames exist they replace the files; nothing here changes.
 * Loaded last (after aktivitas.js / album.js): wraps drawPlayer, vEnd, ZDesk.open, ZBed.open.
 */
const ZV2 = (() => {
  'use strict';
  const BASE = 'assets/karakter/zila/v2-temp/';
  const UNITS = 95, FEET = 7, PHASE_U = 15;   // PHASE_U: default 4-frame cycle = 60 u
  const ROWS = { down: 0, left: 1, right: 2, up: 3 };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let man = null; const atlas = {};
  const st = { dist: 0, lx: null, ly: null, idleT: 0, last: performance.now(), seat: null, t0: 0, standing: null };

  const ready = fetch(BASE + 'manifest.json', { cache: 'no-cache' }).then(r => r.json()).then(async m => {
    man = m;
    const load = o => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = m.outfits[o].src + (m.outfits[o].v ? '?v=' + m.outfits[o].v : ''); });
    const first = outfit();
    atlas[first] = await load(first);
    for (const o of Object.keys(m.outfits)) if (!atlas[o]) atlas[o] = await load(o);   // the rest, one by one
    return true;
  }).catch(() => false);
  // release identity (RC1): build label + atlas cache key; ?versi=1 shows it on screen (phone check that the new atlas loaded)
  ready.then(() => {
    const t = ((typeof ZCHAR === 'object' && ZCHAR.build) || 'Bedroom V2') + ' · atlas ' + ((man && man.build) || '?') + ' · ' + (typeof ZCHAR === 'object' ? ZCHAR.mode : '?');
    console.info('[ZsRoom]', t);
    if (!new URLSearchParams(location.search).has('versi')) return;
    const e = document.createElement('div'); e.id = 'zBuild'; e.textContent = t;
    e.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99999;font:11px/1.3 monospace;background:#000b;color:#fff;padding:3px 6px;border-radius:4px;pointer-events:none';
    document.body.append(e);
  });

  const outfit = () => (typeof L === 'object' && man && man.outfits[L.outfit]) ? L.outfit : (typeof L === 'object' && L.outfit) || 'original';
  const scale = () => UNITS / (man ? man.figure : 246);

  // -------------------------------------------------------------- frame choice
  // walk/idle columns come from the manifest, so a Codex delivery with 8 (or 6) walk frames
  // needs no code change: one cycle (all walk frames = two steps) covers cycleUnits of floor.
  const cols = n => man.cols.map((c, i) => c.startsWith(n) ? i : -1).filter(i => i >= 0);
  function frameOf(a) {
    if (a.moving) {
      const w = cols('walk'), per = (man.walk?.cycleUnits || PHASE_U * 4) / w.length;
      return w[Math.floor(st.dist / per) % w.length];
    }
    if (reduced.matches) return 0;
    return (st.idleT % 2.4) > 1.8 ? 1 : 0;
  }
  function tick() {
    const now = performance.now(), dt = Math.min(.1, (now - st.last) / 1000); st.last = now;
    // §23: a walk that starts again after a stop begins on a stride drawing (walk0 or the opposite stride), never on
    // the passing/idle drawing, so Zila never glides up to 15 u in a standing pose before the first step
    if (P.moving && !st.wasMoving && man) { const half = (man.walk?.cycleUnits || PHASE_U * 4) / 2; st.dist = Math.floor(st.dist / half) * half; }
    st.wasMoving = !!P.moving;
    if (st.lx !== null) { const d = Math.hypot(P.x - st.lx, P.y - st.ly); if (d < 40) st.dist += d; }
    st.lx = P.x; st.ly = P.y;
    if (P.moving) st.idleT = 0; else st.idleT += dt;
  }

  // -------------------------------------------------------------- drawing
  // frame geometry per direction (owner 2026-12-06): down/up frames are 224x312, left/right 224x272, the pivot is
  // (112,264) in every frame, so the extra 40 px only extend BELOW the feet line and the character never shifts when
  // the direction changes. Sheets list per-direction sizes in manifest.frames and row offsets in manifest.rowY;
  // older sheets (one man.frame, uniform rows) keep working unchanged.
  function frameRect(dir, col) {
    const [fw, fh] = (man.frames && man.frames[dir]) || man.frame, [fw0, fh0] = man.frame;
    const sy = man.rowY && man.rowY[dir] != null ? man.rowY[dir] : (ROWS[dir] ?? 0) * fh0;
    return { sx: col * fw, sy, fw, fh };
  }
  // screen rect of a frame whose pivot stands on world point (x, y + FEET): independent of the frame height
  function anchor(dir, col, x, y) {
    const r = frameRect(dir, col), [px, py] = man.pivot, s = scale();
    return { ...r, dx: x - px * s, dy: y + FEET - py * s, dw: r.fw * s, dh: r.fh * s };
  }
  function blit(g, o, dir, col, x, y, clipBottom) {
    const im = atlas[o] || atlas.original; if (!im || !man) return false;
    const { sx, sy, fw, fh, dx, dy } = anchor(dir, col, x, y), s = scale();
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (clipBottom !== undefined) { g.beginPath(); g.rect(dx - 10, dy - 10, fw * s + 20, clipBottom - dy + 10); g.clip(); }
    g.drawImage(im, sx, sy, fw, fh, dx, dy, fw * s, fh * s);
    g.restore(); return true;
  }
  function shadow(g, x, y, w = 19) {
    g.save(); g.globalAlpha = .2; g.fillStyle = '#211523'; g.beginPath(); g.ellipse(x, y - 1, w, 5, 0, 0, 7); g.fill(); g.restore();
  }
  // occluders cut from the clean room art (no new art)
  const ANGKAT_MEJA = 36;
  const SEATS = {
    desk: {
      at: { x: 418, y: 680 }, dir: 'up', from: { x: 430, y: 748 }, stand: { x: 432, y: 752, dir: 'up' },
      clip: 702, angkat: ANGKAT_MEJA,                     // angkat: hip above the floor point for the seated pose (ZDuduk)
      occ: [[372, 646], [384, 636], [460, 636], [472, 646], [474, 700], [466, 712], [380, 712], [370, 700]],
    },
    bed: {
      at: { x: 312, y: 318 }, dir: 'down', from: { x: 492, y: 470 }, stand: { x: 492, y: 470, dir: 'left' },
      clip: 320,
      occ: [[250, 296], [290, 290], [410, 290], [450, 296], [450, 448], [248, 448]],
    },
  };
  let bg = null;
  function occluder(seat, g) {
    if (!bg) bg = typeof ZR === 'object' && ZR.cleanBg ? ZR.cleanBg() : null;
    if (!bg || !bg.complete || !bg.naturalWidth) return;
    const k = bg.naturalWidth / W;
    g.save(); g.beginPath(); seat.occ.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
    g.drawImage(bg, 0, 0, bg.naturalWidth, bg.naturalHeight, 0, 0, W, H);
    g.restore();
  }
  // §23 transitions (rendering only, same drawings): when Zila sits down from a spot away from the chair / bed side
  // (e.g. E pressed on the far side of the desk) she first fades out where she stands instead of jumping there; the
  // bed is a crossfade standing <-> lying (she never floats over the blanket half transparent); the desk keeps the
  // short slide into the chair.
  const FADE = 160, SLIDE = 260;
  const smooth = e => e * e * (3 - 2 * e);
  function standing(g, x, y, dir, alpha) {
    if (alpha <= 0) return;
    g.save(); g.globalAlpha = alpha; shadow(g, x, y); blit(g, outfit(), dir, 0, Math.round(x), Math.round(y)); g.restore();
  }
  function drawSeated(g) {
    const seat = SEATS[st.seat]; if (!seat) return false;
    const pre = !st.standing && st.pre && Math.hypot(st.pre.x - seat.from.x, st.pre.y - seat.from.y) > 30 ? st.pre : null;
    const t = performance.now() - st.t0, fade = pre && !reduced.matches ? FADE : 0;
    if (fade && t < fade) { standing(g, pre.x, pre.y, pre.dir, 1 - smooth(t / fade)); return true; }   // fade out where she stood
    const k = Math.min(1, (t - fade) / (reduced.matches ? 1 : SLIDE));
    const e = st.standing ? 1 - k : k, ease = smooth(e);
    if (st.seat === 'bed') {
      // crossfade: standing by the bed (seat.from, facing the bed) <-> lying under the blanket
      if (!fade) standing(g, seat.from.x, seat.from.y, 'left', 1 - ease);
      g.save(); g.globalAlpha = ease; blit(g, outfit(), seat.dir, 0, seat.at.x, seat.at.y, seat.clip); g.restore();
      if (!st.noOcc) occluder(seat, g);
    } else {
      const x = seat.from.x + (seat.at.x - seat.from.x) * ease, y = seat.from.y + (seat.at.y - seat.from.y) * ease;
      g.save(); if (fade) g.globalAlpha = Math.min(1, k * 2.5);
      if (ease < .5) shadow(g, x, y);
      // seated: the Codex seated pose (ZDuduk, P-D) where it exists for her outfit; else the standing sprite cut at the seat
      if (!(ease > .5 && seat.angkat != null && typeof ZDuduk === 'object' && ZDuduk.gambar(g, seat.dir, x, y - seat.angkat)))
        blit(g, outfit(), seat.dir, 0, x, y, ease > .5 ? seat.clip : undefined);
      g.restore();
      if (ease > .5 && !st.noOcc) occluder(seat, g);
    }
    if (st.standing && k >= 1) finishStand();
    return true;
  }

  function draw() {
    if (!man) return false;
    tick();
    if ((P.pose === 'sit' || P.pose === 'lie') && st.seat) return drawSeated(X);
    if (P.pose !== 'stand') return false;
    // a map seated her on a chair (ZDuduk.duduk, e.g. Mixue tables): the seated pose, hip above her floor point
    if (typeof ZDuduk === 'object' && ZDuduk.di() && !P.moving && ZDuduk.gambar(X, ZDuduk.aktif.dir, Math.round(P.x), Math.round(P.y - ZDuduk.aktif.angkat))) return true;
    if (typeof ZCHAR === 'object' && ZCHAR.mode === 'lemari') return false;   // candidate B: the old wardrobe chain (zila-mode.js)
    if (typeof V === 'object' && V.gesture && performance.now() < V.gesture.until && outfit() === 'original') return false; // pink-only gesture art
    shadow(X, P.x, P.y);
    return blit(X, outfit(), P.dir || 'down', frameOf(P), Math.round(P.x), Math.round(P.y));
  }
  const prevDraw = drawPlayer;
  drawPlayer = function () { if (zWalkV2() && draw()) return; prevDraw(); };   // bedroom + Lhokseumawe district locations (kota/zlok.js)

  // -------------------------------------------------------------- seats
  function sit(where) {
    const seat = SEATS[where]; if (!seat || currentMap !== 'room') return false;
    st.pre = P.pose === 'stand' ? { x: P.x, y: P.y, dir: P.dir || 'down' } : null;
    st.seat = where; st.standing = null; st.t0 = performance.now();
    Object.assign(P, { x: seat.at.x, y: seat.at.y, dir: seat.dir, moving: false, pose: where === 'bed' ? 'lie' : 'sit' });
    return true;
  }
  function standUp() {
    if (!st.seat || st.standing) return;
    st.standing = st.seat; st.t0 = performance.now();
    if (reduced.matches) finishStand();
  }
  function finishStand() {
    const seat = SEATS[st.standing || st.seat]; st.seat = null; st.standing = null;
    if (!seat) return;
    Object.assign(P, { x: seat.stand.x, y: seat.stand.y, dir: seat.stand.dir, pose: 'stand', moving: false });
  }
  // stand up once nothing opened from the seat is still on screen (laptop, sleep menu, sheets)
  const busyHere = () => vBusy() || !!(typeof dialog !== 'undefined' && dialog) ||
    ['zilaLaptop', 'sleepMenu', 'makeupScene'].some(id => document.getElementById(id)?.classList.contains('on')) ||
    (typeof ZAlbum === 'object' && ZAlbum.isOpen);
  function watchStand() {
    if (!st.seat || st.standing) return;
    if (!busyHere()) { standUp(); return; }
    setTimeout(watchStand, 120);
  }
  const prevEnd = vEnd;
  vEnd = function () { const r = prevEnd.apply(this, arguments); if (st.seat) setTimeout(watchStand, 60); return r; };
  // close the laptop: the old closeLaptop teleported Zila via standFromPose; keep her seat logic
  const prevStandFrom = standFromPose;
  standFromPose = function (where) {
    if (currentMap === 'room' && st.seat) { setTimeout(watchStand, 60); return; }
    return prevStandFrom.apply(this, arguments);
  };
  if (typeof ZDesk === 'object') { const o = ZDesk.open; ZDesk.open = function () { sit('desk'); return o.apply(this, arguments); }; }
  if (typeof ZBed === 'object') { const o = ZBed.open; ZBed.open = function () { sit('bed'); return o.apply(this, arguments); }; }

  return {
    ready, get manifest() { return man; }, outfit, frameOf: () => frameOf(P), sit, standUp, SEATS,
    get seat() { return st.seat; }, get dist() { return st.dist; }, set dist(v) { st.dist = v; st.lx = P.x; st.ly = P.y; }, set clock(v) { st.idleT = v; },
    set noOccluder(v) { st.noOcc = !!v; },   // tests only: measure the character without the room-art occluder
    debugDraw: (g, o, dir, col, x, y) => blit(g, o, dir, col, x, y), frameRect, anchor,
  };
})();
