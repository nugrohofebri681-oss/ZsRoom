/* Smoke test for the original bedroom (room layers 1 + 2).
 *
 *   node tests/og-room-smoke.cjs            # checks only
 *   SHOTS=out/dir node tests/og-room-smoke.cjs   # also writes screenshots
 *
 * Needs Playwright with Chromium (require('playwright')). Serves the repo with a
 * tiny built-in static server, so nothing else has to run. Exit code 1 on failure.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS;
const OUTFITS = ['original', 'maroon', 'brown', 'black', 'white', 'blue', 'cream', 'casual'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const VIEWS = [
  ['desktop', { viewport: { width: 1280, height: 720 } }],
  ['land', { viewport: { width: 800, height: 360 }, isMobile: true, hasTouch: true }],
  ['port', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
];

const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log((ok ? '  ok   ' : '  FAIL ') + msg); };

function serve() {
  return new Promise(res => {
    const s = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(s));
  });
}

(async () => {
  const server = await serve();
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };
  const visible = (p, sel) => p.evaluate(sel => {
    const el = document.querySelector(sel); if (!el) return false;
    const r = el.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
  }, sel);

  for (const [name, opt] of VIEWS) {
    console.log(`\n[${name}]`);
    const p = await browser.newPage(opt), errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    p.on('response', r => r.status() >= 400 && errors.push('HTTP ' + r.status() + ' ' + r.url()));
    await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => typeof L === 'object' && L.ready && typeof ZR === 'object', null, { timeout: 15000 });
    await p.waitForTimeout(500);

    // --- data / module wiring
    const wiring = await p.evaluate(outfits => ({
      lines: typeof ZILA_LINES === 'object' && !!ZILA_LINES.makeup && !!ZILA_LINES.wardrobe,
      faces: outfits.every(o => M_FACE[o] && M_FACE[o].eL && M_FACE[o].lip),
      trimmed: ['maroon', 'brown', 'black'].flatMap(o => ['left', 'right'].map(d => { const t = L.images[o + '_' + d].trimmed; return !!t && (t[0] > 40 || t[2] > 40); })),
      sameSize: Object.entries(L.images).every(([k, v]) => !v.trimmed || (v.width === v.naturalWidth && v.height > 300)),
      untouched: !L.images.white_left.trimmed && !L.images.cream_down.trimmed,
    }), OUTFITS);
    check(wiring.lines, 'dialog data loaded (ZILA_LINES)');
    check(wiring.faces, 'face anchors exist for all 8 outfits');
    check(wiring.trimmed.every(Boolean), 'stray sheet slivers trimmed on maroon/brown/black side sprites');
    check(wiring.untouched, 'clean sprites left as they are');
    check(wiring.sameSize, 'cleaned sprites keep their size (no scale / pivot shift)');

    // --- wardrobe: open, pick, wear, saved
    await p.evaluate(() => { P.x = 1130; P.y = 450; P.dir = 'up'; P.pose = 'stand'; interact(); });
    await p.waitForTimeout(400);
    check(await p.evaluate(() => L.page === 'wardrobe'), 'wardrobe opens from the cue');
    await p.evaluate(() => [...document.querySelectorAll('#lClothes button')].find(b => /maroon/i.test(b.textContent) && !/rok/i.test(b.textContent)).click());
    check(await visible(p, '#lChoices button'), 'wardrobe action row is inside the screen');
    await shot(p, `${name}-wardrobe`);
    await p.evaluate(() => document.querySelector('#lChoices button').click());
    await p.waitForTimeout(150);
    check(await p.evaluate(() => L.outfit === 'maroon' && localStorage.getItem('zila-lemari-v1') === 'maroon'), 'outfit worn and saved under zila-lemari-v1');
    await p.evaluate(() => vEnd());
    check(await p.evaluate(() => { const a = document.getElementById('zrAvatar'); return a.classList.contains('zuPortrait') && !a.querySelector('img'); }),
      'HUD profile is a portrait crest, not a shrunken walk sprite');

    // --- walk after changing outfit: same 8 fps cadence as the pink walk
    const walk = await p.evaluate(async () => {
      P.x = 760; P.y = 640; P.dir = 'down';
      const f0 = P.frame; keys.KeyA = true;
      await new Promise(r => setTimeout(r, 600)); keys.KeyA = false;
      await new Promise(r => setTimeout(r, 100));
      return { moved: P.x < 740, frames: P.frame - f0 };
    });
    check(walk.moved, 'Zila walks in the new outfit');
    check(walk.frames > 2.5 && walk.frames < 7, `walk frames advance at ~8 fps (got ${walk.frames.toFixed(1)} in 0.6 s)`);

    // --- desk: activity sheet; Zila sits on the desk chair (bedroom V2), stands up when it closes
    await p.evaluate(() => { P.x = 470; P.y = 760; P.dir = 'up'; P.pose = 'stand'; });
    await p.waitForTimeout(150);
    const before = await p.evaluate(() => [P.x, P.y]);
    await p.evaluate(() => interact());
    await p.waitForTimeout(400);
    check(await p.evaluate(() => document.getElementById('zuSheet').classList.contains('on') && document.querySelectorAll('#zuActs .zuAct').length === 4),
      'desk opens the activity sheet with 4 verbs');
    check(await p.evaluate(() => P.pose === 'sit' && typeof ZV2 !== 'undefined' && ZV2.seat === 'desk'), 'Zila sits on the desk chair (V2 seat, every outfit)');
    check(await visible(p, '#zuActs .zuAct'), 'desk actions are inside the screen');
    check(await p.evaluate(() => { const r = document.querySelector('#zuActs .zuAct').getBoundingClientRect(); return r.height >= 44; }), 'desk actions ≥ 44 px tall');
    await shot(p, `${name}-desk`);
    // journal: feeling + sentence, saved for today
    await p.evaluate(() => document.querySelector('[data-act=journal]').click());
    await p.evaluate(() => document.querySelector('#zuBody [data-k=feel] .zuChip').click());
    check(await p.evaluate(() => document.querySelector('[data-act=save]').disabled), 'journal waits for a sentence');
    await p.evaluate(() => document.querySelector('#zuBody [data-k=text] .zuChip').click());
    await p.evaluate(() => document.querySelector('[data-act=save]').click());
    await p.waitForTimeout(300);
    check(await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('zsroom-kamar-v1')); return !!s.journal[s.day].text; }), 'journal entry saved for today');
    check(await p.evaluate(() => document.getElementById('zuMoment').classList.contains('on')), 'journal card shown after saving');
    await p.evaluate(() => vEnd()); await p.waitForTimeout(700);
    // photos + focus
    await p.evaluate(() => interact()); await p.waitForTimeout(250);
    await p.evaluate(() => document.querySelector('[data-act=photos]').click());
    await p.waitForTimeout(150);
    check(await p.evaluate(() => ZAlbum.isOpen && !!document.querySelector('.zaEmpty')), 'desk "Lihat foto" opens the shared album (empty state)');
    await p.evaluate(() => ZAlbum.close());
    await p.waitForTimeout(100);
    await p.evaluate(() => document.querySelector('[data-act=focus]').click());
    for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelector('[data-act=step]').click()); await p.waitForTimeout(1050); }
    check(await p.evaluate(() => ZR.state().study.n === 3), 'focus steps counted (3/3)');
    await p.waitForTimeout(1000);
    check(await p.evaluate(() => document.getElementById('zuMoment').classList.contains('on')), 'focus reward card shown');
    await p.evaluate(() => vEnd()); await p.waitForTimeout(700);
    check(await p.evaluate(() => !vBusy() && P.pose === 'stand'), 'desk closes cleanly');
    const after = await p.evaluate(async () => { const x = P.x; keys.KeyD = true; await new Promise(r => setTimeout(r, 300)); keys.KeyD = false; return P.x - x; });
    check(after > 20, 'Zila walks again after the desk');
    // laptop path still opens ZILA-PC and returns without teleporting
    await p.evaluate(() => { P.x = 470; P.y = 760; P.dir = 'up'; interact(); });
    await p.waitForTimeout(250);
    await p.evaluate(() => document.querySelector('[data-act=laptop]').click());
    check(await p.evaluate(() => document.getElementById('zilaLaptop').classList.contains('on')), 'laptop opens ZILA-PC');
    await p.evaluate(() => closeLaptop()); await p.waitForTimeout(700);
    check(await p.evaluate(() => P.pose === 'stand' && P.x === ZV2.SEATS.desk.stand.x && P.y === ZV2.SEATS.desk.stand.y && !vBusy() && !blocked(P.x, P.y)), 'closing ZILA-PC: Zila stands up in front of the desk (walkable spot)');

    // --- bed: Level C scene (kamar/scenes.js), Zila lies down; rest, old sleep flow still reachable
    await p.evaluate(() => { P.x = 480; P.y = 520; P.dir = 'left'; ZBed.open(); });
    await p.waitForTimeout(250);
    check(await p.evaluate(() => ZScene.id === 'bed' && document.querySelectorAll('#zsScene .zsActs .zuAct').length === 4 && P.pose === 'lie'), 'bed opens the bed scene with 4 verbs and Zila lies down');
    await p.evaluate(() => document.querySelector('[data-act=rest]').click());
    check(await p.evaluate(() => document.querySelector('[data-act=rest]').classList.contains('done')), 'resting gives feedback');
    await p.evaluate(() => document.querySelector('[data-act=scroll]').click());
    await p.waitForTimeout(200);
    check(await p.evaluate(() => document.getElementById('sleepMenu').classList.contains('on')), 'scroll still runs the sleep flow');
    await p.evaluate(() => { clearInterval(L.timer); clearTimeout(L.delay); closeSleepMenu(); dialog = null; vEnd(); });
    await p.waitForTimeout(700);
    check(await p.evaluate(() => !vBusy() && P.pose === 'stand'), 'sleep flow closes and Zila gets up');

    // --- cat panel uses the same header
    await p.evaluate(() => lOpen('cat')); await p.waitForTimeout(200);
    check(await p.evaluate(() => !!document.querySelector('#lBubble .lTop .zuPortrait')), 'cat / wardrobe / makeup panel has the portrait header');
    await p.evaluate(() => vEnd());

    // --- makeup: targets, apply, persist, finish, mirror
    await p.evaluate(() => { P.x = 800; P.y = 440; P.dir = 'up'; interact(); });
    await p.waitForTimeout(700);
    check(await p.evaluate(() => L.page === 'makeup'), 'vanity opens the makeup panel');
    const t = await p.evaluate(() => { const r = document.querySelector('.mTarget').getBoundingClientRect(); return [r.width, r.height]; });
    check(t[0] >= 44 && t[1] >= 44, `tap targets ≥ 44 px (got ${t.join('x')})`);
    await shot(p, `${name}-makeup`);
    const tapAll = async () => { for (let i = 0; i < 3; i++) { const b = await p.$('.mTarget:not([disabled])'); if (!b) break; await b.click({ force: true }); await p.waitForTimeout(60); } };
    await p.evaluate(() => mSelect('blush')); await tapAll();
    await p.evaluate(() => mSelect('lip')); await tapAll();
    check(await p.evaluate(() => M.done.blush && M.done.lip), 'blush and lipstick applied by tapping');
    check(await p.evaluate(() => JSON.parse(localStorage.getItem('zila-makeup-v1')).done.lip === true), 'look saved under zila-makeup-v1');
    check(await p.evaluate(() => /tersimpan/.test(document.getElementById('mCount').textContent)), 'saved state is labelled');
    await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].find(b => /hasil/.test(b.textContent)).click());
    await p.waitForTimeout(200);
    check(await p.evaluate(() => !!document.getElementById('mBefore') && !!document.getElementById('mAfter')), 'finish shows before / after');
    check(await visible(p, '#lChoices button'), 'result action row is inside the screen');
    await shot(p, `${name}-makeup-result`);
    await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].find(b => /Ngaca/.test(b.textContent)).click());
    await p.waitForTimeout(500);
    check(await p.evaluate(() => (document.querySelector('.lReflection')?.src || '').startsWith('data:image')), 'mirror reflection shows the makeup');
    await shot(p, `${name}-mirror`);
    await p.evaluate(() => vEnd());
    check(await p.evaluate(() => !vBusy() && !L.page && document.getElementById('lBubble').hidden), 'closing leaves the game free to move');

    // clear needs two taps
    await p.evaluate(() => startMakeup()); await p.waitForTimeout(300);
    await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].find(b => /Bersihkan/.test(b.textContent)).click());
    check(await p.evaluate(() => M.done.lip === true), 'first tap on "Bersihkan semua" only asks');
    await p.evaluate(() => [...document.querySelectorAll('#lChoices button')].find(b => /Yakin/.test(b.textContent)).click());
    check(await p.evaluate(() => !Object.keys(M.done).length), 'second tap clears the look');
    await p.evaluate(() => vEnd());

    // --- voice (docs/character/ZILA_PERSONALITY_BIBLE.md §5): no theatrical defaults ("omaygaddd", "im so pretty");
    // emoji only from the Bible's set 😭 🙄 🤏🏻 🤍 ✨, at most one per line and not on every line (≤ 10 % of the lines)
    const voice = await p.evaluate(() => {
      const lines = []; (function walk(o) { if (typeof o === 'string') lines.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); })(ZILA_LINES);
      const OK = ['😭', '🙄', '🤏', '🤍', '✨'], em = lines.map(l => l.match(/\p{Extended_Pictographic}/gu) || []);
      return { n: lines.length, loud: lines.filter(l => /omay|im so pretty/i.test(l)), foreign: [...new Set(em.flat().filter(e => !OK.includes(e)))],
        many: lines.filter((l, i) => em[i].length > 1), withEmoji: em.filter(e => e.length).length };
    });
    check(voice.loud.length === 0, 'room lines free of "omaygaddd" / "im so pretty" defaults');
    check(!voice.foreign.length && !voice.many.length && voice.withEmoji <= voice.n * 0.1,
      `room emoji follow the Personality Bible (${voice.withEmoji}/${voice.n} lines, set ok: ${!voice.foreign.length}, ≤1 per line: ${!voice.many.length})`);

    check(errors.length === 0, 'no console errors / HTTP ≥ 400' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
    await p.close();
  }
  await browser.close(); server.close();
  console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
