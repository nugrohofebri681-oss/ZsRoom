"""Strips and GIFs from f1_room_evidence.cjs frames (real bedroom renderer, 1 u = 1 px).

usage: python3 tools/zila-v2/f1_room_evidence.py <frames-dir> <out-dir>
Per sequence: <name>.gif (1x, 60 fps frames played at 30 fps = half speed, every frame kept so nothing is hidden),
<name>-2x.gif (nearest x2 of the same frames, for reading on a screen), <name>.png (strip: every 2nd frame of the
interesting part at 1x, a row per 16 frames, phase tag and sheet column under each frame) and <name>-2x.png.
"""
import json, os, sys
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(src, 'meta.json')))
for s in meta['seqs']:
    d = os.path.join(src, s['name']); fs = sorted(os.listdir(d))
    ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in fs]
    ims[0].save(os.path.join(out, s['name'] + '.gif'), save_all=True, append_images=ims[1:], duration=33, loop=0)
    big = [im.resize((300, 300), Image.NEAREST) for im in ims]
    big[0].save(os.path.join(out, s['name'] + '-2x.gif'), save_all=True, append_images=big[1:], duration=33, loop=0)
    # strip: from the last idle frame to the end of the stop, every 2nd frame
    fr = s['frames']; i0 = max(0, next(i for i, f in enumerate(fr) if f['tag'] != 'idle') - 1)
    if s['b']:   # turns: around the turn
        t = next(i for i, f in enumerate(fr) if f['tag'] == 'belok'); idx = list(range(max(0, t - 12), min(len(fr), t + 30), 2))
    else:
        idx = list(range(i0, len(fr), 2))
    per = 16; rows = (len(idx) + per - 1) // per; W, H = 120, 150
    sheet = Image.new('RGB', (per * W, rows * (H + 12)), (24, 18, 26)); g = ImageDraw.Draw(sheet)
    for j, i in enumerate(idx):
        x, y = (j % per) * W, (j // per) * (H + 12)
        sheet.paste(ims[i].crop((15, 0, 135, 150)), (x, y))
        f = fr[i]; g.text((x + 2, y + H), f"{i} {f['tag'][:5]} {f['dir'][0]}{f['col']}", fill=(240, 220, 230))
    sheet.save(os.path.join(out, s['name'] + '.png'))
    sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(os.path.join(out, s['name'] + '-2x.png'))
    print(s['name'], len(ims), 'frames, strip', len(idx))
