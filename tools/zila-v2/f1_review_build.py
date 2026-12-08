"""Build the F1 motion review material (docs/bedroom-v2/F1_MOTION_REVIEW.md).

run from the repo root:  python3 tools/zila-v2/f1_review_build.py
Needs git history: R1 cels come from commit cca3293 (Codex F1 first walk), R2 cels from the
working tree (art/submissions/bedroom-v2-f1/base, commit b14ccd4). Nothing is installed into
the game atlas; everything goes to docs/bedroom-v2/f1-review/.

Outputs
  sheet-<og|r1|r2>.webp   rows down,left,right,up; cols idle0 idle1 walk0..walkN-1 (224x272)
  motion-<rev>.json       tools/zila-v2/motion_audit.py result (planted shoe per cel, drift,
                          steps, transitions, speed table) — the preview reads it
  banding-<dir>-<speed>.webp  animated side by side: current renderer (OG temp atlas), R1, R2
                          walking the same distance on the room floor; dots = where the planted
                          shoe landed, ring = where it is drawn now (gap = sliding)
  geser-kaki.png          planted-shoe world drift against distance walked, all three
  kaki-zoom.webp          legs at the same phases, R1 vs R2, 2x
"""
import os, sys, json, subprocess, io, math
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import motion_audit as MA

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'docs/bedroom-v2/f1-review'); TMP = os.path.join(OUT, '.cels')
SUB = 'art/submissions/bedroom-v2-f1/base'
DIRS = ['down', 'left', 'right', 'up']
REVS = {'og': {'label': 'Sekarang (atlas OG sementara)', 'cycle': 60},
        'r1': {'label': 'F1 R1 (cca3293)', 'cycle': 60},
        'r2': {'label': 'F1 R2 (b14ccd4)', 'cycle': 40}}
FW, FH, PX, PY, FIG, UNITS = 224, 272, 112, 264, 246, 95


def cels_og(dst):
    m = json.load(open(os.path.join(ROOT, 'assets/karakter/zila/v2-temp/manifest.json')))
    im = Image.open(os.path.join(ROOT, m['outfits']['original']['src'])).convert('RGBA')
    for r, d in enumerate(DIRS):
        for c, name in enumerate(m['cols']):
            st = name.rstrip('0123456789'); n = name[len(st):]
            im.crop((c * FW, r * FH, c * FW + FW, r * FH + FH)).save(os.path.join(dst, f'{st}-{d}-{n}.png'))


def cels_git(dst, sha):
    names = subprocess.check_output(['git', 'ls-tree', '--name-only', sha, SUB + '/'], cwd=ROOT, text=True).split()
    for p in names:
        data = subprocess.check_output(['git', 'show', f'{sha}:{p}'], cwd=ROOT)
        Image.open(io.BytesIO(data)).save(os.path.join(dst, os.path.basename(p)))


def cels_tree(dst):
    for f in os.listdir(os.path.join(ROOT, SUB)):
        Image.open(os.path.join(ROOT, SUB, f)).save(os.path.join(dst, f))


def frames(d, dirn, state):
    fs = sorted((f for f in os.listdir(d) if f.startswith(f'{state}-{dirn}-')), key=lambda f: int(f.rsplit('-', 1)[1][:-4]))
    return [Image.open(os.path.join(d, f)).convert('RGBA') for f in fs]


TRANS = [('settle-L', 'settle-{d}-L-{i}.png'), ('settle-R', 'settle-{d}-R-{i}.png'), ('start', 'start-{d}-{i}.png')]
STOP = [('stop-L', 'stop-{d}-L-{i}.png'), ('stop-R', 'stop-{d}-R-{i}.png')]   # R3.1 contact-to-stop (K2)
APPROACH = [(f'stop-{x}-{i}', f'stop-{{d}}-{x}-{i}.png') for x in 'LR' for i in 'ab']  # K4: two inserted cels per side


def sheet(d, out, meta=None):
    """rows down,left,right,up (empty row for a direction not delivered yet); cols idle0 idle1
    walk0..N-1, then the R3 transition cels when present: settle-L 0/1, settle-R 0/1, start 0/1"""
    dirs = MA.present_dirs(d); n = len(frames(d, dirs[0], 'walk'))
    ex = lambda f, dn, i=None: os.path.exists(os.path.join(d, f.format(d=dn, i=i)))
    # transition columns PER DIRECTION (a four-direction sheet may have K4 cels for left/right only)
    TD, AD = {}, {}
    for dn in dirs:
        if not all(ex(f, dn, i) for _, f in TRANS for i in (0, 1)): TD[dn] = []; AD[dn] = []; continue
        TD[dn] = TRANS + (STOP if all(ex(f, dn, i) for _, f in STOP for i in (0, 1)) else [])
        AD[dn] = APPROACH if len(TD[dn]) > len(TRANS) and all(ex(f, dn) for _, f in APPROACH) else []
    has_t = any(TD.values())
    cols = 2 + n + max(2 * len(TD[dn]) + len(AD[dn]) for dn in dirs)
    # rows keep each direction's own canvas height (F1 V2: down/up 224x312, left/right 224x272, pivot (112,264) in
    # all of them); the source PNGs are pasted unchanged, a missing direction keeps an empty 272 px row
    rows = {}
    for dn in DIRS:
        if dn not in dirs: continue
        ims = frames(d, dn, 'idle')[:2] + frames(d, dn, 'walk')
        ims += [Image.open(os.path.join(d, f.format(d=dn, i=i))).convert('RGBA') for _, f in TD[dn] for i in (0, 1)]
        ims += [Image.open(os.path.join(d, f.format(d=dn))).convert('RGBA') for _, f in AD[dn]]
        sizes = {im.size for im in ims}
        if len(sizes) != 1 or next(iter(sizes))[0] != FW: raise SystemExit(f'{dn}: mixed frame sizes {sorted(sizes)} (one canvas per direction)')
        rows[dn] = ims
    hts = {dn: (rows[dn][0].size[1] if dn in rows else FH) for dn in DIRS}
    rowY, y = {}, 0
    for dn in DIRS: rowY[dn] = y; y += hts[dn]
    sh = Image.new('RGBA', (cols * FW, y), (0, 0, 0, 0))
    for dn, ims in rows.items():
        for c, im in enumerate(ims): sh.paste(im, (c * FW, rowY[dn]))
    sh.save(out, quality=92, alpha_quality=100, method=6)
    if meta is not None and any(h != FH for h in hts.values()):
        meta['frames'] = {dn: [FW, hts[dn]] for dn in DIRS}; meta['rowY'] = rowY; meta['pivot'] = [PX, PY]
    if meta is not None and has_t:
        meta['transCols'] = {dn: {**{k: [2 + n + 2 * j, 3 + n + 2 * j] for j, (k, _) in enumerate(TD[dn])},
                                  **{k: [2 + n + 2 * len(TD[dn]) + j] for j, (k, _) in enumerate(AD[dn])}} for dn in dirs if TD[dn]}
    return n


def floor_bg(w, h, scale):
    """a strip of the real bedroom floor (clean art), scaled like the lanes"""
    bg = Image.open(os.path.join(ROOT, 'assets/kamar/latar-kamar-bersih.webp')).convert('RGB')
    patch = bg.crop((1060, 400, 1190, 560)); patch = patch.resize((round(patch.width * scale), round(patch.height * scale)), Image.LANCZOS)
    tile = Image.new('RGB', (patch.width * 2, patch.height * 2))   # mirrored 2x2 so the repeat has no seams
    for i, im in enumerate([patch, patch.transpose(Image.FLIP_LEFT_RIGHT), patch.transpose(Image.FLIP_TOP_BOTTOM), patch.transpose(Image.ROTATE_180)]):
        tile.paste(im, ((i % 2) * patch.width, (i // 2) * patch.height))
    out = Image.new('RGB', (w, h))
    for y in range(0, h, tile.height):
        for x in range(0, w, tile.width): out.paste(tile, (x, y))
    return out


def animate(dirs, dirn, speed, out, scale=1.6, fps=30, secs=2.6):
    """3 lanes side by side, same root path, cel held for cycle/N like the game renderer"""
    revs = list(dirs); spr = {r: frames(dirs[r], dirn, 'walk') for r in revs}
    meta = {r: json.load(open(os.path.join(OUT, f'motion-{r}.json'))) for r in revs}
    side = dirn in ('left', 'right')
    travel = speed * secs
    lane_w = int((travel + 120) * scale) if side else int(150 * scale)
    lane_h = int(150 * scale) if side else int((travel + 120) * scale)
    W_, H_ = (lane_w, lane_h * 3 + 40) if side else (lane_w * 3, lane_h + 40)
    W_ += W_ % 2; H_ += H_ % 2
    k = FIG / UNITS; sp = scale / k   # canvas px -> output px
    imgs = []
    for f in range(int(secs * fps) + 1):
        t = f / fps; dist = speed * t
        fr = floor_bg(W_, H_, scale) if f == 0 else base.copy()
        if f == 0: base = fr.copy()
        g = ImageDraw.Draw(fr)
        for li, r in enumerate(revs):
            n = len(spr[r]); per = meta[r]['cycleUnits'] / n; ci = int(dist // per) % n
            cel = meta[r]['dirs'][dirn]['cels'][ci]
            ox, oy = (0, li * lane_h + 40) if side else (li * lane_w, 40)
            if dirn == 'left': rx, ry = ox + (travel + 60) * scale, oy + lane_h * .8
            elif dirn == 'right': rx, ry = ox + 60 * scale, oy + lane_h * .8
            elif dirn == 'down': rx, ry = ox + lane_w / 2, oy + 110 * scale * .9
            else: rx, ry = ox + lane_w / 2, oy + (travel + 40) * scale
            ax = MA.AXIS[dirn]; rx += ax[0] * dist * scale; ry += ax[1] * dist * scale
            # planted shoe: drawn position now, and where it landed (stays put if no sliding)
            px_, py_ = rx + cel['p'][0] * scale, ry + cel['p'][1] * scale
            key = (r, 'land'); st = animate.state.setdefault(key, {})
            if st.get('cel') != ci and cel.get('switch') or 'pt' not in st: st['pt'] = (px_, py_)
            st['cel'] = ci
            for (lx, ly) in st.setdefault('trail', []): g.ellipse((lx - 3, ly - 3, lx + 3, ly + 3), fill=(255, 214, 90))
            if st['pt'] not in st['trail']: st['trail'].append(st['pt'])
            im = spr[r][ci].resize((round(FW * sp), round(FH * sp)), Image.LANCZOS)
            fr.paste(im, (round(rx - PX * sp), round(ry - PY * sp)), im)
            g.ellipse((px_ - 6, py_ - 6, px_ + 6, py_ + 6), outline=(40, 200, 255), width=2)
            lab = f"{r.upper()} · {meta[r]['cycleUnits']:.0f}u/{n} cel · geser {math.hypot(px_ - st['pt'][0], py_ - st['pt'][1]) / scale:4.1f}u"
            g.rectangle((ox + 4, oy - 36 if side else oy - 36, ox + 8 + 7 * len(lab), oy - 18), fill=(30, 18, 26))
            g.text((ox + 7, oy - 34), lab, fill=(255, 240, 230))
        g.rectangle((0, H_ - 18, 420, H_), fill=(30, 18, 26)); g.text((4, H_ - 16), f'{speed} u/s · {dirn} · OG = renderer sekarang · titik kuning = pijakan', fill=(255, 214, 90))
        imgs.append(fr)
    animate.state = {}
    imgs[0].save(out, save_all=True, append_images=imgs[1:], duration=int(1000 / fps), loop=0, quality=70, method=4)


animate.state = {}


def drift_chart(dirs, out, dirn='left'):
    W_, H_, M = 900, 320, 50
    im = Image.new('RGB', (W_, H_), (251, 241, 228)); g = ImageDraw.Draw(im)
    col = {'og': (150, 110, 100), 'r1': (196, 85, 122), 'r2': (40, 120, 200)}
    g.text((M, 8), f'Geser kaki tumpu ({dirn}) terhadap jarak jalan: 0 = kaki diam di lantai. Renderer menahan tiap cel selama siklus/N.', fill=(58, 34, 41))
    rng = 30
    for v in range(-rng, rng + 1, 10):
        y = H_ / 2 - v / rng * (H_ / 2 - 40); g.line((M, y, W_ - 10, y), fill=(225, 205, 190)); g.text((8, y - 6), f'{v:+}u', fill=(120, 90, 90))
    for li, (r, d) in enumerate(dirs.items()):
        meta = json.load(open(os.path.join(OUT, f'motion-{r}.json'))); cels = meta['dirs'][dirn]['cels']
        n = len(cels); per = meta['cycleUnits'] / n; pts = []; base = None; prev = None
        for i in range(0, 1200):
            dist = i * .1; k = int(dist // per) % n; c = cels[k]; w = dist + c['along']
            if prev is None or (k != prev and c['switch']): base = w
            prev = k; x = M + dist / 120 * (W_ - M - 10); y = H_ / 2 - (w - base) / rng * (H_ / 2 - 40)
            pts.append((x, max(30, min(H_ - 10, y))))
        g.line(pts, fill=col[r], width=2)
        g.text((W_ - 300, 30 + li * 16), f"{REVS[r]['label']} (maks {meta['dirs'][dirn]['continuousDriftU']}u)", fill=col[r])
    g.text((M, H_ - 16), '0 u                                   jarak jalan ->                                   120 u', fill=(120, 90, 90))
    im.save(out)


def legs(dirs, out):
    o = Image.new('RGB', (8 * 260, 2 * 230 + 30), (235, 225, 210)); g = ImageDraw.Draw(o)
    picks = [('left', 1), ('left', 3), ('right', 2), ('right', 5), ('down', 2), ('down', 6), ('up', 2), ('up', 6)]
    for r, rev in enumerate(['r1', 'r2']):
        g.text((6, r * 245 + 2), REVS[rev]['label'], fill=(58, 34, 41))
        for i, (dn, k) in enumerate(picks):
            im = frames(dirs[rev], dn, 'walk')[k].crop((47, 160, 177, 272)).resize((260, 224), Image.LANCZOS)
            o.paste(im, (i * 260, r * 245 + 18), im)
    o.save(out, quality=82)


def build_r3(src, tag='r3', need_stop=False, need_k4=False):
    """python3 tools/zila-v2/f1_review_build.py --r3 <cel-dir>            -> sheet-r3.webp + motion-r3.json
       python3 tools/zila-v2/f1_review_build.py --r31 <cel-dir> [--tag t] -> sheet-r31.webp + motion-r31.json
    for the preview (only the directions delivered so far; the preview falls back to OG for the others).
       python3 tools/zila-v2/f1_review_build.py --k4 <cel-dir>             -> sheet-k4.webp + motion-k4.json
    --r31 also requires the contact-to-stop cels in the gate (R3.1, K2); --k4 also the inserted stop-X-a/b cels."""
    res = MA.run(src, 60, tag.upper()); res['label'] = {'r3': 'F1 R3', 'r31': 'F1 R3.1', 'k4': 'F1 R3.1 + K4', 'lr': 'F1 kiri + kanan (K4 R2)', 'k4r': 'F1 R3.1 + K4 kanan'}.get(tag, 'F1 ' + tag)
    res['manifestCheck'] = MA.manifest_check(os.path.join(src, '..', 'manifest.json'), res['dirs'], list(res['dirs']))
    n = sheet(src, os.path.join(OUT, f'sheet-{tag}.webp'), res); res['walkCels'] = n
    res['gate'] = {'speed': 110, 'thresholds': MA.GATE, 'fails': MA.gate(res, 110) + MA.gate_r3(res, need_stop, need_k4)}
    json.dump(res, open(os.path.join(OUT, f'motion-{tag}.json'), 'w'), indent=1)
    print(f'sheet + motion {tag}', n, 'walk cels, dirs', ','.join(res['dirs']), '| gate fails', len(res['gate']['fails']))


def main():
    if '--r3' in sys.argv: return build_r3(sys.argv[sys.argv.index('--r3') + 1])
    if '--k4' in sys.argv: return build_r3(sys.argv[sys.argv.index('--k4') + 1], sys.argv[sys.argv.index('--tag') + 1] if '--tag' in sys.argv else 'k4', True, True)
    if '--r31' in sys.argv:
        return build_r3(sys.argv[sys.argv.index('--r31') + 1], sys.argv[sys.argv.index('--tag') + 1] if '--tag' in sys.argv else 'r31', True)
    os.makedirs(TMP, exist_ok=True); dirs = {}
    for r in REVS:
        d = os.path.join(TMP, r); os.makedirs(d, exist_ok=True); dirs[r] = d
    cels_og(dirs['og']); cels_git(dirs['r1'], 'cca3293'); cels_tree(dirs['r2'])
    for r, d in dirs.items():
        n = sheet(d, os.path.join(OUT, f'sheet-{r}.webp'))
        res = MA.run(d, REVS[r]['cycle'], r.upper()); res['walkCels'] = n; res['label'] = REVS[r]['label']
        res['gate'] = {'speed': 110, 'thresholds': MA.GATE, 'fails': MA.gate(res, 110)}
        json.dump(res, open(os.path.join(OUT, f'motion-{r}.json'), 'w'), indent=1)
        print('sheet + motion', r, n, 'walk cels')
    for dn in ('left', 'down'):
        for v in (72, 110, 165):
            animate(dirs, dn, v, os.path.join(OUT, f'banding-{dn}-{v}.webp')); print('anim', dn, v)
    drift_chart(dirs, os.path.join(OUT, 'geser-kaki.png'))
    drift_chart(dirs, os.path.join(OUT, 'geser-kaki-down.png'), 'down')
    legs(dirs, os.path.join(OUT, 'kaki-zoom.webp'))
    for r, d in dirs.items():
        for f in os.listdir(d): os.remove(os.path.join(d, f))
        os.rmdir(d)
    os.rmdir(TMP)


if __name__ == '__main__':
    main()
