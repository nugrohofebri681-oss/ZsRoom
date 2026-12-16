const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=process.cwd(), serve=require(root+'/tools/bedroom-v2/serve.cjs');
const dest=path.join(root,'art/submissions/p1_4/p01a-tall-neutral');
(async()=>{
 const server=await serve(), browser=await chromium.launch({executablePath:process.env.ZSROOM_CHROMIUM,args:['--no-sandbox']});
 const rows=[];
 try{
 for(const [name,width,height,mode,reduce] of [['desktop',1280,800,'review',false],['a05-portrait',360,800,'review',false],['a05-landscape',800,360,'review',false],['normal',1280,800,'pemain',false],['reduced',1280,800,'review',true]]){
  const mobile=name.startsWith('a05');
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:reduce?'reduce':'no-preference',...(mobile?{userAgent:'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'}:{})});
  const page=await ctx.newPage(), errors=[], files=new Set();
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.url().includes('/minum-sedotan-tall-m/')){assert.equal(r.status(),200);files.add(r.url());}});
  await page.goto(server.url+'index.html?seni='+mode);
  await page.evaluate(()=>ZSeni.ready);
  await page.waitForFunction(()=>L.ready);
  if(name==='desktop'){
   await page.evaluate(()=>{dialog=null;lOpen('cat');});
   await page.locator('#lBubble .lBox').screenshot({path:path.join(dest,'oyen.png')});
   await page.evaluate(()=>vEnd());
  }
  const type=({'a05-portrait':'mixue.lemonade','a05-landscape':'mixue.americano'})[name] || 'mixue.brown-sugar-pearl';
  await page.evaluate(type=>{switchToMixue(); const i=ZTas.buat(type,{size:'M'});globalThis.testItem=i;ZKonsumsi.buka(i);},type);
  if(mode==='pemain'){
   assert.deepEqual(await page.evaluate(()=>[ZAdegan.isOpen,testItem.level]),[false,0.8]);
   rows.push({name,shortForm:true,level:0.8});await ctx.close();continue;
  }
  const img=page.locator('#lBubble .zaStage img');
  await img.waitFor({state:'visible'});
  await page.evaluate(()=>ZAdegan.muat('minum-sedotan-tall-m'));
  assert.deepEqual(await page.evaluate(()=>[ZKonsumsi.adegan,document.querySelectorAll('#lContent img').length,document.querySelectorAll('#lContent canvas').length]),['minum-sedotan-tall-m',1,0]);
  if(!reduce) await page.waitForFunction(()=>document.querySelector('#lContent img').src.endsWith('/idle-01.webp'));
  if(name==='desktop')await page.locator('#lBubble .lBox').screenshot({path:path.join(dest,'desktop-idle.png')});
  const review=page.evaluate(async()=>{
   const img=document.querySelector('#lContent img'),seen=[];let cue=null;const start=performance.now();
   ZKonsumsi.langkah();
   for(;;){
    const t=performance.now()-start,p=img.src.split('/').pop();
    if(seen.at(-1)!==p)seen.push(p);
    if(cue==null&&testItem.level<1)cue=Math.round(t);
    if(t>2330)break;
    await new Promise(resolve=>requestAnimationFrame(resolve));
   }
   const b=document.querySelector('#lBubble .lBox').getBoundingClientRect();
   return {seen,cue,level:testItem.level,box:[b.left,b.top,b.right,b.bottom]};
  });
  if(!reduce){
   await page.waitForFunction(()=>/minum-(09|10|11|12)\.webp$/.test(document.querySelector('#lContent img').src));
   await page.screenshot({path:path.join(dest,name+'-sip.png')});
  }
  const r=await review, action=r.seen.filter(x=>x.startsWith('minum-'));
  if(reduce)assert.equal(action.length,1);
  else assert.deepEqual(action,Array.from({length:20},(_,n)=>'minum-'+String(n).padStart(2,'0')+'.webp'));
  assert.equal(r.level,0.8);
  if(!reduce) assert.ok(r.cue>=1260&&r.cue<1400,r.cue);
  assert.ok(r.box[0]>=0&&r.box[1]>=0&&r.box[2]<=width&&r.box[3]<=height);
  assert.equal(files.size,22);assert.deepEqual(errors,[]);
  rows.push({name,type,files:files.size,errors,...r});await ctx.close();
 }
 fs.writeFileSync(path.join(dest,'browser.json'),JSON.stringify(rows,null,2)+'\n');
 console.log(rows.map(x=>[x.name,x.cue,x.level]));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
