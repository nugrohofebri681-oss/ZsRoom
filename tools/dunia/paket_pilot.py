#!/usr/bin/env python3
"""Sprint 3 pilot pack for Codex: one native sector of a zone repainted in the Bedroom V2 style.

  python3 tools/dunia/paket_pilot.py <zone> <sector file> --frame <gameplay frame png> [--zila x,y]

Writes docs/sprint3/pilot/<zone>/ :
  area-sampel.jpg        the whole map, the pilot sector outlined (where the sample sits)
  overlay-geometri.jpg   the sector at native size with the FROZEN geometry: walk (green), solid props (red),
                         see-through props (orange), solids (dark red), spots (blue), exits/entries (purple),
                         NPC routes (cyan), crowds (yellow)
  oklusi-sektor.jpg      the occluders that touch the sector, tinted, with their frozen base line and id
  komposit-zila.jpg      the real gameplay frame at 1 u = 1 px (tools/dunia/pilot-kamera.cjs), Zila standing in the sector
  banding-detail.png     2x nearest crops: Zila + nearby object in the room (golden reference) next to the same in this sector
  kontrak-pilot.json     sector rect, required output, frozen geometry hash, occluders in the sector, style indicators
The old master sector itself is NOT copied: it stays at art/dunia/<zone>/sektor/<file> (Sprint 2 version, kept).
"""
import argparse, hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audit_gaya

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
F = lambda n: ImageFont.load_default(n)


def zona_data(z):
    js = r"""
const fs=require('fs'),D='dunia/data/',g={ZDUNIA_ZONA:{},ZDUNIA_RUPA:{},ZDUNIA_PERAN:{},ZDUNIA_KERAMAIAN:{},TURIS:[],PANTAI:[]};
let s=fs.readFileSync(D+'zona-wave1.js','utf8').replace(/^const ZDUNIA_ZONA = /m,'ZDUNIA_ZONA = ');
for(const f of ['zona-wave2.js','zona-wave3.js','zona-wave4.js','npc-wave3.js','npc-wave4.js'])s+='\n'+fs.readFileSync(D+f,'utf8');
const Z=new Function(...Object.keys(g),s+'\nreturn ZDUNIA_ZONA;')(...Object.values(g)),z=Z[process.argv[1]];
z._kera=g.ZDUNIA_KERAMAIAN[process.argv[1]]||[];console.log(JSON.stringify(z,(k,v)=>typeof v==='function'?'fn':v));"""
    return json.loads(subprocess.check_output(['node', '-e', js, z], cwd=ROOT))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('zona'); ap.add_argument('sektor'); ap.add_argument('--frame', required=True)
    ap.add_argument('--frame-kamar', default=None); ap.add_argument('--zila', default=None)
    ap.add_argument('--zila-dunia', required=True, help='x,y world position of Zila in --frame (pilot-kamera)')
    ap.add_argument('--kamar-zila', default='760,520'); ap.add_argument('--fokus', default=None, help='x,y in the gameplay frame: an object to compare')
    ap.add_argument('--kamar-fokus', default='380,300', help='x,y in the room frame: bed and lamp')
    a = ap.parse_args()
    z, art = a.zona, os.path.join(ROOT, 'art/dunia', a.zona)
    out = os.path.join(ROOT, 'docs/sprint3/pilot', z); os.makedirs(out, exist_ok=True)
    sj = json.load(open(os.path.join(art, 'sektor.json')))
    sek = next(s for s in sj['sektor'] if s['file'] == a.sektor)
    sx, sy = sek['x'], sek['y']; sw, sh = sek['ukuran']; box = (sx, sy, sx + sw, sy + sh)
    latar = Image.open(os.path.join(art, 'latar.png')).convert('RGB'); W, H = latar.size
    k = zona_data(z)
    beku = json.load(open(os.path.join(ROOT, 'docs/sprint3/GEOMETRI_BEKU.json')))['peta'][z]
    seni = json.load(open(os.path.join(art, 'seni.json')))['oklusi']

    # area sampel
    th = latar.copy(); d = ImageDraw.Draw(th); d.rectangle(box, outline=(255, 40, 200), width=14)
    d.text((sx + 30, sy + 30), 'SEKTOR PILOT ' + a.sektor, fill=(255, 40, 200), font=F(70))
    th.thumbnail((1400, 1400)); th.save(os.path.join(out, 'area-sampel.jpg'), quality=85)

    # overlay geometri (native)
    o = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(o)
    R = lambda r, c, w=4: d.rectangle([r[0], r[1], r[0] + r[2], r[1] + r[3]], outline=c, width=w)
    for r in k['walk']: R(r, (0, 255, 0, 255))
    for r in k.get('solids', []): R(r, (150, 0, 0, 255))
    for p in k['props']:
        R([p['x'], p['y'], p['w'], p['h']], (255, 170, 0, 255) if p.get('tembus') else (255, 40, 40, 255))
        if p.get('label'): d.text((p['x'] + 6, p['y'] + 4), p['label'], fill=(255, 255, 255, 255), font=F(20))
    for s in k['spots']:
        R([s['x'], s['y'], s['w'], s['h']], (40, 120, 255, 255)); d.text((s['x'] + 6, s['y'] + 6), 'POI ' + s['id'], fill=(150, 200, 255, 255), font=F(20))
    for e in k['exits']:
        R([e['x'], e['y'], e['w'], e['h']], (200, 0, 255, 255), 6); d.text((e['x'] + 6, e['y'] + 6), 'exit ' + e['id'], fill=(230, 150, 255, 255), font=F(20))
    for n, e in k['entries'].items(): d.ellipse([e['x'] - 12, e['y'] - 12, e['x'] + 12, e['y'] + 12], fill=(200, 0, 255, 255))
    for n in k.get('npcs', []):
        d.line([tuple(q) for q in n['route']], fill=(0, 255, 255, 255), width=3)
        for q in n['route']: d.ellipse([q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8], fill=(0, 255, 255, 255))
    for g in k['_kera']:
        for q in g.get('titik', []): d.ellipse([q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8], fill=(255, 255, 0, 255))
        if 'area' in g: R(g['area'], (255, 255, 0, 200), 2)
        if 'rute' in g: d.line([tuple(q) for q in g['rute']], fill=(255, 255, 0, 255), width=3)
    ov = Image.alpha_composite(latar.convert('RGBA'), o).crop(box).convert('RGB')
    ImageDraw.Draw(ov).text((14, sh - 40), 'GEOMETRI BEKU Sprint 2 - jangan digeser. hijau walk, merah prop solid, oranye tembus, biru POI, ungu exit, cyan NPC, kuning keramaian',
                           fill=(255, 255, 255), font=F(22))
    ov.save(os.path.join(out, 'overlay-geometri.jpg'), quality=88)

    # oklusi yang menyentuh sektor
    oks = []; base_img = latar.crop(box).convert('RGBA'); tint = Image.new('RGBA', (sw, sh)); dt = ImageDraw.Draw(tint)
    cols = [(255, 60, 60), (60, 200, 255), (255, 200, 0), (120, 255, 120), (255, 100, 255), (255, 150, 60), (150, 150, 255), (60, 255, 200)]
    for i, (kk, b) in enumerate(sorted(seni.items())):
        im = Image.open(os.path.join(art, 'oklusi', kk + '.png')).convert('RGBA'); bb = im.getbbox()
        if not bb or bb[2] <= box[0] or bb[0] >= box[2] or bb[3] <= box[1] or bb[1] >= box[3]: continue
        c = cols[len(oks) % len(cols)]; al = im.split()[3].crop(box)
        tint.paste(Image.new('RGBA', (sw, sh), c + (110,)), (0, 0), al)
        dt.line([(max(0, bb[0] - sx), b - sy), (min(sw, bb[2] - sx), b - sy)], fill=c + (255,), width=4)
        dt.text((max(4, bb[0] - sx + 4), max(4, b - sy - 26)), '%s base %d' % (kk, b), fill=c + (255,), font=F(20))
        oks.append({'id': kk, 'base': b, 'bbox': list(bb), 'file': 'art/dunia/%s/oklusi/%s.png' % (z, kk)})
    Image.alpha_composite(base_img, tint).convert('RGB').save(os.path.join(out, 'oklusi-sektor.jpg'), quality=88)

    # komposit Zila (frame gameplay)
    fr = Image.open(a.frame).convert('RGB'); fr.save(os.path.join(out, 'komposit-zila.jpg'), quality=90)

    # banding detail 2x
    if a.frame_kamar and a.zila:
        kz = [int(v) for v in a.kamar_zila.split(',')]; zz = [int(v) for v in a.zila.split(',')]
        fk = Image.open(a.frame_kamar).convert('RGB')
        c1 = fk.crop((kz[0] - 190, kz[1] - 150, kz[0] + 190, kz[1] + 110)).resize((760, 520), Image.NEAREST)
        c2 = fr.crop((zz[0] - 190, zz[1] - 150, zz[0] + 190, zz[1] + 110)).resize((760, 520), Image.NEAREST)
        rows = [(c1, c2)]
        if a.fokus:
            kf = [int(v) for v in a.kamar_fokus.split(',')]; ff = [int(v) for v in a.fokus.split(',')]
            rows.append((fk.crop((kf[0] - 190, kf[1] - 130, kf[0] + 190, kf[1] + 130)).resize((760, 520), Image.NEAREST),
                         fr.crop((ff[0] - 190, ff[1] - 130, ff[0] + 190, ff[1] + 130)).resize((760, 520), Image.NEAREST)))
        bd = Image.new('RGB', (1540, 40 + 540 * len(rows)), (24, 18, 28)); dd = ImageDraw.Draw(bd)
        for i, (l, rr) in enumerate(rows): bd.paste(l, (0, 40 + 540 * i)); bd.paste(rr, (780, 40 + 540 * i))
        dd.text((10, 8), 'Bedroom V2 (golden reference) - 2x', fill=(255, 190, 220), font=F(24))
        dd.text((790, 8), '%s %s (Sprint 2) - 2x' % (z, a.sektor), fill=(255, 255, 255), font=F(24))
        bd.save(os.path.join(out, 'banding-detail.png'), optimize=True)

    m = audit_gaya.metrik(latar.crop(box)); kim = Image.open(os.path.join(ROOT, audit_gaya.KAMAR))
    ref = audit_gaya.metrik(kim.crop(audit_gaya.KAMAR_DALAM)); ref['teksturLantai'] = audit_gaya.tekstur_lantai(kim, audit_gaya.KAMAR_LANTAI)
    walk_sek = [[max(r[0], sx) - sx, max(r[1], sy) - sy, min(r[0] + r[2], sx + sw) - max(r[0], sx), min(r[1] + r[3], sy + sh) - max(r[1], sy)] for r in k['walk']]
    walk_sek = [r for r in walk_sek if r[2] > 0 and r[3] > 0]; m['teksturLantai'] = audit_gaya.tekstur_lantai(latar.crop(box), walk_sek)
    kontrak = {
        'zona': z, 'sektor': a.sektor, 'status': 'pilot gaya Sprint 3 - approved:false sampai owner menyetujui',
        'rect': [sx, sy, sw, sh], 'ukuranDunia': [W, H], 'overlapSektorTetangga': sj.get('overlapMin', 128),
        'walkDiSektor': walk_sek,
        # masterLamaSha256 is the sha of the cut sector file itself (identical to the latar crop). The generation source
        # in raw/ differs: Sprint 2 blended the seams and ran detail paint passes after generation (see sektor.json).
        'masterLama': 'art/dunia/%s/sektor/%s' % (z, a.sektor),
        'masterLamaSha256': hashlib.sha256(open(os.path.join(ROOT, 'art/dunia', z, 'sektor', a.sektor), 'rb').read()).hexdigest(),
        'sumberGenerasi': {'file': 'art/dunia/%s/raw/%s' % (z, sek['source']['file']), 'sha256': sek['source']['sha256'],
                           'catatan': 'keluaran generasi sebelum sambungan dan detail paint Sprint 2; tidak sama piksel dengan masterLama'} if 'source' in sek else None,
        'keluaranWajib': {
            'sektor': 'art/dunia/%s/pilot-s3/sektor/%s (PNG RGB %dx%d, native, tanpa upscale, tanpa filter pixelation)' % (z, a.sektor, sw, sh),
            'oklusi': 'art/dunia/%s/pilot-s3/oklusi/<id>.png untuk setiap oklusi di daftar ini (kanvas %dx%d penuh, base sama)' % (z, W, H),
            'catatan': 'art/dunia/%s/pilot-s3/README.md: palet, cara melukis, apa yang disederhanakan' % z},
        'geometriBeku': {'sha256': beku['sha256'], 'sumber': 'docs/sprint3/GEOMETRI_BEKU.json', 'cek': 'node tools/dunia/beku-geometri.cjs --cek'},
        'oklusiDiSektor': oks,
        'cekOklusi': 'python3 tools/dunia/oklusi_ulang.py art/dunia/%s --cek <pilot>/oklusi --wilayah %d,%d,%d,%d' % (z, sx, sy, sw, sh),
        'indikatorGaya': {'kamar': ref, 'sektorLama': m, 'alat': 'python3 tools/dunia/audit_gaya.py --gambar <pilot> --nama pilot'},
        'kameraGameplay': {'jendela': [1536, 1024], 'zilaTinggi': 95, 'frame': 'docs/sprint3/pilot/%s/komposit-zila.jpg' % z,
                           'zilaDunia': [int(v) for v in a.zila_dunia.split(',')], 'zilaDiFrame': [int(v) for v in a.zila.split(',')] if a.zila else None,
                           'fokusDiFrame': [int(v) for v in a.fokus.split(',')] if a.fokus else None},
        'standar': 'docs/sprint3/STANDAR_VISUAL.md', 'kontrakPilot': 'docs/sprint3/KONTRAK_PILOT_GAYA.md',
    }
    json.dump(kontrak, open(os.path.join(out, 'kontrak-pilot.json'), 'w'), indent=1, ensure_ascii=False)
    print('paket pilot', z, a.sektor, '->', os.path.relpath(out, ROOT), '| oklusi di sektor:', ', '.join(o['id'] for o in oks) or '-')


if __name__ == '__main__':
    main()
