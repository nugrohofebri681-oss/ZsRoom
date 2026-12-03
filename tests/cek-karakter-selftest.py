#!/usr/bin/env python3
"""Self-test for tools/cek-karakter.py with synthetic frames (no real art needed).

    python3 tests/cek-karakter-selftest.py
"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

TOOL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'cek-karakter.py')


def fig(path, top, sole=264, size=(224, 272), stray=False):
    im = Image.new('RGBA', size, (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([62, top, 162, top + 102], fill=(90, 50, 50, 255))
    d.rectangle([82, top + 100, 142, sole - 1], fill=(200, 120, 130, 255))
    if stray:
        d.rectangle([5, 5, 12, 12], fill=(0, 0, 0, 255))
    im.save(path)
    return im


def head(path, neck):
    im = Image.new('RGBA', (224, 272), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([62, 18, 162, 121], fill=(90, 50, 50, 255))
    d.rectangle([66, 100, 72, 150], fill=(90, 50, 50, 255)); d.rectangle([152, 100, 158, 150], fill=(90, 50, 50, 255))
    if neck:
        d.rectangle([80, 121, 144, 160], fill=(200, 120, 130, 255))
    im.save(path)


CASES = [  # (relative path, expected pass, builder)
    ('zila-good.png', True, lambda p: fig(p, 18)),
    ('febri-good.png', True, lambda p: fig(p, 8)),
    ('febri-master.png', True, lambda p: fig(p, 8).resize((896, 1088), Image.NEAREST).save(p)),
    ('febri-clipped.png', False, lambda p: fig(p, -3)),          # v1 problem: 267 px on a 264 pivot
    ('zila-too-tall.png', False, lambda p: fig(p, 8)),            # Zila drawn at Febri height
    ('zila-feet-low.png', False, lambda p: fig(p, 18, sole=268)),
    ('zila-old-canvas.png', False, lambda p: fig(p, 18, size=(192, 272))),
    ('zila-sheet-leftover.png', False, lambda p: fig(p, 18, stray=True)),
    ('head/zila-down-netral.png', True, lambda p: head(p, False)),
    ('head/zila-down-neck-in-head.png', False, lambda p: head(p, True)),
]

bad = 0
with tempfile.TemporaryDirectory() as tmp:
    os.makedirs(os.path.join(tmp, 'head'))
    for rel, want, build in CASES:
        p = os.path.join(tmp, rel); build(p)
        got = subprocess.run([sys.executable, TOOL, p], capture_output=True, text=True).returncode == 0
        ok = got == want
        bad += not ok
        print(('ok   ' if ok else 'BAD  ') + f'{rel:34s} expected {"PASS" if want else "FAIL"}, got {"PASS" if got else "FAIL"}')
print(f'\n{len(CASES) - bad}/{len(CASES)} cases behave as expected')
sys.exit(1 if bad else 0)
