"""F1 R3.1 visual check (2026-12-05): shown frames from release to idle on the bedroom floor, 1x, x3 nearest.
usage: python3 tools/zila-v2/r31_filmstrip.py   (run from the repo root, after motion-r31.json is built)"""
import json
from PIL import Image, ImageDraw
D='art/submissions/bedroom-v2-f1-r3-1/base/'; S=95/246
room=Image.open('assets/kamar/latar-kamar-bersih.webp').convert('RGBA')
d=json.load(open('docs/bedroom-v2/f1-review/motion-r31.json'))['transitionSim']['left']['v2']['stop']
def fname(f):
    if f.startswith('walk'): return 'walk-left-'+f[4:]
    if f=='idle': return 'idle-left-0'
    k,x,i=f.split('-'); return f'{k}-left-{x}-{i}'
def cel(n): return Image.open(D+n+'.webp').convert('RGBA').resize((round(224*S),round(272*S)),Image.LANCZOS)
W,H=round(224*S),round(272*S)
cases=[(1,0.25),(4,0.0),(5,0.75),(9,0.0)]
TW=W+16; TH=H+6
rows=[]
for c,fr in cases:
    r=[x for x in d if x['cel']==c and abs(x['frac']-fr)<1e-6][0]
    # prepend two walk frames before the release frame
    k0=int(r['frames'][0][4:]); pre=[(f'walk{(k0-2)%12}',r['roots'][0]-10),(f'walk{(k0-1)%12}',r['roots'][0]-5)]
    seq=pre+list(zip(r['frames'],r['roots']))
    rows.append((f'lepas fase {c} +{fr}', seq))
maxn=max(len(s) for _,s in rows)
sheet=Image.new('RGBA',(maxn*TW+130,len(rows)*TH+4),(30,22,30,255)); g=ImageDraw.Draw(sheet)
for i,(lab,seq) in enumerate(rows):
    g.text((4,i*TH+TH//2),lab,fill=(240,225,230))
    base=seq[-1][1]
    for j,(f,rt) in enumerate(seq):
        x0=130+j*TW; y0=i*TH+2
        bg=room.crop((300,330,300+TW,330+H)); sheet.alpha_composite(bg,(x0,y0))
        im=cel(fname(f)); px=x0+TW//2-W//2-round(rt-base)+0  # left = forward
        tile=Image.new('RGBA',(TW,H)); tile.alpha_composite(im,(TW//2-W//2-round((rt-base)) - 0,0))
        sheet.alpha_composite(tile,(x0,y0))
        g.line([(x0+TW//2,y0+H-4),(x0+TW//2,y0+H-1)],fill=(255,255,255))   # fixed world marker = final root
        g.text((x0+2,y0+1),f,fill=(255,255,255))
big=sheet.resize((sheet.width*3,sheet.height*3),Image.NEAREST)
big.convert('RGB').save('docs/bedroom-v2/f1-review/r31/stop-filmstrip-1x-x3.webp', lossless=True); print(big.size)
