#!/usr/bin/env node
// S7 ZILA-PC integration test: every original function still reachable through the new desktop,
// readability and touch targets on phones, rollback (?pc=og), no JS errors. Screenshots for review.
//   node tools/s7/test-zila-pc.cjs [outdir]
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs');
const { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '../../docs/bedroom-v2/s7/bukti'));
const VIEWS = [
  ['desktop', { viewport: { width: 1280, height: 800 } }],
  ['ponsel', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }],
  ['ponsel-kecil', { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }],
  ['landscape', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }],
];
const res = []; const ok = (v, n, pass, info) => { res.push({ view: v, name: n, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + v + ' · ' + n + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), browser = await chromium.launch();
  for (const [view, opt] of VIEWS) {
    const ctx = await browser.newContext(opt), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof ZPC !== 'undefined' && typeof openLaptop === 'function', null, { timeout: 20000 });
    const open = async () => { await p.evaluate(() => { closeLaptop(); openLaptop(); }); await p.waitForTimeout(1000); };
    await open();
    const shot = n => p.screenshot({ path: path.join(OUT, `${view}-${n}.jpg`), type: 'jpeg', quality: 80 });
    const base = await p.evaluate(() => {
      const r = e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom }; };
      const desk = document.querySelector('.zdesk'), icons = [...document.querySelectorAll('.zpcIcon')];
      return {
        skinned: ZPC.skinned, desk: r(desk),
        icons: icons.map(b => ({ app: b.dataset.app, label: b.querySelector('span').textContent, box: r(b), img: r(b.querySelector('img')), loaded: b.querySelector('img').complete && b.querySelector('img').naturalWidth === 128,
          font: parseFloat(getComputedStyle(b.querySelector('span')).fontSize), vis: getComputedStyle(b).visibility !== 'hidden' && b.offsetParent !== null })),
        originals: [...document.querySelectorAll('#zilaLaptop .zapp')].map(b => b.getAttribute('onclick') || b.id),
        oldGrid: getComputedStyle(document.querySelector('.zicons')).display,
        wall: document.querySelector('.zwall').style.backgroundImage, tod: ZR.partOfDay(),
        close: r(document.querySelector('.zclose')), boot: document.querySelector('.zpcBoot').hidden,
        hscroll: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });
    ok(view, 'skin S7 aktif; grid lama disembunyikan', base.skinned && base.oldGrid === 'none', base.oldGrid);
    ok(view, '6 ikon: Surat, Game, Galeri, Catatan, Musik, Fokus; art 128 px termuat', base.icons.map(i => i.app).join() === 'surat,game,galeri,catatan,musik,fokus' && base.icons.every(i => i.loaded), base.icons.map(i => i.app + ':' + i.loaded));
    ok(view, '13 tombol aplikasi asli tetap ada dengan fungsi aslinya', base.originals.length === 13, base.originals.length);
    const inDesk = i => i.box.x >= base.desk.x - .5 && i.box.r <= base.desk.r + .5 && i.box.y >= base.desk.y && i.box.b <= base.desk.b;
    ok(view, 'ikon tidak terpotong: semua di dalam layar laptop', base.icons.every(inDesk), base.icons.filter(i => !inDesk(i)).map(i => i.app));
    ok(view, 'target sentuh ikon ≥ 44×44 px', base.icons.every(i => i.box.w >= 44 && i.box.h >= 44), base.icons.map(i => [Math.round(i.box.w), Math.round(i.box.h)]));
    ok(view, 'gambar ikon ≥ 48 px, label ≥ 12 px', base.icons.every(i => i.img.w >= 48 && i.font >= 12), base.icons.map(i => [i.img.w, i.font]));
    ok(view, 'tombol tutup laptop ≥ 44×44 px', base.close.w >= 44 && base.close.h >= 44, [base.close.w, base.close.h]);
    ok(view, `wallpaper ${base.tod === 'malam' ? 'malam' : 'siang'} sesuai waktu (wallpaper komputer, bukan jendela kamar)`, base.wall.includes(base.tod === 'malam' ? 'wallpaper-night' : 'wallpaper-day'), base.wall);
    ok(view, 'tanpa scroll horizontal', !base.hscroll);
    await shot('1-desktop');
    // Surat: nine letters, each opens the original viewer
    await p.click('.zpcIcon[data-app=surat]'); await p.waitForTimeout(150);
    const surat = await p.evaluate(() => {
      const r = e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom }; };
      const w = document.querySelector('.zpcWin'), items = [...w.querySelectorAll('.zpcItem')];
      return { title: w.querySelector('.zpcWinTitle').textContent, n: items.length, win: r(w), desk: r(document.querySelector('.zdesk')),
        rows: items.map(b => r(b)), font: Math.min(...items.map(b => parseFloat(getComputedStyle(b).fontSize))),
        sub: Math.min(...items.map(b => parseFloat(getComputedStyle(b.querySelector('.zsub')).fontSize))),
        ctl: [...w.querySelectorAll('.zpcBtn')].map(b => r(b)), body: (() => { const b = w.querySelector('.zpcBody'); return { sh: b.scrollHeight, ch: b.clientHeight }; })() };
    });
    ok(view, 'Surat: jendela berisi 9 surat asli', surat.title === 'Surat' && surat.n === 9, surat.n);
    ok(view, 'jendela aplikasi di dalam layar laptop', surat.win.x >= surat.desk.x && surat.win.r <= surat.desk.r + .5 && surat.win.b <= surat.desk.b + .5, surat.win);
    ok(view, 'kontrol jendela (kecilkan, tutup) ≥ 44×44 px', surat.ctl.length === 2 && surat.ctl.every(c => c.w >= 44 && c.h >= 44), surat.ctl.map(c => [c.w, c.h]));
    ok(view, 'baris surat: tinggi ≥ 44 px, judul ≥ 13 px, sub ≥ 12 px', surat.rows.every(r => r.h >= 44) && surat.font >= 13 && surat.sub >= 12, { minH: Math.min(...surat.rows.map(r => r.h)), font: surat.font, sub: surat.sub });
    await shot('2-surat');
    const letter = await p.evaluate(async () => { document.querySelector('.zpcWin .zpcItem').click(); await new Promise(r => setTimeout(r, 300));
      const on = document.getElementById('zviewer').classList.contains('on'), src = document.getElementById('zframe').getAttribute('src'); document.getElementById('zback').click(); return { on, src }; });
    ok(view, 'surat terbuka di penampil asli (iframe surat/...)', letter.on && /^surat\/.+\.html$/.test(letter.src), letter);
    // minimise -> chip -> restore; close
    const mm = await p.evaluate(() => { const w = document.querySelector('.zpcWin'), c = document.querySelector('.zpcChip'); w.querySelector('[data-k=min]').click();
      const a = { win: w.hidden, chip: !c.hidden, chipH: c.getBoundingClientRect().height }; c.click(); const b = { win: !w.hidden, chip: c.hidden }; w.querySelector('[data-k=close]').click(); return { a, b, closed: w.hidden && c.hidden }; });
    ok(view, 'kecilkan → chip di bilah status → buka lagi; tutup', mm.a.win && mm.a.chip && mm.b.win && mm.b.chip && mm.closed, mm);
    // Game
    await p.click('.zpcIcon[data-app=game]');
    const game = await p.evaluate(() => [...document.querySelectorAll('.zpcWin .zpcItem')].map(b => b.getAttribute('onclick')));
    ok(view, 'Game: SAYANG OS dan GAME CENTER, keduanya membuka SAYANG OS', game.length === 2 && game.every(o => /SAYANG OS/.test(o)), game);
    await shot('3-game');
    // Catatan
    await p.evaluate(() => ZPC.closeWin());   // on phones the window sits over the icons
    await p.click('.zpcIcon[data-app=catatan]');
    const note = await p.evaluate(async () => { const b = document.querySelector('.zpcWin .zpcItem'); const t = b.textContent; b.click(); await new Promise(r => setTimeout(r, 100)); const e = document.getElementById('ztoast'); return { t, toast: e.style.display === 'block' && e.textContent.length > 0 }; });
    ok(view, 'Catatan: DO_NOT_OPEN.txt tetap memunculkan toast aslinya', /DO_NOT_OPEN/.test(note.t) && note.toast, note);
    // Musik: the real player (details in tools/s7/test-zila-musik.cjs)
    await p.evaluate(() => ZPC.closeWin());
    await p.click('.zpcIcon[data-app=musik]');
    const mus = await p.evaluate(() => ({ temp: document.querySelector('.zpcIcon[data-app=musik]').dataset.temp || '', player: !!document.querySelector('.zpcWin .zmu'), add: !!document.querySelector('.zpcWin .zmuAdd input[type=file]') }));
    ok(view, 'Musik: pemutar musik (bukan placeholder), tombol Tambah lagu', !mus.temp && mus.player && mus.add, mus);
    await shot('4-musik');
    await p.evaluate(() => ZPC.closeWin());
    // Galeri -> the existing album
    await p.click('.zpcIcon[data-app=galeri]'); await p.waitForTimeout(250);
    const gal = await p.evaluate(() => ({ open: ZAlbum.isOpen, pc: document.getElementById('zilaLaptop').classList.contains('on') }));
    ok(view, 'Galeri: membuka Foto Kita (album yang sama), ZILA-PC tetap terbuka', gal.open && gal.pc, gal);
    await shot('5-galeri');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    // Fokus -> the existing desk focus activity
    await p.click('.zpcIcon[data-app=fokus]'); await p.waitForTimeout(400);
    const foc = await p.evaluate(() => ({ pc: document.getElementById('zilaLaptop').classList.contains('on'), sheet: ZUI.sheetApi.open, text: (document.querySelector('.zuSheet, #zuSheet') || document.body).textContent.includes('Fokus bentar') }));
    ok(view, 'Fokus: menutup ZILA-PC dan membuka "Fokus bentar" di meja (fungsi yang sudah ada)', !foc.pc && foc.sheet && foc.text, foc);
    await shot('6-fokus');
    await p.evaluate(() => { try { vEnd(); } catch (e) {} });
    // boot screen, then night wallpaper
    const boot = await p.evaluate(async () => { closeLaptop(); openLaptop(); const a = !document.querySelector('.zpcBoot').hidden; await new Promise(r => setTimeout(r, 1000)); return { shown: a, gone: document.querySelector('.zpcBoot').hidden }; });
    ok(view, 'layar boot tampil saat menyala lalu hilang sendiri', boot.shown && boot.gone, boot);
    const nightOk = await p.evaluate(() => { const pod = ZR.partOfDay; ZR.partOfDay = () => 'malam'; closeLaptop(); openLaptop(); const w = document.querySelector('.zwall').style.backgroundImage; ZR.partOfDay = pod; return w; });
    await p.waitForTimeout(1000); await shot('7-malam');
    ok(view, 'malam: wallpaper malam', nightOk.includes('wallpaper-night'), nightOk);
    await p.evaluate(() => closeLaptop());
    ok(view, 'tanpa error JavaScript', errs.length === 0, errs.slice(0, 3));
    await ctx.close();
  }
  // rollback: ?pc=og is the old ZILA-PC, untouched
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(srv.url + '?pc=og'); await p.waitForFunction(() => typeof openLaptop === 'function' && typeof ZPC !== 'undefined');
  const og = await p.evaluate(() => { openLaptop(); return { skinned: ZPC.skinned, grid: getComputedStyle(document.querySelector('.zicons')).display, n: document.querySelectorAll('.zicons .zapp').length, newIcons: document.querySelectorAll('.zpcIcon').length }; });
  ok('desktop', 'rollback ?pc=og: ZILA-PC lama apa adanya (13 tombol, tanpa skin)', !og.skinned && og.grid === 'grid' && og.n === 13 && og.newIcons === 0 && errs.length === 0, og);
  await p.screenshot({ path: path.join(OUT, 'desktop-0-rollback-og.jpg'), type: 'jpeg', quality: 80 });
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(res, null, 1));
  const fail = res.filter(r => !r.pass).length; console.log(`\n${res.length - fail}/${res.length} lolos`); process.exitCode = fail ? 1 : 0;
})();
