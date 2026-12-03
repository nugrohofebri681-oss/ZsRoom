#!/usr/bin/env python3
"""Evidence sheets for the Sanur S02 playable review.

    SHOTS=dir node tests/sanur-s02.cjs && python3 tools/sanur/s02_review.py dir
Writes docs/art-direction/sanur-s02/{s02-vs-game, hp, oklusi}.webp + uji-*.webp
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SH = sys.argv[1]; OUT = os.path.join(ROOT, 'docs', 'art-direction', 'sanur-s02')
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
shot = lambda n: Image.open(os.path.join(SH, n + '.png')).convert('RGB')
BG = (20, 10, 20)

# S02 board vs the running 1280x720 frame (world area only, same width)
art = Image.open(os.path.join(ROOT, 'art', 'submissions', 'sanur-s02', 'sanur-full-clean.png')).convert('RGB').resize((1080, 720), Image.LANCZOS)
run = shot('desktop-layangan-terbang')
sheet = Image.new('RGB', (1080 + 1280 + 30, 790), BG); d = ImageDraw.Draw(sheet)
sheet.paste(art, (0, 60)); sheet.paste(run, (1110, 60))
d.text((10, 16), 'Codex S02 (sanur-full-clean.png, hanya untuk review)', font=F(24), fill=(255, 220, 200))
d.text((1120, 16), 'Game berjalan 1280×720 · layer terpisah · Zila 66,8 px', font=F(24), fill=(255, 220, 200))
sheet.save(os.path.join(OUT, 's02-vs-game.webp'), quality=88)

# phone views
ps = [shot('port-mulai'), shot('port-peta-layangan'), shot('port-foto')]
ls = shot('land-layangan-terbang')
sheet = Image.new('RGB', (390 * 3 + 40 + 800 + 20, 844 + 70), BG); d = ImageDraw.Draw(sheet)
for i, im in enumerate(ps): sheet.paste(im, (i * 400, 60))
sheet.paste(ls, (1200 + 20, 60))
d.text((10, 16), 'HP portrait 390×844: mulai · ketuk peta → layangan · foto', font=F(22), fill=(255, 220, 200))
d.text((1220, 16), 'HP landscape 800×360', font=F(22), fill=(255, 220, 200))
sheet.save(os.path.join(OUT, 'hp.webp'), quality=88)

# occlusion close-ups (desktop frame, 2x nearest)
crops = [('warung', 'di belakang warung', (100, 240, 400, 460)), ('lampu-tengah', 'di belakang lampu', (680, 260, 980, 480)),
         ('pagar-kiri', 'di belakang pagar', (200, 240, 500, 460)), ('semak', 'tertutup semak depan', (100, 500, 400, 720))]
sheet = Image.new('RGB', (4 * 600 + 30, 440 + 60), BG); d = ImageDraw.Draw(sheet)
for i, (n, t, b) in enumerate(crops):
    sheet.paste(shot('desktop-oklusi-' + n).crop(b).resize((600, 440), Image.NEAREST), (i * 610, 60))
    d.text((i * 610 + 10, 16), 'Zila ' + t, font=F(24), fill=(255, 220, 200))
sheet.save(os.path.join(OUT, 'oklusi.webp'), quality=90)

for n in ['desktop-mulai', 'desktop-buih', 'desktop-layangan', 'desktop-foto', 'desktop-warung', 'desktop-jalan-boat',
          'desktop-jalan-ubud', 'desktop-jalan-uluwatu', 'land-mulai', 'port-mulai', 'port-buih', 'port-layangan']:
    shot(n).save(os.path.join(OUT, 'uji-' + n + '.webp'), quality=85)
print('ok')
