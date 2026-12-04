#!/usr/bin/env python3
"""Pack the frames from r3_evidence.cjs into animated WebP (30 fps, lossless-ish) + a poster PNG.
   python3 tools/zila-v2/r3_evidence_pack.py <tmpdir> <outdir>"""
import json, os, sys
from PIL import Image
tmp, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
for m in json.load(open(os.path.join(tmp, 'meta.json'))):
    d = os.path.join(tmp, m['tag']); fs = sorted(f for f in os.listdir(d) if f.endswith('.png'))
    ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in fs]
    ims += [ims[-1]] * 15                     # hold the end pose half a second before looping
    ims[0].save(os.path.join(out, f"stop-12fase-{m['tag']}.webp"), save_all=True, append_images=ims[1:], duration=33, loop=0, quality=90, method=4)
    print(m['tag'], len(ims), 'frames')
    for f in fs: os.remove(os.path.join(d, f))
    os.rmdir(d)
os.remove(os.path.join(tmp, 'meta.json'))
