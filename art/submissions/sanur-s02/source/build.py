"""Assemble and validate only the Sanur S02 art submission."""
import hashlib
from io import BytesIO
import json
from pathlib import Path
from xml.etree.ElementTree import Element, SubElement, tostring
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

OUT = Path(__file__).resolve().parent.parent
REPO = OUT.parents[2]
SOURCE = OUT / "source"
POC = json.loads((REPO / "assets/bali-sanur-poc/manifest.json").read_text())
S01 = OUT.parent / "sanur-s01"
WORLD = (1536, 1024)
RESAMPLE = Image.Resampling.LANCZOS
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def load(path):
    return Image.open(path).convert("RGBA")

def blank(size=WORLD):
    return Image.new("RGBA", size)

def save(image, name):
    image.save(OUT / name, optimize=True)

def text(draw, xy, value, size=16):
    draw.text(xy, value, font=ImageFont.truetype(FONT, size), fill="#fff2da",
              stroke_width=2, stroke_fill="#32243a")

def layer_at(image, xy):
    layer = blank()
    layer.alpha_composite(image, xy)
    return layer

base = load(SOURCE / "ground-original.png")
assert base.size == WORLD
# Replace the one baked foreground group with new painted paving so that
# the independently exported foreground can be composited above actors.
underpaint = ImageOps.fit(load(SOURCE / "paving-underpaint-original.png"), (512, 320), RESAMPLE)
repair_mask = Image.new("L", underpaint.size)
ImageDraw.Draw(repair_mask).polygon([
    (0,25),(42,33),(75,92),(116,112),(181,145),(211,197),
    (254,226),(291,250),(359,266),(417,310),(445,319),(0,319)
], fill=255)
repair_mask = repair_mask.filter(ImageFilter.GaussianBlur(13))
# Ensure solid replacement where the original foliage reaches board edges.
repair_mask = repair_mask.point(lambda a: min(255, round(a*1.42)))
underpaint.putalpha(repair_mask)
repair = layer_at(underpaint, (0,704))
ground = Image.alpha_composite(base, repair)

specs = {}
ordered_layers = {}
sprites = {}
sheets = {
    name: load(SOURCE / f"{name}-original.png")
    for name in ("props","foreground","rail-and-kite")
}
def place(key, rect, image, source_label, mode="y-sort"):
    x,y,w,h,foot = rect
    assert 0 <= x < x+w <= WORLD[0] and 0 <= y < y+h <= WORLD[1]
    assert 0 <= y <= foot <= y+h
    p = POC["props"].get(key)
    assert image.size == (w,h)
    assert image.getchannel("A").getextrema()[0] == 0
    path = f"props/obj-{key}.png"
    save(image,path)
    specs[key] = dict(src=path,x=x,y=y,w=w,h=h,foot=foot,mode=mode,
                      localPivotXY=[w//2,foot-y],paintBoundsXYXY=image.getchannel("A").getbbox(),
                      artwork=source_label,pocId=key if p else None)
    sprites[key] = image
    ordered_layers[key] = layer_at(image,(x,y))

def prior_rect(key):
    p = POC["props"][key]
    return [p[k] for k in ("x","y","w","h","foot")]

def new_sprite(key, rect, sheet_name, bounds, mode="y-sort"):
    _,_,w,h,_ = rect
    crop = sheets[sheet_name].crop(bounds)
    alpha = crop.getchannel("A").point(lambda p: 0 if p<=20 else (255 if p>=248 else p))
    bbox = alpha.getbbox()
    crop.putalpha(alpha)
    art = crop.crop(bbox)
    scale = min((w-4)/art.width, (h-2)/art.height)
    assert 0 < scale < 1
    size = (round(art.width*scale),round(art.height*scale))
    art = art.resize(size, RESAMPLE)
    art.putalpha(art.getchannel("A").point(lambda a: a if a>6 else 0))
    sprite = blank((w,h))
    sprite.alpha_composite(art,((w-art.width)//2,h-art.height-1))
    place(key,rect,sprite,dict(sheet=f"source/{sheet_name}-original.png",
                              regionXYXY=bounds,uniformScale=scale),mode)

warung = load(S01 / "obj-warung.png")
lamp = load(S01 / "obj-lampu-kiri.png")
place("warung",prior_rect("warung"),warung,"S01 warung master reused byte for byte as RGBA")
for key,rect in [("lampu-kiri",prior_rect("lampu-kiri")),("lampu-tengah",prior_rect("lampu-tengah")),
                 ("lampu-kanan",[1184,423,52,122,545])]:
    place(key,rect,lamp,"S01 carved lamp master reused at matching world scale")
new_sprite("taman",[1248,428,288,132,560],"props",(0,140,740,550))
new_sprite("payung",prior_rect("payung"),"props",(870,0,1536,560))
new_sprite("bangku",prior_rect("bangku"),"props",(0,610,650,1024))
new_sprite("jukung",prior_rect("jukung"),"props",(662,610,1536,1024))
new_sprite("pagar-kiri",[238,477,146,45,522],"rail-and-kite",(0,0,1370,724))
new_sprite("alas-layangan",[722,634,92,55,689],"rail-and-kite",(1380,0,2172,724),"ground-decal")
new_sprite("semak-kiri",[0,884,330,140,1024],"foreground",(0,0,1086,724),"foreground")
new_sprite("semak-kanan",[1206,884,330,140,1024],"foreground",(1086,0,2172,724),"foreground")

# Soft local seating of independent props. The long palm silhouettes are
# baked into the original ground painting and share its lighting.
shadow_alpha = Image.new("L",WORLD)
pen = ImageDraw.Draw(shadow_alpha)
for key in specs:
    p = specs[key]
    if p["mode"] != "y-sort":
        continue
    x,y,w,h,foot = [p[k] for k in ("x","y","w","h","foot")]
    if key=="payung":
        pen.ellipse((x+37, foot+7, x+118, foot+31), fill=62)
        pen.ellipse((x+62, foot-6, x+79, foot+5), fill=142)
    else:
        pen.ellipse((x+w*0.07,foot-12,x+w*0.95+12,foot+10),fill=115)
shadows = Image.new("RGBA",WORLD,(74,43,57,0))
shadows.putalpha(shadow_alpha.filter(ImageFilter.GaussianBlur(4)))
save(shadows,"source/contact-shadows.png")
ground_export = Image.alpha_composite(ground,shadows)
save(ground_export.convert("RGB"),"sanur-ground.png")
ground_export.convert("RGB").save(OUT / "sanur-ground.webp",quality=92,method=6)

decals = [key for key,p in specs.items() if p["mode"]=="ground-decal"]
y_sorted = sorted((key for key,p in specs.items() if p["mode"]=="y-sort"),
                  key=lambda key: specs[key]["foot"])
fg = [key for key,p in specs.items() if p["mode"]=="foreground"]
foreground = blank()
for key in fg:
    foreground.alpha_composite(ordered_layers[key])
save(foreground,"sanur-foreground.png")
clean = ground_export.copy()
for key in decals+y_sorted+fg:
    clean.alpha_composite(ordered_layers[key])
save(clean.convert("RGB"),"sanur-full-clean.png")

# Existing actors used only as reviewers' graduated rulers.
def actor(letter,height):
    im = load(REPO / f"assets/bali/sanur-{letter}-down.webp")
    im = im.crop(im.getchannel("A").getbbox())
    return im.resize((round(im.width*height/im.height),height),RESAMPLE)

ruler = clean.copy()
d = ImageDraw.Draw(ruler)
pairs = [(662,586),(562,755),(845,916)]
for x,foot in pairs:
    d.line((x-46,foot,x+110,foot),fill="#bbffde",width=2)
    for shift,letter,height,label,color in [
        (0,"z",95,"Zila 95 u","#ffc0d8"),(62,"f",99,"Febri 99 u","#bde8ff")
    ]:
        im = actor(letter,height)
        ruler.alpha_composite(im,(x+shift-im.width//2,foot-height))
        d.line((x+shift+25,foot-height,x+shift+25,foot),fill=color,width=2)
        text(d,(x+shift-25,foot+7),label,12)
    text(d,(x-43,foot+26),f"y {foot}",11)
text(d,(14,14),"S02  |  1 px per unit  |  sprite lama untuk uji skala",19)
save(ruler.convert("RGB"),"sanur-full-ruler.png")

walk_proposal = [[0,558],[128,522],[256,482],[512,508],[768,535],[1024,553],[1280,557],[1536,565]]
geometry = clean.copy()
d = ImageDraw.Draw(geometry)
current_waterline = [tuple(p) for p in POC["walk"][:-2]]
d.line(current_waterline, fill="#ff9d85",width=2)
d.line([tuple(p) for p in walk_proposal],fill="#b2ffdb",width=2)
for key,p in specs.items():
    if p["mode"]!="y-sort":
        continue
    d.line((p["x"],p["foot"],p["x"]+p["w"]-1,p["foot"]),fill="#fff1a3",width=1)
    text(d,(p["x"]+4,p["foot"]+4),f"{key} · y{p['foot']}",12)
for h in POC["hotspots"]:
    x,y=h["x"],h["y"]
    d.ellipse((x-6,y-6,x+6,y+6),outline="#f0cbff",width=2)
text(d,(14,14),"Salmon: batas POC   Hijau: usulan batas pasir   Kuning: foot y   Ungu: hotspot",17)
save(geometry.convert("RGB"),"review/geometry-overlay.png")

def compare(a,b,name,left_title,right_title,canvas):
    width,height=canvas
    result=Image.new("RGB",(width*2+28,height+52),"#282033")
    for x,image,title in [(8,a,left_title),(width+20,b,right_title)]:
        result.paste(image.convert("RGB").resize(canvas,RESAMPLE),(x,44))
        text(ImageDraw.Draw(result),(x,12),title)
    save(result,name)

compare(load(REPO/"assets/bali/sanur.webp").resize(WORLD,RESAMPLE),clean,
        "original-vs-full.png","Sanur Original","Sanur S02",(960,640))
compare(load(S01/"cropped-clean.png"),clean.crop((0,340,768,940)),
        "s01-vs-full.png","S01 · x0 y340","S02 · koordinat crop yang sama",(768,600))
compare(load(REPO/"assets/kamar/latar-kamar-bersih.webp"),clean,
        "bedroom-vs-full.png","Kamar Zila","Sanur S02 · perspektif bidang jalan",(960,640))
for name,box in {
    "warung":(0,351,270,625),"lanterns":(380,394,450,546),
    "shore":(472,385,924,557),"boats":(295,249,1379,429),
    "paving":(333,570,808,841),"foliage":(1245,870,1536,1024)
}.items():
    save(clean.crop(box).convert("RGB"),f"review/{name}-100percent.png")

def png(image):
    buffer=BytesIO()
    image.save(buffer,format="PNG")
    return buffer.getvalue()

ora_layers=[(key,ordered_layers[key]) for key in reversed(decals+y_sorted+fg)]
ora_layers.extend([("Contact shading",shadows),("Paving underpainting",repair),("Dawn and promenade",base)])
ora=Element("image",w=str(WORLD[0]),h=str(WORLD[1]),version="0.0.3")
stack=SubElement(ora,"stack")
with ZipFile(SOURCE/"sanur-s02.ora","w",compression=ZIP_DEFLATED) as archive:
    archive.writestr("mimetype","image/openraster",compress_type=ZIP_STORED)
    for i,(name,image) in enumerate(ora_layers):
        path=f"data/layer{i}.png"
        # Sparse layers stay independently movable without storing full padded canvases.
        box=image.getchannel("A").getbbox()
        archive.writestr(path,png(image.crop(box)))
        SubElement(stack,"layer",name=name,src=path,x=str(box[0]),y=str(box[1]),
                   opacity="1.0",visibility="visible",**{"composite-op":"svg:src-over"})
    archive.writestr("stack.xml",tostring(ora,encoding="utf-8"))
    archive.writestr("mergedimage.png",png(clean))

manifest=dict(
    sourceIssue=67, world=list(WORLD), artUnitsPerPixel=1,
    ground="sanur-ground.webp",groundPng="sanur-ground.png",
    groundDecals=decals,foreground="sanur-foreground.png",foregroundComponents=fg,
    props=specs,charactersBaked=False,
    reviewAnchors={"originalHotspots":POC["hotspots"],"equalDepthRulers":pairs},
)
(OUT/"manifest-art.json").write_text(json.dumps(manifest,indent=2)+"\n")
changes={}
for key,p in specs.items():
    rect=[p[k] for k in ("x","y","w","h","foot")]
    original=prior_rect(key) if key in POC["props"] else None
    if rect!=original:
        changes[key]={"pocXYWHFoot":original,"artXYWHFoot":rect}
(OUT/"anchor-changes.json").write_text(json.dumps({
    "status":"Artwork proposal for Claude, with gameplay geometry unchanged by this submission.",
    "props":changes,
    "reviewNotes":{
        "taman":"Shift base onto dry sand. POC frame extended 10 pixels beyond board. Review existing garden collider against 288 px frame and new base.",
        "lampu-kanan":"Optional new collision test at the foot only. The lamp flanks the garden with floor contact at y545.",
        "pagar-kiri":"Review whether a small shoreline collider is needed. Keep routes to left and right open.",
        "alas-layangan":"Ground decal only. The existing kite hotspot stays (768,700).",
        "semak-kiri":"Foreground export follows the lower-left POC solid. Review both legacy shrub solids under art.",
        "semak-kanan":"Visual top starts at y884. Existing solids already start at y896 on the right.",
    },
    "pocNorthWalkBoundary":current_waterline,
    "proposedDrySandReviewBoundary":walk_proposal,
    "hotspotsRetained":POC["hotspots"],
    "unchangedShoreBoat":prior_rect("jukung"),
},indent=2)+"\n")

assert base.size==ground_export.size==clean.size==foreground.size==WORLD
assert clean.getchannel("A").getextrema()==(255,255)
assert foreground.getchannel("A").getbbox()[1]>=884
assert not set(POC["props"]) - set(specs)
assert Image.open(OUT/"sanur-ground.webp").size==WORLD
for key,im in sprites.items():
    p=specs[key]
    assert im.size==(p["w"],p["h"])
    a=im.getchannel("A")
    assert all(a.getpixel(xy)==0 for xy in [(0,0),(0,im.height-1),(im.width-1,0),(im.width-1,im.height-1)])
    assert a.getbbox()[3]==im.height-1
with ZipFile(SOURCE/"sanur-s02.ora") as archive:
    assert archive.testzip() is None
    assert Image.open(BytesIO(archive.read("mergedimage.png"))).tobytes()==clean.tobytes()
    from xml.etree.ElementTree import fromstring
    reassembled = blank()
    for layer in reversed(fromstring(archive.read("stack.xml")).find("stack")):
        tile = Image.open(BytesIO(archive.read(layer.attrib["src"]))).convert("RGBA")
        reassembled.alpha_composite(tile,(int(layer.attrib["x"]),int(layer.attrib["y"])))
    assert reassembled.tobytes()==clean.tobytes()
print(f"PASS · {len(sprites)} independent RGBA exports, all {len(POC['props'])} POC prop IDs, exact board, foreground bounds, ORA CRC and merged image")
