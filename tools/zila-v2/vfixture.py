"""Synthetic down/up walk cels for testing the Y-axis audit (NOT art: flat blobs with known geometry).

usage: python3 tools/zila-v2/vfixture.py <out-dir> --dir down|up [--h 312] [--fault none|slip|flight|lift|limp|wobble] [--trans]

Geometry follows walk contract v2 (12 cels, cycle 60 u, 5 u per cel, pivot (112, 264), 246 px = 95 u) with a
WORLD-STILL support sole: cels 0-6 left foot on the ground (double support on contact cels 0 and 6), the root
centred between the feet, so at contact the front sole is +15 u (39 px) below the pivot. On a 272 px canvas that
sole falls off the bottom (clipped); --h 312 leaves room. Faults:
  slip    support sole moves 3.5 u per cel instead of 5 (1.5 u world slide per cel)
  flight  both soles lifted 8 px on cel 3 (no foot on the ground)
  lift    swing foot lifted 16 px (reads as a step back on Y)
  limp    right step 36 u, left 24 u
  wobble  support sole sways 4 px sideways
"""
import sys, os, math
from PIL import Image, ImageDraw
W, PX, PY, S = 224, 112, 264, 95 / 246
N, CYC = 12, 60.0
PER = CYC / N


def feet_world(k, fault):
    """world along-travel position (u) of each anatomical foot at cel k, and its lift (px)"""
    out = {}
    st = 3.5 if fault == 'slip' else PER
    lift_px = 16 if fault == 'lift' else 4
    for f, off in (('L', 0), ('R', N // 2)):
        j = (k - off) % N; cyc = (k - off) // N           # j: cel within this foot's own cycle (0 = its landing)
        land = cyc * CYC + off * PER + 15.0              # landing: 15 u ahead of the root
        if fault == 'limp' and f == 'R': land += 6.0
        if j <= N // 2:                                    # stance (incl. both contact cels)
            w, lift = land + (PER - st) * j, 0.0
        else:                                              # swing: from this stance's end to the next landing
            t = (j - N // 2) / (N // 2); w0 = land + (PER - st) * (N // 2); w1 = land + CYC
            if fault == 'limp': w1 += (-6.0 if f == 'R' else 6.0)
            w = w0 + (w1 - w0) * (0.5 - 0.5 * math.cos(math.pi * t)); lift = lift_px * math.sin(math.pi * t)
        if fault == 'flight' and k % N == 3: lift += 8
        out[f] = (w, lift)
    return out


def draw(dirn, k, fault, h, idle=False):
    im = Image.new('RGBA', (W, h), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
    sgn = 1 if dirn == 'down' else -1                    # canvas y per u of travel
    Lx = 1 if dirn == 'down' else -1                     # facing the camera Zila's left foot is on the screen's right
    bob = 0 if idle else round(2 * abs(math.cos(math.pi * (k % (N // 2)) / (N // 2))))
    swing = 0 if idle else round(6 * math.sin(2 * math.pi * k / N))
    hip_y = 176 + bob
    g.ellipse((PX - 30, 16 + bob, PX + 30, 76 + bob), fill=(200, 120, 150, 255))          # head
    g.rectangle((PX - 26, 78 + bob, PX + 26, hip_y), fill=(240, 170, 200, 255))           # body
    g.rectangle((PX - 40, 84 + bob + swing, PX - 30, 150 + bob + swing), fill=(220, 150, 180, 255))   # arms
    g.rectangle((PX + 30, 84 + bob - swing, PX + 40, 150 + bob - swing), fill=(220, 150, 180, 255))
    fw = {'L': (0.0, 0.0), 'R': (0.0, 0.0)} if idle else feet_world(k, fault)
    root = 0.0 if idle else k * PER
    for f, (w, lift) in fw.items():
        side = Lx if f == 'L' else -Lx
        x = PX + side * 15 + (4 if fault == 'wobble' and lift == 0 and k % 2 else 0)
        y = PY + sgn * (w - root) / S - lift             # sole row
        g.line((PX + side * 10, hip_y, x, y - 4), fill=(90, 60, 80, 255), width=7)        # leg
        g.rectangle((x - 7, y - 8, x + 7, y), fill=(60, 40, 50, 255))                       # shoe, sole at row y
    return im


def main():
    out = sys.argv[1]; arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    dirn, h, fault = arg('--dir', 'down'), int(arg('--h', 312)), arg('--fault', 'none')
    os.makedirs(out, exist_ok=True)
    draw(dirn, 0, fault, h, idle=True).save(os.path.join(out, f'idle-{dirn}-0.png'))
    draw(dirn, 0, fault, h, idle=True).save(os.path.join(out, f'idle-{dirn}-1.png'))
    for k in range(N): draw(dirn, k, fault, h).save(os.path.join(out, f'walk-{dirn}-{k}.png'))
    if '--trans' in sys.argv:   # placeholder transition cels (feet together, like idle): pipeline/geometry tests only
        names = [f'settle-{dirn}-{x}-{i}' for x in 'LR' for i in (0, 1)] + [f'start-{dirn}-{i}' for i in (0, 1)] + \
                [f'stop-{dirn}-{x}-{i}' for x in 'LR' for i in (0, 1, 'a', 'b')]
        for nm in names: draw(dirn, 0, fault, h, idle=True).save(os.path.join(out, nm + '.png'))


if __name__ == '__main__':
    main()
