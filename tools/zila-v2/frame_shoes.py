"""grounded shoes (local [x, y], u from the pivot) for every sheet column of a preview rev, per direction, read from the
raster with motion_audit's own rules (K4 -a/-b on stop-X-0's floor). Used by test-f1-turns.cjs.
  python3 tools/zila-v2/frame_shoes.py <motion-json> <dir>=<cel-dir> [<dir>=<cel-dir> ...]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import motion_audit as M
m = json.load(open(sys.argv[1])); out = {}
for arg in sys.argv[2:]:
    dn, d = arg.split('='); n = m['walkCels']; cols = {0: f'idle-{dn}-0', 1: f'idle-{dn}-1'}
    cols.update({2 + k: f'walk-{dn}-{k}' for k in range(n)})
    for kind, cs in (m.get('transCols') or {}).get(dn, {}).items():
        base = {'start': f'start-{dn}'}.get(kind) or (f'stop-{dn}-{kind[5:]}' if kind.startswith('stop') else f'settle-{dn}-{kind[7:]}')
        if kind.startswith('stop') and kind.count('-') == 2: cols[cs[0]] = f'stop-{dn}-{kind[5:]}'   # stop-L-a -> stop-left-L-a
        else: cols.update({c: f'{base}-{i}' for i, c in enumerate(cs)})
    out[dn] = {c: [[round(p[0], 2), round(p[1], 2)] for p in M._frame_shoes(d, dn, name)] for c, name in cols.items() if os.path.exists(os.path.join(d, name + '.png'))}
json.dump(out, sys.stdout)
