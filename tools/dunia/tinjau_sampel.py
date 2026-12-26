#!/usr/bin/env python3
"""Review sheet for a Codex style sample of a wave-1 zone (Sprint 2, issues #173-#176). Review tool only: no runtime change.

  python3 tools/dunia/tinjau_sampel.py <sampel.png> <zona> <x0> <y0> [--keluar docs/sprint2/tinjau/<nama>]

<sampel.png> is a painting crop at 1 u = 1 px whose top-left corner sits at world (x0, y0) of <zona> (normally 1536x1024).
Writes, next to --keluar (default docs/sprint2/tinjau/<zona>-<x0>-<y0>):
  -kontrak.png : sample + contract lines (walk = green, solids = red, prop footprints + occlusion base = orange,
                 spots = blue, exits = purple, NPC routes = dashed) from docs/sprint2/kontrak/<zona>.json
  -zila.png    : sample with Zila (95 u, docs/sprint2/kontrak/zila-95u.png) standing at every spot / entry inside the crop
  -potret.png  : what an A05 in portrait sees (k 0.7572, 544x870 u window around the crop centre) at real phone pixels
  -lanskap.png : A05 landscape (k 0.4023) at real phone pixels
The sheet is for human review (perspective, sprite size, building scale, light, portrait readability); it approves nothing.
"""
import json, os, sys
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
K_POTRET, K_LANSKAP = 0.7572, 0.4023          # measured, docs/sprint2/KONTRAK_ZONA_WAVE1.md §0.1
FEET = (50, 102)                              # feet anchor inside each 100x120 cell of zila-95u.png


def main(a):
    if len(a) < 4:
        sys.exit(__doc__)
    src, zona, x0, y0 = a[0], a[1], int(a[2]), int(a[3])
    out = a[a.index('--keluar') + 1] if '--keluar' in a else os.path.join(ROOT, 'docs/sprint2/tinjau', f'{zona}-{x0}-{y0}')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    k = json.load(open(os.path.join(ROOT, 'docs/sprint2/kontrak', zona + '.json')))
    im = Image.open(src).convert('RGBA'); W, H = im.size
    sheet = Image.open(os.path.join(ROOT, 'docs/sprint2/kontrak/zila-95u.png')).convert('RGBA')
    zila = {d: sheet.crop((i * 100, 0, i * 100 + 100, 120)) for i, d in enumerate(['down', 'up', 'left', 'right'])}
    T = lambda x, y: (x - x0, y - y0)
    inside = lambda x, y: 0 <= x - x0 < W and 0 <= y - y0 < H

    # 1. contract overlay
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(ov)
    rect = lambda r, col, w=3: g.rectangle([*T(r[0], r[1]), *T(r[0] + r[2], r[1] + r[3])], outline=col, width=w)
    for r in k['walk']: rect(r, (40, 200, 90, 230))
    for r in k['solids']: rect(r, (230, 40, 40, 230))
    for p in k['props']:
        rect(p['jejak'], (240, 140, 30, 255), 2)
        bx, by = T(p['jejak'][0], p['base']); g.line([bx, by, bx + p['jejak'][2], by], fill=(240, 140, 30, 255), width=4)
        g.text((bx + 3, by + 3), p['id'], fill=(120, 60, 0, 255))
    for s in k['spots']: rect(s['rect'], (30, 90, 200, 255)); g.text(T(s['rect'][0] + 3, s['rect'][1] + 3), s['id'], fill=(20, 60, 160, 255))
    for e in k['exits']: rect(e['rect'], (122, 47, 168, 255)); g.text(T(e['rect'][0] + 3, e['rect'][1] + 3), '→' + e['ke'], fill=(90, 30, 130, 255))
    for n in k['npcs']:
        pts = [T(x, y) for x, y in n['rute']]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            steps = max(1, int(((bx - ax) ** 2 + (by - ay) ** 2) ** .5 // 24))
            for i in range(0, steps, 2):
                g.line([ax + (bx - ax) * i / steps, ay + (by - ay) * i / steps, ax + (bx - ax) * (i + 1) / steps, ay + (by - ay) * (i + 1) / steps], fill=(30, 30, 30, 220), width=3)
    Image.alpha_composite(im, ov).convert('RGB').save(out + '-kontrak.png')

    # 2. Zila at scale at every spot / entry inside the crop (feet = bottom-centre of the spot rect, as the probe stands)
    z = im.copy(); pos = []
    for s in k['spots']:
        x, y, w, h = s['rect']; pos.append((x + w / 2, y + h + 30, 'up'))
    for e in k['entries'].values(): pos.append((e['x'], e['y'], e.get('dir', 'down')))
    for x, y, d in pos:
        if inside(x, y):
            px, py = T(x, y); z.alpha_composite(zila[d], (int(px - FEET[0]), int(py - FEET[1])))
    z.convert('RGB').save(out + '-zila.png')

    # 3/4. phone views at real device pixels around the crop centre (portrait 412x659, landscape 618x412 inside 915x412)
    cx, cy = W / 2, H / 2
    for nm, k_, vw, vh in [('potret', K_POTRET, 412 / K_POTRET, 870), ('lanskap', K_LANSKAP, 1536, 1024)]:
        l, t = max(0, min(W - vw, cx - vw / 2)), max(0, min(H - vh, cy - vh / 2))
        c = z.crop((int(l), int(t), int(l + min(vw, W)), int(t + min(vh, H))))
        c.resize((max(1, round(c.width * k_)), max(1, round(c.height * k_))), Image.LANCZOS).convert('RGB').save(out + f'-{nm}.png')
    print(out + '-{kontrak,zila,potret,lanskap}.png', f'sampel {W}x{H} di ({x0},{y0}) zona {zona}')


if __name__ == '__main__':
    main(sys.argv[1:])
