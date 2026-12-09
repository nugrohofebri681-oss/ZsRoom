#!/usr/bin/env python3
"""P1.1f — runtime assets for Mixue A2 R2 from the Codex delivery (PR #98), without touching the delivery.

  python3 tools/lokasi/build_mixue_r2.py

art/submissions/mixue-hd/r2/konsep-A2-r2.webp (lossless, 1.6 MB)  ->  assets/mixue-hd/latar-a2-r2.webp (q95)
art/submissions/mixue-hd/r2/oklusi/NN-*.png (26 × 1536×1024 RGBA)   ->  assets/mixue-hd/oklusi-a2-r2.webp (one atlas,
                                                                         lossless) + oklusi-a2-r2.json (offsets, bases)
The layer RGB is taken from the *runtime* (q95) background, the alpha from Codex's masks, so an occluder drawn over the
background is pixel-identical to it (no double edge from compression). The script checks that: re-compositing every
layer over the runtime background must change 0 pixels, and every alpha box must sit inside its A2 rect.
"""
import hashlib, io, json, os, re
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SRC = os.path.join(ROOT, 'art/submissions/mixue-hd/r2')
OUT = os.path.join(ROOT, 'assets/mixue-hd'); os.makedirs(OUT, exist_ok=True)
A2 = json.load(open(os.path.join(ROOT, 'docs/lhokseumawe/p1_1/layout-kandidat.json')))['A2']
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    src_bg = os.path.join(SRC, 'konsep-A2-r2.webp')
    bg_path = os.path.join(OUT, 'latar-a2-r2.webp')
    Image.open(src_bg).convert('RGB').save(bg_path, 'WEBP', quality=95, method=6)
    bg = np.asarray(Image.open(bg_path).convert('RGB'))
    assert bg.shape == (1024, 1536, 3)

    files = sorted(f for f in os.listdir(os.path.join(SRC, 'oklusi')) if f.endswith('.png'))
    assert len(files) == len(A2['occ']) == 26, (len(files), len(A2['occ']))
    tiles = []
    for i, f in enumerate(files):
        n = int(f[:2]); assert n == i + 1, f
        a = np.asarray(Image.open(os.path.join(SRC, 'oklusi', f)).convert('RGBA'))[..., 3]
        ys, xs = np.nonzero(a); x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        rx, ry, rw, rh = A2['occ'][i]['rect']
        assert rx - 1 <= x0 and ry - 1 <= y0 and x1 <= rx + rw + 1 and y1 <= ry + rh + 1, (f, (x0, y0, x1, y1), A2['occ'][i]['rect'])
        rgba = np.dstack([bg[y0:y1, x0:x1], a[y0:y1, x0:x1]])
        tiles.append(dict(n=n, id=re.sub(r'^\d+-|\.png$', '', f), base=A2['occ'][i]['base'], x=x0, y=y0, w=x1 - x0, h=y1 - y0, px=rgba))

    # shelf packing, 2 px gutter (no bleed with nearest/linear sampling at 1:1)
    AW, G = 1024, 2; sx = sy = shelf = 0
    for t in sorted(tiles, key=lambda t: -t['h']):
        if sx + t['w'] > AW: sx, sy, shelf = 0, sy + shelf + G, 0
        t['sx'], t['sy'] = sx, sy; sx += t['w'] + G; shelf = max(shelf, t['h'])
    AH = sy + shelf
    atlas = np.zeros((AH, AW, 4), np.uint8)
    for t in tiles: atlas[t['sy']:t['sy'] + t['h'], t['sx']:t['sx'] + t['w']] = t['px']
    atlas_path = os.path.join(OUT, 'oklusi-a2-r2.webp')
    Image.fromarray(atlas, 'RGBA').save(atlas_path, 'WEBP', lossless=True, quality=100, method=6)

    # verification: decode the atlas, composite every layer over the runtime background -> 0 changed pixels
    dec = np.asarray(Image.open(atlas_path).convert('RGBA')).astype(np.float64)
    comp = bg.astype(np.float64).copy()
    for t in tiles:
        tile = dec[t['sy']:t['sy'] + t['h'], t['sx']:t['sx'] + t['w']]; al = tile[..., 3:4] / 255
        reg = comp[t['y']:t['y'] + t['h'], t['x']:t['x'] + t['w']]
        comp[t['y']:t['y'] + t['h'], t['x']:t['x'] + t['w']] = tile[..., :3] * al + reg * (1 - al)
    changed = int((np.abs(np.rint(comp) - bg) > 0).any(2).sum())
    assert changed == 0, changed

    man = dict(source=dict(background=os.path.relpath(src_bg, ROOT), backgroundSha256=sha(src_bg), layers='art/submissions/mixue-hd/r2/oklusi/',
                           pr=98, commit='246f76f'),
               background=os.path.relpath(bg_path, ROOT), atlas=os.path.relpath(atlas_path, ROOT), atlasSize=[AW, AH],
               note='RGB of every layer = runtime background; alpha = Codex masks. Draw layer n over actors whose feet y < base.',
               verify=dict(changedPixelsAfterRecomposite=changed),
               layers=[{k: t[k] for k in ('n', 'id', 'base', 'x', 'y', 'w', 'h', 'sx', 'sy')} for t in sorted(tiles, key=lambda t: t['n'])])
    json.dump(man, open(os.path.join(OUT, 'oklusi-a2-r2.json'), 'w'), indent=1)
    print(json.dumps({'background_kb': os.path.getsize(bg_path) // 1024, 'atlas': [AW, AH], 'atlas_kb': os.path.getsize(atlas_path) // 1024,
                      'layers': len(tiles), 'changedPixels': changed}))

if __name__ == '__main__':
    main()
