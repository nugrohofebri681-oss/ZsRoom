#!/usr/bin/env python3
"""Mixue HD — layout candidates for the P1.1 visual checkpoint (docs/lhokseumawe/P1_1_MIXUE_HD.md).

These are BLOCKOUTS, not final art: simple oblique boxes at game scale (world 1536x1024, the same
camera as the bedroom: high 3/4 top-down, back wall visible, object fronts visible), with the
approved sprite D (Pink kesayangan, idle) pasted at 95 units for scale. Codex paints the HD art
from the chosen layout; nothing here ships in the game.

  python3 tools/lokasi/mixue_layout.py      -> docs/lhokseumawe/p1_1/*.jpg + layout-*.json
"""
import copy, json, math, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.path.join(ROOT, 'docs/lhokseumawe/p1_1'); os.makedirs(OUT, exist_ok=True)
W, H = 1536, 1024
S = 1  # render scale (1 = game scale)

# palette: Mixue identity (red / white / cream) inside the bedroom's warm lighting
C = dict(void=(26, 16, 30), wall=(246, 226, 222), wallTrim=(214, 60, 74), wallShade=(226, 198, 196), floorA=(244, 226, 220), floorB=(236, 214, 210),
         wood=(196, 140, 98), woodTop=(222, 172, 126), red=(214, 38, 54), redTop=(236, 84, 92), white=(250, 246, 242), whiteTop=(255, 252, 250),
         steel=(176, 182, 190), steelTop=(206, 212, 218), glass=(186, 222, 236), plant=(96, 150, 92), pot=(176, 112, 86), seat=(236, 110, 130), seatTop=(248, 150, 164),
         text=(60, 26, 40), shadow=(70, 30, 40))

def font(n):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()

ZILA = None
def zila():
    global ZILA
    if ZILA is None:
        m = json.load(open(os.path.join(ROOT, 'assets/karakter/zila/v2-temp/manifest.json')))
        at = Image.open(os.path.join(ROOT, m['outfits']['original']['src'])).convert('RGBA')
        fw, fh = m['frame']; s = 95 / m['figure']
        fr = at.crop((0, 0, fw, fh))                          # row down, idle0
        ZILA = (fr.resize((round(fw * s), round(fh * s)), Image.LANCZOS), m['pivot'][0] * s, m['pivot'][1] * s)
    return ZILA

class Scene:
    def __init__(s, name):
        s.name = name; s.items = []; s.spots = []; s.npcs = []; s.solids = []; s.walk = None; s.openings = []; s.zila = []; s.paths = []; s.occ = []
    def box(s, kind, x, y, w, d, h, top, front, solid=True, label=None, occ=True):
        s.items.append(dict(kind=kind, x=x, y=y, w=w, d=d, h=h, top=top, front=front, label=label))
        if solid: s.solids.append([x, y, w, d])
        if occ and h >= 20: s.occ.append(dict(base=y + d, rect=[x, y - h, w, d + h]))

def draw_scene(sc, overlay=False, bare=False):
    """bare: in-game preview background (no Zila baked in, no title bar)."""
    if bare: sc = copy.copy(sc); sc.zila = []
    im = Image.new('RGB', (W, H), C['void']); g = ImageDraw.Draw(im, 'RGBA')
    L, T, R, B = sc.room                                     # inner floor rect
    WALL = sc.wallH
    # back wall + trim
    g.rectangle([L - 24, T - WALL, R + 24, T], fill=C['wall'])
    g.rectangle([L - 24, T - 26, R + 24, T], fill=C['wallShade'])
    g.rectangle([L - 24, T - WALL + 60, R + 24, T - WALL + 74], fill=C['wallTrim'])
    # floor tiles
    for yy in range(T, B, 48):
        for xx in range(L, R, 48):
            g.rectangle([xx, yy, min(R, xx + 47), min(B, yy + 47)], fill=C['floorA'] if ((xx - L) // 48 + (yy - T) // 48) % 2 == 0 else C['floorB'])
    # side walls (thin, oblique like the bedroom) and front wall cap with the doorway
    g.rectangle([L - 24, T - WALL, L, B + 40], fill=C['wallShade']); g.rectangle([R, T - WALL, R + 24, B + 40], fill=C['wallShade'])
    dx0, dx1 = sc.door
    g.rectangle([L - 24, B, dx0, B + 40], fill=C['wallShade']); g.rectangle([dx1, B, R + 24, B + 40], fill=C['wallShade'])
    g.rectangle([L - 24, B + 40, R + 24, B + 48], fill=(60, 34, 46))
    g.rectangle([dx0, B, dx1, B + 46], fill=C['red'])        # door mat
    for it in sc.decor: it(g)
    # soft shadows
    sh = Image.new('L', (W, H), 0); sg = ImageDraw.Draw(sh)
    for it in sc.items: sg.rectangle([it['x'] + 8, it['y'] + it['d'] - 6, it['x'] + it['w'] + 16, it['y'] + it['d'] + 14], fill=110)
    for (x, y, _) in sc.zila + [(n['x'], n['y'], 0) for n in sc.npcs if n.get('pose') == 'stand']: sg.ellipse([x - 20, y - 4, x + 20, y + 10], fill=120)
    sh = sh.filter(ImageFilter.GaussianBlur(9))
    im.paste(Image.new('RGB', (W, H), C['shadow']), (0, 0), sh.point(lambda v: v * 0.55)); g = ImageDraw.Draw(im, 'RGBA')
    # y-sorted actors: furniture, NPC markers, Zila
    acts = [(it['y'] + it['d'], 'box', it) for it in sc.items] + [(n['y'], 'npc', n) for n in sc.npcs] + [(z[1], 'zila', z) for z in sc.zila]
    for _, k, a in sorted(acts, key=lambda t: t[0]):
        if k == 'box':
            x, y, w, d, h = a['x'], a['y'], a['w'], a['d'], a['h']
            g.rectangle([x, y + d - h, x + w, y + d], fill=a['front'], outline=(0, 0, 0, 60))
            g.rectangle([x, y - h, x + w, y + d - h], fill=a['top'], outline=(0, 0, 0, 50))
            if a['label']: g.text((x + w / 2, y + d - h / 2), a['label'], fill=C['white'] if a['front'] in (C['red'], C['wood']) else C['text'], font=font(13), anchor='mm')
        elif k == 'npc':
            npc(g, a)
        else:
            z, px, py = zila(); x, y, _ = a
            im.paste(z, (round(x - px), round(y + 7 - py)), z); g = ImageDraw.Draw(im, 'RGBA')
    if overlay: nav_overlay(im, sc)
    if bare: return im
    g = ImageDraw.Draw(im, 'RGBA')
    g.rectangle([0, 0, W, 34], fill=(20, 10, 24, 215))
    g.text((14, 17), sc.title + ('  ·  LAYER NAVIGASI' if overlay else '  ·  BLOCKOUT (bukan art final)'), fill=(255, 220, 232), font=font(17), anchor='lm')
    return im

def npc(g, n):
    x, y = n['x'], n['y']; col = n.get('col', (120, 160, 220))
    if n.get('pose') == 'sit':                              # seated: only the upper body shows above the table / chair
        g.rounded_rectangle([x - 15, y - 62, x + 15, y - 24], 8, fill=col + (255,), outline=(0, 0, 0, 90)); g.ellipse([x - 13, y - 86, x + 13, y - 60], fill=(70, 46, 40, 255))
    else:
        g.rounded_rectangle([x - 15, y - 70, x + 15, y], 9, fill=col + (255,), outline=(0, 0, 0, 90)); g.ellipse([x - 14, y - 96, x + 14, y - 68], fill=(70, 46, 40, 255))
    g.text((x, y - 104), n['name'], fill=(255, 255, 255), font=font(12), anchor='ms', stroke_width=3, stroke_fill=(40, 16, 30))

def nav_overlay(im, sc):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(ov)
    l, t, r, b = sc.walk
    g.rectangle([l, t, r, b], fill=(80, 200, 140, 50), outline=(40, 160, 100, 200), width=3)
    for o in sc.openings: g.rectangle([o[0], o[1], o[0] + o[2], o[1] + o[3]], fill=(80, 200, 140, 70))
    for x, y, w, d in sc.solids: g.rectangle([x, y, x + w, y + d], fill=(230, 60, 60, 70), outline=(200, 30, 30, 220), width=2)
    for o in sc.occ: g.line([o['rect'][0], o['base'], o['rect'][0] + o['rect'][2], o['base']], fill=(80, 120, 255, 200), width=2)
    for pts in sc.paths:
        g.line(pts, fill=(255, 190, 40, 230), width=5, joint='curve')
        (x0, y0), (x1, y1) = pts[-2], pts[-1]; a = math.atan2(y1 - y0, x1 - x0)
        g.polygon([(x1, y1), (x1 - 18 * math.cos(a - .45), y1 - 18 * math.sin(a - .45)), (x1 - 18 * math.cos(a + .45), y1 - 18 * math.sin(a + .45))], fill=(255, 190, 40, 240))
    for i, s in enumerate(sc.spots, 1):
        x, y, w, d = s['rect']
        g.rectangle([x, y, x + w, y + d], outline=(255, 120, 200, 255), width=3)
        cx, cy = x + w / 2, y + d / 2
        g.ellipse([cx - 15, cy - 15, cx + 15, cy + 15], fill=(255, 120, 200, 240)); g.text((cx, cy), str(i), fill=(40, 10, 30), font=font(15), anchor='mm')
    im.paste(ov, (0, 0), ov)
    # legend in a side panel (keeps the art readable)
    wide = Image.new('RGB', (W + 360, H), (20, 10, 24)); wide.paste(im, (0, 0)); im.__dict__.update(wide.__dict__)
    g = ImageDraw.Draw(im, 'RGBA'); x0, y0 = W + 20, 56
    rows = [((80, 200, 140), 'lantai jalan + ambang pintu'), ((230, 60, 60), 'solid (tabrakan kaki)'), ((80, 120, 255), 'garis dasar oklusi'), ((255, 190, 40), 'alur pesan → ambil → duduk'), ((255, 120, 200), 'titik interaksi')]
    for i, (c, t) in enumerate(rows):
        g.rectangle([x0, y0 + i * 22 + 3, x0 + 14, y0 + i * 22 + 17], fill=c); g.text((x0 + 22, y0 + i * 22 + 10), t, fill=(255, 235, 242), font=font(13), anchor='lm')
    y1 = y0 + len(rows) * 22 + 6
    for i, s in enumerate(sc.spots, 1): g.text((x0, y1 + (i - 1) * 22 + 10), f"{i}. {s['name']} — {s['verb']}", fill=(255, 200, 228), font=font(13), anchor='lm')

# ----------------------------------------------------------------------------------- furniture helpers
def table(sc, x, y, w=110, d=70, chairs='lr', label=None):
    sc.box('table', x, y, w, d, 36, C['whiteTop'], C['steel'], label=label)
    if 'l' in chairs: sc.box('chair', x - 42, y + 12, 34, 42, 26, C['seatTop'], C['seat'], solid=True)
    if 'r' in chairs: sc.box('chair', x + w + 8, y + 12, 34, 42, 26, C['seatTop'], C['seat'], solid=True)
    if 'b' in chairs: sc.box('chair', x + w / 2 - 20, y + d + 6, 40, 34, 26, C['seatTop'], C['seat'], solid=True)
    if 't' in chairs: sc.box('chair', x + w / 2 - 20, y - 30, 40, 28, 26, C['seatTop'], C['seat'], solid=True)
def plant(sc, x, y): sc.box('plant', x, y, 50, 40, 80, C['plant'], C['pot'])
def menuboards(g, x0, x1, top):
    n = 3; w = (x1 - x0 - 20 * (n - 1)) / n
    for i in range(n):
        x = x0 + i * (w + 20); g.rectangle([x, top, x + w, top + 88], fill=(30, 22, 30), outline=C['red'], width=5)
        for j in range(3): g.ellipse([x + 14 + j * (w - 28) / 3, top + 18, x + 14 + j * (w - 28) / 3 + 40, top + 70], fill=[(250, 210, 120), (240, 140, 160), (250, 250, 250)][j])
def sign(g, x, y, text, w=230):
    g.rounded_rectangle([x, y, x + w, y + 54], 10, fill=C['red']); g.text((x + w / 2, y + 27), text, fill=C['white'], font=font(24), anchor='mm')
def window(g, x0, x1, top, h=120):
    g.rectangle([x0, top, x1, top + h], fill=C['glass'], outline=(255, 255, 255), width=6)
    for k in range(1, 3): g.line([x0 + (x1 - x0) * k / 3, top, x0 + (x1 - x0) * k / 3, top + h], fill=(255, 255, 255), width=4)

# ----------------------------------------------------------------------------------- candidates
def cand_A():
    sc = Scene('A'); sc.title = 'Kandidat A — "Antre lurus": kasir tengah-belakang, meja ambil terpisah di kanan'
    sc.room = (150, 330, 1386, 900); sc.wallH = 300; sc.door = (690, 846)
    sc.decor = [lambda g: menuboards(g, 360, 860, 82), lambda g: sign(g, 930, 98, 'MIXUE', 260), lambda g: sign(g, 970, 165, 'AMBIL PESANAN', 220),
                lambda g: window(g, 175, 330, 120), lambda g: window(g, 1210, 1365, 120)]
    sc.box('counter', 380, 322, 460, 64, 56, C['redTop'], C['red'], label='KASIR · ORDER HERE')
    sc.box('machine', 400, 250, 120, 40, 120, C['steelTop'], C['steel'], solid=False)
    sc.box('freezer', 560, 255, 160, 40, 92, C['glass'], C['white'], solid=False)
    sc.box('pickup', 950, 322, 260, 64, 54, C['whiteTop'], C['wood'], label='MEJA AMBIL')
    sc.box('rope', 520, 470, 8, 160, 46, C['steelTop'], C['steel']); sc.box('rope', 700, 470, 8, 160, 46, C['steelTop'], C['steel'])
    table(sc, 230, 520, label=None); table(sc, 230, 720); table(sc, 1000, 520); table(sc, 1000, 720)
    sc.box('bench', 172, 450, 34, 380, 40, C['seatTop'], C['seat'])            # window bench along the left wall
    sc.box('statue', 1290, 760, 60, 50, 100, C['whiteTop'], C['white'], label='SK')
    plant(sc, 170, 846); plant(sc, 1320, 846); plant(sc, 1320, 420)
    sc.walk = (175, 400, 1365, 890); sc.openings = [[690, 880, 156, 40]]
    sc.spots = [dict(name='Kasir (Kak Dani)', verb='Pesan', rect=[540, 330, 140, 60]), dict(name='Meja ambil', verb='Cek / Ambil', rect=[1010, 330, 140, 60]),
                dict(name='Meja kiri atas', verb='Duduk', rect=[230, 520, 110, 70]), dict(name='Meja kiri bawah', verb='Duduk', rect=[230, 720, 110, 70]),
                dict(name='Meja kanan atas', verb='Duduk', rect=[1000, 520, 110, 70]), dict(name='Meja kanan bawah', verb='Duduk', rect=[1000, 720, 110, 70]),
                dict(name='Snow King', verb='Foto', rect=[1290, 710, 60, 100]), dict(name='Pintu', verb='Keluar', rect=[690, 860, 156, 40])]
    sc.npcs = [dict(name='Kak Dani', x=610, y=290, pose='stand', col=(214, 38, 54)), dict(name='staf racik', x=1080, y=290, pose='stand', col=(214, 38, 54)),
               dict(name='Kak Rara', x=212, y=560, pose='sit', col=(140, 110, 200)), dict(name='Bang Fadil', x=760, y=560, pose='stand', col=(90, 140, 210)),
               dict(name='pasangan', x=1148, y=760, pose='sit', col=(230, 170, 90))]
    sc.zila = [(612, 560, 'up')]
    sc.paths = [[(768, 880), (612, 600), (612, 420)], [(700, 430), (1080, 420)], [(1080, 430), (1060, 640), (1060, 820)]]
    return sc

def cand_B():
    sc = Scene('B'); sc.title = 'Kandidat B — "Konter L": kasir di dinding kanan, ambil di pojok belakang'
    sc.room = (150, 330, 1386, 900); sc.wallH = 300; sc.door = (280, 436)
    sc.decor = [lambda g: menuboards(g, 760, 1360, 82), lambda g: window(g, 175, 650, 130), lambda g: sign(g, 290, 52, 'MIXUE', 260)]
    sc.box('counter', 1180, 470, 140, 300, 56, C['redTop'], C['red'], label='KASIR')
    sc.box('pickup', 860, 300, 300, 64, 54, C['whiteTop'], C['wood'], label='MEJA AMBIL')
    sc.box('freezer', 1200, 300, 160, 60, 92, C['glass'], C['white'], solid=False)
    table(sc, 260, 480); table(sc, 520, 480); table(sc, 520, 680); table(sc, 780, 680)
    sc.box('statue', 180, 760, 60, 50, 100, C['whiteTop'], C['white'], label='SK')
    plant(sc, 170, 420); plant(sc, 1320, 846)
    sc.walk = (175, 400, 1365, 890); sc.openings = [[280, 880, 156, 40]]
    sc.spots = [dict(name='Kasir', verb='Pesan', rect=[1150, 580, 40, 120]), dict(name='Meja ambil', verb='Cek / Ambil', rect=[940, 330, 140, 60]),
                dict(name='Meja 1–4', verb='Duduk', rect=[260, 480, 110, 70]), dict(name='Snow King', verb='Foto', rect=[180, 710, 60, 100]), dict(name='Pintu', verb='Keluar', rect=[280, 860, 156, 40])]
    sc.npcs = [dict(name='kasir', x=1300, y=620, pose='stand', col=(214, 38, 54)), dict(name='pengunjung', x=560, y=520, pose='sit', col=(140, 110, 200))]
    sc.zila = [(1090, 640, 'right')]
    sc.paths = [[(358, 880), (700, 640), (1080, 640)], [(1080, 600), (1010, 430)], [(1000, 440), (840, 640)]]
    return sc

def cand_C():
    sc = Scene('C'); sc.title = 'Kandidat C — "Lounge depan": konter belakang lebar (ambil kiri, kasir kanan), booth sofa di depan'
    sc.room = (150, 330, 1386, 900); sc.wallH = 300; sc.door = (1080, 1236)
    sc.decor = [lambda g: menuboards(g, 640, 1180, 82), lambda g: sign(g, 220, 98, 'AMBIL', 200), lambda g: sign(g, 1210, 98, 'MIXUE', 150)]
    sc.box('pickup', 200, 300, 330, 64, 54, C['whiteTop'], C['wood'], label='MEJA AMBIL')
    sc.box('counter', 680, 300, 520, 64, 56, C['redTop'], C['red'], label='KASIR')
    sc.box('booth', 172, 760, 520, 50, 60, C['seatTop'], C['seat'])
    table(sc, 230, 660, w=140, chairs='t'); table(sc, 480, 660, w=140, chairs='t'); table(sc, 760, 520); table(sc, 760, 700)
    sc.box('statue', 1300, 460, 60, 50, 100, C['whiteTop'], C['white'], label='SK')
    plant(sc, 1320, 846); plant(sc, 170, 420)
    sc.walk = (175, 400, 1365, 890); sc.openings = [[1080, 880, 156, 40]]
    sc.spots = [dict(name='Kasir', verb='Pesan', rect=[880, 330, 140, 60]), dict(name='Meja ambil', verb='Cek / Ambil', rect=[300, 330, 140, 60]),
                dict(name='Booth', verb='Duduk', rect=[230, 660, 380, 70]), dict(name='Pintu', verb='Keluar', rect=[1080, 860, 156, 40])]
    sc.npcs = [dict(name='kasir', x=940, y=290, pose='stand', col=(214, 38, 54)), dict(name='pengunjung', x=300, y=720, pose='sit', col=(140, 110, 200))]
    sc.zila = [(950, 520, 'up')]
    sc.paths = [[(1158, 880), (950, 600), (950, 420)], [(880, 430), (370, 430)], [(370, 440), (420, 640)]]
    return sc

def cand_A2():
    """A revised after the owner review (P1.1b): seats only on the back / front of each table (poses that exist
    or are approved), organic placement, one-sided queue rope, both counters inside one portrait camera width."""
    sc = Scene('A2'); sc.title = 'A2 — "Antre lurus" revisi: kursi depan/belakang, tata letak organik, dua konter berdampingan'
    sc.room = (150, 330, 1386, 900); sc.wallH = 300; sc.door = (690, 846)
    sc.decor = [lambda g: menuboards(g, 400, 740, 92), lambda g: sign(g, 450, 34, 'MIXUE', 230), lambda g: sign(g, 765, 118, 'AMBIL PESANAN', 210),
                lambda g: window(g, 178, 350, 118, 140), lambda g: window(g, 1180, 1362, 140, 110),
                lambda g: g.rectangle([1060, 150, 1150, 330], fill=(226, 198, 196), outline=(170, 120, 120), width=4)]   # staff door
    sc.box('counter', 430, 322, 290, 64, 56, C['redTop'], C['red'], label='KASIR · ORDER HERE')
    sc.box('machine', 450, 268, 110, 36, 112, C['steelTop'], C['steel'], solid=False)
    sc.box('freezer', 590, 272, 130, 36, 88, C['glass'], C['white'], solid=False)
    sc.box('display', 730, 334, 40, 52, 70, C['glass'], C['white'], label=None)                # topping showcase between the counters
    sc.box('pickup', 780, 340, 180, 60, 54, C['whiteTop'], C['wood'], label='MEJA AMBIL')       # a step forward: reads as a separate counter
    sc.box('rack', 795, 290, 150, 30, 96, C['woodTop'], C['wood'], solid=False)                # cup rack behind the pickup
    sc.box('bin', 976, 360, 30, 30, 40, C['steelTop'], C['steel'])
    sc.box('rope', 612, 452, 8, 176, 46, C['steelTop'], C['steel'])                           # one rope on the left of the queue lane
    # P1.1d: the rope runs INTO the screen (176 u deep) and is painted as a thin low line between two posts. A single
    # cut-out with one base line (628) covered Zila standing beside it. Only the two posts occlude; the low rope line
    # stays under the characters. Top post keeps cut-out number 8, the bottom post is appended as number 26.
    sc.occ[-1] = dict(base=456, rect=[610, 404, 12, 52], part='tiang atas')
    rope_tail = [dict(base=628, rect=[610, 580, 12, 48], part='tiang bawah')]
    # tables: chairs on the back (faces camera) and front (back to camera) only
    table(sc, 205, 515, w=118, d=66, chairs='tb')    # T1 Kak Rara (back seat)
    table(sc, 330, 735, w=110, d=64, chairs='tb')    # T2 free
    table(sc, 905, 560, w=124, d=68, chairs='tb')    # T3 couple
    table(sc, 1095, 750, w=110, d=64, chairs='tb')   # T4 free
    sc.box('statue', 1290, 585, 60, 50, 100, C['whiteTop'], C['white'], label='SK')
    plant(sc, 170, 372); plant(sc, 1316, 850); plant(sc, 172, 846); plant(sc, 1200, 400)
    sc.occ.extend(rope_tail)
    sc.walk = (175, 400, 1365, 890); sc.openings = [[690, 880, 156, 40]]
    sc.spots = [dict(id='kasir', name='Kasir (Kak Dani)', verb='Pesan', rect=[570, 330, 140, 56]),
                dict(id='ambil', name='Meja ambil', verb='Cek / Ambil', rect=[805, 346, 130, 54]),
                dict(id='meja2', name='Meja kiri bawah (kosong)', verb='Duduk', rect=[330, 735, 110, 64], seat=[385, 862, 'up']),
                dict(id='meja4', name='Meja kanan bawah (kosong)', verb='Duduk', rect=[1095, 750, 110, 64], seat=[1150, 876, 'up']),
                dict(id='rara', name='Kak Rara', verb='Sapa', rect=[234, 455, 60, 70]),
                dict(id='fadil', name='Bang Fadil', verb='Sapa', rect=[652, 470, 50, 90]),
                dict(id='pasangan', name='Pasangan', verb='Sapa', rect=[935, 500, 64, 150]),
                dict(id='snowking', name='Snow King', verb='Foto', rect=[1290, 535, 60, 100]),
                dict(id='pintu', name='Pintu', verb='Keluar', rect=[690, 860, 156, 40])]
    sc.npcs = [dict(name='Kak Dani', x=640, y=300, pose='stand', col=(214, 38, 54)), dict(name='staf racik', x=870, y=318, pose='stand', col=(214, 38, 54)),
               dict(name='Kak Rara', x=264, y=503, pose='sit', col=(140, 110, 200)), dict(name='Bang Fadil', x=677, y=548, pose='stand', col=(90, 140, 210)),
               dict(name='pasangan 1', x=967, y=548, pose='sit', col=(230, 170, 90)), dict(name='pasangan 2', x=967, y=660, pose='sit', col=(110, 170, 150))]
    sc.solids.append([662, 540, 30, 14])               # Bang Fadil's feet (standing in the queue)
    sc.zila = [(380, 840, 'up')]
    sc.paths = [[(768, 880), (740, 640), (720, 450)], [(740, 440), (850, 440)], [(860, 450), (560, 700), (390, 830)]]
    return sc

# ----------------------------------------------------------------------------------- validation (game rules)
def blocked(sc, x, y):
    """kota/zlok.js blocked(): walk rect or an opening, then the feet box (x±15, y-14..y+3) against the solids."""
    l, t, r, b = sc.walk
    inside = l < x < r and t < y < b
    if not inside and not any(o[0] < x < o[0] + o[2] and o[1] < y < o[1] + o[3] for o in sc.openings): return True
    return any(x + 15 > sx and x - 15 < sx + sw and y + 3 > sy and y - 14 < sy + sh for sx, sy, sw, sh in sc.solids)

def probe_hits(x, y, d, rect):
    """kota/zlok.js resolve(): a point 52 u in front of the chest (y-18), object rect grown by 25."""
    fx, fy = x, y - 18
    fx += {'left': -52, 'right': 52}.get(d, 0); fy += {'up': -52, 'down': 52}.get(d, 0)
    rx, ry, rw, rh = rect
    return rx - 25 < fx < rx + rw + 25 and ry - 25 < fy < ry + rh + 25

def validate(sc, step=6):
    from collections import deque
    start = (768, 900); seen = {start}; q = deque([start]); parent = {start: None}
    while q:
        x, y = q.popleft()
        for dx, dy in ((step, 0), (-step, 0), (0, step), (0, -step)):
            n = (x + dx, y + dy)
            if n in seen or blocked(sc, *n): continue
            seen.add(n); parent[n] = (x, y); q.append(n)
    out = {}
    for sp in sc.spots:
        best = None
        for (x, y) in seen:
            for d in ('up', 'down', 'left', 'right'):
                if probe_hits(x, y, d, sp['rect']):
                    dist = abs(x - 768) + abs(y - 900)
                    if best is None or dist < best[0]: best = (dist, x, y, d)
        out[sp['id']] = dict(reach=bool(best), stand=best and [best[1], best[2], best[3]])
        if sp.get('seat'):   # the seat approach (front chair, back to camera) must be reachable and aimed at the table
            x, y, d = sp['seat']
            ok = not blocked(sc, x, y) and any(abs(x - a) <= step and abs(y - b) <= step for a, b in seen) and probe_hits(x, y, d, sp['rect'])
            out[sp['id']].update(seat=sp['seat'], seatOk=ok, stand=[x, y, d])
    # narrowest point along the door -> kasir -> pickup -> free table route (corridor width for two chibis passing)
    def span(x, y, dx, dy):
        n = 0
        while n < 400 and not blocked(sc, x + dx * (n + 6), y + dy * (n + 6)): n += 6
        return n
    def clearance(x, y):       # corridor width at a point: the narrower of the free horizontal / vertical spans (+ body width 30)
        return min(span(x, y, -1, 0) + span(x, y, 1, 0), span(x, y, 0, -1) + span(x, y, 0, 1)) + 30
    # widest route (maximin): the best bottleneck from the door to each target, using a clearance disc
    # (distance to the nearest blocked point, capped) rather than spans that read the wall edge as "narrow"
    import heapq
    def disc(x, y):
        for r in range(6, 126, 6):
            if any(blocked(sc, x + dx, y + dy) for dx, dy in ((r, 0), (-r, 0), (0, r), (0, -r), (r * .7, r * .7), (-r * .7, r * .7), (r * .7, -r * .7), (-r * .7, -r * .7))):
                return r
        return 126
    cl = {p: disc(*p) for p in seen}
    def widest(goal):
        # cells in the doorway and within 40 u of the target are not counted: the doorway is the door, the last
        # 40 u is the pocket in front of the object itself (it is supposed to be snug)
        def c(p): return 126 if (p[1] >= 880 or abs(p[0] - goal[0]) + abs(p[1] - goal[1]) <= 40) else cl[p]
        best = {start: 126}; heap = [(-126, start)]
        while heap:
            w, (x, y) = heapq.heappop(heap); w = -w
            if (x, y) == goal: return w
            if w < best.get((x, y), -1): continue
            for dx, dy in ((step, 0), (-step, 0), (0, step), (0, -step)):
                n = (x + dx, y + dy)
                if n not in cl: continue
                nw = min(w, c(n))
                if nw > best.get(n, -1): best[n] = nw; heapq.heappush(heap, (-nw, n))
        return 0
    route = {}
    for key in ('kasir', 'ambil', 'meja2', 'meja4', 'rara', 'fadil', 'pasangan', 'snowking'):
        st = out[key]['stand']
        if not st: route[key] = None; continue
        n = min(seen, key=lambda q: abs(q[0] - st[0]) + abs(q[1] - st[1]))
        w = widest(n)
        route[key] = dict(bottleneckWidth=(2 * w + 30) if w < 126 else '>280')   # free width a body can pass (+ 30 body)
    return dict(reachable=len(seen), spots=out, route=route)

if __name__ == '__main__':
    summary = {}
    for f in (cand_A, cand_B, cand_C, cand_A2):
        sc = f()
        draw_scene(sc).save(os.path.join(OUT, f'kandidat-{sc.name}.jpg'), quality=86)
        draw_scene(sc, overlay=True).save(os.path.join(OUT, f'kandidat-{sc.name}-navigasi.jpg'), quality=86)
        l, t, r, b = sc.walk; floor = (r - l) * (b - t) - sum(w * d for x, y, w, d in sc.solids if t <= y <= b)
        if sc.name == 'A2': draw_scene(sc, bare=True).save(os.path.join(OUT, 'latar-preview-A2.jpg'), quality=88)
        val = validate(sc) if sc.name == 'A2' else None
        if val: json.dump(val, open(os.path.join(OUT, 'validasi-A2.json'), 'w'), indent=1)
        summary[sc.name] = dict(walk=sc.walk, openings=sc.openings, solids=sc.solids, occ=sc.occ, spots=sc.spots, npcs=sc.npcs, floor_free_u2=floor)
    json.dump(summary, open(os.path.join(OUT, 'layout-kandidat.json'), 'w'), indent=1)
    print({k: v['floor_free_u2'] for k, v in summary.items()})
