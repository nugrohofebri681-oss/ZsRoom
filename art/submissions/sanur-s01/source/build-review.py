"""Compose Sanur S01 review exports from the two unaltered ImageGen masters."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import json
from zipfile import ZipFile
from xml.etree.ElementTree import Element, SubElement, tostring
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parents[2]
SOURCE = ROOT / "source"
POC = REPO / "assets/bali-sanur-poc"
MANIFEST = json.loads((POC / "manifest.json").read_text())
WORLD = (1536, 1024)
CROP = (768, 600)
ORIGIN = (0, 340)
BOX = (0, 340, 768, 940)
LANCZOS = Image.Resampling.LANCZOS
FONT = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
PROPS = ("warung", "lampu-kiri")

def font(size):
    return ImageFont.truetype(str(FONT), size)

def png(image):
    stream = BytesIO()
    image.save(stream, format="PNG")
    return stream.getvalue()

def blank(size=CROP):
    return Image.new("RGBA", size)

def load(path):
    return Image.open(path).convert("RGBA")

def save(image, name):
    image.save(ROOT / name, optimize=True)

terrain_raw = load(SOURCE / "terrain-original.png")
# 1408 × 1100 is exactly 32:25. The landscape uses a centered edge trim.
left = (terrain_raw.width - 1408) // 2
top = (terrain_raw.height - 1100) // 2
terrain = terrain_raw.crop((left, top, left+1408, top+1100)).resize(CROP, LANCZOS)

sheet = load(SOURCE / "props-original.png")
sprites, layers, props_report = {}, {}, {}
for i, key in enumerate(PROPS):
    p = MANIFEST["props"][key]
    mid = sheet.width // 2
    half = sheet.crop((0, 0, mid, sheet.height) if i == 0 else (mid, 0, sheet.width, sheet.height))
    mask = half.getchannel("A").point(lambda a: a if a>20 else 0)
    bbox = mask.getbbox()
    half.putalpha(mask)
    art = half.crop(bbox)
    # Bottom pixel row is reserved for alpha. The art's ground contact sits 1 px above foot.
    paint_scale = min((p["w"]-4)/art.width, (p["h"]-2)/art.height)
    assert paint_scale < 1
    size = (round(art.width * paint_scale), round(art.height * paint_scale))
    paint = art.resize(size, LANCZOS)
    paint.putalpha(paint.getchannel("A").point(lambda a: a if a>7 else 0))
    sprite = blank((p["w"], p["h"]))
    sprite.alpha_composite(paint, ((p["w"]-size[0])//2, p["h"]-size[1]-1))
    save(sprite, f"obj-{key}.png")
    canvas = blank()
    canvas.alpha_composite(sprite, (p["x"], p["y"]-ORIGIN[1]))
    layers[key], sprites[key] = canvas, sprite
    props_report[key] = {
        "worldRectXYWH": [p[a] for a in ("x","y","w","h")],
        "footY": p["foot"], "localAnchorXY": [p["w"]//2,p["h"]],
        "paintBoundsXYXY": sprite.getchannel("A").getbbox(),
        "sourceBoundsInHalfXYXY": bbox, "uniformScale": paint_scale,
    }

# Soft contact shading on sand is independent of the two transparent props.
shadow_alpha = Image.new("L", CROP)
pen = ImageDraw.Draw(shadow_alpha)
for ellipse, opacity in [((17,240,229,264),106),((43,250,207,262),148),
                         ((398,175,447,187),116),((405,178,439,185),139)]:
    pen.ellipse(ellipse, fill=opacity)
shadows = Image.new("RGBA", CROP, (82,48,69,0))
shadows.putalpha(shadow_alpha.filter(ImageFilter.GaussianBlur(4)))
save(shadows, "source/contact-shadows.png")

ground = Image.alpha_composite(terrain, shadows)
clean = ground.copy()
for key in sorted(PROPS, key=lambda k: MANIFEST["props"][k]["foot"]):
    clean.alpha_composite(layers[key])
save(clean, "cropped-clean.png")

# Fade toward the extant contextual artwork inside the crop only. The large
# clean review above retains the full original S01 painting for visual approval.
def ease(distance, width):
    t = min(distance / width, 1)
    return t*t*(3-2*t)

blend = Image.new("L", CROP)
blend.putdata([round(255 * ease(y,46) * ease(CROP[0]-1-x,108) * ease(CROP[1]-1-y,76))
               for y in range(CROP[1]) for x in range(CROP[0])])
ground.putalpha(blend)
patch = blank(WORLD)
patch.paste(ground, ORIGIN)
save(patch, "ground-patch.png")
legacy_ground = load(POC / "ground.webp")
board = legacy_ground.copy()
board.alpha_composite(patch)
for key,p in sorted(MANIFEST["props"].items(), key=lambda item:item[1]["foot"]):
    obj = sprites[key] if key in sprites else load(POC/p["src"])
    board.alpha_composite(obj, (p["x"],p["y"]))
board.alpha_composite(load(POC / "depan.webp"))
save(board, "preview-composite.png")

rulers = clean.copy()
feet_y = 670
local_y = feet_y-ORIGIN[1]
draw = ImageDraw.Draw(rulers)
draw.line((285,local_y,505,local_y), fill="#bdffe6",width=2)
for name, letter, x, height, color in (
    ("Zila","z",333,95,"#ffb8d0"), ("Febri","f",432,99,"#b5e6ff")
):
    actor = load(REPO / f"assets/bali/sanur-{letter}-down.webp")
    actor = actor.crop(actor.getchannel("A").getbbox())
    actor = actor.resize((round(actor.width*height/actor.height),height),LANCZOS)
    rulers.alpha_composite(actor,(x-actor.width//2,local_y-height))
    draw.line((x+34,local_y-height,x+34,local_y),fill=color,width=3)
    draw.text((x-46,local_y+9),f"{name} {height} u",font=font(14),fill=color,
              stroke_width=2,stroke_fill="#35233a")
for key, p in props_report.items():
    x, y, w, h = p["worldRectXYWH"]
    draw.rectangle((x,y-340,x+w-1,y+h-340-1), outline="#dbfcfa", width=1)
    draw.text((x+3,p["footY"]-340+7),f"{key}  y {p['footY']}",font=font(12),
              fill="#dbfcfa",stroke_width=2,stroke_fill="#35233a")
draw.rectangle((0,0,767,25),fill="#282130")
draw.text((9,4),"Sanur S01   ·   1 px / unit   ·   y kaki penggaris 670", font=font(14), fill="#fff2da")
save(rulers,"cropped-with-rulers.png")

def comparison(first, label, target):
    panel = Image.new("RGB", (1560,652), "#281e2d")
    for x, img, title in [(8,first,label),(784,clean,"Sanur S01   ·   768 × 600   ·   1 px / unit")]:
        panel.paste(img.convert("RGB"),(x,44))
        ImageDraw.Draw(panel).text((x+8,12),title,font=font(19),fill="#f7e7cc")
    save(panel,target)

old = load(REPO/"assets/bali/sanur.webp").resize(WORLD,LANCZOS)
comparison(old.crop(BOX),"Sanur OG   ·   crop pada skala papan dunia","original-vs-proposed.png")
bedroom = load(REPO/"assets/kamar/latar-kamar-bersih.webp")
comparison(bedroom.crop((219,169,987,769)),"Kamar Zila   ·   crop 1:1","bedroom-vs-proposed.png")
save(clean.crop((0,24,500,282)), "detail-100percent.png")

# Display-size samples apply the POC camera ratios to a still, without running gameplay.
display = Image.new("RGB",(936,560),"#281e2d")
for x,scale,label in [(10,720/1024,"Desktop"),(447,360/1024,"Android landscape"),(734,390/1536*1.8,"Android portrait")]:
    view = clean.crop((0,0,600 if label != "Android portrait" else 493,600))
    view = view.resize((round(view.width*scale),round(view.height*scale)),LANCZOS)
    display.paste(view.convert("RGB"),(x,35))
    ImageDraw.Draw(display).text((x,10),label,font=font(15),fill="#f7e7cc")
save(display.crop((0,0,936,468)),"display-scale.png")

# OpenRaster archives the actual editable composition, including an isolated
# contact-shading layer. The raw ImageGen sources are retained at native size.
ora = Element("image", w=str(CROP[0]), h=str(CROP[1]), version="0.0.3")
stack = SubElement(ora,"stack")
with ZipFile(SOURCE/"sanur-s01.ora","w") as archive:
    archive.writestr("mimetype","image/openraster")
    ordered = [("Warung",layers["warung"]),("Lentera batu",layers["lampu-kiri"]),
               ("Contact shading",shadows),("Surf and sand",terrain)]
    for i,(name,image) in enumerate(ordered):
        path = f"data/layer{i}.png"
        archive.writestr(path,png(image))
        SubElement(stack,"layer",name=name,src=path,opacity="1.0",visibility="visible",
                   x="0",y="0",**{"composite-op":"svg:src-over"})
    archive.writestr("stack.xml",tostring(ora,encoding="utf-8"))
    archive.writestr("mergedimage.png",png(clean))

assert clean.size==CROP and clean.getchannel("A").getextrema()==(255,255)
assert patch.size == WORLD
x0,y0,x1,y1 = patch.getchannel("A").getbbox()
assert x0 == 0 and 340 < y0 < y1 < 940 and x1 < 768
assert patch.getpixel((500,600))[3] == 255
assert board.size==WORLD
for key in PROPS:
    s = sprites[key]
    x0,y0,x1,y1 = s.getchannel("A").getbbox()
    assert (s.width,s.height)==tuple(props_report[key]["worldRectXYWH"][2:])
    assert x0>=1 and y0>=1 and x1<=s.width-1 and y1==s.height-1
with ZipFile(SOURCE/"sanur-s01.ora") as archive:
    assert archive.testzip() is None
    merged = Image.open(BytesIO(archive.read("mergedimage.png"))).convert("RGBA")
    assert merged.tobytes()==clean.tobytes()
report = {"world":WORLD,"cropXYWH":[*ORIGIN,*CROP],"props":props_report,
          "ruler":{"zila":95,"febri":99,"footY":feet_y,"source":"existing OG Bali sprites"},
          "transparentPatchBBoxXYXY":patch.getchannel("A").getbbox(),
          "sourceTerrainCanvas":terrain_raw.size,"sourcePropsCanvas":sheet.size,
          "terrainCropXYWH":[left,top,1408,1100],"madeWith":"built-in ImageGen"}
(ROOT/"measurements.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps(report,indent=2))
