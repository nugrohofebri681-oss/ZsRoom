#!/usr/bin/env python3
"""Sprint 3: review a repainted pilot sector (Codex Draft PR) against the room style and the frozen geometry.

  python3 tools/dunia/tinjau_pilot.py <zone> [--pilot art/dunia/<zone>/pilot-s3] [--simpan]

Reads docs/sprint3/pilot/<zone>/kontrak-pilot.json. Expects <pilot>/sektor/<file> (and optionally <pilot>/oklusi/).
Gate checks (failures listed, exit 1):
  size equal to the sector; no transparency; native detail (energy kept after a 2x down/up resample <= 0.75; an
  upscaled image keeps nearly all of it); no pixelation filter (share of pixels equal to their right neighbour < 0.5:
  a nearest-neighbour block filter makes most neighbours identical); occluders: tools/dunia/oklusi_ulang.py --cek, including
  the halo check (stale Sprint 2 ground, or with --putaran-lama the previous round's, inside a mask margin).
Indicators (not a gate, the owner decides): audit_gaya numbers of the pilot next to the room and the old sector.
In the game: the pilot is pasted into a copy of latar.png, occluders inside the sector are taken from the pilot (or
rebuilt from the new pixels with the Sprint 2 masks), potong_zona writes into tmp-uji-pilot-<zone>/ (never assets/),
and tools/dunia/pilot-kamera.cjs --seni=... captures the same gameplay frame as the pack.
Writes docs/sprint3/tinjau/<zone>/: sebelum-sesudah.jpg, banding-detail.png (room | old | new, 2x), a05-lanskap.png
and a05-potret.png (what the phone shows), overlay-geometri-baru.jpg, hasil.json.
"""
import argparse, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audit_gaya

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
F = lambda n: ImageFont.load_default(n)
K_LANSKAP, K_POTRET = 0.4023, 0.7572


def lap(g):
    g = g.astype(np.float32)
    return float(np.abs(4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]).mean())


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('zona'); ap.add_argument('--pilot'); ap.add_argument('--simpan', action='store_true')
    ap.add_argument('--putaran-lama', help='sector PNG of the previous pilot round: also check for its stale ground (halo) in the masks')
    a = ap.parse_args(); z = a.zona
    k = json.load(open(os.path.join(ROOT, 'docs/sprint3/pilot', z, 'kontrak-pilot.json')))
    art = os.path.join(ROOT, 'art/dunia', z); pilot = a.pilot or os.path.join(art, 'pilot-s3')
    sx, sy, sw, sh = k['rect']; out = os.path.join(ROOT, 'docs/sprint3/tinjau', z); os.makedirs(out, exist_ok=True)
    salah, hasil = [], {'zona': z, 'sektor': k['sektor']}
    src = os.path.join(pilot, 'sektor', k['sektor'])
    if not os.path.exists(src): sys.exit('tidak ada ' + os.path.relpath(src, ROOT))
    im = Image.open(src)
    if im.size != (sw, sh): salah.append('ukuran %sx%s, harus %dx%d' % (im.width, im.height, sw, sh))
    if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getchannel('A').getextrema()[0] < 255: salah.append('ada transparansi')
    im = im.convert('RGB').resize((sw, sh)) if im.size != (sw, sh) else im.convert('RGB')
    g = np.asarray(im.convert('L')); lo = np.asarray(im.convert('L').resize((sw // 2, sh // 2), Image.LANCZOS).resize((sw, sh), Image.LANCZOS))
    l1 = lap(g); ratio = lap(lo) / max(l1, 1e-6); a3 = np.asarray(im).astype(np.int16)
    ident = float(np.all(a3[:, 1:] == a3[:, :-1], axis=2).mean())
    hasil.update({'laplacian': round(l1, 2), 'energiSetelahResample2x': round(ratio, 3), 'tetanggaIdentik': round(ident, 3)})
    if ratio > 0.75: salah.append('detail tidak native (energi setelah resample 2x %.2f > 0.75: kemungkinan upscale)' % ratio)
    if ident > 0.5: salah.append('kemungkinan filter pixelation / blok nearest-neighbour (%.0f%% piksel sama dengan tetangga)' % (100 * ident))
    kim = Image.open(os.path.join(ROOT, audit_gaya.KAMAR)); ref = audit_gaya.metrik(kim.crop(audit_gaya.KAMAR_DALAM))
    ref['teksturLantai'] = audit_gaya.tekstur_lantai(kim, audit_gaya.KAMAR_LANTAI)
    latar = Image.open(os.path.join(art, 'latar.png')).convert('RGB')
    lama_m = audit_gaya.metrik(latar.crop((sx, sy, sx + sw, sy + sh))); baru_m = audit_gaya.metrik(im)
    lama_m['teksturLantai'] = audit_gaya.tekstur_lantai(latar.crop((sx, sy, sx + sw, sy + sh)), k['walkDiSektor'])
    baru_m['teksturLantai'] = audit_gaya.tekstur_lantai(im, k['walkDiSektor'])
    ref['mikrotekstur'] = audit_gaya.mikrotekstur(kim, audit_gaya.KAMAR_LANTAI)
    lama_m['mikrotekstur'] = audit_gaya.mikrotekstur(latar.crop((sx, sy, sx + sw, sy + sh)), k['walkDiSektor'])
    baru_m['mikrotekstur'] = audit_gaya.mikrotekstur(im, k['walkDiSektor'])
    for m in (ref, lama_m, baru_m):
        m['rasioGaris'] = round(m['garisGelap'] / ref['garisGelap'], 2); m['rasioDatar'] = round(m['datar'] / ref['datar'], 2)
    hasil['indikatorGaya'] = {'kamar': ref, 'sektorLama': lama_m, 'pilot': baru_m}

    # a working copy of the zone art with the pilot pasted in (inside the repo so the local server can serve it)
    kerja = os.path.join(ROOT, 'tmp-uji-pilot-' + z); shutil.rmtree(kerja, ignore_errors=True)
    kart = os.path.join(kerja, 'art', z); os.makedirs(os.path.join(kart, 'oklusi'))
    baru = latar.copy(); baru.paste(im, (sx, sy)); baru.save(os.path.join(kart, 'latar.png'))
    shutil.copy(os.path.join(art, 'seni.json'), kart)
    disektor = [o['id'] for o in k['oklusiDiSektor']]
    for f in os.listdir(os.path.join(art, 'oklusi')):
        if f[:-4] not in disektor: shutil.copy(os.path.join(art, 'oklusi', f), os.path.join(kart, 'oklusi', f))
    pok = os.path.join(pilot, 'oklusi'); wil = '%d,%d,%d,%d' % (sx, sy, sw, sh)
    if os.path.isdir(pok):
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools/dunia/oklusi_ulang.py'), art, '--cek', pok, '--wilayah', wil,
                            '--latar-baru', os.path.join(kart, 'latar.png')], capture_output=True, text=True)
        hasil['cekOklusi'] = r.stdout.strip().splitlines()
        if r.returncode: salah.extend(l for l in r.stdout.splitlines() if l.startswith('SALAH'))
        for i in disektor:
            if os.path.exists(os.path.join(pok, i + '.png')): shutil.copy(os.path.join(pok, i + '.png'), os.path.join(kart, 'oklusi'))
        hasil['oklusi'] = 'dari pilot Codex'
    tmp_ok = os.path.join(kerja, 'oklusi-ulang')
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/dunia/oklusi_ulang.py'), art, '--latar-baru', os.path.join(kart, 'latar.png'),
                    '--keluar', tmp_ok, '--wilayah', wil], check=True, capture_output=True)
    for i in disektor:
        if not os.path.exists(os.path.join(kart, 'oklusi', i + '.png')): shutil.copy(os.path.join(tmp_ok, i + '.png'), os.path.join(kart, 'oklusi'))
    hasil.setdefault('oklusi', 'dibangun ulang dari piksel baru dengan mask Sprint 2')
    # halo: ground inside a mask margin left over from the old art (Sprint 2, or the previous pilot round)
    pemb = [('Sprint 2', os.path.join(art, 'latar.png'))]
    if a.putaran_lama:
        pl = latar.copy(); pl.paste(Image.open(a.putaran_lama).convert('RGB'), (sx, sy)); pl.save(os.path.join(kerja, 'latar-putaran-lama.png'))
        pemb.append(('putaran lama', os.path.join(kerja, 'latar-putaran-lama.png')))
    hasil['cekHalo'] = {}
    for nm, f in pemb:
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools/dunia/oklusi_ulang.py'), art, '--cek', os.path.join(kart, 'oklusi'), '--wilayah', wil,
                            '--latar-baru', os.path.join(kart, 'latar.png'), '--pembanding', f], capture_output=True, text=True)
        h = [l.replace('SALAH ', '', 1) for l in r.stdout.splitlines() if 'halo' in l]; hasil['cekHalo'][nm] = h or 'bersih'; salah.extend(h)
    rel = os.path.relpath(kerja, ROOT)
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/dunia/potong_zona.py'), kart, '--keluar', rel + '/assets',
                    '--data', rel + '/seni-zona.js', '--url', rel + '/assets/' + z], cwd=ROOT, check=True, capture_output=True)
    kam = k['kameraGameplay']; zx, zy = kam['zilaDunia']
    fbaru = os.path.join(kerja, 'frame-baru.png'); fkamar = os.path.join(kerja, 'frame-kamar.png')
    subprocess.run(['node', os.path.join(ROOT, 'tools/dunia/pilot-kamera.cjs'), 'kamar:' + fkamar, '--seni=' + os.path.join(kerja, 'seni-zona.js'),
                    '%s:%d:%d:%s' % (z, zx, zy, fbaru)], cwd=ROOT, check=True, capture_output=True)
    lama_f = Image.open(os.path.join(ROOT, kam['frame'])).convert('RGB'); baru_f = Image.open(fbaru).convert('RGB')
    ss = Image.new('RGB', (1540, 556), (24, 18, 28)); ss.paste(lama_f.resize((768, 512)), (0, 40)); ss.paste(baru_f.resize((768, 512)), (772, 40))
    d = ImageDraw.Draw(ss); d.text((8, 8), 'Sprint 2 (sebelum)', fill=(255, 255, 255), font=F(24)); d.text((780, 8), 'Pilot Sprint 3 (sesudah) - approved:false', fill=(255, 190, 220), font=F(24))
    ss.save(os.path.join(out, 'sebelum-sesudah.jpg'), quality=88)
    if kam.get('zilaDiFrame'):
        fk = Image.open(fkamar).convert('RGB'); zf = kam['zilaDiFrame']; ff = kam.get('fokusDiFrame') or zf
        crop = lambda im, c, h0, h1: im.crop((c[0] - 190, c[1] - h0, c[0] + 190, c[1] + h1)).resize((760, 520), Image.NEAREST)
        rows = [(crop(fk, (780, 590), 150, 110), crop(lama_f, zf, 150, 110), crop(baru_f, zf, 150, 110)),
                (crop(fk, (380, 300), 130, 130), crop(lama_f, ff, 130, 130), crop(baru_f, ff, 130, 130))]
        bd = Image.new('RGB', (2300, 40 + 540 * len(rows)), (24, 18, 28)); dd = ImageDraw.Draw(bd)
        for i, row in enumerate(rows):
            for j, c in enumerate(row): bd.paste(c, (j * 770, 40 + 540 * i))
        for j, t in enumerate(['Bedroom V2 (acuan)', 'Sprint 2', 'Pilot Sprint 3']): dd.text((j * 770 + 8, 8), t + ' - 2x', fill=(255, 255, 255), font=F(24))
        bd.save(os.path.join(out, 'banding-detail.png'), optimize=True)
    baru_f.resize((round(1536 * K_LANSKAP), round(1024 * K_LANSKAP)), Image.LANCZOS).save(os.path.join(out, 'a05-lanskap.png'))
    cx = min(max(kam.get('zilaDiFrame', [768])[0] - 272, 0), 1536 - 544)
    baru_f.crop((cx, 77, cx + 544, 947)).resize((round(544 * K_POTRET), round(870 * K_POTRET)), Image.LANCZOS).save(os.path.join(out, 'a05-potret.png'))
    # geometry over the new sector
    ov = Image.open(os.path.join(ROOT, 'docs/sprint3/pilot', z, 'overlay-geometri.jpg')).convert('RGB')
    a_ov, a_old = np.asarray(ov).astype(np.int16), np.asarray(latar.crop((sx, sy, sx + sw, sy + sh))).astype(np.int16)
    garis = (np.abs(a_ov - a_old).sum(axis=2) > 90)[..., None]
    gb = np.where(garis, a_ov, np.asarray(im).astype(np.int16)).astype(np.uint8)
    Image.fromarray(gb).save(os.path.join(out, 'overlay-geometri-baru.jpg'), quality=88)
    hasil['salah'] = salah; hasil['lulusGerbangTeknis'] = not salah
    hasil['catatan'] = 'Indikator gaya bukan gerbang; keputusan gaya milik owner. approved:false.'
    json.dump(hasil, open(os.path.join(out, 'hasil.json'), 'w'), indent=1, ensure_ascii=False)
    if not a.simpan: shutil.rmtree(kerja, ignore_errors=True)
    for s in salah: print('SALAH', s)
    print('tinjau pilot %s: %s -> %s' % (z, 'lulus gerbang teknis' if not salah else '%d salah' % len(salah), os.path.relpath(out, ROOT)))
    sys.exit(1 if salah else 0)


if __name__ == '__main__':
    main()
