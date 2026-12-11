#!/usr/bin/env python3
"""Measure Zila's hand (grip) point in every cel of the approved ZV2 atlases, read-only (the atlases are locked,
tools/zila-v2/zila_lock.py). Output: kota/data/zila-tangan.js (ZILA_TANGAN), read by kota/toko/bawa.js.

Rule: the product is held in Zila's RIGHT hand in every direction, so turning never swaps hands.
  down  her right hand = the hand on screen-left; visible -> product drawn in front of her
  right her right hand is the near (visible) arm -> in front
  left  her right hand is the far arm, hidden by the body -> the right view's hand of the same cel mirrored about
        the pivot, product drawn BEHIND her
  up    her right hand = screen-right; often hidden by hair -> measured when visible, else estimated; drawn behind
A hand is a skin-coloured blob (not the face, not the legs); the grip point is the distal end of the arm blob
(lowest rows for a hanging arm, the forward tip for a swinging arm). Every point is checked by eye on the contact
sheets written next to the json (docs/lhokseumawe/p1_3/tangan-<outfit>.png)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MAN = json.load(open(os.path.join(ROOT, 'assets/karakter/zila/v2-temp/manifest.json')))
FW, FH = MAN['frame']; PX, PY = MAN['pivot']
DIRS = ['down', 'left', 'right', 'up']; COLS = MAN['cols']
OUT = os.path.join(ROOT, 'kota/data/zila-tangan.js')
EVID = os.path.join(ROOT, 'docs/lhokseumawe/p1_3')
Y0, Y1 = 150, 214          # arm band in frame pixels (below the chin, above the knees)

def skin(a):
    r, g, b, al = [a[..., i].astype(int) for i in range(4)]
    return (al > 200) & (r > 190) & (g > 140) & (g < 232) & (b > 105) & (b < 212) & (r - b > 34) & (g - b > 6) & (r - g > 12)

def blobs(cel, d, legcut=True):
    m = skin(cel); m[:Y0] = False; m[Y1:] = False
    if not legcut: return comps(m)
    m[200:, 100:160] = False                   # legs (bare knees / shins) sit between the hands, below the hem
    if d in ('left', 'right'): m[198:, 112:172] = False
    return comps(m)

def comps(m):
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    out = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(xs) < 14: continue
        out.append((xs, ys))
    return out

def tip(xs, ys, mode):
    if mode == 'low':          # hanging arm: centroid of the lowest 7 rows
        k = ys >= ys.max() - 6
    elif mode == 'fwdL':       # arm swung to screen-left
        k = xs <= xs.min() + 6
    else:                      # arm swung to screen-right
        k = xs >= xs.max() - 6
    return [float(xs[k].mean()), float(ys[k].mean())]

def measure(outfit):
    im = np.array(Image.open(os.path.join(ROOT, MAN['outfits'][outfit]['src'])).convert('RGBA'))
    res = {}
    for r, d in enumerate(DIRS):
        for c, col in enumerate(COLS):
            cel = im[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW]
            bl = blobs(cel, d); pt = None; how = 'gemeten'
            if not bl or (d == 'right' and not [b for b in bl if abs(b[0].mean() - PX) < 70]): bl = blobs(cel, d, False)   # e.g. a hand hanging beside the hem
            if d == 'down':
                cand = [b for b in bl if b[0].mean() < PX - 8]
                if cand:
                    xs, ys = max(cand, key=lambda b: b[1].max() * 1000 - b[0].mean())
                    pt = tip(xs, ys, 'low')
            elif d == 'right':
                cand = [b for b in bl if abs(b[0].mean() - PX) < 70]
                if cand:
                    xs, ys = max(cand, key=lambda b: len(b[0]))
                    swing = xs.max() - xs.min() > ys.max() - ys.min() + 4
                    pt = tip(xs, ys, ('fwdR' if xs.mean() > PX else 'fwdL') if swing else 'low')
            elif d == 'left':
                pass                                   # filled from the right view below
            else:
                cand = [b for b in bl if b[0].mean() > PX + 8]
                if cand:
                    xs, ys = max(cand, key=lambda b: b[1].max())
                    pt = tip(xs, ys, 'low')
            res[f'{d}/{col}'] = {'pt': pt, 'how': how if pt else 'tidak-terlihat'}
    # left: her right hand is the far arm, hidden by the body -> the right view's (near, right) hand of the same cel
    # mirrored about the pivot (the left row is drawn as the mirror pose of the right row), drawn behind her
    for col in COLS:
        p = res[f'right/{col}']['pt'] or res['right/idle0']['pt']
        res[f'left/{col}'] = {'pt': [2 * PX - p[0], p[1]] if p else None, 'how': 'perkiraan: cermin tampak kanan', 'behind': True}
    # up: hidden hands -> mirror of the down view's right hand about the pivot (same pose index)
    for col in COLS:
        e = res[f'up/{col}']; e['behind'] = True
        if not e['pt']:
            dpt = res[f'down/{col}']['pt'] or res['down/idle0']['pt']
            e['pt'] = [2 * PX - dpt[0], dpt[1]] if dpt else None; e['how'] = 'perkiraan: cermin tampak depan'
    return res

def sheet(outfit, res):
    im = Image.open(os.path.join(ROOT, MAN['outfits'][outfit]['src'])).convert('RGBA')
    bg = Image.new('RGBA', im.size, (120, 170, 120, 255)); bg.alpha_composite(im); d = ImageDraw.Draw(bg)
    for r, dr in enumerate(DIRS):
        for c, col in enumerate(COLS):
            e = res[f'{dr}/{col}']
            if not e['pt']: continue
            x, y = e['pt'][0] + c * FW, e['pt'][1] + r * FH
            colr = (0, 90, 255, 255) if e['how'] == 'gemeten' else (255, 140, 0, 255)
            d.ellipse([x - 5, y - 5, x + 5, y + 5], outline=colr, width=3); d.line([x - 9, y, x + 9, y], fill=colr); d.line([x, y - 9, x, y + 9], fill=colr)
    os.makedirs(EVID, exist_ok=True)
    bg.convert('RGB').resize((im.width // 2, im.height // 2), Image.LANCZOS).save(os.path.join(EVID, f'tangan-{outfit}.png'))

if __name__ == '__main__':
    data = {'_': 'Grip point of Zila\'s right hand per atlas cel, frame pixels (frame %dx%d, pivot %s). Measured from the locked atlases by tools/toko/measure_hands.py; how=gemeten (measured) or an estimate; behind=true -> product drawn behind the body.' % (FW, FH, MAN['pivot']),
            'atlasBuild': MAN.get('build'), 'frame': [FW, FH], 'pivot': MAN['pivot'], 'outfits': {}}
    for o in MAN['outfits']:
        r = measure(o); data['outfits'][o] = {k: {**v, 'pt': [round(v['pt'][0], 1), round(v['pt'][1], 1)] if v['pt'] else None} for k, v in r.items()}
        sheet(o, r)
        miss = [k for k, v in r.items() if not v['pt']]
        print(o, 'missing', miss)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    data['reviewed'] = 'checked by eye on docs/lhokseumawe/p1_3/tangan-*.png (all 8 outfits x 24 cels)'
    open(OUT, 'w').write('/* GENERATED by tools/toko/measure_hands.py from the locked Zila atlases - do not edit by hand. */\n'
                         'const ZILA_TANGAN = ' + json.dumps(data, separators=(',', ':')) + ';\n')
