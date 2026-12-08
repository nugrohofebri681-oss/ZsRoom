#!/usr/bin/env python3
"""§24 seam audit of the ZV2 atlases (left/right rows by default): per frame
   headDx    skull-centre offset to the idle frame (crown rows, px; 2.59 px = 1 u)
   feet      lowest row of the figure itself (largest region), top: highest row
   frag      pixels of stray pieces not connected to the figure (>= 4 px regions)
   edge      opaque pixels on the frame border (a figure cut by the frame)
usage: python3 tools/zila-v2/atlas_seams.py [atlas-dir=assets/karakter/zila/v2-temp] [--json out.json]"""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
src = next((a for a in sys.argv[1:] if not a.startswith('--') and not a.endswith('.json')), 'assets/karakter/zila/v2-temp')
FW, FH = json.load(open(os.path.join(src, 'manifest.json')))['frame']

def regions(m):
    h, w = m.shape; lab = np.zeros((h, w), np.int32); out = []; k = 0
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]: continue
        k += 1; lab[y0, x0] = k; st = [(y0, x0)]; n = 0; ys = []
        while st:
            y, x = st.pop(); n += 1; ys.append(y)
            for ny in (y - 1, y, y + 1):
                if 0 <= ny < h:
                    for nx in (x - 1, x, x + 1):
                        if 0 <= nx < w and m[ny, nx] and not lab[ny, nx]: lab[ny, nx] = k; st.append((ny, nx))
        out.append((n, min(ys), max(ys)))
    return sorted(out, reverse=True)

def crown_x(f, skip=8, band=40):
    a = f[..., 3] > 96; ys = np.where(a.any(1))[0]; top = ys[0] + skip
    return float(np.mean([(np.where(a[y])[0][0] + np.where(a[y])[0][-1]) / 2 for y in range(top, top + band) if a[y].any()]))

def head_dx(ref, fr):   # skull centre of this frame relative to the idle frame (px)
    return round(crown_x(fr) - crown_x(ref), 1)

res = {}
dirs = [d for d in ('left', 'right', 'down', 'up') if '--all' in sys.argv or d in ('left', 'right')]
for o in ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual']:
    A = np.asarray(Image.open(os.path.join(src, o + '.webp')).convert('RGBA'))
    for d in dirs:
        r = ['down', 'left', 'right', 'up'].index(d); fr = [A[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW] for c in range(6)]
        row = []
        for c, f in enumerate(fr):
            rg = regions(f[..., 3] > 40)
            row.append({'headDx': head_dx(fr[0], f), 'top': int(rg[0][1]), 'feet': int(rg[0][2]), 'frag': int(sum(x[0] for x in rg[1:] if x[0] >= 4)),
                        'edge': int((f[:, 0, 3] > 40).sum() + (f[:, -1, 3] > 40).sum())})
        res[f'{o}-{d}'] = row
        hd = [x['headDx'] for x in row]
        print(f'{o:8} {d:5} headDx {hd}  feet {[x["feet"] for x in row]}  frag {[x["frag"] for x in row]}  edge {[x["edge"] for x in row]}')
if '--json' in sys.argv: json.dump(res, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=0)
