"""Sheets + 2x animations of the sit / lie / stand transitions recorded by test-interactions.cjs (1x crops).
usage: python3 tools/bedroom-v2/interaksi-sheets.py [dir=docs/bedroom-v2/zila-utama/interaksi]
  transisi-duduk-rebah-berdiri.webp   rows desk/bed x original/maroon: standing, sitting down, seated, standing up
  transisi-<desk|bed>-original-anim.webp   the whole transition, every recorded frame at 1x
The per-frame PNGs are working files (git-ignored); frames.json keeps the per-frame metrics."""
import json, os, sys
from PIL import Image, ImageDraw
base = sys.argv[1] if len(sys.argv) > 1 else 'docs/bedroom-v2/zila-utama/interaksi'
rows = []
for seat in ['desk', 'bed']:
    for o in ['original', 'maroon']:
        d = f'{base}/transisi-{seat}-{o}'; m = json.load(open(d + '/frames.json'))['frames']
        st = [i for i, f in enumerate(m) if f['tag'] == 'berdiri'][-1:]
        dn = [i for i, f in enumerate(m) if f['tag'] == 'duduk/rebah']; up = [i for i, f in enumerate(m) if f['tag'] == 'bangun']
        rows.append((f'{seat} {o}', d, st + dn[:26:2] + dn[-1:] + up[:26:2] + up[-1:], m))
sc = .55
W = max(Image.open(r[1] + '/000.png').width for r in rows); H = max(Image.open(r[1] + '/000.png').height for r in rows)
cw, ch = int(W * sc), int(H * sc); cols = max(len(r[2]) for r in rows)
im = Image.new('RGB', (90 + cols * cw, len(rows) * (ch + 14)), (24, 18, 26)); g = ImageDraw.Draw(im)
for r, (lab, d, pick, m) in enumerate(rows):
    y = r * (ch + 14); g.text((4, y + ch // 2), lab, fill=(240, 220, 230))
    for c, i in enumerate(pick):
        f = Image.open(f'{d}/{i:03d}.png').convert('RGB'); f = f.resize((int(f.width * sc), int(f.height * sc)), Image.LANCZOS)
        im.paste(f, (90 + c * cw, y)); g.text((90 + c * cw + 2, y + ch), f"{m[i]['tag'][:6]} {m[i]['pose']}", fill=(200, 180, 200))
im.save(f'{base}/transisi-duduk-rebah-berdiri.webp', quality=88)
for seat in ['desk', 'bed']:
    d = f'{base}/transisi-{seat}-original'; fs = sorted(x for x in os.listdir(d) if x.endswith('.png'))
    fr = [Image.open(f'{d}/{x}').convert('RGB') for x in fs]
    size = fr[0].size; fr = [f if f.size == size else f.resize(size) for f in fr]   # every frame the same box
    fr[0].save(f'{base}/transisi-{seat}-original-anim.webp', save_all=True, append_images=fr[1:], duration=17, loop=0, quality=82)
print('ok', im.size)
