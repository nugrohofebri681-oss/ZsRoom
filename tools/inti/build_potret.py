#!/usr/bin/env python3
"""Runtime UI portraits from the lossless Policy R masters (Codex #132).

Masters stay untouched: art/submissions/p1_4/ekspresi-zila/masters/<key>.png (512 px, also the lossless
assets/potret/zila-<key>.webp). The HUD, the RPG dialog and the popups show a portrait at most 76 css px,
i.e. 228 device px at DPR 3, so the runtime copy is 256 px WebP q95 (Lanczos). Compared at 26, 52 and 76 px
(DPR 2 and 3) before switching: docs/p1_4/POTRET_RUNTIME.md. Output: assets/potret/ui/zila-<key>.webp
"""
import os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'art/submissions/p1_4/ekspresi-zila/masters')
OUT = os.path.join(ROOT, 'assets/potret/ui')
SIZE, Q = 256, 95
os.makedirs(OUT, exist_ok=True)
total = 0
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.png'):
        continue
    im = Image.open(os.path.join(SRC, f)).convert('RGBA')
    if im.size != (512, 512):
        sys.exit('unexpected master size ' + f)
    p = os.path.join(OUT, 'zila-' + f[:-4] + '.webp')
    im.resize((SIZE, SIZE), Image.LANCZOS).save(p, 'WEBP', quality=Q, method=6, alpha_quality=100, exact=False)
    total += os.path.getsize(p)
print('ok', len(os.listdir(OUT)), 'files', round(total / 1024), 'KB')
