#!/usr/bin/env node
// P1.2/P1.3 — Mixue catalog + ordering on R2: catalog UI, cart, virtual payment, queue number, pickup, products in hand
// and on the table, eating / drinking item by item (ZToko modules), cleaning the table, the bin. Real game, real input chain, Playwright Chromium.
//   node tools/lokasi/test-mixue-pesan.cjs        (evidence: docs/lhokseumawe/p1_2/)
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/lhokseumawe/p1_2/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 700) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';

async function open(browser, srv, vp, mobile, dsf = 1, qs = '') {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA } : {}) });
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  // a failed load counts as an error (P1.3: all 40 products have art, PR #103)
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  // popup engine test: stand-ins allowed (owner rule Q)
  await p.goto(srv.url + 'index.html' + (qs ? qs + '&' : '?') + 'seni=sementara'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof chooseTravel === 'function' && typeof ZLok === 'object', null, { timeout: 30000 }); await p.waitForTimeout(1600);
  await p.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); });
  await p.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 }); await p.waitForTimeout(500);
  return p;
}
const frames = (p, n = 3) => p.evaluate(n => new Promise(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const at = (p, x, y, dir) => p.evaluate(([x, y, dir]) => { P.x = x; P.y = y; P.dir = dir; P.moving = false; }, [x, y, dir]);
const A = async p => { await p.evaluate(() => interact()); await frames(p); };
async function finishTalk(p, max = 16) { for (let i = 0; i < max && await p.evaluate(() => !!dialog); i++) { await A(p); if (await p.evaluate(() => !!dialog)) await A(p); } }
const click = (p, sel) => p.click(sel);
const shopOn = p => p.evaluate(() => document.getElementById('mxShop')?.classList.contains('on'));

(async () => {
  const srv = await serve(), browser = await chromium.launch();
  const K = await (async () => { const q = await open(browser, srv, { width: 800, height: 600 }, false); const k = await q.evaluate(() => ({ n: MIXUE_KATALOG.products.length, cats: MIXUE_KATALOG.categories.map(c => c.id), shop: !!ZMixue.shop })); await q.ctx.close(); return k; })();
  ok('catalog data loaded from kota/data/mixue-katalog.js, shop active on R2', K.n >= 20 && K.shop, K);

  for (const [tag, vp, mobile, dsf] of [['desktop', { width: 1536, height: 1024 }, false, 1], ['a05-portrait', { width: 360, height: 800 }, true, 2], ['a05-landscape', { width: 800, height: 360 }, true, 2]]) {
    const p = await open(browser, srv, vp, mobile, dsf);
    // kasir -> greeting -> catalog
    await at(p, 732, 480, 'up'); await frames(p, 4); await A(p); await finishTalk(p); await p.waitForTimeout(250);
    ok(tag + ': kasir opens the catalog after the greeting', await shopOn(p));
    const lock = await p.evaluate(() => { const x = P.x, y = P.y; keys.ArrowDown = true; for (let i = 0; i < 20; i++) update(1 / 60); keys.ArrowDown = false; return Math.hypot(P.x - x, P.y - y); });
    ok(tag + ': movement locked while the catalog is open', lock === 0, lock);
    const menu = await p.evaluate(() => ({ tabs: [...document.querySelectorAll('.tkTab')].map(t => t.textContent), cards: document.querySelectorAll('.tkCard').length,
      fits: (r => r.right <= innerWidth + 1 && r.left >= -1)(document.querySelector('.tkPanel').getBoundingClientRect()), hscroll: document.querySelector('.tkBody').scrollWidth > document.querySelector('.tkBody').clientWidth + 1 }));
    ok(tag + ': category tabs, product cards, panel fits the screen, no sideways scroll', menu.tabs.length === 7 && menu.cards >= 1 && menu.fits && !menu.hscroll, menu);
    await p.screenshot({ path: OUT + tag + '-1-menu.jpg', quality: 84 });
    // sundae tab -> Boba Sundae x2
    await p.evaluate(() => [...document.querySelectorAll('.tkTab')].find(t => t.textContent === 'Sundae').click()); await frames(p);
    await click(p, '.tkCard[data-id="boba-sundae"]'); await frames(p);
    await p.screenshot({ path: OUT + tag + '-2-detail.jpg', quality: 84 });
    await p.evaluate(() => document.querySelector('.tkStep .tkStepB:last-child').click()); await frames(p);
    const addTxt = await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').textContent);
    await click(p, '.tkBar .tkPrimary'); await frames(p);
    // milk tea L + boba topping
    await p.evaluate(() => [...document.querySelectorAll('.tkTab')].find(t => t.textContent === 'Milk Tea').click()); await frames(p);
    await click(p, '.tkCard[data-id="brown-sugar-pearl"]'); await frames(p);
    await p.evaluate(() => { [...document.querySelectorAll('.tkSegB')].find(b => b.dataset.size === 'L').click(); });
    await p.evaluate(() => { [...document.querySelectorAll('.tkChip')].find(b => b.dataset.top === 'kelapa').click(); }); await frames(p);
    const mtTxt = await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').textContent);
    await click(p, '.tkBar .tkPrimary'); await frames(p);
    ok(tag + ': detail: quantity, size and topping change the price (2× Rp16.000; L Rp22.000 + Coconut Jelly Rp2.000)', /Rp32\.000/.test(addTxt) && /Rp24\.000/.test(mtTxt), { addTxt, mtTxt });
    const cartBar = await p.evaluate(() => document.querySelector('.tkBar').textContent);
    ok(tag + ': cart bar shows 3 items, Rp56.000', /3/.test(cartBar) && /Rp56\.000/.test(cartBar), cartBar);
    await click(p, '.tkBar .tkPrimary'); await frames(p);
    await p.screenshot({ path: OUT + tag + '-3-cart.jpg', quality: 84 });
    const cart = await p.evaluate(() => [...document.querySelectorAll('.tkLine')].map(l => l.textContent));
    ok(tag + ': cart lists both lines with options', cart.length === 2 && /Brown Sugar Pearl/.test(cart.join()) && /Coconut Jelly/.test(cart.join()), cart);
    await click(p, '.tkBar .tkPrimary'); await frames(p);
    await click(p, '.tkMethod[data-m="qris"]'); await frames(p);
    await p.screenshot({ path: OUT + tag + '-4-bayar.jpg', quality: 84 });
    await click(p, '.tkBar .tkPrimary'); await p.waitForSelector('.tkQN', { timeout: 4000 });
    const q = await p.evaluate(() => document.querySelector('.tkQN').textContent);
    await p.screenshot({ path: OUT + tag + '-5-nota.jpg', quality: 84 });
    await click(p, '.tkBar .tkPrimary'); await frames(p, 4);
    const ord = await p.evaluate(() => ({ shop: document.getElementById('mxShop').classList.contains('on'), stage: ZMixue.state.stage, ticket: ZMixue.ticket(), tray: ZMixue.state.pending.map(t => t.product.id + (t.size ? ':' + t.size : '') + (t.toppings.length ? '+' + t.toppings : '')) }));
    ok(tag + ': virtual payment → receipt with queue number → order placed with every item', /^A-\d\d$/.test(q) && !ord.shop && ord.stage === 'ordered' && ord.ticket === q && ord.tray.length === 3, { q, ord });
    await finishTalk(p);
    // wait for the call, pickup
    await p.evaluate(() => { ZMixue.state.readyAt = performance.now(); }); await p.waitForFunction(() => ZMixue.state.stage === 'ready', null, { timeout: 4000 });
    await at(p, 786, 492, 'up'); await frames(p, 6); await p.evaluate(() => ZDialog.hide && ZDialog.hide());
    await p.screenshot({ path: OUT + tag + '-6-dipanggil.jpg', quality: 84 });
    await A(p); await finishTalk(p);
    ok(tag + ': pickup at the pickup counter, Zila carries the tray', await p.evaluate(() => ZMixue.state.stage === 'carry' && ZMixue.state.tray.length === 3));
    await at(p, 600, 700, 'down'); await frames(p, 6);
    const carry = await p.evaluate(() => { const seen = []; const o = X.drawImage; X.drawImage = function (im) { if (im && (im instanceof HTMLCanvasElement || /produk\//.test(im.src || ''))) seen.push(1); return o.apply(this, arguments); }; try { render(); } finally { X.drawImage = o; } return seen.length; });
    ok(tag + ': products drawn in Zila\'s hands while carrying', carry >= 3, carry);
    await p.screenshot({ path: OUT + tag + '-7-bawa.jpg', quality: 84 });
    // sit at T2 -> items on the table (table sheet) -> eat / drink each in the eat panel -> clean -> bin (P1.3)
    await at(p, 385, 862, 'up'); await frames(p, 4);
    const tv = await p.evaluate(() => ({ id: ZLok.target && ZLok.target.id, verb: interactBtn.textContent }));
    await A(p); await p.waitForFunction(() => !ZMixue.state.slide && ZUI.sheetApi.open, null, { timeout: 5000 });
    const onTable = await p.evaluate(() => ({ stage: ZMixue.state.stage, n: ZMixueToko.meja.items('meja2').length, seat: ZMixue.state.seat, at: [P.x, P.y, P.dir],
      acts: [...document.querySelectorAll('#zuActs .zuAct')].map(b => b.dataset.act) }));
    ok(tag + ': "Duduk" at T2: Zila on the seat, 3 items on the table, table sheet with one action per item', tv.id === 'meja2' && tv.verb === 'Duduk' && onTable.stage === 'seated' && onTable.n === 3 && onTable.seat === 'meja2' && onTable.acts.filter(a => a.startsWith('makan-')).length === 3, { tv, onTable });
    await p.screenshot({ path: OUT + tag + '-8-meja.jpg', quality: 84 });
    const tools = [];
    for (let i = 0; i < 3; i++) {
      await p.waitForFunction(() => ZUI.sheetApi.open && !!document.querySelector('#zuActs .zuAct[data-act="makan-0"]'), null, { timeout: 6000 });
      await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="makan-0"]').click()); await frames(p, 2);
      tools.push(await p.evaluate(() => ZPopup.id.replace('konsumsi-', '')));
      for (let k = 0; k < 12 && await p.evaluate(() => ZMixueToko.makan.isOpen); k++) {
        await p.waitForFunction(() => !ZMixueToko.makan.busy, null, { timeout: 5000 });
        if (i === 0 && k === 2) await p.screenshot({ path: OUT + tag + '-9-makan.jpg', quality: 84 });
        await p.evaluate(() => ZMixueToko.makan.step()); await frames(p, 2);
      }
    }
    await p.waitForFunction(() => ZUI.sheetApi.open, null, { timeout: 5000 });
    const end = await p.evaluate(() => ({ stage: ZMixue.state.stage, ate: ZMixue.state.ate, empties: ZMixueToko.meja.empties('meja2').length, consumed: [...mixueConsumed] }));
    ok(tag + ': each item eaten with the spoon (sundae) or drunk through the straw (milk tea) to the end, empty cups stay on the table',
      tools.filter(t => t === 'sendok').length === 2 && tools.filter(t => t === 'sedotan').length === 1 && end.stage === 'seated' && end.ate === 3 && end.empties === 3, { tools, end });
    await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="bersihkan"]').click());
    await p.waitForFunction(() => !ZMixue.state.slide, null, { timeout: 5000 }); await finishTalk(p);
    await at(p, 990, 415, 'up'); await frames(p, 4); const bin = await p.evaluate(() => ({ id: ZLok.target && ZLok.target.id, verb: interactBtn.textContent }));
    await A(p); await finishTalk(p);
    const fin = await p.evaluate(() => ({ stage: ZMixue.state.stage, thrown: ZMixue.state.thrown, tray: ZMixue.state.tray.length, table: ZMixueToko.meja.items('meja2').length }));
    ok(tag + ': table cleaned, the 3 empty cups carried to the bin and thrown away', bin.id === 'sampah' && bin.verb === 'Buang' && fin.stage === 'none' && fin.thrown === 3 && fin.tray === 0 && fin.table === 0, { bin, fin });
    ok(tag + ': no JavaScript errors', p.errs.length === 0, p.errs);
    await p.ctx.close();
  }

  // P1 layout keeps its own 3-item menu
  {
    const p = await open(browser, srv, { width: 1536, height: 900 }, false, 1, '?mixue=p1');
    ok('?mixue=p1: no catalog shop (P1 menu kept)', await p.evaluate(() => ZMixue.layout === 'p1' && !ZMixue.shop));
    await p.ctx.close();
  }
  // a product added in data only shows up without code changes
  {
    const p = await open(browser, srv, { width: 800, height: 600 }, false);
    const r = await p.evaluate(() => { MIXUE_KATALOG.products.push({ id: 'uji-data', name: 'Produk Uji Data', category: 'kopi', form: 'tall', price: 9000, priceRange: null, sizes: null, toppings: [], desc: 'uji', src: [], confidence: 'uji', art: 'assets/mixue-hd/produk/uji-data.webp' });
      ZMixuePesan.byId['uji-data'] = MIXUE_KATALOG.products[MIXUE_KATALOG.products.length - 1];
      ZMixuePesan.open({}); [...document.querySelectorAll('.tkTab')].find(t => t.textContent === 'Coffee').click();
      const has = !!document.querySelector('.tkCard[data-id="uji-data"]'); ZMixuePesan.close(); return has; });
    ok('extensible: a product added to the data appears in its category with no gameplay change', r);
    await p.ctx.close();
  }

  await browser.close(); srv.close();
  fs.writeFileSync(OUT + 'hasil-uji-pesan.json', JSON.stringify(results, null, 1));
  const fail = results.filter(x => !x.pass).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
