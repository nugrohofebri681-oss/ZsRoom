#!/usr/bin/env python3
"""TEST FIXTURE ONLY (not art): a stand-in R3.1 delivery so the stop-from-contact pipeline can be
tested before Codex delivers. Copies an R3 delivery and fakes the four contact-to-stop cels from
existing frames.
  default (K2 of 2026-12-04, body moves over the front foot): stop-<dir>-L-0 = walk cel 0 (contact),
          stop-<dir>-L-1 = idle, stop-<dir>-R-0 = walk cel 6, stop-<dir>-R-1 = idle (root advance ~13 u)
  --short (K2 as revised 2026-12-05, last step put down short under the body): both stop cels = idle,
          so the measured root advance is 0. The poses are wrong on purpose (foot pops): only the
          distance/timing pipeline is exercised.
It inherits every R3 art problem (K1 landing, K3 hair seam): never use it as evidence of art quality.
   python3 tools/zila-v2/make_r31_fixture.py <r3-delivery-dir> <out-dir> [--short]"""
import os, shutil, sys
src, out = sys.argv[1], sys.argv[2]; SHORT = '--short' in sys.argv
for sub in ('base',):
    os.makedirs(os.path.join(out, sub), exist_ok=True)
    for f in os.listdir(os.path.join(src, sub)):
        if f.endswith('.png'): shutil.copy(os.path.join(src, sub, f), os.path.join(out, sub, f))
    dirs = sorted({f.split('-')[1] for f in os.listdir(os.path.join(src, sub)) if f.startswith('walk-')})
    for dn in dirs:
        c0, c6 = (f'idle-{dn}-0', f'idle-{dn}-0') if SHORT else (f'walk-{dn}-0', f'walk-{dn}-6')
        for dst, fr in ((f'stop-{dn}-L-0', c0), (f'stop-{dn}-L-1', f'idle-{dn}-0'), (f'stop-{dn}-R-0', c6), (f'stop-{dn}-R-1', f'idle-{dn}-0')):
            shutil.copy(os.path.join(src, sub, fr + '.png'), os.path.join(out, sub, dst + '.png'))
if os.path.exists(os.path.join(src, 'manifest.json')): shutil.copy(os.path.join(src, 'manifest.json'), os.path.join(out, 'manifest.json'))
print('fixture', 'short' if SHORT else 'contact', out, 'dirs', ','.join(dirs))
