#!/usr/bin/env python3
"""P1.1c — review sheets for a painted Mixue concept against layout A2 (run after Codex delivers).

  python3 tools/lokasi/review_konsep.py art/submissions/mixue-hd/konsep-A2.webp [--out docs/lhokseumawe/p1_1/review]

Writes:
  blockout-vs-konsep.jpg   blockout A2 | concept side by side (same scale)
  konsep-navigasi.jpg      concept with the A2 walk floor, solids, interaction spots and occlusion base lines on top
  oklusi-25.jpg            contact sheet of the 25 planned occlusion cut-outs, each with its base line, for the
                           "can it be cut cleanly" audit (edge, overlap with neighbours, floor contrast)
  review-konsep.json       size check + per cut-out edge contrast at the base line (low = object blends into floor)
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageStat

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
P11 = os.path.join(ROOT, 'docs/lhokseumawe/p1_1')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f = lambda s: ImageFont.truetype(FONT, s)

def main():
    src = sys.argv[1]
    out = os.path.join(ROOT, sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else os.path.join(P11, 'review')
    os.makedirs(out, exist_ok=True)
    L = json.load(open(os.path.join(P11, 'layout-kandidat.json')))['A2']
    im = Image.open(src).convert('RGB'); size = im.size
    rep = {'src': src, 'size': list(size), 'sizeOk': size == (1536, 1024)}
    if not rep['sizeOk']: im = im.resize((1536, 1024), Image.LANCZOS)
    blk = Image.open(os.path.join(P11, 'latar-preview-A2.jpg')).convert('RGB')

    # 1. side by side
    sb = Image.new('RGB', (1546, 552), (20, 12, 20)); sb.paste(blk.resize((768, 512)), (0, 40)); sb.paste(im.resize((768, 512)), (778, 40))
    g = ImageDraw.Draw(sb); g.text((10, 10), 'BLOCKOUT A2 (disetujui)', fill=(255, 220, 232), font=f(20)); g.text((788, 10), 'KONSEP LUKIS (Codex)', fill=(255, 220, 232), font=f(20))
    sb.save(os.path.join(out, 'blockout-vs-konsep.jpg'), quality=88)

    # 2. navigation overlay on the concept
    nv = im.copy(); g = ImageDraw.Draw(nv, 'RGBA')
    l, t, r, b = L['walk']; g.rectangle([l, t, r, b], outline=(60, 200, 120, 255), width=3)
    for x, y, w, h in L['openings']: g.rectangle([x, y, x + w, y + h], fill=(60, 200, 120, 60))
    for x, y, w, h in L['solids']: g.rectangle([x, y, x + w, y + h], fill=(230, 50, 60, 70), outline=(230, 50, 60, 220), width=2)
    for o in L['occ']: x, y, w, h = o['rect']; g.line([x, o['base'], x + w, o['base']], fill=(80, 120, 255, 230), width=2)
    for i, s in enumerate(L['spots'], 1):
        x, y, w, h = s['rect']; g.rectangle([x, y, x + w, y + h], outline=(255, 110, 200, 255), width=3)
        g.ellipse([x + w / 2 - 13, y + h / 2 - 13, x + w / 2 + 13, y + h / 2 + 13], fill=(255, 110, 200, 235)); g.text((x + w / 2, y + h / 2), str(i), fill=(40, 0, 30), font=f(15), anchor='mm')
    nv.save(os.path.join(out, 'konsep-navigasi.jpg'), quality=88)

    # 3. occlusion cut-out sheet + edge contrast at the base line
    cells, cw, ch = [], 230, 250; occ = []
    for i, o in enumerate(L['occ'], 1):
        x, y, w, h = [round(v) for v in o['rect']]; pad = 16
        box = (max(0, x - pad), max(0, y - pad), min(1536, x + w + pad), min(1024, o['base'] + 24))
        c = im.crop(box); k = min((cw - 10) / c.width, (ch - 40) / c.height, 3)
        c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.NEAREST)
        cell = Image.new('RGB', (cw, ch), (28, 18, 30)); cell.paste(c, ((cw - c.width) // 2, 30)); cg = ImageDraw.Draw(cell)
        by = 30 + round((o['base'] - box[1]) * k); cg.line([(cw - c.width) // 2, by, (cw + c.width) // 2, by], fill=(255, 60, 90), width=2)
        cg.rectangle([(cw - c.width) // 2 + round((x - box[0]) * k), 30 + round((y - box[1]) * k), (cw - c.width) // 2 + round((x + w - box[0]) * k), 30 + round((y + h - box[1]) * k)], outline=(90, 130, 255), width=1)
        above = ImageStat.Stat(im.crop((x, max(0, o['base'] - 6), x + w, o['base']))).mean
        below = ImageStat.Stat(im.crop((x, o['base'] + 2, x + w, min(1024, o['base'] + 8)))).mean
        contrast = round(sum(abs(a - b) for a, b in zip(above, below)) / 3, 1)
        occ.append({'n': i, 'base': o['base'], 'rect': o['rect'], 'edgeContrast': contrast})
        cg.text((6, 6), f'{i}{" " + o["part"] if o.get("part") else ""}  base {o["base"]}  kontras {contrast}', fill=(255, 220, 232), font=f(13))
        cells.append(cell)
    cols = 5; sheet = Image.new('RGB', (cols * cw, -(-len(cells) // cols) * ch), (20, 12, 20))
    for i, c in enumerate(cells): sheet.paste(c, ((i % cols) * cw, (i // cols) * ch))
    sheet.save(os.path.join(out, 'oklusi-25.jpg'), quality=88)
    rep['occ'] = occ; rep['lowContrast'] = [o['n'] for o in occ if o['edgeContrast'] < 8]
    json.dump(rep, open(os.path.join(out, 'review-konsep.json'), 'w'), indent=1)
    print(json.dumps({k: rep[k] for k in ('size', 'sizeOk', 'lowContrast')}))

if __name__ == '__main__':
    main()
