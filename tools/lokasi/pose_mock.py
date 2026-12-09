#!/usr/bin/env python3
"""Seated / eating / drinking pose PLACEMENT MOCK for the P1.1 checkpoint (Pink kesayangan = outfit 'original').

Nothing is redrawn: every Zila pixel comes from the approved sprite D atlas (idle frame, down / up rows),
placed at a table the way the bedroom already seats her at the desk (kamar/zila-v2.js SEATS.desk: the
standing frame with the lower body hidden by the chair / desk). The point is to validate seat height,
table height and occlusion at game scale before Codex draws the real seated / eating / drinking frames.
Panels that need art that does not exist yet (side view, arm gestures) are drawn as labelled empty frames,
not as a stand-in sprite.

  python3 tools/lokasi/pose_mock.py   -> docs/lhokseumawe/p1_1/pose-mock.jpg (1x game scale + 3x zoom)
"""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.path.join(ROOT, 'docs/lhokseumawe/p1_1')
m = json.load(open(os.path.join(ROOT, 'assets/karakter/zila/v2-temp/manifest.json')))
AT = Image.open(os.path.join(ROOT, m['outfits']['original']['src'])).convert('RGBA')
FW, FH = m['frame']; PX, PY = m['pivot']; S = 95 / m['figure']; ROWS = {'down': 0, 'left': 1, 'right': 2, 'up': 3}
ITEM = {k: Image.open(os.path.join(ROOT, 'assets/mixue', f)).convert('RGBA') for k, f in [('ochoco', 'o-choco-sundae.webp'), ('twin', 'twin-topping-milk-tea.webp')]}

def font(n):
    f = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    return ImageFont.truetype(f, n) if os.path.exists(f) else ImageFont.load_default()

def frame(d):
    fr = AT.crop((0, ROWS[d] * FH, FW, ROWS[d] * FH + FH))
    return fr.resize((round(FW * S), round(FH * S)), Image.LANCZOS)

def zila(im, x, y, d, clip=None):
    fr = frame(d); dx, dy = round(x - PX * S), round(y + 7 - PY * S)
    if clip is not None: fr = fr.crop((0, 0, fr.width, max(0, clip - dy)))
    im.alpha_composite(fr, (dx, dy))

def box(g, x, y, w, d, h, top, front):
    g.rectangle([x, y + d - h, x + w, y + d], fill=front, outline=(0, 0, 0, 70)); g.rectangle([x, y - h, x + w, y + d - h], fill=top, outline=(0, 0, 0, 60))

TOP, FRONT, SEAT, SEATT = (255, 252, 250), (176, 182, 190), (236, 110, 130), (248, 150, 164)
def panel(kind):
    im = Image.new('RGBA', (240, 230), (244, 226, 220, 255)); g = ImageDraw.Draw(im, 'RGBA')
    for yy in range(0, 230, 48):
        for xx in range(0, 240, 48): g.rectangle([xx, yy, xx + 47, yy + 47], fill=(244, 226, 220) if (xx // 48 + yy // 48) % 2 == 0 else (236, 214, 210))
    tx, ty, tw, td = 65, 120, 110, 70                     # table footprint (same as the layout blockouts: 36 u high)
    if kind == 'stand':
        zila(im, 120, 190, 'down'); return im
    if kind in ('down', 'down-low'):
        feet, th = (ty - 24, 36) if kind == 'down' else (ty + 14, 36)   # on the chair / knees under the table
        box(g, tx + 36, feet - 34, 38, 24, 52, SEATT, SEAT)          # chair back behind her (north side)
        zila(im, 120, feet, 'down')
        g = ImageDraw.Draw(im, 'RGBA'); box(g, tx, ty, tw, td, th, TOP, FRONT)
        return im
    if kind in ('up', 'eat', 'drink'):
        box(g, tx, ty - 40, tw, td, 36, TOP, FRONT)         # table north of her
        if kind != 'up':
            it = ITEM['ochoco' if kind == 'eat' else 'twin'].resize((34, 34), Image.LANCZOS); im.alpha_composite(it, (kind == 'eat' and 128 or 80, ty - 76 + 8))
        zila(im, 120, ty + 52, 'up')
        g = ImageDraw.Draw(im, 'RGBA'); box(g, tx + 33, ty + 40, 44, 30, 40, SEATT, SEAT)   # chair back hides her hips / legs
        return im
    # side view: needs new art -> empty dashed frame, no stand-in sprite
    box(g, tx, ty, tw, td, 36, TOP, FRONT)
    for i in range(0, 120, 10): g.line([40 + i, 60, 45 + i, 60], fill=(140, 60, 90), width=2); g.line([40 + i, 165, 45 + i, 165], fill=(140, 60, 90), width=2)
    g.text((120, 112), 'samping\nPERLU ART BARU', fill=(140, 60, 90), font=font(13), anchor='mm', align='center')
    return im

CAPS = [('stand', 'Berdiri (referensi 95 u)'), ('down', 'Hadap kamera, frame berdiri:\nkaki berdiri terlihat ✗'), ('down-low', 'Hadap kamera, frame berdiri:\nbadan tenggelam ✗'),
        ('up', 'Membelakangi, teknik kamar:\nkursi menutup pinggul ✓'), ('eat', 'Makan, membelakangi ✓\ngestur = art baru'), ('drink', 'Minum, membelakangi ✓\ngestur = art baru'),
        ('side', 'Duduk samping kiri/kanan\nbelum ada art')]
if __name__ == '__main__':
    P = [panel(k) for k, _ in CAPS]; n = len(P)
    sheet = Image.new('RGB', (n * 250 + 10, 230 * 4 + 150), (24, 12, 28)); g = ImageDraw.Draw(sheet)
    g.text((12, 14), 'MOCK PENEMPATAN pose Zila — Pink kesayangan, frame sprite D yang sudah disetujui (tidak digambar ulang). Atas 1× skala game, bawah 3×. Meja default 36 u.', fill=(255, 220, 232), font=font(16))
    for i, ((k, cap), p) in enumerate(zip(CAPS, P)):
        x = 10 + i * 250
        sheet.paste(p.convert('RGB'), (x, 50))
        g.multiline_text((x + 120, 290), cap, fill=(255, 200, 228), font=font(12), anchor='ma', align='center')
        z = p.crop((80, 20, 160, 180)).resize((240, 480), Image.LANCZOS)
        sheet.paste(z.convert('RGB'), (x, 340))
    sheet.save(os.path.join(OUT, 'pose-mock.jpg'), quality=88)
    print('ok', sheet.size)
