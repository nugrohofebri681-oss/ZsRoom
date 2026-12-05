#!/usr/bin/env node
// S7 Musik app (kamar/zmusic.js) + goal-toast placement while ZILA-PC is open.
//   node tools/s7/test-zila-musik.cjs [outdir=docs/bedroom-v2/s7/bukti]
// The audio files are short sine tones GENERATED here at run time (WAV, 8 kHz mono). No music is
// downloaded, bundled or committed. Viewports are emulated in Chromium; not a physical phone test.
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

function wav(seconds, hz) {            // 16-bit PCM mono sine tone
  const rate = 8000, n = Math.round(seconds * rate), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * hz * i / rate) * 6000), 44 + i * 2);
  return b;
}
const FILES = [
  { name: 'Nada Uji A.wav', mimeType: 'audio/wav', buffer: wav(6, 440) },
  { name: 'Nada Uji B.wav', mimeType: 'audio/wav', buffer: wav(4, 523) },
  { name: 'Nada Uji C.wav', mimeType: 'audio/wav', buffer: wav(3, 659) },
];
const BAD = [
  { name: 'catatan.txt', mimeType: 'text/plain', buffer: Buffer.from('bukan lagu') },
  { name: 'rusak.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('ID3 ini bukan mp3 yang benar '.repeat(40)) },
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve(), browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  for (const [view, opt] of VIEWS) {
    const ctx = await browser.newContext(opt), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('dialog', d => d.accept());
    await p.goto(srv.url); await p.evaluate(() => { localStorage.clear(); return new Promise(r => { const q = indexedDB.deleteDatabase('zsroom-musik'); q.onsuccess = q.onerror = q.onblocked = () => r(); }); });
    await p.reload();
    await p.waitForFunction(() => typeof ZPC !== 'undefined' && typeof ZMusic !== 'undefined' && typeof openLaptop === 'function', null, { timeout: 20000 });
    const shot = n => p.screenshot({ path: path.join(OUT, `${view}-musik-${n}.jpg`), type: 'jpeg', quality: 80 });
    const R = `const R = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom }; };`;
    const geo = () => p.evaluate(`(() => { ${R}
      const w = document.querySelector('.zpcWin'), m = document.querySelector('.zmu'), desk = document.querySelector('.zdesk');
      const ctl = [...document.querySelectorAll('.zmu button, .zmu .zmuAdd, .zmu input[type=range]')].filter(e => e.offsetParent !== null).map(e => ({ k: e.dataset.a || e.className, ...R(e) }));
      return { win: R(w), desk: R(desk), ctl, over: m ? m.scrollWidth > m.clientWidth + 1 : null, body: (() => { const b = w.querySelector('.zpcBody'); return { sh: b.scrollHeight, ch: b.clientHeight }; })(),
        status: R(document.querySelector('.zstatus')), hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
    })()`);
    const st = () => p.evaluate(() => ({ ...ZMusic.state, paused: ZMusic.audio.paused, t: ZMusic.audio.currentTime, src: ZMusic.audio.getAttribute('src') || '', vol: ZMusic.audio.volume, muted: ZMusic.audio.muted,
      rows: document.querySelectorAll('.zmuRow').length, title: (document.querySelector('.zmuTitle') || {}).textContent, playLbl: (document.querySelector('.zmu [data-a=play]') || { getAttribute: () => '' }).getAttribute('aria-label') }));
    const waitPlaying = () => p.waitForFunction(() => !ZMusic.audio.paused && ZMusic.audio.currentTime > 0.05, null, { timeout: 5000 }).then(() => true, () => false);

    // ------------------------------------------------------------------ empty library
    await p.evaluate(() => { closeLaptop(); openLaptop(); }); await p.waitForTimeout(1000);
    const icon = await p.evaluate(() => ({ temp: document.querySelector('.zpcIcon[data-app=musik]').dataset.temp || '', label: document.querySelector('.zpcIcon[data-app=musik] span').textContent }));
    ok(view, 'ikon Musik S7 dipakai, tidak lagi ditandai "segera"', !icon.temp && icon.label === 'Musik', icon);
    await p.click('.zpcIcon[data-app=musik]'); await p.waitForTimeout(300);
    const e0 = await p.evaluate(() => ({ empty: document.querySelector('.zmu').classList.contains('isEmpty'), text: document.querySelector('.zmuEmpty').innerText, vis: getComputedStyle(document.querySelector('.zmuEmpty')).display,
      ctl: getComputedStyle(document.querySelector('.zmuCtl')).display, store: document.querySelector('.zmuStore').textContent, src: ZMusic.audio.getAttribute('src'), storage: ZMusic.storage }));
    ok(view, 'perpustakaan kosong: pesan jelas + tombol Tambah lagu, kontrol putar disembunyikan, tanpa sumber audio',
      e0.empty && e0.vis === 'block' && /Belum ada lagu/.test(e0.text) && /MP3, WAV, OGG/.test(e0.text) && e0.ctl === 'none' && !e0.src, e0);
    ok(view, 'penyimpanan IndexedDB tersedia dan dijelaskan (hanya di browser ini)', e0.storage === 'ok' && /hanya di browser ini/.test(e0.store), e0.store);
    await shot('1-kosong');

    // ------------------------------------------------------------------ import (no autoplay)
    await p.setInputFiles('.zmuAdd input[type=file]', FILES);
    await p.waitForFunction(() => document.querySelectorAll('.zmuRow').length === 3, null, { timeout: 8000 });
    await p.waitForTimeout(200);
    const i1 = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.zmuRow')].map(r => r.querySelector('.t').textContent + ' ' + r.querySelector('.d').textContent),
      src: ZMusic.audio.getAttribute('src') || '', paused: ZMusic.audio.paused, note: document.querySelector('.zmuNote').textContent }));
    ok(view, 'impor 3 file WAV: daftar putar berisi nama + durasi', i1.rows.join('|') === 'Nada Uji A 0:06|Nada Uji B 0:04|Nada Uji C 0:03', i1.rows);
    ok(view, 'impor tidak memutar apa pun (putar hanya setelah aksi pengguna)', i1.paused && !i1.src, i1);
    await p.setInputFiles('.zmuAdd input[type=file]', [...BAD, FILES[0]]);
    await p.waitForFunction(() => /Tidak bisa diputar/.test(document.querySelector('.zmuNote').textContent), null, { timeout: 10000 }).catch(() => {});
    const i2 = await p.evaluate(() => ({ rows: document.querySelectorAll('.zmuRow').length, note: document.querySelector('.zmuNote').textContent }));
    ok(view, 'file bukan audio / rusak / ganda ditolak dengan pesan, daftar tetap 3', i2.rows === 3 && /catatan\.txt/.test(i2.note) && /rusak\.mp3/.test(i2.note) && /Sudah ada: Nada Uji A/.test(i2.note), i2);

    // ------------------------------------------------------------------ transport
    await p.click('.zmu [data-a=play]');
    const playing = await waitPlaying(); let s = await st();
    ok(view, 'Putar: lagu pertama berbunyi, judul + tombol Jeda', playing && s.title === 'Nada Uji A' && s.playLbl === 'Jeda' && /^blob:/.test(s.src), s);
    await shot('2-memutar');
    const g = await geo();
    ok(view, 'semua kontrol musik ≥ 44 px untuk sentuhan (slider ≥ 32 px tinggi)', g.ctl.every(c => (c.k.includes('zmuSeek') || c.k.includes('zmuVolR')) ? c.h >= 32 && c.w >= 80 : c.w >= 44 && c.h >= 44), g.ctl.filter(c => !((c.k.includes('zmuSeek') || c.k.includes('zmuVolR')) ? c.h >= 32 && c.w >= 80 : c.w >= 44 && c.h >= 44)));
    ok(view, 'jendela Musik di dalam layar laptop, tanpa luapan horizontal', g.win.x >= g.desk.x - .5 && g.win.r <= g.desk.r + .5 && g.win.b <= g.desk.b + .5 && g.win.y >= g.desk.y && !g.over && !g.hscroll, { win: g.win, desk: g.desk, over: g.over });
    ok(view, 'jendela Musik tidak menutupi bilah status', g.win.b <= g.status.y + 1, { winB: g.win.b, statusY: g.status.y });
    await p.click('.zmu [data-a=play]'); await p.waitForTimeout(150); s = await st();
    ok(view, 'Jeda', s.paused && s.playLbl === 'Putar', s);
    await p.click('.zmu [data-a=next]'); const pn = await waitPlaying(); s = await st();
    ok(view, 'Berikutnya → Nada Uji B diputar', pn && s.title === 'Nada Uji B' && s.idx === 1, s);
    await p.click('.zmu [data-a=prev]'); const pp = await waitPlaying(); s = await st();
    ok(view, 'Sebelumnya → Nada Uji A', pp && s.title === 'Nada Uji A' && s.idx === 0, s);
    // seek
    await p.evaluate(() => { const r = document.querySelector('.zmuSeek'); r.value = 500; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); });
    await p.waitForTimeout(150); s = await st();
    ok(view, 'seek ke 50% → posisi ≈ 3 dtk dari 6 dtk', Math.abs(s.t - 3) < .4, s.t);
    // end of track -> next
    await p.evaluate(() => { ZMusic.audio.currentTime = ZMusic.audio.duration - .25; });
    await p.waitForFunction(() => ZMusic.state.idx === 1 && !ZMusic.audio.paused, null, { timeout: 5000 }).catch(() => {});
    s = await st();
    ok(view, 'lagu selesai → lanjut otomatis ke lagu berikutnya', s.idx === 1 && !s.paused, s);
    // row pick
    await p.click('.zmuRow[data-i="2"] .zmuPick'); await waitPlaying(); s = await st();
    ok(view, 'ketuk baris daftar putar → lagu itu diputar, baris ditandai', s.idx === 2 && !s.paused && await p.evaluate(() => document.querySelector('.zmuRow.cur').dataset.i === '2'), s);
    // volume + mute (remembered)
    await p.evaluate(() => { const r = document.querySelector('.zmuVolR'); r.value = 30; r.dispatchEvent(new Event('input')); });
    s = await st(); const vk = await p.evaluate(() => localStorage.getItem('zsroom.musik.volume'));
    ok(view, 'volume 30% → audio.volume 0,3 dan diingat', Math.abs(s.vol - .3) < .01 && vk === '0.3', { vol: s.vol, vk });
    await p.click('.zmu [data-a=mute]'); s = await st();
    const mlbl = await p.evaluate(() => document.querySelector('.zmu [data-a=mute]').getAttribute('aria-label'));
    await p.click('.zmu [data-a=mute]'); const s2 = await st();
    ok(view, 'tombol bisukan / nyalakan suara', s.muted && mlbl === 'Nyalakan suara' && !s2.muted, { m1: s.muted, mlbl, m2: s2.muted });

    // ------------------------------------------------------------------ minimise / other app / close
    await p.click('.zmuRow[data-i="0"] .zmuPick'); await waitPlaying();
    await p.click('.zpcWin [data-k=min]'); await p.waitForTimeout(200);
    const mn = await p.evaluate(`(() => { ${R} const m = document.querySelector('.zpcMusic'); return { hidden: m.hidden, playing: !ZMusic.audio.paused, name: m.querySelector('.zpcMusicName').textContent,
      play: R(m.querySelector('.zpcMusicPlay')), nameBox: R(m.querySelector('.zpcMusicName')), status: R(document.querySelector('.zstatus')), chip: !document.querySelector('.zpcChip').hidden }; })()`);
    ok(view, 'kecilkan: musik tetap berbunyi, kontrol putar/jeda + judul di bilah status', !mn.hidden && mn.playing && mn.name === '♪ Nada Uji A' && mn.chip, mn);
    ok(view, 'kontrol bilah status ≥ 40 px tinggi, tombol putar ≥ 44 px lebar, di dalam bilah status', mn.play.w >= 44 && mn.play.h >= 40 && mn.nameBox.h >= 40 && mn.play.y >= mn.status.y - .5 && mn.nameBox.r <= mn.status.r + .5, mn);
    await shot('3-dikecilkan');
    await p.click('.zpcMusicPlay'); await p.waitForTimeout(150); const mp = await st();
    await p.click('.zpcMusicPlay'); const mr = await waitPlaying();
    ok(view, 'putar/jeda dari bilah status', mp.paused && mr, { paused: mp.paused, resumed: mr });
    await p.click('.zpcMusicName'); await p.waitForTimeout(150);
    const rs = await p.evaluate(() => ({ win: !document.querySelector('.zpcWin').hidden, app: ZPC.current, mini: document.querySelector('.zpcMusic').hidden }));
    ok(view, 'ketuk judul di bilah status → jendela Musik kembali', rs.win && rs.app === 'musik' && rs.mini, rs);
    // another app while playing (phones: the window covers the icons, so open it through ZPC)
    await p.evaluate(() => ZPC.openWin('surat')); await p.waitForTimeout(150);
    const oa = await p.evaluate(() => ({ playing: !ZMusic.audio.paused, mini: !document.querySelector('.zpcMusic').hidden, app: ZPC.current }));
    ok(view, 'buka aplikasi lain: musik tetap berbunyi, kontrol di bilah status', oa.playing && oa.mini && oa.app === 'surat', oa);
    await p.evaluate(() => ZPC.openWin('musik')); await p.waitForTimeout(150);
    // close the Musik window -> stop and release
    const revoked = await p.evaluate(() => { const u = ZMusic.audio.getAttribute('src'); window.__rv = []; const o = URL.revokeObjectURL; URL.revokeObjectURL = x => { window.__rv.push(x); return o.call(URL, x); }; return u; });
    await p.click('.zpcWin [data-k=close]'); await p.waitForTimeout(150); s = await st();
    const rv = await p.evaluate(() => window.__rv);
    ok(view, 'tutup jendela Musik: berhenti, sumber audio dilepas, object URL dicabut', s.paused && !s.src && rv.includes(revoked) && await p.evaluate(() => document.querySelector('.zpcMusic').hidden), { paused: s.paused, src: s.src, revoked: rv.includes(revoked) });
    // close the PC while playing
    await p.evaluate(() => ZPC.openWin('musik')); await p.click('.zmu [data-a=play]'); await waitPlaying();
    await p.evaluate(() => closeLaptop()); await p.waitForTimeout(150); s = await st();
    ok(view, 'tutup ZILA-PC saat musik berbunyi: berhenti dan dilepas (tidak ada suara tanpa kontrol)', s.paused && !s.src, s);

    // ------------------------------------------------------------------ persistence
    await p.reload();
    await p.waitForFunction(() => typeof ZPC !== 'undefined' && typeof ZMusic !== 'undefined', null, { timeout: 20000 });
    await p.evaluate(() => { openLaptop(); ZPC.openWin('musik'); });
    await p.waitForFunction(() => document.querySelectorAll('.zmuRow').length === 3, null, { timeout: 8000 }).catch(() => {});
    s = await st();
    ok(view, 'muat ulang: 3 lagu kembali dari IndexedDB, tidak diputar otomatis, volume diingat', s.rows === 3 && s.paused && !s.src && Math.abs(s.vol - .3) < .01, s);
    await p.click('.zmu [data-a=play]'); const ap = await waitPlaying();
    ok(view, 'lagu tersimpan bisa diputar sesudah muat ulang', ap);
    await p.click('.zmuRow[data-i="1"] .zmuDel'); await p.waitForTimeout(200);
    const del = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.zmuRow .t')].map(e => e.textContent), idx: ZMusic.state.idx, playing: !ZMusic.audio.paused }));
    ok(view, 'hapus satu lagu (bukan yang diputar): daftar 2, lagu yang diputar tetap jalan', del.rows.join() === 'Nada Uji A,Nada Uji C' && del.idx === 0 && del.playing, del);
    await shot('4-daftar');
    await p.click('.zmuClear'); await p.waitForTimeout(250);
    const clr = await p.evaluate(() => new Promise(r => { const q = indexedDB.open('zsroom-musik'); q.onsuccess = () => { const t = q.result.transaction('lagu').objectStore('lagu').count(); t.onsuccess = () => { const n = t.result; q.result.close(); r({ n, empty: document.querySelector('.zmu').classList.contains('isEmpty'), src: ZMusic.audio.getAttribute('src') || '' }); }; }; }));
    ok(view, 'Hapus semua: daftar kosong, IndexedDB kosong, audio dilepas', clr.n === 0 && clr.empty && !clr.src, clr);

    // ------------------------------------------------------------------ goal toast while the PC is open
    await p.evaluate(() => { closeLaptop(); const S = ZR.state(); S.goals[0] = 'desk'; delete S.done.desk; openLaptop(); });
    await p.waitForTimeout(1000);
    const tz = await p.evaluate(`(() => { ${R} const t = document.getElementById('zrToast'), m = document.querySelector('.zstatus > span:first-child');
      const ctl = [...document.querySelectorAll('#zilaLaptop .zclose, #zilaLaptop .zbar, .zpcWin:not([hidden]) .zpcBtn, .zpcIcon')].map(R);
      const tr = R(t), hit = ctl.some(c => tr.x < c.r && tr.r > c.x && tr.y < c.b && tr.b > c.y);
      return { on: t.classList.contains('on'), vis: getComputedStyle(t).visibility, hit, status: m.textContent, statusIn: (() => { const a = R(m), s = R(document.querySelector('.zstatus')); return a.x >= s.x && a.r <= s.r + .5; })() }; })()`);
    await shot('5-toast');
    ok(view, 'toast "Buka laptop · 1/3" tidak menutupi kontrol PC: disembunyikan di atas PC, tampil di bilah status', tz.on && tz.vis === 'hidden' && /Buka laptop · \d\/3/.test(tz.status) && tz.statusIn, tz);
    await p.waitForTimeout(2800);
    const tz2 = await p.evaluate(() => document.querySelector('.zstatus > span:first-child').textContent);
    ok(view, 'pesan bilah status kembali normal sesudah 2,6 dtk', tz2 === '♡ little archive', tz2);
    await p.evaluate(() => closeLaptop()); await p.waitForTimeout(100);
    const tz3 = await p.evaluate(() => ({ cls: document.body.classList.contains('zpc-on'), vis: getComputedStyle(document.getElementById('zrToast')).visibility }));
    ok(view, 'PC ditutup: toast kamar kembali tampil seperti biasa', !tz3.cls && tz3.vis === 'visible', tz3);
    ok(view, 'tanpa error JavaScript', errs.length === 0, errs.slice(0, 3));
    await ctx.close();
  }

  // ------------------------------------------------------------------ storage unavailable
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await ctx.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { configurable: true, get() { throw new Error('SecurityError: blocked'); } }); });
    await p.goto(srv.url); await p.waitForFunction(() => typeof ZPC !== 'undefined' && typeof ZMusic !== 'undefined', null, { timeout: 20000 });
    await p.evaluate(() => { openLaptop(); ZPC.openWin('musik'); }); await p.waitForTimeout(300);
    await p.setInputFiles('.zmuAdd input[type=file]', FILES.slice(0, 2));
    await p.waitForFunction(() => document.querySelectorAll('.zmuRow').length === 2, null, { timeout: 8000 }).catch(() => {});
    await p.click('.zmu [data-a=play]');
    const pl = await p.waitForFunction(() => !ZMusic.audio.paused && ZMusic.audio.currentTime > 0.05, null, { timeout: 5000 }).then(() => true, () => false);
    const o = await p.evaluate(() => ({ storage: ZMusic.storage, store: document.querySelector('.zmuStore').textContent, rows: document.querySelectorAll('.zmuRow').length }));
    ok('ponsel', 'IndexedDB diblokir: pemutar tetap jalan, pesan "hilang saat halaman ditutup"', o.storage === 'off' && /tidak tersedia/.test(o.store) && o.rows === 2 && pl && errs.length === 0, { ...o, pl, errs });
    await ctx.close();
  }
  // ------------------------------------------------------------------ rollback
  {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(srv.url + '?pc=og'); await p.waitForFunction(() => typeof openLaptop === 'function' && typeof ZPC !== 'undefined');
    const og = await p.evaluate(() => { openLaptop(); return { skinned: ZPC.skinned, n: document.querySelectorAll('.zicons .zapp').length, zmu: !!document.querySelector('.zmu'), cls: document.body.classList.contains('zpc-on') }; });
    ok('ponsel', 'rollback ?pc=og: ZILA-PC lama apa adanya, tanpa pemutar dan tanpa perubahan toast', !og.skinned && og.n === 13 && !og.zmu && !og.cls && errs.length === 0, og);
    await p.close();
  }
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, 'results-musik.json'), JSON.stringify(res, null, 1));
  const fail = res.filter(r => !r.pass).length; console.log(`\n${res.length - fail}/${res.length} lolos`); process.exitCode = fail ? 1 : 0;
})();
