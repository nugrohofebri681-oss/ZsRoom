#!/usr/bin/env python3
"""Sanur prototype art (Bali concept B) — painted at a 768x512 pixel board, exported x2.

    python3 tools/sanur/paint_sanur.py            # writes assets/bali-sanur-poc/*

The distant vista (sky, sunrise, mountains, sea, the three jukung) and the kite
warung / shore garden / stone lamp are taken from the existing Sanur painting
(assets/bali/sanur.webp, left untouched) and re-pixelated on the same board. The
near sea, surf, wet and dry sand, palm shadows, kite mat, bench, parasol and
beached jukung are painted here, procedurally, in the same palette. Everything
is quantised to one palette and doubled with nearest-neighbour, so the result has
uniform 2 px clusters like the bedroom.

Outputs (1536x1024 world, 1 unit = 1 px):
  ground.webp        vista + sea + beach + ground decals and contact shadows
  obj-<id>.webp      props drawn y-sorted with the characters (anchor = feet)
  depan.webp         foreground occluders (always on top)
  manifest.json      anchors, collision boxes, walk polygon, hotspots
  review-clean.webp, review-ruler.webp   composites for review only
Deterministic: fixed random seed.
"""
import json, math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = os.path.join(ROOT, 'assets', 'bali', 'sanur.webp')
OUT = os.path.join(ROOT, 'assets', 'bali-sanur-poc')
W, H = 768, 512          # painting board; exported x2 -> 1536x1024
K = 2
rng = random.Random(7)
nrng = np.random.default_rng(7)

orig = Image.open(SRC).convert('RGB')
OX0, OY0, OX1, OY1 = 300, 110, 1440, 400          # vista crop in the old painting
LEFT_CUT = 326                                     # old fence/lamps start below this row for x < 760
VS = W / (OX1 - OX0)                                # 0.6737
VH = round((OY1 - OY0) * VS)                        # vista height on the board (~195)


def rgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


# ------------------------------------------------------------------ noise
def value_noise(w, h, cell, seed):
    g = np.random.default_rng(seed).random((h // cell + 3, w // cell + 3))
    ys, xs = np.mgrid[0:h, 0:w]
    fx, fy = xs / cell, ys / cell
    x0, y0 = fx.astype(int), fy.astype(int)
    tx, ty = fx - x0, fy - y0
    tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    a, b = g[y0, x0], g[y0, x0 + 1]
    c, d = g[y0 + 1, x0], g[y0 + 1, x0 + 1]
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty


def fbm(w, h, seed, cells=(48, 20, 8, 3), amps=(.45, .3, .17, .08)):
    return sum(a * value_noise(w, h, c, seed + i) for i, (c, a) in enumerate(zip(cells, amps)))


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0


def bayer(w, h):
    return np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]


# ------------------------------------------------------------------ palette (sampled from the old painting)
def sample(box):
    c = np.asarray(orig.crop(box)).reshape(-1, 3).astype(float)
    return tuple(int(v) for v in np.median(c, axis=0))


SAND_LIT = sample((1000, 480, 1080, 505))   # (253,195,123) sunlit beach near the surf
SAND_MID = sample((900, 850, 1100, 900))    # (239,163,106) plaza sand nearer the camera
SAND = [mix(SAND_MID, (150, 80, 90), .28), mix(SAND_MID, (170, 100, 100), .12), SAND_MID,
        SAND_LIT, mix(SAND_LIT, (255, 236, 190), .45)]
SHADOW = rgb('#6a4c8c')        # violet palm shadow, like the plaza in the old Sanur
OUTLINE = rgb('#3a1d24')
WOOD = [rgb('#4a2a22'), rgb('#6e3f2a'), rgb('#9a5d36'), rgb('#c48450'), rgb('#e0a868')]
TEAL = [rgb('#0f5f7a'), rgb('#178ea0'), rgb('#36b8bf'), rgb('#6fd8d2'), rgb('#b8f2e6')]
FOAM = rgb('#fff6e8')


# ------------------------------------------------------------------ board
def shore_y(x):
    """Waterline (board px). Gentle bay: further up on the left (sun side), lower on the right."""
    return 214 + 10 * math.sin(x / W * math.pi * 1.6 + .5) + 8 * (x / W) + 2.2 * math.sin(x / 23.0) + 1.3 * math.sin(x / 9.0 + 1)


def paint_ground():
    img = np.zeros((H, W, 3), float)
    # ---- dry sand: soft golden base with clustered tone patches (no global dithering)
    ys, xs = np.mgrid[0:H, 0:W]
    base_t = np.clip((ys - 200) / 300.0, 0, 1)
    pal = np.array(SAND, float)
    img[:] = (pal[2] * (1 - base_t[..., None]) + pal[3] * base_t[..., None])
    n1 = value_noise(W, H, 14, 11) * .6 + value_noise(W, H, 5, 12) * .4
    n2 = value_noise(W, H, 9, 13)
    img[n1 > .64] = img[n1 > .64] * .72 + pal[4] * .28          # sunlit ripple crests
    img[n1 < .30] = img[n1 < .30] * .78 + pal[1] * .22          # slight hollows
    # wind ripples: thin, wavy, sparse
    wav = np.sin((ys + 3.5 * np.sin(xs / 17.0) + 2 * value_noise(W, H, 20, 14) * 6) * 2 * math.pi / 11.0)
    rip = (wav > .93) & (n2 > .35)
    img[rip] = img[rip] * .7 + pal[1] * .3
    # grains
    g = np.random.default_rng(5).random((H, W))
    img[g > .985] = pal[4]
    img[g < .012] = pal[1]
    # wet sand band + surf, column by column
    for x in range(W):
        sy = shore_y(x)
        for y in range(int(sy) - 30, int(sy) + 18):
            if y < 0 or y >= H: continue
            d = y - sy
            if d >= 0:   # wet sand, darker and a bit glossy, reflecting the sky
                t = max(0.0, 1 - d / 15.0)
                wet = mix(rgb('#c98f78'), rgb('#b88aa8'), .35)
                img[y, x] = np.array(mix(tuple(img[y, x]), wet, .9 * t ** .7))
                if 1 < d < 4: img[y, x] = np.array(mix(tuple(img[y, x]), rgb('#f3c9b8'), .5))
                if d < 6 and (x * 7 + y * 3) % 23 == 0:
                    img[y, x] = np.array(rgb('#f6d6c6'))
    # ---- sea between the vista and the waterline
    vista = orig.crop((OX0, OY0, OX1, OY1)).resize((W, VH), Image.LANCZOS)
    va = np.asarray(vista).astype(float)
    bottom = va[-3:].mean(axis=0)
    sea_noise = fbm(W, H, 31, (16, 6, 2), (.5, .35, .15))
    vb = vista_bottom_rows()
    for x in range(W):
        bottom[x] = va[max(0, vb[x] - 9):vb[x] - 4, x].mean(axis=0)
    # the sun path in the old vista is orange: do not drag that colour into the shallows
    cool = bottom[:, 2] > bottom[:, 0] + 10
    water = np.median(bottom[cool], axis=0)
    warm = ~cool
    bottom[warm] = bottom[warm] * .25 + water * .75
    k = 21   # smooth along x so the painted water has no vertical streaks
    padded = np.pad(bottom, ((k, k), (0, 0)), mode='edge')
    bottom = np.array([padded[i:i + 2 * k + 1].mean(axis=0) for i in range(W)])
    for x in range(W):
        sy = shore_y(x)
        top = vb[x] - 1
        for y in range(top, int(sy) + 1):
            t = (y - top) / max(1.0, sy - top)
            base = mix(tuple(bottom[x]), TEAL[2], min(1, t * 1.3))
            base = mix(base, TEAL[3], max(0, t - .45) * 1.4)
            base = mix(base, TEAL[4], max(0, t - .8) * 2.0)
            v = sea_noise[y, x]
            if v > .64: base = mix(base, (255, 255, 255), .22)
            if v < .30: base = mix(base, TEAL[1], .3)
            # small wave crests drifting to the shore
            if (y + int(3 * math.sin(x / 13.0))) % 9 == 0 and (x // 6 + y) % 5 < 3:
                base = mix(base, (235, 255, 250), .45)
            img[y, x] = np.array(base)
        # surf: three scalloped foam lines
        for k, off in enumerate((2.5, 9, 17)):
            fy = sy - off - 2.2 * math.sin(x / (7 + k * 3) + k) - 1.2 * math.sin(x / 3.1 + k)
            for yy in (int(fy), int(fy) + 1):
                if 0 <= yy < H and yy < sy + 1 and (k == 0 or (x // (5 + k)) % 3 != 0):
                    img[yy, x] = np.array(mix(FOAM, TEAL[4], .12 * k))
        # sun glitter continuing the path in the vista: sparse sparkles, fading towards the shore
        sun_x = (520 - OX0) * VS
        for y in range(top, int(sy) - 4):
            t = (y - top) / max(1, sy - top)
            if abs(x - sun_x) < 22 * (1 - t) + 3 and nrng.random() < .10 * (1 - t):
                img[y, x] = np.array(rgb('#ffe2a8'))
    for x in range(W):
        img[:vb[x], x] = va[:vb[x], x]
        for j in range(1, 5):          # 4 px cross-fade into the painted water
            y = vb[x] - 1 + j
            if y < H:
                t = j / 5.0
                img[y, x] = va[min(VH - 1, vb[x] - 1), x] * (1 - t) + img[y, x] * t
    return img


def vista_bottom_rows():
    """Row (board px) where the old vista stops, per column: higher on the left (old fence), smooth step."""
    full = VH
    left = round((LEFT_CUT - OY0) * VS)
    edge = (760 - OX0) * VS
    out = []
    for x in range(W):
        t = min(1, max(0, (x - edge + 30) / 60.0))
        v = left * (1 - t) + full * t
        # far left: the old painting has a shrub on the water there; stop the vista above it
        far = round((276 - OY0) * VS)
        u = min(1, max(0, (x - 50) / 30.0))
        v = far * (1 - u) + v * u
        out.append(int(round(v)))
    return out


def to_img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB')


# ------------------------------------------------------------------ painted decals on the ground layer
def multiply_shadow(base, mask, strength=.55, col=SHADOW):
    """mask: L image 0..255; darken base towards a violet tone (like the old plaza's palm shadows)."""
    m = np.asarray(mask).astype(float)[..., None] / 255.0 * strength
    a = np.asarray(base).astype(float)
    tint = a * (np.array(col, float) / 255.0) * 1.05
    return to_img(a * (1 - m) + tint * m)


def palm_shadow(mask, cx, cy, size, rot, seed):
    """Palm crown shadow: 7-8 drooping fronds of uneven length, filled leaflet blades,
    stretched towards the camera because the sun sits low over the sea."""
    r = random.Random(seed)
    d = ImageDraw.Draw(mask)
    n = r.choice((7, 8))
    for i in range(n):
        a = rot + i * 2 * math.pi / n + r.uniform(-.35, .35)
        L = size * r.uniform(.55, 1.05)
        droop = r.uniform(.25, .6) * (1 if r.random() < .5 else -1)
        pts = []
        for s_ in range(0, 26):
            t = s_ / 25
            px = cx + math.cos(a + droop * t * t) * L * t
            py = cy + math.sin(a + droop * t * t) * L * t * 1.5
            pts.append((px, py))
        d.line(pts, fill=255, width=2)
        for s_ in range(2, 25):
            t = s_ / 25
            px, py = pts[s_]
            ll = size * .3 * math.sin(math.pi * min(1, t * 1.1)) * r.uniform(.7, 1.1) + 1
            for side in (-1, 1):
                if r.random() < .12: continue            # gaps between leaflets, like a real frond
                aa = a + droop * t * t + side * (1.25 - .35 * t)
                tip = (px + math.cos(aa) * ll, py + math.sin(aa) * ll * 1.5)
                mid = (px + math.cos(aa) * ll * .5 + math.cos(a) * 1.5, py + math.sin(aa) * ll * .75 + math.sin(a) * 2)
                d.polygon([(px, py), mid, tip, (mid[0] + math.cos(a) * 1.5, mid[1] + math.sin(a) * 1.5)], fill=255)
    d.ellipse([cx - 4, cy - 3, cx + 4, cy + 3], fill=255)
    return mask


def footprints(d, x0, y0, x1, y1, n):
    for i in range(n):
        t = i / (n - 1)
        x = x0 + (x1 - x0) * t + (3 if i % 2 else -3)
        y = y0 + (y1 - y0) * t
        d.ellipse([x - 1.5, y - 2.5, x + 1.5, y + 2.5], fill=SAND[0])
        d.point((x, y - 2), fill=SAND[1])


def shell(d, x, y, kind):
    if kind == 0:   # cowrie
        d.ellipse([x - 2, y - 1, x + 2, y + 1], fill=rgb('#fbe9dc'), outline=rgb('#b07a72'))
    elif kind == 1:  # starfish
        for k in range(5):
            a = -math.pi / 2 + k * 2 * math.pi / 5
            d.line([(x, y), (x + 3 * math.cos(a), y + 3 * math.sin(a))], fill=rgb('#f08a5d'))
        d.point((x, y), fill=rgb('#ffd2a0'))
    else:            # tiny pebble cluster
        for dx, dy in ((0, 0), (2, 1), (-2, 1)):
            d.point((x + dx, y + dy), fill=rgb('#8d6f70'))


def kite_mat(ground, cx, cy):
    """Woven tikar with a folded kite and a string spool: the kite-activity spot."""
    d = ImageDraw.Draw(ground)
    w, h = 46, 26
    d.rectangle([cx - w // 2 + 2, cy - h // 2 + 3, cx + w // 2 + 2, cy + h // 2 + 3], fill=mix(SAND[0], SHADOW, .3))
    d.rectangle([cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2], fill=rgb('#d9b57e'), outline=rgb('#8a5a3a'))
    for x in range(cx - w // 2 + 2, cx + w // 2, 3):
        d.line([(x, cy - h // 2 + 1), (x, cy + h // 2 - 1)], fill=rgb('#c49a62'))
    for y in range(cy - h // 2 + 2, cy + h // 2, 4):
        d.line([(cx - w // 2 + 1, y), (cx + w // 2 - 1, y)], fill=rgb('#e8cc95'))
    d.rectangle([cx - w // 2 + 3, cy - h // 2 + 3, cx + w // 2 - 3, cy + h // 2 - 3], outline=rgb('#b04a4a'))
    # kite (diamond, Balinese colours) lying on the mat
    kx, ky = cx - 7, cy - 1
    poly = [(kx, ky - 10), (kx + 9, ky), (kx, ky + 10), (kx - 9, ky)]
    d.polygon(poly, fill=rgb('#f2a33a'), outline=OUTLINE)
    d.polygon([(kx, ky - 10), (kx + 9, ky), (kx, ky)], fill=rgb('#e2506a'))
    d.polygon([(kx, ky + 10), (kx - 9, ky), (kx, ky)], fill=rgb('#3a8fd0'))
    d.line([(kx, ky - 10), (kx, ky + 10)], fill=OUTLINE); d.line([(kx - 9, ky), (kx + 9, ky)], fill=OUTLINE)
    tail = [(kx, ky + 10)] + [(kx + 4 + i * 3, ky + 11 + (i % 2) * 2) for i in range(6)]
    d.line(tail, fill=rgb('#e2506a'))
    # spool and string loop
    sx, sy = cx + 13, cy + 2
    d.ellipse([sx - 4, sy - 3, sx + 4, sy + 3], fill=WOOD[3], outline=OUTLINE)
    d.ellipse([sx - 2, sy - 1, sx + 2, sy + 1], fill=rgb('#f6efe0'))
    d.arc([sx - 14, sy - 8, sx + 6, sy + 10], 200, 330, fill=rgb('#f6efe0'))


# ------------------------------------------------------------------ props (painted)
def outline_rgba(im):
    """1 px dark outline around the opaque area (pixel-art look)."""
    a = np.asarray(im.getchannel('A')) > 0
    grown = a.copy()
    grown[1:] |= a[:-1]; grown[:-1] |= a[1:]; grown[:, 1:] |= a[:, :-1]; grown[:, :-1] |= a[:, 1:]
    edge = grown & ~a
    arr = np.asarray(im).copy()
    arr[edge] = OUTLINE + (255,)
    return Image.fromarray(arr, 'RGBA')


def bench():
    im = Image.new('RGBA', (52, 26)); d = ImageDraw.Draw(im)
    # legs
    for x in (5, 44):
        d.rectangle([x, 12, x + 3, 24], fill=WOOD[1])
    # seat top (visible from above): 3 planks
    for i, c in enumerate((WOOD[3], WOOD[4], WOOD[3])):
        d.rectangle([1, 8 + i * 3, 50, 10 + i * 3], fill=c)
    d.line([(1, 17), (50, 17)], fill=WOOD[1])          # seat front edge
    d.rectangle([1, 17, 50, 19], fill=WOOD[2])
    # backrest (behind the seat, i.e. further from camera = higher)
    d.rectangle([3, 1, 48, 3], fill=WOOD[3]); d.rectangle([3, 4, 48, 5], fill=WOOD[2])
    for x in (6, 45):
        d.rectangle([x, 3, x + 1, 8], fill=WOOD[1])
    return outline_rgba(im)


def parasol():
    """Woven beach shelter seen from above: octagon roof with radial thatch, pole visible below."""
    im = Image.new('RGBA', (70, 74)); d = ImageDraw.Draw(im)
    cx, cy, r = 35, 26, 30
    d.rectangle([cx - 1, cy, cx + 1, 70], fill=WOOD[1])
    pts = [(cx + r * math.cos(a), cy + r * .62 * math.sin(a)) for a in [i * math.pi / 4 + math.pi / 8 for i in range(8)]]
    d.polygon(pts, fill=rgb('#c9924e'))
    for i in range(16):
        a = i * math.pi / 8
        d.line([(cx, cy), (cx + r * math.cos(a), cy + r * .62 * math.sin(a))], fill=rgb('#a96f37') if i % 2 else rgb('#e0b06a'))
    d.ellipse([cx - 4, cy - 3, cx + 4, cy + 3], fill=rgb('#7a4a2a'))
    # fringe on the near (lower) edge
    for i in range(0, 61, 3):
        x = cx - r + i
        yy = cy + r * .62 * math.sqrt(max(0, 1 - ((x - cx) / r) ** 2))
        d.line([(x, yy - 1), (x, yy + 3)], fill=rgb('#b07a3e'))
    d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=rgb('#f2c46c'))
    return outline_rgba(im)


def jukung():
    """Beached Balinese jukung, 3/4 from above: we see the inside of the hull, the white
    side with painted stripes, the swordfish bow, and the two bamboo outrigger floats."""
    im = Image.new('RGBA', (156, 66)); d = ImageDraw.Draw(im)
    bam, bam_d = rgb('#e3cc92'), rgb('#9c7b48')
    # far float (further from camera = higher on screen) and its arms
    d.rounded_rectangle([18, 6, 134, 10], 2, fill=bam); d.line([(20, 10), (132, 10)], fill=bam_d)
    for x in (48, 104):
        d.line([(x, 9), (x + 3, 16), (x + 4, 24)], fill=rgb('#b8323c'), width=3)
    # hull side (visible face) — white with blue band and red pinstripe
    side = [(8, 30), (24, 37), (70, 40), (118, 38), (146, 30), (150, 33), (142, 42), (118, 48), (70, 50), (24, 47), (10, 38)]
    d.polygon(side, fill=rgb('#e9e4ee'))
    d.polygon([(12, 37), (24, 42), (70, 45), (118, 43), (144, 36), (142, 42), (118, 48), (70, 50), (24, 47), (10, 38)], fill=rgb('#2c66b0'))
    d.line([(12, 34), (24, 39), (70, 42), (118, 40), (146, 32)], fill=rgb('#d8343e'), width=1)
    d.line([(20, 46), (70, 49), (118, 47)], fill=rgb('#1e4a86'))
    # hull top: rim + inside, seen from above
    top = [(8, 30), (22, 24), (70, 21), (118, 22), (146, 28), (146, 30), (118, 38), (70, 40), (24, 37)]
    d.polygon(top, fill=rgb('#f7f3ea'))
    d.polygon([(24, 29), (70, 25), (118, 26), (136, 29), (118, 34), (70, 36), (26, 33)], fill=rgb('#7b4a2c'))
    d.polygon([(30, 30), (70, 27), (116, 28), (128, 30), (116, 32), (70, 33)], fill=rgb('#94603a'))
    for x in (52, 78, 104):
        d.line([(x, 26), (x, 35)], fill=rgb('#c88a52'))
    # swordfish bow + painted eye, stern tip
    d.polygon([(144, 27), (156, 24), (152, 29), (148, 31)], fill=rgb('#d8343e'))
    d.ellipse([137, 30, 143, 35], fill=rgb('#ffffff')); d.ellipse([139, 31, 142, 34], fill=OUTLINE)
    d.polygon([(8, 30), (1, 25), (6, 32)], fill=rgb('#d8343e'))
    # near arms and float (closest to camera, drawn last)
    for x in (48, 104):
        d.line([(x + 4, 44), (x + 3, 54), (x, 60)], fill=rgb('#b8323c'), width=3)
    d.rounded_rectangle([18, 58, 134, 63], 2, fill=bam); d.line([(20, 63), (132, 63)], fill=bam_d)
    # rope coil and a paddle lying on the far side
    d.ellipse([66, 13, 78, 18], outline=rgb('#efe0b8'))
    d.line([(84, 15), (108, 12)], fill=WOOD[3], width=2)
    return outline_rgba(im)


def sandcastle(d, x, y):
    s, dk, lt = rgb('#e8b06e'), rgb('#b77a4c'), rgb('#ffd9a0')
    d.ellipse([x - 16, y - 4, x + 16, y + 6], fill=dk)                      # moat shadow
    d.ellipse([x - 13, y - 5, x + 13, y + 3], fill=rgb('#9fd6d0'))          # a little water in the moat
    d.rectangle([x - 9, y - 12, x + 9, y], fill=s); d.rectangle([x - 9, y - 12, x + 9, y - 9], fill=lt)
    for tx in (-9, 5):
        d.rectangle([x + tx, y - 18, x + tx + 4, y - 6], fill=s); d.rectangle([x + tx, y - 18, x + tx + 4, y - 16], fill=lt)
    d.rectangle([x - 2, y - 22, x + 2, y - 10], fill=s); d.rectangle([x - 2, y - 22, x + 2, y - 20], fill=lt)
    d.line([(x, y - 22), (x, y - 28)], fill=WOOD[1]); d.polygon([(x, y - 28), (x + 6, y - 26), (x, y - 24)], fill=rgb('#e2506a'))
    d.rectangle([x - 2, y - 5, x + 2, y], fill=dk)


def canang(d, x, y):
    """Canang sari: small square palm-leaf tray with flowers, Balinese daily offering."""
    d.rectangle([x - 4, y - 3, x + 4, y + 3], fill=rgb('#7fae3c'), outline=rgb('#3f6a22'))
    for dx, dy, c in ((-2, -1, '#f6f0f0'), (2, -1, '#f2a33a'), (-2, 1, '#e2506a'), (2, 1, '#8c5ad0'), (0, 0, '#ffe46a')):
        d.point((x + dx, y + dy), fill=rgb(c))


def coconut(d, x, y):
    d.ellipse([x - 3, y - 3, x + 3, y + 2], fill=rgb('#5e7d2a'), outline=rgb('#2e3e14'))
    d.point((x - 1, y - 2), fill=rgb('#9fc25a'))


def seaweed(d):
    r = random.Random(9)
    for i in range(70):
        x = r.randint(10, W - 10)
        y = shore_y(x) + r.uniform(3, 9)
        c = rgb('#5c6b2c') if r.random() < .6 else rgb('#8a5a3a')
        d.line([(x, y), (x + r.randint(2, 5), y + r.choice((-1, 0, 1)))], fill=c)


def cut(box, polys=None, key=None, top_ragged=None, scale=.33):
    """Cut a piece of the old painting with a polygon / colour-key mask and re-pixelate it."""
    c = orig.crop(box).convert('RGBA')
    w, h = c.size
    m = Image.new('L', (w, h), 0); md = ImageDraw.Draw(m)
    if polys:
        for p in polys:
            md.polygon([(x - box[0], y - box[1]) for x, y in p], fill=255)
    else:
        md.rectangle([0, 0, w, h], fill=255)
    a = np.asarray(m).copy()
    px = np.asarray(c.convert('RGB')).astype(int)
    if key:
        a[key(px)] = 0
    if top_ragged is not None:   # foliage top: ragged edge
        r = random.Random(3)
        for x in range(w):
            cut_y = top_ragged + int(6 * math.sin(x / 11) + r.randint(-4, 4))
            a[:max(0, cut_y), x] = 0
    # keep the biggest blob only (drop specks left by the colour key)
    m = Image.fromarray(a.astype(np.uint8))
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    c.putalpha(m)
    nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
    small = c.resize((nw, nh), Image.LANCZOS)
    al = np.asarray(small.getchannel('A'))
    small.putalpha(Image.fromarray(((al > 110) * 255).astype(np.uint8)))
    return small


def is_water_or_sky(px):
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    blue = (b > r + 12) & (b > 110)
    foam = (r > 215) & (g > 215) & (b > 215)
    return blue | foam


# ------------------------------------------------------------------ build
def build():
    os.makedirs(OUT, exist_ok=True)
    ground = to_img(paint_ground())

    # props first, so their contact shadows can be painted onto the ground
    props = {}
    # kite warung from the old Sanur (with its plants and hanging kites)
    props['warung'] = dict(img=cut((0, 200, 340, 524),
                                   polys=[[(0, 212), (60, 200), (150, 206), (230, 214), (300, 236), (330, 280), (338, 330),
                                           (334, 420), (322, 470), (316, 524), (0, 524)]],
                                   key=is_water_or_sky, top_ragged=14, scale=.36), x=0, foot=300)
    # right shore garden: rocks, flowering shrubs, a stone lamp and a short fence
    props['taman'] = dict(img=cut((1085, 380, 1440, 524),
                                  polys=[[(1100, 524), (1098, 480), (1120, 452), (1170, 430), (1215, 404), (1300, 384),
                                          (1440, 380), (1440, 524)]],
                                  key=is_water_or_sky, scale=.42), x=W - 144, foot=262)
    lamp_poly = [[(481, 368), (462, 388), (500, 388)], [(466, 388), (496, 388), (496, 426), (466, 426)],
                 [(468, 425), (494, 425), (494, 434), (468, 434)], [(452, 432), (508, 432), (508, 447), (452, 447)],
                 [(456, 447), (504, 447), (504, 506), (456, 506)], [(450, 505), (510, 505), (510, 517), (450, 517)]]
    lamp = cut((448, 366, 512, 518), polys=lamp_poly, scale=.40)
    props['lampu-kiri'] = dict(img=lamp, x=196, foot=262)
    props['lampu-tengah'] = dict(img=lamp, x=470, foot=280)
    props['bangku'] = dict(img=bench(), x=548, foot=372)
    props['payung'] = dict(img=parasol(), x=610, foot=352)
    props['jukung'] = dict(img=jukung(), x=520, foot=470)

    # ---- ground decals
    sh = Image.new('L', (W, H), 0)
    palm_shadow(sh, 64, 345, 70, .3, 1)
    palm_shadow(sh, 706, 392, 74, 1.1, 2)
    palm_shadow(sh, 288, 470, 56, 2.0, 4)
    # trunk shadows: long, thin, coming from palms just outside the frame
    td = ImageDraw.Draw(sh)
    td.line([(0, 268), (64, 345)], fill=255, width=4)
    td.line([(W, 300), (706, 392)], fill=255, width=4)
    td.line([(250, H), (288, 470)], fill=255, width=4)
    # dither the shadow edge instead of blurring it
    sa = np.asarray(sh).astype(float) / 255.0
    sa = (sa > .5).astype(float)
    sh = Image.fromarray((sa * 255).astype(np.uint8))
    ground = multiply_shadow(ground, sh, .5)

    d = ImageDraw.Draw(ground)
    footprints(d, 300, 250, 372, 318, 9)
    footprints(d, 316, 254, 388, 320, 9)
    for (x, y, k) in [(240, 236, 0), (262, 241, 2), (430, 236, 1), (455, 240, 0), (520, 246, 2), (182, 240, 1),
                      (610, 242, 0), (640, 250, 2), (360, 236, 0), (120, 470, 2), (690, 470, 0)]:
        shell(d, x, y, k)
    kite_mat(ground, 384, 330)
    seaweed(d)
    sandcastle(d, 196, 430)
    for x, y in ((214, 266), (488, 284)):   # offerings at the lamp feet
        canang(d, x, y)
    for x, y in ((540, 382), (548, 386), (690, 362)):
        coconut(d, x, y)
    # driftwood log near the shore garden
    d.line([(590, 268), (640, 262)], fill=WOOD[2], width=4); d.line([(590, 266), (640, 260)], fill=WOOD[3], width=1)
    d.line([(612, 262), (618, 254)], fill=WOOD[2], width=2)

    # contact shadows under props (painted on the ground, violet like palm shadows)
    cs = Image.new('L', (W, H), 0); cd = ImageDraw.Draw(cs)
    for k, p in props.items():
        im = p['img']; x0 = p['x']; fy = p['foot']
        cd.ellipse([x0 + 2, fy - 6, x0 + im.width - 2, fy + 5], fill=255)
    ground = multiply_shadow(ground, cs, .45)

    # ---- quantise everything to one palette (taken from the old painting + painted colours)
    probe = Image.new('RGB', (W * 2, H))
    probe.paste(ground, (0, 0))
    strip = orig.resize((W, H), Image.LANCZOS)
    probe.paste(strip, (W, 0))
    pal_img = probe.quantize(colors=160, method=Image.MEDIANCUT, dither=Image.NONE)

    def q(im):
        if im.mode == 'RGBA':
            a = im.getchannel('A')
            rgbim = im.convert('RGB').quantize(palette=pal_img, dither=Image.NONE).convert('RGB')
            rgbim.putalpha(a)
            return rgbim
        return im.quantize(palette=pal_img, dither=Image.NONE).convert('RGB')

    up = lambda im: im.resize((im.width * K, im.height * K), Image.NEAREST)
    ground_q = up(q(ground))
    ground_q.save(os.path.join(OUT, 'ground.webp'), lossless=True)

    manifest = {'id': 'bali-sanur', 'world': [W * K, H * K], 'source': 'tools/sanur/paint_sanur.py',
                'units': {'zila': 95, 'febri': 99}, 'props': {}, 'note': 'prototype art, not approved'}
    comp = ground_q.convert('RGBA')
    layers = []
    for k, p in props.items():
        im = up(q(p['img']))
        im.save(os.path.join(OUT, f'obj-{k}.webp'), lossless=True)
        x, foot = p['x'] * K, p['foot'] * K
        manifest['props'][k] = {'src': f'obj-{k}.webp', 'x': x, 'y': foot - im.height, 'w': im.width, 'h': im.height, 'foot': foot}
        layers.append((foot, im, x, foot - im.height))

    # ---- foreground: plumeria + frangipani bushes in the two near corners (from the old painting)
    fg = Image.new('RGBA', (W, H))
    bush = cut((0, 640, 430, 960), polys=[[(0, 650), (60, 700), (170, 790), (300, 860), (420, 925), (430, 960), (0, 960)]],
               key=lambda px: (px[..., 0] > 200) & (px[..., 1] > 150) & (px[..., 1] < 215) & (px[..., 2] < 170) & (px[..., 2] > 90),
               scale=.42)
    fg.alpha_composite(bush, (0, H - bush.height + 4))
    fg.alpha_composite(bush.transpose(Image.FLIP_LEFT_RIGHT), (W - bush.width, H - bush.height + 10))
    fg_q = up(q(fg))
    fg_q.save(os.path.join(OUT, 'depan.webp'), lossless=True)

    # ---- walkable area, collisions, hotspots (world units = final pixels)
    shore = [(x * K, round((shore_y(x) + 6) * K)) for x in range(0, W + 1, 32)]
    walk = shore + [(W * K, H * K - 30), (0, H * K - 30)]
    solids = []
    for k, m in manifest['props'].items():
        if k == 'taman':
            solids.append({'id': k, 'x': m['x'], 'y': m['foot'] - 60, 'w': m['w'], 'h': 60})
        elif k == 'warung':
            solids.append({'id': k, 'x': m['x'], 'y': m['foot'] - 70, 'w': m['w'] - 16, 'h': 74})
        elif k.startswith('lampu'):
            solids.append({'id': k, 'x': m['x'] + 4, 'y': m['foot'] - 14, 'w': m['w'] - 8, 'h': 14})
        elif k == 'bangku':
            solids.append({'id': k, 'x': m['x'], 'y': m['foot'] - 30, 'w': m['w'], 'h': 30})
        elif k == 'payung':
            solids.append({'id': k, 'x': m['x'] + m['w'] // 2 - 6, 'y': m['foot'] - 8, 'w': 12, 'h': 8})
        elif k == 'jukung':
            solids.append({'id': k, 'x': m['x'] + 8, 'y': m['foot'] - 84, 'w': m['w'] - 16, 'h': 70})
    # near foreground bushes block the two bottom corners
    solids.append({'id': 'semak-kiri', 'x': 0, 'y': (H - 70) * K, 'w': 330, 'h': 140})
    solids.append({'id': 'semak-kanan', 'x': W * K - 330, 'y': (H - 64) * K, 'w': 330, 'h': 128})
    manifest.update({
        'walk': walk, 'solids': solids, 'foot': [24, 10],
        'spawn': {'zila': [700, 900], 'febri': [770, 905]},
        'hotspots': [
            {'id': 'kite', 'x': 768, 'y': 700, 'label': 'Terbangkan layangan'},
            {'id': 'warung', 'x': 190, 'y': 640, 'label': 'Warung layangan'},
            {'id': 'aside', 'x': 1150, 'y': 790, 'label': 'Sebentar berdua'},
            {'id': 'boat', 'x': 1190, 'y': 960, 'label': 'Lihat jukung'},
            {'id': 'ubud', 'x': 1460, 'y': 600, 'label': 'Ubud →'},
            {'id': 'uluwatu', 'x': 70, 'y': 700, 'label': '← Uluwatu'},
        ],
        'vista_bottom': VH * K,
    })
    with open(os.path.join(OUT, 'manifest.json'), 'w') as f:
        json.dump(manifest, f, indent=1)

    # ---- review composites
    for _, im, x, y in sorted(layers, key=lambda t: t[0]):
        comp.alpha_composite(im, (x, y))
    comp.alpha_composite(fg_q)
    comp.convert('RGB').save(os.path.join(OUT, 'review-clean.webp'), quality=92)
    return manifest


if __name__ == '__main__':
    m = build()
    print('props', list(m['props']), 'vista', m['vista_bottom'])
