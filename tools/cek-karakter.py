#!/usr/bin/env python3
"""Validate character frames against docs/CHARACTER_ART_BIBLE.md (v2).

    python3 tools/cek-karakter.py <folder-or-png ...> [--char zila|febri] [--layer full|head|body|hairback]
    python3 tools/cek-karakter.py --overlay docs/character-spec     # write the guide overlays

Runtime frames are 224x272 px, master frames 896x1088 (exactly 4x). The script
checks canvas, pivot, height, margins, stray pixels and edge alpha, and prints
PASS / FAIL per file. Exit code 1 when anything fails. Only needs Pillow.

The character is taken from --char, or from the path (a folder or file name
containing "zila" or "febri"). The layer is taken from --layer, or from a parent
folder named head / body / hairback (anything else counts as a full figure).
"""
import sys
import os
import argparse
from collections import deque

try:
    from PIL import Image, ImageDraw
except ImportError:  # pragma: no cover
    sys.exit('Pillow is needed: pip install pillow')

# ---------------------------------------------------------------- the spec
FRAME = (224, 272)              # runtime canvas
PIVOT = (112, 264)              # feet centre, both characters
PX_PER_UNIT = 256 / 99          # 2.586 px per world unit, same for both
MASTER = 4                      # master = runtime x 4
MARGIN = 4                      # empty pixels kept on every side
SPEC = {
    # y positions in runtime px from the top of the frame (see the Bible, section 3)
    'zila':  dict(units=95, height=246, top=18, eye=105, chin=121, shoulder=130, waist=164, knee=211, sole=264),
    'febri': dict(units=99, height=256, top=8,  eye=96,  chin=111, shoulder=121, waist=159, knee=208, sole=264),
}
TOL = dict(top=3, sole=1, feet_x=4, feet_x_side=10, head_bottom=4)
SOFT_ALPHA_MAX = 0.12           # share of visible pixels with 10 < alpha < 200
STRAY_MIN = 12                  # pixels; smaller specks are ignored


def detect(path, key, choices, default):
    p = '/' + os.path.abspath(path).lower().replace('\\', '/')
    for c in choices:
        if key == 'char' and c in p:
            return c
        if key == 'layer' and ('/' + c + '/') in p:
            return c
    return default


def islands(mask, w, h):
    """Connected components (4-neighbour) of a boolean mask, as sizes."""
    seen = bytearray(w * h)
    sizes = []
    for start in range(w * h):
        if not mask[start] or seen[start]:
            continue
        n, q = 0, deque([start])
        seen[start] = 1
        while q:
            i = q.popleft(); n += 1
            x, y = i % w, i // w
            for j in ((i - 1) if x else -1, (i + 1) if x < w - 1 else -1, i - w if y else -1, i + w if y < h - 1 else -1):
                if j >= 0 and mask[j] and not seen[j]:
                    seen[j] = 1; q.append(j)
        sizes.append(n)
    return sorted(sizes, reverse=True)


def check(path, char, layer):
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    k = MASTER if (w, h) == (FRAME[0] * MASTER, FRAME[1] * MASTER) else 1
    out = []
    ok = lambda cond, msg: out.append((bool(cond), msg))
    ok((w, h) in (FRAME, (FRAME[0] * MASTER, FRAME[1] * MASTER)), f'canvas {w}x{h} (want {FRAME[0]}x{FRAME[1]} or {FRAME[0]*MASTER}x{FRAME[1]*MASTER})')
    if out[-1][0] is False:
        return out
    # work at runtime scale so every tolerance means the same thing
    if k > 1:
        im = im.resize(FRAME, Image.LANCZOS)
        w, h = FRAME
    a = im.getchannel('A')
    px = a.load()
    vis = [px[x, y] > 25 for y in range(h) for x in range(w)]
    if not any(vis):
        ok(False, 'frame is empty')
        return out
    xs = [i % w for i, v in enumerate(vis) if v]
    ys = [i // w for i, v in enumerate(vis) if v]
    left, right, top, bottom = min(xs), max(xs), min(ys), max(ys) + 1
    s = SPEC[char]

    ok(left >= MARGIN and top >= MARGIN and right <= w - 1 - MARGIN and bottom <= h - MARGIN,
       f'margins >= {MARGIN}px (bbox {left},{top}-{right},{bottom})')
    if layer in ('full', 'body'):
        ok(abs(bottom - s['sole']) <= TOL['sole'], f'feet on pivot line y={s["sole"]} (got {bottom})')
        feet = [x for x in range(w) for y in range(bottom - 6, bottom) if px[x, y] > 25]
        fx = (min(feet) + max(feet)) / 2 if feet else -99
        side = any(t in os.path.basename(path).lower() for t in ('-left', '-right', '-kiri', '-kanan'))
        tol = TOL['feet_x_side'] if side else TOL['feet_x']
        ok(abs(fx - PIVOT[0]) <= tol, f'feet centred on x={PIVOT[0]} ±{tol} (got {fx:.1f})')
    if layer == 'full':
        ok(abs(top - s['top']) <= TOL['top'], f'top of hair y={s["top"]} ±{TOL["top"]} → height {s["height"]}px = {s["units"]} units (got top {top}, height {bottom - top})')
    if layer == 'head':
        ok(abs(top - s['top']) <= TOL['top'], f'head layer top y={s["top"]} ±{TOL["top"]} (got {top})')
        ok(bottom <= s['waist'] + TOL['head_bottom'], f'head layer: only front hair strands below the neck cut y{s["chin"] + 6}, all ≤ waist y{s["waist"]} (got {bottom})')
        wide = max((sum(1 for x in range(w) if px[x, y] > 25) for y in range(s['chin'] + 6 + TOL['head_bottom'], bottom)), default=0)
        ok(wide <= 40, f'below the neck cut only thin strands remain (widest row {wide}px ≤ 40)')
    if layer == 'body':
        ok(top >= s['chin'] - 10 - TOL['top'], f'body layer starts at the neck (≥ y {s["chin"] - 10}, got {top})')
    sizes = islands(vis, w, h)
    stray = [n for n in sizes[1:] if n >= STRAY_MIN]
    ok(not stray, 'no stray pixels / sheet leftovers' + (f' ({len(stray)} extra islands: {stray[:5]})' if stray else ''))
    soft = sum(1 for y in range(h) for x in range(w) if 10 < px[x, y] < 200)
    share = soft / max(1, sum(vis))
    ok(share <= SOFT_ALPHA_MAX, f'hard alpha edges (soft pixels {share:.1%} ≤ {SOFT_ALPHA_MAX:.0%})')
    return out


def overlay(folder):
    """Transparent guide PNGs at runtime and master size."""
    os.makedirs(folder, exist_ok=True)
    for char, s in SPEC.items():
        for k in (1, MASTER):
            im = Image.new('RGBA', (FRAME[0] * k, FRAME[1] * k), (0, 0, 0, 0))
            d = ImageDraw.Draw(im)
            d.rectangle([MARGIN * k, MARGIN * k, (FRAME[0] - MARGIN) * k - 1, (FRAME[1] - MARGIN) * k - 1], outline=(255, 255, 255, 90))
            for name, col in (('top', (255, 120, 170)), ('eye', (120, 200, 255)), ('chin', (255, 120, 170)), ('shoulder', (255, 210, 120)),
                              ('waist', (255, 210, 120)), ('knee', (255, 210, 120)), ('sole', (120, 255, 160))):
                y = s[name] * k
                d.line([(0, y), (FRAME[0] * k, y)], fill=col + (200,), width=k)
                d.text((3 * k, max(0, y - 11)), f'{name} {s[name]}', fill=col + (255,))
            x = PIVOT[0] * k
            d.line([(x, 0), (x, FRAME[1] * k)], fill=(255, 255, 255, 110), width=k)
            d.ellipse([x - 4 * k, PIVOT[1] * k - 4 * k, x + 4 * k, PIVOT[1] * k + 4 * k], outline=(120, 255, 160, 255), width=k)
            name = f'overlay-{char}-{FRAME[0] * k}x{FRAME[1] * k}.png'
            im.save(os.path.join(folder, name))
            print('wrote', os.path.join(folder, name))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('paths', nargs='*')
    ap.add_argument('--char', choices=list(SPEC))
    ap.add_argument('--layer', choices=['full', 'head', 'body', 'hairback'])
    ap.add_argument('--overlay', metavar='FOLDER')
    a = ap.parse_args()
    if a.overlay:
        overlay(a.overlay)
        return 0
    files = []
    for p in a.paths:
        if os.path.isdir(p):
            for root, _, names in os.walk(p):
                files += [os.path.join(root, n) for n in sorted(names) if n.lower().endswith('.png')]
        else:
            files.append(p)
    if not files:
        ap.error('no PNG files given')
    bad = 0
    for f in files:
        char = a.char or detect(f, 'char', SPEC, None)
        if not char:
            print(f'FAIL {f}\n   - character unknown: use --char or put zila/febri in the path'); bad += 1; continue
        layer = a.layer or detect(f, 'layer', ('head', 'body', 'hairback'), 'full')
        res = check(f, char, layer)
        passed = all(r[0] for r in res)
        bad += not passed
        print(('PASS ' if passed else 'FAIL ') + f + f'  [{char}, {layer}]')
        for good, msg in res:
            print(('   ok  ' if good else '   - ') + msg)
    print(f'\n{len(files) - bad} PASS, {bad} FAIL')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
