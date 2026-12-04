#!/usr/bin/env python3
"""P1 dialogue-portrait checks (docs/bedroom-v2/CODEX_BRIEF_P1_PORTRAIT.md §4).

    python3 tools/p1/check_portrait.py <folder> [--json out.json]

<folder> holds a Codex submission:
    portrait.json            framing metadata (eyeLine, chin, face box), approved:false
    {expr}.png               512x512 RGBA master
    {expr}-192.webp          192x192 runtime export with alpha

Only expressions that are present are checked; `netral` is the reference for the others.
A pass means the files fit the frame and stay consistent with each other. It does not mean
the drawing is good: the owner still reviews the art.
"""
import json, sys, math
from pathlib import Path
import numpy as np
from PIL import Image

EXPRS = ['netral', 'senang', 'malu', 'fokus', 'capek', 'sedih', 'kaget']
M, R = 512, 192
A = 40                                    # alpha threshold for "figure"
SKIN = np.array([0xf8, 0xc8, 0xa8])       # Art Bible §6 skin base


def load(p, size):
    im = Image.open(p)
    info = {'mode': im.mode, 'size': im.size, 'hasAlpha': 'A' in im.getbands()}
    im = im.convert('RGBA')
    return np.asarray(im).astype(np.int16), info, im


def psnr(a, b):
    mse = np.mean((a.astype(np.float64) - b.astype(np.float64)) ** 2)
    return 99.0 if mse == 0 else 10 * math.log10(255 ** 2 / mse)


def check(folder):
    folder = Path(folder)
    out = {'folder': str(folder), 'checks': [], 'exprs': {}}
    ok = lambda name, cond, info=None: out['checks'].append({'name': name, 'pass': bool(cond), 'info': info})
    meta_p = folder / 'portrait.json'
    meta = json.loads(meta_p.read_text()) if meta_p.exists() else {}
    ok('portrait.json ada, approved:false, eyeLine/chin/face diisi',
       meta and meta.get('approved') is False and all(k in meta for k in ('eyeLine', 'chin', 'face')), {k: meta.get(k) for k in ('eyeLine', 'chin', 'face', 'approved')})
    present = [e for e in EXPRS if (folder / f'{e}.png').exists()]
    ok('minimal potret netral ada', 'netral' in present, present)
    if 'netral' not in present:
        return out
    fx, fy, fw, fh = meta.get('face', [0, 0, 0, 0])
    ref = None
    for e in present:
        m, mi, mim = load(folder / f'{e}.png', M)
        r_p = folder / f'{e}-192.webp'
        res = {}
        ok(f'{e}: master 512×512 RGBA', mi['size'] == (M, M) and mi['hasAlpha'], mi)
        alpha = m[..., 3] > A
        ys, xs = np.nonzero(alpha)
        if not len(ys):
            ok(f'{e}: ada isi', False); continue
        top, bot, left, right = int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())
        res['bbox'] = [left, top, right, bot]
        edge = max(int(alpha[:3].sum()), int(alpha[:, :3].sum()), int(alpha[:, -3:].sum()))
        ok(f'{e}: tidak terpotong di atas/kiri/kanan (tepi 3 px kosong)', edge == 0, edge)
        ok(f'{e}: bust menyentuh tepi bawah (bahu terpotong bingkai, bukan melayang)', bot >= M - 2, bot)
        ok(f'{e}: puncak kepala 3–12% dari atas', M * .03 <= top <= M * .12, round(top / M, 3))
        # framing from metadata (Art Bible §13): eye line 42%, crown->chin 58%, chin ~66%
        if meta:
            eye, chin = meta['eyeLine'] / M, meta['chin'] / M
            ok(f'{e}: garis mata 42% ±3%', abs(eye - .42) <= .03, round(eye, 3))
            ok(f'{e}: puncak→dagu 58% ±4%, dagu 66% ±4%', abs((meta['chin'] - top) / M - .58) <= .04 and abs(chin - .66) <= .04,
               {'kepala': round((meta['chin'] - top) / M, 3), 'dagu': round(chin, 3)})
        # not a crest / emoji / flat silhouette: painted colours and skin inside the face box
        rgb = m[..., :3][alpha]
        uniq = len(np.unique((rgb // 4).astype(np.int32) @ np.array([4096, 64, 1])))
        face = m[fy:fy + fh, fx:fx + fw]
        fa = face[..., 3] > A
        skin = (np.abs(face[..., :3] - SKIN).sum(-1) < 60) & fa
        ok(f'{e}: dilukis (≥ 64 warna), ada kulit di kotak wajah (≥ 25%)', uniq >= 64 and fa.sum() and skin.sum() / max(1, fa.sum()) >= .25,
           {'warna': uniq, 'kulit': round(float(skin.sum() / max(1, fa.sum())), 3)})
        # runtime export = the master scaled down (same framing), with alpha
        if r_p.exists():
            r, ri, _ = load(r_p, R)
            down = np.asarray(mim.resize((R, R), Image.LANCZOS)).astype(np.int16)
            pa = psnr(r[..., 3], down[..., 3])
            prem = lambda x: x[..., :3] * (x[..., 3:4] / 255.0)
            pc = psnr(prem(r), prem(down))
            ok(f'{e}: ekspor 192×192 WebP beralpha = master diperkecil (PSNR ≥ 30 dB)',
               ri['size'] == (R, R) and ri['hasAlpha'] and r_p.suffix == '.webp' and pa >= 30 and pc >= 30,
               {'size': ri['size'], 'alpha': ri['hasAlpha'], 'psnrA': round(pa, 1), 'psnrRGB': round(pc, 1), 'kb': round(r_p.stat().st_size / 1024, 1)})
        else:
            ok(f'{e}: ekspor {e}-192.webp ada', False)
        # consistency with netral: same frame, only the face (and subtle pose below the chin) changes
        if e == 'netral':
            ref = (m, alpha, top, left, right)
        elif ref is not None:
            rm, ra, rtop, rleft, rright = ref
            inter, uni = (alpha & ra).sum(), (alpha | ra).sum()
            iou = inter / max(1, uni)
            chin = meta.get('chin', int(M * .66))
            above = np.zeros_like(alpha); above[:chin] = True
            above[max(0, fy - 4):fy + fh + 4, max(0, fx - 4):fx + fw + 4] = False      # face box may change
            hair_diff = (alpha != ra)[above].mean()
            rgb_diff = np.abs(m[..., :3] - rm[..., :3])[above & alpha & ra].mean() if (above & alpha & ra).any() else 0
            ok(f'{e}: siluet sama dengan netral (IoU ≥ 0,97)', iou >= .97, round(float(iou), 4))
            ok(f'{e}: kepala/rambut/jepit di atas dagu identik di luar kotak wajah (alpha ≤ 0,2%, warna Δ ≤ 3)',
               hair_diff <= .002 and rgb_diff <= 3, {'alpha': round(float(hair_diff), 5), 'rgb': round(float(rgb_diff), 2)})
            ok(f'{e}: puncak kepala & sisi ±2 px dari netral', abs(top - rtop) <= 2 and abs(left - rleft) <= 6 and abs(right - rright) <= 6,
               {'top': top - rtop, 'left': left - rleft, 'right': right - rright})
        out['exprs'][e] = res
    return out


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        print(__doc__); sys.exit(2)
    o = check(args[0])
    fails = [c for c in o['checks'] if not c['pass']]
    for c in o['checks']:
        print(('PASS ' if c['pass'] else 'FAIL ') + c['name'] + ('' if c['info'] is None else '  ' + json.dumps(c['info'], ensure_ascii=False)))
    print(f"\n{len(o['checks']) - len(fails)}/{len(o['checks'])} lolos")
    if '--json' in sys.argv:
        Path(sys.argv[sys.argv.index('--json') + 1]).write_text(json.dumps(o, indent=1, ensure_ascii=False))
    sys.exit(1 if fails else 0)
