#!/usr/bin/env python3
"""Sanur S02 (Codex art, PR #68) -> playable layer set + gameplay manifest.

    python3 tools/sanur/s02_integrate.py

Reads   art/submissions/sanur-s02/{manifest-art.json, sanur-ground.webp, sanur-foreground.png, props/*.png}
Writes  assets/bali-sanur-s02/  (art copied untouched: ground WebP as delivered, RGBA layers as
        lossless WebP, checked pixel-identical) + manifest.json (walk / solids / hotspots)
        docs/art-direction/sanur-s02/geometry.webp (review overlay)

The art itself is not redrawn or resampled. Only collision/navigation geometry is authored here.
"""
import json, os, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SRC = os.path.join(ROOT, 'art', 'submissions', 'sanur-s02')
OUT = os.path.join(ROOT, 'assets', 'bali-sanur-s02')
DOC = os.path.join(ROOT, 'docs', 'art-direction', 'sanur-s02')
os.makedirs(OUT, exist_ok=True); os.makedirs(DOC, exist_ok=True)
art = json.load(open(os.path.join(SRC, 'manifest-art.json')))


def lossless(src, dst):
    im = Image.open(src).convert('RGBA')
    im.save(dst, lossless=True, quality=100, method=6, exact=True)
    back = Image.open(dst).convert('RGBA')
    assert np.array_equal(np.asarray(im), np.asarray(back)), dst
    return im.size


# ---- art layers (unchanged pixels)
shutil.copyfile(os.path.join(SRC, 'sanur-ground.webp'), os.path.join(OUT, 'ground.webp'))
assert lossless(os.path.join(SRC, 'sanur-foreground.png'), os.path.join(OUT, 'foreground.webp')) == (1536, 1024)
layers = {}
for pid, p in art['props'].items():
    if p['mode'] == 'foreground':
        continue                        # drawn once through the board-aligned foreground composite
    size = lossless(os.path.join(SRC, p['src']), os.path.join(OUT, 'obj-' + pid + '.webp'))
    assert size == (p['w'], p['h']), pid
    layers[pid] = {'src': 'obj-' + pid + '.webp', 'x': p['x'], 'y': p['y'], 'w': p['w'], 'h': p['h'],
                   'foot': p['foot'], 'mode': p['mode']}

# ---- shoreline: lowest visible foam/water row, traced on the ground at 1:1 and
#      cross-checked per column against a water/foam pixel mask (sun glare columns ignored)
FOAM = [(90, 412), (128, 420), (192, 428), (256, 432), (320, 440), (384, 448), (448, 458), (512, 462),
        (576, 468), (640, 472), (704, 478), (768, 487), (832, 490), (896, 495), (960, 500), (1024, 505),
        (1088, 508), (1152, 506), (1216, 504), (1248, 500)]
EDGE = 2   # polygon edge sits 2 u under the foam; the 10 u foot box keeps feet >= 12 u onto wet sand
walk = [[0, 1000], [0, 520], [112, 504], [118, FOAM[0][1] + 20]]
walk += [[x, y + EDGE] for x, y in FOAM[1:]]
walk += [[1252, 522], [1536, 522], [1536, 1000]]

# ---- solids: footprints only (the part that stands on the ground), never the whole sprite box
P = art['props']
def foot_box(pid, x0, x1, depth):
    p = P[pid]; return {'id': pid, 'x': p['x'] + x0, 'y': p['foot'] - depth, 'w': x1 - x0, 'h': depth}
solids = [
    foot_box('warung', 18, 228, 50),          # stall floor; the wet sand strip behind stays walkable
    foot_box('lampu-kiri', 10, 42, 14), foot_box('lampu-tengah', 10, 42, 14), foot_box('lampu-kanan', 10, 42, 14),
    foot_box('pagar-kiri', 4, 142, 12),
    foot_box('taman', 6, 288, 40),
    foot_box('payung', 60, 82, 10),           # pole only: you can stand under the parasol
    foot_box('bangku', 6, 98, 26),
    foot_box('jukung', 22, 296, 44),
    {'id': 'semak-kiri', 'x': 0, 'y': 944, 'w': 236, 'h': 80},     # dense corner of the shrub only;
    {'id': 'semak-kanan', 'x': 1300, 'y': 944, 'w': 236, 'h': 80},  # its edge leaves overlap Zila
]
hot = {h['id']: h for h in art['reviewAnchors']['originalHotspots']}
hot['ubud']['y'] = 612                         # garden base moved to y560: keep the exit spot clear of it
hotspots = [hot[k] for k in ('kite', 'warung', 'aside', 'boat', 'ubud', 'uluwatu')]

man = {'source': 'art/submissions/sanur-s02 (Codex PR #68, b6bc53a)', 'world': [1536, 1024],
       'ground': 'ground.webp', 'foreground': 'foreground.webp', 'layers': layers,
       'walk': walk, 'foam': [list(p) for p in FOAM], 'solids': solids, 'foot': [24, 10],
       'spawn': {'zila': [700, 900], 'febri': [770, 905]}, 'hotspots': hotspots,
       'kiteFly': {'x': 760, 'y': 150}}
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)

# ---- review overlay
im = Image.open(os.path.join(SRC, 'sanur-full-clean.png')).convert('RGBA')
ov = Image.new('RGBA', im.size); d = ImageDraw.Draw(ov); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
d.polygon([tuple(p) for p in walk], fill=(120, 255, 160, 60))
d.line([tuple(p) for p in walk] + [tuple(walk[0])], fill=(60, 230, 120, 255), width=3)
d.line([tuple(p) for p in FOAM], fill=(80, 200, 255, 255), width=2)
for s in solids:
    d.rectangle([s['x'], s['y'], s['x'] + s['w'], s['y'] + s['h']], fill=(255, 60, 60, 90), outline=(255, 60, 60, 255), width=2)
for h in hotspots:
    d.ellipse([h['x'] - 9, h['y'] - 9, h['x'] + 9, h['y'] + 9], outline=(255, 220, 90, 255), width=4)
    d.text((h['x'] + 12, h['y'] - 9), h['id'], font=f, fill=(255, 240, 200, 255), stroke_width=3, stroke_fill=(30, 10, 20))
d.rectangle([0, 0, 1536, 30], fill=(20, 10, 20, 220))
d.text((10, 6), 'S02 gameplay: hijau = area jalan · biru = tepi buih (dari art) · merah = collision kaki · kuning = hotspot',
       font=f, fill=(255, 240, 230))
im.alpha_composite(ov); im.convert('RGB').save(os.path.join(DOC, 'geometry.webp'), quality=90)
print('layers', len(layers), 'walk pts', len(walk), 'solids', len(solids))
