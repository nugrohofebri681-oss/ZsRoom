"""Motion-aware audit of a Zila walk cycle (F1 review, docs/bedroom-v2/F1_MOTION_REVIEW.md).

usage: python3 tools/zila-v2/motion_audit.py <cel-dir> --cycle 60 [--label R2] [--json out.json] [--gate 110]
                                             [--dirs left,right] [--r3] [--manifest manifest.json]

--dirs   only these directions (default: every direction that has walk cels in <cel-dir>), so a
         single-direction delivery (R3 starts with `left`) can be audited on its own
--r3     the approved walk contract v2 (CODEX_BRIEF_ZILA_V2_FOUNDATION.md §4a): 12 cels per cycle,
         transition cels required (settle-<dir>-L-0/1, settle-<dir>-R-0/1, start-<dir>-0/1) and
         per-cel support/contact metadata required in the manifest (--manifest, default
         <cel-dir>/../manifest.json); metadata must agree with the raster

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
import sys, os, json, math
from PIL import Image
W, H, PX, PY, FIG, UNITS = 224, 272, 112, 264, 246, 95
S = UNITS / FIG
SPEEDS = [72, 90, 110, 165]
DIRS = ['down', 'left', 'right', 'up']
AXIS = {'left': (-1, 0), 'right': (1, 0), 'down': (0, 1), 'up': (0, -1)}


def load(path):
    a = Image.open(path).convert('RGBA').getchannel('A'); return a, a.load()


def lowest(px, x, y0=PY + 6):
    for y in range(min(H - 1, y0), 150, -1):
        if px[x, y] > 128: return y
    return None


def side_runs(px):
    """shoe runs touching the ground row: [(centre x, length)], ground row"""
    low = [lowest(px, x) for x in range(W)]
    g = max(v for v in low if v is not None)
    cols = [x for x, v in enumerate(low) if v is not None and v >= g - 2]
    runs, cur = [], [cols[0]]
    for x in cols[1:]:
        if x - cur[-1] <= 2: cur.append(x)
        else: runs.append(cur); cur = [x]
    runs.append(cur)
    return [((r[0] + r[-1]) / 2, len(r)) for r in runs if len(r) >= 6] or [((runs[0][0] + runs[0][-1]) / 2, len(runs[0]))], g


def side_contact(px):
    runs, g = side_runs(px); return max(runs, key=lambda r: r[1])[0], g


def half_soles(px):
    out = []
    for xs in (range(64, PX - 6), range(PX + 6, 160)):   # gap so one shoe never leaks into the other half
        low = {x: lowest(px, x) or 0 for x in xs}; y = max(low.values())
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
        for i, c in enumerate(cels):   # a new stance starts where the planted shoe jumps forward
            c['switch'] = c['p'][0] * ax[0] > cels[i - 1]['p'][0] * ax[0] + per * .5
    else:
        soles = [half_soles(px) for _, px in A]; e = per / S * (-1 if dirn == 'down' else 1)
        for i in range(n):
            err = [min(abs(soles[(i + 1) % n][h][0] - soles[i][h][0] - e), abs(soles[i][h][0] - soles[i - 1][h][0] - e)) for h in (0, 1)]
            h = 0 if err[0] <= err[1] else 1; y, x = soles[i][h]
            cels.append({'cel': i, 'p': ((x - PX) * S, (y - PY) * S), 'shoe': 'LR'[h], 'x': x, 'row': y, 'fitPx': round(err[h], 1)})
        for i, c in enumerate(cels): c['switch'] = c['shoe'] != cels[i - 1]['shoe']
    for c in cels: c['along'] = c['p'][0] * ax[0] + c['p'][1] * ax[1]
    sw = [i for i, c in enumerate(cels) if c['switch']] or [0]
    for i, c in enumerate(cels): c['stance'] = sum(1 for k in sw if k <= i) % max(1, len(sw))
    return cels, per, A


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
            'headIoUvsIdle': round(min(head), 3), 'torsoIoUvsIdle': {'min': round(min(torso), 3), 'max': round(max(torso), 3)}}


def idle_shoes(d, dirn):
    _, px = load(os.path.join(d, f'idle-{dirn}-0.png'))
    if dirn in ('left', 'right'):
        x, g = side_contact(px); return [((x - PX) * S, (g - PY) * S)]
    return [((x - PX) * S, (y - PY) * S) for y, x in half_soles(px)]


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
    turn = {}
    for a, b in pairs:
        if a not in C or b not in C or len(C[a]) != len(C[b]): continue
        cur = [dist2(C[a][k]['p'], C[b][k]['p']) for k in range(n)]
        new = [min(dist2(C[a][k]['p'], c['p']) for c in C[b]) for k in range(n)]
        turn[f'{a}->{b}'] = {'currentMaxU': round(max(cur), 2), 'currentMeanU': round(sum(cur) / n, 2), 'proposedMaxU': round(max(new), 2)}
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
        if r['boundaryDriftU'] > g['boundaryDriftU']: fails.append(f"{dn}: planted shoe drifts {r['boundaryDriftU']}u between cels (max {g['boundaryDriftU']})")
        if r['celUnits'] > g['holdSlipU']: fails.append(f"{dn}: {r['celUnits']}u per cel -> slip while held (max {g['holdSlipU']}u: more cels or a shorter cycle)")
        if r['stepRatio'] is None or r['stepRatio'] > g['stepRatio']: fails.append(f"{dn}: uneven steps {r['stepsU']} (ratio {r['stepRatio']}, max {g['stepRatio']})")
        if r['headIoUvsIdle'] < g['headIoUmin']: fails.append(f"{dn}: head differs from idle (IoU {r['headIoUvsIdle']}, min {g['headIoUmin']})")
        if r['torsoIoUvsIdle']['min'] > g['torsoIoUmax']: fails.append(f"{dn}: upper body frozen, no arm swing (torso IoU >= {r['torsoIoUvsIdle']['min']})")
        if not g['bobPx'][0] <= r['bobPx'] <= g['bobPx'][1]: fails.append(f"{dn}: bob {r['bobPx']}px (want {g['bobPx'][0]}-{g['bobPx'][1]})")
    cad = speed / (out['cycleUnits'] / 2)
    if not g['cadence'][0] <= cad <= g['cadence'][1]: fails.append(f"cadence {cad:.2f} steps/s at {speed} u/s (want {g['cadence'][0]}-{g['cadence'][1]})")
    C = out['dirs']; dist2 = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
    for a, b in (('left', 'right'), ('right', 'left'), ('down', 'up'), ('up', 'down')):
        if a not in C or b not in C: continue      # single-direction delivery: checked once both exist
        lim = max(min(dist2(c['p'], q['p']) for q in C[b]['cels']) for c in C[a]['cels'])
        if lim > g['reverseArtLimitU']: fails.append(f"{a}->{b}: reversing pops the planted shoe up to {lim:.1f}u (no matching cel; strides not mirrored)")
    return fails


# transition cels and metadata (walk contract v2 / R3)
GATE_R3 = {'cels': 12, 'holdU': 2.0, 'endVsIdleU': 2.0, 'fromIdleU': 2.0, 'intoCel0U': 2.0, 'headIoUmin': 0.93}


def gate_r3(out):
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
    mc = out.get('manifestCheck', {})
    if not mc.get('present'): fails.append('manifest with walk.cels support/contact metadata missing')
    else:
        for dn, v in mc['dirs'].items():
            if not v['ok']: fails.append(f"{dn}: metadata " + (v.get('why') or '; '.join(v['problems'][:4])))
    return fails


def present_dirs(d):
    return [dn for dn in DIRS if any(f.startswith(f'walk-{dn}-') for f in os.listdir(d))]


def shoes(px, dirn):
    """every grounded shoe in a cel, as world offsets from the root"""
    if dirn in ('left', 'right'):
        runs, g = side_runs(px); return [((x - PX) * S, (g - PY) * S) for x, _ in runs]
    return [((x - PX) * S, (y - PY) * S) for y, x in half_soles(px)]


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
        sh = [shoes(px, dirn) for _, px in A]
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


def run(d, cycle, label, dirs=None):
    dirs = dirs or present_dirs(d)
    out = {'label': label, 'cycleUnits': cycle, 'unitsPerPx': round(S, 4), 'dirs': {}}
    for dn in dirs: out['dirs'][dn] = audit_dir(d, dn, cycle)
    out['transitions'] = transitions(d, cycle, out['dirs'])
    out['speeds'] = speed_table(cycle, len(out['dirs'][dirs[0]]['cels']))
    out['transitionCels'] = {dn: transition_cels(d, dn, out['dirs'][dn]) for dn in dirs}
    return out


def main():
    d = sys.argv[1]; arg = lambda k, dflt: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else dflt
    cycle = float(arg('--cycle', 60)); label = arg('--label', os.path.basename(os.path.normpath(d)))
    dirs = arg('--dirs', '').split(',') if '--dirs' in sys.argv else None
    out = run(d, cycle, label, dirs)
    if '--r3' in sys.argv:
        out['manifestCheck'] = manifest_check(arg('--manifest', os.path.join(d, '..', 'manifest.json')), out['dirs'], list(out['dirs']))
    for dn, r in out['dirs'].items():
        t = out['transitions'][dn]
        print(f"{label:4} {dn:5} cel {r['celUnits']}u | drift boundary {r['boundaryDriftU']:5}u continuous {r['continuousDriftU']:5}u | steps {r['stepsU']} ratio {r['stepRatio']} | "
              f"bob {r['bobPx']}px | upper IoU {r['upperIoUvsIdle']['min']} | stop pop max {t['stopPopMaxU']}u | start pop worst {t['startPopCurrentWorstU']}u, contact {t['startPopProposedU']}u")
    for k, v in out['transitions']['turns'].items(): print(f'     turn {k:12} {v}')
    for s in out['speeds']: print('     ', s)
    if '--gate' in sys.argv:
        v = float(arg('--gate', 110)); fails = gate(out, v); out['gate'] = {'speed': v, 'thresholds': {k: v_ for k, v_ in GATE.items()}, 'fails': fails}
        if '--r3' in sys.argv: fails += gate_r3(out); out['gate']['fails'] = fails; out['gate']['r3'] = GATE_R3
        print(f"\nGATE (walk contract v2{' + R3 transitions/metadata' if '--r3' in sys.argv else ''}, {v} u/s, dirs {','.join(out['dirs'])}): {'PASS' if not fails else str(len(fails)) + ' FAIL'}"); [print('  FAIL', f) for f in fails]
    if '--json' in sys.argv:
        with open(arg('--json', ''), 'w') as f: json.dump(out, f, indent=1)


if __name__ == '__main__':
    main()
