"""Sheets and GIFs from zila-lemari-evidence.cjs (real bedroom renderer, 1 u = 1 px, 60 fps frames).

usage: python3 tools/bedroom-v2/zila-lemari-evidence.py <frames-dir> <out-dir>
  banding-<dir>.webp        row 1 lemari (active), row 2 F1 (inactive alternative): idle, every 3rd walk frame, stop
  banding-<dir>-anim.webp   the two side by side, animated at real speed (every 2nd frame at 33 ms), x2
  outfit-<dir>.webp         every outfit (rows) walking in the room with the wardrobe sprites
  banding-<dir>-2x.webp     nearest x2 copy for reading on a phone (lossy q88 throughout to keep the repo small)
"""
import json, os, sys
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
M = json.load(open(os.path.join(src, 'frames.json')))
W, H, LAB = 110, 120, 12
load = lambda n: [Image.open(os.path.join(src, n, f)).convert('RGB') for f in sorted(os.listdir(os.path.join(src, n)))]
# idle frame, walk frames 4..48 every 3rd, stop frames
PICK = [2] + list(range(6, 52, 3)) + list(range(52, 76, 4))

def sheet(rows, path, big=False):
    lw = 70
    im = Image.new('RGB', (lw + len(PICK) * W, len(rows) * (H + LAB)), (24, 18, 26)); g = ImageDraw.Draw(im)
    for r, (label, name) in enumerate(rows):
        fr, meta = load(name), M['seqs'][name]; y = r * (H + LAB)
        g.text((4, y + H // 2), label, fill=(240, 220, 230))
        for c, i in enumerate(PICK):
            im.paste(fr[i], (lw + c * W, y)); g.text((lw + c * W + 2, y + H), f"{meta[i]['tag'][:4]} {meta[i]['f']}", fill=(200, 180, 200))
    im.save(path, quality=88)
    if big: im.resize((im.width * 2, im.height * 2), Image.NEAREST).save(path.replace('.webp', '-2x.webp'), quality=88)

for d in M['dirs']:
    sheet([('lemari', f'lemari-original-{d}'), ('F1', f'f1-original-{d}')], os.path.join(out, f'banding-{d}.webp'), True)
    sheet([(o, f'lemari-{o}-{d}') for o in M['outfits']], os.path.join(out, f'outfit-{d}.webp'))
    a, b = load(f'lemari-original-{d}'), load(f'f1-original-{d}')
    gif = []
    for i in range(0, min(len(a), len(b)), 2):
        f = Image.new('RGB', (W * 2 + 4, H + LAB), (24, 18, 26)); f.paste(a[i], (0, 0)); f.paste(b[i], (W + 4, 0))
        g = ImageDraw.Draw(f); g.text((4, H), 'lemari', fill=(240, 220, 230)); g.text((W + 8, H), 'F1 (nonaktif)', fill=(240, 220, 230))
        gif.append(f.resize((f.width * 2, f.height * 2), Image.NEAREST))
    gif[0].save(os.path.join(out, f'banding-{d}-anim.webp'), save_all=True, append_images=gif[1:], duration=33, loop=0, quality=85)
    print(d, 'ok')
