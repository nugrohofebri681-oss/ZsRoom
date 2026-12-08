"""Sheets, animations and the metric table from zila-abc-evidence.cjs (real bedroom renderer, 1 u = 1 px, 60 fps).

usage: python3 tools/bedroom-v2/zila-abc-evidence.py <frames-dir> <out-dir>
  original-<dir>-<110|165>.webp   rows A (smooth, restored default), B (lemari chain), C (hybrid candidate):
                                  idle, every 3rd frame of the walk, release and stop
  belok-<from>.webp               the three turns from one direction, around the turn, rows A/B/C per turn
  outfit-right-110.webp           every outfit walking right, rows A/B/C
  original-<dir>-110-anim.webp    A | B | C side by side, real speed (every 2nd frame at 33 ms), x2
  metrik.json / metrik.md         per variant and sequence: poses, frame-to-frame change, pops, head/size/centre jitter
"""
import json, os, sys
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
M = json.load(open(os.path.join(src, 'frames.json'))); R = M['result']
LABEL = {'A0': 'A0 c690f81', 'A': 'A halus', 'B': 'B lemari', 'C': 'C hybrid', 'D': 'D baru'}
VS = [v for v in (os.environ.get('ZVS') or 'A,B,C').split(',') if v in R]
W, H, LAB, LW = 110, 120, 12, 64
load = lambda v, n: [Image.open(os.path.join(src, v, n, f)).convert('RGB') for f in sorted(os.listdir(os.path.join(src, v, n)))]

def sheet(rows, pick, path):
    im = Image.new('RGB', (LW + len(pick) * W, len(rows) * (H + LAB)), (24, 18, 26)); g = ImageDraw.Draw(im)
    for r, (label, v, n) in enumerate(rows):
        fr, meta = load(v, n), R[v][n]; y = r * (H + LAB); g.text((4, y + H // 2), label, fill=(240, 220, 230))
        for c, i in enumerate(pick):
            im.paste(fr[i], (LW + c * W, y)); g.text((LW + c * W + 2, y + H), f"{meta[i]['tag'][:5]} {meta[i]['dir'][0]}", fill=(200, 180, 200))
    im.save(path, quality=88)

STRAIGHT = [2] + list(range(6, 60, 3)) + list(range(61, 90, 4))
for d in ('down', 'left', 'right', 'up'):
    for v in (110, 165):
        n = f'original-{d}-{v}'; sheet([(LABEL[x], x, n) for x in VS], STRAIGHT, os.path.join(out, n + '.webp'))
    n = f'original-{d}-110'; seqs = [load(x, n) for x in VS]; anim = []
    for i in range(0, min(map(len, seqs)), 2):
        f = Image.new('RGB', (len(VS) * (W + 4), H + LAB), (24, 18, 26)); g = ImageDraw.Draw(f)
        for k, x in enumerate(VS): f.paste(seqs[k][i], (k * (W + 4), 0)); g.text((k * (W + 4) + 4, H), LABEL[x], fill=(240, 220, 230))
        anim.append(f.resize((f.width * 2, f.height * 2), Image.NEAREST))
    anim[0].save(os.path.join(out, n + '-anim.webp'), save_all=True, append_images=anim[1:], duration=33, loop=0, quality=85)
    turns = [f'original-{d}-{b}-110' for b in ('down', 'left', 'right', 'up') if b != d]
    sheet([(f"{LABEL[x][0]} {t.split('-')[2][0]}>{t.split('-')[3][0]}", x, t) for t in turns for x in VS], list(range(34, 76, 2)), os.path.join(out, f'belok-{d}.webp'))
sheet([(f"{LABEL[x][0]} {o}", x, f'{o}-right-110') for o in M.get('outfits', ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual']) for x in VS],
      STRAIGHT, os.path.join(out, 'outfit-right-110.webp'))

# metrics: steady walk = walk frames after the first 8. Smoothness = many poses with a small change per switch:
# stepChangeMean is the mean silhouette change (1 - IoU) over the frames where the drawing changes
def summ(fr):
    w = [f for f in fr if f['tag'] == 'jalan'][8:]; ch = [f['chg'] for f in fr[1:]]
    sw = [f['chg'] for f in w if f['chg'] > .01]   # frames where the drawn silhouette changes
    return {'poses': len({f['hash'] for f in w}), 'stepChangeMean': round(sum(sw) / max(1, len(sw)), 3),
            'walkChangeP95': sorted(f['chg'] for f in w)[int(.95 * len(w))], 'maxChange': max(ch), 'maxAt': fr[ch.index(max(ch)) + 1]['tag'],
            'headTopRangeU': max(f['top'] for f in w) - min(f['top'] for f in w), 'heightRangeU': max(f['h'] for f in w) - min(f['h'] for f in w),
            'centreJumpU': round(max(abs(b['cx'] - a['cx']) for a, b in zip(w, w[1:])), 1),
            'subpixelX': len({round(f['x'] % 1, 2) for f in w}) > 1}
met = {v: {n: summ(fr) for n, fr in R[v].items()} for v in R}
same = 'A0' in R and all([(f['hash'], f['x'], f['y']) for f in R['A0'][n]] == [(f['hash'], f['x'], f['y']) for f in R['A'][n]] for n in R['A0'])
json.dump({'A0_equals_A': same, 'metrics': met}, open(os.path.join(out, 'metrik.json'), 'w'), indent=1)
lines = ['# Metrik A / B / C (renderer kamar asli, 1×, 60 fps)', '',
         f"A (?zila=f1) identik dengan A0 (worktree commit c690f81) di semua {len(R.get('A0', {}))} sekuens: **{same}**.", '',
         'Kolom per sekuens: pose berbeda saat jalan stabil · rata-rata perubahan siluet tiap ganti gambar (1 − IoU; kecil = halus) · perubahan maks (termasuk berhenti) · lompatan pusat maks (u) · rentang tinggi (u) · rentang puncak kepala (u).', '',
         '| Sekuens | ' + ' | '.join(LABEL[v] for v in VS) + ' |', '|---|' + '---|' * len(VS)]
for n in R[VS[0]]:
    if '-' in n and n.count('-') == 2:
        lines.append(f'| {n} | ' + ' | '.join(f"{met[v][n]['poses']} · {met[v][n]['stepChangeMean']} · {met[v][n]['maxChange']} · {met[v][n]['centreJumpU']} · {met[v][n]['heightRangeU']} · {met[v][n]['headTopRangeU']}" for v in VS) + ' |')
open(os.path.join(out, 'metrik.md'), 'w').write('\n'.join(lines) + '\n')
print('A0==A', same)
