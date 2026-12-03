import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH, args: ['--no-sandbox'] });
const base = process.env.OG_REVIEW_URL ?? 'http://127.0.0.1:4632';
const art = '/art/submissions/og-room-desk-b01';
const review = process.env.REVIEW ?? new URL('../review', import.meta.url).pathname;
try {
  for (const [device, width, height] of [['desktop',1280,720],['android-landscape',800,360],['android-portrait',390,844]]) {
    for (const outfit of ['pink','maroon','cream']) {
      const page = await browser.newPage({ viewport:{width,height}, isMobile:device!=='desktop', hasTouch:device!=='desktop',serviceWorkers:'block' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base);
      await page.waitForFunction(() => typeof ZR==='object' && L.ready && A_BG?.complete && INTERACTION_ASSETS.desk.naturalWidth);
      const loaded = await page.evaluate(async ({outfit,art}) => {
        setPose('desk');
        P.x=442; P.y=735; P.pose='desk'; dialog=null;
        if (outfit==='pink') return {legacy:true};
        const sprite = new Image();
        sprite.src=art+'/masters/interaksi-desk-'+outfit+'.webp';
        await sprite.decode();
        const oldDraw = drawPlayer;
        drawPlayer = function() {
          if (currentMap!=='room' || P.pose!=='desk') return oldDraw();
          X.save(); X.imageSmoothingEnabled=true; X.imageSmoothingQuality='high';
          X.drawImage(sprite,350,566,185,164);
          X.restore();
          window.deskArtFrames=(window.deskArtFrames||0)+1;
        };
        return {width:sprite.naturalWidth,height:sprite.naturalHeight};
      },{outfit,art});
      if(outfit!=='pink') { assert.equal(loaded.width,264); await page.waitForFunction(() => window.deskArtFrames>4); }
      await page.waitForTimeout(600);
      await page.screenshot({path:review+'/'+device+'-'+outfit+'.png'});
      assert.deepEqual(errors,[]);
      console.log(device, outfit, JSON.stringify(loaded));
      await page.close();
    }
  }
} finally { await browser.close(); }
