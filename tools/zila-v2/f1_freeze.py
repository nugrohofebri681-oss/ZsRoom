#!/usr/bin/env python3
"""F1 artwork freeze record (owner 2026-12-05: freeze left and right once the core audits and visual checks pass).
   python3 tools/zila-v2/f1_freeze.py --check          verify every frozen PNG is byte-identical (exit 1 otherwise)
   python3 tools/zila-v2/f1_freeze.py --write <dir>... write docs/bedroom-v2/f1-review/F1_FREEZE.json (only on owner decision)
The record does not set approved:true in any manifest: approval stays the owner's."""
import hashlib, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REC = os.path.join(ROOT, 'docs/bedroom-v2/f1-review/F1_FREEZE.json')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def write(dirs):
    rec = json.load(open(REC)) if os.path.exists(REC) else {'frozen': {}}
    for d in dirs:
        base = os.path.join(ROOT, d, 'base')
        rec['frozen'][d] = {f: sha(os.path.join(base, f)) for f in sorted(os.listdir(base)) if f.endswith('.png')}
    json.dump(rec, open(REC, 'w'), indent=1); print('frozen', {d: len(v) for d, v in rec['frozen'].items()})

def check():
    rec = json.load(open(REC)); bad = []
    for d, files in rec['frozen'].items():
        base = os.path.join(ROOT, d, 'base')
        now = sorted(f for f in os.listdir(base) if f.endswith('.png'))
        if now != sorted(files): bad.append(f'{d}: file set changed')
        bad += [f'{d}/base/{f}: changed' for f, h in files.items() if not os.path.exists(os.path.join(base, f)) or sha(os.path.join(base, f)) != h]
    print('\n'.join(bad) or f"F1 freeze intact: {', '.join(f'{d} ({len(v)} cel)' for d, v in rec['frozen'].items())}"); return not bad

if __name__ == '__main__':
    if '--write' in sys.argv: write(sys.argv[sys.argv.index('--write') + 1:])
    else: sys.exit(0 if check() else 1)
