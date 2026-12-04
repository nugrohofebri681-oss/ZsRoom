#!/usr/bin/env python3
"""Review sheet of every Zila V2 atlas: docs/bedroom-v2/zila-v2-atlas.webp
Columns idle0 idle1 walk0-3, rows down/left/right/up per outfit; green = floor (pivot y 264),
blue = pivot x 112. Every frame is the same 224x272 canvas."""
import json, os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
man = json.load(open(os.path.join(ROOT, 'assets/karakter/zila/v2-temp/manifest.json')))
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
k = .5; FW, FH = [round(v * k) for v in man['frame']]; PX, PY = [round(v * k) for v in man['pivot']]
outs = list(man['outfits']); cols = man['cols']
W = 130 + 2 * 6 * FW + 20; Hh = 30 + ((len(outs) + 1) // 2) * (4 * FH + 30)
sheet = Image.new('RGB', (W * 1, Hh), (42, 27, 34)); d = ImageDraw.Draw(sheet)
d.text((10, 8), 'Zila V2 atlas (SEMENTARA: art OG dinormalisasi) · kolom: ' + ' '.join(cols) + ' · baris: ' + ' '.join(man['dirs']), font=F, fill=(251, 241, 228))
for i, o in enumerate(outs):
    ox = (i % 2) * (6 * FW + 10) + 120; oy = 30 + (i // 2) * (4 * FH + 30)
    a = Image.open(os.path.join(ROOT, man['outfits'][o]['src'])).convert('RGBA').resize((6 * FW, 4 * FH), Image.LANCZOS)
    bg = Image.new('RGBA', a.size, (243, 226, 207, 255)); g = ImageDraw.Draw(bg)
    for c in range(6):
        for r in range(4):
            g.rectangle([c * FW, r * FH, c * FW + FW - 1, r * FH + FH - 1], outline=(217, 184, 160))
            g.line([(c * FW, r * FH + PY), (c * FW + FW, r * FH + PY)], fill=(43, 179, 106))
            g.line([(c * FW + PX, r * FH), (c * FW + PX, r * FH + FH)], fill=(122, 106, 208))
    bg.alpha_composite(a); sheet.paste(bg, (ox, oy))
    d.text((ox if i % 2 else 8, oy - 18) if False else (ox, oy - 18), o + ' · jalan ' + man['outfits'][o]['rows']['down']['walk'], font=F, fill=(255, 214, 226))
sheet.save(os.path.join(ROOT, 'docs/bedroom-v2/zila-v2-atlas.webp'), quality=86); print(sheet.size)
