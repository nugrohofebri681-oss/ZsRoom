"""Render real F1 cels against the stationary OG floor, and audit contact tracks."""
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import math
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from poses import CYCLE, DELIVERY, DIRECTIONS, PIVOT, Rig, SCALE, SIZE, VECTORS

REPO=DELIVERY.parents[2]
OUT=DELIVERY/"bukti"/"revisi"
LANCZOS=Image.Resampling.LANCZOS
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R1=Path(sys.argv[1]).resolve()
ROOM=Image.open(REPO/"assets/kamar/latar-kamar-bersih.webp").convert("RGBA")
TESTS=OUT/"validator-r2.json"
CARD=(330,264)
JOURNEY=3*CYCLE
PATHS={ # Crop centered on open rug and adjoining planks, in world units.
    "down": ((583,425), (165,118)),
    "left": ((585,463), (236,206)),
    "right": ((584,463), (89,206)),
    "up": ((583,435), (176,244)),
}

def txt(draw,xy,s,size,color="#ffedd7"):
    draw.text(xy,s,fill=color,font=ImageFont.truetype(FONT,size),
              stroke_width=max(1,size//12),stroke_fill="#321c2c")

def validate():
    with TemporaryDirectory() as tmp:
        (Path(tmp)/"base").symlink_to(DELIVERY/"base")
        p=subprocess.run([sys.executable,str(REPO/"tools/zila-v2/check_frames.py"),tmp,
            "--json",str(TESTS)],capture_output=True,text=True)
        (OUT/"validator-r2.txt").write_text(p.stdout+p.stderr)
        print(p.stdout.splitlines()[-1])
    return json.loads(TESTS.read_text())

def contact_audit(rig):
    dx,dy=VECTORS[rig.dir]
    records=[]
    maximum=0
    for phase in range(8):
        dist=phase*CYCLE/8
        _,feet=rig.walk(dist)
        active=[i for i,f in enumerate(feet) if f[2]]
        assert len(active)==1
        leg=active[0]
        x,y,_,_=feet[leg]
        # Inspect actual exported alpha for this shoe rather than declaring a
        # contact simply because the kinematic curve has a given location.
        raster=Image.open(DELIVERY/f"base/walk-{rig.dir}-{phase}.png").getchannel("A")
        expected=round(y)
        row=raster.crop((round(x-9),max(0,expected-3),round(x+10),expected+1))
        assert row.getextrema()[1]>100, (rig.dir,phase,leg,x,y)
        bob=round(math.sin(dist/(CYCLE/2)*math.tau)*1.3)
        segment=rig.segment(leg,(x,y),bob,0)
        segment_alpha=np.asarray(segment.getchannel("A"))
        yy,xx=np.nonzero(segment_alpha>96)
        sole_row=int(yy.max())
        # Centre of sole's band excludes thigh, hair and the other shoe.
        center_x=float(xx[yy>=sole_row-4].mean())
        exact_ground=[dist*dx+(x-PIVOT[0])*SCALE,dist*dy+(y-PIVOT[1])*SCALE]
        raster_ground=[dist*dx+(center_x-PIVOT[0])*SCALE,dist*dy+(sole_row+1-PIVOT[1])*SCALE]
        records.append(dict(phase=phase,travelUnits=dist,support="A" if leg==0 else "B",
            authoredSolePx=[round(x,3),round(y,3)],rasterSolePx=[round(center_x,3),sole_row+1],
            authoredGroundWorld=[round(q,4) for q in exact_ground],
            rasterGroundWorld=[round(q,4) for q in raster_ground]))
    spreads={}
    for shoe in ("A","B"):
        samples=[r for r in records if r["support"]==shoe]
        exact=np.array([r["authoredGroundWorld"] for r in samples])
        rendered=np.array([r["rasterGroundWorld"] for r in samples])
        authored=float(np.max(np.linalg.norm(exact-exact[0],axis=1)))
        actual=float(np.max(np.linalg.norm(rendered-rendered[0],axis=1)))
        assert authored<.001
        assert actual<=2.0
        spreads[shoe]={"authoredMaxWorldDrift":round(authored,3),"rasterMaxWorldDrift":round(actual,3)}
        maximum=max(maximum,actual)
    return dict(samples=records,contactSpreads=spreads,maxRasterWorldDrift=round(maximum,3))

def stage(rig,direction,variant,zoom,rate,filename,include_old=True,continuous=False):
    (cx,cy),(origin_x,origin_y)=PATHS[direction]
    floor=ROOM.crop((cx,cy,cx+CARD[0],cy+CARD[1]))
    floor=floor.resize((CARD[0]*zoom,CARD[1]*zoom),LANCZOS)
    dx,dy=VECTORS[direction]
    old=[Image.open(R1/f"walk-{direction}-{i}.png").convert("RGBA") for i in range(8)]
    new=[Image.open(DELIVERY/f"base/walk-{direction}-{i}.png").convert("RGBA") for i in range(8)]
    versions=(("R1",old,60),("R2",new,CYCLE)) if include_old else ((variant,new,CYCLE),)
    takeoff=0.42
    stop=takeoff+JOURNEY/rate
    timeline=[]
    # One 3.15-second clip, with an idle lead-in and a settled silhouette at the end.
    for f in range(95):
        t=f/30
        dist=min(JOURNEY,max(0,(t-takeoff)*rate))
        px=(origin_x+dx*dist)*zoom
        py=(origin_y+dy*dist)*zoom
        row=Image.new("RGB",(floor.width*len(versions),floor.height))
        for j,(label,cels,cycle) in enumerate(versions):
            picture=floor.copy()
            state="idle"
            if takeoff<=t<stop:
                local=dist%cycle
                image=rig.walk(local)[0] if continuous else cels[math.floor(local/(cycle/8))%8]
                state="jalan"
            elif label!="R1" and .17<t<takeoff:
                image=rig.transition("enter",(t-.17)/(takeoff-.17))
                state="mulai"
            elif label!="R1" and stop<=t<stop+.25:
                image=rig.transition("exit",(t-stop)/.25)
                state="berhenti"
            else:
                image=rig.idle
            tile=image.resize((round(SIZE[0]*SCALE*zoom),round(SIZE[1]*SCALE*zoom)),LANCZOS)
            picture.alpha_composite(tile,(round(px-PIVOT[0]*SCALE*zoom),round(py-PIVOT[1]*SCALE*zoom)))
            draw=ImageDraw.Draw(picture)
            # Separate feet/pivot overlay appears only below the sprite.
            draw.line((px-4*zoom,py+2*zoom,px+4*zoom,py+2*zoom),fill="#f6c988",width=zoom)
            suffix=" · pose antara" if continuous else ""
            txt(draw,(8*zoom,7*zoom),f"{label}  {direction}  {zoom}×  {rate} u/s{suffix}",11*zoom)
            txt(draw,(8*zoom,22*zoom),state,10*zoom)
            row.paste(picture.convert("RGB"),(j*floor.width,0))
        timeline.append(row)
    timeline[0].save(filename,save_all=True,append_images=timeline[1:],duration=33,loop=0,quality=88)
    result=Image.open(filename)
    assert result.n_frames>20 and result.size==(floor.width*len(versions),floor.height)

official=validate()
changes={}
report={}
for direction in DIRECTIONS:
    rig=Rig(direction)
    report[direction]=contact_audit(rig)
    for zoom in (1,2):
        stage(rig,direction,"R2",zoom,72,OUT/f"jalan-{direction}-{zoom}x.webp")
    stage(rig,direction,"R2",1,165,OUT/f"jalan-{direction}-165u.webp",include_old=False)
    stage(rig,direction,"R2",1,72,OUT/f"jalan-{direction}-continuous.webp",include_old=False,continuous=True)
    # Preserve the neutral face pixel-for-pixel in all walk samples, allowing
    # the documented global bob of up to one raster pixel.
    for phase in range(8):
        d=phase*CYCLE/8; bob=round(math.sin(d/(CYCLE/2)*math.tau)*1.3)
        cel=Image.open(DELIVERY/f"base/walk-{direction}-{phase}.png").convert("RGBA")
        visible=np.array(cel.crop((0,13+bob,224,145+bob)))
        neutral=np.array(rig.idle.crop((0,13,224,145)))
        assert np.array_equal(visible[...,3],neutral[...,3])
        assert np.array_equal(visible[neutral[...,3]>0],neutral[neutral[...,3]>0])
    for state,frame in [("enter",0),("exit",3)]:
        cel=Image.open(OUT/"transition-cels"/f"{state}-{direction}-{frame}.png").convert("RGBA")
        assert cel.tobytes()==rig.idle.tobytes()
old=json.loads((OUT/"validator-r1.json").read_text())
flags={}
for key,p in official.items():
    def cats(entry):
        return ["sole-y" if s.startswith("soles at") else "sole-x" if s.startswith("feet centre") else s
                for s in entry["errors"]]
    flags[key]={"r1":cats(old[key]),"r2":cats(p)}
(OUT/"contact-audit.json").write_text(json.dumps(dict(root=list(PIVOT),scale=SCALE,
  proposedStepUnits=CYCLE/2,proposedCycleUnits=CYCLE,
  measurement="Greatest drift from first stance sample of each shoe. Between-cel hold is excluded.",
  byDirection=report,legacyFlagComparison=flags,
  oldValidatorR2Categories=dict(Counter(flag for p in flags.values() for flag in p["r2"]))),indent=2)+"\n")
print("Secondary contact/alpha audit PASS and 16 animated previews written")
