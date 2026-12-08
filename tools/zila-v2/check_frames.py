"""Validate a Codex Zila V2 delivery against docs/bedroom-v2/CODEX_BRIEF_ZILA_V2_FOUNDATION.md.

usage: python3 tools/zila-v2/check_frames.py <delivery-dir> [--json out.json] [--motion | --r3 | --r31]
<delivery-dir>/<outfit>/<state>-<dir>-<frame>.png, e.g. base/walk-down-3.png

--motion (proposed contract, docs/bedroom-v2/F1_MOTION_REVIEW.md): the soles-row and feet-centre
rules are NOT applied to walk cels, because a walk cel shows one planted shoe whose local position
must move with the stride; the planted shoe is checked instead by tools/zila-v2/motion_audit.py
--gate (contact drift, even steps, hold slip, head identity, arm swing, bob, cadence, reversal).
Every other rule (size, RGBA, transparent corners, margins, head row, idle soles + centre, frame
count, cross-outfit alignment of idle) is unchanged. Without --motion the official contract
applies as before.
--r3 (walk contract v2, owner-approved; CODEX_BRIEF_ZILA_V2_FOUNDATION.md §4a): --motion, plus 12
walk cels per direction and the transition cels settle-<dir>-<L|R>-<0|1>.png and
start-<dir>-<0|1>.png (structure rules as for walk cels; their footing is checked by
motion_audit.py --r3). Directions are checked only where cels exist, so a left-only delivery
passes the completeness check for `left` alone.
--r31 (R3.1, K2 approved 2026-12-04): --r3 plus the contact-to-stop cels stop-<dir>-<L|R>-<0|1>.png
are required (with --r3 they are optional, but once one side is delivered both are needed).
--k4 (owner 2026-12-05): --r31 plus the inserted cels stop-<dir>-<L|R>-<a|b>.png (two per side;
optional otherwise, but complete for both sides once any is delivered).
F1 V2 (owner 2026-12-06): with --r3/--r31/--k4 the down/up stand, walk and transition cels are 224x312 (pivot
(112,264) like every frame; the front sole of a world-still stride sits ~39 px below the pivot and must stay clear
of the bottom margin); left/right stay 224x272.
A failing frame is a revision request for the art, never something to patch with offsets.
"""
import sys, os, re, json
from PIL import Image
W, H, PX, PY = 224, 272, 112, 264
VH = 312   # down/up canvas height under --r3 (F1 V2), same pivot
TOP, TOP_TOL, BOT_TOL, MARGIN = 18, 3, 1, 4
NAME = re.compile(r'^(idle|walk|interact|sitdown|sit|liedown|lie)-(down|left|right|up|desk|bed)-(\d+)\.png$')
TRANS = re.compile(r'^(settle|stop)-(down|left|right|up)-([LR])-(\d+)\.png$|^(start)-(down|left|right|up)-(\d+)\.png$')
APPROACH = re.compile(r'^stop-(down|left|right|up)-([LR])-([ab])\.png$')   # K4: inserted cels before a rear-anchored stop
COUNT = {'idle': 2, 'walk': 8, 'interact': 3, 'sitdown': 3, 'sit': 2, 'liedown': 3, 'lie': 2}
LIE_SIZE = (224, 384)

def bbox(im):
    a = im.getchannel('A'); b = a.point(lambda v: 255 if v > 24 else 0).getbbox()
    return b, a

def feet_x(im, bottom):
    """centre of opaque pixels in the lowest 10 rows (the soles)"""
    a = im.getchannel('A'); xs = []
    for y in range(max(0, bottom - 10), bottom):
        xs += [x for x in range(im.width) if a.getpixel((x, y)) > 24]
    return sum(xs) / len(xs) if xs else None

K4 = '--k4' in sys.argv            # K4 (owner 2026-12-05): the inserted stop-<dir>-<L|R>-a/b cels are required
R31 = '--r31' in sys.argv or K4    # R3.1 (K2 approved): the contact-to-stop cels are required
R3 = '--r3' in sys.argv or R31
MOTION = '--motion' in sys.argv or R3
if R3: COUNT.update({'walk': 12, 'settle-L': 2, 'settle-R': 2, 'start': 2, 'stop-L': 2, 'stop-R': 2, 'stop-L-ab': 2, 'stop-R-ab': 2})
TSTATES = ('settle-L', 'settle-R', 'start', 'stop-L', 'stop-R', 'stop-L-ab', 'stop-R-ab')


def check(path, state, dirn):
    im = Image.open(path); errs = []
    if im.mode != 'RGBA': errs.append('not RGBA (needs real transparency)'); im = im.convert('RGBA')
    # F1 V2 (owner 2026-12-06): with --r3 every down/up stand/walk/transition cel is 224x312 (pivot (112,264) as in
    # every frame: a world-still stride puts the front sole 39 px below the pivot); left/right stay 224x272
    vert = R3 and dirn in ('down', 'up') and state in ('idle', 'walk') + TSTATES
    want = LIE_SIZE if state in ('lie', 'liedown') else (W, VH) if vert else (W, H)
    if im.size != want: return {'errors': [f'size {im.size} != {want}']}
    b, a = bbox(im)
    if not b: return {'errors': ['empty frame']}
    corners = [a.getpixel(p) for p in [(0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)]]
    if max(corners) > 0: errs.append('background not transparent at corners')
    semi = sum(a.histogram()[1:255]) / (im.width * im.height)
    if b[0] < MARGIN or b[1] < MARGIN - 6 or b[2] > im.width - MARGIN: errs.append(f'bbox {b} breaks the {MARGIN}px margin')
    r = {'bbox': b, 'semi_alpha_ratio': round(semi, 4)}
    if state in ('idle', 'walk', 'interact') + TSTATES:
        if MOTION and state in ('walk',) + TSTATES:
            if dirn in ('down', 'up'):   # the front sole sits up to 15 u below the pivot; it must not touch the edge
                if b[3] > im.height - MARGIN: errs.append(f'sole at y={b[3]} touches the bottom margin (max {im.height - MARGIN}): canvas clipped')
            elif b[3] > PY + BOT_TOL: errs.append(f'soles below the ground row (y={b[3]}, max {PY + BOT_TOL})')
            if abs(b[1] - TOP) > TOP_TOL + 6: errs.append(f'top at y={b[1]} (want {TOP}±{TOP_TOL}, hair tufts +6)')
            r['errors'] = errs; r['motion'] = 'planted shoe checked by motion_audit.py --gate'
            return r
        if abs(b[3] - PY) > BOT_TOL: errs.append(f'soles at y={b[3]} (want {PY}±{BOT_TOL})')
        if abs(b[1] - TOP) > TOP_TOL + 6: errs.append(f'top at y={b[1]} (want {TOP}±{TOP_TOL}, hair tufts +6)')
        fx = feet_x(im, b[3]); r['feet_x'] = round(fx, 1) if fx else None
        tol = 4 if dirn in ('down', 'up') else 10
        if fx is None or abs(fx - PX) > tol: errs.append(f'feet centre x={fx} (want {PX}±{tol})')
    r['errors'] = errs
    return r

def main():
    root = sys.argv[1]; out = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
    rep, fails, seen = {}, 0, {}
    for outfit in sorted(os.listdir(root)):
        d = os.path.join(root, outfit)
        if not os.path.isdir(d): continue
        if MOTION and outfit in ('bukti', 'master', 'source'): continue   # review folders, not cels
        for f in sorted(os.listdir(d)):
            if f == 'lie-bed-blanket.png': continue   # overlay layer, checked by eye
            m = NAME.match(f)
            t = TRANS.match(f) if R3 and not m else None
            ap = APPROACH.match(f) if R3 and not m and not t else None
            if ap:
                st = f'stop-{ap.group(2)}-ab'; dr = ap.group(1)
                seen.setdefault((outfit, st, dr), set()).add('ab'.index(ap.group(3)))
                r = check(os.path.join(d, f), st, dr); rep[f'{outfit}/{f}'] = r; fails += bool(r['errors']); continue
            if t:
                st = t.group(1) + '-' + t.group(3) if t.group(1) else 'start'; dr = t.group(2) or t.group(6); n = int(t.group(4) or t.group(7))
                seen.setdefault((outfit, st, dr), set()).add(n)
                r = check(os.path.join(d, f), st, dr); rep[f'{outfit}/{f}'] = r; fails += bool(r['errors']); continue
            if not m: rep[f'{outfit}/{f}'] = {'errors': ['name does not follow <state>-<dir>-<frame>.png']}; fails += 1; continue
            st, dr, n = m.group(1), m.group(2), int(m.group(3))
            seen.setdefault((outfit, st, dr), set()).add(n)
            r = check(os.path.join(d, f), st, dr); rep[f'{outfit}/{f}'] = r; fails += bool(r['errors'])
    # completeness + cross-outfit alignment (same frame n must put the feet in the same place)
    if R3:   # every direction that has walk cels needs its transition set
        for (outfit, st, dr) in [k for k in seen if k[1] == 'walk']:
            # stop-L/R (contact-to-stop, K2): required with --r31, and as a pair once either is delivered
            need = ['settle-L', 'settle-R', 'start'] + (['stop-L', 'stop-R'] if R31 or any((outfit, x, dr) in seen for x in ('stop-L', 'stop-R')) else [])
            # stop-L/R-a/b (K4): required with --k4, and for both sides once either is delivered
            need += ['stop-L-ab', 'stop-R-ab'] if K4 or any((outfit, x, dr) in seen for x in ('stop-L-ab', 'stop-R-ab')) else []
            for t in need:
                if (outfit, t, dr) not in seen: rep[f'{outfit}/{t}-{dr}'] = {'errors': [f'transition cels {t} for {dr} missing']}; fails += 1
    for (outfit, st, dr), ns in seen.items():
        if ns != set(range(COUNT[st])) and not (st == 'idle' and ns == set(range(3))):   # idle-2 = optional blink
            rep[f'{outfit}/{st}-{dr}'] = {'errors': [f'frames {sorted(ns)} (want 0..{COUNT[st] - 1})']}; fails += 1
    base = {k.split('/', 1)[1]: v for k, v in rep.items() if k.startswith('base/') and 'feet_x' in v}
    # (with --motion, walk cels carry no feet_x: their cross-outfit alignment is the motion gate's
    #  planted-shoe comparison, run per outfit)
    for k, v in rep.items():
        o, f = k.split('/', 1)
        if o != 'base' and f in base and v.get('feet_x') is not None:
            dx = abs(v['feet_x'] - base[f]['feet_x']); dy = abs(v['bbox'][3] - base[f]['bbox'][3])
            if dx > 3 or dy > 1: v['errors'].append(f'feet differ from base {f} by dx={dx:.1f} dy={dy}'); fails += 1
    for k, v in rep.items():
        print(('FAIL ' if v['errors'] else 'ok   ') + k + ('  ' + '; '.join(v['errors']) if v['errors'] else ''))
    print(f'\n{len(rep)} checks, {fails} failing')
    if out: json.dump(rep, open(out, 'w'), indent=1)
    sys.exit(1 if fails else 0)

if __name__ == '__main__': main()
