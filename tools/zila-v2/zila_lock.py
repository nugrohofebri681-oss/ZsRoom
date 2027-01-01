#!/usr/bin/env python3
"""Approved Zila character lock for Bedroom V2 1.0 (OWNER DECISION 2026-12-08, F1_R3_REVIEW.md §23: sprite D is the
final look of the original outfit; the seven other outfits stay as they are).

   python3 tools/zila-v2/zila_lock.py --check    verify every locked file is byte-identical and v2 is the default mode
                                                 (exit 1 otherwise). Run by test-bedroom.cjs.
   python3 tools/zila-v2/zila_lock.py --write    OWNER DECISION ONLY: (re)write docs/bedroom-v2/ZILA_LOCK.json

Locked: the eight ZV2 atlases + manifest the room draws, and the approved OG drawings they are built from
(bersama/zila-jalan = sprite D source from the Bromo/Bali update on main f9785bf, sabang/zila-pantai, the wardrobe
stills and walk-room sheets). Changing any of them needs a new owner decision and a --write."""
import glob, hashlib, json, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REC = os.path.join(ROOT, 'docs/bedroom-v2/ZILA_LOCK.json')
OUTFITS = ['maroon', 'brown', 'black', 'white', 'blue', 'cream']
GLOBS = ['assets/karakter/zila/v2-temp/*.webp', 'assets/karakter/zila/v2-temp/manifest.json',
         'assets/bersama/zila-jalan-*.webp', 'assets/sabang/zila-pantai-*.webp'] + \
        [f'assets/kamar/lemari-aktivitas-{o}-*.webp' for o in OUTFITS] + [f'assets/kamar/walk-room-{o}.webp' for o in OUTFITS]
sha = lambda p: hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read()).hexdigest()
files = lambda: sorted(os.path.relpath(f, ROOT) for g in GLOBS for f in glob.glob(os.path.join(ROOT, g)))

def default_mode():
    s = open(os.path.join(ROOT, 'kamar/zila-mode.js')).read()
    m = re.search(r"if \(!MODES\.includes\(mode\)\) mode = [^;]*\? 'f1' : '(\w+)'", s)
    return m and m.group(1)

if '--write' in sys.argv:
    json.dump({'decision': 'OWNER DECISION 2026-12-08: sprite D (ZV2 path, bersama/zila-jalan from the Bromo/Bali update) is the final look of the original outfit; v2 is the default mode',
               'reviewedCommit': 'f06bdc2', 'defaultMode': 'v2',
               'history': ['§24 (owner seam/cut audit request, baseline af79893): runtime atlases rebuilt with source-fragment cleaning, '
                           'skull-centre registration of side strides and 256x272 frames; source drawings unchanged, no new artwork',
                           'RC1 (owner acceptance of 74ac920): manifest gains per-atlas cache keys (v) and a build id; atlas images byte-identical to 74ac920'],
               'files': {f: sha(f) for f in files()}}, open(REC, 'w'), indent=1)
    print('locked', len(files()), 'files')
elif '--check' in sys.argv:
    rec = json.load(open(REC)); bad = []
    if sorted(rec['files']) != files(): bad.append('file set changed: ' + str(sorted(set(files()) ^ set(rec['files']))))
    bad += [f + ': changed' for f, h in rec['files'].items() if not os.path.exists(os.path.join(ROOT, f)) or sha(f) != h]
    if default_mode() != rec['defaultMode']: bad.append(f'default mode is {default_mode()}, approved {rec["defaultMode"]}')
    if bad: print('ZILA LOCK BROKEN:\n  ' + '\n  '.join(bad)); sys.exit(1)
    print(f'Zila lock intact: {len(rec["files"])} files, default mode {rec["defaultMode"]} ({rec["reviewedCommit"]})')
else: print(__doc__); sys.exit(2)
