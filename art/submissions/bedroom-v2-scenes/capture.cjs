/* Isolated visual fixture. Injects art candidates into the existing Bedroom V2
 * UI using Playwright routes. No gameplay file is written or replaced.
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const serve = require(path.resolve(__dirname, '../../../tools/bedroom-v2/serve.cjs'));
const scenes = ['window', 'bookshelf', 'table', 'photowall'];
const manifest = { scenes: {} };
for (const scene of scenes) {
  const draft = JSON.parse(fs.readFileSync(path.join(__dirname, scene, 'manifest.json'), 'utf8'));
  Object.assign(manifest.scenes, draft.scenes);
}
const devices = [
  ['desktop', 1280, 720],
  ['portrait', 390, 844],
  ['landscape', 800, 360],
];
const groups = {};
const visualCSS = [
  '#zsScene .zsLayer.curtain,#zsScene .zsLayer.neon,#zsScene .zsLayer.candle,#zsScene .zsLayer.mug{display:none}',
  '#zsScene.s-neonoff .zsArt{filter:none}',
].join('\n');

function recordOpened(page) {
  return page.evaluate(async () => {
    const el = document.querySelector('#zsScene');
    const stage = el.querySelector('.zsStage');
    const img = [...el.querySelectorAll('.zsArt img')];
    await Promise.all(img.map(i => i.decode()));
    const hits = [...el.querySelectorAll('.zsHot')].map(button => {
      const r = button.getBoundingClientRect();
      return {id:button.dataset.hot,x:r.x,y:r.y,w:r.width,h:r.height};
    });
    const rect = stage.getBoundingClientRect();
    const size = [rect.width, rect.height];
    const overlaps = [];
    for (let i = 0; i < hits.length; i++) {
      for (let j = i+1; j < hits.length; j++) {
        const a = hits[i], b = hits[j];
        const x = Math.max(a.x,b.x) < Math.min(a.x+a.w,b.x+b.w);
        const y = Math.max(a.y,b.y) < Math.min(a.y+a.h,b.y+b.h);
        if (x && y) overlaps.push([a.id,b.id]);
      }
    }
    return { imageCount: img.length, hits, size, overlaps,
      minSize:Math.min(...hits.flatMap(v=>[v.w,v.h])),
      min36Pass:hits.every(h=>h.w>=35.99 && h.h>=35.99) };
  });
}

(async () => {
  const server = await serve();
  const browser = await chromium.launch({executablePath:process.env.PW_CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    for (const [device,width,height] of devices) {
      const page = await browser.newPage({viewport:{width,height},isMobile:device!=='desktop',
        hasTouch:device!=='desktop',serviceWorkers:'block',reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.on('response',response=>{if(response.status()>=400) errors.push(response.status()+' '+response.url());});
      await page.route('**/assets/kamar/scene/**',async route=>{
        const pathname=new URL(route.request().url()).pathname;
        if(pathname.endsWith('/scene/manifest.json')) return route.fulfill({json:manifest});
        const parts=pathname.split('/').slice(4);
        const file=path.join(__dirname,...parts);
        await route.fulfill({path:file});
      });
      await page.goto(server.url);
      await page.waitForFunction(()=>typeof ZScenes==='object' && L.ready);
      await page.waitForTimeout(450);
      await page.addStyleTag({content:visualCSS});
      for (const scene of scenes) {
        await page.evaluate(key=>{dialog=null;P.pose='stand';ZScenes[key]();},scene);
        await page.locator('#zsScene.on').waitFor();
        const opened=await recordOpened(page);
        const shot=tag=>page.screenshot({path:path.join(__dirname,scene,'review',device+'-'+tag+'.png')});
        await page.waitForTimeout(330);
        await shot('base');
        const state = {window:'closed',photowall:'neonoff',table:'candleoff'}[scene];
        if (state) {
          const selector={window:'[data-act=curtain]',photowall:'[data-hot=neon]',table:'[data-hot=candle]'}[scene];
          await page.locator('#zsScene '+selector).click();
          await page.locator('#zsScene.s-'+state).waitFor();
          await page.waitForTimeout(520);
          await shot(state);
        }
        if (scene==='table') {
          await page.locator('#zsScene [data-act=pour]').click();
          // Existing scene only updates the temporary cup. Show the new
          // manifest artwork explicitly for review of its registration.
          await page.evaluate(()=>document.querySelector('#zsScene').classList.add('s-poured'));
          await page.waitForTimeout(520);
          await shot('poured-fixture');
        }
        if (scene==='bookshelf') {
          await page.locator('#zsScene [data-act=comic]').click();
          const book=page.locator('.zsBook');
          await book.evaluate(el=>{
            el.replaceChildren(...[1,2].map(n=>{
              const img=new Image();
              img.src='assets/kamar/scene/bookshelf/pages/komik-'+n+'.webp';
              img.style.cssText='height:100%;width:100%;object-fit:contain;min-height:0';
              return img;
            }));
          });
          await book.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(im=>im.decode())));
          await shot('reading-fixture');
        }
        const expected=Object.keys(manifest.scenes[scene].hotspots);
        groups[scene]??={};
        groups[scene][device]={...opened,expected,
          missing:expected.filter(id=>!opened.hits.some(h=>h.id===id)),
          testedState:state??null};
        await page.locator('#zsScene .zsClose').click();
        await page.locator('#zsScene.on').waitFor({state:'hidden'});
      }
      console.log(device,errors.length?'ERROR '+errors.join(' | '):'PASS · art decoded, scene controls, and screenshots');
      if (errors.length) throw new Error(errors.join('\n'));
      await page.close();
    }
    for(const scene of scenes) {
      fs.writeFileSync(path.join(__dirname,scene,'review','browser.json'),JSON.stringify(groups[scene],null,2)+'\n');
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
