"""Motion-aware audit of a Zila walk cycle (F1 review, docs/bedroom-v2/F1_MOTION_REVIEW.md).

usage: python3 tools/zila-v2/motion_audit.py <cel-dir> --cycle 60 [--label R2] [--json out.json] [--gate 110]
                                             [--dirs left,right] [--r3|--r31|--k4] [--manifest manifest.json]

--dirs   only these directions (default: every direction that has walk cels in <cel-dir>), so a
         single-direction delivery (R3 starts with `left`) can be audited on its own
--r3     the approved walk contract v2 (CODEX_BRIEF_ZILA_V2_FOUNDATION.md §4a): 12 cels per cycle,
         transition cels required (settle-<dir>-L-0/1, settle-<dir>-R-0/1, start-<dir>-0/1) and
         per-cel support/contact metadata required in the manifest (--manifest, default
         <cel-dir>/../manifest.json); metadata must agree with the raster
--r31    --r3 plus the contact-to-stop cels stop-<dir>-L/R-0/1 (K2); stopping distance = all root
         travel release -> idle (<= 15 u)
--k4     --r31 plus the inserted cels stop-<dir>-L/R-a and -b (K4, owner 2026-12-05; 37.5 ms each),
         shown before a rear-anchored stop-X-0: leading leg pulled back <= 9 u between shown frames
         (as rendered) at every release position (dense 100 per cel); their planted rear shoe on
         stop-X-0's (<= 0.5 u)

<cel-dir> holds idle-<dir>-0.png and walk-<dir>-<n>.png (224x272, root pivot (112,264),
figure 246 px = 95 world units). Everything is measured from the raster; metadata is not
trusted. Complements tools/zila-v2/check_frames.py (structure), it does not replace it.

Per direction:
  planted shoe   the shoe carrying the body in each cel. Side views: the shoe run touching the
                 ground row. Down/up views: the shoe (left or right of centre) whose sole moves
                 against travel by one cel interval
  boundary drift planted-shoe drift in WORLD space between consecutive cels of one stance when
                 the root advances cycle/N per cel (what the art controls)
  continuous     the same, sampled every 0.25 u while the renderer HOLDS each cel and the root
                 keeps moving (art + renderer); for a perfect cel this equals cycle/N
  steps          world distance between successive landings; uneven = limp
  bob            head-top travel over the cycle; upper-body IoU vs idle (silhouette pop)
Transitions (renderer policy, simulated): foot pop in world units when starting, stopping at
each phase, and turning, for the CURRENT policy (phase = distance % cycle, kept across
direction changes, snap to idle) and the PROPOSED policy (start on a contact cel, turn onto
the cel whose planted shoe lands closest to the planted point).
Speed table: cadence, cel rate and hold slip at 72, 90, 110 and 165 u/s.
"""
import sys, os, re, json, math
from PIL import Image
W, H, PX, PY, FIG, UNITS = 224, 272, 112, 264, 246, 95
S = UNITS / FIG
SPEEDS = [72, 90, 110, 165]
DIRS = ['down', 'left', 'right', 'up']
AXIS = {'left': (-1, 0), 'right': (1, 0), 'down': (0, 1), 'up': (0, -1)}


def load(path):
    a = Image.open(path).convert('RGBA').getchannel('A'); return a, a.load()


def lowest(px, x, y0=PY + 6, h=H):
    for y in range(min(h - 1, y0), 150, -1):
        if px[x, y] > 128: return y
    return None


def side_runs(px, g=None):
    """shoe runs touching the ground row: [(centre x, length)], ground row. g: use this ground row
    instead of the cel's lowest pixel (K4 inserted cels: the floor of stop-X-0, see _frame_shoes)"""
    low = [lowest(px, x) for x in range(W)]
    g = max(v for v in low if v is not None) if g is None else g
    cols = [x for x, v in enumerate(low) if v is not None and v >= g - 2]
    runs, cur = [], [cols[0]]
    for x in cols[1:]:
        if x - cur[-1] <= 2: cur.append(x)
        else: runs.append(cur); cur = [x]
    runs.append(cur)
    return [((r[0] + r[-1]) / 2, len(r)) for r in runs if len(r) >= 6] or [((runs[0][0] + runs[0][-1]) / 2, len(runs[0]))], g


def side_contact(px):
    runs, g = side_runs(px); return max(runs, key=lambda r: r[1])[0], g


def half_soles(px, h=None):
    """lowest sole in each screen half (down/up views). h: canvas height, scan from its last row (a vertical
    stride puts the front sole up to 15 u = 39 px below the pivot, see vertical_walk); None keeps the old scan"""
    out = []
    for xs in (range(64, PX - 6), range(PX + 6, 160)):   # gap so one shoe never leaks into the other half
        low = {x: (lowest(px, x, h - 1, h) if h else lowest(px, x)) or 0 for x in xs}; y = max(low.values())
        cols = [x for x in xs if low[x] >= y - 2]
        out.append((y, sum(cols) / len(cols)))
    return out


def iou(a1, a2, rows=140):
    b1 = a1.crop((0, 0, W, rows)).tobytes(); b2 = a2.crop((0, 0, W, rows)).tobytes()
    i = u = 0
    for p, q in zip(b1, b2):
        p, q = p > 128, q > 128; i += p and q; u += p or q
    return i / u if u else 1


def band_iou(a1, a2, y0, y1, shift=6):
    """IoU of rows y0..y1, best over a small vertical shift (so body bob is not counted)"""
    best = 0
    m1 = a1.crop((0, y0, W, y1)).tobytes()
    for dy in range(-shift, shift + 1):
        m2 = a2.crop((0, y0 + dy, W, y1 + dy)).tobytes(); i = u = 0
        for p, q in zip(m1, m2):
            p, q = p > 128, q > 128; i += p and q; u += p or q
        best = max(best, i / u if u else 1)
    return best


def top_row(a):
    b = a.point(lambda v: 255 if v > 24 else 0).getbbox(); return b[1] if b else None


Y_STILL_U = 1.5   # Y axis: a sole is grounded if it stays within this of its world position in a neighbouring cel
along_y = lambda p_, ax: p_[0] * ax[0] + p_[1] * ax[1]


def planted(d, dirn, cycle):
    files = sorted((f for f in os.listdir(d) if f.startswith(f'walk-{dirn}-')), key=lambda f: int(f.rsplit('-', 1)[1][:-4]))
    n = len(files); per = cycle / n; ax = AXIS[dirn]
    A = [load(os.path.join(d, f)) for f in files]
    cels = []
    if dirn in ('left', 'right'):
        # several shoe runs can touch the ground (double support, or the swing shoe skimming the
        # floor). Follow the planted shoe: it should sit one cel interval further back than in the
        # previous cel. A run far enough ahead of that (>= 40 % of a step) is a new landing.
        R = [side_runs(px) for _, px in A]; fwd = lambda x: (x - PX) * S * ax[0]
        pick = [max(r[0], key=lambda q: q[1])[0] for r in R]
        for _ in range(3):   # go round the loop until the choice settles
            for i in range(n):
                exp = fwd(pick[i - 1]) - per
                cont = min(R[i][0], key=lambda q: abs(fwd(q[0]) - exp))[0]
                front = max(R[i][0], key=lambda q: fwd(q[0]))[0]
                pick[i] = front if fwd(front) - exp >= .4 * cycle / 2 else cont
        for i, (_, px) in enumerate(A):
            x, g = pick[i], R[i][1]; cels.append({'cel': i, 'p': ((x - PX) * S, (g - PY) * S), 'x': x, 'row': g})
            other = [q[0] for q in R[i][0] if q[0] != x and q[1] >= 6]          # second grounded shoe (double support)
            if other: cels[-1]['pOther'] = ((other[0] - PX) * S, (g - PY) * S)
        for i, c in enumerate(cels):   # a new stance starts where the planted shoe jumps forward
            c['switch'] = c['p'][0] * ax[0] > cels[i - 1]['p'][0] * ax[0] + per * .5
    else:
        soles = [half_soles(px, a.size[1]) for a, px in A]; e = per / S * (-1 if dirn == 'down' else 1)
        for i in range(n):
            err = [min(abs(soles[(i + 1) % n][h][0] - soles[i][h][0] - e), abs(soles[i][h][0] - soles[i - 1][h][0] - e)) for h in (0, 1)]
            h = 0 if err[0] <= err[1] else 1; y, x = soles[i][h]
            cels.append({'cel': i, 'p': ((x - PX) * S, (y - PY) * S), 'shoe': 'LR'[h], 'x': x, 'row': y, 'fitPx': round(err[h], 1)})
        for i, c in enumerate(cels): c['switch'] = c['shoe'] != cels[i - 1]['shoe']
    for c in cels: c['along'] = c['p'][0] * ax[0] + c['p'][1] * ax[1]
    sw = [i for i, c in enumerate(cels) if c['switch']] or [0]
    for i, c in enumerate(cels): c['stance'] = sum(1 for k in sw if k <= i) % max(1, len(sw))
    if dirn in ('left', 'right'):   # anatomical feet (contract: cel 0 = left-foot contact); both shoes on double-support cels
        for c in cels:
            f = 'L' if c['stance'] == cels[0]['stance'] else 'R'
            c['feet'] = {f: c['p'], **({'LR'[f == 'L']: c.pop('pOther')} if 'pOther' in c else {})}
    else:
        # Y axis (owner 2026-12-05: do not assume the side-view contact rule). In a front/back view both soles are
        # always drawn and the planted sole is NOT on a fixed floor row: it travels up/down the canvas while it stays
        # still in the world (perspective), and a lifted sole can sit lower than a planted one. So a foot is grounded
        # when its world position (root + sole) stays put to the next or previous cel (<= Y_STILL_U), not when it is
        # the lowest pixel. Anatomical side: facing the camera (down) Zila's left foot is on the screen's right half;
        # facing away (up) on the left half.
        Lh = 1 if dirn == 'down' else 0
        sl = [half_soles(px, a.size[1]) for a, px in A]
        loc = [[((x - PX) * S, (y - PY) * S) for y, x in s_] for s_ in sl]
        wld = [[k * per + along_y(p_, ax) for p_ in loc[k]] for k in range(n)]
        for k, c in enumerate(cels):
            feet, grounded = {}, []
            for h in (0, 1):
                f = 'L' if h == Lh else 'R'
                nb = [wld[(k + 1) % n][h] + (cycle if k == n - 1 else 0), wld[k - 1][h] - (cycle if k == 0 else 0)]
                if min(abs(wld[k][h] - w) for w in nb) <= Y_STILL_U: feet[f] = loc[k][h]; grounded.append(f)
            c['feet'] = feet or {c['shoe'] == 'LR'[Lh] and 'L' or 'R': c['p']}
            c['soles'] = {('L' if h == Lh else 'R'): loc[k][h] for h in (0, 1)}   # both soles, grounded or not
    return cels, per, A


# Y axis gates (owner 2026-12-06: calibrate for the perspective, do not copy the horizontal gates). Each limit names
# where it comes from; 'diag' rows are measured and reported but not gated until the first real down/up delivery has
# been reviewed at 1x.
GATE_V = {
    'supportStepU': 1.0,            # brief: support sole moves 5 u (13 px) per cel against the root, +-1 u -> world <= 1 u
    'supportLateralU': 1.0,         # the root never moves in x on a vertical walk: the support sole keeps its screen x
    'swingBackU': round(6 * S, 2),  # brief: lift <= ~6 px. On Y a lift reads as a step back (down: up the screen =
                                    # backwards; up: up the screen = forwards, then back on landing)
    'stepRatio': 1.15,              # left and right steps the same length (physics, same as GATE)
    'clippedCels': 0,               # no walk/idle cel touches the canvas bottom row (a clipped sole cannot be measured)
}


def vertical_walk(d, dirn, cycle, cels, per):
    """per-foot world tracks on a down/up walk (both soles always drawn, anatomical labels from planted()).
    Between two cels the SUPPORT foot is the one whose world position changes least; the other is the swing foot.
    support step   world change of the support sole between cels (art + root, what the player sees sliding)
    support x      screen-x change of the support sole (root does not move sideways)
    swing back     the swing sole moving backwards in the world between cels (lift read along Y)
    swing advance  per-cel advance of the swing sole; even = no lurch (diagnostic until calibrated at 1x)
    steps          world distance between successive landings, from the support switches
    canvas         lowest sole row and cels touching the bottom row (needed margin below the pivot)"""
    n = len(cels); ax = AXIS[dirn]; feet = sorted(cels[0]['soles'])
    Wd = lambda k, f: (k // n) * cycle + (k % n) * per + along_y(cels[k % n]['soles'][f], ax)
    X = lambda k, f: cels[k % n]['soles'][f][0]
    bnd, landings = [], []
    for k in range(2 * n):
        dw = {f: Wd(k + 1, f) - Wd(k, f) for f in feet}; sup = min(feet, key=lambda f: abs(dw[f])); sw = [f for f in feet if f != sup][0]
        bnd.append({'k': k % n, 'sup': sup, 'supU': abs(dw[sup]), 'latU': abs(X(k + 1, sup) - X(k, sup)), 'swBack': max(0.0, -dw[sw]), 'swAdv': dw[sw]})
    for i in range(1, len(bnd)):
        if bnd[i]['sup'] != bnd[i - 1]['sup']: landings.append(Wd(bnd[i]['k'] + (n if i >= n else 0), bnd[i]['sup']))
    steps = [round(b - a, 2) for a, b in zip(landings, landings[1:])]
    B = bnd[:n]; adv = [b['swAdv'] for b in B if b['swAdv'] > 0]
    clipped, low = [], 0
    for f in sorted(os.listdir(d)):
        if not re.match(rf'(walk|idle)-{dirn}-\d+\.png$', f): continue
        a, px = load(os.path.join(d, f)); h = a.size[1]; low = max(low, max(y for y, _ in half_soles(px, h)))
        if any(px[x, h - 1] > 128 for x in range(a.size[0])): clipped.append(f)
    sup_n = {f: sum(1 for b in B if b['sup'] == f) for f in feet}
    # lift estimate. A lift moves the sole up the screen, which on Y reads as backwards (down) or forwards (up), so
    # over one swing it takes ~L/2 off the first cel's advance and adds it to the last (down; reversed for up).
    # last - first ~= L, ASSUMING a time-symmetric swing path (ease-in = ease-out). Diagnostic until calibrated.
    lift = {}
    for f in feet:
        span = [b['swAdv'] for b in B[i:] + B[:i] if b['sup'] != f] if (i := next((j for j in range(n) if B[j]['sup'] != f and B[j - 1]['sup'] == f), None)) is not None else []
        if len(span) >= 2: lift[f] = round((span[-1] - span[0]) * (1 if dirn == 'down' else -1) / S, 1)
    return {'boundaries': [{'k': b['k'], 'support': b['sup'], 'supportStepU': round(b['supU'], 2), 'swingAdvanceU': round(b['swAdv'], 2)} for b in B],
            'supportStepMaxU': round(max(b['supU'] for b in B), 2), 'supportLateralMaxU': round(max(b['latU'] for b in B), 2),
            'swingBackMaxU': round(max(b['swBack'] for b in B), 2),
            'swingAdvanceU': {'max': round(max(adv), 2) if adv else None, 'mean': round(sum(adv) / len(adv), 2) if adv else None,
                              'evenness': round(max(adv) / (sum(adv) / len(adv)), 2) if adv else None, 'gated': False},
            'liftEstimatePx': {**lift, 'gated': False, 'assumes': 'time-symmetric swing'},
            'supportCels': sup_n, 'stepsU': steps[:4], 'stepRatio': round(max(steps[:4]) / min(steps[:4]), 2) if len(steps) >= 2 and min(steps[:4]) > 0 else None,
            'canvas': {'height': h, 'lowestSoleRow': low, 'belowPivotU': round((low - PY) * S, 2), 'clipped': clipped},
            'note': 'support = foot whose world position changes least between two cels; landings from support switches'}


def warn_vertical(out, lift_px=6):
    """not gated yet (owner 2026-12-06: calibrate at 1x on the first real down/up delivery)"""
    w = []
    for dn, r in out['dirs'].items():
        v = r.get('vertical')
        if not v: continue
        hi = {f: x for f, x in v['liftEstimatePx'].items() if isinstance(x, (int, float)) and x > lift_px}
        if hi: w.append(f"{dn}: swing lift estimated {hi} px (brief ~{lift_px} px; estimate assumes a symmetric swing - check at 1x)")
    return w


def gate_vertical(out):
    g = GATE_V; fails = []
    for dn, r in out['dirs'].items():
        v = r.get('vertical')
        if not v: continue
        if v['canvas']['clipped']: fails.append(f"{dn}: sole clipped at the canvas bottom in {len(v['canvas']['clipped'])} cels ({', '.join(v['canvas']['clipped'][:3])}...): canvas {v['canvas']['height']} px is too short for the stride")
        if v['supportStepMaxU'] > g['supportStepU']: fails.append(f"{dn}: support sole slides {v['supportStepMaxU']}u in the world between cels (max {g['supportStepU']}; brief: 5 u = 13 px per cel against the root)")
        if v['supportLateralMaxU'] > g['supportLateralU']: fails.append(f"{dn}: support sole shifts sideways {v['supportLateralMaxU']}u (max {g['supportLateralU']})")
        if v['swingBackMaxU'] > g['swingBackU']: fails.append(f"{dn}: swing sole goes back {v['swingBackMaxU']}u between cels (lift reads as a jerk on Y, max {g['swingBackU']}u = 6 px)")
        if v['stepRatio'] is None or v['stepRatio'] > g['stepRatio']: fails.append(f"{dn}: uneven steps {v['stepsU']} (ratio {v['stepRatio']}, max {g['stepRatio']})")
    return fails


def audit_dir(d, dirn, cycle):
    cels, per, A = planted(d, dirn, cycle); n = len(cels)
    idle = load(os.path.join(d, f'idle-{dirn}-0.png'))
    bd = max([abs(cels[(k + 1) % n]['along'] + per - cels[k]['along']) for k in range(n) if not cels[(k + 1) % n]['switch']] or [0])
    # continuous: the root advances in 0.25 u steps while each cel is held for `per`
    cont, land, base, prev, dist = 0, [], None, None, 0.0
    while dist <= cycle * 3:
        k = int(dist // per) % n; c = cels[k]; w = dist + c['along']
        if prev is None or (k != prev and c['switch']): land.append(w); base = w   # a new stance lands
        cont = max(cont, abs(w - base)); prev = k; dist += .25
    steps = [round(b - a, 2) for a, b in zip(land, land[1:])][1:5]
    tops = [top_row(a) for a, _ in A]; ious = [iou(idle[0], a) for a, _ in A]
    head = [band_iou(idle[0], a, 10, 120) for a, _ in A]      # head + hair: should match idle (identity)
    torso = [band_iou(idle[0], a, 120, 205) for a, _ in A]    # jacket + arms: should move (arm swing)
    rnd = lambda v: round(v, 2) if isinstance(v, float) else ([round(t, 2) for t in v] if isinstance(v, tuple) else v)
    return {'cels': [{k: rnd(v) for k, v in c.items()} for c in cels],
            'celUnits': round(per, 2), 'boundaryDriftU': round(bd, 2), 'continuousDriftU': round(cont, 2),
            'stepsU': steps, 'stepRatio': round(max(steps) / min(steps), 2) if steps and min(steps) > 0 else None,
            'bobPx': max(tops) - min(tops), 'upperIoUvsIdle': {'min': round(min(ious), 3), 'mean': round(sum(ious) / len(ious), 3)},
            'headIoUvsIdle': round(min(head), 3), 'torsoIoUvsIdle': {'min': round(min(torso), 3), 'max': round(max(torso), 3)},
            **({'vertical': vertical_walk(d, dirn, cycle, cels, per)} if dirn in ('down', 'up') else {})}


def reverse_match(c, target, screen=False):
    """(pop u, target cel) on reversal with the root kept: side views keep the SAME anatomical foot planted,
    using either grounded shoe on a double-support (contact) cel; other views: planted point to planted point.
    screen (down<->up): facing the camera Zila's left foot is on the screen's right half, facing away on the left,
    so the same anatomical foot jumps to the other side (~2 x 6 u). Keep the grounded SOLE where it is on screen
    instead, whichever anatomical foot it becomes (the whole figure flips on that frame anyway)"""
    d2 = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
    if screen and 'feet' in c and all('feet' in q for q in target):
        return min((d2(p, r), q['cel']) for q in target for p in c['feet'].values() for r in q['feet'].values())
    if 'feet' in c and all('feet' in q for q in target):
        return min((d2(p, q['feet'][f]), q['cel']) for q in target for f, p in c['feet'].items() if f in q['feet'])
    return min((d2(c['p'], q['p']), q['cel']) for q in target)


def idle_shoes(d, dirn):
    a, px = load(os.path.join(d, f'idle-{dirn}-0.png'))
    if dirn in ('left', 'right'):
        x, g = side_contact(px); return [((x - PX) * S, (g - PY) * S)]
    return [((x - PX) * S, (y - PY) * S) for y, x in half_soles(px, a.size[1])]


def transitions(d, cycle, res):
    """foot pop (world units) at start / stop / turn, current vs proposed renderer policy"""
    C = {dn: res[dn]['cels'] for dn in res}; n = len(next(iter(C.values())))
    dist2 = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
    out = {}
    for dn in C:
        shoes = idle_shoes(d, dn)
        stop = [round(min(dist2(c['p'], s) for s in shoes), 2) for c in C[dn]]
        contact = [k for k, c in enumerate(C[dn]) if c['switch']] or [0]
        out[dn] = {'stopPopByPhaseU': stop, 'stopPopMaxU': max(stop),
                   'startPopCurrentWorstU': max(stop), 'startPopProposedU': min(stop[k] for k in contact)}
    pairs = [('left', 'right'), ('right', 'left'), ('down', 'up'), ('up', 'down'), ('left', 'up'), ('down', 'left'), ('right', 'down'), ('up', 'right')]
    pairs += [(a, b) for a in DIRS for b in DIRS if a != b and (a, b) not in pairs]   # all 12 ordered pairs (four-direction review)
    turn = {}
    for a, b in pairs:
        if a not in C or b not in C or len(C[a]) != len(C[b]): continue
        cur = [dist2(C[a][k]['p'], C[b][k]['p']) for k in range(n)]
        vv = not (a in ('left', 'right') and b in ('left', 'right'))   # down<->up and perpendicular turns: screen sole
        new = [reverse_match(C[a][k], C[b], vv)[0] for k in range(n)]
        turn[f'{a}->{b}'] = {'currentMaxU': round(max(cur), 2), 'currentMeanU': round(sum(cur) / n, 2), 'proposedMaxU': round(max(new), 2),
                             **({'rule': 'screen sole', 'sameFootMaxU': round(max(reverse_match(C[a][k], C[b])[0] for k in range(n)), 2)} if vv else {})}
    out['turns'] = turn
    return out


def speed_table(cycle, n):
    return [{'speed': v, 'stepsPerSecond': round(v / (cycle / 2), 2), 'celsPerSecond': round(v / (cycle / n), 1),
             'msPerCel': round(1000 * (cycle / n) / v, 1), 'holdSlipU': round(cycle / n, 2)} for v in SPEEDS]


# ---------------------------------------------------------------- proposed motion gate
# Thresholds of the proposed walk contract (docs/bedroom-v2/F1_MOTION_REVIEW.md §5). Structural
# checks (size, RGBA, margins, head row, idle soles/centre, cross-outfit) stay in check_frames.py.
GATE = {
    'boundaryDriftU': 1.0,        # planted shoe stays put between cels of one stance (art)
    'holdSlipU': 5.0,             # cycle / N: slip while a cel is held (12 cels over 60 u = 5 u)
    'stepRatio': 1.15,            # left and right steps the same length (no limp)
    'headIoUmin': 0.93,           # head/hair = idle head (identity, no pop when starting)
    'torsoIoUmax': 0.97,          # some cel must differ from idle in the jacket/arm band (arm swing)
    'bobPx': (2, 7),              # head-top travel over the cycle, canvas px
    'cadence': (2.6, 3.8),        # steps per second at the contract walk speed
    'reverseArtLimitU': 2.0,      # opposite views: some cel lands within 2 u of any planted point
}


def gate(out, speed):
    g = GATE; fails = []
    for dn, r in out['dirs'].items():
        if 'vertical' in r: pass   # drift and steps: gate_vertical (Y axis, world-still support sole)
        elif r['boundaryDriftU'] > g['boundaryDriftU']: fails.append(f"{dn}: planted shoe drifts {r['boundaryDriftU']}u between cels (max {g['boundaryDriftU']})")
        if r['celUnits'] > g['holdSlipU']: fails.append(f"{dn}: {r['celUnits']}u per cel -> slip while held (max {g['holdSlipU']}u: more cels or a shorter cycle)")
        if 'vertical' not in r and (r['stepRatio'] is None or r['stepRatio'] > g['stepRatio']): fails.append(f"{dn}: uneven steps {r['stepsU']} (ratio {r['stepRatio']}, max {g['stepRatio']})")
        if r['headIoUvsIdle'] < g['headIoUmin']: fails.append(f"{dn}: head differs from idle (IoU {r['headIoUvsIdle']}, min {g['headIoUmin']})")
        if r['torsoIoUvsIdle']['min'] > g['torsoIoUmax']: fails.append(f"{dn}: upper body frozen, no arm swing (torso IoU >= {r['torsoIoUvsIdle']['min']})")
        if not g['bobPx'][0] <= r['bobPx'] <= g['bobPx'][1]: fails.append(f"{dn}: bob {r['bobPx']}px (want {g['bobPx'][0]}-{g['bobPx'][1]})")
    cad = speed / (out['cycleUnits'] / 2)
    if not g['cadence'][0] <= cad <= g['cadence'][1]: fails.append(f"cadence {cad:.2f} steps/s at {speed} u/s (want {g['cadence'][0]}-{g['cadence'][1]})")
    C = out['dirs']; dist2 = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
    for a, b in (('left', 'right'), ('right', 'left'), ('down', 'up'), ('up', 'down')):
        if a not in C or b not in C: continue      # single-direction delivery: checked once both exist
        lim = max(reverse_match(c, C[b]['cels'], a in ('down', 'up'))[0] for c in C[a]['cels'])
        if lim > g['reverseArtLimitU']: fails.append(f"{a}->{b}: reversing pops the planted shoe up to {lim:.1f}u (no matching cel; strides not mirrored)")
    return fails + gate_vertical(out)


# transition cels and metadata (walk contract v2 / R3)
GATE_R3 = {'cels': 12, 'holdU': 2.0, 'endVsIdleU': 2.0, 'fromIdleU': 2.0, 'intoCel0U': 2.0, 'headIoUmin': 0.93,
           # start/stop acceptance (visible, simulated with the v2 renderer policy; see transition_sim)
           'landingU': 2.0,            # every walk frame change incl. the 11 -> 0 wrap: grounded foot stays put
           'stopVisiblePopU': 2.0,     # release at every phase (12 cels x 2 sub-positions)
           'stopTotalU': 15.0,         # ALL root travel release -> idle (owner 2026-12-05), stop cels included
           'timeToIdleMaxS': 0.35,     # release -> idle at 110 u/s
           'startVisiblePopU': 2.0,    # idle -> start-0 -> start-1 -> walk 0 -> walk 1, root distance-driven
           'repressVisiblePopU': 2.0,  # key pressed again during settle
           'entryPerSide': 1,
           # K4 (owner 2026-12-05): inserted cels stop-X-a, stop-X-b before a rear-anchored stop-X-0
           'legBackU': 9.0,            # leading leg pulled back between shown frames, every release position
           'approachRearU': 0.5}       # stop-X-a/b rear (support) shoe vs stop-X-0 rear shoe: planted, <= ~1 px


def cycle_of(out):
    return out.get('cycleUnits', 60)


def gate_r3(out, need_stop=False, need_k4=False):
    """need_stop: R3.1 (K2 approved) - the contact-to-stop cels must be delivered.
    need_k4: K4 - the inserted stop-X-a cels must be delivered; the leg-back and planted-shoe checks
    also run whenever stop-X-a cels are present"""
    g = GATE_R3; fails = []
    for dn, r in out['dirs'].items():
        if len(r['cels']) != g['cels']: fails.append(f"{dn}: {len(r['cels'])} walk cels (contract: {g['cels']})")
        t = out['transitionCels'][dn]
        if t['missing']: fails.append(f"{dn}: transition cels missing: {', '.join(t['missing'])}")
        for name, v in t.items():
            if name == 'missing': continue
            for k in ('holdU', 'endVsIdleU', 'fromIdleU', 'intoCel0U'):
                if k in v and v[k] > g[k]: fails.append(f"{dn} {name}: {k} {v[k]}u (max {g[k]}u)")
            if v['headIoUvsIdle'] < g['headIoUmin']: fails.append(f"{dn} {name}: head differs from idle (IoU {v['headIoUvsIdle']})")
    for dn, t in (out.get('transitionSim') or {}).items():
        if not t.get('available'): fails.append(f"{dn}: start/stop simulation needs start + settle cels"); continue
        for x in 'LR':
            if len(t['entryCels'][x]) < g['entryPerSide']: fails.append(f"{dn}: no walk cel matches settle-{x}-0 (no place to stop on that foot)")
        wl = t['walkLoop']
        if wl['landingMaxU'] > g['landingU']:
            bad = [f"{b['from']}->{b['to']} {b['u']}u" for b in wl['boundaries'] if b['u'] > g['landingU']]
            fails.append(f"{dn}: walk landing pop {', '.join(bad)} (max {g['landingU']}u)")
        v2 = t['v2']
        if v2['stopVisiblePopMaxU'] > g['stopVisiblePopU']:
            bad = sorted({r['cel'] for r in v2['stop'] if r['visiblePopU'] > g['stopVisiblePopU']})
            fails.append(f"{dn}: stop visible pop {v2['stopVisiblePopMaxU']}u when released in cel(s) {bad} (max {g['stopVisiblePopU']}u)")
        if v2['travelMaxU'] > g['stopTotalU']:
            bad = sorted({r['cel'] for r in v2['stop'] if r['travelU'] > g['stopTotalU']})
            fails.append(f"{dn}: stopping distance {v2['travelMaxU']}u (release -> idle, walking {v2['overshootMaxU']}u + stop cels) in cel(s) {bad} (max {g['stopTotalU']}u)")
        if v2['timeToIdleMaxS@110'] > g['timeToIdleMaxS']: fails.append(f"{dn}: release -> idle {v2['timeToIdleMaxS@110']}s at 110 u/s (max {g['timeToIdleMaxS']}s)")
        if t['start']['distanceDrivenVisiblePopU'] > g['startVisiblePopU']: fails.append(f"{dn}: start visible pop {t['start']['distanceDrivenVisiblePopU']}u (max {g['startVisiblePopU']}u)")
        sc = t.get('stopCels') or {}
        if need_stop and not sc.get('present'): fails.append(f"{dn}: contact-to-stop cels stop-{dn}-L/R-0/1 missing (R3.1, K2)")
        if sc.get('present'):
            for x, ra in sc['rootAdvanceU'].items():
                if not (0 <= ra[0] <= ra[1] <= cycle_of(out) / 2): fails.append(f"{dn} stop-{x}: root advance {ra}u must rise and stay within half a cycle")
            # every stop pair is reachable: used by at least one release position
            used = {(r['entry'] or {}).get('side') for r in t['v2']['stop'] if (r['entry'] or {}).get('kind') == 'stop'}
            for x in 'LR':
                if x not in used: fails.append(f"{dn} stop-{x}: no release position can enter stop-{x} within {ENTRY_TOL_U}u (anchor shoes do not match the walk)")
        lb = (t.get('v2') or {}).get('legBackU'); appr = (t.get('plan') or {}).get('approach')
        if need_k4 and not appr: fails.append(f"{dn}: inserted stop cels stop-{dn}-L/R-a/b missing (K4)")
        if appr or need_k4:
            if lb and lb.get('measured', True) and lb['stopMaxU'] > g['legBackU']:   # vertical: not measured yet (axis y)
                fails.append(f"{dn}: leading leg pulled back {lb['stopMaxU']}u between frames (worst release cel {lb['denseWorstAt']['cel']} +{lb['denseWorstAt']['frac']}; max {g['legBackU']}u)")
            for x, u in ((sc.get('approachRearShiftU') or {}).items()):
                if u > g['approachRearU']: fails.append(f"{dn} stop-{x}: planted rear shoe {u}u off stop-{x[0]}-0's (max {g['approachRearU']}u)")
        if (t['repressVisiblePopMaxU'] or 0) > g['repressVisiblePopU']: fails.append(f"{dn}: re-press during settle pops {t['repressVisiblePopMaxU']}u")
    mc = out.get('manifestCheck', {})
    if not mc.get('present'): fails.append('manifest with walk.cels support/contact metadata missing')
    else:
        for dn, v in mc['dirs'].items():
            if not v['ok']: fails.append(f"{dn}: metadata " + (v.get('why') or '; '.join(v['problems'][:4])))
    return fails


# ---------------------------------------------------------------- start / stop simulation (R3)
# The old transition numbers (stopPopByPhaseU, startPopCurrentWorstU) are DIAGNOSTIC: the distance
# from a walk cel's planted shoe to the idle shoe, i.e. the pop if the renderer cut straight from that
# cel to idle with no transition art. What a player sees depends on the renderer policy, so this
# simulates the frames the renderer actually shows when the key is released (or pressed) at every
# phase and measures the VISIBLE pop: at each frame change, how far the foot that stays on the
# floor moves in world space (the closest pair of grounded shoes between the two frames, with the
# root movement applied). A walk landing is allowed (the old planted shoe is still on the floor as
# the rear foot, so the pair distance stays small).
SIM_SPEEDS = (110, 165)
DECEL_FLOOR = 0.45          # stop: speed eases from v to 0.45 v over the finishing distance
SETTLE_CEL_S = 0.075        # transition cels, 75 ms each
ANCHOR_TOL_U = 2.0   # a stop anchor may sit up to the visible-pop limit off the planted shoe (Codex stop-plan.js uses the same)
FRACS = (0.0, 0.25, 0.3, 0.5, 0.75)   # release positions in each cel; 0.3 = just past ENTRY_TOL_U (worst case)
ENTRY_TOL_U = 1.25          # inside an entry cel, settle at once up to this far past its onset (the shoe has slid at most this much)


def _frame_shoes(d, dirn, name):
    """K4 inserted cels (stop-X-a/-b) share stop-X-0's root and are anchored on its rear shoe, so their
    contact is read in stop-X-0's floor window (renderer-consistent). With the cel's own lowest pixel the
    window shifts up 1 px when the front foot is airborne and a pixel-identical rear shoe reads ~0.2 u off."""
    m = re.match(r'^(stop-.+-[LR])-[ab]$', name)
    if m and dirn in ('left', 'right') and os.path.exists(os.path.join(d, m.group(1) + '-0.png')):
        return shoes(load(os.path.join(d, name + '.png'))[1], dirn, side_runs(load(os.path.join(d, m.group(1) + '-0.png'))[1])[1])
    a, px = load(os.path.join(d, name + '.png')); return shoes(px, dirn, None, a.size[1])


def transition_sim(d, dirn, res, cycle):
    """Simulate what the renderer (tools/zila-v2/f1-preview.html, policy v2) shows on release/press.
    Entry points for stopping, measured from the art:
      settle-X : walk cels whose planted shoe sits where settle-X-0 keeps it (root fixed in settle)
      stop-X   : (R3.1, K2) replaces the contact cel of side X at its onset (root does not jump).
                 stop-X-0 keeps the shoe grounded in the walk cel before (rear shoe, world +-2 u);
                 stop-X-1 keeps the front shoe of stop-X-0. Root advance of stop-X-1 is measured from
                 the art (front shoe stop-X-0 - front shoe stop-X-1): K2 as revised 2026-12-05 puts the
                 landing foot down short, under the body, so the advance is ~0; the K2 design of
                 2026-12-04 (body moves over a full-stride front foot) measures ~13 u.
    Stopping distance (owner, 2026-12-05) = ALL root travel from release to idle (travelU)."""
    cels = res['cels']; n = len(cels); per = cycle / n; ax = AXIS[dirn]
    along = lambda p: p[0] * ax[0] + p[1] * ax[1]
    G = {f'walk{k}': [along(s) for s in _frame_shoes(d, dirn, f'walk-{dirn}-{k}')] for k in range(n)}
    have = lambda f: os.path.exists(os.path.join(d, f + '.png'))
    for f in ('idle-%s-0', 'start-%s-0', 'start-%s-1', 'settle-%s-L-0', 'settle-%s-L-1', 'settle-%s-R-0', 'settle-%s-R-1',
              'stop-%s-L-0', 'stop-%s-L-1', 'stop-%s-R-0', 'stop-%s-R-1', 'stop-%s-L-a', 'stop-%s-R-a', 'stop-%s-L-b', 'stop-%s-R-b'):
        name = f % dirn
        if have(name): G['idle' if name.startswith('idle') else name.replace(f'-{dirn}', '')] = [along(s) for s in _frame_shoes(d, dirn, name)]
    if not all(k in G for k in ('start-0', 'start-1', 'settle-L-0', 'settle-L-1', 'settle-R-0', 'settle-R-1')):
        return {'available': False}
    planted = [along(c['p']) for c in cels]
    first = next(c for c in cels if c['cel'] == 0)['stance']
    side = ['L' if c['stance'] == first else 'R' for c in cels]
    # settle entry cels: walk cels of that side whose planted shoe is where settle-X-0 keeps it (root fixed)
    entry = {x: [k for k in range(n) if side[k] == x and min(abs(planted[k] - g) for g in G[f'settle-{x}-0']) <= 2.0] for x in 'LR'}
    # stop cels (R3.1, K2): stop-X-0 is a two-feet landing pose. It is placed on the shoe that is planted
    # right now: its FRONT shoe on side X's support shoe early in X's stance (cels contact..contact+2),
    # or its REAR shoe on the other side's support shoe late in that stance (contact+4, +5: the X foot
    # comes down from the swing). stop-X-1 keeps stop-X-0's front shoe; the root advance between them
    # is measured from the art. Same rule as Codex's bukti/stop-plan.js (PR #84), with pops and the
    # total stopping distance measured here from the raster.
    contact = {x: next(k for k in range(n) if side[k] == x and side[k - 1] != x) for x in 'LR'}
    has_stop = all(f'stop-{x}-{i}' in G for x in 'LR' for i in (0, 1))
    # K4 (owner 2026-12-05): two inserted cels stop-X-a, stop-X-b (half a cel each, 37.5 ms) before a
    # rear-anchored stop-X-0, same root: the reaching leg comes down in three steps instead of one
    has_approach = has_stop and all(f'stop-{x}-{i}' in G for x in 'LR' for i in 'ab')
    stop_adv = {x: round(max(0.0, max(G[f'stop-{x}-0']) - max(G[f'stop-{x}-1'])), 2) for x in 'LR'} if has_stop else None
    stop_root = {x: [0.0, stop_adv[x]] for x in 'LR'} if has_stop else None
    other = {'L': 'R', 'R': 'L'}
    ENT = [(e, 'settle', x) for x in 'LR' for e in entry[x]]

    def plan(k, off):
        """release in walk cel k, `off` u past its onset -> (root of the entry rel. cel k onset, kind, side, cel p, walk cels j)"""
        best = None
        for j in range(n):
            p = (k + j) % n; lo, hi = max(off, j * per), (j + 1) * per
            A = j * per + planted[p]; x = side[p]; idx = (p - contact[x]) % n
            cands = []
            if p in entry[x]: cands.append((j * per, 'settle', x))                       # root fixed at the cel onset
            if has_stop and idx <= 2: cands.append((A - max(G[f'stop-{x}-0']), 'stop', x))  # front shoe on the support shoe
            if has_stop and idx in (4, 5): cands.append((A - min(G[f'stop-{other[x]}-0']), 'stop', other[x]))  # rear shoe on it
            for r_, kd, sx in cands:
                r = min(max(r_, lo), hi - 1e-6); popu = abs(r - r_)
                if popu <= (ENTRY_TOL_U if kd == 'settle' else ANCHOR_TOL_U) + 1e-9:
                    c = (r, kd != 'settle', kd, sx, p, j)
                    if best is None or c[:2] < best[:2]: best = c
            if best is not None and best[0] < hi: return best[0], best[2], best[3], best[4], best[5]
        raise RuntimeError('no stop entry')

    def torso(name):            # alpha centroid of the torso band (canvas rows 120-200), along travel, u from the pivot
        im = Image.open(os.path.join(d, f'{dirn}'.join(name.split('{d}')) + '.png')).getchannel('A'); xs = []
        for y in range(120, 200, 2):
            xs += [x for x in range(0, im.width, 2) if im.getpixel((x, y)) > 128]
        return sum(xs) / len(xs) if xs else PX

    def weight(x):
        """torso position (world, u) at stop-X-0 -> stop-X-1 -> idle, relative to the held front shoe"""
        ax_ = AXIS[dirn][0] or 1
        r1 = stop_adv[x]; front0 = max(G[f'stop-{x}-0'])
        pts = [(f'stop-{x}-0', 0.0), (f'stop-{x}-1', r1), ('idle', r1)]
        return [round(r_ + (torso({'idle': 'idle-{d}-0'}.get(nm, nm.replace('stop-', 'stop-{d}-'))) - PX) * S * ax_ - front0, 2) for nm, r_ in pts]

    # start: the foot that stays planted (rearmost shoe) tells how far the root has travelled in each
    # start cel; walk cel 0 begins where the rear shoe of walk 0 says (art-derived, not assumed)
    s1_u = round(min(G['start-0']) - min(G['start-1']), 2); start_u = round(min(G['start-0']) - min(G['walk0']), 2)

    def pop(fa, ra, fb, rb):         # world = root + local (along travel; root advances +)
        return min(abs((ra + a) - (rb + b)) for a in G[fa] for b in G[fb])

    def tail(kind, x, r, rear=False):
        """transition frames from the entry root r; K4: a rear-anchored stop shows stop-X-a, stop-X-b first, same root"""
        if kind == 'settle':
            return [(f'settle-{x}-0', r), (f'settle-{x}-1', r), ('idle', r)], r
        pre = [(f'stop-{x}-a', r), (f'stop-{x}-b', r)] if rear and has_approach else []
        return pre + [(f'stop-{x}-0', r), (f'stop-{x}-1', r + stop_adv[x]), ('idle', r + stop_adv[x])], r + stop_adv[x]

    def stop_frames(k, frac, policy):
        """[(frame, root)], walked-after-release, total root travel; roots relative to the release point.
        Walk cels are placed at their cel ONSET (the within-cel slide is the cel quantisation already
        covered by continuous drift, not a transition pop)"""
        off = frac * per
        fr = [(f'walk{k}', -off)]
        if policy == 'snap':
            return fr + [('idle', 0.0)], 0.0, 0.0
        if policy == 'pr75':          # PR #75 preview: one rest cel (min diagnostic pop), finish <= cycle/4 else settle now
            diag = [min(abs(planted[j] - g) for g in G['idle']) for j in range(n)]; rest = diag.index(min(diag))
            to = (((rest - k) % n) or n) * per - off
            if to <= cycle / 4 + 1e-6:
                fr += [(f'walk{j % n}', (j - k) * per - off) for j in range(k + 1, k + 1 + round((to + off) / per))]
                last = fr[-1]; x = side[int(last[0][4:])]; r = last[1]
            else:
                x = side[k]; r = 0.0; to = 0.0
            return fr + [(f'settle-{x}-0', r), (f'settle-{x}-1', r), ('idle', r)], max(0.0, to), max(0.0, r)
        # v2: the earliest entry (settle at its cel onset, or a stop anchored on the planted shoe) the root
        # can reach within ENTRY_TOL_U; walk on (easing) to it. Roots are relative to the release point.
        r, kd, x, p, j = plan(k, off)
        last = j if r > j * per + 1e-6 else j - 1          # an entry exactly on a cel onset replaces that walk cel
        fr += [(f'walk{(k + i) % n}', i * per - off) for i in range(1, last + 1)]
        tl, end = tail(kd, x, r - off, rear=kd == 'stop' and side[p] != x)
        return fr + tl, max(0.0, r - off), end

    LEG_ROWS = (215, 267)
    lead_c = {}
    def lead(name):             # most forward leg pixel (canvas rows 215-266), u from the pivot along travel; side views only
        if name not in lead_c:
            nm = 'walk-{d}-' + name[4:] if name.startswith('walk') else 'idle-{d}-0' if name == 'idle' else name.split('-', 1)[0] + '-{d}-' + name.split('-', 1)[1]
            fn = os.path.join(d, f'{dirn}'.join(nm.split('{d}')) + '.png')
            if not AXIS[dirn][0]:   # Y axis (calibrated 2026-12-06 on F1 down/up): the more forward of the two soles
                a_, px_ = load(fn); lead_c[name] = max((y - PY) * AXIS[dirn][1] for y, _ in half_soles(px_, a_.size[1])) * S
                return lead_c[name]
            im = Image.open(fn).getchannel('A')
            xs = [x for y in range(*LEG_ROWS) for x in range(0, im.width) if im.getpixel((x, y)) > 128]
            lead_c[name] = max((x - PX) * AXIS[dirn][0] for x in xs) * S
        return lead_c[name]

    def swing_back(fr, held=True):
        """largest backward jump of the leading leg between shown frames (u, >= 0). held=True: as rendered -
        the renderer slides a walk cel with the root, so a walk cel is still on screen just before the next
        frame's root (worst case); a transition cel keeps its root. held=False: walk cels at their onset."""
        m = 0.0
        for (a, ra), (b, rb) in zip(fr, fr[1:]):
            wa = (rb if held and a.startswith('walk') else ra) + lead(a)
            m = max(m, wa - (rb + lead(b)))
        return round(m, 2)

    def tcels(fr):              # transition time in cels (75 ms); the K4 inserted cels are half a cel each
        return sum(.5 if a.endswith(('-a', '-b')) else 1 for a, _ in fr if a.startswith(('settle', 'stop')))

    def worst(fr):
        return round(max(pop(a, ra, b, rb) for (a, ra), (b, rb) in zip(fr, fr[1:])), 2)

    # landing continuity: every walk frame change, including the 11 -> 0 wrap (boundary drift skips switch cels)
    bnd = [{'from': k, 'to': (k + 1) % n, 'u': round(pop(f'walk{k}', 0.0, f'walk{(k + 1) % n}', per), 2)} for k in range(n)]
    out = {'available': True, 'walkLoop': {'boundaries': bnd, 'landingMaxU': max(b['u'] for b in bnd)}, 'entryCels': entry,
           'stopCels': {'present': has_stop, 'contactCels': contact if has_stop else None, 'rootAdvanceU': stop_root,
                         'weightTorsoVsFrontShoeU': {x: weight(x) for x in 'LR'} if has_stop else None,
                         'approachRearShiftU': {f'{x}-{i}': round(abs(min(G[f'stop-{x}-{i}']) - min(G[f'stop-{x}-0'])), 2) for x in 'LR' for i in 'ab'} if has_approach else None},
           # inputs of plan(), so the preview renderer runs the identical rule
           'plan': {'planted': [round(v, 3) for v in planted], 'side': side, 'contact': contact, 'entryTolU': ENTRY_TOL_U, 'anchorTolU': ANCHOR_TOL_U,
                    'stopFront': {x: round(max(G[f'stop-{x}-0']), 3) for x in 'LR'} if has_stop else None,
                    'stopRear': {x: round(min(G[f'stop-{x}-0']), 3) for x in 'LR'} if has_stop else None, 'stopAdvU': stop_adv, 'approach': has_approach,
                    'leadU': {nm: round(lead(nm), 3) for nm in G} if AXIS[dirn][0] else None},   # leading-leg offset per cel (leg-back checks)
           'startUnits': start_u, 'startCel1Units': s1_u,
           'diagnostic': {'snapToIdlePopByPhaseU': [round(min(abs(planted[j] - g) for g in G['idle']), 2) for j in range(n)],
                          'note': 'distance planted shoe -> idle shoe; the pop only if the renderer cut to idle with no transition art'}}
    for pol in ('snap', 'pr75', 'v2'):
        rows = []
        for k in range(n):
            for f in FRACS:
                fr, over, total = stop_frames(k, f, pol)
                rows.append({'cel': k, 'frac': f, 'visiblePopU': worst(fr), 'overshootU': round(over, 2), 'travelU': round(total, 2), 'legBackU': swing_back(fr),
                             'entry': (lambda q: {'cel': q[3], 'kind': q[1], 'side': q[2]})(plan(k, f * per)) if pol == 'v2' else None,
                             'transitionCels': tcels(fr), 'frames': [a for a, _ in fr], 'roots': [round(r_, 2) for _, r_ in fr]})
        out[pol] = {'stop': rows, 'stopVisiblePopMaxU': max(r['visiblePopU'] for r in rows), 'overshootMaxU': max(r['overshootU'] for r in rows),
                    'travelMaxU': max(r['travelU'] for r in rows)}
    # dense check: 100 release positions per cel (the gate takes the worst of both grids)
    v2 = out['v2']; dense = []
    for k in range(n):
        for i in range(100):
            fr, over, total = stop_frames(k, i / 100, 'v2')
            dense.append((worst(fr), over, total, k, i / 100, tcels(fr), swing_back(fr)))
    v2['dense'] = {'positionsPerCel': 100, 'visiblePopMaxU': max(d_[0] for d_ in dense), 'overshootMaxU': round(max(d_[1] for d_ in dense), 2),
                   'travelMaxU': round(max(d_[2] for d_ in dense), 2), 'worstTravelAt': (lambda d_: {'cel': d_[3], 'frac': d_[4]})(max(dense, key=lambda d_: d_[2])),
                   'timeToIdleMaxS': {str(v): round(max(d_[1] / (v * (1 + DECEL_FLOOR) / 2) + d_[5] * SETTLE_CEL_S for d_ in dense), 3) for v in SIM_SPEEDS}}
    # diagnostic (2026-12-05 visual check): the leading leg pulled back in one frame when a stop starts.
    # Not a gate; compared with the walk loop's own largest backward step.
    if True:
        wl = [(f'walk{k % n}', k * per) for k in range(2 * n + 1)]
        dl = max(dense, key=lambda d_: d_[6])
        v2['legBackU'] = {'walkLoopMaxU': swing_back(wl), 'stopMaxU': max(max(r['legBackU'] for r in v2['stop']), dl[6]),
                          'denseMaxU': dl[6], 'denseWorstAt': {'cel': dl[3], 'frac': dl[4]}, 'approachCels': has_approach,
                          'releasesOverWalk': sum(1 for r in v2['stop'] if r['legBackU'] > swing_back(wl) + 1e-9), 'releases': len(v2['stop']),
                          'onsetModel': {'walkLoopMaxU': swing_back(wl, False), 'stopMaxU': max(swing_back(stop_frames(r['cel'], r['frac'], 'v2')[0], False) for r in v2['stop'])},
                          'note': 'leading leg (canvas rows 215-266) moving backward between shown frames, as rendered (a walk cel '
                                  'slides with the root until the next frame); airborne, so not foot sliding. onsetModel: walk cels at their onset'}
        if not AXIS[dirn][0]:
            v2['legBackU'].update({'axis': 'y', 'measured': True, 'lead': 'front sole (half_soles), u along travel',
                                   'note': 'Y axis: the leading leg is the more forward of the two soles. A lift moves a sole up the screen, so on '
                                           'down a lifted front foot reads slightly backward (<= ~2 u for a 6 px lift); calibrated on F1 down/up'})
    v2['stopVisiblePopMaxU'] = max(v2['stopVisiblePopMaxU'], v2['dense']['visiblePopMaxU'])
    v2['travelMaxU'] = max(v2['travelMaxU'], v2['dense']['travelMaxU']); v2['overshootMaxU'] = max(v2['overshootMaxU'], v2['dense']['overshootMaxU'])
    # time from release to idle (v2), per speed: walking on with ease-out + the transition cels (75 ms each)
    for v in SIM_SPEEDS:
        v2[f'timeToIdleMaxS@{v}'] = max(v2['dense']['timeToIdleMaxS'][str(v)], round(max(r['overshootU'] / (v * (1 + DECEL_FLOOR) / 2) + r['transitionCels'] * SETTLE_CEL_S for r in v2['stop']), 3))
    # start (v2): idle -> start-0 (root 0) -> start-1 (root s1) -> walk0 (root start_u); and with the root fixed
    s_dist = [('idle', 0.0), ('start-0', 0.0), ('start-1', s1_u), ('walk0', start_u), ('walk1', start_u + per)]
    s_fixed = [('idle', 0.0), ('start-0', 0.0), ('start-1', 0.0), ('walk0', 0.0)]
    out['start'] = {'distanceDrivenVisiblePopU': worst(s_dist), 'rootFixedVisiblePopU': worst(s_fixed),
                    'pairsDistanceDriven': [round(pop(a, ra, b, rb), 2) for (a, ra), (b, rb) in zip(s_dist, s_dist[1:])],
                    'pairsRootFixed': [round(pop(a, ra, b, rb), 2) for (a, ra), (b, rb) in zip(s_fixed, s_fixed[1:])]}
    # pressing again while in a transition: from settle-X-0 / stop-X-0 resume walking where the root
    # is; from the last transition cel play start
    rp = []
    for x in 'LR':
        for e in entry[x]: rp.append(round(pop(f'settle-{x}-0', 0.0, f'walk{e}', 0.0), 2))
        rp.append(round(pop(f'settle-{x}-1', 0.0, 'start-0', 0.0), 2))
        if has_stop: rp.append(round(pop(f'stop-{x}-1', 0.0, 'start-0', 0.0), 2))
    # from stop-X-0: walking resumes at the cel where the stop began, the root where it is
    if has_stop:
        for k in range(n):
            for f in FRACS:
                r, kd, x, p, j = plan(k, f * per)
                if kd == 'stop':
                    rp.append(round(pop(f'stop-{x}-0', r, f'walk{p}', j * per), 2))
                    if has_approach and side[p] != x: rp += [round(pop(f'stop-{x}-{i}', r, f'walk{p}', j * per), 2) for i in 'ab']
    out['repressVisiblePopMaxU'] = max(rp) if rp else None
    return out


def present_dirs(d):
    return [dn for dn in DIRS if any(f.startswith(f'walk-{dn}-') for f in os.listdir(d))]


def shoes(px, dirn, g=None, h=H):
    """every grounded shoe in a cel, as world offsets from the root"""
    if dirn in ('left', 'right'):
        runs, g = side_runs(px, g); return [((x - PX) * S, (g - PY) * S) for x, _ in runs]
    return [((x - PX) * S, (y - PY) * S) for y, x in half_soles(px, h)]


def transition_cels(d, dirn, res):
    """R3 transition cels: the root does not move, so a settle cel must keep the planted shoe where
    the stance left it and end on the idle footing; a start cel must lead into walk cel 0.
    Side = 'L' is the stance that contains cel 0 (contract: cel 0 = left foot contact)."""
    dist2 = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
    idle_a = load(os.path.join(d, f'idle-{dirn}-0.png'))
    idle_sh = idle_shoes(d, dirn); cels = res['cels']
    first = {c['stance'] for c in cels if c['cel'] == 0}.pop()
    out, missing = {}, []
    for name, files in ((f'settle-L', [f'settle-{dirn}-L-{i}.png' for i in (0, 1)]),
                        (f'settle-R', [f'settle-{dirn}-R-{i}.png' for i in (0, 1)]),
                        ('start', [f'start-{dirn}-{i}.png' for i in (0, 1)])):
        if not all(os.path.exists(os.path.join(d, f)) for f in files): missing += [f for f in files if not os.path.exists(os.path.join(d, f))]; continue
        A = [load(os.path.join(d, f)) for f in files]
        sh = [shoes(px, dirn, None, a.size[1]) for a, px in A]
        head = [round(band_iou(idle_a[0], a, 10, 120), 3) for a, _ in A]
        r = {'headIoUvsIdle': min(head)}
        if name.startswith('settle'):
            want_first = name.endswith('L')
            pts = [c['p'] for c in cels if (c['stance'] == first) == want_first]
            # the shoe that carried the stance is still on its spot in cel 0 (closest of the stance's planted points)
            r['holdU'] = round(min(min(dist2(s, p) for p in pts) for s in sh[0]), 2)
            # the last cel stands like idle: every idle shoe has a shoe within reach
            r['endVsIdleU'] = round(max(min(dist2(s, q) for q in sh[1]) for s in idle_sh), 2)
        else:
            r['fromIdleU'] = round(max(min(dist2(s, q) for q in sh[0]) for s in idle_sh), 2)
            c0 = next(c for c in cels if c['cel'] == 0)['p']
            r['intoCel0U'] = round(min(dist2(s, c0) for s in sh[1]), 2)
        out[name] = r
    out['missing'] = missing
    return out


def manifest_check(path, res, dirs):
    """per-cel support/contact metadata vs the raster (contact in canvas px)"""
    if not path or not os.path.exists(path): return {'present': False}
    m = json.load(open(path)); out = {'present': True, 'dirs': {}}
    meta = (m.get('walk') or {}).get('cels') or {}
    for dn in dirs:
        rows = meta.get(dn)
        if not rows: out['dirs'][dn] = {'ok': False, 'why': 'walk.cels.' + dn + ' missing'}; continue
        cels = res[dn]['cels']; bad = []
        if len(rows) != len(cels): bad.append(f'{len(rows)} metadata rows for {len(cels)} cels')
        first = {c['stance'] for c in cels if c['cel'] == 0}.pop()
        for c, row in zip(cels, rows):
            side = 'L' if c['stance'] == first else 'R'
            if row.get('support') != side: bad.append(f"cel {c['cel']}: support {row.get('support')} but the raster plants {side}")
            cx, cy = (row.get('contact') or [None, None])[:2]
            if cx is None or abs(cx - c['x']) > 3 or abs(cy - c['row']) > 2: bad.append(f"cel {c['cel']}: contact {row.get('contact')} vs raster [{round(c['x'])}, {c['row']}]")
        out['dirs'][dn] = {'ok': not bad, 'problems': bad}
    return out


def plan_dump(d, dirn, fracs, cycle=60):
    """the v2 stop plan for chosen release positions: {"k@frac": {trans, roots, travel, legBack}}
    (used by test-r31.cjs to compare the renderer under variable frame times with the audit)"""
    global FRACS
    keep = FRACS; FRACS = tuple(fracs)
    try:
        res = run(d, cycle, 'plan', [dirn])['transitionSim'][dirn]['v2']['stop']
    finally:
        FRACS = keep
    out = {}
    for r in res:
        tr = [(f, u) for f, u in zip(r['frames'], r['roots']) if not f.startswith('walk') and f != 'idle']
        out[f"{r['cel']}@{r['frac']:g}"] = {'trans': [f for f, _ in tr], 'roots': [u for _, u in tr], 'travel': r['travelU'], 'legBack': r['legBackU']}
    return out


def run(d, cycle, label, dirs=None):
    dirs = dirs or present_dirs(d)
    out = {'label': label, 'cycleUnits': cycle, 'unitsPerPx': round(S, 4), 'dirs': {}}
    for dn in dirs: out['dirs'][dn] = audit_dir(d, dn, cycle)
    out['transitions'] = transitions(d, cycle, out['dirs'])
    out['speeds'] = speed_table(cycle, len(out['dirs'][dirs[0]]['cels']))
    out['transitionCels'] = {dn: transition_cels(d, dn, out['dirs'][dn]) for dn in dirs}
    out['transitionSim'] = {dn: transition_sim(d, dn, out['dirs'][dn], cycle) for dn in dirs}
    return out


def main():
    d = sys.argv[1]; arg = lambda k, dflt: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else dflt
    cycle = float(arg('--cycle', 60)); label = arg('--label', os.path.basename(os.path.normpath(d)))
    dirs = arg('--dirs', '').split(',') if '--dirs' in sys.argv else None
    out = run(d, cycle, label, dirs)
    R3ARG = '--r3' in sys.argv or '--r31' in sys.argv or '--k4' in sys.argv
    if R3ARG:
        out['manifestCheck'] = manifest_check(arg('--manifest', os.path.join(d, '..', 'manifest.json')), out['dirs'], list(out['dirs']))
    for dn, r in out['dirs'].items():
        t = out['transitions'][dn]
        print(f"{label:4} {dn:5} cel {r['celUnits']}u | drift boundary {r['boundaryDriftU']:5}u continuous {r['continuousDriftU']:5}u | steps {r['stepsU']} ratio {r['stepRatio']} | "
              f"bob {r['bobPx']}px | upper IoU {r['upperIoUvsIdle']['min']} | stop pop max {t['stopPopMaxU']}u | start pop worst {t['startPopCurrentWorstU']}u, contact {t['startPopProposedU']}u")
    for k, v in out['transitions']['turns'].items(): print(f'     turn {k:12} {v}')
    for s in out['speeds']: print('     ', s)
    if '--gate' in sys.argv:
        v = float(arg('--gate', 110)); fails = gate(out, v); out['gate'] = {'speed': v, 'thresholds': {k: v_ for k, v_ in GATE.items()}, 'fails': fails}
        if R3ARG: fails += gate_r3(out, '--r31' in sys.argv or '--k4' in sys.argv, '--k4' in sys.argv); out['gate']['fails'] = fails; out['gate']['r3'] = GATE_R3
        print(f"\nGATE (walk contract v2{(' + R3.1 stop cels + K4 inserted cels' if '--k4' in sys.argv else ' + R3.1 stop cels' if '--r31' in sys.argv else ' + R3 transitions/metadata') if R3ARG else ''}, {v} u/s, dirs {','.join(out['dirs'])}): {'PASS' if not fails else str(len(fails)) + ' FAIL'}"); [print('  FAIL', f) for f in fails]
    if '--json' in sys.argv:
        with open(arg('--json', ''), 'w') as f: json.dump(out, f, indent=1)


if __name__ == '__main__':
    main()
