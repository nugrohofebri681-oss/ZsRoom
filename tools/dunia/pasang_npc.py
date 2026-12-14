#!/usr/bin/env python3
"""Install Codex NPC atlases into the game (issue #183, contract docs/sprint2/KONTRAK_NPC.md, format v1.1).

  python3 tools/dunia/pasang_npc.py <paket>[=<rupa>] [...] [--keluar assets/npc] [--data dunia/data/seni-npc.js]
  python3 tools/dunia/pasang_npc.py --cek <paket>[=<rupa>]          (validate only)

A package is the folder Codex delivers per character (e.g. art/dunia/bali-gwk/review/npc-pilot-r1/pemandu):
  master-atlas.png (or atlas.png)  transparent, a grid of equal cells
  seni.json  {"npcId", "frame": [w, h], "pivotKaki": [x, y], "pixelPerUnit": p, "tinggiTargetU": u,
              "layout": {"idle": {dir: [r, c] | [[r, c], ...]}, "walk": {dir: [[r, c] x 4]}, "<pose>": {dir: [[r, c], ...]}},
              optional "langkahU": u per walk frame, "fpsPose": {pose: fps}}
  dirs are down / left / right / up. "=<rupa>" gives the ZDUNIA_RUPA id when the package uses another name.
  A v1.0 package (art/npc/<rupa>/atlas.png + npc.json {"rupa", "tinggi", "pose": {name: {"baris", "n", "fps"}}}) is read
  as the fixed grid: cell 256 x 272, pivot (128, 264), 246/95 px per unit, rows down/left/right/up, columns idle0 idle1
  walk0..walk3, one row per pose and facing: "pose": {name: {"baris", "n", "fps", "arah"} or a list of them}
  ("arah" down / left / right / up, default down). Optional "frame" / "pivotKaki" override the cell; from the
  batch after the pilot the cell is 256 x 320 with pivot (128, 304) so NPCs up to ~114 u keep 8 px above the head.

Geometry rules per filled cell (v1.1): pixelPerUnit 2 to 2.6; feet (lowest opaque row) on the pivot line ± 2 px; centre
x within ± 24 px of the pivot; head or hat within 2 px of the top edge is rejected (3-7 px warns), 8 px each side and 8 px below
the pivot; idle and walk heights = tinggiTargetU ± 8 %. Poses may rise (an arm lifting goods) but keep head width.
The walk cadence langkahU (world units the planted foot travels per walk frame) is measured from the side-view contact
frames when not given; the game then plays walk frames at speed / langkahU fps so feet do not slide.
Writes assets/npc/<rupa>.webp (lossless) + .json and regenerates dunia/data/seni-npc.js, status review / approved:false.
"""
import json, os, sys, glob, statistics
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
DIRS = ['down', 'left', 'right', 'up']
KERJA = ('kerja', 'menawarkan', 'menata', 'menari', 'menyapu', 'meracik', 'melayani', 'mengelap')   # first found = 'kerja'


def sel(v):
    return [v] if v and isinstance(v[0], int) else list(v or [])


def bbox(im, fw, fh, r, c):
    cell = im.crop((c * fw, r * fh, c * fw + fw, r * fh + fh))
    return cell, cell.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()


def langkah(im, meta):
    """Per-frame travel of the planted foot = half the heel-to-heel spread in a side-view contact frame."""
    fw, fh = meta['frame']; py = meta['pivotKaki'][1]; ppu = meta['pixelPerUnit']; out = []

    def runs(r, c):
        a = im.crop((c * fw, r * fh, c * fw + fw, r * fh + fh)).getchannel('A').load()
        rs = []
        for x in (x for x in range(fw) if any(a[x, y] > 60 for y in range(py - 9, py + 1))):
            if rs and x - rs[-1][1] <= 2: rs[-1][1] = x
            else: rs.append([x, x])
        return [q for q in rs if q[1] - q[0] >= 6]
    for d in ('left', 'right'):
        idle = sel((meta['layout'].get('idle') or {}).get(d)); one = runs(*idle[0]) if idle else []
        foot = (one[0][1] - one[0][0]) if len(one) == 1 else None          # standing, both shoes overlap: one shoe length
        spread = []
        for r, c in sel((meta['layout'].get('walk') or {}).get(d)):
            rs = runs(r, c)
            if len(rs) >= 2: cs = [(p + q) / 2 for p, q in rs]; spread.append(max(cs) - min(cs))
            elif rs and foot: spread.append(rs[-1][1] - rs[0][0] - foot)   # shoes touch: span minus one shoe
        if spread: out.append(max(spread) / ppu / 2)                    # contact frame = widest spread
    return round(statistics.median(out), 1) if out else None


def baca_meta(d):
    if os.path.exists(os.path.join(d, 'seni.json')): return json.load(open(os.path.join(d, 'seni.json')))
    v = json.load(open(os.path.join(d, 'npc.json')))                       # v1.0 fixed grid
    lay = {'idle': {dn: [[i, 0], [i, 1]] for i, dn in enumerate(DIRS)},
           'walk': {dn: [[i, c] for c in range(2, 6)] for i, dn in enumerate(DIRS)}}
    fps = {}
    for nm, ps in (v.get('pose') or {}).items():                         # one row per pose and facing ("arah", default down)
        for p in (ps if isinstance(ps, list) else [ps]):
            lay.setdefault(nm, {})[p.get('arah', 'down')] = [[p['baris'], c] for c in range(p['n'])]
            if p.get('fps'): fps.setdefault(nm, p['fps'])
    return {'rupa': v['rupa'], 'frame': v.get('frame') or [256, 272], 'pivotKaki': v.get('pivotKaki') or [128, 264],
            'pixelPerUnit': v.get('pixelPerUnit') or round(246 / 95, 4),
            'tinggiTargetU': v['tinggi'], 'layout': lay, 'langkahU': v.get('langkahU'),
            'fpsPose': fps}


def cek(arg):
    d, _, rupa = arg.partition('=')
    meta = baca_meta(d)
    rupa = rupa or meta.get('rupa') or meta['npcId']
    src = next(p for p in (os.path.join(d, 'master-atlas.png'), os.path.join(d, 'atlas.png')) if os.path.exists(p))
    im = Image.open(src).convert('RGBA')
    (fw, fh), (px, py), ppu, lay = meta['frame'], meta['pivotKaki'], meta['pixelPerUnit'], meta['layout']
    err, warn, want = [], [], meta['tinggiTargetU'] * ppu
    if not 2 <= ppu <= 2.6: err.append(f'pixelPerUnit {ppu}: harus 2 sampai 2,6')
    if im.width % fw or im.height % fh: err.append(f'atlas {im.size} bukan kelipatan sel {fw}×{fh}')
    if fh - py < 8: err.append(f'ruang di bawah pivot {fh - py}px < 8')
    walk = lay.get('walk') or {}
    if walk and all(bbox(im, fw, fh, r, c)[1] is None for v in walk.values() for r, c in sel(v)
                    if (r + 1) * fh <= im.height and (c + 1) * fw <= im.width):
        lay = dict(lay); del lay['walk']; meta['layout'] = lay              # stationary role (seller): no walk painted
    for dn in DIRS:
        if not sel((lay.get('idle') or {}).get(dn)): err.append(f'idle {dn} tidak ada')
    pose = {}
    for state, per in lay.items():
        for dn, cells in per.items():
            for r, c in sel(cells):
                if (r + 1) * fh > im.height or (c + 1) * fw > im.width: err.append(f'{state} {dn} [{r},{c}] di luar atlas'); continue
                _, bb = bbox(im, fw, fh, r, c); tag = f'{state} {dn} [{r},{c}]'
                if not bb: err.append(f'{tag}: sel kosong'); continue
                x0, y0, x1, y1 = bb
                if abs(y1 - py) > 2: err.append(f'{tag}: kaki di y {y1}, harus {py} ± 2')
                if abs((x0 + x1) / 2 - px) > 24: err.append(f'{tag}: tengah x {(x0 + x1) / 2:.0f}, harus {px} ± 24')
                if y0 <= 2: err.append(f'{tag}: kepala/topi menyentuh tepi atas ({y0}px), terpotong: sel terlalu pendek')
                elif y0 < 8: warn.append(f'{tag}: kepala/topi {y0}px dari tepi atas (min 8)')
                if x0 < 8 or x1 > fw - 8: err.append(f'{tag}: menyentuh tepi samping')
                if state in ('idle', 'walk') and abs((y1 - y0) - want) > want * 0.08:
                    err.append(f'{tag}: tinggi {(y1 - y0) / ppu:.1f} u, target {meta["tinggiTargetU"]} u ± 8 %')
    for state in lay:
        if state not in ('idle', 'walk'):
            pose[state] = {dn: sel(v) for dn, v in lay[state].items()}
    alias = next((p for p in KERJA if p in pose), None)
    if alias and 'kerja' not in pose: pose['kerja'] = pose[alias]
    return rupa, meta, im, err, pose, warn


def fps_pose(meta, pose):
    out = dict(meta.get('fpsPose') or {})
    ms = (meta.get('previewTiming') or {}).get('vendorMs')                 # Codex preview timing for the activity pose
    if ms:
        for k in pose: out.setdefault(k, round(1000 / statistics.mean(ms), 2))
    return out


def tulis_data(out_dir, data):
    entries = {}
    for f in sorted(glob.glob(os.path.join(out_dir, '*.json'))):
        m = json.load(open(f)); entries[m['rupa']] = m
    with open(data, 'w') as fh:
        fh.write('/* GENERATED by tools/dunia/pasang_npc.py from assets/npc/*.json, do not edit. NPC atlases (#183), status review,\n'
                 ' * approved:false until the owner approves the style. Format: docs/sprint2/KONTRAK_NPC.md. */\n')
        fh.write('const ZDUNIA_NPC_SENI = ' + json.dumps(entries, ensure_ascii=False, separators=(',', ':')) + ';\n')
    return len(entries)


def main(a):
    only = '--cek' in a
    out = a[a.index('--keluar') + 1] if '--keluar' in a else os.path.join(ROOT, 'assets/npc')
    data = a[a.index('--data') + 1] if '--data' in a else os.path.join(ROOT, 'dunia/data/seni-npc.js')
    args = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or a[i - 1] not in ('--keluar', '--data'))]
    bad = 0
    for arg in args:
        rupa, meta, im, err, pose, warn = cek(arg)
        step = meta.get('langkahU') or langkah(im, meta)
        print(f'{rupa}: {"OK" if not err else "GAGAL"}  sel {meta["frame"]} pivot {meta["pivotKaki"]} {meta["pixelPerUnit"]} px/u, '
              f'langkah {step} u/frame, pose {sorted(pose)}'); [print('  ' + e) for e in err[:12]]
        if warn: print(f'  peringatan: {len(warn)} sel dengan ruang kepala < 8 px (min {min(int(w.split("topi ")[1].split("px")[0]) for w in warn)} px); minta sel lebih tinggi')
        if err: bad += 1; continue
        if only: continue
        os.makedirs(out, exist_ok=True); rel = os.path.relpath(out, ROOT).replace(os.sep, '/')
        im.save(os.path.join(out, rupa + '.webp'), lossless=True, quality=100)
        lay = meta['layout']
        json.dump({'rupa': rupa, 'src': f'{rel}/{rupa}.webp', 'tinggi': meta['tinggiTargetU'], 'frame': meta['frame'],
                   'pivot': meta['pivotKaki'], 'pxPerUnit': meta['pixelPerUnit'], 'langkah': step or 10,
                   'idle': {dn: sel(v) for dn, v in lay['idle'].items()}, 'walk': {dn: sel(v) for dn, v in (lay.get('walk') or {}).items()},
                   'pose': pose, 'fpsPose': fps_pose(meta, pose), 'paket': meta.get('npcId'), 'status': 'review', 'approved': False},
                  open(os.path.join(out, rupa + '.json'), 'w'), indent=1)
    if not only and args:
        print('seni-npc.js:', tulis_data(out, data), 'rupa')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    main(sys.argv[1:])
