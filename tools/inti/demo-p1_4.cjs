#!/usr/bin/env node
// P1.4 PoC demo recording (desktop 1280x720, Playwright Chromium, real game page). Not a test: a walkthrough video.
//   node tools/inti/demo-p1_4.cjs     -> docs/p1_4/video/p1_4-poc.mp4  + docs/p1_4/bukti/kontak-p1_4.jpg (contact sheet)
//   default ?seni=sementara: an ENGINE walkthrough, stand-ins marked "ART SEMENTARA · uji internal" (players never see them).
//   SENI=review node tools/inti/demo-p1_4.cjs  records the same flow with the Codex frames under review (visual review).
// Flow: bag in the bedroom -> Mixue: pick up a paid order -> door "bawa pulang" -> home -> bag shows the Mixue items with
// source -> drink the L milk tea a few sips (popup) -> "Simpan dulu" (40 %) -> gift -> lipstick -> cat treat -> put things
// on the tea table -> cone (jilat) -> sundae (sendok).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), VID = path.join(ROOT, 'docs/p1_4/video/'), OUT = path.join(ROOT, 'docs/p1_4/bukti/');
fs.mkdirSync(VID + 'tmp', { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
const frames = (p, n = 2) => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const idle = p => p.waitForFunction(() => !ZPopup.api || !ZPopup.api.sibuk, null, { timeout: 8000 });
const shots = [];
const snap = async (p, label) => { const f = VID + 'tmp/k' + String(shots.length).padStart(2, '0') + '.jpg'; await p.screenshot({ path: f, quality: 80 }); shots.push([f, label]); };

(async () => {
  const srv = await serve(ROOT), browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: VID + 'tmp', size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  // SENI=review: record a Codex delivery under review in the game
  await p.goto(srv.url + 'index.html?seni=' + (process.env.SENI || 'sementara')); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof ZTasUI === 'object' && typeof ZMixueToko === 'object' && ZV2.manifest && typeof chooseTravel === 'function', null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  const travel = async to => { await p.evaluate(to => { if (typeof vEnd === 'function') vEnd(); openTravelMenu(); chooseTravel(to); }, to); await p.waitForFunction(to => currentMap === to && !travelBusy, to, { timeout: 20000 }); await p.waitForTimeout(700); };
  const talk = async () => { while (await p.evaluate(() => !!dialog)) { await p.waitForTimeout(700); await p.keyboard.press('KeyE'); await frames(p, 2); } };
  const bag = async (cat, uidFn, arg) => {
    await p.click('#tasBtn'); await p.waitForTimeout(600);
    if (cat) { await p.evaluate(c => ZTasUI.el.querySelector('.tasCats [data-cat="' + c + '"]')?.click(), cat); await p.waitForTimeout(500); }
    if (uidFn) { const u = await p.evaluate(uidFn, arg); await p.evaluate(u => ZTasUI.el.querySelector('.tasItem[data-uid="' + u + '"]')?.click(), u); await p.waitForTimeout(800); }
  };
  const act = async id => { await p.evaluate(id => ZTasUI.el.querySelector('.tasActs [data-act="' + id + '"]').click(), id); await p.waitForTimeout(500); };
  const popAct = async (id, wait = 1800) => { await idle(p); await p.waitForFunction(id => !ZPopup.isOpen || ZPopup.el.querySelector(id ? '[data-act="' + id + '"]' : '.zpActs .primary'), id, { timeout: 5000 }).catch(async e => { console.log('DBG', id, JSON.stringify(await p.evaluate(() => ({ id: ZPopup.id, open: ZPopup.isOpen, html: ZPopup.el.querySelector('.zpActs')?.outerHTML, k: ZKonsumsi.isOpen, it: ZKonsumsi.item && [ZKonsumsi.item.type, ZKonsumsi.item.level] })))); throw e; }); if (!(await p.evaluate(() => ZPopup.isOpen))) return; await p.evaluate(id => ZPopup.el.querySelector(id ? '[data-act="' + id + '"]' : '.zpActs .primary').click(), id); await p.waitForTimeout(wait); await idle(p); await p.waitForTimeout(300); };
  const closeBag = () => p.evaluate(() => ZTasUI.tutup ? ZTasUI.tutup() : document.querySelector('#tasPanel .tasClose')?.click());

  // 1. bedroom: the bag
  await bag(); await snap(p, '1 Tas — semua barang'); await p.waitForTimeout(900);
  await p.evaluate(() => ZTasUI.el.querySelector('.tasCats [data-cat="hadiah"]')?.click()); await p.waitForTimeout(900); await closeBag(); await p.waitForTimeout(500);

  // 2. Mixue: a paid order is ready -> pick up -> door -> take it home
  await travel('mixue');
  await p.evaluate(() => { const st = ZMixue.state, S = ZMixuePesan;
    st.pending = [{ product: S.byId['brown-sugar-pearl'], size: 'L', toppings: [], level: 1, price: 0 }, { product: S.byId['king-cone'], size: 'M', toppings: [], level: 1 }, { product: S.byId['oreo-sundae'], size: 'M', toppings: [], level: 1 }];
    st.stage = 'ready'; st.ticket = 7; const s = ZLok.defs.mixue.spots.find(s => s.id === 'ambil'); P.x = s.x; P.y = s.y + 60; P.dir = 'up'; s.act(); });
  await talk(); await p.waitForTimeout(500); await snap(p, '2 Mixue — pesanan dibawa');
  for (const [x, y] of [[700, 700], [768, 900]]) { await p.evaluate(([x, y]) => { P.x = x; P.y = y; P.dir = 'down'; }, [x, y]); await p.waitForTimeout(600); }
  await p.evaluate(() => ZLok.defs.mixue.spots.find(s => s.id === 'pintu').act()); await talk();
  await p.waitForFunction(() => travelMenuOpen, null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(() => chooseTravel('room')); await p.waitForFunction(() => currentMap === 'room' && !travelBusy, null, { timeout: 20000 }); await p.waitForTimeout(900);

  // 3. home: the milk tea is in the bag with its source -> drink 3 sips -> put away at 40 %
  const tea = () => ZTas.tas(i => i.type === 'mixue.brown-sugar-pearl')[0].uid;
  await bag('minuman', tea); await snap(p, '3 Di rumah — Brown Sugar Pearl L dari Mixue · A-07');
  await act('minum'); await p.waitForTimeout(700);
  for (let k = 0; k < 3; k++) { await popAct(null, k === 1 ? 900 : 1600); if (k === 1) { await snap(p, '4 Popup minum (sedotan)'); await idle(p); } }
  await popAct('taruh', 500);
  await bag('minuman', tea); await snap(p, '5 Tersimpan — sisa 40 persen'); await p.waitForTimeout(800); await closeBag(); await p.waitForTimeout(400);

  // 4. gift, lipstick, cat
  await bag('hadiah', () => ZTas.tas(i => i.type === 'hadiah.kado-kecil')[0].uid); await act('buka'); await p.waitForTimeout(500);
  await p.evaluate(() => ZPopup.el.querySelector('[data-act="buka"]').click()); await p.waitForTimeout(1600); await snap(p, '6 Kado dibuka → jepit pita'); await idle(p); await p.waitForTimeout(600); await popAct(null, 400);
  await p.evaluate(() => { M.done.lip = false; mSave(); });
  await bag('makeup', () => ZTas.tas(i => i.type === 'makeup.lipstik')[0].uid); await act('pakai'); await p.waitForTimeout(500);
  await p.evaluate(() => ZPopup.el.querySelector('[data-act="oles"]').click()); await p.waitForTimeout(1000); await snap(p, '7 Lipstik dipakai'); await idle(p); await p.waitForTimeout(500); await p.evaluate(() => ZPopup.tutup()); await p.waitForTimeout(400);
  await p.evaluate(() => { P.x = 948; P.y = 640; P.dir = 'up'; }); await p.waitForTimeout(500);
  await bag('alat', () => ZTas.tas(i => i.type === 'alat.camilan-oyen')[0].uid); await act('berikan'); await p.waitForTimeout(500);
  await p.evaluate(() => ZPopup.el.querySelector('[data-act="kasih"]').click()); await p.waitForTimeout(1300); await snap(p, '8 Camilan untuk Oyen'); await idle(p); await p.waitForTimeout(500); await p.evaluate(() => ZPopup.tutup()); await p.waitForTimeout(400);

  // 5. placement on the tea table
  await p.evaluate(() => { P.x = 1030; P.y = 830; P.dir = 'up'; }); await p.waitForTimeout(500);
  for (const t of ['kenangan.polaroid', 'bunga.buket-mawar', 'mixue.brown-sugar-pearl']) {
    await bag('semua', t => ZTas.tas(i => i.type === t)[0].uid, t).catch(() => {});
    await p.evaluate(t => { const i = ZTas.tas(i => i.type === t)[0]; const b = ZTasUI.el.querySelector('.tasItem[data-uid="' + i.uid + '"]'); b && b.click(); }, t); await p.waitForTimeout(500);
    await act('letakkan').catch(() => {}); await closeBag(); await p.waitForTimeout(500);
  }
  await p.waitForTimeout(600); await snap(p, '9 Diletakkan di meja teh');

  // 6. cone and sundae
  for (const [type, verb, n] of [['mixue.king-cone', 'makan', 4], ['mixue.oreo-sundae', 'makan', 2]]) {
    await bag('makanan', t => ZTas.tas(i => i.type === t)[0].uid, type).catch(() => {});
    await p.evaluate(t => { const i = ZTas.tas(i => i.type === t)[0]; ZTasUI.el.querySelector('.tasItem[data-uid="' + i.uid + '"]')?.click(); }, type); await p.waitForTimeout(500);
    await act(verb); await p.waitForTimeout(600);
    for (let k = 0; k < n && await p.evaluate(() => ZKonsumsi.isOpen); k++) { await popAct(null, k === 1 ? 800 : 1500); if (k === 1) { await snap(p, type.includes('cone') ? '10 Es krim cone (jilat)' : '11 Sundae (sendok)'); await idle(p); } }
    if (await p.evaluate(() => ZKonsumsi.isOpen)) { await idle(p); await popAct(await p.evaluate(() => ZPopup.el.querySelector('[data-act="taruh"]') ? 'taruh' : null), 400); }
    await p.waitForTimeout(500);
  }
  await p.waitForTimeout(800);
  const fin = await p.evaluate(() => ({ cek: ZTas.cek(), meja: ZTempat.isi('meja-teh', 'room').map(i => ZItem.nama(i)), n: ZTas.jumlah }));
  const vpath = await p.video().path(); await ctx.close(); await browser.close(); srv.close && srv.close();
  const mp4 = VID + 'p1_4-poc.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', vpath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'veryfast', '-movflags', '+faststart', mp4]);
  // contact sheet: 3 columns, labelled
  const cols = 3, list = shots.slice(0, 12);
  const args = ['-y', '-loglevel', 'error']; list.forEach(([f]) => args.push('-i', f));
  const lab = list.map(([, l], k) => `[${k}:v]scale=640:360,drawbox=y=0:w=iw:h=34:color=0x2b2018@0.72:t=fill,drawtext=text='${l.replace(/'/g, '').replace(/:/g, '\\:')}':x=12:y=8:fontsize=19:fontcolor=0xfff4e6[v${k}]`).join(';');
  const rows = Math.ceil(list.length / cols); const pad = rows * cols - list.length;
  let g = lab; const ins = list.map((_, k) => `[v${k}]`);
  for (let k = 0; k < pad; k++) { g += `;color=c=0xf6eadb:s=640x360:d=1[e${k}]`; ins.push(`[e${k}]`); }
  const layout = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) layout.push(`${c * 640}_${r * 360}`);
  g += `;${ins.join('')}xstack=inputs=${ins.length}:layout=${layout.join('|')}[o]`;
  execFileSync('ffmpeg', [...args, '-filter_complex', g, '-map', '[o]', '-frames:v', '1', '-q:v', '4', OUT + 'kontak-p1_4.jpg']);
  fs.rmSync(VID + 'tmp', { recursive: true, force: true });
  console.log(JSON.stringify({ mp4: path.relative(ROOT, mp4), bytes: fs.statSync(mp4).size, shots: list.length, fin, errs }));
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
