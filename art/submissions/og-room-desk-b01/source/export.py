"""Rebuild layered artwork and lossless browser exports with Pillow."""
from pathlib import Path
from io import BytesIO
import json
import hashlib
import zipfile
from xml.etree.ElementTree import Element, SubElement, tostring
from PIL import Image, ImageDraw, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SIZE = (264, 234)
SLOT = (350, 566, 185, 164)
RESAMPLE = Image.Resampling.LANCZOS

def empty():
    return Image.new("RGBA", SIZE)

def png(image):
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()

def placed(source):
    layer = empty()
    crop = source.crop((185, 98, 914, 1343))
    width = round(crop.width * 142 / crop.height)
    layer.alpha_composite(crop.resize((width, 142), RESAMPLE), (97 - width // 2, 2))
    return layer

def ora(path, merged, layers):
    manifest = Element("image", w=str(SIZE[0]), h=str(SIZE[1]), version="0.0.3")
    stack = SubElement(manifest, "stack")
    with zipfile.ZipFile(path, "w") as archive:
        archive.writestr("mimetype", "image/openraster")
        for idx, (name, image, visibility) in enumerate(layers):
            filename = f"data/layer{idx}.png"
            SubElement(stack, "layer", name=name, src=filename, visibility=visibility,
                       opacity="1.0", x="0", y="0", **{"composite-op":"svg:src-over"})
            archive.writestr(filename, png(image))
        archive.writestr("stack.xml", tostring(manifest, encoding="utf-8"))
        archive.writestr("mergedimage.png", png(merged))

# Trace visible backrest and armrests in the source room at 3× crop coordinates.
# This is an occlusion mask only. All furniture pixels stay in the room background.
chair_outline = [
    (120,221),(164,221),(277,234),(289,242),(302,263),(301,330),
    (306,337),(320,302),(336,288),(350,292),(359,302),(342,348),
    (334,359),(325,407),(312,424),(295,430),(280,446),(177,452),
    (118,439),(100,417),(90,356),(74,348),(77,317),(94,284),
    (98,249),(106,229)
]
mask_big = Image.new("L", (555, 492))
ImageDraw.Draw(mask_big).polygon(chair_outline, fill=255)
chair_mask = mask_big.resize(SIZE, RESAMPLE)
chair_mask.save(ROOT / "source/chair-mask.png")
shared = Image.open(ROOT / "source/maroon-raw.png").convert("RGBA")
cutoff = 700  # Shared crown, ornaments and ears, above each garment's edit.
metadata = {}
for outfit in ("maroon", "cream"):
    raw = Image.open(ROOT / f"source/{outfit}-raw.png").convert("RGBA")
    body = raw.copy()
    body.paste((0, 0, 0, 0), (0, 0, raw.width, cutoff))
    head = Image.new("RGBA", shared.size)
    head.paste(shared.crop((0, 0, shared.width, cutoff)), (0, 0))
    registered_head, registered_body = placed(head), placed(body)
    # Resize the merged image once to avoid a raster seam along the edit split.
    identity = raw.copy()
    identity.paste(shared.crop((0, 0, shared.width, cutoff)), (0, 0))
    merged = placed(identity)
    visible = merged.copy()
    visible.putalpha(ImageChops.multiply(merged.getchannel("A"), ImageChops.invert(chair_mask)))
    # Drop nearly transparent edge noise without discarding meaningful antialiasing.
    visible.putalpha(visible.getchannel("A").point(lambda alpha: 0 if alpha < 6 else alpha))
    stem = f"interaksi-desk-{outfit}"
    visible.save(ROOT / f"masters/{stem}.png", optimize=True)
    visible.save(ROOT / f"masters/{stem}.webp", lossless=True, method=6)
    ora(ROOT / f"source/{outfit}.ora", visible, [
        ("Export with chair occlusion", visible, "visible"),
        ("Shared head", registered_head, "hidden"),
        (f"{outfit} outfit and body", registered_body, "hidden"),
    ])
    metadata[outfit] = {"rawSize": raw.size, "canvas": SIZE,
                        "visibleBounds": visible.getchannel("A").getbbox()}
(ROOT / "measurements.json").write_text(json.dumps({
    "legacyDrawRectWorldXYWH": SLOT, "legacyInteractionAnchorWorld": [442,735],
    "legacyInteractionAnchorMasterXY": [92*264/185,169*234/164],
    "chairSeatRegistrationWorldApproxXY": [418,655],
    "chairSeatRegistrationMasterApproxXY": [97,127],
    "artwork": metadata,
}, indent=2) + "\n")
