#!/usr/bin/env python3
"""F1 stop alternatives: total stopping distance and time for different stop-entry designs.

Owner definition (2026-12-05): the stopping distance is ALL root travel from the moment the key is
released until Zila is idle (walking on to an entry + any root advance inside the stop cels).
Target <= 15 u, foot pop <= 2 u, release -> idle <= 0.35 s, no foot sliding.

The renderer policy is the v2 rule of tools/zila-v2/f1-preview.html: inside an entry cel and at most
ENTRY_TOL_U past its onset -> transition now; otherwise walk on (easing to 45 % speed) to the next
entry onset of either foot. Entry kinds:
  settle  root fixed; support shoe under the body (walk cel 3 / 9, the R3 settle cels)
  ahead   'stop from contact' as approved in K2: the support shoe is AHEAD of the body, the body moves
          over it; root advance = distance support shoe -> idle shoe, measured on the R3 art
  catch   root fixed; support shoe BEHIND the body (cels 4-5 / 10-11): the swing foot plants under the
          body, then the rear foot steps up
  short   root fixed; replaces the contact cel: the landing foot is put down SHORT, under the body
          instead of a full stride ahead, then the rear foot steps up ('last step shortened')
Every kind keeps the grounded support shoe where it is (the art must satisfy the existing 2 u rules);
this model only measures distance and time. Release positions: every cel, frac 0.00 .. 0.99.

  python3 tools/zila-v2/stop_alternatives.py [motion-r3.json] [--json out.json] [--md out.md]
"""
import json, sys

ENTRY_TOL_U, DECEL_FLOOR, CEL_S, LIMIT_U, LIMIT_S = 1.25, .45, .075, 15.0, .35
SPEEDS = (110, 165)

# (key, title, entries {cel: kind}, extra transition cels to draw beyond the approved 4 per direction)
ALTS = [
    ('A', 'R3 sekarang: settle saja (cel 3 / 9)', {3: 'settle', 9: 'settle'}, 0),
    ('B', 'K2 disetujui 04-12: + stop dari kontak, badan maju ke kaki depan (cel 0 / 6)', {3: 'settle', 9: 'settle', 0: 'ahead', 6: 'ahead'}, 4),
    ('C', 'B + tangkap di cel 4 / 10', {3: 'settle', 9: 'settle', 0: 'ahead', 6: 'ahead', 4: 'catch', 10: 'catch'}, 8),
    ('D', 'B + tangkap di cel 4, 5 / 10, 11', {3: 'settle', 9: 'settle', 0: 'ahead', 6: 'ahead', 4: 'catch', 5: 'catch', 10: 'catch', 11: 'catch'}, 12),
    ('E', 'K2 diubah: langkah terakhir dipendekkan di cel kontak (0 / 6)', {3: 'settle', 9: 'settle', 0: 'short', 6: 'short'}, 4),
    ('F', 'E + tangkap di cel 4 / 10', {3: 'settle', 9: 'settle', 0: 'short', 6: 'short', 4: 'catch', 10: 'catch'}, 8),
]


def model(snap, per, entries, short_adv=0.0):
    n = len(snap)
    adv = {k: (snap[k] if kd == 'ahead' else short_adv if kd == 'short' else 0.0) for k, kd in entries.items()}
    rows = []
    for k in range(n):
        for i in range(100):
            frac = i / 100; off = frac * per
            if k in entries and off <= ENTRY_TOL_U + 1e-9:
                walk, e = 0.0, k
            else:
                cand = []
                for e_ in entries:
                    t = ((e_ - k) % n) * per - off
                    if t < -1e-6: t += n * per
                    cand.append((round(t, 6), entries[e_] != 'settle', e_))
                walk, _, e = min(cand)
            total = walk + adv[e]
            rows.append({'cel': k, 'frac': frac, 'entry': e, 'kind': entries[e], 'walkU': round(walk, 2), 'advanceU': round(adv[e], 2), 'totalU': round(total, 2),
                         **{f'timeS@{v}': round(walk / (v * (1 + DECEL_FLOOR) / 2) + 2 * CEL_S, 3) for v in SPEEDS}})
    return rows


def main():
    src = next((a for a in sys.argv[1:] if a.endswith('.json') and not a.startswith('--')), 'docs/bedroom-v2/f1-review/motion-r3.json')
    arg = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
    d = json.load(open(src)); t = d['transitionSim']['left']; cyc = d.get('cycleUnits', 60)
    snap = t['diagnostic']['snapToIdlePopByPhaseU']; per = cyc / len(snap)
    out = {'source': src, 'definition': 'total root travel from release to idle', 'limits': {'totalU': LIMIT_U, 'timeS': LIMIT_S, 'popU': 2.0},
           'supportToIdleU': snap, 'alternatives': []}
    for key, title, ent, extra in ALTS:
        rows = model(snap, per, ent)
        w = max(rows, key=lambda r: r['totalU'])
        a = {'key': key, 'title': title, 'entries': {str(k): v for k, v in sorted(ent.items())}, 'transitionCelsPerDir': 4 + extra,
             'extraCelsPerDir': extra, 'totalMaxU': w['totalU'], 'worst': {'cel': w['cel'], 'frac': w['frac'], 'entry': w['entry'], 'kind': w['kind']},
             'walkMaxU': max(r['walkU'] for r in rows), 'totalMeanU': round(sum(r['totalU'] for r in rows) / len(rows), 2),
             **{f'timeMaxS@{v}': max(r[f'timeS@{v}'] for r in rows) for v in SPEEDS}}
        a['meets'] = a['totalMaxU'] <= LIMIT_U and all(a[f'timeMaxS@{v}'] <= LIMIT_S for v in SPEEDS)
        out['alternatives'].append(a)
    for a in out['alternatives']:
        print(f"{a['key']} {'OK ' if a['meets'] else 'NO '} total max {a['totalMaxU']:5}u mean {a['totalMeanU']:5}u | walk max {a['walkMaxU']:5}u | "
              f"t {a['timeMaxS@110']}s@110 {a['timeMaxS@165']}s@165 | cels/dir {a['transitionCelsPerDir']} | worst cel {a['worst']['cel']} frac {a['worst']['frac']} -> {a['worst']['kind']} {a['worst']['entry']} | {a['title']}")
    if arg('--json'): json.dump(out, open(arg('--json'), 'w'), indent=1)
    return out


if __name__ == '__main__':
    main()
