"""Export the four Level C artwork submissions without touching runtime files."""
from pathlib import Path
import json
import math
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT=Path(__file__).resolve().parent
REPO=ROOT.parents[2]
PREFIX="assets/kamar/scene"
R=Image.Resampling.LANCZOS
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SIZES={"window":(1600,914),"bookshelf":(960,1600),"table":(1600,1280),"photowall":(736,1600)}
HOTS={
    "window":{"sky":[25,18,49,40],"curtainL":[3,12,10,68],"curtainR":[86,12,11,68],
              "plant":[16,61,13,27],"figure":[38,72,12,16]},
    "bookshelf":{"plant":[19,4,35,21],"comic":[21,31,23,15],"plush":[46,31,37,15],
                 "novel":[22,50,29,16],"box":[55,52,27,14]},
    "table":{"plant":[22,2,24,33],"book":[13,39,21,26],"teapot":[37,35,28,23],
             "candle":[64,9,14,25],"cup":[67,44,17,18]},
    "photowall":{"p1":[15,14,28,16],"p2":[55,14,28,16],"p3":[15,33,28,16],
                 "p4":[55,33,28,16],"p5":[34,51,30,16],"neon":[22,72,62,16]},
}
BATCH={"window":"S2","bookshelf":"S3","table":"S4","photowall":"S5"}

def original(scene,key):
    return Image.open(ROOT/scene/"source"/(key+".png"))

def normalize(scene,key):
    image=original(scene,key).convert("RGB")
    # Center crop only the subpixel rounding difference. No geometry warp.
    return ImageOps.fit(image,SIZES[scene],R)

def art_path(scene,name):
    return f"{PREFIX}/{scene}/{name}"

def webp(scene,name,image):
    image.save(ROOT/scene/name,lossless=True,method=6)

def make_layer(variant, bases, region):
    pixels=np.asarray(variant,dtype=np.int16)
    difference=np.zeros(pixels.shape[:2],dtype=bool)
    for base in bases:
        difference |= np.max(np.abs(pixels-np.asarray(base,dtype=np.int16)),axis=-1)>5
    allowed=Image.new("L",variant.size)
    x,t,r,b=region
    ImageDraw.Draw(allowed).rectangle((round(x*variant.width),round(t*variant.height),
        round(r*variant.width),round(b*variant.height)),fill=255)
    alpha=Image.fromarray((difference*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
    from PIL.ImageChops import multiply
    alpha=multiply(alpha,allowed)
    result=variant.convert("RGBA")
    result.putalpha(alpha)
    return result

def draw_overlay(im,hotspots):
    im=im.copy()
    draw=ImageDraw.Draw(im)
    font=ImageFont.truetype(FONT, max(16,round(im.width*0.025)))
    for key,(l,t,w,h) in hotspots.items():
        box=[round(p*s/100) for p,s in zip((l,t,l+w,t+h),im.size*2)]
        draw.rectangle(box,outline="#80f3bf",width=3)
        draw.text((box[0]+3,box[1]+3),key,font=font,fill="#ecfff1",
                  stroke_width=2,stroke_fill="#211524")
    return im

def comparison(scene,base):
    old=Image.open(REPO/"docs/bedroom-v2/ref"/f"adegan-{scene}.webp").convert("RGB")
    # Reference images include Claude's legacy hotspot annotation by design.
    new=base.copy()
    height=490
    widths=[round(im.width*height/im.height) for im in [old,new]]
    result=Image.new("RGB",(sum(widths)+30,height+44),"#322333")
    draw=ImageDraw.Draw(result)
    font=ImageFont.truetype(FONT,16)
    for x,im,w,caption in [(8,old,widths[0],"Crop OG + hotspot lama"),(22+widths[0],new,widths[1],"Artwork baru")]:
        result.paste(im.resize((w,height),R),(x,40))
        draw.text((x,10),caption,font=font,fill="#fae4d2")
    return result

def pages():
    source=original("bookshelf","comic-first").convert("RGB")
    ending=original("bookshelf","comic-ending").convert("RGB")
    panels=[]
    for index in range(4):
        cw=source.width/4;ch=source.height/2
        panels.append(source.crop((round(index*cw)+7,6,round((index+1)*cw)-7,round(ch)-6)))
    for index in range(4):
        row,col=divmod(index,2); cw=ending.width/2;ch=ending.height/2
        panels.append(ending.crop((round(col*cw)+7,round(row*ch)+7,round((col+1)*cw)-7,round((row+1)*ch)-7)))
    folder=ROOT/"bookshelf/pages";folder.mkdir(exist_ok=True)
    for page in range(4):
        book=Image.new("RGB",(1200,1600),"#f1dfbe")
        for idx in range(2):
            panel=panels[page*2+idx]
            # Whole compositions fit the panel. Neutral paper carries page margins.
            ratio=690/panel.height
            panel=panel.resize((round(panel.width*ratio),690),R)
            book.paste(panel,((1200-panel.width)//2,80+idx*750))
        webp("bookshelf",f"pages/komik-{page+1}.webp",book)
    ornament=original("bookshelf","ornament").convert("RGBA")
    ornament=ornament.crop((1110,0,ornament.width,ornament.height))
    alpha=ornament.getchannel("A").point(lambda a: a if a>24 else 0)
    ornament.putalpha(alpha)
    ornament=ornament.crop(alpha.getbbox())
    ornament.thumbnail((320,320),R)
    out=Image.new("RGBA",(ornament.width+16,ornament.height+16))
    out.alpha_composite(ornament,(8,8))
    out.save(folder/"novel-hiasan.png",optimize=True)

def audit(scene,entry,bases,layers):
    for base in bases:
        assert base.mode=="RGB" and base.size==SIZES[scene] and max(base.size)==1600
    for state,layer in layers.items():
        assert layer.mode=="RGBA" and layer.size==SIZES[scene]
        assert layer.getchannel("A").getextrema()==(0,255), (scene,state)
        assert layer.getchannel("A").getpixel((0,0))==0
    boxes=entry["hotspots"]
    minimum=0.06*min(SIZES[scene])
    normalized=[]
    for key,(x,y,w,h) in boxes.items():
        assert 0<=x<x+w<=100 and 0<=y<y+h<=100
        assert min(w*SIZES[scene][0],h*SIZES[scene][1])/100>=minimum, (scene,key)
        for ox,oy,ow,oh in normalized:
            assert max(x,ox)>=min(x+w,ox+ow) or max(y,oy)>=min(y+h,oy+oh), (scene,key)
        normalized.append((x,y,w,h))
    if scene=="bookshelf":
        for n in range(1,5):
            im=Image.open(ROOT/scene/f"pages/komik-{n}.webp")
            assert im.size==(1200,1600)
        assert Image.open(ROOT/scene/"pages/novel-hiasan.png").getchannel("A").getextrema()==(0,255)
    return dict(batch=BATCH[scene],baseSize=SIZES[scene],registeredStates=list(layers),
           hotspots=list(boxes),opaqueBases=len(bases),result="PASS",
           nativeBases={key:original(scene,key).size for key in (["night","pagi","siang","sore"] if scene=="window" else ["base"])})

def export(scene):
    path=ROOT/scene
    review=path/"review";review.mkdir(exist_ok=True)
    if scene=="window":
        base_paths={key:f"base-{key}.webp" for key in ("pagi","siang","sore","malam")}
        bases={k:normalize(scene, "night" if k=="malam" else k) for k in base_paths}
        base=bases["malam"]
        for key,name in base_paths.items():
            webp(scene,name,bases[key])
        entry_base={k:art_path(scene,n) for k,n in base_paths.items()}
        variants={"closed":(normalize(scene,"closed"),(0.025,0.075,0.965,0.973))}
    else:
        base=normalize(scene,"base")
        bases={"base":base}
        webp(scene,"base.webp",base)
        entry_base=art_path(scene,"base.webp")
        cuts={
            "table":{"poured":(.655,.365,.86,.628),"candleoff":(.55,.025,.87,.395)},
            "photowall":{"neonoff":(.05,.672,.93,.926)},
        }.get(scene,{})
        variants={key:(normalize(scene,key),region) for key,region in cuts.items()}
    layers={key:make_layer(art,list(bases.values()),region) for key,(art,region) in variants.items()}
    entry=dict(base=entry_base,aspect=SIZES[scene][0]/SIZES[scene][1],
          layers=[dict(src=art_path(scene,state+".png"),state=state) for state in layers],
          hotspots=HOTS[scene],source="codex",approved=False)
    for state,layer in layers.items():
        layer.save(path/(state+".png"),optimize=True)
        Image.alpha_composite(base.convert("RGBA"),layer).convert("RGB").resize(
            (round(450*base.width/max(base.size)),round(450*base.height/max(base.size))),R).save(review/(state+".png"))
    if scene=="bookshelf":
        pages()
        entry["pages"]={"comic":[art_path(scene,f"pages/komik-{n}.webp") for n in range(1,5)],
            "novelOrnament":art_path(scene,"pages/novel-hiasan.png")}
    draw_overlay(base,HOTS[scene]).save(review/"hotspots.png",optimize=True)
    comparison(scene,base).save(review/"og-vs-new.png",optimize=True)
    (path/"manifest.json").write_text(json.dumps({"scenes":{scene:entry}},indent=2)+"\n")
    (review/"technical.json").write_text(json.dumps(audit(scene,entry,list(bases.values()),layers),indent=2)+"\n")
    return entry

if __name__=="__main__":
    selected=sys.argv[1:] or list(SIZES)
    for scene in selected:
        export(scene)
        print(BATCH[scene],scene,"PASS · canvas, RGBA states, hotspot bounds and dimensions")
