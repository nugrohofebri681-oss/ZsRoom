#!/usr/bin/env python3
"""Compose the P1 neutral A/B sheet from portrait_ab_evidence.cjs output.
   python3 tools/p1/portrait_ab_sheet.py <dir> [f1-turnaround-down.png]"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]; geo = json.load(open(os.path.join(d, 'geometry.json')))
def font(s):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, s)
    return ImageFont.load_default()
F, f2 = font(15), font(12)
BG, INK = (246, 237, 230), (42, 29, 39)
dlg = {(g['view'], g['v']): Image.open(os.path.join(d, f"{g['view']}-{g['v']}.png")).convert('RGB') for g in geo}
lay = {(g['view'], g['v']): Image.open(os.path.join(d, f"{g['view']}-{g['v']}-layar.png")).convert('RGB') for g in geo}
# portrait slot at real size (from the full screenshot), then x4 nearest so the pixels can be judged
def slot(view, v, k=4):
    g = next(x for x in geo if x['view'] == view and x['v'] == v); x, y, w, h = g['port']
    return lay[(view, v)].crop((x, y, x + w, y + h)), lay[(view, v)].crop((x, y, x + w, y + h)).resize((w * k, h * k), Image.NEAREST)
W = max(dlg[('desktop', 'A')].width * 2 + 60, 1200)
rows = []
def label(img, t):
    c = Image.new('RGB', (img.width, img.height + 22), BG); c.paste(img, (0, 22)); ImageDraw.Draw(c).text((2, 3), t, font=f2, fill=INK); return c
rows.append(('Bilah dialog desktop 1280×800 · potret 96 px (ukuran asli)', [label(dlg[('desktop', v)], v) for v in 'AB']))
rows.append(('Bilah dialog ponsel 390×844 · potret 64 px (ukuran asli, emulasi; belum di HP fisik)', [label(dlg[('mobile', v)], v) for v in 'AB']))
real = [label(slot(vw, v)[0], f'{v} {sz}') for vw, sz in (('desktop', '96'), ('mobile', '64')) for v in 'AB']
rows.append(('Slot potret, 1:1', real))
big = [label(slot(vw, v)[1], f'{v} {sz} px ×4') for vw, sz in (('desktop', '96'), ('mobile', '64')) for v in 'AB']
rows.append(('Slot potret diperbesar ×4 (nearest, piksel tampilan sebenarnya)', big))
if len(sys.argv) > 2:
    t = Image.open(sys.argv[2]).convert('RGBA'); bb = t.getbbox(); h = t.crop((bb[0], bb[1], bb[2], bb[1] + int((bb[3] - bb[1]) * .42)))
    h = h.resize((int(h.width * 330 / h.height), 330), Image.LANCZOS); bgc = Image.new('RGB', h.size, BG); bgc.paste(h, (0, 0), h)
    rows.append(('Acuan identitas: kepala master turnaround F1 (bedroom-v2-f1/master/turnaround-down.png)', [bgc]))
    # eyes close-up: F1 front view vs the two masters (3/4 view), same eye height on screen
    root = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'submissions', 'p1-portrait', 'zila')
    ey = [label(Image.alpha_composite(Image.new('RGBA', (340, 120), BG + (255,)), t.crop((280, 380, 620, 500))).convert('RGB').resize((510, 180), Image.NEAREST), 'F1 (depan)')]
    for v, f in (('A', 'netral.png'), ('B', os.path.join('r2', 'netral.png'))):
        m = Image.open(os.path.join(root, f)).convert('RGBA').crop((200, 180, 400, 275))
        ey.append(label(Image.alpha_composite(Image.new('RGBA', m.size, BG + (255,)), m).convert('RGB').resize((379, 180), Image.LANCZOS), f'{v} (master 512, 3/4)'))
    rows.append(('Mata, dekat: F1 vs A vs B', ey))
H = sum(32 + max(i.height for i in r) + 14 for _, r in rows) + 40
S = Image.new('RGB', (W, H), BG); g = ImageDraw.Draw(S)
g.text((16, 10), 'P1 Zila netral · A (awal, 39e8f57) vs B (R2, 4ea5935) di ZDialog asli · keduanya belum disetujui', font=F, fill=INK)
y = 40
for t, ims in rows:
    g.text((16, y), t, font=f2, fill=(109, 90, 102)); y += 22; x = 16
    for im in ims:
        if x + im.width > W - 8: x = 16; y += im.height + 8
        S.paste(im, (x, y)); x += im.width + 20
    y += max(i.height for i in ims) + 24
S = S.crop((0, 0, W, y)); S.save(os.path.join(d, 'netral-ab.webp'), quality=92); print('sheet', S.size)
# keep the full-screen captures as WebP (smaller), the dialog crops as PNG
for g_ in geo:
    f = os.path.join(d, f"{g_['view']}-{g_['v']}-layar.png")
    Image.open(f).convert('RGB').save(f[:-4] + '.webp', quality=88); os.remove(f)
