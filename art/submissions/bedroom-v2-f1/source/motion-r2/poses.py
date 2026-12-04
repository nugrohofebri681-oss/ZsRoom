"""Assemble pose art from the painted F1 torso and leg plates, at fixed registration."""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates

HERE = Path(__file__).resolve().parent
DELIVERY = HERE.parents[1]
RUNTIME = DELIVERY / "base"
SIZE = (224, 272)
DIRECTIONS = ("down", "left", "right", "up")
PIVOT = (112, 264)
SCALE = 95 / 246
STEP = 20
CYCLE = STEP * 2
VECTORS = {"down": (0, 1), "left": (-1, 0), "right": (1, 0), "up": (0, -1)}
# Each curve describes the centre of painted leg rows from thigh to heel.
DONORS = {
    "down": (
        ([(107,198),(111,210),(111,237),(111,264)], [(99,200),(99,220),(99,243),(99,264)]),
        ([(111,198),(116,212),(145,217),(145,264)], [(124,200),(124,220),(125,243),(125,264)])
    ),
    "up": (
        ([(111,198),(112,215),(111,249),(111,264)], [(102,200),(102,220),(102,245),(101,264)]),
        ([(111,198),(115,219),(142,220),(142,264)], [(124,200),(125,220),(125,246),(125,264)])
    ),
    "left": (
        ([(94,200),(120,206),(120,212),(108,224),(97,243),(105,266),(52,266),(52,228),(86,216)],
         [(112,204),(102,217),(92,239),(86,264)]),
    ),
    "right": (
        ([(115,198),(141,197),(147,218),(158,235),(186,236),(186,266),(126,266),(123,241),(119,222),(112,211)],
         [(126,201),(130,217),(144,240),(152,264)]),
    ),
}
# Narrow leg overlap starts below the painted hem. Irregular bottom edge of
# the skirt and trailing hair are retained from the idle plate.
HEM = {
    "down": [(0,218),(77,204),(88,203),(102,206),(116,207),(134,205),(151,201),(223,217)],
    "up": [(0,218),(76,205),(88,204),(107,207),(126,207),(144,202),(158,205),(223,217)],
    "left": [(0,211),(79,203),(93,199),(105,203),(129,203),(151,199),(173,196),(223,209)],
    "right": [(0,215),(66,197),(86,201),(103,204),(124,204),(137,200),(157,198),(223,211)],
}
# Hip and stationary sole locations on the exact neutral turnaround.
REST = {
    "down": ((99,201,99),(124,201,125)),
    "up": ((102,202,101),(124,202,125)),
    "left": ((104,199,103),(118,200,120)),
    "right": ((98,201,96),(117,200,118)),
}

YY, XX = np.mgrid[:SIZE[1], :SIZE[0]]
def read(path):
    return Image.open(path).convert("RGBA")

def polygon_mask(points):
    im = Image.new("L", SIZE)
    ImageDraw.Draw(im).polygon(points, fill=255)
    return np.asarray(im) > 0

def donor_mask(direction, index, points):
    if direction in ("left","right"):
        return polygon_mask(points)
    # The two neutral legs are split at their central transparent seam.
    split = 111 if direction=="down" else 112
    return (YY >= 200) & ((XX < split) if index == 0 else (XX >= split))

def premul(image):
    p = np.array(image, dtype=np.float32) / 255
    p[..., :3] *= p[..., 3:]
    return p

def to_rgba(data):
    color = np.divide(data[...,:3], data[...,3:], out=np.zeros_like(data[...,:3]),
                      where=data[...,3:] > 1e-5)
    return Image.fromarray(np.clip(np.round(np.dstack((color, data[...,3]))*255),0,255).astype(np.uint8))

class Rig:
    def __init__(self, direction):
        self.dir = direction
        self.idle = read(RUNTIME / f"idle-{direction}-0.png")
        self.idle2 = read(RUNTIME / f"idle-{direction}-1.png")
        art = self.idle.copy()
        hem = np.interp(XX[0], *zip(*HEM[direction]))
        mask = np.asarray(art.getchannel("A")).copy()
        mask[YY>hem] = 0
        art.putalpha(Image.fromarray(mask))
        self.torso = art
        donor = (read(HERE/f"{direction}-contact-donor.png")
                 if direction in ("left","right") else self.idle)
        self.donors = []
        for i,(poly,line) in enumerate(DONORS[direction]):
            p = premul(donor)
            p[~donor_mask(direction,i,poly)] = 0
            self.donors.append((p,np.array(line,dtype=float)))

    def segment(self, index, foot, bob, swing):
        """Bend thigh/sock rows toward the pinned heel. Shoe rows keep their
        regular height and width instead of shrinking with the leg."""
        pixels, line = self.donors[min(index,len(self.donors)-1)]
        hx,hy,_ = REST[self.dir][index]
        fx,fy = foot
        start = hy+bob-2
        # Under very short foreshortened legs the skirt hides the top of the shoe.
        shoe_height = 16 if self.dir in ("down","up") else 21
        ankle = fy-shoe_height
        start = min(start,ankle-6)
        knee = (start+ankle)/2
        # A little knee flex on swing, following the direction of travel.
        dx,dy = VECTORS[self.dir]
        bend = dx * swing * 3.5
        # Preserve the donor's own shaped shoe, neutralize just the leg's lean.
        x_to = np.interp(YY[:,0],[start,knee,ankle,fy],[hx,(hx+fx)*.5+bend,fx,fx])
        y_src = np.interp(YY[:,0],[start,knee,ankle,fy],line[:,1])
        src_center = np.interp(y_src,line[:,1],line[:,0])
        stock_x = XX + (src_center-x_to)[:,None]
        stock_y = np.broadcast_to(y_src[:,None],SIZE[::-1])
        result = np.stack([map_coordinates(pixels[...,k],[stock_y,stock_x],order=1,
                              mode="constant",cval=0) for k in range(4)],axis=-1)
        result[(YY<start)|(YY>=fy)] = 0
        if self.dir in ("left","right") and index == 1:
            # Slightly occluded, farther leg in the same warm plum palette.
            result[...,:3] *= (.87,.83,.87)
        return to_rgba(result)

    def moving_torso(self, swing):
        if not swing:
            return self.torso
        # Low-amplitude counter-swing confined to the lower sleeves. Leave
        # the crown, clips, face, shoulders, and upper hair pixels unchanged.
        left = np.exp(-((XX-80)/16)**2-((YY-182)/19)**2)
        right = np.exp(-((XX-143)/16)**2-((YY-182)/19)**2)
        weights = (left-right)*np.clip((YY-146)/31,0,1)
        pixels=premul(self.torso)
        output=np.stack([map_coordinates(pixels[...,i],
            [YY+weights*swing*1.45, XX],order=1,mode="constant",cval=0)
            for i in range(4)],axis=-1)
        output[:147]=pixels[:147]
        return to_rgba(output)

    def render(self, feet, bob=0, arm_swing=0):
        im = Image.new("RGBA",SIZE)
        order = sorted(range(2), key=lambda i:(feet[i][1],-i))
        for i in order:
            x,y,ground,lift = feet[i]
            im.alpha_composite(self.segment(i,(x,y),bob,lift))
        im.alpha_composite(self.moving_torso(arm_swing),(0,bob))
        return im

    def feet_at(self, distance):
        dx,dy = VECTORS[self.dir]
        # In elevation, make room above the root for stride projection. In
        # profile, place the stroke on both sides of the neutral pivot.
        vertical = dy != 0
        start = {"down": -0.35, "up": 15.25, "left": STEP/2, "right": STEP/2}[self.dir]
        release = 15 if vertical else STEP
        feet=[]
        for i,(_,_,rest_x) in enumerate(REST[self.dir]):
            q=(distance-i*STEP)%CYCLE
            sw=max(0,(q-release)/(CYCLE-release))
            fly=math.sin(sw*math.pi)
            travel = CYCLE*(sw*sw*(3-2*sw))
            along = start-q+travel
            gx = rest_x+dx*along/SCALE
            gy = PIVOT[1]+dy*along/SCALE
            shoe_y=gy-fly*(5 if vertical else 7)
            if vertical and q>release:
                shoe_y=max(225,min(265,shoe_y))
            feet.append((gx,shoe_y,q<=release and q<STEP,fly))
        return feet

    def walk(self, distance):
        feet = self.feet_at(distance)
        # ±2 px at the same head scale. Animate slight weight rise, no frame scaling.
        bob = round(math.sin(distance/STEP*math.tau)*1.3)
        arms = math.sin(distance/CYCLE*math.tau)
        return self.render(feet,bob,arm_swing=arms), feet

    def transition(self, label, strength):
        """Short artwork proof for settling at a sampled contact pose."""
        target = self.feet_at(0)
        phase = 1-strength if label == "exit" else strength
        if phase <= 1e-9:
            return self.idle.copy()
        feet=[]
        for i,(x,y,_,_) in enumerate(target):
            # First settle the lead shoe, then reposition the trailing shoe.
            # Exit reverses the same short, sequential path.
            t=min(1,max(0,2*phase-i))
            ease=t*t*(3-2*t)
            rest_x=REST[self.dir][i][2]
            lift=math.sin(t*math.pi)
            feet.append((rest_x+(x-rest_x)*ease,264+(y-264)*ease-lift*5,False,lift))
        return self.render(feet)

if __name__ == "__main__":
    preview=DELIVERY/"bukti"/"revisi"/"transition-cels"
    preview.mkdir(parents=True,exist_ok=True)
    for direction in DIRECTIONS:
        rig=Rig(direction)
        for i in range(8):
            image,feet=rig.walk(i*CYCLE/8)
            image.save(RUNTIME/f"walk-{direction}-{i}.png",optimize=True)
        for state in ("enter","exit"):
            for i in range(4):
                rig.transition(state,i/3).save(preview/f"{state}-{direction}-{i}.png",optimize=True)
