"""Measure a K4 overlay with the official R3.1 planner and unchanged thresholds."""
import functools
import json
import os
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path.cwd()/'tools/zila-v2'))
import motion_audit as audit

def main():
    p = Path(sys.argv[1])
    direction = sys.argv[2]
    baseline = Path(sys.argv[3]) if len(sys.argv)>3 else p
    out = p/'bukti'
    out.mkdir(exist_ok=True)
    base = baseline/'base'
    sign = -1 if direction=='left' else 1
    audit.FRACS = tuple(i/100 for i in range(100))
    result = audit.run(str(base),60,'R3.1 numeric cels',[direction])
    plan = result['transitionSim'][direction]['v2']
    cel_ms = 0.075

    @functools.lru_cache
    def image(key):
        if key.startswith('walk'):
            stem=f'walk-{direction}-{key[4:]}'
        elif key=='idle':
            stem=f'idle-{direction}-0'
        else:
            state, suffix=key.split('-',1)
            stem=f'{state}-{direction}-{suffix}'
        source=p/'base' if key.endswith('-a') else base
        return Image.open(source/(stem+'.png')).convert('RGBA')

    @functools.lru_cache
    def ground(key, anchor=False):
        if anchor and key.endswith('-a'):
            # The record of the planted rear sole uses the same floor window
            # as stop-0. Losing the forward ground row when the other leg is
            # raised must not change measurement of this identical rear shoe.
            # Only trust the locked anchor if its actual raster band matches.
            ref=image(key[:-1]+'0')
            region=(120,239,224,272) if sign==-1 else (0,239,104,272)
            if image(key).crop(region).tobytes()!=ref.crop(region).tobytes():
                raise ValueError(f'{key}: rear toe raster changed')
            return (min(ground(key[:-1]+'0')),)
        return tuple((x-112)*sign*audit.S for x,_ in audit.side_runs(image(key).getchannel('A').load())[0])

    @functools.lru_cache
    def lead(key):
        alpha=image(key).getchannel('A')
        return max((x-112)*sign*audit.S for y in range(215,267) for x in range(224) if alpha.getpixel((x,y))>128)

    checks={}
    for side in 'LR':
        ref,patch=map(image,(f'stop-{side}-0',f'stop-{side}-a'))
        g0=min(ground(f'stop-{side}-0')); ga=min(ground(f'stop-{side}-a'))
        def is_same(a,b,r):
            return a.crop(r).tobytes()==b.crop(r).tobytes()
        rear_box=(120,239,224,272) if sign==-1 else (0,239,104,272)
        checks[side]={
            'size':list(patch.size),'transparentCorners':all(patch.getpixel(xy)[3]==0 for xy in ((0,0),(0,271),(223,0),(223,271))),
            'rearShoeIdentical':is_same(ref,patch,rear_box),
            'rearContactDeltaPx':round(abs(g0-min(ground(f'stop-{side}-a',True)))/audit.S,3),
            'adaptiveFloorDiagnosticDeltaPx':round(abs(g0-ga)/audit.S,3),
            'headIdentical':is_same(ref,patch,(0,0,224,120)),
            'swingLeadAheadPx':round((lead(f'stop-{side}-a')-lead(f'stop-{side}-0'))/audit.S,3)
        }

    def geometry(frames,roots, anchor):
        w=[r+lead(f) for f,r in zip(frames,roots)]
        leg=max(0.0,*(a-b for a,b in zip(w,w[1:])))
        feet=[tuple(r+point for point in ground(f,anchor)) for f,r in zip(frames,roots)]
        pop=max(min(abs(a-b) for a in left for b in right) for left,right in zip(feet,feet[1:]))
        return leg,pop

    rows=[]
    for row in plan['stop']:
        frames=list(row['frames'])
        roots=list(row['roots'])
        entry=row['entry']
        inserted=entry['kind']=='stop' and entry['cel']%6 in (4,5)
        if inserted:
            index=frames.index('stop-'+entry['side']+'-0')
            frames.insert(index,'stop-'+entry['side']+'-a')
            roots.insert(index,roots[index])
        leg,pop=geometry(frames,roots,True)
        _,adaptive=geometry(frames,roots,False)
        rows.append({'phase':row['cel'],'fraction':row['frac'],'inserted':inserted,'travelU':row['travelU'],
            'legBackU':round(leg,3), 'contactPopU':round(pop,2),'adaptiveFloorPopU':round(adaptive,3),
            'idleS110':round(row['overshootU']/(110*.725)+(3 if inserted else 2)*cel_ms,4),
            'beforeFrames':row['frames'],'beforeRoots':row['roots'],'frames':frames,'roots':roots})
    summary={'cases':len(rows),'insertedCases':sum(r['inserted'] for r in rows),
             'baselineLegBackU':plan['legBackU']['stopMaxU'],
             **{key:max(r[key] for r in rows) for key in ('travelU','legBackU','contactPopU','adaptiveFloorPopU','idleS110')}}
    print(json.dumps({'summary':summary,'insertions':checks},indent=2))
    (out/'k4-validation.json').write_text(json.dumps({'summary':summary,'insertions':checks,'cases':rows},indent=2)+'\n')
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
    backdrop=Image.open('assets/kamar/latar-kamar-bersih.webp').convert('RGB').crop((720,560,896,707))
    slotw,sloth=176,147
    board=Image.new('RGB',(slotw*6,sloth*8),'#342432')
    for i,phase in enumerate((4,5,10,11)):
        row=next(r for r in rows if r['phase']==phase and r['inserted'] and r['fraction']>=.24)
        for j,(names,positions) in enumerate(((row['beforeFrames'],row['beforeRoots']),(row['frames'],row['roots']))):
            for c,(name,position) in enumerate(list(zip(names,positions))[-6:]):
                tile=backdrop.copy()
                sprite=image(name).resize((87,105),Image.Resampling.LANCZOS)
                posx=round(90+sign*position-112*audit.S)
                tile.paste(sprite,(posx,128-round(264*audit.S)),sprite)
                d=ImageDraw.Draw(tile)
                d.rectangle((0,0,slotw,21),fill='#382335')
                d.text((5,4),f"{phase} · {'K4' if j else 'R3.1'} · {name}",font=font,fill='#fff1df')
                board.paste(tile,(c*slotw,(i*2+j)*sloth))
    board.save(out/'filmstrip-1x.webp',quality=92,method=6)
    tolerance=summary['legBackU']<=9 and round(summary['contactPopU'],2)<=2.0 and summary['travelU']<=15 and summary['idleS110']<=.35
    structure=all(x['size']==[224,272] and x['rearShoeIdentical'] and x['headIdentical'] and x['transparentCorners'] and x['rearContactDeltaPx']<=1 for x in checks.values())
    sys.exit(0 if tolerance and structure else 1)

if __name__=='__main__':
    main()
