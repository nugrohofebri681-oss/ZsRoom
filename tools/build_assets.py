#!/usr/bin/env python3
"""ZsRoom Remaster asset pipeline (reproducible).

Inputs : original/index.html                (commit 1d9399f, Zila's Room v8.1)
         optional --v9 <file>               (owner's later build fec5924: Mixue + Dimsum art)
Outputs: assets/** (game-ready, optimized, identity-preserving technical fixes only)

Usage:   git show fec5924:index.html > /tmp/v9.html
         python3 tools/build_assets.py --v9 /tmp/v9.html
Requires: pillow, numpy, opencv-python-headless
"""
import argparse, base64, json, os, re, sys
import numpy as np, cv2
from PIL import Image
from io import BytesIO
sys.path.insert(0, os.path.dirname(__file__))
from sprite_fix import clean

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets')
VOID = (11, 8, 14)

def decode(uri):
    m = re.match(r'data:image/(\w+);base64,(.*)', uri, re.S)
    return Image.open(BytesIO(base64.b64decode(m.group(2))))

def save(img, rel, **kw):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    img.save(p, **kw); return p

# ---------------------------------------------------------------- bedroom
ROOM_CROP = (184, 6, 1334, 884)     # room area inside the original 1536x1024 mockup
SMUDGE = (712, 436, 842, 630)       # erased-character ghost + shadow on the big rug
SMUDGE_SRC_DX = -120                # clean rug texture copied from the left (same rows)

def build_bedroom(bg):
    a = np.array(bg.convert('RGB')).copy()
    x0, y0, x1, y1 = SMUDGE
    # 1) low-frequency tone: inpaint the ghost from its surroundings
    mask = np.zeros(a.shape[:2], np.uint8); mask[y0:y1, x0:x1] = 255
    tone = cv2.inpaint(a, mask, 9, cv2.INPAINT_TELEA).astype(np.float32)
    tone = cv2.GaussianBlur(tone, (0, 0), 6)
    # 2) high-frequency rug texture borrowed from clean rug on the left
    src = a[y0:y1, x0 + SMUDGE_SRC_DX:x1 + SMUDGE_SRC_DX].astype(np.float32)
    detail = src - cv2.GaussianBlur(src, (0, 0), 6)
    fill = np.clip(tone[y0:y1, x0:x1] + detail, 0, 255)
    h, w = y1 - y0, x1 - x0
    fy = np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]
    fx = np.minimum(np.arange(w), np.arange(w)[::-1])[None, :]
    alpha = np.clip(np.minimum(fx, fy) / 10.0, 0, 1)[..., None]
    a[y0:y1, x0:x1] = (fill * alpha + a[y0:y1, x0:x1] * (1 - alpha)).astype(np.uint8)
    room = a[ROOM_CROP[1]:ROOM_CROP[3], ROOM_CROP[0]:ROOM_CROP[2]].copy()
    room[684:, :27] = VOID        # sliver of the fake 'NOTES' HUD panel at lower-left
    img = Image.fromarray(room)
    save(img, 'img/rooms/bedroom.webp', quality=92, method=6)
    img.resize((img.width // 6, img.height // 6), Image.LANCZOS).save(os.path.join(OUT, 'img/rooms/bedroom_thumb.webp'), quality=80)
    # UI art that lived inside the mockup HUD: re-used as real UI images
    full = Image.fromarray(np.array(bg.convert('RGB')))
    save(full.crop((28, 80, 156, 214)), 'img/ui/portrait_zila.png', optimize=True)
    save(full.crop((24, 900, 88, 990)), 'img/ui/album_lofi.png', optimize=True)
    # NPC portraits cut from the same painting (no new art)
    save(Image.fromarray(room).crop((722, 524, 802, 612)), 'img/ui/portrait_oyen.png', optimize=True)
    icons = {'phone': 376, 'book': 457, 'boba': 537, 'camera': 1099, 'headphones': 1173}
    for name, x in icons.items():
        c = np.array(full.crop((x + 6, 912, x + 66, 978)).convert('RGBA'))
        lum = c[:, :, :3].astype(int).sum(2)
        dark = (lum < 120).astype(np.uint8)
        pad = np.pad(dark, 1, constant_values=1)
        _, lab = cv2.connectedComponents(pad, connectivity=4)
        bgmask = (lab == lab[0, 0])[1:-1, 1:-1]
        c[bgmask, 3] = 0
        n, lab2, st, _ = cv2.connectedComponentsWithStats((c[:, :, 3] > 0).astype(np.uint8), connectivity=8)
        if n > 2:   # drop the slot number printed in the mockup, keep the icon
            keep = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
            c[(lab2 != keep)] = 0
        im = Image.fromarray(c); bb = im.getbbox()
        save(im.crop(bb), f'img/ui/icon_{name}.png', optimize=True)
    return {'origin': [ROOM_CROP[0], ROOM_CROP[1]], 'size': [room.shape[1], room.shape[0]]}

# ---------------------------------------------------------------- Zila
# targeted clean-up of slicing leftovers (frame border + neighbour panel) in specific poses
POSE_CLEAR = {'cat': [(0, 0, 7, 105), (0, 95, 90, 105), (84, 0, 90, 47)]}

WALK_CYCLE = {   # frame order after removing the mis-sliced side frame from 'down'
    'down': [0, 1, 0, 2], 'left': [0, 1, 2, 3], 'right': [0, 1, 2, 3], 'up': [0, 1, 2, 3]}

def build_zila(char, poses):
    frames, meta = [], {}
    for d, arr in char.items():
        imgs = [Image.fromarray(clean(decode(u))) for u in arr]
        meta[d] = []
        for idx in WALK_CYCLE[d]:
            frames.append((d, idx, imgs[idx]))
    # pack (dedupe identical refs)
    uniq, keymap = [], {}
    for d, idx, im in frames:
        k = (d, idx)
        if k not in keymap:
            keymap[k] = len(uniq); uniq.append(im)
    pad = 2
    W = sum(i.width + pad for i in uniq); H = max(i.height for i in uniq)
    atlas = Image.new('RGBA', (W, H)); x = 0; rects = []
    for im in uniq:
        atlas.paste(im, (x, H - im.height)); rects.append([x, H - im.height, im.width, im.height]); x += im.width + pad
    save(atlas, 'img/chars/zila_walk.png', optimize=True)
    for d, idx, _ in frames:
        meta[d].append(rects[keymap[(d, idx)]])
    pose_meta = {}
    for k, u in poses.items():
        arr = clean(decode(u), crop=False)   # keep canvas: original placement rects stay valid
        for x0, y0, x1, y1 in POSE_CLEAR.get(k, []):
            arr[y0:y1, x0:x1, 3] = 0
        im = Image.fromarray(arr)
        save(im, f'img/chars/zila_pose_{k}.png', optimize=True)
        pose_meta[k] = [im.width, im.height]
    return {'atlas': 'assets/img/chars/zila_walk.png', 'frameHeightRef': 95, 'anchor': 'bottom-center',
            'walk': meta, 'poses': pose_meta}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--v9'); args = ap.parse_args()
    s = open(os.path.join(ROOT, 'original/index.html'), encoding='utf-8').read()
    bg = decode(re.search(r'const BG="(data:[^"]+)"', s).group(1))
    char = json.loads(re.search(r'const CHAR=(\{.*?\});\n', s, re.S).group(1))
    ia = re.search(r'const INTERACTION_ASSET_SRC=\{(.*?)\};', s, re.S).group(1)
    poses = dict(re.findall(r"'(\w+)':'(data:[^']+)'", ia))
    manifest = {'bedroom': build_bedroom(bg), 'zila': build_zila(char, poses)}
    apps = json.loads(re.search(r'const ZILA_APPS = (\{.*?\});\n', s, re.S).group(1))
    names = {'SAYANG OS': 'sayang-os', 'FOR YOU, ON THE HEAVY DAYS': 'heavy-days', 'SPECIAL DELIVERY': 'special-delivery'}
    os.makedirs(os.path.join(OUT, 'apps'), exist_ok=True)
    for k, v in apps.items():
        open(os.path.join(OUT, 'apps', names[k] + '.html'), 'wb').write(base64.b64decode(v))
    if args.v9:
        v = open(args.v9, encoding='utf-8').read()
        mix = decode(re.search(r"MIXUE_BG='(data:[^']+)'", v).group(1))
        save(mix.convert('RGB'), 'img/rooms/mixue.webp', quality=92, method=6)
        save(mix.convert('RGB').crop((588, 236, 684, 352)), 'img/ui/portrait_mixue_staff.png', optimize=True)
        ds = decode(re.search(r"dsBG\.src='(data:[^']+)'", v).group(1))
        save(ds.convert('RGB'), 'img/rooms/dimsum.webp', quality=92, method=6)
        blk = re.search(r'const MIXUE_ITEM_IMAGES=\{(.*?)\};', v, re.S).group(1)
        for k, u in re.findall(r"(\w+):'(data:[^']+)'", blk):
            im = decode(u).convert('RGBA'); im = im.crop(im.getbbox())
            im.thumbnail((160, 160), Image.LANCZOS)
            save(im, f'img/items/mixue_{k}.png', optimize=True)
    json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
    # script copy so the game also runs from file:// (fetch() of local files is blocked there)
    open(os.path.join(OUT, 'manifest.js'), 'w').write('window.ZR_MANIFEST = ' + json.dumps(manifest) + ';\n')
    print(json.dumps(manifest)[:400])

if __name__ == '__main__':
    main()
