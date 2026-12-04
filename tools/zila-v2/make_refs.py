"""Reference sheets for the Codex Zila V2 brief (docs/bedroom-v2/CODEX_BRIEF_ZILA_V2_FOUNDATION.md).

Every crop of the original bedroom art is scaled to the character canvas density
(246 px figure = 95 world units -> 2.5895 px per room pixel), so Codex can paint over it at
1:1 against the 224x272 runtime frame. The temporary normalised Zila (v2-temp) is placed at
true scale only to show size; it is NOT a style reference.
Run: python3 tools/zila-v2/make_refs.py
"""
from PIL import Image, ImageDraw
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
OUT = os.path.join(ROOT, 'docs/bedroom-v2/ref')
os.makedirs(OUT, exist_ok=True)
room = Image.open(os.path.join(ROOT, 'assets/kamar/latar-kamar.webp')).convert('RGBA')
clean = Image.open(os.path.join(ROOT, 'assets/kamar/latar-kamar-bersih.webp')).convert('RGBA')
man = json.load(open(os.path.join(ROOT, 'assets/karakter/zila/v2-temp/manifest.json')))
FW, FH = man['frame']; PX, PY = man['pivot']; FIG = man['figure']; K = FIG / 95.0; FEET = 7
temp = Image.open(os.path.join(ROOT, 'assets/karakter/zila/v2-temp/original.webp')).convert('RGBA')

def crop(src, cx, cy, w_units, h_units):
    box = (int(cx - w_units / 2), int(cy - h_units / 2), int(cx + w_units / 2), int(cy + h_units / 2))
    c = src.crop(box).resize((int((box[2] - box[0]) * K), int((box[3] - box[1]) * K)), Image.LANCZOS)
    return c, box

def frame_box(d, box, wx, wy, label, col=(43, 179, 106, 255)):
    """draw the 224x272 frame whose pivot sits on world point (wx, wy+FEET)"""
    px = (wx - box[0]) * K; py = (wy + FEET - box[1]) * K
    x0, y0 = px - PX, py - PY
    d.rectangle([x0, y0, x0 + FW - 1, y0 + FH - 1], outline=col, width=2)
    d.line([px - 10, py, px + 10, py], fill=(255, 60, 90, 255), width=2)
    d.line([px, py - 10, px, py + 10], fill=(255, 60, 90, 255), width=2)
    d.text((x0 + 4, y0 + 4), label, fill=col)
    return x0, y0

# 1. scale in room: temp Zila (4 dirs, idle) standing on the rug, frame boxes drawn
c, box = crop(room, 760, 540, 420, 220)
d = ImageDraw.Draw(c)
for i, (dirn, row) in enumerate([('down', 0), ('left', 1), ('right', 2), ('up', 3)]):
    wx, wy = 640 + i * 80, 560
    x0, y0 = frame_box(d, box, wx, wy, dirn)
    c.alpha_composite(temp.crop((0, row * FH, FW, (row + 1) * FH)), (int(x0), int(y0)))
c.save(os.path.join(OUT, 'skala-di-kamar.png'))

# 2. desk seat: chair back seen from behind; Zila sits facing 'up' (back view)
c, box = crop(clean, 422, 660, 200, 200)
frame_box(ImageDraw.Draw(c), box, 418, 680, 'sit desk: pivot = (418,687) world')
c.save(os.path.join(OUT, 'kursi-meja.png'))

# 3. bed: head on the left pillow, body under the blanket
c, box = crop(clean, 350, 360, 240, 200)
d = ImageDraw.Draw(c)
frame_box(d, box, 312, 318, 'lie bed: head-pillow anchor (312,325) world')
c.save(os.path.join(OUT, 'kasur.png'))

# 4. full room with the interactive object boxes the brief refers to
print('wrote', sorted(os.listdir(OUT)))
