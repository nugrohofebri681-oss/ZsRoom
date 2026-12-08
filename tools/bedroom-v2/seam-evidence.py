"""§24 before/after evidence for the left/right seam fix (frames from zila-abc-evidence.cjs, variants A0 = before
(worktree af79893) and D = after; real bedroom renderer, 1 u = 1 px, 60 fps).
usage: python3 tools/bedroom-v2/seam-evidence.py <frames-dir> <out-dir>
  <outfit>-<dir>-<110|165>.webp       frame by frame, rows SEBELUM / SESUDAH at 1x, then the same enlarged x3
                                      (idle, start, every 2nd walking frame, release, stop)
  <outfit>-<dir>-110-anim.webp        before | after side by side at real speed, x2
  metrik.md / metrik.json             per sequence: head-top range, height range, max centre jump, stop/start change"""
import json, os, sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
R = json.load(open(os.path.join(src, 'frames.json')))['result']
W, H = 110, 120
load = lambda v, n: [Image.open(os.path.join(src, v, n, f)).convert('RGB') for f in sorted(os.listdir(os.path.join(src, v, n)))]
PICK = [0, 3] + list(range(4, 14)) + list(range(14, 60, 2)) + list(range(60, 72))
def summ(fr):
    # everything except the first idle frames: start, walk, release, stop
    s = fr[2:]; ch = [f['chg'] for f in fr[1:]]
    ix = max(range(1, len(fr)), key=lambda i: abs(fr[i]['cx'] - fr[i - 1]['cx']))
    hx = [f['headX'] for f in s]; ft = [f['feet'] for f in s]
    return {'headXRangeU': round(max(hx) - min(hx), 1), 'headXJumpU': round(max(abs(b['headX'] - a['headX']) for a, b in zip(s, s[1:])), 1),
            'feetRangeU': max(ft) - min(ft), 'fragPxMax': max(f['frag'] for f in s), 'headTopRangeU': max(f['top'] for f in s) - min(f['top'] for f in s), 'heightRangeU': max(f['h'] for f in s) - min(f['h'] for f in s),
            'centreJumpU': round(abs(fr[ix]['cx'] - fr[ix - 1]['cx']), 1), 'centreJumpAt': fr[ix]['tag'],
            'startChange': next(f['chg'] for f in fr if f['tag'] == 'jalan'), 'stopChange': next(f['chg'] for f in fr if f['tag'] == 'stop'), 'maxChange': max(ch)}
met = {}
for o in (os.environ.get('ZSEAM') or 'black,maroon,original').split(','):
    for d in ['left', 'right']:
        for v in [110, 165]:
            n = f'{o}-{d}-{v}'; a, b = load('A0', n), load('D', n); ma, mb = R['A0'][n], R['D'][n]
            met[n] = {'sebelum': summ(ma), 'sesudah': summ(mb)}
            pick = [i for i in PICK if i < min(len(a), len(b))]
            cw, ch = W, H; big = 3
            im = Image.new('RGB', (70 + len(pick) * cw, 2 * (ch + 12) + 2 * (ch * big + 12) + 10), (24, 18, 26)); g = ImageDraw.Draw(im)
            y = 0
            for lab, fr, m in (('SEBELUM', a, ma), ('SESUDAH', b, mb)):
                g.text((4, y + ch // 2), lab, fill=(240, 220, 230))
                for c, i in enumerate(pick): im.paste(fr[i], (70 + c * cw, y)); g.text((70 + c * cw + 2, y + ch), f"{i} {m[i]['tag'][:5]}", fill=(200, 180, 200))
                y += ch + 12
            # enlarged: the walk start / first steps and the stop, x3 (nearest), centred crops
            sel = [i for i in pick if i in (3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22) or 60 <= i <= 64][:len(pick)]
            for lab, fr in (('SEBELUM x3', a), ('SESUDAH x3', b)):
                g.text((4, y + ch * big // 2), lab, fill=(240, 220, 230)); x = 70
                for i in sel:
                    c = fr[i].crop((20, 10, 90, 118)).resize((70 * big, 108 * big), Image.NEAREST)
                    if x + c.width > im.width: break
                    im.paste(c, (x, y)); x += c.width + 4
                y += ch * big + 12
            if v == 110 or os.environ.get('ZSEAM_ALLV'): im.save(os.path.join(out, n + '.webp'), quality=90)  # 165: same phases (distance-based), metrics only
            if v == 110:
                anim = []
                for i in range(0, min(len(a), len(b)), 2):
                    f = Image.new('RGB', (2 * (W + 4), H + 12), (24, 18, 26)); gg = ImageDraw.Draw(f)
                    f.paste(a[i], (0, 0)); f.paste(b[i], (W + 4, 0)); gg.text((4, H), 'sebelum', fill=(240, 220, 230)); gg.text((W + 8, H), 'sesudah', fill=(240, 220, 230))
                    anim.append(f.resize((f.width * 2, f.height * 2), Image.NEAREST))
                anim[0].save(os.path.join(out, n + '-anim.webp'), save_all=True, append_images=anim[1:], duration=33, loop=0, quality=88)
json.dump(met, open(os.path.join(out, 'metrik.json'), 'w'), indent=1)
L = ['# §24 metrik sebelum → sesudah (renderer kamar asli, 1×, 60 fps; mulai, jalan, lepas, berhenti)', '',
     'Kolom: lompatan kepala kiri-kanan antar frame (u) · rentang posisi kepala (u) · rentang garis kaki figur (u) · piksel serpihan terlepas (maks per frame) · perubahan siluet saat mulai / saat berhenti (1 − IoU).', '',
     '| Sekuens | lompatan kepala | rentang kepala | garis kaki | serpihan | mulai | berhenti |', '|---|---|---|---|---|---|---|']
for n, m in met.items():
    a, b = m['sebelum'], m['sesudah']
    L.append(f"| {n} | {a['headXJumpU']} → **{b['headXJumpU']}** | {a['headXRangeU']} → {b['headXRangeU']} | {a['feetRangeU']} → **{b['feetRangeU']}** | {a['fragPxMax']} → **{b['fragPxMax']}** | {a['startChange']} → {b['startChange']} | {a['stopChange']} → {b['stopChange']} |")
open(os.path.join(out, 'metrik.md'), 'w').write('\n'.join(L) + '\n'); print('\n'.join(L))
