/* P1 dialogue-portrait checks. Runs the isolated preview and the real game in Chromium.
 *   node tools/p1/test-p1-dialog.cjs [outdir=docs/bedroom-v2/p1/bukti]
 * Viewports are emulated (desktop 1280x720, phone landscape 800x360, phone portrait 390x844);
 * this is not a test on a physical phone. The "test card" images are generated here at run
 * time to check the art path (framing, no label); they are not portrait art and are not saved
 * as assets.
 */
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs');
const { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '../../docs/bedroom-v2/p1/bukti'));
const VIEWS = [
  ['desktop', { viewport: { width: 1280, height: 720 } }, false],
  ['landscape', { viewport: { width: 800, height: 360 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, true],
  ['portrait', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, true],
];
const APPROVED = ['netral', 'senang', 'malu', 'fokus', 'capek', 'sedih', 'kaget'];   // all seven, owner 2026-12-05 (P1 frozen)
const results = [];
const ok = (view, name, pass, info) => { results.push({ view, name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + view + ' · ' + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };

// geometry of the box in page pixels
const GEO = () => {
  const R = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const vis = id => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none' ? R('#' + id) : null; };
  const box = R('#zDialog'), port = R('#zDialog .zdPort'), text = R('#zDialog .zdText'), head = R('#zDialog .zdHead'), next = R('#zDialog .zdNext');
  const hit = (a, b) => !!(a && b && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t);
  const layers = document.querySelectorAll('#zDialog .zdLayer').length;
  const nextVis = getComputedStyle(document.querySelector('#zDialog .zdNext')).visibility !== 'hidden' && !!document.querySelector('#zDialog .zdNext').textContent;
  const font = parseFloat(getComputedStyle(document.querySelector('#zDialog .zdText')).fontSize);
  return { box, port, text, head, next, layers, nextVis, font, name: document.querySelector('#zDialog .zdName').textContent,
    vw: innerWidth, vh: innerHeight, overJoy: hit(box, vis('joystickZone')), overA: hit(box, vis('mobileActions')),
    portOverText: hit(port, text), temp: document.querySelector('#zDialog .zdPort').dataset.temp, who: document.querySelector('#zDialog .zdPort').dataset.who };
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), browser = await chromium.launch();
  for (const [view, opt, touch] of VIEWS) {
    const p = await browser.newPage(opt), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    const shot = n => p.screenshot({ path: path.join(OUT, `${view}-${n}.png`) });

    // ---------------------------------------------------------------- isolated preview
    // crest mode first: the placeholder path (and the per-line expression labels) stay tested
    await p.goto(srv.url + 'tools/p1/dialog-preview.html?idle&crest' + (touch ? '&touch' : ''));
    await p.waitForFunction(() => typeof P1 === 'object');
    await p.evaluate(() => P1.start());
    await p.waitForTimeout(120);
    const g0 = await p.evaluate(GEO);
    ok(view, 'layout: potret kiri, nama di atas, teks di kanan',
      g0.port && g0.port.r <= g0.text.l + 0.5 && g0.head.b <= g0.text.t + 4 && g0.head.l >= g0.port.r - 4 && !g0.portOverText && g0.name === 'Zila',
      { port: g0.port, text: g0.text, head: g0.head });
    ok(view, 'kotak di bawah, di dalam layar, tidak menutupi joystick / tombol A',
      g0.box.t > g0.vh * .45 && g0.box.b <= g0.vh && g0.box.l >= 0 && g0.box.r <= g0.vw && !g0.overJoy && !g0.overA, { box: g0.box, overJoy: g0.overJoy, overA: g0.overA });
    ok(view, 'ukuran potret responsif (desktop 96 px, HP 64 px) dan teks ≥ 14 px',
      Math.round(g0.port.w) === (view === 'desktop' ? 96 : 64) && g0.font >= 14, { port: g0.port.w, font: g0.font });
    ok(view, 'placeholder crest ditandai sementara (data-temp)', g0.temp === '1');

    // typewriter timing (46 cps) and continue indicator
    const tw = await p.evaluate(async () => {
      const t0 = performance.now(), sh = () => document.querySelector('#zDialog .zdShown').textContent.length;
      ZDialog.say({ speaker: 'Zila', expr: 'netral', text: 'Ini baris yang cukup panjang buat ngetes kecepatan mesin tik di kotak dialog.' });
      const nextAt = () => getComputedStyle(document.querySelector('#zDialog .zdNext')).visibility;
      await new Promise(r => setTimeout(r, 400)); const a = sh(), vA = nextAt(), dt = (performance.now() - t0) / 1000;
      await new Promise(r => setTimeout(r, 1700)); const b = sh(), vB = nextAt(), len = document.querySelector('#zDialog .zdShown').textContent.length + document.querySelector('#zDialog .zdRest').textContent.length;
      return { a, cps: a / dt, b, len, vA, vB, typing: ZDialog.typing };
    });
    ok(view, 'mesin tik ±46 karakter/detik, ▼ muncul setelah baris selesai',
      tw.cps > 30 && tw.cps < 60 && tw.b === tw.len && tw.vA === 'hidden' && tw.vB === 'visible' && !tw.typing, tw);

    // full conversation: tap completes, then continues; portrait follows each line's expr / speaker
    await p.evaluate(() => P1.start());
    const seq = [];
    const demo = await p.evaluate(() => ZILA_LINES.p1Demo.map(l => ({ speaker: l.speaker || null, expr: l.expr || 'netral' })));
    let spk = 'zila', rectJump = 0, first = null;
    for (let k = 0; k < demo.length; k++) {
      await p.waitForTimeout(60);
      const s = await p.evaluate(() => ({ i: P1.i, expr: ZDialog.expr, spk: ZDialog.speakerId, typing: ZDialog.typing, name: document.querySelector('#zDialog .zdName').textContent, port: document.querySelector('#zDialog .zdPort').getBoundingClientRect().toJSON(), lbl: document.querySelector('#zDialog .zdLayer:last-child .expr')?.textContent }));
      if (demo[k].speaker) spk = demo[k].speaker.toLowerCase();
      if (!first) first = s.port; else rectJump = Math.max(rectJump, Math.abs(s.port.x - first.x), Math.abs(s.port.y - first.y), Math.abs(s.port.width - first.width));
      seq.push({ k, want: spk + '/' + demo[k].expr, got: (s.spk || '').toLowerCase() + '/' + s.expr, lbl: s.lbl, typing: s.typing, i: s.i });
      if (k === 2 && touch) await shot('2-febri');
      if (k === 3) await shot('2-ganti-ekspresi');
      await p.evaluate(() => ZDialog.tap());                 // 1st tap: finish the line
      const mid = await p.evaluate(() => ({ typing: ZDialog.typing, i: P1.i }));
      seq[k].tap1 = !mid.typing && mid.i === k;
      await p.evaluate(() => ZDialog.tap());                 // 2nd tap: next line
    }
    const done = await p.evaluate(() => ({ open: ZDialog.open, convo: P1.convo }));
    ok(view, 'percakapan 9 baris: ekspresi & pembicara sesuai data di tiap baris',
      seq.every(x => x.want === x.got && x.lbl === x.want.split('/')[1]), seq.filter(x => x.want !== x.got || x.lbl !== x.want.split('/')[1]));
    ok(view, 'ketuk pertama menyelesaikan baris, ketuk kedua lanjut; selesai menutup kotak', seq.every(x => x.tap1) && !done.open && done.convo === null);
    ok(view, 'bingkai potret tidak bergeser saat ganti ekspresi / pembicara', rectJump < 1, { rectJump });

    // cross-fade between expressions of the same speaker; instant swap for a new speaker
    const xf = await p.evaluate(async () => {
      ZDialog.say({ speaker: 'Zila', expr: 'netral', text: 'Satu.' }); await new Promise(r => setTimeout(r, 300));
      ZDialog.say({ speaker: 'Zila', expr: 'kaget', text: 'Dua.' });
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const L = [...document.querySelectorAll('#zDialog .zdLayer')];
      const during = L.length, opNew = +getComputedStyle(L[L.length - 1]).opacity;
      await new Promise(r => setTimeout(r, 300));
      const after = document.querySelectorAll('#zDialog .zdLayer').length;
      ZDialog.say({ speaker: 'Febri', text: 'Tiga.' });
      const swap = document.querySelectorAll('#zDialog .zdLayer').length;
      return { during, opNew, after, swap, febriExpr: ZDialog.expr, who: document.querySelector('#zDialog .zdPort').dataset.who };
    });
    ok(view, 'ganti ekspresi = cross-fade (2 lapis sebentar, lalu 1); ganti pembicara = langsung', xf.during === 2 && xf.opNew < 1 && xf.after === 1 && xf.swap === 1, xf);
    ok(view, 'Febri: data dipakai ulang, default netral, crest (tanpa wajah karangan)', xf.febriExpr === 'netral' && xf.who === 'febri' &&
      await p.evaluate(() => !document.querySelector('#zDialog .zdPort img')));

    // defaults: plain string = netral; unknown expr = netral; same text + new expr keeps typing state
    const df = await p.evaluate(async () => {
      ZDialog.hide(); await new Promise(r => setTimeout(r, 200));
      ZDialog.say({ speaker: 'Zila', expr: 'kaget', text: 'Eh.' });
      ZDialog.say('Baris polos.'); const a = ZDialog.expr, aSpk = ZDialog.speakerId;
      ZDialog.say({ speaker: 'Zila', expr: 'ngantuk', text: 'X' }); const b = ZDialog.expr;
      ZDialog.say({ speaker: 'Zila', expr: 'netral', text: 'Teks yang sama tetap jalan.' }); await new Promise(r => setTimeout(r, 150));
      const n1 = document.querySelector('#zDialog .zdShown').textContent.length;
      ZDialog.say({ speaker: 'Zila', expr: 'senang', text: 'Teks yang sama tetap jalan.' });
      const n2 = document.querySelector('#zDialog .zdShown').textContent.length;
      return { a, aSpk, b, n1, n2, c: ZDialog.expr };
    });
    ok(view, 'default netral (string polos = pembicara sama, ekspresi netral; ekspresi tak dikenal); ganti ekspresi di baris sama tidak mengulang ketikan', df.a === 'netral' && df.aSpk === 'Zila' && df.b === 'netral' && df.n2 >= df.n1 && df.n1 > 0 && df.c === 'senang', df);

    // bark: smaller portrait, no continue, fades
    const bk = await p.evaluate(async () => {
      ZDialog.bark({ speaker: 'Zila', expr: 'capek', text: 'Hmm.. anget.', ms: 700 }); await new Promise(r => setTimeout(r, 150));
      const w = document.querySelector('#zDialog .zdPort').getBoundingClientRect().width, nx = document.querySelector('#zDialog .zdNext').textContent;
      await new Promise(r => setTimeout(r, 900)); return { w, nx, open: ZDialog.open, expr: 'capek' };
    });
    ok(view, 'bark: potret kecil, tanpa ▼, hilang sendiri', bk.w < g0.port.w && bk.nx === '' && !bk.open, bk);

    // art path: approved art fills the frame, bottom-aligned, no expression label
    const art = await p.evaluate(async () => {
      const card = (e) => { const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d');
        g.fillStyle = '#9aa'; g.fillRect(40, 40, 112, 152); g.fillStyle = '#000'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center';
        g.fillText('UJI', 96, 90); g.font = '16px sans-serif'; g.fillText(e, 96, 116); return c.toDataURL(); };
      ZDialog.EXPRS.forEach(e => { ZUI.PORTRAITS.zila[e] = card(e); });
      ZDialog.hide(); await new Promise(r => setTimeout(r, 200));
      ZDialog.say({ speaker: 'Zila', expr: 'senang', text: 'Uji bingkai art.' }); await new Promise(r => setTimeout(r, 250));
      const fr = document.querySelector('#zDialog .zdPort').getBoundingClientRect(), im = document.querySelector('#zDialog .zdPort img');
      const ir = im && im.getBoundingClientRect();
      const out = { img: !!im, label: !!document.querySelector('#zDialog .zdPort .expr'), temp: document.querySelector('#zDialog .zdPort').dataset.temp,
        fill: ir ? Math.round(ir.width) + 'x' + Math.round(ir.height) + ' / ' + Math.round(fr.width - 4) : null, srcExpr: im && im.src === ZUI.PORTRAITS.zila.senang };
      return out;
    });
    await shot('3-uji-bingkai-art');
    ok(view, 'jalur art: gambar mengisi bingkai, tanpa label, tidak ditandai sementara', art.img && !art.label && !art.temp && art.srcExpr, art);
    await p.evaluate(() => { ZDialog.EXPRS.forEach(e => { delete ZUI.PORTRAITS.zila[e]; }); ZDialog.hide(); });

    // reduced motion: no cross-fade
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const rm = await p.evaluate(async () => {
      ZDialog.say({ speaker: 'Zila', expr: 'netral', text: 'A' }); await new Promise(r => setTimeout(r, 50));
      ZDialog.say({ speaker: 'Zila', expr: 'sedih', text: 'B' });
      return { layers: document.querySelectorAll('#zDialog .zdLayer').length, full: !ZDialog.typing };
    });
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    ok(view, 'prefers-reduced-motion: ganti wajah tanpa animasi, teks langsung penuh', rm.layers === 1 && rm.full, rm);
    await p.evaluate(() => ZDialog.hide());

    // ---------------------------------------------------------------- approved art (Zila netral R2)
    const reqs = [];
    const onReq = r => { if (/portrait\/[a-z]+-192\.webp/.test(r.url())) reqs.push(r.url().split('/').pop()); };
    p.on('request', onReq);
    await p.goto(srv.url + 'tools/p1/dialog-preview.html?idle' + (touch ? '&touch' : ''));
    await p.waitForFunction(() => typeof P1 === 'object');
    const reg = await p.evaluate(() => ({ set: ZUI.PORTRAIT_SET.zila.exprs.slice(), url: ZUI.PORTRAITS.zila.netral }));
    ok(view, 'ZUI.PORTRAITS: tujuh ekspresi Zila terdaftar (netral B, PR #83, fokus/sedih R2 PR #85)', reg.set.join() === APPROVED.join() && /assets\/karakter\/zila\/portrait\/netral-192\.webp$/.test(reg.url), reg);
    await p.evaluate(() => P1.start());
    await p.waitForFunction(() => { const i = document.querySelector('#zDialog .zdPort img'); return i && i.complete && i.naturalWidth > 0; });
    const a0 = await p.evaluate(() => {
      const port = document.querySelector('#zDialog .zdPort'), im = port.querySelector('img'), fr = port.getBoundingClientRect(), ir = im.getBoundingClientRect();
      return { temp: port.dataset.temp, label: !!port.querySelector('.expr'), nat: im.naturalWidth, frame: Math.round(fr.width),
        img: [Math.round(ir.left - fr.left), Math.round(fr.bottom - ir.bottom), Math.round(ir.width), Math.round(ir.height)], src: im.src.split('/').pop() };
    });
    await p.waitForTimeout(300); await shot('5-potret-B');
    ok(view, 'potret B tampil di bingkai ' + (view === 'desktop' ? 96 : 64) + ' px, rata bawah, tanpa label, tidak ditandai sementara',
      a0.src === 'netral-192.webp' && a0.nat === 192 && !a0.temp && !a0.label && a0.frame === (view === 'desktop' ? 96 : 64) && a0.img[1] <= 3 && a0.img[2] >= a0.frame - 6, a0);
    // full conversation: every line's expression is applied; missing art falls back to netral art
    const demo2 = await p.evaluate(() => ZILA_LINES.p1Demo.map(l => ({ speaker: (l.speaker || '').toLowerCase(), expr: l.expr || 'netral' })));
    const seq2 = []; let spk2 = 'zila', jump2 = 0, f2 = null;
    for (let k = 0; k < demo2.length; k++) {
      await p.waitForTimeout(60);
      if (demo2[k].speaker) spk2 = demo2[k].speaker;
      const s = await p.evaluate(() => { const port = document.querySelector('#zDialog .zdPort'), L = port.lastElementChild, im = L && L.querySelector('img');
        return { expr: ZDialog.expr, who: port.dataset.who, pe: port.dataset.expr, fb: L && L.querySelector('.zuPortrait').dataset.fallback || '', img: im ? im.src.split('/').pop() : null, r: port.getBoundingClientRect().toJSON() }; });
      if (!f2) f2 = s.r; else jump2 = Math.max(jump2, Math.abs(s.r.x - f2.x), Math.abs(s.r.y - f2.y), Math.abs(s.r.width - f2.width));
      const own = APPROVED.includes(demo2[k].expr);
      const want = spk2 === 'zila' ? { img: (own ? demo2[k].expr : 'netral') + '-192.webp', fb: own ? '' : 'netral' } : { img: null, fb: '' };
      seq2.push({ k, want: spk2 + '/' + demo2[k].expr, got: s.who + '/' + s.pe, ok: s.who === spk2 && s.pe === demo2[k].expr && s.expr === demo2[k].expr && s.img === want.img && s.fb === want.fb, s: { img: s.img, fb: s.fb } });
      await p.evaluate(() => { ZDialog.tap(); ZDialog.tap(); });
    }
    ok(view, 'percakapan dengan art: ekspresi per baris benar; ekspresi belum ada = art netral (data-fallback), Febri = crest', seq2.every(x => x.ok), seq2.filter(x => !x.ok));
    ok(view, 'bingkai tetap saat ganti ekspresi dengan art', jump2 < 1, { jump2 });
    // real approved art: one dialogue, one line per expression, in the order a scene would use them
    const real = await p.evaluate(async (APPROVED) => {
      ZDialog.hide(); await new Promise(r => setTimeout(r, 200));
      const out = []; let f = null, jump = 0;
      for (const e of ['netral', 'senang', 'malu', 'fokus', 'capek', 'sedih', 'kaget', 'senang', 'netral']) {
        ZDialog.say({ speaker: 'Zila', expr: e, text: 'Baris ' + e + '.' });
        await new Promise(r => setTimeout(r, 320));
        const port = document.querySelector('#zDialog .zdPort'), L = port.lastElementChild, im = L.querySelector('img');
        if (im && !im.complete) await new Promise(r => { im.onload = im.onerror = r; });
        const r = port.getBoundingClientRect();
        if (!f) f = r; else jump = Math.max(jump, Math.abs(r.x - f.x), Math.abs(r.y - f.y), Math.abs(r.width - f.width), Math.abs(r.height - f.height));
        const own = APPROVED.includes(e);
        const src = im ? im.src.split('/').pop() : null;
        out.push({ e, src, nat: im ? im.naturalWidth : 0, fb: L.querySelector('.zuPortrait').dataset.fallback || '', layers: port.children.length,
          ok: src === (own ? e : 'netral') + '-192.webp' && im.naturalWidth === 192 && (L.querySelector('.zuPortrait').dataset.fallback || '') === (own ? '' : 'netral') && port.dataset.expr === e && !port.dataset.temp && port.children.length === 1 });
      }
      ZDialog.hide(); return { out, jump };
    }, APPROVED);
    ok(view, 'art asli: ketujuh ekspresi tampil per baris dengan gambarnya sendiri (192 px, tanpa fallback), 1 lapis sesudah cross-fade', real.out.every(x => x.ok), real.out.filter(x => !x.ok));
    ok(view, 'art asli: bingkai tidak bergeser saat ganti ekspresi', real.jump < 1, { jump: real.jump });
    for (const e of ['senang', 'malu', 'fokus', 'capek', 'sedih', 'kaget']) {      // evidence: approved art in the real dialog frame
      await p.evaluate(e => ZDialog.say({ speaker: 'Zila', expr: e, text: 'Ekspresi ' + e + '.' }), e);
      await p.waitForTimeout(400); await p.evaluate(() => ZDialog.complete()); await shot('8-ekspresi-' + e);
    }
    await p.evaluate(() => ZDialog.hide()); await p.waitForTimeout(200);
    // six more expressions: registered like Codex will deliver them (generated test cards, not art)
    const six = await p.evaluate(async () => {
      const card = e => { const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d');
        g.fillStyle = '#9aa'; g.fillRect(40, 40, 112, 152); g.fillStyle = '#000'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(e, 96, 100); return c.toDataURL(); };
      const keep = Object.assign({}, ZUI.PORTRAITS.zila), out = [];
      ['senang', 'malu', 'fokus', 'capek', 'sedih', 'kaget'].forEach(e => { ZUI.PORTRAITS.zila[e] = card(e); });
      ZDialog.hide(); await new Promise(r => setTimeout(r, 200));
      for (const e of ['netral', 'senang', 'malu', 'fokus', 'capek', 'sedih', 'kaget', 'netral']) {
        ZDialog.say({ speaker: 'Zila', expr: e, text: 'Uji ' + e + '.' });
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const L = [...document.querySelectorAll('#zDialog .zdLayer')], top = L[L.length - 1];
        const during = { n: L.length, op: +getComputedStyle(top).opacity };
        await new Promise(r => setTimeout(r, 260));
        const im = document.querySelector('#zDialog .zdLayer:last-child img');
        out.push({ e, during, after: document.querySelectorAll('#zDialog .zdLayer').length, own: im && im.src === ZUI.PORTRAITS.zila[e], fb: document.querySelector('#zDialog .zdLayer:last-child .zuPortrait').dataset.fallback || '' });
      }
      for (const k in ZUI.PORTRAITS.zila) if (!(k in keep)) delete ZUI.PORTRAITS.zila[k];
      Object.assign(ZUI.PORTRAITS.zila, keep);
      ZDialog.hide(); return out;
    });
    ok(view, '6 ekspresi tambahan: tiap baris memakai gambarnya sendiri, cross-fade 2 lapis lalu 1',
      six.every((x, i) => x.own && !x.fb && x.after === 1 && (i === 0 || (x.during.n === 2 && x.during.op < 1))), six);
    // art that fails to load: monogram crest, marked temporary, no page error, frame unchanged
    const br = await p.evaluate(async () => {
      const keep = ZUI.PORTRAITS.zila.netral; ZUI.PORTRAITS.zila.netral = keep.replace('netral-192', 'tidak-ada-192');
      ZDialog.say({ speaker: 'Febri', text: 'Ganti pembicara dulu.' });   // the frame keeps its face until the speaker / expr changes
      ZDialog.say({ speaker: 'Zila', expr: 'netral', text: 'Gambar gagal dimuat.' });
      await new Promise(r => setTimeout(r, 600));
      const port = document.querySelector('#zDialog .zdPort');
      const out = { temp: port.dataset.temp, mono: !!port.querySelector('.mono'), img: !!port.querySelector('img'), w: Math.round(port.getBoundingClientRect().width) };
      ZDialog.say({ speaker: 'Febri', text: 'Sekali lagi.' });
      ZDialog.say({ speaker: 'Zila', expr: 'netral', text: 'Tidak dicoba ulang.' }); await new Promise(r => setTimeout(r, 300));
      out.retry = !!document.querySelector('#zDialog .zdLayer:last-child img');
      ZUI.PORTRAITS.zila.netral = keep; ZDialog.hide(); return out;
    });
    await p.evaluate(async () => { ZDialog.say({ speaker: 'Zila', expr: 'netral', text: 'Kembali.' }); await new Promise(r => setTimeout(r, 300)); ZDialog.hide(); });
    ok(view, 'gambar gagal dimuat → crest monogram (data-temp), bingkai sama, URL rusak tidak dicoba ulang', br.temp === '1' && br.mono && !br.img && !br.retry && br.w === (view === 'desktop' ? 96 : 64), br);
    const perFile = APPROVED.map(e => [e, reqs.filter(u => u === e + '-192.webp').length]);
    ok(view, 'cache: tiap ekspresi diambil sekali untuk seluruh sesi', perFile.every(([, n]) => n === 1), { perFile, reqs });
    p.off('request', onReq);

    // ---------------------------------------------------------------- real game
    await p.goto(srv.url); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object' && typeof ZV2 !== 'undefined', null, { timeout: 20000 });
    await p.evaluate(() => ZV2.ready); await p.waitForTimeout(600);
    await p.evaluate(() => { for (const k in keys) keys[k] = false; P.pose = 'stand'; P.moving = false; Object.assign(P, { x: 720, y: 520 }); dialog = lines.cat; di = 0; });
    const gameSeq = [];
    for (let k = 0; k < 3; k++) {
      await p.waitForTimeout(200);
      gameSeq.push(await p.evaluate(() => ({ expr: ZDialog.expr, text: document.querySelector('#zDialog .zdShown').textContent + document.querySelector('#zDialog .zdRest').textContent })));
      if (k === 1) { await p.evaluate(() => ZDialog.complete()); await p.waitForTimeout(80); await shot('4-game-dialog'); }
      await p.evaluate(() => { if (ZDialog.typing) interact(); interact(); });
    }
    const gg = await p.evaluate(() => { dialog = ['Baris kedua.']; di = 0; return null; });
    await p.waitForTimeout(150);
    const g1 = await p.evaluate(GEO);
    ok(view, 'game: baris kucing memakai expr dari data (netral, senang, senang) dan teks benar',
      gameSeq.map(x => x.expr).join() === 'netral,senang,senang' && gameSeq[1].text === 'Kenapa, Oyen? Laper ya?', gameSeq);
    ok(view, 'game: kotak dialog di bawah, potret tidak menimpa teks, tidak menutupi kontrol', g1.box.t > g1.vh * .4 && !g1.portOverText && !g1.overJoy && !g1.overA, { box: g1.box, overJoy: g1.overJoy, overA: g1.overA });
    const canvasStr = await p.evaluate(() => String(lines.bed[0]) + ' | ' + `${lines.mirror[0]}`);
    ok(view, 'baris objek tetap terbaca sebagai teks di jalur lama (String())', canvasStr === 'Hmm.. kok ga ngantuk ya. | Hehe, lumayan lah hari ini.', canvasStr);
    await p.evaluate(() => { dialog = null; di = 0; });
    await p.waitForTimeout(250);
    await p.evaluate(() => ZR.sayLine('Hmm.. anget.', 1500, 'senang')); await p.waitForTimeout(300);
    const gb = await p.evaluate(() => ({ kind: ZDialog.kind, expr: ZDialog.expr }));
    ok(view, 'game: bark dari ZR.sayLine memakai ekspresi yang diminta', gb.kind === 'bark' && gb.expr === 'senang', gb);
    await p.waitForTimeout(200);
    const gArt = await p.evaluate(() => { const i = document.querySelector('#zDialog .zdPort img'); return { src: i ? i.src.split('/').pop() : null, temp: document.querySelector('#zDialog .zdPort').dataset.temp,
      head: (document.querySelector('#zuSheet .zuHead .zuPortrait img') || {}).src || null }; });
    ok(view, 'game: bark senang memakai art senang; kepala lembar aktivitas tetap potret B (netral)', gArt.src === 'senang-192.webp' && !gArt.temp && /netral-192\.webp$/.test(gArt.head || ''), gArt);
    await shot('6-game-potret-B');
    if (await p.evaluate(() => typeof ZDesk !== 'undefined')) {          // sheet head crest with the art (round crop)
      await p.evaluate(() => { ZDialog.hide(); ZDesk.open(); }); await p.waitForTimeout(450); await shot('7-lembar-potret-B');
      await p.evaluate(() => document.getElementById('zuClose').click()); await p.waitForTimeout(200);
    }
    ok(view, 'tanpa error halaman', errs.length === 0, errs);
    await p.close();
  }
  await browser.close(); srv.close();
  const fail = results.filter(r => !r.pass).length;
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ passed: results.length - fail, failed: fail, results }, null, 1));
  console.log(`\n${results.length - fail}/${results.length} lolos`);
  process.exit(fail ? 1 : 0);
})();
