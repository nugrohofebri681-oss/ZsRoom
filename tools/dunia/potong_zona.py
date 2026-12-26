#!/usr/bin/env python3
"""Zone art builder (Sprint 2, issue #170; docs/sprint2/KONTRAK_ZONA_WAVE1.md §0).

Same method as Mixue R2: ONE whole painting of the zone is the visual truth; the pieces that must cover Zila when she
walks behind them (cliff tops, roofs, statue podium, trees, railings) are cut from that same painting as per-pixel
alpha layers. Nothing is assembled from loose stickers at runtime.

Codex delivers, per zone, in art/dunia/<zona>/ (masters lossless in arsip/master-seni):
  latar.png            the whole zone, exactly world.w x world.h px (1 u = 1 px), 3/4 view like Bedroom V2 / Mixue
  oklusi/<id>.png      same canvas size, transparent except the pixels of ONE occluder (copied from latar.png)
  atas/<id>.png        optional, same canvas size: always above every actor (canopy, cables)
  seni.json            {"zona": "bali-gwk", "oklusi": {"<id>": <base y>}, "sumber": "...", "catatan": "..."}
                       base y = the ground line of that occluder: Zila / NPCs whose feet are above it (y < base) are
                       drawn behind it, below it in front (the prop footprint front edge in dunia/data/zona-wave1.js)

This tool writes assets/dunia/<zona>/:
  tanah-<c>-<r>.webp   1024 px chunks of latar (lazy loaded / released by kota/zlok.js)
  oklusi.webp          every occluder cropped to its alpha bbox, packed in one atlas
  atas.webp            idem for 'atas' (if any)
and (re)writes dunia/data/seni-zona.js with the zone entry {status:'review', approved:false, tiles, occ, atas} that
dunia/dunia.js reads. approved stays false: only the owner changes it, by hand.

  python3 tools/dunia/potong_zona.py art/dunia/bali-gwk [--keluar assets/dunia] [--q 92] [--cek]
--cek checks only (canvas size, alpha present, layer pixels equal latar pixels, base inside the world) and writes
nothing. Exit 1 on any failure.
"""
import argparse, json, os, re, sys
from PIL import Image, ImageChops

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TILE = 1024


def zona_dunia(zona):
    """world size of a zone from dunia/data/zona-wave1/2/3.js (the contract is the data)"""
    src = ''.join(open(os.path.join(ROOT, 'dunia/data', f), encoding='utf8').read() for f in ('zona-wave1.js', 'zona-wave2.js', 'zona-wave3.js', 'zona-wave4.js'))
    m = re.search(r"'%s':\s*\{\s*world:\s*\{\s*w:\s*(\d+),\s*h:\s*(\d+)" % re.escape(zona), src)
    if not m: sys.exit('zona tidak ada di zona-wave1/2/3.js: ' + zona)
    return int(m.group(1)), int(m.group(2))


def pack(items):
    """shelf packing of (id, img) into one atlas; returns atlas, {id: (sx, sy)}"""
    items = sorted(items, key=lambda t: -t[1].height)
    width = max(2048, max((i.width for _, i in items), default=1))
    x = y = shelf = 0; pos = {}
    for k, im in items:
        if x + im.width > width: x, y, shelf = 0, y + shelf + 2, 0
        pos[k] = (x, y); x += im.width + 2; shelf = max(shelf, im.height)
    atlas = Image.new('RGBA', (width, max(1, y + shelf)), (0, 0, 0, 0))
    for k, im in items: atlas.paste(im, pos[k])
    return atlas, pos


def lapisan(folder, latar, w, h, salah, cek_piksel=True):
    out = []
    if not os.path.isdir(folder): return out
    for f in sorted(os.listdir(folder)):
        if not f.endswith('.png'): continue
        k = f[:-4]; im = Image.open(os.path.join(folder, f)).convert('RGBA')
        if im.size != (w, h): salah.append('%s: kanvas %sx%s, harus %sx%s' % (f, im.width, im.height, w, h)); continue
        bb = im.getchannel('A').getbbox()
        if not bb: salah.append(f + ': kosong (tanpa alpha)'); continue
        if cek_piksel:   # the occluder must be the painting's own pixels (no repaint, no shift)
            a = im.getchannel('A').crop(bb).point(lambda v: 255 if v > 200 else 0)
            d = ImageChops.difference(im.crop(bb).convert('RGB'), latar.crop(bb).convert('RGB')).convert('L')
            beda = ImageChops.multiply(d.point(lambda v: 255 if v > 24 else 0), a)
            n = sum(beda.histogram()[1:]); tot = max(1, sum(a.histogram()[1:]))
            if n / tot > 0.02: salah.append('%s: %.1f%% piksel tidak sama dengan latar (harus dipotong dari lukisan yang sama)' % (f, 100 * n / tot))
        out.append((k, im.crop(bb), bb))
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--keluar', default='assets/dunia')
    ap.add_argument('--q', type=int, default=92); ap.add_argument('--cek', action='store_true')
    ap.add_argument('--data', default='dunia/data/seni-zona.js'); ap.add_argument('--url', default=None)
    a = ap.parse_args()
    meta = json.load(open(os.path.join(a.dir, 'seni.json'), encoding='utf8'))
    zona = meta['zona']; w, h = zona_dunia(zona); salah = []
    latar = Image.open(os.path.join(a.dir, 'latar.png')).convert('RGBA')
    if latar.size != (w, h): salah.append('latar.png %sx%s, dunia zona %sx%s (1 u = 1 px)' % (latar.width, latar.height, w, h))
    occ = lapisan(os.path.join(a.dir, 'oklusi'), latar, w, h, salah)
    atas = lapisan(os.path.join(a.dir, 'atas'), latar, w, h, salah, cek_piksel=False)
    base = meta.get('oklusi', {})
    for k, _, bb in occ:
        if k not in base: salah.append('oklusi/%s.png tanpa base di seni.json' % k)
        elif not (0 < base[k] <= h): salah.append('base %s di luar dunia' % k)
    for k in base:
        if k not in [o[0] for o in occ]: salah.append('seni.json menyebut oklusi %s, file tidak ada' % k)
    print('%s: latar %sx%s, %d oklusi, %d atas' % (zona, latar.width, latar.height, len(occ), len(atas)))
    if salah:
        print('GAGAL\n  ' + '\n  '.join(salah)); sys.exit(1)
    if a.cek: print('cek OK'); return
    out = os.path.join(ROOT, a.keluar, zona); os.makedirs(out, exist_ok=True)
    url = (a.url or (a.keluar.rstrip('/') + '/' + zona)).rstrip('/') + '/'
    tiles = []
    for r in range(0, h, TILE):
        for c in range(0, w, TILE):
            tw, th = min(TILE, w - c), min(TILE, h - r); n = 'tanah-%d-%d.webp' % (c // TILE, r // TILE)
            latar.crop((c, r, c + tw, r + th)).convert('RGB').save(os.path.join(out, n), 'WEBP', quality=a.q, method=6)
            tiles.append({'src': url + n, 'x': c, 'y': r, 'w': tw, 'h': th})
    entry = {'status': 'review', 'approved': False, 'world': [w, h], 'tiles': tiles, 'occ': [], 'atas': [],
             'sumber': meta.get('sumber', ''), 'catatan': meta.get('catatan', '')}
    if occ:
        at, pos = pack([(k, im) for k, im, _ in occ]); at.save(os.path.join(out, 'oklusi.webp'), 'WEBP', quality=a.q, method=6)
        entry['oklusiSrc'] = url + 'oklusi.webp'
        entry['occ'] = [[k, base[k], bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1], pos[k][0], pos[k][1]] for k, _, bb in occ]
    if atas:
        at, pos = pack([(k, im) for k, im, _ in atas]); at.save(os.path.join(out, 'atas.webp'), 'WEBP', quality=a.q, method=6)
        entry['atasSrc'] = url + 'atas.webp'
        entry['atas'] = [[k, bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1], pos[k][0], pos[k][1]] for k, _, bb in atas]
    # merge into the generated data file (other zones untouched; an existing approved flag is preserved as it is)
    data = os.path.join(ROOT, a.data); cur = {}
    if os.path.exists(data):
        m = re.search(r'ZDUNIA_SENI = (\{.*\});', open(data, encoding='utf8').read(), re.S)
        if m: cur = json.loads(m.group(1))
    if zona in cur and cur[zona].get('approved') is True: entry['approved'] = True; entry['status'] = cur[zona].get('status', 'review')
    cur[zona] = entry
    with open(data, 'w', encoding='utf8') as f:
        f.write('/* GENERATED by tools/dunia/potong_zona.py - zone art (issue #170). approved is changed by the owner only. */\n')
        f.write('const ZDUNIA_SENI = ' + json.dumps(cur, ensure_ascii=False, indent=1) + ';\n')
    kb = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) // 1024
    print('tulis %s: %d tile, oklusi %d, atas %d, %d KB; %s' % (os.path.relpath(out, ROOT), len(tiles), len(occ), len(atas), kb, a.data))


if __name__ == '__main__':
    main()
