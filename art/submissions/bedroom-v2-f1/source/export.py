"""Register native artwork in F1's shared frame and make walk review proofs."""
from pathlib import Path
import json
from statistics import median
import subprocess
import sys
import numpy as np
from scipy.ndimage import binary_dilation, label
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parents[2]
SOURCE = ROOT / "source"
DIRECTIONS = ("down", "left", "right", "up")
SCALE = 95 / 246
PX,PY = 112,264
R = Image.Resampling.LANCZOS

def trim(image, threshold):
    rgba = np.array(image.convert("RGBA"))
    alpha = rgba[...,3]
    labels, _ = label(alpha>threshold)
    areas = np.bincount(labels.ravel())
    areas[0] = 0
    keep = labels == areas.argmax()
    # Keep a thin illustrated antialias edge, never the generated matte or dust.
    keep = binary_dilation(keep,iterations=1)
    rgba[...,3] = np.where(keep,alpha,0)
    im=Image.fromarray(rgba)
    return im.crop(im.getchannel("A").getbbox())

def registered(image, size, center, bottom, scale):
    w,h = [round(v*scale) for v in image.size]
    output=Image.new("RGBA",size)
    output.alpha_composite(image.resize((w,h),R), (round(size[0]/2-center*scale),bottom-h))
    return output

def sole_center(image):
    alpha=np.asarray(image.getchannel("A"))
    ys,xs=np.nonzero(alpha[-10:]>50)
    return float(xs.mean())

def cels(direction):
    im=Image.open(SOURCE/f"walk-{direction}.png")
    for j in range(8):
        row,col=divmod(j,4)
        rect=(col*im.width//4,row*im.height//2,(col+1)*im.width//4,(row+1)*im.height//2)
        crop=im.crop(rect)
        figure=trim(crop,75 if direction=="down" else 45)
        # Sheet root is fixed in source cell coordinates. These offsets adjust
        # the shared root per facing, without recentering a lifted foot per frame.
        # The bounding rectangle of the selected cel records its source origin.
        alpha = np.asarray(crop.getchannel("A"))
        components,_=label(alpha>(75 if direction=="down" else 45))
        bins=np.bincount(components.ravel());bins[0]=0
        _,xs=np.nonzero(components==bins.argmax())
        x0=max(0,int(xs.min())-1)
        yield figure,x0

def text(draw, xy, line, size=15):
    font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",size)
    draw.text(xy,line,font=font,fill="#fff2df",stroke_width=2,stroke_fill="#382033")

room=Image.open(REPO/"assets/kamar/latar-kamar-bersih.webp").convert("RGBA")
checks={}
runtime={}
for direction in DIRECTIONS:
    raw=trim(Image.open(SOURCE/f"master-{direction}.png"),45)
    factor=984/raw.height
    assert factor<1
    master=registered(raw,(896,1088),sole_center(raw),1056,factor)
    master.save(ROOT/f"master/turnaround-{direction}.png",optimize=True)
    idle=master.resize((224,272),R)
    idle.save(ROOT/f"base/idle-{direction}-0.png",optimize=True)
    # 1-pixel breathing displacement tapers out before the legs. Soles and
    # transparent margins are byte-identical to idle 0.
    breath=idle.transform(idle.size, Image.Transform.MESH, [
        ((0,0,224,126),(0,-1,0,125,224,125,224,-1)),
        ((0,126,224,216),(0,125,0,216,224,216,224,125)),
        ((0,216,224,272),(0,216,0,272,224,272,224,216)),
    ],Image.Resampling.BICUBIC)
    breath.paste(idle.crop((0,216,224,272)),(0,216))
    assert idle.crop((0,220,224,272)).tobytes()==breath.crop((0,220,224,272)).tobytes()
    breath.save(ROOT/f"base/idle-{direction}-1.png",optimize=True)

    figures=list(cels(direction))
    # Use one resize per facing, rather than normalizing height separately and
    # introducing head-size pulsation. Grounding is part of sprite registration.
    walk_scale=246/median([f.height for f,x0 in figures])
    root={"down":222,"up":223,"left":214,"right":237}[direction]
    frames=[]
    for i,(figure,x0) in enumerate(figures):
        cel=registered(figure,(224,272),root-x0,PY,walk_scale)
        cel.save(ROOT/f"base/walk-{direction}-{i}.png",optimize=True)
        frames.append(cel)
    assert len({f.tobytes() for f in frames})==8
    runtime[direction]=(idle,frames)
    checks[direction]={"sourceRootX":root,"commonScale":walk_scale,"walkingCels":8,
                       "sources":[f"source/master-{direction}.png",f"source/walk-{direction}.png"]}

    standing=room.copy()
    for x,y in [(751,665),(1152,478),(563,741)]:
        sprite=idle.resize((round(224*SCALE),round(272*SCALE)),R)
        standing.alpha_composite(sprite,(x-round(PX*SCALE),y-round(PY*SCALE)))
    standing.convert("RGB").save(ROOT/f"bukti/di-kamar-{direction}.png",optimize=True)

    # Advancing preview recreates distance-driven cadence on a neutral stage.
    # A floor ruler makes 1x unit scale independently inspectable. At 165 u/s
    # each cel is visible for about 45.45 ms.
    for zoom,suffix in [(1,""),(2,"-2x")]:
        gallery=[]
        for step in range(66):
            horizontal = direction in ("left","right")
            width,height = (620,176) if horizontal else (246,646)
            im=Image.new("RGBA",(width*zoom,height*zoom),"#754955")
            draw=ImageDraw.Draw(im)
            distance=step*7.5
            y=round((127 if horizontal else 124+distance if direction=="down" else 612-distance)*zoom)
            x=round((548-distance if direction=="left" else 69+distance if direction=="right" else 123)*zoom)
            draw.line((22*zoom,y,(width-22)*zoom,y),fill="#b8877e",width=zoom)
            spr=frames[step%8].resize((round(224*SCALE*zoom),round(272*SCALE*zoom)),R)
            im.alpha_composite(spr,(x-round(PX*SCALE*zoom),y-round(PY*SCALE*zoom)))
            draw.line((x-5*zoom,y,x+5*zoom,y),fill="#ffe1ad",width=zoom)
            text(draw,(9*zoom,6*zoom),f"{direction}  |  {zoom}x  |  cel {step%8+1}/8",12*zoom)
            gallery.append(im.convert("RGB"))
        gallery[0].save(ROOT/f"bukti/jalan-{direction}{suffix}.webp",save_all=True,
            append_images=gallery[1:],duration=[46 if i%2 else 45 for i in range(66)],
            loop=0,lossless=False,quality=88)

og=Image.open(REPO/"assets/bersama/zila-jalan-down-1.webp").convert("RGBA")
og=og.crop(og.getchannel("A").getbbox())
old=og.resize((round(og.width*95/og.height),95),R)
new=runtime["down"][0].resize((round(224*SCALE),round(272*SCALE)),R)
comp=room.crop((500,464,1036,790))
comp.alpha_composite(old,(156-old.width//2,206-95))
comp.alpha_composite(new,(383-round(PX*SCALE),206-round(PY*SCALE)))
d=ImageDraw.Draw(comp)
text(d,(25,18),"Zila OG 95 u")
text(d,(278,18),"Zila V2 F1 95 u")
d.line((98,206,442,206),fill="#fff1d0",width=1)
comp.convert("RGB").save(ROOT/"bukti/identitas-og-vs-v2.png",optimize=True)
manifest=dict(char="zila",version=2,batch="F1",status="codex-delivery",approved=False,
    frame=[224,272],pivot=[112,264],figure=246,units=95,dirs=DIRECTIONS,
    states=dict(idle=2,walk=8),walk=dict(cycleUnits=60,order="contactL,down,pass,up,contactR,down,pass,up"),
    mirroredRight=False,outfits={"base":{"label":"Pink kesayangan"}})
(ROOT/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
(ROOT/"bukti/registration.json").write_text(json.dumps(checks,indent=2)+"\n")
# Official validator scans every folder as an outfit. Point it to the
# runtime subtree via an isolated staging root, keeping master and proofs.
from tempfile import TemporaryDirectory
with TemporaryDirectory() as td:
    staged=Path(td)/"base"
    staged.symlink_to(ROOT/"base",target_is_directory=True)
    output=subprocess.run([sys.executable,str(REPO/"tools/zila-v2/check_frames.py"),td,
        "--json",str(ROOT/"bukti/validator.json")],text=True,capture_output=True)
    (ROOT/"bukti/validator.txt").write_text(output.stdout+output.stderr)
    print(output.stdout)
