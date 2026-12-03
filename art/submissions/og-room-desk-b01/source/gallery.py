from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, hashlib, zipfile
root=Path('art/submissions/og-room-desk-b01')
room=Image.open('assets/kamar/latar-kamar-bersih.webp').convert('RGBA')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
gallery=Image.new('RGB',(1016,414),'#2a1925')
detail=Image.new('RGB',(852,278),'#4b343f')
g=ImageDraw.Draw(gallery)
d=ImageDraw.Draw(detail)
for idx,(o,label) in enumerate((('pink','Pink lama'),('maroon','Dress maroon'),('cream','Maroon + rok cream'))):
    i=room.copy()
    m=Image.open('assets/kamar/interaksi-desk.webp' if o=='pink' else root/f'masters/interaksi-desk-{o}.png').convert('RGBA')
    i.alpha_composite(m.resize((185,164),Image.Resampling.LANCZOS),(350,566))
    x=16+idx*332
    g.text((x,12),label,font=font,fill='white')
    gallery.paste(i.crop((290,500,610,820)),(x,44))
    g.text((x,370),'1 px gambar = 1 px dunia',font=font,fill='#edcabb')
    x=12+idx*280
    d.text((x,10),label,font=font,fill='white')
    detail.paste(m,(x+(264-m.width)//2,38),m.getchannel('A'))
    if o=='cream':
        guide=i.crop((320,540,560,783)).resize((480,486),Image.Resampling.NEAREST)
        draw=ImageDraw.Draw(guide)
        draw.rectangle((60,52,430,380),outline='#ffe187',width=2)
        for px,py,c in [(418,655,'#66e2fd'),(442,735,'#ff91aa')]:
            a,b=(px-320)*2,(py-540)*2
            draw.line((a-8,b,a+8,b),fill=c,width=2);draw.line((a,b-8,a,b+8),fill=c,width=2)
        guide.save(root/'review/placement-overlay.png')
gallery.save(root/'review/room-comparison.png')
detail.save(root/'review/native-comparison.png')
for o in ('maroon','cream'):
    p=Image.open(root/f'masters/interaksi-desk-{o}.png').convert('RGBA')
    w=Image.open(root/f'masters/interaksi-desk-{o}.webp').convert('RGBA')
    assert p.size==w.size==(264,234)
    assert p.getchannel('A').tobytes()==w.getchannel('A').tobytes()
    assert all(a==b for a,b in zip(p.getdata(),w.getdata()) if a[3])
    assert all(p.getpixel((x,y))[3]==0 for x,y in [(0,0),(263,0),(0,233),(263,233)])
    with zipfile.ZipFile(root/f'source/{o}.ora') as z: assert z.testzip() is None
a,b=[Image.open(root/f'masters/interaksi-desk-{o}.png') for o in ('maroon','cream')]
assert a.crop((0,0,264,68)).tobytes()==b.crop((0,0,264,68)).tobytes()
for device,size in [('desktop',(1280,720)),('android-landscape',(800,360)),('android-portrait',(390,844))]:
    for o in ('pink','maroon','cream'):
        assert Image.open(root/f'review/{device}-{o}.png').size==size
print('PASS: 2 PNG/WebP pairs preserve visible RGBA; transparent margins, shared head pixels, 2 healthy ORA archives, 9 camera captures')
