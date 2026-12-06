#!/usr/bin/env python3
"""F1 artwork freeze record (owner 2026-12-05: freeze left and right once the core audits and visual checks pass).
   python3 tools/zila-v2/f1_freeze.py --check          verify every frozen PNG is byte-identical (exit 1 otherwise)
   python3 tools/zila-v2/f1_freeze.py --write <dir>... write docs/bedroom-v2/f1-review/F1_FREEZE.json (only on owner decision)
   python3 tools/zila-v2/f1_freeze.py --candidate      write F1_FREEZE_CANDIDATE.json: all four directions, per-cel sha256,
                                                       manifest sha256, source commits, official gate results;
                                                       status READY_FOR_OWNER_APPROVAL (freezes nothing, approves nothing)
   python3 tools/zila-v2/f1_freeze.py --check-candidate verify the four packages still match the candidate record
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

CAND = os.path.join(ROOT, 'docs/bedroom-v2/f1-review/F1_FREEZE_CANDIDATE.json')
PKG = {'left': 'art/submissions/bedroom-v2-f1-r3-1-k4', 'right': 'art/submissions/bedroom-v2-f1-right',
       'down': 'art/submissions/bedroom-v2-f1-down', 'up': 'art/submissions/bedroom-v2-f1-up'}

def candidate():
    import subprocess
    run = lambda *a: subprocess.run(a, cwd=ROOT, capture_output=True, text=True)
    rec = {'status': 'READY_FOR_OWNER_APPROVAL', 'approved': False,
           'note': 'Candidate record only. Freezing down/up (f1_freeze.py --write) and approved:true are owner decisions.',
           'contract': {'walkCels': 12, 'cycleU': 60, 'speeds': [110, 165], 'pivot': [112, 264], 'frames': {'left': [224, 272], 'right': [224, 272], 'down': [224, 312], 'up': [224, 312]},
                        'gates': {'timeToIdleMaxS@110': 0.35, 'stopTotalU': 15, 'k4LegBackU': 9}},
           'directions': {}}
    for d, pkg in PKG.items():
        base = os.path.join(ROOT, pkg, 'base'); man = os.path.join(ROOT, pkg, 'manifest.json')
        m = json.load(open(man)); out = os.path.join('/tmp', f'f1cand-{d}.json')
        cf = run('python3', 'tools/zila-v2/check_frames.py', pkg, '--k4').stdout.strip().splitlines()[-1]
        ga = run('python3', 'tools/zila-v2/motion_audit.py', pkg + '/base', '--cycle', '60', '--k4', '--gate', '110', '--dirs', d, '--manifest', pkg + '/manifest.json', '--json', out)
        A = json.load(open(out)); V = A['transitionSim'][d]['v2']; os.remove(out)
        commit = run('git', 'log', '-1', '--format=%H', '--', pkg + '/base').stdout.strip()
        rec['directions'][d] = {
            'package': pkg, 'artCommit': commit, 'manifestSha256': sha(man), 'manifestApproved': m.get('approved'),
            'cels': {f: sha(os.path.join(base, f)) for f in sorted(os.listdir(base)) if f.endswith('.png')},
            'structure': cf, 'motionGate': 'PASS' if 'PASS' in ga.stdout.split('GATE', 1)[-1].splitlines()[0] else 'FAIL',
            'stop': {'timeToIdleMaxS@110': V['timeToIdleMaxS@110'], 'timeToIdleMaxS@165': V['timeToIdleMaxS@165'], 'travelMaxU': V['travelMaxU'],
                     'k4LegBackMaxU': V['legBackU']['stopMaxU'], 'visiblePopMaxU': V['stopVisiblePopMaxU']}}
    json.dump(rec, open(CAND, 'w'), indent=1)
    for d, r in rec['directions'].items(): print(d, len(r['cels']), 'cel', r['structure'], r['motionGate'], r['stop'])

def check_candidate():
    rec = json.load(open(CAND)); bad = []
    for d, r in rec['directions'].items():
        base = os.path.join(ROOT, r['package'], 'base')
        if sorted(f for f in os.listdir(base) if f.endswith('.png')) != sorted(r['cels']): bad.append(f'{d}: file set changed')
        bad += [f'{d}/{f}: changed' for f, h in r['cels'].items() if not os.path.exists(os.path.join(base, f)) or sha(os.path.join(base, f)) != h]
        if sha(os.path.join(ROOT, r['package'], 'manifest.json')) != r['manifestSha256']: bad.append(f'{d}: manifest changed')
    print('\n'.join(bad) or 'F1 candidate intact: ' + ', '.join(f"{d} ({len(r['cels'])} cel)" for d, r in rec['directions'].items())); return not bad

if __name__ == '__main__':
    if '--candidate' in sys.argv: candidate(); sys.exit(0)
    if '--check-candidate' in sys.argv: sys.exit(0 if check_candidate() else 1)
    if '--write' in sys.argv: write(sys.argv[sys.argv.index('--write') + 1:])
    else: sys.exit(0 if check() else 1)
