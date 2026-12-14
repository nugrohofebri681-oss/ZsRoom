// T1 (Sprint 1, #112): Sabang drink scene in the Oyen popup, with the old activity card as the fallback.
//   T1 fallback: with no kelapa scene in the manifest (fixture removes it) the old drink card plays, unchanged; no popup frame request
//   T2 full path in review mode with the real Codex art (#153, sabang-kelapa/casual):
//      walk to the kedai, talk, pick kelapa muda -> the scene opens in the Oyen popup (one <img>), 3 sips, the
//      heart, "Udah dulu" closes it; jajan is marked; no old drink card
//   T3 Esc mid-sip closes the popup cleanly, the sip does not count; the map plays on
//   T4 art for one drink only: picking another drink keeps the old card (no borrowed art)
//   T5 outfit: on the beach ZSeni.outfit() is the beach set ('casual') whatever the wardrobe says; art made for Pink
//      ('original') never plays on the beach; in the room the wardrobe outfit is unchanged
//   T6 players (no ?seni): review art never plays -> old card
//   Missing-art cases remove a scene from an in-memory copy of the manifest (fixture); production art is never touched.
//   T8 es jeruk / teh hangat (#164 / #165, real art): each answer opens its own scene with its own frames
//   T9 per-scene fallback: teh removed (fixture) -> teh hangat keeps the old card (never jeruk's art)
//   T10 shore without art (fixture removes sabang-main-air): the shore talk ends as before (marked), no popup, no card
//   T11 shore with the real art (#168): after the real shore talk the scene opens, 2 rounds, heart, close
//   T12 owner gate closed (default): the Sabang kedai and the Jogja angkringan keep exactly their old three answers
//   T13 sate (#166), preview ?t1baru=1: 4th kedai answer -> her own line -> sabang-makan scene, 3 bites, heart, close;
//       Esc mid-bite does not count it; a second visit starts again at 0
//   T14 bakpia (#167), preview: 4th angkringan answer -> jogja-bakpia (outfit original), 3 bites; an old Jogja answer
//       (sate dan teh) keeps the old flow (no popup)
//   T15 the owner's switch: ADEGAN.pilihanBaru true -> the choice appears in review; players still never see review art
//       (no 4th answer while the scene is not approved)
//   T7 no page errors / 404s
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'docs/t1/bukti/'); fs.mkdirSync(OUT, { recursive: true });
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 500) : '')); };
// fixture: the scene for one outfit, frames = the beach set's own drink pose + the kedai spot (stand-ins)
const scene = (outfit, aksi = 'minum', pose = 'aksi-pantai-drink.webp', spot = 'spot-snack.webp') => ({ status: 'review', approved: false, item: 'dalam-frame', kanvas: [960, 960], klip: { idle: { ms: [900], ulang: true }, [aksi]: { ms: [180, 180, 180, 180], ubah: 400 } },
  outfits: { [outfit]: { dir: 'assets/sabang/', frames: { idle: [spot], [aksi]: [pose, spot, pose, spot] } } } });
async function page(browser, srv, { seni = 'review', fix = null, q = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  if (fix) await ctx.route('**/assets/popup/manifest.json', async r => { const res = await r.fetch(), j = await res.json(); Object.assign(j.scenes, fix); r.fulfill({ response: res, json: j }); });
  const p = await ctx.newPage(); p.ctx = ctx; p.errs = []; p.req = [];
  p.on('request', r => p.req.push(r.url()));
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  await p.goto(srv.url + 'index.html' + (seni ? '?seni=' + seni : '') + (q ? (seni ? '&' : '?') + q : '')); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.ZPantaiT1 && L.ready && typeof sEnter === 'function' && V.ready, null, { timeout: 30000 }); await p.evaluate(() => ZSeni.ready); await p.waitForTimeout(800);
  return p;
}
const pantai = p => p.evaluate(async () => { await sAssets; sData.met = true; sEnter(); });
const st = p => p.evaluate(() => ({ za: ZAdegan.isOpen, id: ZAdegan.id, card: !document.getElementById('vAction').hidden, outfit: ZSeni.outfit(), snack: sData.snack,
  title: document.getElementById('lTitle').textContent, line: document.getElementById('lSpeech').textContent, imgs: document.querySelectorAll('#lContent img').length,
  src: ((document.querySelector('#lContent img.lFrame') || {}).src || '').replace(/^.*\/assets\//, ''), btn: [...document.querySelectorAll('#lChoices button')].map(b => b.dataset.act || b.textContent), teguk: ZAdegan.api && ZAdegan.api.s ? ZAdegan.api.s.teguk : null }));
const idle = p => p.waitForFunction(() => !ZAdegan.api || !ZAdegan.api.sibuk, null, { timeout: 15000 });
const press = async (p, act) => { await p.click(`#lChoices button[data-act="${act}"]`); await p.waitForTimeout(120); await idle(p); await p.waitForTimeout(100); return st(p); };
const tutupKartu = p => p.evaluate(() => { if (!document.getElementById('vAction').hidden) document.getElementById('vActionClose').click(); });
const mark = (p, pilih) => p.evaluate(a => { sData.answers.snack = a; sMark('snack'); }, pilih);

(async () => {
  const srv = await serve(), browser = await chromium.launch(); const allErrs = []; let p;
  // T1 ------------------------------------------------------------------ no art: unchanged (fallback kept)
  p = await page(browser, srv, { fix: { 'sabang-kelapa': null } }); await pantai(p);
  await mark(p, 0); const t1 = await st(p); t1.popupReq = p.req.filter(u => /assets\/popup\/(?!manifest)/.test(u)).length;
  ok('T1 no art: the old drink card plays, no scene, no popup frame request', t1.card && !t1.za && t1.snack && t1.popupReq === 0, t1);
  await tutupKartu(p); allErrs.push(...p.errs); await p.ctx.close();

  // T2 ------------------------------------------------------------------ full path with the real art (#153)
  p = await page(browser, srv, { fix: { 'sabang-jeruk': null } }); await pantai(p);
  await p.evaluate(() => { const o = sObjects.find(x => x.id === 'snack'); P.x = o.x + o.w / 2; P.y = o.y + o.h + 6; P.dir = 'up'; });
  const lewat = []; await p.evaluate(() => interact());
  for (let i = 0; i < 40 && await p.evaluate(() => S.active); i++) {
    const ch = await p.$$('#sChoices button'); if (ch.length) { lewat.push('pilih'); await ch[0].click(); } else await p.evaluate(() => sAdvance());
    await p.waitForTimeout(60);
  }
  await p.waitForTimeout(500);
  const t2 = { buka: await st(p) };
  t2.s1 = await press(p, 'teguk'); t2.s2 = await press(p, 'teguk'); t2.s3 = await press(p, 'teguk');
  t2.hati = await p.evaluate(() => ZAdegan.stats.hati || 0);
  t2.akhir = await press(p, 'selesai'); t2.vbusy = await p.evaluate(() => vBusy());
  ok('T2 kedai -> talk -> kelapa muda -> the scene in the Oyen popup (one <img>), 3 sips, heart, close; jajan marked; no old card',
    lewat.length >= 1 && t2.buka.za && t2.buka.id === 'sabang-kelapa' && t2.buka.imgs === 1 && /^popup\/sabang-kelapa\/casual\//.test(t2.buka.src) && /^popup\/sabang-kelapa\/casual\//.test(t2.s1.src) && /LAUT/.test(t2.buka.title) && !t2.buka.card && t2.buka.snack &&
    JSON.stringify(t2.buka.btn) === '["teguk","selesai"]' && t2.s1.teguk === 1 && t2.s2.teguk === 2 && JSON.stringify(t2.s3.btn) === '["selesai"]' && t2.hati >= 1 &&
    !t2.akhir.za && !t2.akhir.card && !t2.vbusy, t2);
  // T3 -------------------------------------------------------------- Esc mid-sip
  await mark(p, 0); await p.waitForTimeout(300);
  await p.click('#lChoices button[data-act="teguk"]'); await p.waitForTimeout(150);
  const busy = await p.evaluate(() => ZAdegan.api.sibuk), sBefore = await p.evaluate(() => ZAdegan.api.s.teguk);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const t3 = { busy, sBefore, after: await st(p), vbusy: await p.evaluate(() => vBusy()) };
  ok('T3 Esc mid-sip: popup closes, the sip never counted, the map is free again', t3.busy && t3.sBefore === 0 && !t3.after.za && !t3.after.card && !t3.vbusy, t3);
  // T4 ---------------------------------------------------------------- another drink: no borrowed art
  await mark(p, 1); const t4 = await st(p); await tutupKartu(p);
  ok('T4 es jeruk removed (fixture), kelapa present: es jeruk keeps the old card, never kelapa art', t4.card && !t4.za, t4);
  allErrs.push(...p.errs); await p.ctx.close();

  // T5 ------------------------------------------------------------------ outfit
  p = await page(browser, srv, { fix: { 'sabang-kelapa': scene('original') } });
  await p.evaluate(() => { L.outfit = 'blue'; }); const kamar = await p.evaluate(() => ZSeni.outfit());
  await p.evaluate(() => { L.outfit = 'original'; }); await pantai(p);
  const t5 = { kamar, pantai: await p.evaluate(() => ZSeni.outfit()) }; await mark(p, 0); Object.assign(t5, await st(p)); await tutupKartu(p);
  await p.evaluate(() => { L.outfit = 'blue'; }); t5.pantaiBlue = await p.evaluate(() => ZSeni.outfit());
  ok('T5 beach = beach set: ZSeni.outfit() is casual on the beach (wardrobe original or blue), blue in the room; Pink art never plays on the beach',
    t5.kamar === 'blue' && t5.pantai === 'casual' && t5.pantaiBlue === 'casual' && t5.card && !t5.za, t5);
  allErrs.push(...p.errs); await p.ctx.close();

  // T6 ------------------------------------------------------------------ players
  p = await page(browser, srv, { seni: null, fix: { 'sabang-kelapa': scene('casual') } }); await pantai(p);
  await mark(p, 0); const t6 = await st(p); await tutupKartu(p);
  ok('T6 players: review art never plays, the old card does', t6.card && !t6.za, t6);
  allErrs.push(...p.errs); await p.ctx.close();

  // T8 / T9 ------------------------------------------------------------ es jeruk, teh hangat: own scene each, per-scene fallback
  p = await page(browser, srv); await pantai(p);
  const t8 = {}; await mark(p, 1); t8.jeruk = await st(p); t8.jeruk.s1 = (await press(p, 'teguk')).src; t8.jeruk.s2 = await press(p, 'teguk'); t8.jeruk.s3 = await press(p, 'teguk'); await press(p, 'selesai');
  await mark(p, 2); t8.teh = await st(p); t8.teh.s1 = (await press(p, 'teguk')).src; t8.teh.s3 = (await press(p, 'teguk'), await press(p, 'teguk')); await press(p, 'selesai');
  t8.mark = await p.evaluate(() => sData.snack);
  ok('T8 es jeruk and teh hangat (real art #164/#165) each open their own scene with their own frames, 3 sips, then only "Udah dulu"',
    t8.jeruk.za && t8.jeruk.id === 'sabang-jeruk' && /^popup\/sabang-jeruk\/casual\//.test(t8.jeruk.s1) && t8.jeruk.s2.teguk === 2 && JSON.stringify(t8.jeruk.s3.btn) === '["selesai"]' &&
    t8.teh.id === 'sabang-teh' && /^popup\/sabang-teh\/casual\//.test(t8.teh.s1) && JSON.stringify(t8.teh.s3.btn) === '["selesai"]' && !t8.jeruk.card && !t8.teh.card && t8.mark, t8);
  allErrs.push(...p.errs); await p.ctx.close();
  p = await page(browser, srv, { fix: { 'sabang-teh': null } }); await pantai(p);
  await mark(p, 2); const t9 = await st(p); await tutupKartu(p); t9.req = p.req.filter(u => /assets\/popup\/sabang-(teh|jeruk)\//.test(u)).length;
  ok('T9 per-scene fallback: teh removed (fixture), jeruk present -> teh hangat keeps the old card, never borrows jeruk', t9.card && !t9.za && t9.req === 0, t9);
  allErrs.push(...p.errs); await p.ctx.close();

  // T10 / T11 ---------------------------------------------------------- shore: sabang-main-air
  const keShore = async p => { await p.evaluate(() => { const o = sObjects.find(x => x.id === 'shore'); P.x = o.x + o.w / 2; P.y = o.y + o.h + 6; P.dir = 'up'; interact(); });
    for (let i = 0; i < 40 && await p.evaluate(() => S.active); i++) { const ch = await p.$$('#sChoices button'); if (ch.length) await ch[0].click(); else await p.evaluate(() => sAdvance()); await p.waitForTimeout(60); }
    await p.waitForTimeout(500); return st(p); };
  p = await page(browser, srv, { fix: { 'sabang-main-air': null } }); await pantai(p);
  const t10 = await keShore(p); t10.shore = await p.evaluate(() => sData.shore); t10.req = p.req.filter(u => /assets\/popup\/sabang-main-air/.test(u)).length;
  ok('T10 shore without art: the shore talk ends as before (marked), no popup, no card, no frame request', t10.shore === true && !t10.za && !t10.card && t10.req === 0, t10);
  allErrs.push(...p.errs); await p.ctx.close();
  p = await page(browser, srv); await pantai(p);
  const t11 = { buka: await keShore(p) }; t11.r1 = await press(p, 'main'); t11.src = t11.r1.src; t11.r2 = await press(p, 'main');
  t11.akhir = await press(p, 'selesai'); t11.shore = await p.evaluate(() => sData.shore); t11.vbusy = await p.evaluate(() => vBusy());
  ok('T11 shore with art: after the real shore talk the main-air scene opens (one <img>), 2 rounds then only "Udah dulu", closes; shore marked',
    t11.buka.za && t11.buka.id === 'sabang-main-air' && /^popup\/sabang-main-air\/casual\//.test(t11.src) && t11.buka.imgs === 1 && /MAIN AIR/.test(t11.buka.title) && JSON.stringify(t11.buka.btn) === '["main","selesai"]' &&
    JSON.stringify(t11.r1.btn) === '["main","selesai"]' && JSON.stringify(t11.r2.btn) === '["selesai"]' && !t11.akhir.za && t11.shore === true && !t11.vbusy, t11);
  allErrs.push(...p.errs); await p.ctx.close();

  // T12-T15 ------------------------------------------------------------- sate / bakpia: owner gate
  const kedaiOpsi = p => p.evaluate(async () => { const n = sSnack.find(x => x && x.choice === 'snack'); return n.options.slice(); });
  // run the real kedai talk, pick answer `pilih`, return the options shown and the line she says after it
  const kedai = async (p, pilih) => { await p.evaluate(() => { const o = sObjects.find(x => x.id === 'snack'); P.x = o.x + o.w / 2; P.y = o.y + o.h + 6; P.dir = 'up'; interact(); });
    let opsi = null, ucap = null;
    for (let i = 0; i < 40 && await p.evaluate(() => S.active); i++) { const ch = await p.$$('#sChoices button'); if (ch.length) { opsi = await p.$$eval('#sChoices button', b => b.map(x => x.textContent)); await ch[pilih].click(); await p.waitForTimeout(400); ucap = await p.evaluate(() => S.full); } else await p.evaluate(() => sAdvance()); await p.waitForTimeout(60); }
    await p.waitForTimeout(500); return { opsi, ucap, ...(await st(p)) }; };
  const jogja = async p => { await p.evaluate(async () => { await jAssets; jData.met = true; jEnter(); }); await p.waitForTimeout(300); };
  const angkringan = async (p, pilih) => { await p.evaluate(() => { const o = jObjects.find(x => x.id === 'snack'); P.x = o.x + o.w / 2; P.y = o.y + o.h + 6; P.dir = 'up'; interact(); });
    let opsi = null;
    for (let i = 0; i < 40 && await p.evaluate(() => J.active); i++) { const ch = await p.$$('#jChoices button'); if (ch.length) { opsi = await p.$$eval('#jChoices button', b => b.map(x => x.textContent)); await ch[pilih].click(); } else await p.evaluate(() => jAdvance()); await p.waitForTimeout(60); }
    await p.waitForTimeout(500); return { opsi, jajan: await p.evaluate(() => jData.snack), ...(await st(p)) }; };
  const LAMA_S = ['Kelapa muda berdua', 'Es jeruk dan camilan', 'Teh hangat, santai dulu'], LAMA_J = ['Sate dan teh hangat', 'Gorengan dan es teh', 'Nasi kucing, biar sekalian makan'];
  p = await page(browser, srv); await pantai(p);
  const t12 = { s: await kedai(p, 0) }; await press(p, 'selesai'); await jogja(p); t12.j = await angkringan(p, 0);
  ok('T12 owner gate closed (default, review mode, all art present): kedai and angkringan keep exactly their three old answers; no sate / bakpia scene',
    JSON.stringify(t12.s.opsi) === JSON.stringify(LAMA_S) && JSON.stringify(t12.j.opsi) === JSON.stringify(LAMA_J) && !t12.j.za && t12.j.card && t12.j.jajan, { s: t12.s.opsi, j: t12.j.opsi, jza: t12.j.za });
  allErrs.push(...p.errs); await p.ctx.close();

  p = await page(browser, srv, { q: 't1baru=1' }); await pantai(p);
  const t13 = { buka: await kedai(p, 3) };
  t13.r1 = await press(p, 'suap'); t13.r2 = await press(p, 'suap'); t13.r3 = await press(p, 'suap'); t13.hati = await p.evaluate(() => ZAdegan.stats.hati || 0);
  t13.akhir = await press(p, 'selesai');
  // cancel + repeat: second visit, Esc during the first bite
  t13.lagi = await kedai(p, 3); await p.click('#lChoices button[data-act="suap"]'); await p.waitForTimeout(150);
  t13.sibuk = await p.evaluate(() => ZAdegan.api.sibuk); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  t13.batal = await st(p); t13.vbusy = await p.evaluate(() => vBusy()); t13.jajan = await p.evaluate(() => sData.snack);
  ok('T13 sate (#166) in preview: 4th kedai answer, her own line, sabang-makan scene (real art), 3 bites then only "Udah dulu"; a second visit starts at 0; Esc mid-bite closes cleanly',
    t13.buka.opsi.length === 4 && JSON.stringify(t13.buka.opsi.slice(0, 3)) === JSON.stringify(LAMA_S) && /sate/i.test(t13.buka.ucap) && t13.buka.za && t13.buka.id === 'sabang-makan' && t13.buka.imgs === 1 && /SATE/.test(t13.buka.title) &&
    JSON.stringify(t13.buka.btn) === '["suap","selesai"]' && /^popup\/sabang-makan\/casual\//.test(t13.r1.src) && JSON.stringify(t13.r2.btn) === '["suap","selesai"]' && JSON.stringify(t13.r3.btn) === '["selesai"]' && t13.hati >= 1 &&
    !t13.akhir.za && !t13.akhir.card && t13.lagi.za && JSON.stringify(t13.lagi.btn) === '["suap","selesai"]' && t13.sibuk && !t13.batal.za && !t13.vbusy && t13.jajan, t13);
  await jogja(p); const t14 = { lama: await angkringan(p, 0) }; await tutupKartu(p); t14.bakpia = await angkringan(p, 3);
  t14.r1 = await press(p, 'gigit'); t14.r2 = await press(p, 'gigit'); t14.r3 = await press(p, 'gigit'); t14.akhir = await press(p, 'selesai');
  ok('T14 bakpia (#167) in preview: angkringan keeps its three answers + bakpia as 4th; old answer -> old "Istirahat di Jogja" card (no popup); bakpia -> jogja-bakpia/original, 3 bites, close',
    JSON.stringify(t14.lama.opsi) === JSON.stringify([...LAMA_J, 'Bakpia, buat ngemil sambil jalan']) && !t14.lama.za && t14.lama.card && t14.lama.jajan && !t14.bakpia.card &&
    t14.bakpia.za && t14.bakpia.id === 'jogja-bakpia' && t14.bakpia.outfit === 'original' && /^popup\/jogja-bakpia\/original\//.test(t14.r1.src) && JSON.stringify(t14.r2.btn) === '["gigit","selesai"]' && JSON.stringify(t14.r3.btn) === '["selesai"]' && !t14.akhir.za, t14);
  allErrs.push(...p.errs); await p.ctx.close();

  p = await page(browser, srv); await pantai(p);
  await p.evaluate(() => { ADEGAN.pilihanBaru['sabang-makan'] = true; });
  const t15 = { review: (await kedai(p, 3)).id }; await press(p, 'selesai'); allErrs.push(...p.errs); await p.ctx.close();
  p = await page(browser, srv, { seni: null, q: 't1baru=1' }); await pantai(p);
  await p.evaluate(() => { ADEGAN.pilihanBaru['sabang-makan'] = true; ADEGAN.pilihanBaru['jogja-bakpia'] = true; });
  t15.pemain = (await kedai(p, 0)).opsi; await tutupKartu(p); await jogja(p); t15.pemainJ = (await angkringan(p, 0)).opsi;
  ok('T15 owner switch on -> the sate choice opens its scene in review; players never get the 4th answer while the art is not approved',
    t15.review === 'sabang-makan' && JSON.stringify(t15.pemain) === JSON.stringify(LAMA_S) && JSON.stringify(t15.pemainJ) === JSON.stringify(LAMA_J), t15);
  allErrs.push(...p.errs); await p.ctx.close();

  ok('T7 no page errors / 404s', allErrs.length === 0, allErrs.slice(0, 5));
  await browser.close();
  fs.writeFileSync(OUT + 'hasil.json', JSON.stringify(results, null, 1));
  console.log(results.filter(r => r.pass).length + '/' + results.length + ' PASS');
  process.exit(results.every(r => r.pass) ? 0 : 1);
})();
