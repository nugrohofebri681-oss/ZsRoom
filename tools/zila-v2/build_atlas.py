#!/usr/bin/env python3
"""Zila V2 runtime atlas (Character Art Bible v2 §3/§10/§11) from the approved OG artwork.

    python3 tools/zila-v2/build_atlas.py

STATUS: TEMPORARY. This does not paint new art. It normalises the existing, approved OG
drawings into the V2 frame contract so the game has one renderer for every outfit:

  frame 224x272, pivot (112,264) = midpoint between the soles, on the floor line
  Zila figure 246 px tall (top y 18), idle 2 frames, walk 4 frames
  rows: down, left, right, up   cols: idle0 idle1 walk0 walk1 walk2 walk3

Walk, two cases (measured, see docs/bedroom-v2/AUDIT.md §2):
  * pink 'original' and 'casual': idle and strides are one drawing set (head-match ratio ≈ 1.00)
    -> walk = [contact A, pass(idle), contact B, pass(idle)], the Bible's 4-phase cycle.
  * the six wardrobe outfits: idle comes from the lemari stills, strides from the walk-room
    sheets, and their head:body proportions differ by 7-14 %. Mixing them in one cycle is
    what made the head and hair pulse every step. -> walk = [A, B, A, B] from the stride
    sheet only, all at the same figure height. The idle<->walk switch still changes drawing
    once; only new V2 art fixes that.
head_scale() is kept to report the mismatch (manifest 'headMatchHeight').

When Codex delivers real V2 frames (assets/karakter/zila/body/<outfit>/...), they replace
these atlases 1:1; the renderer does not change.
"""
import json, os
import numpy as np
from PIL import Image

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'karakter', 'zila', 'v2-temp')
os.makedirs(OUT, exist_ok=True)
FW, FH, PX, PY, ZH = 224, 272, 112, 264, 246
DIRS = ['down', 'left', 'right', 'up']
motion = json.load(open(os.path.join(ROOT, 'motion.json')))
A = lambda *p: os.path.join(ROOT, 'assets', *p)


def opaque(im):
    im = im.convert('RGBA'); bb = im.split()[3].point(lambda v: 255 if v > 96 else 0).getbbox()
    return im.crop(bb)


def sheet_frame(key, row, d):
    m = motion[key]; sh = Image.open(os.path.join(ROOT, m['src'])); x, y, w, h = m['rects'][row * 4 + ['down', 'left', 'up', 'right'].index(d)]
    return opaque(sh.crop((x, y, x + w, y + h)))


def sources(outfit, d):
    """idle drawing + two stride drawings for one outfit/direction (all approved OG art)."""
    if outfit == 'original':
        f = [opaque(Image.open(A('bersama', f'zila-jalan-{d}-{i}.webp'))) for i in (1, 2, 3)]
        return f[0], f[1], f[2], 'bersama/zila-jalan'
    if outfit == 'casual':
        f = [opaque(Image.open(A('sabang', f'zila-pantai-{d}-{i}.webp'))) for i in (1, 2, 3)]
        return f[0], f[1], f[2], 'sabang/zila-pantai'
    idle = opaque(Image.open(A('kamar', f'lemari-aktivitas-{outfit}-{d}.webp')))
    if outfit in ('maroon', 'brown', 'black') and d in ('left', 'right'):
        idle = largest_block(idle)          # same sliver fix lemari.js applies at runtime
    return idle, sheet_frame('room-' + outfit, 0, d), sheet_frame('room-' + outfit, 1, d), 'kamar/lemari-aktivitas + walk-room-' + outfit


def largest_block(im):
    a = np.asarray(im.split()[3]) > 128
    cols = a.any(0); best = (0, 0); cur = None
    for i, on in enumerate(list(cols) + [False]):
        if on and cur is None: cur = i
        if not on and cur is not None:
            if i - cur > best[1] - best[0]: best = (cur, i)
            cur = None
    return opaque(im.crop((best[0], 0, best[1], im.height)))


def at_height(im, h):
    return im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)


def feature(im, h, top):
    """grey+alpha array of the top `top` fraction (the head) of a figure scaled to height h."""
    s = at_height(im, h); a = np.asarray(s).astype(float)
    g = (a[..., :3].mean(-1) * a[..., 3] / 255 + 128 * (1 - a[..., 3] / 255))
    return g[:int(ZH * top)], a[..., 3][:int(ZH * top)] / 255


def head_scale(idle, stride):
    """scale (as figure height) for `stride` so its head best matches `idle` at ZH. Brute force at 1/2 res."""
    ref, ra = feature(idle, ZH // 2, .19)
    best = (1e18, ZH)
    for hh in range(int(ZH * .86), int(ZH * 1.15) + 1, 2):
        cand, ca = feature(stride, hh // 2, .26)
        for dy in range(0, max(1, cand.shape[0] - ref.shape[0]), 1):
            c = cand[dy:dy + ref.shape[0]]; cm = ca[dy:dy + ref.shape[0]]
            for dx in range(-14, 15, 2):
                w = min(ref.shape[1], c.shape[1]) - 30
                rx = (ref.shape[1] - w) // 2; cx = (c.shape[1] - w) // 2 + dx
                if cx < 0 or cx + w > c.shape[1]: continue
                r = ref[:, rx:rx + w]; q = c[:, cx:cx + w]; m = np.maximum(ra[:, rx:rx + w], cm[:, cx:cx + w])
                err = ((r - q) ** 2 * m).sum() / (m.sum() + 1)
                if err < best[0]: best = (err, hh)
    return best[1]


def foot_x(im):
    a = np.asarray(im.split()[3]) > 128; band = a[int(im.height * .93):]
    xs = np.where(band.any(0))[0]
    return (xs.min() + xs.max()) / 2 if len(xs) else im.width / 2


def place(im, h, side):
    s = at_height(im, h); fr = Image.new('RGBA', (FW, FH))
    fx = foot_x(s) if not side else s.width / 2 + (foot_x(s) - s.width / 2) * .5
    x = round(PX - fx); y = PY - s.height
    fr.alpha_composite(s, (max(-s.width, x), y)) if x >= 0 else fr.paste(s, (x, y), s)
    return fr


def breathe(fr):
    """idle frame 2: shoulders and head 2 px lower (Bible §10: 1 px at 0.5 Hz; 2 px at 224 px
    runtime ≈ 0.8 game px). Rows above the waist are pulled down, feet untouched."""
    a = np.asarray(fr).copy(); waist = PY - int(ZH * .42)
    top = a[:waist].copy(); a[2:waist] = top[:waist - 2]; a[:2] = 0
    return Image.fromarray(a)


OUTFITS = ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual']
manifest = {'char': 'zila', 'version': 2, 'status': 'temp-og-normalized', 'units': 95, 'pxPerUnit': ZH / 95,
            'frame': [FW, FH], 'pivot': [PX, PY], 'figure': ZH, 'dirs': DIRS,
            'cols': ['idle0', 'idle1', 'walk0', 'walk1', 'walk2', 'walk3'],
            'fps': {'walk': 8, 'idle': 2}, 'outfits': {}}
for o in OUTFITS:
    atlas = Image.new('RGBA', (FW * 6, FH * 4)); info = {}
    for r, d in enumerate(DIRS):
        idle, s0, s1, src = sources(o, d)
        side = d in ('left', 'right')
        h0, h1 = head_scale(idle, s0), head_scale(idle, s1)
        fi = place(idle, ZH, side); f0 = place(s0, ZH, side); f1 = place(s1, ZH, side)
        same_set = o in ('original', 'casual')
        walk = [f0, fi, f1, fi] if same_set else [f0, f1, f0, f1]
        for c, fr in enumerate([fi, breathe(fi)] + walk):
            atlas.alpha_composite(fr, (c * FW, r * FH))
        info[d] = {'headMatchHeight': [h0, h1], 'walk': '4-phase' if same_set else '2-pose', 'source': src}
        print(o, d, 'head-match figure heights', h0, h1, '(idle', ZH, ')', info[d]['walk'])
    atlas.save(os.path.join(OUT, o + '.webp'), lossless=True, quality=100, method=6)
    manifest['outfits'][o] = {'src': 'assets/karakter/zila/v2-temp/' + o + '.webp', 'rows': info}
json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
print('ok')
