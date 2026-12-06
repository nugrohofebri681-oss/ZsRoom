/* Zila F1 locomotion controller, shared by the review preview (tools/zila-v2/f1-preview.html) and the bedroom
 * (kamar/zila-f1.js). One implementation, so what the review tests is what the room plays (owner 2026-12-06).
 * Walk contract v2: phase from distance walked, start / settle / stop cels, the anchored stop planner (identical to
 * tools/zila-v2/motion_audit.py transition_sim plan()), K4 inserted cels, the displayed-cel picker (Shift, 30 fps),
 * turn rules (same anatomical foot left<->right, screen sole down<->up), per-direction frame geometry (down/up 224x312,
 * left/right 224x272, one pivot). env: { data, policy, speed, move(c, dx, dy), log(s) } (policy/speed may be getters).
 * Loaded as a plain script (defines ZilaF1Core) and as a CommonJS module. */
function ZilaF1Core(env) {
  'use strict';
  const data = env.data, log = s => { if (env.log) env.log(s); }, move = (c, dx, dy) => env.move(c, dx, dy);
  const FW = 224, FH = 272, PX = 112, PY = 264, S = 95 / 246;
  const AX = { left: [-1, 0], right: [1, 0], down: [0, 1], up: [0, -1] }, ROW = { down: 0, left: 1, right: 2, up: 3 };
  // fallback: current renderer art, per direction (R3 is delivered one direction at a time)
  function rev(r, d) { const x = data[r]; return x && (!d || x.m.dirs[d]) ? x : data.og; }

  function mk(r, ox) { return { r, x: 760 + ox, y: 560, ox, dir: 'down', moving: false, dist: 0, cyc: rev(r).m.cycleUnits, idleT: 0, stance: null, slipMax: 0, slip: 0, prev: null, finish: 0, trail: [], pops: [] }; }
  const cels = (c, d) => rev(c.r, d).m.dirs[d].cels;
  const per = c => c.cyc / rev(c.r, c.dir).n;
  const celOf = c => Math.floor(c.dist / per(c)) % rev(c.r, c.dir).n;
  const planted = (c, d = c.dir, k = celOf(c)) => { const p = cels(c, d)[k].p; return [c.x + p[0], c.y + p[1]]; };
  const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // the cel whose planted shoe sits where an idle shoe is (smallest jump between idle and walk)
  function restCel(c, d) { const a = rev(c.r, d).m.transitions[d].stopPopByPhaseU; return a.indexOf(Math.min(...a)); }

  // R3 transition cels (walk contract v2): 2 start cels from idle and 2 settle cels per planted foot,
  // 75 ms per settle cel. Policies:
  //  'new'  (v2, this review): stop = walk on (easing to 0.45 v) to the next walk cel whose planted shoe
  //         matches settle-X-0 (either foot), then settle with the root fixed; start = distance-driven
  //         (start-0, start-1 at the art's own root advance, then walk cel 0), easing in from 0.45 v.
  //  'pr75' (PR #75 preview, kept for comparison): one rest cel, finish <= cycle/4 else settle at once
  //         from the current cel; start cels with the root fixed for 150 ms.
  //  'cur'  (current game): no transition cels, cut to idle.
  const TCEL = .075, DECEL_FLOOR = .45, ENTRY_TOL_U = 1.25;   // same constants as motion_audit.py
  const transOf = (c, d = c.dir) => { const R = data[c.r]; return (env.policy === 'new' || env.policy === 'pr75') && R && R.m.transCols && R.m.transCols[d] ? R.m.transCols[d] : null; };
  const simOf = (c, d = c.dir) => { const R = data[c.r]; const t = R && R.m.transitionSim && R.m.transitionSim[d]; return t && t.available ? t : null; };
  const supportOf = (c, k) => { const cs = cels(c, c.dir), s0 = cs[0].stance; return cs[k].stance === s0 ? 'L' : 'R'; };
  const ease = (v, left, total) => v * (DECEL_FLOOR + (1 - DECEL_FLOOR) * Math.max(0, Math.min(1, left / total)));
  // v2: distance to the next settle entry cel onset (either foot) from the current walk position
  // entry points (identical to motion_audit.py transition_sim plan()): settle-X at the onset of a walk cel
  // whose planted shoe matches settle-X-0 (root fixed, within ENTRY_TOL_U); and, with R3.1 stop cels,
  // stop-X-0 anchored on the shoe planted right now: its front shoe on X's support shoe early in X's
  // stance, or its rear shoe on the other foot late in that stance (within the 2 u pop limit). The
  // earliest reachable entry wins (settle first on a tie).
  function nextEntry(c) {
    const t = simOf(c), P = t.plan, n = rev(c.r, c.dir).n, p = per(c), k = celOf(c), off = c.dist % p, other = { L: 'R', R: 'L' };
    let best = null;
    for (let j = 0; j < n; j++) {
      const q = (k + j) % n, lo = Math.max(off, j * p), hi = (j + 1) * p, A = j * p + P.planted[q], x = P.side[q], idx = ((q - P.contact[x]) % n + n) % n;
      const cands = [];
      if (t.entryCels[x].includes(q)) cands.push([j * p, 'settle', x]);
      if (P.stopFront && idx <= 2) cands.push([A - P.stopFront[x], 'stop', x]);
      if (P.stopFront && (idx === 4 || idx === 5)) cands.push([A - P.stopRear[other[x]], 'stop', other[x], true]);
      for (const [r_, kd, sx, rear] of cands) {
        const r = Math.min(Math.max(r_, lo), hi - 1e-6);
        if (Math.abs(r - r_) > (kd === 'settle' ? P.entryTolU : P.anchorTolU) + 1e-9) continue;
        if (!best || r < best.r || (r === best.r && kd === 'settle' && best.kind !== 'settle')) best = { r, kind: kd, x: sx, e: q, rear: !!rear };
      }
      if (best && best.r < hi) break;
    }
    return { ...best, to: Math.max(0, best.r - off) };
  }
  // a NEW direction pressed while a split-stance stop cel is on screen (K4 stop-X-a/b or stop-X-0: one foot forward, one
  // back): finish planting first. start-0 stands with the feet together, so cutting to it pops a shoe 7-12 u; stop-X-1 is
  // already feet-together. Costs at most the remaining stop cels (<= 150 ms). Same direction keeps the resume rule.
  function holdStop(c, dir) {
    const T = c.trans, hold = env.policy === 'new' && T.kind.startsWith('stop') && dir && dir !== c.dir && (T.ci || 0) - (T.a || 0) < 1;
    if (hold && !T.held) { T.held = dir; log(`${c.r.toUpperCase()} arah baru ${dir} saat ${T.kind}: selesaikan tapak dulu`); }
    return hold;
  }
  function startSettle(c, x, e) { c.disp = null; c.trans = { kind: 'settle-' + x, t: 0, e, ci: 0, a: 0, dur: [TCEL, TCEL] }; c.moving = false; c.stance = null; c.trail = []; }
  // Transition cels (settle / stop: 75 ms each; the K4 inserted cels 37.5 ms each) advance by time but
  // never skip: at most one cel per rendered frame, and the last cel is shown at least once before idle.
  // A long frame (30 fps, a drop) stretches a cel instead of hiding it, so no cel is ever jumped over.
  function advanceCel(T) {
    if (T.ci == null) { T.ci = 0; T.a = 0; T.dur = [TCEL, TCEL]; }
    let end = 0; for (let i = 0; i <= T.ci; i++) end += T.dur[i];     // when the cel on screen ends
    if (T.ci >= T.dur.length - 1) return T.t >= end - 1e-9;         // done (last cel already on screen)
    if (T.t >= end - 1e-9) T.ci++;
    return false;
  }
  // stop-X: time-driven (75 ms per cel); stop-X-0 at the entry root, stop-X-1 at + the art's advance
  // (front shoe kept), never backwards
  function startStop(c, x, e, rear) {
    // K4: a rear-anchored stop shows stop-X-a, stop-X-b first (37.5 ms each, same root as stop-X-0) when the art has them
    const tc = transOf(c), a = rear && simOf(c).plan.approach && tc && tc['stop-' + x + '-a'] && tc['stop-' + x + '-b'] ? 2 : 0;
    c.trans = { kind: 'stop-' + x, t: 0, e, adv: simOf(c).stopCels.rootAdvanceU[x], at: 0, cel: -1, dist0: c.dist, ci: 0, a,
      dur: a ? [TCEL / 2, TCEL / 2, TCEL, TCEL] : [TCEL, TCEL] };
    c.moving = false; c.stance = null; c.trail = []; c.disp = null; stopRoot(c);
  }
  function stopRoot(c) {
    const T = c.trans, i = Math.max(0, (T.ci || 0) - (T.a || 0)); if (i === T.cel) return; T.cel = i;
    const want = T.adv[i]; if (want > T.at) { const d = want - T.at; move(c, AX[c.dir][0] * d, AX[c.dir][1] * d); T.at = want; }
  }
  function step(c, inp, dt) {
    let { dx, dy, dir } = inp; if (dx && dy) { dx *= .707; dy *= .707; }
    const want = !!(dx || dy), v = env.speed * (inp.boost ? 1.5 : 1);
    if (c.trans) {
      c.trans.t += dt;
      if (c.trans.kind === 'start' && env.policy === 'new') {
        const t = simOf(c);
        // a started step is committed (10 u, ~0.1 s): a released tap still plants walk cel 0, then the stop env.policy runs
        // distance-driven: start-0 until the art's start-1 advance, start-1 until walk cel 0's advance
        const d = Math.min(ease(v, c.trans.d, t.startUnits) * dt, t.startUnits - c.trans.d);
        move(c, AX[c.dir][0] * d, AX[c.dir][1] * d); c.trans.d += d;
        if (c.trans.d >= t.startUnits - 1e-6) { c.trans = null; c.moving = true; c.dist = 0; c.stance = null; c.disp = null; log(`${c.r.toUpperCase()} start selesai → cel 0`); }
        return;
      }
      if (c.trans.kind === 'start') {
        if (!want) c.trans = null;
        else if (c.trans.t >= 2 * TCEL) { c.trans = null; c.fromStart = true; }
        else return;
      } else if (want && !holdStop(c, dir)) {
        // pressed again: from settle-X-0 / stop-X-0 resume walking where the root is; later, play start
        const T = c.trans, resume = env.policy === 'new' && (T.ci == null ? T.t < TCEL : T.ci <= (T.a || 0)) && T.e != null && (!dir || dir === c.dir);
        c.trans = null;
        if (resume) { c.moving = true; c.dist = T.kind.startsWith('stop') ? T.dist0 + T.at : T.e * per(c); c.stance = null; log(`${c.r.toUpperCase()} jalan lagi dari ${T.kind}-0 → cel ${celOf(c)}`); }
      }
      else {
        const done = advanceCel(c.trans);
        if (done) { log(`${c.r.toUpperCase()} ${c.trans.kind} selesai → idle`); c.trans = null; }
        else if (c.trans.kind.startsWith('stop')) stopRoot(c);
        c.idleT += dt; return;
      }
    }
    const before = c.moving ? planted(c) : null, wasDir = c.dir, wasMoving = c.moving, kBefore = c.moving ? celOf(c) : -1;
    if (env.policy === 'new' && !want && c.moving && simOf(c)) {
      if (!c.fin) { const ne = nextEntry(c); c.fin = { ...ne, total: Math.max(ne.to, 1e-6), k0: celOf(c) };
        const row = simOf(c).v2.stop.find(r => r.cel === c.fin.k0 && r.frac === 0);
        log(`${c.r.toUpperCase()} lepas di cel ${c.fin.k0}: jalan ${ne.to.toFixed(1)}u ke cel ${ne.e} lalu ${ne.kind}-${ne.x}` + (row ? ` (pop terlihat ${row.visiblePopU}u)` : ''));
        c.pops.push({ type: 'stop', cel: c.fin.k0, u: row ? row.visiblePopU : null, overshootU: +ne.to.toFixed(2), kind: 'visible' }); }
      const f = c.fin, shown0 = c.disp;   // walk cel on screen in the previous frame
      let spare = dt;   // part of this frame not needed to reach the entry: credited to the first transition cel below
      if (f.to > 1e-6) { const sv = ease(v, f.to, f.total), d = Math.min(f.to, sv * dt); move(c, AX[c.dir][0] * d, AX[c.dir][1] * d); c.dist += d; f.to -= d; spare = dt - d / sv; track(c, false); if (f.to > 1e-6) return; }
      // contact-based entry: the walk cel the plan shows last (the one whose span holds the entry root) must be on screen
      // for at least one frame before the first transition cel. A long frame can carry the root from an earlier cel straight
      // to the entry; then show that walk cel at the entry root for one frame (its planted shoe is where the plan puts it).
      if (env.policy === 'new' && !f.lastShown) {
        const n = rev(c.r, c.dir).n, kLast = ((Math.ceil(c.dist / per(c) - 1e-6) - 1) % n + n) % n;
        f.lastShown = true;
        if (f.total > 1e-6 && shown0 != null && shown0 !== kLast) { c.disp = kLast; c.entryHold = (c.entryHold || 0) + 1; return; }
      }
      if (f.kind === 'settle' && f.total > 1e-6) c.dist = Math.round(c.dist / per(c)) * per(c);   // settle: exactly on the cel onset (float residue)
      if (f.kind === 'stop') { startStop(c, f.x, f.e, f.rear); log(`${c.r.toUpperCase()} stop-${f.x} di cel ${f.e} (akar maju ${simOf(c).stopCels.rootAdvanceU[f.x][1]}u)`); }
      else { startSettle(c, f.x, f.e); log(`${c.r.toUpperCase()} settle-${f.x} dari cel ${f.e} (akar tetap)`); }
      // the transition started part-way through this frame (the walk-out reached the entry early in it): its clock starts
      // there, not at the next frame. The first cel is still on screen this frame and cels never skip (advanceCel), so
      // this only removes up to one frame of dead time (release -> idle now tracks the simulation instead of +1 frame)
      if (env.policy === 'new' && c.trans && f.total > 1e-6) c.trans.t = Math.max(0, Math.min(spare, c.trans.dur[0] - 1e-6));
      c.fin = null; return;
    }
    if (want) { c.fin = null; }
    // revs without R3 transition data (OG, R1, R2) keep the PR #75 rule under 'new' too
    if ((env.policy === 'pr75' || (env.policy === 'new' && !simOf(c))) && !want && c.moving) {
      // PR #75 preview: finish the step to one rest cel if <= cycle/4, else settle at once
      const k = celOf(c), n = rev(c.r, c.dir).n, rest = restCel(c, c.dir);
      const toNext = ((rest - k + n) % n || n) * per(c) - (c.dist % per(c));
      if (c.finish === 0) c.finish = toNext <= c.cyc / 4 + 1e-6 ? toNext : 0;
      if (c.finish > 0) { const d = Math.min(c.finish, v * dt); move(c, AX[c.dir][0] * d, AX[c.dir][1] * d); c.dist += d; c.finish -= d; if (c.finish <= 1e-6) c.finish = -1; track(c, false); return; }
    }
    if (want) c.finish = 0;
    if (want && dir && dir !== c.dir) {
      let tp = null;
      if (c.moving && env.policy !== 'cur') {   // turn onto the cel that keeps a grounded shoe where it is
        // side views: the SAME anatomical foot stays planted, either shoe on a double-support (contact) cel
        // (audit reverse_match); otherwise planted point to planted point
        const cur = cels(c, c.dir)[celOf(c)], cs = cels(c, dir); let best = 0, bd = 1e9;
        cs.forEach((q, i) => {
          // down<->up: the figure flips and Zila's left foot changes screen side, so keep the grounded SOLE on its screen
          // spot whichever anatomical foot it becomes (audit reverse_match screen=True, F1_R3_REVIEW.md §14 C)
          const vv = !(AX[c.dir][1] === 0 && AX[dir][1] === 0);   // every turn except left<->right (perpendicular too: side and front/back strides share no foot geometry)
          const pairs = cur.feet && q.feet ? (vv ? Object.values(cur.feet).flatMap(a => Object.values(q.feet).map(b => [a, b]))
            : Object.keys(cur.feet).filter(f => q.feet[f]).map(f => [cur.feet[f], q.feet[f]])) : [[cur.p, q.p]];
          pairs.forEach(([a, b]) => { const d = dist2(a, b); if (d < bd) { bd = d; best = i; } });
        });
        c.dist = (Math.floor(c.dist / c.cyc) * rev(c.r, c.dir).n + best) * per(c);   // start of the matched cel: no landing on the turn frame
        tp = bd; c.turnMatch = best;
      }
      c.dir = dir;
      if (c.moving) c.turnPop = tp ?? dist2(before, planted(c));   // measured before this frame's move
    }
    if (want && !c.moving) {
      if (dir) c.dir = dir;
      c.disp = null;   // the walk cel shown before the stop belongs to the old stride (and maybe the old direction)
      if (transOf(c) && env.policy === 'new' && simOf(c)) { c.trans = { kind: 'start', t: 0, d: 0 }; log(`${c.r.toUpperCase()} mulai: start-0/1 ikut jarak (${simOf(c).startUnits}u)`); return; }
      if (transOf(c) && !c.fromStart) { c.trans = { kind: 'start', t: 0 }; log(`${c.r.toUpperCase()} mulai: 2 cel transisi (akar tetap)`); return; }
      if (c.fromStart) { c.dist = 0; c.fromStart = false; }            // start-1 leads into walk cel 0
      else if (env.policy !== 'cur') c.dist = restCel(c, c.dir) * per(c);
      c.stance = null;
    }
    c.moving = want;
    if (want) { const ox = c.x, oy = c.y; move(c, dx * v * dt, dy * v * dt); c.dist += Math.hypot(c.x - ox, c.y - oy); c.idleT = 0; }
    else c.idleT += dt;
    // pops: start / stop / turn (stop numbers here are DIAGNOSTIC: the jump if cut straight to idle)
    if (wasMoving && !c.moving) { const k = celOf(c), pop = rev(c.r, c.dir).m.transitions[c.dir].stopPopByPhaseU[k]; log(`${c.r.toUpperCase()} berhenti di cel ${k}: lompat ke idle ${pop.toFixed(1)}u (diagnostik)`); c.pops.push({ type: 'stop', cel: k, u: pop, kind: 'diagnostic' }); c.stance = null; c.trail = [];
      if (transOf(c)) { c.trans = { kind: 'settle-' + supportOf(c, k), t: 0 }; log(`${c.r.toUpperCase()} settle dari kaki ${supportOf(c, k)}`); } }
    if (c.moving && wasMoving && wasDir !== c.dir && before) { const pop = c.turnPop ?? dist2(before, planted(c)); c.turnPop = null; log(`${c.r.toUpperCase()} belok ${wasDir}→${c.dir}: kaki lompat ${pop.toFixed(1)}u`); c.pops.push({ k0: kBefore, k1: celOf(c), match: c.turnMatch, type: (AX[wasDir][0] === -AX[c.dir][0] && AX[wasDir][1] === -AX[c.dir][1]) ? 'reverse' : 'turn', from: wasDir, to: c.dir, u: pop }); c.stance = null; }
    track(c, !wasMoving && c.moving);
  }
  // displayed walk cel (owner 2026-12-05, Shift at 30 fps / jitter). celOf() is the walk phase from the distance
  // walked; it drives every rule (stops, turns, plans) and the world env.speed never changes. Only the cel ON SCREEN is
  // chosen here. When one frame moves the root more than one cel (165 u/s x 33 ms = 5.5 u > 5 u) the frame would
  // drop a cel. Pick the furthest cel up to the phase cel that (a) never drops a CONTACT cel (walk 0/6, the landing:
  // dropping it pulls the leading leg back 10.7 u) and (b) does not pull the leading leg back more than LEG_MAX
  // between the two frames; the screen may trail the phase by at most one cel. Side views with lead data only.
  const LEG_MAX = 9;
  function dispCel(c) {
    const k = celOf(c), n = rev(c.r, c.dir).n, cs = cels(c, c.dir), sim = simOf(c), lead = sim && sim.plan.leadU;
    const fresh = env.policy !== 'new' || c.disp == null || c.dispDir !== c.dir || c.stance === null;
    const ahead = fresh ? 0 : (k - c.disp + n) % n;
    if (fresh || ahead <= 1 || ahead >= n / 2) { c.dispDir = c.dir; c.dispD = c.dist; return (c.disp = k); }
    const back = q => lead ? (c.dispD + lead['walk' + c.disp]) - (c.dist + lead['walk' + q]) : 0;
    let pick = null;
    for (let j = 1; j <= ahead; j++) {
      const q = (c.disp + j) % n;
      if (back(q) <= LEG_MAX && ahead - j <= 1) pick = q;
      if (cs[q].switch && j < ahead) break;        // cannot step past a contact cel in this frame
    }
    if (pick == null) pick = (c.disp + 1) % n;     // nothing within the limits: one cel forward (trails the phase)
    if (pick !== k) c.dispLag = (c.dispLag || 0) + 1;
    c.dispD = c.dist; return (c.disp = pick);
  }
  function track(c, started) {
    if (!c.moving && c.finish <= 0) { c.slip = 0; c.disp = null; return; }
    const k = dispCel(c), cs = cels(c, c.dir), p = planted(c, c.dir, k);
    if (c.stance === null || (k !== c.prev && cs[k].switch)) { c.stance = p; c.trail.push(p); if (c.trail.length > 12) c.trail.shift(); }
    c.slip = dist2(p, c.stance); c.slipMax = Math.max(c.slipMax, c.slip); c.prev = k;
    if (started) { log(`${c.r.toUpperCase()} mulai di cel ${k}${cs[k].switch ? ' (kontak)' : ''}`); c.pops.push({ type: 'start', cel: k, rest: k === restCel(c, c.dir), u: rev(c.r, c.dir).m.transitions[c.dir].stopPopByPhaseU[k] }); }
  }

  // sheet column shown for a character: 0/1 idle, 2.. walk cels, then the transition columns
  function colOf(c) {
    if (c.trans && transOf(c)) {
      const T = c.trans;
      if (T.d != null) return transOf(c)[T.kind][T.d < simOf(c).startCel1Units ? 0 : 1];
      if (T.ci == null) return transOf(c)[T.kind][Math.min(1, Math.floor(T.t / TCEL))];   // start cels (pr75)
      if (T.a && T.ci < T.a) return transOf(c)[T.kind + '-' + 'ab'[T.ci]][0];
      return transOf(c)[T.kind][T.ci - (T.a || 0)];
    }
    if (c.moving || c.finish > 0 || c.fin) return 2 + (c.disp ?? celOf(c));
    return (c.idleT % 2.4) > 1.8 ? 1 : 0;
  }
  // per-direction frame size and sheet row (down/up 224x312, left/right 224x272, same pivot: f1_review_build.sheet)
  function frameRect(R, d, col) {
    const [fw, fh] = (R.m.frames && R.m.frames[d]) || [FW, FH];
    return { sx: col * fw, sy: R.m.rowY && R.m.rowY[d] != null ? R.m.rowY[d] : ROW[d] * FH, fw, fh };
  }
  return { rev, mk, cels, per, celOf, planted, dist2, restCel, transOf, simOf, supportOf, nextEntry, step, dispCel, track, colOf, frameRect,
           TCEL, PX, PY, S, AX };
}
if (typeof module === 'object' && module.exports) module.exports = ZilaF1Core;
