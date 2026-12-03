#!/usr/bin/env python3
"""Review images for the Sanur prototype (not loaded by the game).

    python3 tools/sanur/review_sanur.py
Writes docs/art-direction/sanur-poc/{bersih,penggaris,lama-vs-baru,kamar-vs-sanur}.webp
"""
import json, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
A = os.path.join(ROOT, 'assets')
OUT = os.path.join(ROOT, 'docs', 'art-direction', 'sanur-poc')
os.makedirs(OUT, exist_ok=True)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
man = json.load(open(os.path.join(A, 'bali-sanur-poc', 'manifest.json')))
clean = Image.open(os.path.join(A, 'bali-sanur-poc', 'review-clean.webp')).convert('RGBA')


def spr(name, h):
    im = Image.open(os.path.join(A, 'bali', name)).convert('RGBA')
    im = im.crop(im.getbbox())
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


def put(bg, im, x, foot):
    bg.alpha_composite(im, (int(x - im.width / 2), int(foot - im.height)))


clean.convert('RGB').save(os.path.join(OUT, 'bersih.webp'), quality=90)

# ---- ruler: Zila 95 u / Febri 99 u at three depths, same ground line per pair
rul = clean.copy()
d = ImageDraw.Draw(rul, 'RGBA')
z, f = spr('sanur-z-down.webp', 95), spr('sanur-f-down.webp', 99)
for (x, foot) in ((560, 600), (900, 760), (420, 940)):
    put(rul, z, x, foot); put(rul, f, x + 62, foot)
    for (bx, h, c) in ((x - 44, 95, (255, 120, 170)), (x + 108, 99, (130, 190, 255))):
        d.rectangle([bx, foot - h, bx + 5, foot], fill=c + (230,))
    d.line([(x - 60, foot), (x + 124, foot)], fill=(120, 255, 160, 230), width=2)
# walk polygon and solids from the manifest
d.line([tuple(p) for p in man['walk']] + [tuple(man['walk'][0])], fill=(120, 255, 160, 200), width=3)
for s in man['solids']:
    d.rectangle([s['x'], s['y'], s['x'] + s['w'], s['y'] + s['h']], outline=(255, 90, 90, 220), width=2)
for h in man['hotspots']:
    d.ellipse([h['x'] - 8, h['y'] - 8, h['x'] + 8, h['y'] + 8], outline=(255, 220, 120, 255), width=3)
d.rectangle([0, 0, 1536, 40], fill=(20, 10, 20, 210))
d.text((14, 8), 'Penggaris: Zila 95 u (pink) · Febri 99 u (biru) · hijau = area jalan · merah = collision · kuning = hotspot',
       font=F(20), fill=(255, 240, 230))
rul.convert('RGB').save(os.path.join(OUT, 'penggaris.webp'), quality=88)

# ---- old vs new at the same world scale
old = Image.open(os.path.join(A, 'bali', 'sanur.webp')).convert('RGBA').resize((1536, 1024), Image.LANCZOS)
put(old, spr('sanur-z-down.webp', 126), 720, 900); put(old, spr('sanur-f-down.webp', 133), 800, 905)
new = clean.copy(); put(new, z, 740, 760); put(new, f, 802, 762)
W2 = 900; H2 = 600
sheet = Image.new('RGB', (W2 * 2 + 30, H2 + 90), (20, 10, 20)); sd = ImageDraw.Draw(sheet)
sheet.paste(old.convert('RGB').resize((W2, H2), Image.LANCZOS), (0, 60))
sheet.paste(new.convert('RGB').resize((W2, H2), Image.LANCZOS), (W2 + 30, 60))
sd.text((10, 14), 'Sanur lama (Zila 126 u, area jalan 31%)', font=F(24), fill=(255, 220, 200))
sd.text((W2 + 40, 14), 'Sanur prototipe (Zila 95 u / Febri 99 u, area jalan ±55%)', font=F(24), fill=(255, 220, 200))
sheet.save(os.path.join(OUT, 'lama-vs-baru.webp'), quality=88)

# ---- bedroom vs Sanur, same world scale
room = Image.open(os.path.join(A, 'kamar', 'latar-kamar-bersih.webp')).convert('RGBA').resize((1536, 1024), Image.LANCZOS)
zr = Image.open(os.path.join(A, 'bersama', 'zila-klasik-down-1.png')).convert('RGBA'); zr = zr.crop(zr.getbbox())
zr = zr.resize((round(zr.width * 95 / zr.height), 95), Image.LANCZOS)
put(room, zr, 760, 700)
sheet = Image.new('RGB', (W2 * 2 + 30, H2 + 90), (20, 10, 20)); sd = ImageDraw.Draw(sheet)
sheet.paste(room.convert('RGB').resize((W2, H2), Image.LANCZOS), (0, 60))
sheet.paste(new.convert('RGB').resize((W2, H2), Image.LANCZOS), (W2 + 30, 60))
sd.text((10, 14), 'Kamar (patokan) · Zila 95 u', font=F(24), fill=(255, 220, 200))
sd.text((W2 + 40, 14), 'Sanur prototipe · Zila 95 u · skala dunia sama', font=F(24), fill=(255, 220, 200))
sheet.save(os.path.join(OUT, 'kamar-vs-sanur.webp'), quality=88)
print('ok')
