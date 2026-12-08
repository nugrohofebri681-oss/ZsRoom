import json,sys
from pathlib import Path
from PIL import Image
sys.path.insert(0,'tools/zila-v2')
import motion_audit as ma
import check_frames as cf
p=Path(sys.argv[1]); audit=json.loads((p/'bukti/official-motion.json').read_text())
d=p/'base'
motion=audit['dirs']['left']
manifest=json.loads((p/'manifest.json').read_text())
sr={}
extra={}
for file in sorted(d.glob('*.png')):
    im=Image.open(file).convert('RGBA')
    names=ma.side_runs(im.getchannel('A').load())[0]
    sr[file.stem]=[(112-x)*ma.S for x,_ in names]
    if file.stem.startswith('stop'):
        extra[file.name]={'shape':cf.check(str(file),'walk','left')['errors'],
                          'headIoU':round(ma.band_iou(ma.load(d/'idle-left-0.png')[0],ma.load(file)[0],10,120),4)}
        assert not extra[file.name]['shape'] and extra[file.name]['headIoU']>=.93,extra
        _,_,side,index=file.stem.split('-')
        step=manifest['stop']['left'][side][int(index)]
        target=motion['cels'][0 if side=='L' else 6]['along']
        extra[file.name]['contactErrorU']=round(abs(max(sr[file.stem])+step-target),3)
        assert extra[file.name]['contactErrorU']<=2
        if index=='1':
            assert Image.open(file).tobytes()==Image.open(d/'idle-left-0.png').tobytes()
dropped={}
for f in sorted(d.glob('*.png')):
    previous=Image.open(p.parent/'bedroom-v2-f1-r3/base'/f.name) if (p.parent/'bedroom-v2-f1-r3/base'/f.name).exists() else None
    if previous is not None and not f.stem.startswith('idle'):
        count=lambda i:sum(i.getchannel('A').histogram()[1:230])
        dropped[f.stem]=[count(previous),count(Image.open(f))]
obj={'foot':sr,'walk':motion['cels'],'offsets':manifest['stop']['left'],'transitionMs':75,'officialLanding':audit['transitionSim']['left']['walkLoop'],'start':audit['transitionSim']['left']['start'],'startUnits':audit['transitionSim']['left']['startUnits'],'startCel1Units':audit['transitionSim']['left']['startCel1Units'],'structuralStops':extra,'semiAlpha1To229PixelsR3AndR31':dropped}
(p/'bukti/geometry.json').write_text(json.dumps(obj,indent=2)+'\n')
