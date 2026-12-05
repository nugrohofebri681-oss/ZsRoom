"""F1 R3.1 visual check (2026-12-05): onion skin of frame pairs at 1x gameplay scale, x4 nearest.
usage: python3 tools/zila-v2/r31_onion.py   (run from the repo root)"""
# 1x render (95 u tall = 95 px) of frame pairs at their world roots, onion-skinned, then x4 nearest for viewing
from PIL import Image, ImageDraw, ImageChops
D='art/submissions/bedroom-v2-f1-r3-1/base/'; S=95/246
def cel(n): 
    im=Image.open(D+n+'.webp').convert('RGBA'); return im.resize((round(224*S),round(272*S)),Image.LANCZOS)
W,H=round(224*S),round(272*S); PXs=112*S
def pair(a,ra,b,rb,label):
    # left = forward: world x = -root
    c=Image.new('RGBA',(W+30,H+4),(58,40,52,255))
    ia,ib=cel(a),cel(b)
    def tint(im,col):
        t=Image.new('RGBA',im.size,col+(0,)); a=im.getchannel('A').point(lambda v:int(v*.55)); t.putalpha(a); return t
    ox=22
    c.alpha_composite(tint(ia,(80,170,255)),(round(ox-ra),0)); c.alpha_composite(tint(ib,(255,120,90)),(round(ox-rb),0))
    return c, label
rows=[('walk-left-1',5,'walk-left-2',10,'jalan 1-2'),('walk-left-7',35,'walk-left-8',40,'jalan 7-8'),
      ('stop-left-L-0',0,'stop-left-L-1',5.41,'stop-L 0-1'),('stop-left-R-0',0,'stop-left-R-1',5.41,'stop-R 0-1'),
      ('stop-left-L-1',5.41,'idle-left-0',5.41,'stop-L 1-idle'),('walk-left-4',0,'stop-left-R-0',5.0,'jalan4-stopR0 pop')]
tiles=[pair(*r) for r in rows]
TW=W+30; sheet=Image.new('RGBA',(len(tiles)*(TW+6)+6,H+30),(30,22,30,255)); d=ImageDraw.Draw(sheet)
for i,(t,l) in enumerate(tiles):
    sheet.alpha_composite(t,(6+i*(TW+6),4)); d.text((6+i*(TW+6),H+10),l.split(' (')[0],fill=(240,225,230))
sheet=sheet.resize((sheet.width*4,sheet.height*4),Image.NEAREST)
sheet.convert('RGB').save('docs/bedroom-v2/f1-review/r31/stop01-onion-1x-x4.webp', lossless=True)
print(sheet.size)
