"""Y-axis audit self-test (owner 2026-12-06): the vertical gates must accept a world-still walk and reject each
fault, on synthetic cels with known geometry (tools/zila-v2/vfixture.py; not art), plus the F1 R2 down/up cels.
  python3 tools/zila-v2/test_vertical_audit.py"""
import os, sys, tempfile, subprocess, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import motion_audit as M
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
res = []
def ok(name, cond, info=None):
    res.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + json.dumps(info)[:500] if info is not None else ''))

tmp = tempfile.mkdtemp(prefix='vfix-')
def fixture(dirn, h=312, fault='none'):
    d = os.path.join(tmp, f'{dirn}-{h}-{fault}'); subprocess.run([sys.executable, os.path.join(HERE, 'vfixture.py'), d, '--dir', dirn, '--h', str(h), '--fault', fault], check=True)
    return d
def audit(d, dirs):
    r = M.run(d, 60, 'FIX', dirs); return r, M.gate_vertical(r)

good = {}
for dn in ('down', 'up'):
    r, f = audit(fixture(dn), [dn]); v = r['dirs'][dn]['vertical']; good[dn] = r
    ok(f'{dn} 312 px, kaki tumpu diam di dunia: lolos semua gerbang sumbu Y', not f, f or {k: v[k] for k in ('supportStepMaxU', 'swingBackMaxU', 'stepsU', 'canvas')})
    ok(f'{dn}: kaki tumpu L di cel 0-5, R di cel 6-11 (label anatomis dari sisi layar)',
       [b['support'] for b in v['boundaries']] == ['L'] * 6 + ['R'] * 6, [b['support'] for b in v['boundaries']])
    ok(f'{dn}: langkah 30 u kiri dan kanan', all(abs(s - 30) < .6 for s in v['stepsU']), v['stepsU'])
    ok(f'{dn}: sol depan saat kontak ±15 u di bawah pivot (butuh ≥ 39 px di bawah pivot)', 14 <= v['canvas']['belowPivotU'] <= 16, v['canvas'])
    c = r['dirs'][dn]['cels']
    ok(f'{dn}: cel kontak 0 dan 6 menapak dua kaki, cel lain satu kaki', [len(x['feet']) for x in c] == [2] + [1] * 5 + [2] + [1] * 5, [''.join(sorted(x['feet'])) for x in c])

r, f = audit(fixture('down', 272), ['down'])
ok('down 272 px (kanvas kontrak sekarang): sol depan terpotong di tepi bawah -> gagal', any('clipped' in x for x in f), f)
for dn in ('down', 'up'):
    ok(f'{dn} benar: perkiraan angkat kaki ≈ 4 px (fixture 4 px), tanpa peringatan', not M.warn_vertical(good[dn]) and all(3 <= good[dn]['dirs'][dn]['vertical']['liftEstimatePx'][f] <= 5 for f in 'LR'),
       good[dn]['dirs'][dn]['vertical']['liftEstimatePx'])
    r, f = audit(fixture(dn, 312, 'lift'), [dn]); w = M.warn_vertical(r)
    ok(f'{dn} cacat "lift" 16 px: diperingatkan (belum gerbang sampai dikalibrasi di 1x)', w and all(14 <= r['dirs'][dn]['vertical']['liftEstimatePx'][f] <= 18 for f in 'LR'), {'warn': w, 'gate': f})
for fault, key in (('slip', 'slides'), ('flight', 'slides'), ('limp', 'uneven steps'), ('wobble', 'sideways')):
    for dn in ('down', 'up'):
        r, f = audit(fixture(dn, 312, fault), [dn])
        ok(f'{dn} cacat "{fault}" tertangkap ({key})', any(key in x for x in f), f)

# down<->up reversal: the grounded sole stays on its screen spot (anatomical foot flips side when the figure turns)
both = os.path.join(tmp, 'both')
os.makedirs(both)
for dn in ('down', 'up'):
    for fn in os.listdir(os.path.join(tmp, f'{dn}-312-none')): os.link(os.path.join(tmp, f'{dn}-312-none', fn), os.path.join(both, fn))
r = M.run(both, 60, 'FIX'); t = r['transitions']['turns']
ok('balik bawah↔atas: sol yang menapak tetap di tempatnya di layar ≤ 2 u (aturan sol layar)', all(t[k]['proposedMaxU'] <= 2 for k in ('down->up', 'up->down')), t)
ok('balik bawah↔atas: kaki anatomis yang sama akan melompat ke sisi lain (alasan aturan sol layar)', all(t[k]['sameFootMaxU'] > 10 for k in ('down->up', 'up->down')), {k: t[k]['sameFootMaxU'] for k in t})
ok('gerbang pembalikan (reverseArtLimitU) lolos untuk bawah↔atas', not [x for x in M.gate(r, 110) if 'reversing' in x], [x for x in M.gate(r, 110) if 'reversing' in x])

# real F1 R2 down/up (old 8-cel contract, half stride): must fail on world slide, not on clipping
r, f = audit(os.path.join(ROOT, 'art/submissions/bedroom-v2-f1/base'), ['down', 'up'])
ok('F1 R2 bawah/atas (8 cel, langkah separuh): gagal karena kaki tumpu meluncur, bukan karena kanvas', f and all('slides' in x for x in f), f)
print(f'\n{sum(res)}/{len(res)} lolos'); sys.exit(0 if all(res) else 1)
