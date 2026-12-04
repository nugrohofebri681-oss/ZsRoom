"""Measure visual sole separation and verify the exported preview playback."""
from pathlib import Path
import json
from PIL import Image, ImageDraw
import numpy as np

ROOT=Path(__file__).resolve().parent.parent
REPORT=json.loads((ROOT/"bukti/validator.json").read_text())
DIRS=("down","left","right","up")
SCALE=95/246

def im(direction,number):
    return Image.open(ROOT/f"base/walk-{direction}-{number}.png")

def sole_runs(image):
    # A visual proxy for heel/sole placement, not semantic foot tracking.
    alpha=np.array(image.getchannel("A"))
    xs=np.flatnonzero((alpha[243:264]>96).any(axis=0))
    return [(int(c[0]),int(c[-1])) for c in np.split(xs,np.where(np.diff(xs)>1)[0]+1) if len(c)>1]

r={}
sheet=Image.new("RGB",(828,472),"#765085")
draw=ImageDraw.Draw(sheet)
for row,direction in enumerate(DIRS):
    keys=[f"base/walk-{direction}-{i}.png" for i in range(8)]
    details=[REPORT[k] for k in keys]
    entry=dict(validatorPassed=sum(not x["errors"] for x in details),
        topRangePx=[min(x["bbox"][1] for x in details),max(x["bbox"][1] for x in details)],
        footRangePx=[min(x["feet_x"] for x in details),max(x["feet_x"] for x in details)])
    if direction in ("left","right"):
        entry["sideContactSoleProjection"]={}
        for i in (0,4):
            runs=sole_runs(im(direction,i))
            assert len(runs)==2,(direction,i,runs)
            # The rear of the shoe is left for a right-facing character, right
            # for a left-facing one. Compare these projected silhouette edges.
            axis=0 if direction=="right" else 1
            span=runs[1][axis]-runs[0][axis]
            entry["sideContactSoleProjection"][i]=dict(supportPixelIntervals=runs,
                estimatedHeelSpacingPx=span,estimatedHeelSpacingWorld=round(span*SCALE,2))
    r[direction]=entry
    for factor,suffix in ((1,""),(2,"-2x")):
        anim=Image.open(ROOT/f"bukti/jalan-{direction}{suffix}.webp")
        assert anim.n_frames==66
        time=0
        for n in range(anim.n_frames):
            anim.seek(n)
            anim.load()
            time+=anim.info["duration"]
        assert abs(time-3000)<=4
    for col in range(9):
        tile=(Image.open(ROOT/f"base/idle-{direction}-0.png") if col==0 else im(direction,col-1))
        tile=tile.resize((87,105),Image.Resampling.LANCZOS)
        x=8+col*91;y=4+row*117
        sheet.paste(tile,(x,y),tile.getchannel("A"))
        draw.line((x,y+102,x+87,y+102),fill="#e8c699")
        draw.text((x+25,y+107),"idle" if not col else str(col-1),fill="#ffedd7")
sheet.save(ROOT/"bukti/motion-strip.png")
(ROOT/"bukti/motion-measurements.json").write_text(json.dumps(r,indent=2)+"\n")
print(json.dumps(r,indent=2))
