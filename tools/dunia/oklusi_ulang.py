#!/usr/bin/env python3
"""Sprint 3: occlusion pixels follow the NEW art, footprint and base stay the Sprint 2 ones.

An occluder (art/dunia/<zone>/oklusi/<id>.png) is a full-canvas image, transparent except one object copied from
latar.png; seni.json gives its base y (characters above the base are drawn behind it). The base and the footprint are
frozen (docs/sprint3/GEOMETRI_BEKU.json). When a map is repainted only the pixels change.

  # 1) rebuild every occluder from the repainted latar with the SAME alpha mask (the default path; exact footprint)
  python3 tools/dunia/oklusi_ulang.py art/dunia/bali-kuta --latar-baru baru/latar.png --keluar baru/oklusi
  # 2) or check masks that Codex re-cut by hand around a repainted silhouette
  python3 tools/dunia/oklusi_ulang.py art/dunia/bali-kuta --cek baru/oklusi [--latar-baru baru/latar.png] [--seni baru/seni.json]

--cek rules (each failure is listed; exit 1 if any):
  same ids as the Sprint 2 set (none missing, none added); same canvas size;
  the mask's lowest opaque row within 16 px of the old mask's (the object still stands on its footprint);
  with --seni: every base y identical to the frozen one (Sprint 2 seni.json);
  mask area 0.6x-1.6x of the old one and its bbox overlapping the old bbox by >= 50% (same object, same place);
  with --latar-baru: opaque pixels equal the new latar (pixels are copied, not repainted separately).
  with --latar-baru and --pembanding <old full latar>: no stale ground around the object (halo). Along the mask edge,
    per 24 px block, the 6 px band just inside the mask is compared with the ground just outside it. A block is stale
    when the band is >= 50% unchanged from the old art and its median colour matches the OLD outside ground (less than
    half the distance) but not the NEW one (> 40). >= 15% stale blocks = the ground inside the mask margin was copied
    from the old art (Ubud pilot R2: R1 terracotta patches around the cafe). A tight mask (band = the object's own
    edge) is not flagged.
With --wilayah x,y,w,h only occluders that touch that rectangle are rebuilt/checked (a pilot sector).
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image


def bbox(alpha):
    ys, xs = np.nonzero(alpha > 0)
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1) if len(xs) else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('dir'); ap.add_argument('--latar-baru'); ap.add_argument('--keluar'); ap.add_argument('--cek'); ap.add_argument('--seni')
    ap.add_argument('--wilayah'); ap.add_argument('--pembanding')
    a = ap.parse_args()
    base = json.load(open(os.path.join(a.dir, 'seni.json')))['oklusi']
    w0 = None
    if a.wilayah:
        x, y, w, h = [int(v) for v in a.wilayah.split(',')]; w0 = (x, y, x + w, y + h)
    lama = {}
    for k in base:
        al = np.asarray(Image.open(os.path.join(a.dir, 'oklusi', k + '.png')).convert('RGBA'))[..., 3]
        b = bbox(al)
        if w0 and (b is None or b[2] <= w0[0] or b[0] >= w0[2] or b[3] <= w0[1] or b[1] >= w0[3]): continue
        lama[k] = (al, b)
    baru_latar = np.asarray(Image.open(a.latar_baru).convert('RGB')) if a.latar_baru else None
    pemb = np.asarray(Image.open(a.pembanding).convert('RGB')) if a.pembanding and a.latar_baru else None
    if baru_latar is not None and baru_latar.shape[:2] != next(iter(lama.values()))[0].shape[:2] if lama else False:
        sys.exit('latar baru tidak seukuran kanvas oklusi lama')
    if a.keluar:
        if baru_latar is None: sys.exit('--keluar butuh --latar-baru')
        os.makedirs(a.keluar, exist_ok=True)
        for k, (al, b) in lama.items():
            rgba = np.dstack([baru_latar, al]).astype(np.uint8)
            Image.fromarray(rgba, 'RGBA').save(os.path.join(a.keluar, k + '.png'), optimize=True)
        print('oklusi dibangun ulang dari latar baru: %d (mask & base Sprint 2): %s' % (len(lama), ', '.join(lama)))
        return
    if not a.cek: sys.exit('pilih --keluar atau --cek')
    salah = []
    ada = {f[:-4] for f in os.listdir(a.cek) if f.endswith('.png')}
    for k in sorted(set(lama) - ada): salah.append('%s: hilang' % k)
    if not w0:
        for k in sorted(ada - set(base)): salah.append('%s: oklusi baru di luar kontrak' % k)
    for k in sorted(set(lama) & ada):
        im = np.asarray(Image.open(os.path.join(a.cek, k + '.png')).convert('RGBA'))
        al0, b0 = lama[k]
        if im.shape[:2] != al0.shape: salah.append('%s: kanvas %s, harus %s' % (k, im.shape[1::-1], al0.shape[::-1])); continue
        b = bbox(im[..., 3])
        if b is None: salah.append('%s: kosong' % k); continue
        if abs(b[3] - b0[3]) > 16: salah.append('%s: bawah objek y %d, lama %d' % (k, b[3], b0[3]))
        r = (im[..., 3] > 0).sum() / max(1, (al0 > 0).sum())
        if not 0.6 <= r <= 1.6: salah.append('%s: luas mask %.2fx dari lama' % (k, r))
        ix = max(0, min(b[2], b0[2]) - max(b[0], b0[0])) * max(0, min(b[3], b0[3]) - max(b[1], b0[1]))
        if ix < 0.5 * (b0[2] - b0[0]) * (b0[3] - b0[1]): salah.append('%s: bbox bergeser dari tapak lama' % k)
        if baru_latar is not None:
            m = im[..., 3] > 200
            if m.any() and np.abs(im[..., :3][m].astype(int) - baru_latar[m].astype(int)).mean() > 3:
                salah.append('%s: piksel tidak sama dengan latar baru' % k)
            if pemb is not None:
                from PIL import ImageFilter
                mm = Image.fromarray(((im[..., 3] > 0) * 255).astype(np.uint8)); cin = im[..., 3] > 0
                luar = (np.asarray(mm.filter(ImageFilter.MaxFilter(13))) > 0) & ~cin
                dalam = cin & ~(np.asarray(mm.filter(ImageFilter.MinFilter(13))) > 0)
                if luar.any() and dalam.any():
                    # per 24 px block along the edge: does the band inside the mask look like the OLD ground outside?
                    n = halo = 0; B = 24; ys, xs = np.nonzero(dalam)
                    for by, bx in {(y // B, x // B) for y, x in zip(ys, xs)}:
                        sl = (slice(by * B, by * B + B), slice(bx * B, bx * B + B)); di, lu = dalam[sl], luar[sl]
                        if di.sum() < 20 or lu.sum() < 20: continue
                        md = np.median(baru_latar[sl][di].astype(float), 0); n += 1
                        db = np.abs(md - np.median(baru_latar[sl][lu].astype(float), 0)).sum()
                        dl = np.abs(md - np.median(pemb[sl][lu].astype(float), 0)).sum()
                        tetap = (np.abs(baru_latar[sl][di].astype(int) - pemb[sl][di].astype(int)).max(1) == 0).mean()
                        if tetap >= 0.5 and db > 40 and dl < 0.5 * db: halo += 1
                    if n and halo / n >= 0.15:
                        salah.append('%s: halo, %d dari %d blok tepi mask berisi tanah lama (tanah di dalam mask tidak ikut dilukis ulang)' % (k, halo, n))
    if a.seni:
        bb = json.load(open(a.seni)).get('oklusi', {})
        for k in sorted(lama):
            if bb.get(k) != base[k]: salah.append('%s: base %s, beku %d' % (k, bb.get(k), base[k]))
    for s in salah: print('SALAH', s)
    print('oklusi dicek: %d, salah: %d' % (len(set(lama) & ada), len(salah)))
    sys.exit(1 if salah else 0)


if __name__ == '__main__':
    main()
