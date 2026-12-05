#!/usr/bin/env python3
"""1x gameplay MOCK of the F1 stop alternatives (room canvas pixels: 1 px = 1 u, Zila 95 u tall).

Shows HOW FAR Zila travels after the key is released, for alternatives A, B, D and E of
tools/zila-v2/stop_alternatives.py, walking left at 110 u/s. The stop poses do not exist yet, so the
transition cels are STAND-INS taken from the R3 delivery (walk / settle / idle cels). Judge only
distance and timing here, never the poses or the foot contact of the stand-ins.
  stand-ins: ahead = walk contact cel, then idle with the root moved over the front shoe
             catch / short = the R3 settle cel of that side, then idle, root fixed
Red dot = where the key was released; green tick = 15 u past it; grey tick = where she ends.
  python3 tools/zila-v2/stop_alternatives_mock.py <r3-base-dir> <out.webp>
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import stop_alternatives as SA
import json

base, out = sys.argv[1], sys.argv[2]
S, PX, PY = 95 / 246, 112, 264
V, FPS, N, CYC = 110.0, 30, 12, 60.0
PER = CYC / N
d = json.load(open('docs/bedroom-v2/f1-review/motion-r3.json'))
snap = d['transitionSim']['left']['diagnostic']['snapToIdlePopByPhaseU']
SIDE = ['L'] * 6 + ['R'] * 6
cache = {}


def cel(name):
    if name not in cache:
        im = Image.open(os.path.join(base, name + '.png')).convert('RGBA')
        cache[name] = im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
    return cache[name]


def timeline(entries, k, frac):
    """[(t, cel name, root u travelled since release)] from 0.6 s before release to idle + 0.7 s"""
    rel_d = (N * 2 + k + frac) * PER
    fr = []
    for i in range(int(.6 * FPS)):                            # walking in at full speed
        dist = rel_d - V * (.6 - i / FPS)
        fr.append((f'walk-left-{int(dist // PER) % N}', dist - rel_d))
    row = next(r for r in SA.model(snap, PER, entries) if r['cel'] == k and abs(r['frac'] - frac) < 1e-9)
    walk, e, kind = row['walkU'], row['entry'], row['kind']
    if walk > 0:                                              # ease to 45 % speed until the entry onset
        T = walk / (V * (1 + SA.DECEL_FLOOR) / 2); i = 0
        while i / FPS < T:
            t = i / FPS; x = V * t - V * (1 - SA.DECEL_FLOOR) / (2 * T) * t * t
            fr.append((f'walk-left-{int((rel_d + x) // PER) % N}', x)); i += 1
    x0 = walk
    if kind == 'settle': tr = [(f'settle-left-{SIDE[e]}-0', x0), (f'settle-left-{SIDE[e]}-1', x0)]
    elif kind == 'ahead': tr = [(f'walk-left-{e}', x0), ('idle-left-0', x0 + snap[e])]
    else: tr = [(f'settle-left-{SIDE[e]}-0', x0), ('idle-left-0', x0)]
    for nm, x in tr: fr += [(nm, x)] * round(SA.CEL_S * FPS * 1.0 + .5)
    fr += [('idle-left-0', tr[-1][1])] * int(.7 * FPS)
    return fr, row


def main():
    room = Image.open('assets/kamar/latar-kamar-bersih.webp').convert('RGB')
    alts = [a for a in SA.ALTS if a[0] in 'ABDE']
    phases = [(0, .3), (3, .3), (5, .3), (9, .3)]
    TW, TH, HEAD, LBL = 250, 118, 24, 30
    W, H = TW * len(phases), HEAD + (LBL + TH) * len(alts)
    try: fnt = ImageFont.truetype('DejaVuSans.ttf', 11); fb = ImageFont.truetype('DejaVuSans-Bold.ttf', 12)
    except OSError: fnt = fb = ImageFont.load_default()
    tls = {(a[0], p): timeline(a[2], *p) for a in alts for p in phases}
    L = max(len(v[0]) for v in tls.values())
    frames = []
    for f in range(L):
        c = Image.new('RGB', (W, H), '#1c1420'); g = ImageDraw.Draw(c)
        g.text((8, 5), 'MOCK skala 1× · jalan ke kiri 110 u/s · pose transisi = cel R3 pengganti (nilai jarak & waktu saja) · merah = lepas, hijau = 15 u', fill='#fff', font=fnt)
        for ai, a in enumerate(alts):
            oy = HEAD + ai * (LBL + TH)
            g.text((8, oy + 4), f'{a[0]}  {a[1]}', fill='#ffd98a', font=fb)
            for pi, p in enumerate(phases):
                fr, row = tls[(a[0], p)]; nm, x = fr[min(f, len(fr) - 1)]
                ox = pi * TW; ty = oy + LBL
                c.paste(room.crop((560, 470, 560 + TW, 470 + TH)), (ox, ty))
                rx = ox + TW - 40                                 # release point (walking left)
                sx = rx - x; gy = ty + TH - 14
                sp = cel(nm); c.paste(sp, (round(sx - PX * S), round(gy - PY * S)), sp)
                g.ellipse((rx - 3, gy + 3, rx + 3, gy + 9), fill='#ff3b5c')
                g.line((rx - 15, gy + 2, rx - 15, gy + 11), fill='#3ee07a', width=2)
                if f >= len(fr) - int(.7 * FPS):                  # idle reached: mark where she stands
                    ex = rx - fr[-1][1]; g.line((ex, gy + 4, ex, gy + 11), fill='#cccccc', width=1)
                tot = row['totalU']
                g.rectangle((ox + 3, ty + 3, ox + 150, ty + 18), fill='#000000a0')
                g.text((ox + 6, ty + 4), f"lepas cel {p[0]} · total {tot:g} u", fill='#ff8fa3' if tot > 15 else '#9ff0b8', font=fnt)
                g.rectangle((ox, ty, ox + TW - 1, ty + TH - 1), outline='#ffffff30')
        frames.append(c)
    frames += [frames[-1]] * 15
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=round(1000 / FPS), loop=0, quality=88, method=4)
    frames[-1].save(out.replace('.webp', '-akhir.png'))
    print(out, len(frames), 'frames', W, 'x', H)


if __name__ == '__main__':
    main()
