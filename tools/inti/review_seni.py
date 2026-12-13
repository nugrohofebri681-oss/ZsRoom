#!/usr/bin/env python3
"""Technical gate for a Codex popup-art delivery (owner rule Q). Claude runs this BEFORE the visual review.

    python3 tools/inti/review_seni.py                      # every scene in assets/popup/manifest.json
    python3 tools/inti/review_seni.py konsumsi-sedotan     # one scene
    python3 tools/inti/review_seni.py --manifest path.json --out docs/p1_4/review/

Per scene and outfit it checks what can be measured, and writes a contact sheet (every frame in order, phase by
phase, with the hand anchor and the finger layer drawn on) plus an onion-skin per phase for the visual review:
  - manifest: approved stays false; status is review / lolos / revisi; phases match the engine timing table
  - files exist; every frame and finger layer has the canvas size; real alpha (transparent background)
  - 6-12 frames per phase (idle may be shorter); one hand anchor per frame for item:"layer"
  - whole-frame scenes (P1.4 R, item:"dalam-frame" with "klip"): timing per clip (one ms or one per frame), 2-48 frames
  - nothing cut at the left / top / right edge (a rough crop); the bottom may cut a bust close-up
  - continuity: the top of the head does not jump between consecutive frames (> 2 % of the canvas height)
What it cannot judge (face identity, hands, natural motion, outfit colours) is the visual review in the game:
    https://.../index.html?seni=review   then play the scene; findings go to the scene's issue / PR.
Exit 1 when a hard check fails. Nothing is changed in the manifest: setting status is a separate, manual step.
"""
import json, sys, os, argparse
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
# engine timeline per scene (inti/konsumsi.js TOOL ms, inti/kamar.js), CODEX_KONTRAK_P1_4.md §3.4
ENGINE_MS = {'konsumsi-sedotan': 2100, 'konsumsi-jilat': 1800, 'konsumsi-sendok': 1700, 'buka-kado': 2600,
             'makeup-lipstik': 2300, 'kucing-camilan': 2400, 'bunga-cium': 2000}


def alpha_box(im):
    a = im.getchannel('A') if im.mode == 'RGBA' else None
    return (a.point(lambda v: 255 if v > 8 else 0).getbbox() if a else None), a


def check_scene(sid, sc, out, fails, notes):
    st = sc.get('status')
    if st not in ('review', 'lolos', 'revisi'):
        fails.append(f'{sid}: status "{st}" (expected review / lolos / revisi)')
    kan = sc.get('kanvas')
    if not kan or len(kan) != 2:
        fails.append(f'{sid}: kanvas [w, h] missing'); return
    r = kan[0] / kan[1]
    if not (abs(r - 4 / 3) < 0.01 or abs(r - 1) < 0.01):
        fails.append(f'{sid}: canvas ratio {kan[0]}x{kan[1]} is not 4:3 or 1:1')
    fase = sc.get('fase') or {}
    ms = ENGINE_MS.get(sid)
    if ms and fase and max(e for _, e in fase.values()) != ms:
        fails.append(f'{sid}: phases end at {max(e for _, e in fase.values())} ms, the engine timeline is {ms} ms')
    for o, od in (sc.get('outfits') or {}).items():
        d = os.path.join(ROOT, od.get('dir', ''))
        frames = od.get('frames') or {}
        rows = []
        klip = sc.get('klip')
        for ph, files in frames.items():
            if klip is not None:            # whole frames per clip (ZAdegan, P1.4 R): timing per clip, any length
                k = klip.get(ph)
                if k is None:
                    fails.append(f'{sid}/{o}/{ph}: clip has no timing in "klip"')
                else:
                    t = k.get('ms')
                    if isinstance(t, list) and len(t) != len(files):
                        fails.append(f'{sid}/{o}/{ph}: {len(t)} durations for {len(files)} frames')
                    elif not isinstance(t, (list, int, float)):
                        fails.append(f'{sid}/{o}/{ph}: "ms" missing (one number or one per frame)')
                    elif isinstance(t, list) and any((not isinstance(v, (int, float))) or v < 40 for v in t):
                        notes.append(f'{sid}/{o}/{ph}: a frame shorter than 40 ms will be skipped on 30 fps phones')
                if sc.get('item') != 'dalam-frame':
                    fails.append(f'{sid}: "klip" scenes are whole frames: item must be "dalam-frame"')
                if ph.split('@')[0] != 'idle' and not 2 <= len(files) <= 48:
                    fails.append(f'{sid}/{o}/{ph}: {len(files)} frames (2-48 per clip)')
            else:
                if ph != 'idle' and not 6 <= len(files) <= 12:
                    fails.append(f'{sid}/{o}/{ph}: {len(files)} frames (6-12 per phase)')
                if ph != 'idle' and ph not in fase:
                    fails.append(f'{sid}/{o}/{ph}: phase not in "fase" timing')
            tops, cells = [], []
            for n, f in enumerate(files):
                p = os.path.join(d, f)
                if not os.path.exists(p):
                    fails.append(f'{sid}/{o}: missing {f}'); continue
                im = Image.open(p)
                if im.size != tuple(kan):
                    fails.append(f'{sid}/{o}/{f}: size {im.size} != kanvas {tuple(kan)}')
                im = im.convert('RGBA') if im.mode != 'RGBA' else im
                bb, a = alpha_box(im)
                if a is None or a.getextrema()[0] > 8:
                    fails.append(f'{sid}/{o}/{f}: no transparent background')
                if bb and (bb[0] <= 0 or bb[1] <= 0 or bb[2] >= im.width) and not od.get('latar'):   # the bottom may cut (bust framing)
                    fails.append(f'{sid}/{o}/{f}: content touches the canvas edge {bb} (rough crop?)')
                tops.append(bb[1] if bb else None)
                cell = im.copy()
                jari = ((od.get('jari') or {}).get(ph) or [])
                hand = ((od.get('tangan') or {}).get(ph) or [])
                if sc.get('item') == 'layer':
                    if len(hand) != len(files):
                        fails.append(f'{sid}/{o}/{ph}: {len(hand)} hand anchors for {len(files)} frames')
                    if n < len(jari):
                        jp = os.path.join(d, jari[n])
                        if not os.path.exists(jp): fails.append(f'{sid}/{o}: missing {jari[n]}')
                        else:
                            ji = Image.open(jp).convert('RGBA')
                            if ji.size != im.size: fails.append(f'{sid}/{o}/{jari[n]}: size {ji.size} != frame')
                            else: cell.alpha_composite(ji)
                    if n < len(hand):
                        dr = ImageDraw.Draw(cell); x, y = hand[n]; s = max(6, kan[0] // 120)
                        dr.ellipse([x - s, y - s, x + s, y + s], outline=(230, 40, 110, 255), width=max(2, s // 3))
                cells.append((f, cell))
            for k in range(1, len(tops)):
                if tops[k] is not None and tops[k - 1] is not None and abs(tops[k] - tops[k - 1]) > 0.02 * kan[1]:
                    notes.append(f'{sid}/{o}/{ph}: head top jumps {abs(tops[k] - tops[k - 1])} px between frame {k - 1} and {k}')
            rows.append((ph, cells))
        sheet(sid, o, kan, rows, out)


def sheet(sid, o, kan, rows, out):
    if not rows: return
    cw = 240; chh = int(cw * kan[1] / kan[0]); cols = max(len(c) for _, c in rows) + 1
    S = Image.new('RGB', (cols * cw, len(rows) * (chh + 22) + 30), (250, 240, 232)); dr = ImageDraw.Draw(S)
    dr.text((8, 8), f'{sid} / {o}  -  frames in order, pink ring = hand anchor, finger layer on top, last column = onion skin', fill=(90, 40, 60))
    for r, (ph, cells) in enumerate(rows):
        y = 30 + r * (chh + 22); dr.text((8, y), ph, fill=(140, 50, 90))
        onion = Image.new('RGBA', tuple(kan), (0, 0, 0, 0))
        for c, (f, im) in enumerate(cells):
            bg = Image.new('RGBA', im.size, (255, 250, 245, 255)); bg.alpha_composite(im)
            S.paste(bg.convert('RGB').resize((cw - 4, chh)), (c * cw + 2, y + 16))
            t = im.copy(); t.putalpha(t.getchannel('A').point(lambda v: v // max(1, len(cells)) + (v // 3 if c == 0 else 0)))
            onion.alpha_composite(t)
        bg = Image.new('RGBA', onion.size, (255, 250, 245, 255)); bg.alpha_composite(onion)
        S.paste(bg.convert('RGB').resize((cw - 4, chh)), ((cols - 1) * cw + 2, y + 16))
    os.makedirs(out, exist_ok=True); p = os.path.join(out, f'review-{sid}-{o}.jpg'); S.save(p, quality=86); print('  sheet', p)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('scenes', nargs='*'); ap.add_argument('--manifest', default=os.path.join(ROOT, 'assets/popup/manifest.json'))
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs/p1_4/review')); a = ap.parse_args()
    m = json.load(open(a.manifest)); fails, notes = [], []
    if m.get('approved') is not False: fails.append('manifest: approved must stay false (owner approval only)')
    scenes = m.get('scenes') or {}
    for sid in (a.scenes or scenes):
        if sid not in scenes: fails.append(f'{sid}: not in the manifest'); continue
        print(sid); check_scene(sid, scenes[sid], a.out, fails, notes)
    for n in notes: print('NOTE', n)
    for f in fails: print('FAIL', f)
    print(f'{len(scenes) if not a.scenes else len(a.scenes)} scene(s), {len(fails)} hard failure(s), {len(notes)} note(s) for the visual review')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
