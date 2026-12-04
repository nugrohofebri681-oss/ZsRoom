"""Reference crops for the Codex scene brief (docs/bedroom-v2/CODEX_BRIEF_AKTIVITAS.md).
Each crop of the original bedroom art is upscaled to 1600 px on its long side, with the
hotspot boxes the game uses today (same numbers as kamar/scenes.js, in room pixels).
Run: python3 tools/bedroom-v2/scene_refs.py
"""
from PIL import Image, ImageDraw
import os
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
bg = Image.open(os.path.join(ROOT, 'assets/kamar/latar-kamar-bersih.webp')).convert('RGB')
OUT = os.path.join(ROOT, 'docs/bedroom-v2/ref'); os.makedirs(OUT, exist_ok=True)
SCENES = {
  'bed': ((228, 185, 312, 320), {'pillow': (270, 222, 90, 50), 'heart': (348, 258, 58, 32), 'teddy': (342, 290, 40, 38), 'blanket': (256, 332, 200, 120), 'lamp': (458, 196, 52, 72)}),
  'window': ((520, 25, 420, 240), {'sky': (618, 62, 196, 120), 'curtainL': (528, 55, 82, 190), 'curtainR': (818, 55, 90, 190), 'plant': (583, 165, 50, 58), 'figure': (668, 182, 50, 44)}),
  'bookshelf': ((205, 445, 150, 250), {'comic': (231, 512, 50, 54), 'novel': (231, 570, 50, 56), 'plush': (282, 512, 52, 54), 'box': (282, 570, 52, 56), 'plant': (232, 448, 96, 54)}),
  'table': ((940, 690, 150, 125), {'candle': (1042, 708, 28, 56), 'book': (972, 744, 32, 34), 'plant': (978, 696, 50, 52)}),
  'photowall': ((905, 60, 105, 230), {'p1': (918, 74, 34, 44), 'p2': (953, 74, 36, 46), 'p3': (918, 120, 34, 46), 'p4': (953, 122, 38, 46), 'p5': (930, 168, 56, 38), 'neon': (920, 226, 80, 42)}),
}
for sid, ((sx, sy, sw, sh), hots) in SCENES.items():
    k = 1600 / max(sw, sh)
    im = bg.crop((sx, sy, sx + sw, sy + sh)).resize((round(sw * k), round(sh * k)), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    for hid, (x, y, w, h) in hots.items():
        box = [(x - sx) * k, (y - sy) * k, (x - sx + w) * k, (y - sy + h) * k]
        d.rectangle(box, outline=(43, 230, 120), width=4)
        d.rectangle([box[0], box[1], box[0] + 12 * len(hid) + 16, box[1] + 26], fill=(20, 40, 25))
        d.text((box[0] + 6, box[1] + 6), hid, fill=(140, 255, 180))
    im.save(os.path.join(OUT, f'adegan-{sid}.webp'), quality=85)
    print(sid, im.size, 'aspect', round(sw / sh, 3))
