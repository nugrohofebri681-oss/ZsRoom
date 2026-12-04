#!/usr/bin/env python3
"""Contact sheet from capture-walk.cjs output.  walk-sheet.py <capdir> <out.webp> <title>
Rows: outfit x direction. Columns: the 8 sampled walk phases. Green line = the floor line the
game uses for Zila's feet. The 8 samples are 2 per walk phase (2 cycles of 4 phases)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
cap, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
m = json.load(open(os.path.join(cap, 'meta.json')))
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
cell = 150; lab = 190
rows = [(o, d) for o in m['outfits'] for d in m['dirs']]
sheet = Image.new('RGB', (lab + cell * m['phases'], 50 + cell * len(rows)), (24, 14, 26)); dr = ImageDraw.Draw(sheet)
dr.text((10, 14), title, font=F, fill=(255, 230, 220))
static = {}
for i, (o, d) in enumerate(rows):
    y = 50 + i * cell; dr.text((10, y + 60), f'{o} · {d}', font=F, fill=(255, 210, 225))
    prev = None; same = 0
    for k in range(m['phases']):
        im = Image.open(os.path.join(cap, f'{o}-{d}-{k}.png')).convert('RGB')
        a = np.asarray(im).astype(int)
        sheet.paste(im.resize((cell, cell), Image.LANCZOS), (lab + k * cell, y))
        fy = y + m['foot'] * cell // 300
        dr.line([(lab + k * cell, fy), (lab + k * cell + cell - 1, fy)], fill=(90, 230, 130), width=1)
        if prev is not None and np.abs(a - prev).mean() < 0.5:
            same += 1
        prev = a
    static[f'{o}-{d}'] = same
sheet.save(out, quality=86)
json.dump(static, open(out.rsplit('.', 1)[0] + '-static.json', 'w'), indent=0)
print(out, 'identical-consecutive-phases per row:', static)
