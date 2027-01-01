#!/usr/bin/env python3
"""Sprint 3: technical review of a repainted FULL map (Codex Draft PR, art/dunia/<zone>/s3/) against the Sprint 2
archive, the frozen geometry and docs/sprint3/KONTRAK_PRODUKSI_BATCH1.md (§3, §4).

  python3 tools/dunia/tinjau_peta.py <zone> [--s3 art/dunia/<zone>/s3] [--keluar docs/sprint3/tinjau-peta/<zone>]

Gates (failures listed, exit 1):
  - latar.png: RGB, world size; sektor.json: same files, offsets and size as the Sprint 2 grid, 128 px overlap;
  - every sector: 1536x1024 RGB, native (energy kept after a 2x down/up resample <= 0.75) and no pixelation filter
    (share of pixels equal to the right neighbour < 0.5), pixel-identical to the latar crop at its offset;
  - seni.json: the same occluder ids with the same bases as Sprint 2; oklusi/ holds every id; atas/ (if Sprint 2 has
    one) holds every id, pixels = new latar, footprint 0.6-1.6x;
  - tools/dunia/oklusi_ulang.py --cek with --seni, --latar-baru and --pembanding <Sprint 2 latar> (id, footprint,
    base, pixels = new latar, halo);
  - tools/dunia/potong_zona.py --cek; tools/dunia/beku-geometri.cjs --cek; tools/zila-v2/zila_lock.py --check.
Findings for the eye (not gates, reported with an evidence crop):
  - detail paint pass edges (sektor.json detailPaintPass): a polygon edge lying on the border of its own patch image
    while that border is inside the world has no transition, so the patch ends in a hard 1 px line. Reported with the
    colour step across that line vs beside it (Kuta batch 1: the sea patch's right edge, x 2266, step 27 vs 5).
Indicators (not a gate; the owner decides the style): audit_gaya mikrotekstur and teksturLantai over the walk rects.
Writes <keluar>/hasil.json and <keluar>/tepi-<n>.jpg (evidence crops, contrast 2x, patch edge in green on the right).
"""
import argparse, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audit_gaya

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SW, SH = 1536, 1024


def lap(g):
    g = g.astype(np.float32)
    return float(np.abs(4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]).mean())


def native(im):
    w, h = im.size; g = np.asarray(im.convert('L'))
    lo = np.asarray(im.convert('L').resize((w // 2, h // 2), Image.LANCZOS).resize((w, h), Image.LANCZOS))
    a3 = np.asarray(im).astype(np.int16)
    return lap(lo) / max(lap(g), 1e-6), float(np.all(a3[:, 1:] == a3[:, :-1], axis=2).mean())


def tepi_paint_pass(a, passes, W, H):
    """Unfeathered patch edges: a detail paint pass polygon edge that lies on the border of its own patch image while
    that border is inside the world gets no transition (the feather needs pixels beyond it), so the patch ends in a
    hard 1 px line. Measured: the mean colour step across that line vs the steps 2-8 px beside it."""
    a = a.astype(np.float32); temuan = []
    for pi, p in enumerate(passes):
        ox, oy = p['at']; pw, ph = p.get('ukuran', [SW, SH]); poly = p['polygon']
        for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
            for ax, v0, v1, tepi, dunia in (('x', x0, x1, pw - 1, ox + pw - 1 < W - 1), ('x0', x0, x1, 0, ox > 0), ('y', y0, y1, ph - 1, oy + ph - 1 < H - 1), ('y0', y0, y1, 0, oy > 0)):
                if not (dunia and v0 == v1 == tepi): continue
                if ax[0] == 'x':
                    X = ox + tepi + (1 if ax == 'x' else 0); ya, yb = sorted((oy + y0, oy + y1))
                    st = lambda k: float(np.abs((a[ya:yb, X + k] - a[ya:yb, X + k - 1]).mean(0)).sum())
                    seg = {'garis': 'x=%d' % X, 'dari': ya, 'sampai': yb}
                else:
                    Y = oy + tepi + (1 if ax == 'y' else 0); xa, xb = sorted((ox + x0, ox + x1))
                    st = lambda k: float(np.abs((a[Y + k, xa:xb] - a[Y + k - 1, xa:xb]).mean(0)).sum())
                    seg = {'garis': 'y=%d' % Y, 'dari': xa, 'sampai': xb}
                di, sek = st(0), float(np.median([st(k) for k in (-8, -6, -4, -2, 2, 4, 6, 8)]))
                temuan.append(dict(seg, poligon=pi, art=p.get('art'), lompatan=round(di, 1), sekitar=round(sek, 1), terlihat=di > 3 * sek + 4))
    return temuan


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('zona'); ap.add_argument('--s3'); ap.add_argument('--keluar')
    a = ap.parse_args(); z = a.zona; art = os.path.join(ROOT, 'art/dunia', z); s3 = a.s3 or os.path.join(art, 's3')
    out = a.keluar or os.path.join(ROOT, 'docs/sprint3/tinjau-peta', z); os.makedirs(out, exist_ok=True)
    salah, hasil = [], {'zona': z}
    lama_sj, baru_sj = json.load(open(os.path.join(art, 'sektor.json'))), json.load(open(os.path.join(s3, 'sektor.json')))
    W, H = lama_sj['ukuranDunia']
    latar = Image.open(os.path.join(s3, 'latar.png'))
    if latar.mode != 'RGB': salah.append('latar.png mode %s, harus RGB' % latar.mode)
    if latar.size != (W, H): salah.append('latar.png %dx%d, harus %dx%d' % (latar.width, latar.height, W, H))
    latar = latar.convert('RGB'); la = np.asarray(latar)
    if baru_sj.get('ukuranDunia') != [W, H]: salah.append('sektor.json ukuranDunia berbeda')
    if (baru_sj.get('overlapMin') or 0) < 128: salah.append('overlap < 128')
    g_lama = [(e['file'], e['x'], e['y']) for e in lama_sj['sektor']]; g_baru = [(e['file'], e['x'], e['y']) for e in baru_sj['sektor']]
    if sorted(g_lama) != sorted(g_baru): salah.append('grid sektor berbeda dari Sprint 2: %s vs %s' % (g_baru, g_lama))
    hasil['sektor'] = []
    for f, x, y in g_baru:
        im = Image.open(os.path.join(s3, 'sektor', f)); r = {'file': f, 'x': x, 'y': y}
        if im.size != (SW, SH): salah.append('%s %dx%d' % (f, im.width, im.height))
        if im.mode != 'RGB': salah.append('%s mode %s' % (f, im.mode))
        im = im.convert('RGB'); e, ident = native(im); r.update(energi2x=round(e, 3), tetanggaIdentik=round(ident, 3))
        if e > 0.75: salah.append('%s tidak native (energi %.2f)' % (f, e))
        if ident > 0.5: salah.append('%s kemungkinan pixelation (%.0f%%)' % (f, 100 * ident))
        cw, ch = min(SW, W - x), min(SH, H - y)
        sama = float((np.asarray(im)[:ch, :cw] == la[y:y + ch, x:x + cw]).all(2).mean()); r['samaDenganLatar'] = round(sama, 4)
        if sama < 1: salah.append('%s tidak sama dengan crop latar (%.2f%% piksel)' % (f, 100 * sama))
        hasil['sektor'].append(r)
    lama_seni, baru_seni = json.load(open(os.path.join(art, 'seni.json'))), json.load(open(os.path.join(s3, 'seni.json')))
    if lama_seni['oklusi'] != baru_seni.get('oklusi'): salah.append('base oklusi berbeda dari Sprint 2')
    hilang = [k for k in lama_seni['oklusi'] if not os.path.exists(os.path.join(s3, 'oklusi', k + '.png'))]
    if hilang: salah.append('oklusi hilang: ' + ', '.join(hilang))
    run = lambda c: subprocess.run(c, cwd=ROOT, capture_output=True, text=True)
    # 'atas' layers (always above every actor, e.g. Sanur bunga-depan): same ids, pixels = new latar, similar footprint
    if os.path.isdir(os.path.join(art, 'atas')):
        for f in sorted(os.listdir(os.path.join(art, 'atas'))):
            q = os.path.join(s3, 'atas', f)
            if not os.path.exists(q): salah.append('atas hilang: ' + f); continue
            al = np.asarray(Image.open(q).convert('RGBA')); ao = np.asarray(Image.open(os.path.join(art, 'atas', f)).convert('RGBA'))[..., 3] > 0
            m = al[..., 3] > 0; luas = m.sum() / max(ao.sum(), 1)
            if al.shape[:2] != (H, W): salah.append('atas %s: kanvas %s' % (f, al.shape[:2])); continue
            if not (al[m][:, :3] == la[m]).all(): salah.append('atas %s: piksel tidak sama dengan latar baru' % f)
            if not 0.6 <= luas <= 1.6: salah.append('atas %s: luas %.2fx Sprint 2' % (f, luas))
    r = run([sys.executable, 'tools/dunia/oklusi_ulang.py', art, '--cek', os.path.join(s3, 'oklusi'), '--seni', os.path.join(s3, 'seni.json'),
             '--latar-baru', os.path.join(s3, 'latar.png'), '--pembanding', os.path.join(art, 'latar.png')])
    hasil['cekOklusi'] = r.stdout.strip().splitlines()[-12:]
    salah.extend(l.replace('SALAH ', 'oklusi: ', 1) for l in r.stdout.splitlines() if l.startswith('SALAH'))
    for nm, c in [('potongZona', [sys.executable, 'tools/dunia/potong_zona.py', s3, '--cek']), ('geometriBeku', ['node', 'tools/dunia/beku-geometri.cjs', '--cek']),
                  ('lockZila', [sys.executable, 'tools/zila-v2/zila_lock.py', '--check'])]:
        r = run(c); hasil[nm] = (r.stdout.strip().splitlines() or [''])[-1]
        if r.returncode: salah.append('%s gagal: %s' % (nm, hasil[nm]))
    # detail paint pass edges
    passes = baru_sj.get('detailPaintPass', []); tp = tepi_paint_pass(la, passes, W, H)
    hasil['tepiPaintPass'] = tp or 'tidak ada tepi tanpa transisi'
    big = ImageEnhance.Contrast(latar).enhance(2.0)
    for i, t in enumerate(tp):
        v = int(t['garis'][2:]); bx = ((v - 200, t['dari'] - 60, v + 200, t['sampai'] + 60) if t['garis'][0] == 'x' else (t['dari'] - 60, v - 160, t['sampai'] + 60, v + 160))
        bx = (max(0, bx[0]), max(0, bx[1]), min(W, bx[2]), min(H, bx[3]))
        c = big.crop(bx); o = c.copy(); d = ImageDraw.Draw(o); p = passes[t['poligon']]; ox, oy = p['at']; poly = p['polygon']
        d.line([(x + ox - bx[0], y + oy - bx[1]) for x, y in poly + poly[:1]], fill=(0, 255, 120), width=3)
        s = Image.new('RGB', (c.width * 2 + 8, c.height), (20, 16, 24)); s.paste(c, (0, 0)); s.paste(o, (c.width + 8, 0)); s.save(os.path.join(out, 'tepi-%d.jpg' % i), quality=88)
    # indicators over the frozen walk rects
    js = ("const s=require('./tools/bedroom-v2/serve.cjs'),{chromium}=require('playwright');(async()=>{const v=await s(process.cwd()),b=await chromium.launch(),"
          "p=await b.newPage();await p.goto(v.url+'index.html?seni=review');await p.waitForFunction(()=>typeof ZDunia!=='undefined'&&ZDunia.on);"
          "console.log(JSON.stringify(await p.evaluate(z=>ZDunia.zones[z].walk,%s)));await b.close();process.exit(0)})()" % json.dumps(z))
    r = run(['node', '-e', js]); walk = json.loads(r.stdout.strip().splitlines()[-1]) if r.returncode == 0 else None
    if walk:
        rects = [tuple(int(v) for v in (w if isinstance(w, list) else [w['x'], w['y'], w['w'], w['h']])) for w in walk]
        hasil['walk'] = len(rects)
        hasil['indikatorGaya'] = {'sprint2': {'mikrotekstur': audit_gaya.mikrotekstur(Image.open(os.path.join(art, 'latar.png')).convert('RGB'), rects),
                                              'teksturLantai': audit_gaya.tekstur_lantai(Image.open(os.path.join(art, 'latar.png')).convert('RGB'), rects)},
                                  's3': {'mikrotekstur': audit_gaya.mikrotekstur(latar, rects), 'teksturLantai': audit_gaya.tekstur_lantai(latar, rects)}}
    hasil['salah'] = salah; hasil['lulusGerbangTeknis'] = not salah
    hasil['catatan'] = 'Tepi paint pass dan indikator gaya bukan gerbang; dinilai mata. approved:false.'
    json.dump(hasil, open(os.path.join(out, 'hasil.json'), 'w'), indent=1, ensure_ascii=False)
    for s in salah: print('SALAH', s)
    for t in tp: print('TEPI paint pass tanpa transisi', t)
    print('tinjau peta %s: %s -> %s' % (z, 'lulus gerbang teknis' if not salah else '%d salah' % len(salah), os.path.relpath(out, ROOT)))
    sys.exit(1 if salah else 0)


if __name__ == '__main__':
    main()
