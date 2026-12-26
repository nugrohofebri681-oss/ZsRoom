#!/usr/bin/env python3
"""Sprint 3 style audit: how far a zone's art sits from the golden reference (Bedroom V2 room art).

The room (assets/kamar/latar-kamar-bersih.webp) and the zones share one camera scale (1 u = 1 px, Zila 95 u tall,
window 1536x1024), so the numbers compare like with like. These are INDICATORS for the review, not a gate:
the owner decides the style by eye.

  python3 tools/dunia/audit_gaya.py --semua                       # all installed zones (from dunia/data/seni-zona.js)
  python3 tools/dunia/audit_gaya.py bali-kuta bali-ubud            # some zones
  python3 tools/dunia/audit_gaya.py --gambar pilot.png [--wilayah x,y,w,h] [--nama pilot-kuta]   # a pilot sector
  ... --json out.json                                              # also write the numbers

Indicators (per image, luma differences between neighbouring pixels):
  garisGelap   share of pixels that are a dark contour (much darker than their 5x5 surroundings and dark overall);
               the room draws a 1-2 px dark outline around every object, painterly art barely has one
  datar        share of neighbour pairs with the same luma: flat colour fields (cel shading) vs continuous gradients
  warna95      colours (5 bit per channel) needed to cover 95% of the pixels: palette discipline
  saturasi     mean HSV saturation; kontrasL: luma standard deviation
  rasio*       zone value / room value; 1.0 = like the room
  tekstur_lantai(img, rects): median luma std in 64x64 windows inside walkable rects: how busy the ground under Zila
               is (room carpet ~11, room planks ~16, see KAMAR_LANTAI); used by tinjau_pilot / paket_pilot
"""
import argparse, json, os, re, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KAMAR = 'assets/kamar/latar-kamar-bersih.webp'
KAMAR_DALAM = (200, 20, 1330, 870)          # the room itself, without the HUD panels painted around it


KAMAR_LANTAI = [[600, 450, 420, 220], [1080, 420, 120, 300], [520, 700, 140, 120]]   # carpet + planks in the room image


def tekstur_lantai(im, rects, n=400, s=64):
    L = np.asarray(im.convert('L')).astype(float); rng = np.random.default_rng(1); v = []
    rects = [r for r in rects if r[2] >= s and r[3] >= s]
    for _ in range(n * 20):
        if not rects or len(v) >= n: break
        r = rects[rng.integers(len(rects))]; x = int(rng.integers(r[0], r[0] + r[2] - s + 1)); y = int(rng.integers(r[1], r[1] + r[3] - s + 1))
        if 0 <= x and 0 <= y and y + s <= L.shape[0] and x + s <= L.shape[1]: v.append(L[y:y + s, x:x + s].std())
    return round(float(np.median(v)), 1) if v else None


def mikrotekstur(im, rects, blur=1.2, s=32, polos=3.0):
    """Fine surface grain (Sprint 3 pilot review). Luma minus a 1.2 px Gaussian blur; std per 32 px window inside rects.
    Returns {'median': median window std, 'porsiPolos': share of windows below 3.0 (flat fills, the 'flat cartoon' risk)}.
    Bedroom V2 carpet/planks: median ~7.3, porsiPolos 0. An indicator, not a gate."""
    from PIL import ImageFilter
    g = im.convert('L'); D = np.asarray(g).astype(float) - np.asarray(g.filter(ImageFilter.GaussianBlur(blur))).astype(float); v = []
    for x, y, w, h in rects:
        for yy in range(max(0, y), min(D.shape[0], y + h) - s + 1, s):
            for xx in range(max(0, x), min(D.shape[1], x + w) - s + 1, s): v.append(D[yy:yy + s, xx:xx + s].std())
    if not v: return None
    v = np.array(v); return {'median': round(float(np.median(v)), 2), 'porsiPolos': round(float((v < polos).mean()), 2)}


def metrik(im):
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    L = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    d = np.concatenate([np.abs(np.diff(L, axis=1)).ravel(), np.abs(np.diff(L, axis=0)).ravel()])
    q = a // 8
    _, c = np.unique(q[..., 0] * 1024 + q[..., 1] * 32 + q[..., 2], return_counts=True)
    c = np.sort(c)[::-1]
    n95 = int(np.searchsorted(np.cumsum(c) / c.sum(), 0.95)) + 1
    m = np.asarray(Image.fromarray(L.clip(0, 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(2))).astype(float)
    hsv = np.asarray(im.convert('RGB').convert('HSV')).astype(float)
    return {'garisGelap': round(float(((L < m * 0.6) & (L < 90)).mean()), 4),
            'datar': round(float((d < 1).mean()), 3),
            'tepiKeras': round(float((d >= 40).mean()), 4),
            'warna95': n95,
            'saturasi': round(float(hsv[..., 1].mean() / 255), 3),
            'kontrasL': round(float(L.std()), 1)}


def seni_zona():
    s = open(os.path.join(ROOT, 'dunia/data/seni-zona.js'), encoding='utf8').read()
    s = s[s.index('{'):s.rindex('}') + 1]
    return json.loads(s)


def gambar_zona(z, info):
    w, h = info['world']
    out = Image.new('RGB', (w, h))
    for t in info['tiles']:
        out.paste(Image.open(os.path.join(ROOT, t['src'])).convert('RGB'), (t['x'], t['y']))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('zona', nargs='*'); ap.add_argument('--semua', action='store_true')
    ap.add_argument('--gambar'); ap.add_argument('--wilayah'); ap.add_argument('--nama'); ap.add_argument('--json')
    a = ap.parse_args()
    ref = metrik(Image.open(os.path.join(ROOT, KAMAR)).crop(KAMAR_DALAM))
    baris = [('kamar (golden reference)', ref)]
    if a.gambar:
        im = Image.open(a.gambar)
        if a.wilayah:
            x, y, w, h = [int(v) for v in a.wilayah.split(',')]; im = im.crop((x, y, x + w, y + h))
        baris.append((a.nama or os.path.basename(a.gambar), metrik(im)))
    sz = seni_zona() if (a.semua or a.zona) else {}
    for z in (sorted(sz) if a.semua else a.zona):
        if z not in sz: sys.exit('zona tanpa seni terpasang: %s' % z)
        baris.append((z, metrik(gambar_zona(z, sz[z]))))
    for _, m in baris:
        m['rasioGaris'] = round(m['garisGelap'] / ref['garisGelap'], 2)
        m['rasioDatar'] = round(m['datar'] / ref['datar'], 2)
    kol = ['garisGelap', 'rasioGaris', 'datar', 'rasioDatar', 'warna95', 'saturasi', 'kontrasL']
    print('| gambar | ' + ' | '.join(kol) + ' |'); print('|---' * (len(kol) + 1) + '|')
    for n, m in baris: print('| %s | %s |' % (n, ' | '.join(str(m[k]) for k in kol)))
    if a.json: json.dump(dict(baris), open(a.json, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
