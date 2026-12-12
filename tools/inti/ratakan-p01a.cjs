// P1.4 R: how assets/popup/minum-sedotan-tall-l was derived from P01A R1 (PR #113), kept for traceability.
// usage: git archive origin/codex/art/p1_4-poc assets/popup/konsumsi-sedotan | tar -x     (temporary, not committed)
//        git show origin/codex/art/p1_4-poc:assets/popup/manifest.json > /tmp/p01a.json
//        node tools/inti/ratakan-p01a.cjs /tmp/p01a.json /tmp/p01a-png
//        then: 960x720 webp (PIL LANCZOS, quality 90), order idle-00, angkat-00..05, minum-00..07, turun-00..05 -> minum-00..19
// Flatten P01A R1 (PR #113) layers into whole frames: body + catalog cup L (level 1) at the per-frame anchor + front fingers.
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'../..'), serve=require(ROOT+'/tools/bedroom-v2/serve.cjs'), {chromium}=require('playwright');
const OUT=process.argv[3]; fs.mkdirSync(OUT,{recursive:true}), M=JSON.parse(fs.readFileSync(process.argv[2]));
(async()=>{
  const srv=await serve(ROOT), b=await chromium.launch(), p=await b.newPage();
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto(srv.url+'index.html');
  await p.waitForFunction(()=>typeof ZItem==='object'&&typeof ZMixueToko==='object',null,{timeout:30000});
  const sc=M.scenes['konsumsi-sedotan'], o=sc.outfits.original;
  const list=[]; for(const f in o.frames) o.frames[f].forEach((fr,n)=>list.push({fase:f,n,fr,jari:o.jari[f][n],t:o.tangan[f][n]}));
  for(const it of list){
    const data=await p.evaluate(async({it,dir,size,W,H})=>{
      const load=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
      const body=await load(dir+it.fr), jari=await load(dir+it.jari);
      const inst={type:'mixue.brown-sugar-pearl',size:'L',level:1};
      const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingQuality='high';
      g.drawImage(body,0,0,W,H);
      for(let k=0;k<100;k++){const t=document.createElement('canvas').getContext('2d');if(ZItem.gambar(t,inst,0,0,8,'detail',{level:1})&&ZItem.bbox(inst))break;await new Promise(r=>setTimeout(r,50))}
      const bb=ZItem.bbox(inst),[x,y]=it.t;
      if(!ZItem.gambar(g,inst,x-((bb[0]+bb[2])/2)*size,y-bb[3]*size,size,'detail',{level:1}))throw Error('cup not drawn');
      g.drawImage(jari,0,0,W,H);
      return c.toDataURL('image/png');
    },{it,dir:o.dir,size:sc.itemUkuran,W:sc.kanvas[0],H:sc.kanvas[1]});
    fs.writeFileSync(path.join(OUT,it.fr.replace('.webp','.png')),Buffer.from(data.split(',')[1],'base64'));
    console.log('baked',it.fr);
  }
  await b.close(); srv.close();
})();
