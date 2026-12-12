const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const work=process.cwd();
const dir=path.join(work,'art/submissions/p1_4/p01a-r2');
const serve=require(work+'/tools/bedroom-v2/serve.cjs');
(async()=>{
 const s=await serve();
 const browser=await chromium.launch({executablePath:process.env.ZSROOM_CHROMIUM || undefined,args:['--no-sandbox']});
 const checks=[];
 try {
  const unmodified=await browser.newPage();
  await unmodified.goto(s.url+'?seni=review');
  await unmodified.evaluate(()=>ZSeni.ready);
  assert.equal(await unmodified.evaluate(()=>ZSeni.siap('konsumsi-sedotan')),false);
  await unmodified.close();
  for (const [name,options] of [
   ['desktop',{viewport:{width:1366,height:768}}],
   ['android-portrait',{viewport:{width:360,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'}]]) {
   const ctx=await browser.newContext(options);
   await ctx.route('**/assets/popup/manifest.json',route=>route.fulfill({path:path.join(dir,'manifest.json'),contentType:'application/json'}));
   const page=await ctx.newPage();
   const errors=[],hits=new Set();
   page.on('pageerror',e=>errors.push(e.toString()));
   page.on('response',r=>{if(r.url().includes('/p01a-r2/frames/')){assert.equal(r.status(),200);hits.add(r.url());}});
   await page.goto(s.url+'?seni=review');
   await page.evaluate(async()=>{
    await ZSeni.ready;L.outfit='original';
    ZSeni.mode='pemain';if(ZSeni.siap('konsumsi-sedotan'))throw Error('normal gate failed');
    ZSeni.mode='review';if(!ZSeni.siap('konsumsi-sedotan'))throw Error('review gate failed');
    L.outfit='maroon';if(ZSeni.siap('konsumsi-sedotan'))throw Error('wardrobe gate failed');
    L.outfit='original';ZSeni.muat('konsumsi-sedotan');
   });
   await page.waitForTimeout(900);
   const drawProbe=await page.evaluate(async()=>{
    const id='konsumsi-sedotan';
    const g=document.createElement('canvas').getContext('2d');
    let draws=0;
    const result=[null,0.11,0.5,0.9].map(p=>ZSeni.gambar(g,id,0,{p},{w:480,h:360,ms:2100,item(){draws++;}}));
    switchToMixue();
    globalThis.sample=ZTas.buat('mixue.brown-sugar-pearl',{size:'L',level:1});
    if(!ZKonsumsi.buka(globalThis.sample)||!ZKonsumsi.isOpen)throw Error('popup did not open');
    return {result,draws};
   });
   assert.deepEqual(drawProbe.result,[true,true,true,true]);assert.equal(drawProbe.draws,0);
   await page.waitForTimeout(340);
   if(name==='android-portrait')await page.screenshot({path:path.join(dir,'android-idle.png')});
   await page.getByRole('button',{name:'Minum',exact:false}).last().click();
   await page.waitForTimeout(940);
   await page.screenshot({path:path.join(dir,name+'.png')});
   await page.waitForFunction(()=>!ZKonsumsi.sibuk);
   assert.equal(await page.evaluate(()=>globalThis.sample.level),0.8);
   assert.equal(hits.size,21);assert.deepEqual(errors,[]);
   checks.push({name,actualMap:'mixue',framesHttp200:hits.size,rendererPhaseProbes:drawProbe.result,extraItemLayerCalls:0,level:[1,0.8],pageErrors:errors,reducedModeGates:true});
   await ctx.close();
  }
  fs.writeFileSync(path.join(dir,'browser.json'),JSON.stringify({rootRegistryUnchanged:true,isolatedFixture:'Brown Sugar Pearl Milk Tea L',checks},null,2)+'\n');
 } finally {await browser.close();s.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
