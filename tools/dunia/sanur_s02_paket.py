#!/usr/bin/env python3
"""Package the Sanur S02 painting (art/submissions/sanur-s02, Codex, issue #67) as zone art for bali-sanur (#206).

No pixel is repainted or moved: S02 is placed at world (0,0) and the zone geometry (dunia/data/zona-wave2.js) was traced
from it. latar.png = sanur-full-clean.png byte-identical in pixels; every y-sorted prop of manifest-art.json becomes an
occluder whose RGB is the painting's own pixels and whose alpha is the prop layer's alpha; the foreground flowers become
'atas' (always above actors). Output art/dunia/bali-sanur/, then: python3 tools/dunia/potong_zona.py art/dunia/bali-sanur
"""
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'art/submissions/sanur-s02'); OUT = os.path.join(ROOT, 'art/dunia/bali-sanur')
m = json.load(open(os.path.join(SRC, 'manifest-art.json'), encoding='utf8'))
full = Image.open(os.path.join(SRC, 'sanur-full-clean.png')).convert('RGB'); W, H = full.size
assert (W, H) == tuple(m['world']), 'S02 harus 1536x1024'
os.makedirs(os.path.join(OUT, 'oklusi'), exist_ok=True); os.makedirs(os.path.join(OUT, 'atas'), exist_ok=True)
full.save(os.path.join(OUT, 'latar.png'))
rgb = np.asarray(full); base = {}
for k, p in m['props'].items():
    if p.get('mode') != 'y-sort': continue
    a = np.zeros((H, W), np.uint8)
    lay = Image.open(os.path.join(SRC, p['src'])).convert('RGBA')
    a[p['y']:p['y'] + p['h'], p['x']:p['x'] + p['w']] = np.asarray(lay)[..., 3]
    Image.fromarray(np.dstack([rgb, a])).save(os.path.join(OUT, 'oklusi', k + '.png')); base[k] = p['foot']
fg = Image.open(os.path.join(SRC, m['foreground'])).convert('RGBA')
assert fg.size == (W, H); fg.save(os.path.join(OUT, 'atas', 'bunga-depan.png'))
json.dump({'zona': 'bali-sanur', 'approved': False, 'status': 'review', 'oklusi': base,
           'sumber': 'art/submissions/sanur-s02 (Codex, issue #67), dipasang utuh di (0,0)',
           'catatan': 'Geometri zona dijiplak dari lukisan S02 (revisi kontrak #206). Sektor perluasan S03 menyusul.'},
          open(os.path.join(OUT, 'seni.json'), 'w', encoding='utf8'), indent=2, ensure_ascii=False)
print('bali-sanur:', len(base), 'oklusi,', 'atas: bunga-depan', base)
