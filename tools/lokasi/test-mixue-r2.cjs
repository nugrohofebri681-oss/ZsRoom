#!/usr/bin/env node
// P1.1f — Mixue R2 runtime audit (art PR #98 at its original 1536×1024, A2 geometry, 26 per-pixel occluders).
// Real game, real update / render chain, Playwright Chromium.
//   node tools/lokasi/test-mixue-r2.cjs            (evidence: docs/lhokseumawe/p1_1f/)
//   node tools/lokasi/test-mixue-r2.cjs --no-video (skip the gameplay recordings)
// What it checks:
//   1. R2 is loaded as painted (no rescale), the 26 occluders are alpha sprites (no boxes), camera area A2.
//   2. Every occluder, pixel by pixel: Zila behind it is hidden exactly under its opaque pixels and stays visible
//      beside them (no box edge), Zila in front of it covers it; no halo (layer pixels == background pixels).
//   3. Dynamic: Zila walks across the base line of every occluder she can reach with held arrow keys; each frame's
//      measured cover must match the depth rule (feet above base = behind), one switch per crossing, no flicker.
//   4. A walk through the whole interior (door, both counters, every table, Snow King, plants, queue posts, back)
//      on the game's update chain with the same per-frame check, recorded as video.
//   5. All nine A2 points: six playable (order flow end to end, seats, Snow King, door), three NPC points
//      (no NPC art yet: reach + targeting only). Entry by travel, exit by the door.
//   6. Desktop, Samsung A05 portrait 360×800 and landscape 800×360 (DPR 2, Android UA); tap-to-walk on phone.
//   7. Bedroom V2 vs Mixue R2 at the same camera scale; close-ups of layers 06, 13, 23, 24.
const fs = require('fs'), path = require('path'), serve = require('../bedroom-v2/serve.cjs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..');
const OUT = path.join(ROOT, 'docs/lhokseumawe/p1_1f/'); fs.mkdirSync(OUT + 'video', { recursive: true });
const VIDEO = !process.argv.includes('--no-video');
const results = []; const ok = (name, pass, info) => { results.push({ name, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 900) : '')); };
const A05_UA = 'Mozilla/5.0 (Linux; Android 14; SM-A055F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const MAN = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/mixue-hd/oklusi-a2-r2.json')));

async function open(browser, srv, { vp, mobile = false, dsf = 1, qs = '', video = null }) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: A05_UA } : {}),
    ...(video ? { recordVideo: { dir: OUT + 'video/tmp', size: video } } : {}) });
  const p = await ctx.newPage(); p.ctx = ctx;
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon|\/assets\/mixue-hd\/produk\/[a-z0-9-]+\.webp$/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });   // product art: still to come (Codex)
  // eats through the popup engine: stand-ins allowed (owner rule Q; the player short form is covered by tools/inti/test-inventory.cjs Q)
  await p.goto(srv.url + 'index.html' + (qs ? qs + '&' : '?') + 'seni=sementara'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => typeof chooseTravel === 'function' && typeof ZLok === 'object', null, { timeout: 30000 });
  await p.waitForTimeout(1800);
  // the living store's NPCs (#183) are not drawn here: this suite measures the painted occluders against Zila's own
  // pixels, and a customer sitting in front of her would read as cover. NPC occlusion: tools/lokasi/test-mixue-npc.cjs M6
  await p.evaluate(() => { ZNpc.gambar = () => {}; });
  return p;
}
async function enterMixue(p) {
  await p.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); });
  await p.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 });
  await p.waitForFunction(() => { const d = ZLok.defs.mixue; return d.img.complete && d.img.naturalWidth && ZMixue.occR2[0].sprite.img.complete; }, null, { timeout: 15000 });
  await frames(p, 4);
}
const frames = (p, n = 3) => p.evaluate(n => new Promise(r => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const at = (p, x, y, dir) => p.evaluate(([x, y, dir]) => { P.x = x; P.y = y; P.dir = dir; P.moving = false; }, [x, y, dir]);
const A = async p => { await p.evaluate(() => interact()); await frames(p); };
async function finishTalk(p, max = 14) { for (let i = 0; i < max && await p.evaluate(() => !!dialog); i++) { await A(p); if (await p.evaluate(() => !!dialog)) await A(p); } }
const settle = async p => { let last = null; for (let i = 0; i < 40; i++) { await frames(p, 8); const c = await p.evaluate(() => Math.round(ZLok.view.camX) + ',' + Math.round(ZLok.view.camY)); if (c === last) break; last = c; } };

// In-page helpers (installed once per page): layer alpha masks, background reference, Zila cover measurement,
// a per-frame logger wrapped around render(), a BFS path on the game's blocked(), and a key-driven walker.
async function install(p) {
  await p.evaluate(() => {
    const d = ZLok.defs.mixue, occ = ZMixue.occR2, s = C.width / W;
    const T = window.__r2 = { s, occ, log: null, watch: null };
    // background at canvas resolution (reference: what the art looks like without Zila)
    const bg = document.createElement('canvas'); bg.width = C.width; bg.height = C.height;
    bg.getContext('2d').drawImage(d.img, 0, 0, C.width, C.height);
    T.bg = bg.getContext('2d').getImageData(0, 0, C.width, C.height).data;
    // each layer's alpha at canvas resolution, as a full-canvas Uint8 mask
    const tmp = document.createElement('canvas'); tmp.width = C.width; tmp.height = C.height; const tg = tmp.getContext('2d');
    T.alpha = occ.map(o => { const q = o.sprite; tg.clearRect(0, 0, C.width, C.height); tg.drawImage(q.img, q.sx, q.sy, q.w, q.h, q.x * s, q.y * s, q.w * s, q.h * s);
      const a = tg.getImageData(0, 0, C.width, C.height).data, m = new Uint8Array(C.width * C.height); for (let i = 0; i < m.length; i++) m[i] = a[i * 4 + 3]; return m; });
    // Zila's pixels: canvas vs the same frame drawn without her
    T.quiet = on => { if (on) { T.keepSpots = d.spots; d.spots = []; } else if (T.keepSpots) { d.spots = T.keepSpots; T.keepSpots = null; } };
    T.grab = () => X.getImageData(0, 0, C.width, C.height).data;
    T.zilaMask = () => {
      const savedD = dialog; dialog = ['…'];                       // no target highlight in the sample
      render(); const a = T.grab();
      const dp = drawPlayer; drawPlayer = () => {}; render(); drawPlayer = dp; const b = T.grab();
      dialog = savedD; render();
      const m = new Uint8Array(C.width * C.height); for (let i = 0; i < m.length; i++) { const j = i * 4; if (Math.abs(a[j] - b[j]) + Math.abs(a[j + 1] - b[j + 1]) + Math.abs(a[j + 2] - b[j + 2]) > 24) m[i] = 1; } return { m, a, b };
    };
    // Zila in front of / behind layer n at her current position. Behind: none of her pixels under the layer's opaque
    // pixels; beside the layer (inside its box, outside its alpha) she must still show.
    T.cover = (n) => {
      const L = occ[n - 1], al = T.alpha[n - 1], { m, a, b } = T.zilaMask();
      // what Zila would occupy if nothing covered her: the same mask with the occluders switched off
      const keep = d.occ; d.occ = []; const solo = T.zilaMask().m; d.occ = keep;
      const sa = { length: solo.length }; for (let i = 0; i < solo.length; i++) sa[i * 4 + 3] = solo[i] ? 255 : 0;
      let body = 0, under = 0, shownUnder = 0, edge = 0, shownEdge = 0, besideBox = 0, shownBeside = 0, halo = 0;
      const x0 = Math.floor(L.sprite.x * s), y0 = Math.floor(L.sprite.y * s), x1 = Math.ceil((L.sprite.x + L.sprite.w) * s), y1 = Math.ceil((L.sprite.y + L.sprite.h) * s);
      for (let i = 0; i < m.length; i++) {
        if (sa[i * 4 + 3] < 200) continue; body++;
        const x = i % C.width, y = (i / C.width) | 0, inBox = x >= x0 && x < x1 && y >= y0 && y < y1;
        if (al[i] >= 250) { under++; if (m[i]) shownUnder++; }
        else if (al[i] > 0) { edge++; if (m[i]) shownEdge++; }
        else if (inBox && !T.alpha.some((o, k) => k !== n - 1 && o[i] > 0)) { besideBox++; if (m[i]) shownBeside++; }
      }
      // halo: where Zila is hidden, the canvas must equal the bare background (layer pixels are the art's own)
      for (let i = 0; i < m.length; i++) if (al[i] >= 250 && sa[i * 4 + 3] >= 200 && !m[i]) { const j = i * 4; if (Math.abs(a[j] - T.bg[j]) + Math.abs(a[j + 1] - T.bg[j + 1]) + Math.abs(a[j + 2] - T.bg[j + 2]) > 12) halo++; }
      return { body, under, shownUnder, edge, shownEdge, besideBox, shownBeside, halo };
    };
    // per-frame logger: for each watched layer, how many of Zila's pixels show inside its opaque alpha.
    // Uses the pre-computed background: occluder pixels equal it, so a covered Zila pixel reads as background.
    const prevRender = render;
    render = function () {
      prevRender.apply(this, arguments);
      if (!T.log || currentMap !== 'mixue') return;
      const bx0 = Math.max(0, Math.floor((P.x - 34) * s)), by0 = Math.max(0, Math.floor((P.y - 104) * s)), bw = Math.min(C.width - bx0, Math.ceil(68 * s)), bh = Math.min(C.height - by0, Math.ceil(110 * s));
      const img = X.getImageData(bx0, by0, bw, bh).data; const rec = { t: performance.now(), x: P.x, y: P.y, L: {} };   // exact y: the depth rule compares it with the base
      for (let k = 0; k < occ.length; k++) {
        const o = occ[k].sprite; if (o.x > P.x + 34 || o.x + o.w < P.x - 34 || o.y > P.y + 6 || o.y + o.h < P.y - 104) continue;
        const al = T.alpha[k]; let n = 0, diff = 0;
        for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) { const gi = (by0 + yy) * C.width + bx0 + xx; if (al[gi] < 250) continue; n++; const j = (yy * bw + xx) * 4, g = gi * 4;
          if (Math.abs(img[j] - T.bg[g]) + Math.abs(img[j + 1] - T.bg[g + 1]) + Math.abs(img[j + 2] - T.bg[g + 2]) > 30) diff++; }
        if (n) rec.L[k + 1] = diff;
      }
      T.log.push(rec);
    };
    // BFS on the game's blocked() (6 u grid, 8 directions) — the route the walker follows
    T.path = (sx, sy, tx, ty) => {
      const st = 6, key = (x, y) => x + ',' + y, snap = v => Math.round(v / st) * st;
      const start = [snap(sx), snap(sy)], goal = [snap(tx), snap(ty)], prev = new Map([[key(...start), null]]), q = [start];
      const dirs = [[st, 0], [-st, 0], [0, st], [0, -st], [st, st], [st, -st], [-st, st], [-st, -st]];
      let found = null;
      while (q.length) { const [x, y] = q.shift(); if (Math.hypot(x - goal[0], y - goal[1]) <= st) { found = [x, y]; break; }
        for (const [dx, dy] of dirs) { const n = [x + dx, y + dy], k = key(...n); if (prev.has(k) || blocked(...n) || (dx && dy && (blocked(x + dx, y) || blocked(x, y + dy)))) continue; prev.set(k, [x, y]); q.push(n); } }
      if (!found) return null;
      const out = []; for (let c = found; c; c = prev.get(key(...c))) out.unshift({ x: c[0], y: c[1] });
      // keep corners only
      return out.filter((c, i) => i === 0 || i === out.length - 1 || (out[i + 1].x - c.x) !== (c.x - out[i - 1].x) || (out[i + 1].y - c.y) !== (c.y - out[i - 1].y));
    };
    // walker: holds the arrow keys toward the next corner (the same keys map the keyboard handler writes)
    T.walk = (pts, run) => new Promise(res => {
      const ks = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']; let i = 0, guard = 0, last = { x: P.x, y: P.y, n: 0 };
      const step = () => {
        ks.forEach(k => keys[k] = false); keys.ShiftLeft = !!run;
        if (i >= pts.length || ++guard > 4000) { keys.ShiftLeft = false; res({ done: i >= pts.length, x: P.x, y: P.y }); return; }
        const t = pts[i], dx = t.x - P.x, dy = t.y - P.y;
        if (Math.hypot(dx, dy) < 4) { i++; requestAnimationFrame(step); return; }
        if (Math.abs(dx) > 2) keys[dx > 0 ? 'ArrowRight' : 'ArrowLeft'] = true;
        if (Math.abs(dy) > 2) keys[dy > 0 ? 'ArrowDown' : 'ArrowUp'] = true;
        if (Math.hypot(P.x - last.x, P.y - last.y) < 0.01) { if (++last.n > 30) { if (Math.abs(dx) <= 8 && Math.abs(dy) <= 8) { P.x = t.x; P.y = t.y; } i++; last.n = 0; } } else last.n = 0;
        last.x = P.x; last.y = P.y;
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  });
}
// analyse a per-frame log: for every layer, the frames where Zila overlaps it; expected behind iff P.y < base (ties: behind)
function analyse(log, onlyLayers) {
  // per layer: frames where Zila overlaps it; "wrong" = feet above the base (behind) yet her pixels show through;
  // "blips" = a 1–2 frame flip of shown/hidden with no base crossing around it (flicker / sudden depth change)
  const per = {}, seq = {};
  for (const r of log) for (const [n, diff] of Object.entries(r.L)) {
    if (onlyLayers && !onlyLayers.includes(+n)) continue;
    (seq[n] = seq[n] || []).push({ y: r.y, diff });
  }
  for (const [n, s] of Object.entries(seq)) {
    const L = MAN.layers[n - 1], e = per[n] = { id: L.id, base: L.base, frames: s.length, wrong: 0, maxShownBehind: 0, crossings: 0, switches: 0, blips: 0 };
    const shown = s.map(f => f.diff > 6), behind = s.map(f => f.y <= L.base);
    for (let i = 0; i < s.length; i++) {
      if (behind[i] && shown[i]) { e.wrong++; e.maxShownBehind = Math.max(e.maxShownBehind, s[i].diff); (e.wrongAt = e.wrongAt || []).push([s[i].y, s[i].diff, i ? s[i - 1].y : null]); }
      if (i && behind[i] !== behind[i - 1]) e.crossings++;
      if (i && shown[i] !== shown[i - 1]) e.switches++;
      for (const w of [1, 2]) if (i >= 1 && i + w < s.length && shown[i - 1] === shown[i + w] && shown[i] !== shown[i - 1]
        && behind.slice(i - 1, i + w + 1).every(b => b === behind[i]) && Math.max(s[i - 1].diff, s[i + w].diff) > 40) { e.blips++; break; }
    }
  }
  return per;
}

(async () => {
  const srv = await serve(), browser = await chromium.launch();
  const report = { results, layers: {}, dynamic: {}, route: {}, points: {}, camera: {} };

  // ================================================================== desktop (1:1 world pixels on a 1536×1024 canvas)
  const p = await open(browser, srv, { vp: { width: 1536, height: 1024 }, video: VIDEO ? { width: 1152, height: 768 } : null });
  ok('R2 is the default layout; ?mixue=p1 and ?lok=lama remain', await p.evaluate(() => ZMixue.layout === 'r2' && !ZLok.off));
  await enterMixue(p);
  const load = await p.evaluate(() => { const d = ZLok.defs.mixue, a = ZMixue.occR2[0].sprite.img;
    return { bg: d.img.src.replace(/^.*\/assets\//, ''), size: [d.img.naturalWidth, d.img.naturalHeight], world: [W, H], canvas: [C.width, C.height], atlas: [a.naturalWidth, a.naturalHeight],
      occ: d.occ.length, sprites: d.occ.filter(o => o.sprite && !o.rects).length, area: d.area, walk: d.walk, solids: d.solids.length, spots: d.spots.filter(s => !/^npc-/.test(s.id)).map(s => s.id), npcSpots: d.spots.filter(s => /^npc-/.test(s.id)).map(s => s.id), at: [P.x, P.y, P.dir] }; });
  ok('R2 art at its original size (1536×1024 = world, 1 px = 1 u, no rescale)', load.bg === 'mixue-hd/latar-a2-r2.webp' && load.size.join() === '1536,1024' && load.world.join() === '1536,1024', load);
  ok('26 per-pixel occluders from the atlas, no box occluders', load.occ === 26 && load.sprites === 26 && load.atlas.join() === MAN.atlasSize.join(), { occ: load.occ, sprites: load.sprites, atlas: load.atlas });
  ok('A2 camera area 126..1412 × 40..950, A2 walk + 23 solids, six playable spots + the bin (P1.3, only with empties in hand)', load.area.l === 126 && load.area.t === 40 && load.area.r === 1412 && load.area.b === 950 && load.solids === 23 && load.spots.join() === 'kasir,ambil,meja2,meja4,snowking,pintu,sampah', load);
  ok('entry: travel lands at the A2 door facing in, on a legal floor point', load.at[1] > 880 && load.at[2] === 'up' && !(await p.evaluate(() => blocked(P.x, P.y))), load.at);
  const sp = await p.evaluate(() => { const o = {}; for (const shift of [false, true]) { P.x = 700; P.y = 700; P.dir = 'right'; Object.keys(keys).forEach(k => keys[k] = false); keys.ArrowRight = true; if (shift) keys.ShiftLeft = true; const x0 = P.x; for (let i = 0; i < 30; i++) update(1 / 60); o[shift ? 'run' : 'walk'] = +((P.x - x0) / .5).toFixed(1); Object.keys(keys).forEach(k => keys[k] = false); update(1 / 60); } return o; });
  ok('walk 110 u/s, Shift 165 u/s (unchanged)', Math.abs(sp.walk - 110) < 1 && Math.abs(sp.run - 165) < 1.5, sp);
  const scale = await p.evaluate(() => { const seen = []; const o = X.drawImage; X.drawImage = function (im) { if (im && /v2-temp\//.test(im.src || '')) seen.push([...arguments].slice(-2)); return o.apply(this, arguments); }; try { P.x = 768; P.y = 700; drawPlayer(); } finally { X.drawImage = o; } return seen; });
  ok('Zila drawn with sprite D at the approved size (same call as the bedroom)', scale.length > 0, scale);
  await install(p);

  // ------------------------------------------------ 2. per-pixel occlusion, every layer
  const pos = await p.evaluate(() => {
    const T = __r2, s = T.s, out = {};
    for (const o of T.occ) {
      const q = o.sprite, al = T.alpha[o.n - 1];
      const opaqueIn = (fx, fy) => { let n = 0; for (let y = fy - 96; y <= fy; y += 4) for (let x = fx - 20; x <= fx + 20; x += 4) { const i = Math.round(y * s) * C.width + Math.round(x * s); if (i >= 0 && i < al.length && al[i] >= 250) n++; } return n; };
      const pick = (y0, y1) => { let best = null; for (let y = y0; y <= y1; y += 2) for (let x = q.x - 30; x <= q.x + q.w + 30; x += 3) { if (blocked(x, y)) continue; const n = opaqueIn(x, y); if (n > 2 && (!best || n > best.n)) best = { x, y, n }; } return best; };
      const behind = pick(o.base - 40, o.base - 1), front = pick(o.base + 1, o.base + 44);
      out[o.n] = { behind, front };
    }
    return out;
  });
  const layerRows = [];
  for (const L of MAN.layers) {
    const r = { id: L.id, base: L.base };
    for (const side of ['behind', 'front']) {
      const q = pos[L.n][side];
      if (!q) { r[side] = null; continue; }
      await at(p, q.x, q.y, side === 'behind' ? 'down' : 'up');
      r[side] = { at: [q.x, q.y], ...(await p.evaluate(n => __r2.cover(n), L.n)) };
    }
    // the layer pixels are the background's own pixels (no halo by construction) — check it on the canvas too
    layerRows.push(r); report.layers[L.n] = r;
  }
  const reachBehind = layerRows.filter(r => r.behind);
  ok('behind every occluder Zila can reach: hidden exactly under its opaque pixels (0 shown)', reachBehind.every(r => r.behind.shownUnder === 0),
    reachBehind.map(r => r.id + ':' + r.behind.shownUnder + '/' + r.behind.under));
  ok('no box: beside an occluder (inside its box, outside its alpha) Zila stays visible', reachBehind.filter(r => r.behind.besideBox > 50).every(r => r.behind.shownBeside / r.behind.besideBox > 0.9),
    reachBehind.filter(r => r.behind.besideBox > 50).map(r => r.id + ':' + r.behind.shownBeside + '/' + r.behind.besideBox));
  ok('no halo: where Zila is hidden the canvas equals the bare painting', reachBehind.every(r => r.behind.halo === 0), reachBehind.map(r => r.id + ':' + r.behind.halo));
  const fronts = layerRows.filter(r => r.front);
  ok('in front of every occluder Zila covers it (not cut by the layer)', fronts.every(r => r.front.under === 0 || r.front.shownUnder / r.front.under > 0.97),
    fronts.map(r => r.id + ':' + r.front.shownUnder + '/' + r.front.under));
  const noBehind = layerRows.filter(r => !r.behind).map(r => r.id);
  ok('layers with no legal standing point behind them: counter / back-wall pieces and corner plants (side contact only, checked on the route)', noBehind.every(id => /kasir|mesin|freezer|etalase|meja-ambil|rak-gelas|tempat-sampah|tiang-atas|tanaman/.test(id)), noBehind);

  // ------------------------------------------------ 3. dynamic crossings with held arrow keys
  // pick, per reachable layer, a column beside its footprint where Zila can walk straight across the base line
  const cols = await p.evaluate(() => {
    const T = __r2, s = T.s, out = {};
    for (const o of T.occ) {
      const q = o.sprite, al = T.alpha[o.n - 1];
      const over = (fx, fy) => { let n = 0; for (let y = fy - 96; y <= fy; y += 4) for (let x = fx - 24; x <= fx + 24; x += 4) { const i = Math.round(y * s) * C.width + Math.round(x * s); if (i >= 0 && i < al.length && al[i] >= 250) n++; } return n; };
      let best = null;
      for (let x = q.x - 20; x <= q.x + q.w + 20; x += 2) {
        let free = true; for (let y = o.base - 22; y <= o.base + 22; y += 2) if (blocked(x, y)) { free = false; break; }
        if (!free) continue; const n = over(x, o.base - 4); if (n > 3 && (!best || n > best.n)) best = { x, n };
      }
      if (best) out[o.n] = best.x;
    }
    return out;
  });
  const dyn = {};
  for (const L of MAN.layers) {
    const x = cols[L.n]; if (x === undefined) continue;
    await at(p, x, L.base + 20, 'up'); await frames(p, 3);
    await p.evaluate(() => { __r2.quiet(true); __r2.log = []; });
    await p.keyboard.down('ArrowUp');
    await p.waitForFunction(b => P.y < b - 18, L.base, { timeout: 4000 }).catch(() => {});
    await p.keyboard.up('ArrowUp'); await frames(p, 4);
    await p.keyboard.down('ArrowDown');
    await p.waitForFunction(b => P.y > b + 18, L.base, { timeout: 4000 }).catch(() => {});
    await p.keyboard.up('ArrowDown'); await frames(p, 4);
    const log = await p.evaluate(() => { const l = __r2.log; __r2.log = null; __r2.quiet(false); return l; });
    const a = analyse(log, [L.n])[L.n] || { frames: 0 };
    dyn[L.n] = { x, ...a, xDrift: +(Math.max(...log.map(r => r.x)) - Math.min(...log.map(r => r.x))).toFixed(1) };
  }
  report.dynamic = dyn;
  const dynList = Object.entries(dyn);
  ok('dynamic: Zila walked across the base line of ' + dynList.length + ' occluders with held keys (both ways)', dynList.length >= 8 && dynList.every(([, e]) => e.crossings >= 2),
    Object.fromEntries(dynList.map(([n, e]) => [n + ' ' + e.id, e.crossings])));
  ok('dynamic: every frame matches the depth rule (no wrong frame, no 1–2 frame flicker)', dynList.every(([, e]) => e.wrong === 0 && e.blips === 0),
    Object.fromEntries(dynList.map(([n, e]) => [n, { f: e.frames, wrong: e.wrong, blips: e.blips, sw: e.switches, cr: e.crossings }])));

  // ------------------------------------------------ 4. whole-interior walk (recorded)
  const route = [
    ['pintu', 768, 900], ['tengah', 768, 700], ['kasir', 732, 480], ['ambil', 786, 492], ['tong sampah', 1000, 440], ['tanaman kanan belakang', 1225, 452],
    ['belakang Snow King', 1322, 578], ['depan Snow King', 1300, 700], ['tanaman kanan depan', 1290, 866], ['kursi T4', 1150, 876], ['belakang T4', 1150, 700],
    ['pasangan (T3)', 912, 744], ['belakang T3', 966, 500], ['tiang antrean', 637, 560], ['fadil', 726, 654], ['tanaman kiri belakang', 228, 425],
    ['belakang T1', 264, 470], ['rara (T1)', 318, 618], ['depan T1', 264, 650], ['belakang T2', 385, 698], ['kursi T2', 385, 862], ['tanaman kiri depan', 236, 868], ['pintu', 768, 900],
  ];
  await at(p, 768, 900, 'up'); await frames(p, 3);
  await p.evaluate(() => { __r2.quiet(true); __r2.log = []; });
  const legs = [];
  for (let i = 1; i < route.length; i++) {
    const [name, tx, ty] = route[i];
    const pts = await p.evaluate(([tx, ty]) => __r2.path(P.x, P.y, tx, ty), [tx, ty]);
    if (!pts) { legs.push({ name, path: false }); continue; }
    const r = await p.evaluate(pts => __r2.walk(pts, false), pts);
    legs.push({ name, path: true, done: r.done, end: [Math.round(r.x), Math.round(r.y)], miss: Math.round(Math.hypot(r.x - tx, r.y - ty)) });
  }
  const rlog = await p.evaluate(() => { const l = __r2.log; __r2.log = null; __r2.quiet(false); return l; });
  const ra = analyse(rlog);
  report.route = { legs, frames: rlog.length, layers: ra };
  ok('route: door → counters → every table → Snow King → plants → queue posts → door, on foot', legs.every(l => l.path && l.done && l.miss <= 16), legs);
  ok('route: ' + Object.keys(ra).length + ' occluders met on the way, every frame follows the depth rule, no flicker',
    Object.values(ra).every(e => e.wrong === 0 && e.blips === 0), Object.fromEntries(Object.entries(ra).map(([n, e]) => [n + ' ' + e.id, [e.frames, e.wrong, e.blips, e.crossings]])));
  for (const [n, e] of Object.entries(ra)) if (e.wrongAt) console.log('  wrong frames layer', n, e.id, JSON.stringify(e.wrongAt));
  const fps = rlog.length > 2 ? +((rlog.length - 1) / ((rlog[rlog.length - 1].t - rlog[0].t) / 1000)).toFixed(1) : 0;
  report.route.fpsWithLogger = fps;

  // ------------------------------------------------ 5. points: order flow, seats, Snow King, NPC points, door
  const go = async (x, y, dir) => { const pts = await p.evaluate(([x, y]) => __r2.path(P.x, P.y, x, y), [x, y]); if (pts) await p.evaluate(pts => __r2.walk(pts, true), pts); await at(p, x, y, dir); await frames(p, 4); return !!pts; };
  const tgt = () => p.evaluate(() => ({ id: ZLok.target && ZLok.target.id, verb: interactBtn.textContent }));
  const pts = report.points;
  pts.kasir = { walked: await go(732, 480, 'up'), ...(await tgt()) };
  await A(p); await finishTalk(p); await p.waitForTimeout(250);
  // P1.2: the kasir opens the catalog (kota/toko/katalog.js via kota/mixue-toko.js); order one Boba Sundae through it, paid virtually
  const sheetOn = await p.evaluate(() => document.getElementById('mxShop').classList.contains('on'));
  await p.screenshot({ path: OUT + 'desktop-kasir-menu.jpg', quality: 84 });
  await p.evaluate(() => { ZMixuePesan.add(ZMixuePesan.byId['boba-sundae'], null, [], 1); document.querySelector('.tkTab.on').click(); document.querySelector('.tkBar .tkPrimary').click(); }); await frames(p, 2);
  await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').click()); await frames(p, 2);
  await p.evaluate(() => document.querySelector('.tkMethod[data-m="qris"]').click()); await frames(p, 2);
  await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').click()); await p.waitForSelector('.tkQN', { timeout: 4000 });
  await p.evaluate(() => document.querySelector('.tkBar .tkPrimary').click()); await frames(p, 3); await finishTalk(p);
  ok('kasir: walk there, "Pesan", menu, order placed', pts.kasir.walked && pts.kasir.id === 'kasir' && pts.kasir.verb === 'Pesan' && sheetOn && await p.evaluate(() => ZMixue.state.stage === 'ordered'), pts.kasir);
  pts.ambil = { walked: await go(786, 492, 'up'), ...(await tgt()) };
  await A(p); const early = await p.evaluate(() => dialog && dialog[0]); await finishTalk(p);
  await p.evaluate(() => { ZMixue.state.readyAt = performance.now(); }); await p.waitForFunction(() => ZMixue.state.stage === 'ready', null, { timeout: 4000 }); await frames(p, 6);
  await p.evaluate(() => { ZDialog.hide && ZDialog.hide(); });
  pts.ambilReady = await tgt();
  await p.screenshot({ path: OUT + 'desktop-ambil-siap.jpg', quality: 84 });
  const cup = await p.evaluate(() => { const ss = []; const o = X.drawImage; X.drawImage = function (im) { if (im && (im instanceof HTMLCanvasElement || /mixue/.test(im.src || '')) && arguments.length === 5) ss.push([arguments[1], arguments[2]].map(Math.round)); return o.apply(this, arguments); }; try { render(); } finally { X.drawImage = o; } return ss; });
  await A(p); await finishTalk(p);
  ok('pickup counter: "Cek" while waiting (refused), "Ambil" when called, cup drawn on the A2 counter, Zila carries it',
    pts.ambil.id === 'ambil' && /dibikin/.test(early || '') && pts.ambilReady.verb === 'Ambil' && cup.some(([x, y]) => x > 800 && x < 940 && y > 260 && y < 360) && await p.evaluate(() => ZMixue.state.stage === 'carry'), { ...pts.ambil, ready: pts.ambilReady, cup });
  pts.meja4 = { walked: await go(1150, 876, 'up'), ...(await tgt()) };
  pts.meja2 = { walked: await go(385, 862, 'up'), ...(await tgt()) };
  ok('both A2 seats (T2, T4) reachable, facing the table offers "Duduk" with the order', pts.meja2.walked && pts.meja4.walked && pts.meja2.id === 'meja2' && pts.meja4.id === 'meja4' && pts.meja2.verb === 'Duduk' && pts.meja4.verb === 'Duduk', { meja2: pts.meja2, meja4: pts.meja4 });
  await A(p);   // P1.3: sit, the order goes on the table, the table sheet opens; eat it in the eat panel (spoon)
  await p.waitForFunction(() => !ZMixue.state.slide && ZUI.sheetApi.open, null, { timeout: 5000 }).catch(() => {});
  await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="makan-0"]').click()); await frames(p, 3);
  for (let i = 0; i < 12 && await p.evaluate(() => ZMixueToko.makan.isOpen); i++) {
    await p.waitForFunction(() => !ZMixueToko.makan.busy, null, { timeout: 5000 });
    if (i === 2) await p.screenshot({ path: OUT + 'desktop-makan-T2.jpg', quality: 84 });
    await p.evaluate(() => ZMixueToko.makan.step()); await frames(p, 2);
  }
  // the empty cup goes back on the table: clean the table, carry it to the bin next to the pickup counter
  await p.waitForFunction(() => ZUI.sheetApi.open && !!document.querySelector('#zuActs .zuAct[data-act="bersihkan"]'), null, { timeout: 5000 }).catch(() => {});
  await p.evaluate(() => document.querySelector('#zuActs .zuAct[data-act="bersihkan"]').click());
  await p.waitForFunction(() => !ZMixue.state.slide, null, { timeout: 5000 }); await finishTalk(p);
  pts.sampah = { walked: await go(990, 415, 'up'), ...(await tgt()) };
  await A(p); await finishTalk(p); await frames(p, 4);
  const done = await p.evaluate(() => ({ stage: ZMixue.state.stage, ate: ZMixue.state.ate, thrown: ZMixue.state.thrown, onTable: ZMixueToko.meja.items('meja2').length }));
  ok('order flow end to end on R2: catalog, virtual payment, pickup, seat, eaten with the spoon, table cleaned, cup in the bin',
    done.stage === 'none' && done.ate === 1 && done.thrown === 1 && done.onTable === 0 && pts.sampah.id === 'sampah' && pts.sampah.verb === 'Buang', { done, sampah: pts.sampah });
  await go(1150, 876, 'up'); const t4empty = await tgt(); await A(p); const t4line = await p.evaluate(() => dialog && dialog[0]); await finishTalk(p);
  ok('empty-handed at T4: "Lihat" with a real line', t4empty.id === 'meja4' && t4empty.verb === 'Lihat' && /kosong/.test(t4line || ''), { t4empty, t4line });
  pts.snowking = { walked: await go(1266, 726, 'up'), ...(await tgt()) };
  await A(p); const snowLine = await p.evaluate(() => dialog && dialog[0]); await finishTalk(p);
  ok('Snow King: reachable, "Foto", own line', pts.snowking.walked && pts.snowking.id === 'snowking' && /Snow King/.test(snowLine || ''), { ...pts.snowking, snowLine });
  // NPC points: no NPC art yet → not active; reach the stand point and check targeting with the point switched on
  const npc = {};
  for (const n of await p.evaluate(() => ZMixue.npcPoints.map(o => ({ id: o.id, stand: o.stand })))) {
    const walked = await go(n.stand[0], n.stand[1], 'up');
    const r = await p.evaluate(id => { const d = ZLok.defs.mixue, o = ZMixue.npcPoints.find(q => q.id === id); const keep = d.spots; d.spots = keep.concat([o]);
      const best = []; for (const dir of ['up', 'left', 'right', 'down']) { P.dir = dir; P.moving = false; update(1 / 60); render(); if (ZLok.target && ZLok.target.id === id) best.push(dir); }
      d.spots = keep; return best; }, n.id);
    npc[n.id] = { walked, targetedFacing: r };
  }
  pts.npc = npc;
  ok('three NPC points (inactive, no NPC art): stand point reached on foot, point targeted from it', Object.values(npc).every(v => v.walked && v.targetedFacing.length > 0), npc);
  const steps = await p.evaluate(() => ZMixue.def.steps().map(s => s[0]));
  ok('deck steps: no "Ngobrol" while there are no NPCs', !steps.some(s => /Ngobrol/.test(s)), steps);
  pts.pintu = { walked: await go(768, 900, 'down'), ...(await tgt()) };
  await A(p); const menu = await p.evaluate(() => travelMenuOpen);
  await p.evaluate(() => chooseTravel('room'));

  await p.waitForFunction(() => currentMap === 'room' && !travelBusy, null, { timeout: 15000 }); await frames(p, 4);
  const back = await p.evaluate(() => ({ zl: document.body.classList.contains('zl-on'), zr: document.body.classList.contains('zr-room'), speed: (update(1 / 60), P.speed) }));
  ok('exit: door "Keluar" → travel menu → bedroom (location layer off, speed 110)', pts.pintu.id === 'pintu' && pts.pintu.verb === 'Keluar' && menu && !back.zl && back.zr && back.speed === 110, { door: pts.pintu, menu, back });
  await enterMixue(p);
  const re = await p.evaluate(() => { const y0 = P.y; Object.keys(keys).forEach(k => keys[k] = false); keys.ArrowUp = true; for (let i = 0; i < 40; i++) update(1 / 60); keys.ArrowUp = false; return { y0, y1: Math.round(P.y), stage: ZMixue.state.stage }; });
  ok('re-entry: back at the door, walks in, state reset for a new order', re.y0 > 880 && re.y1 < re.y0 - 50 && re.stage === 'none', re);
  ok('no JavaScript errors (desktop)', p.errs.length === 0, p.errs);
  const vDesk = VIDEO ? await p.video().path() : null; await p.ctx.close();
  if (vDesk) fs.renameSync(vDesk, OUT + 'video/desktop-r2-gameplay.webm');

  // ================================================================== phones (Samsung A05 class, DPR 2)
  const shots = { kasir: [732, 480, 'up'], ambil: [786, 492, 'up'], 'kursi-T2': [385, 862, 'up'], 'belakang-T2': [385, 698, 'down'], 'kursi-T4': [1150, 876, 'up'],
    'belakang-snowking': [1322, 578, 'down'], 'depan-snowking': [1266, 726, 'up'], 'tiang-antrean': [637, 560, 'left'], 'tanaman-kiri-depan': [236, 868, 'left'], pintu: [768, 900, 'up'] };
  for (const [tag, vp] of [['a05-portrait', { width: 360, height: 800 }], ['a05-landscape', { width: 800, height: 360 }]]) {
    const q = await open(browser, srv, { vp, mobile: true, dsf: 2, video: VIDEO && tag === 'a05-portrait' ? { width: 360, height: 800 } : null });
    await enterMixue(q);
    const cam = {};
    for (const [n, s] of Object.entries(shots)) {
      await at(q, ...s); await settle(q);
      cam[n] = await q.evaluate(() => { const v = ZLok.view; return { k: +v.k.toFixed(3), camX: Math.round(v.camX), camY: Math.round(v.camY), viewW: Math.round(v.viewW), viewH: Math.round(v.viewH) }; });
      await q.screenshot({ path: OUT + tag + '-' + n + '.jpg', quality: 84 });
    }
    report.camera[tag] = cam;
    if (tag === 'a05-portrait') {
      const inV = (f, [x, y, w, h]) => x >= f.camX && x + w <= f.camX + f.viewW && y >= f.camY && y + h <= f.camY + f.viewH;
      ok('A05 portrait: scale k 0.633 (as P1/A2 preview), both counters in view at the kasir and at the pickup',
        Math.abs(cam.kasir.k - 0.633) < 0.002 && inV(cam.kasir, [570, 330, 140, 56]) && inV(cam.kasir, [805, 346, 130, 54]) && inV(cam.ambil, [570, 330, 140, 56]) && inV(cam.ambil, [805, 346, 130, 54]), { kasir: cam.kasir, ambil: cam.ambil });
      ok('A05 portrait: Snow King in view when Zila is at it', inV(cam['depan-snowking'], [1290, 486, 60, 147]), cam['depan-snowking']);
      // tap-to-walk on every playable point, from the door
      const taps = {};
      for (const [id, x, y] of [['kasir', 640, 358], ['ambil', 870, 373], ['meja2', 385, 767], ['meja4', 1150, 782], ['snowking', 1320, 585]]) {
        await q.evaluate(id => { if (id === 'ambil') { ZMixue.state.stage = 'ready'; ZMixue.state.tray = [{ product: ZMixuePesan.byId['boba-sundae'], size: null, toppings: [] }]; ZMixue.state.ticket = 1; } }, id);   // the pickup only exists with an order
        await at(q, 768, 900, 'up'); await settle(q);
        const scr = await q.evaluate(([x, y]) => { const v = ZLok.view, r = C.getBoundingClientRect(), sr = shell.getBoundingClientRect(); return { x: sr.left + v.ox + (x - v.camX) * v.k, y: sr.top + v.oy + (y - v.camY) * v.k, top: r.top, bottom: r.bottom }; }, [x, y]);
        let onScreen = scr.y > scr.top && scr.y < scr.bottom && scr.x > 0 && scr.x < 360;
        if (!onScreen) { // walk closer first (the point is outside the camera from the door)
          await at(q, Math.max(300, Math.min(1250, x)), 700, 'up'); await settle(q);
          Object.assign(scr, await q.evaluate(([x, y]) => { const v = ZLok.view, sr = shell.getBoundingClientRect(); return { x: sr.left + v.ox + (x - v.camX) * v.k, y: sr.top + v.oy + (y - v.camY) * v.k }; }, [x, y]));
        }
        await q.touchscreen.tap(scr.x, scr.y);
        const shopOn = () => document.getElementById('mxShop') && document.getElementById('mxShop').classList.contains('on');
        await q.waitForFunction(() => !!dialog || document.getElementById('zuSheet').classList.contains('on') || !!document.querySelector('#mxShop.on'), null, { timeout: 9000 }).catch(() => {});
        taps[id] = await q.evaluate(() => ({ dialog: dialog && dialog[0], sheet: document.getElementById('zuSheet').classList.contains('on') || !!document.querySelector('#mxShop.on'), at: [Math.round(P.x), Math.round(P.y)] }));
        await finishTalk(q); await q.waitForTimeout(300);
        if (id === 'kasir') { await q.waitForFunction(shopOn, null, { timeout: 4000 }).catch(() => {}); taps[id].shop = await q.evaluate(shopOn); await q.screenshot({ path: OUT + tag + '-tap-kasir.jpg', quality: 84 }).catch(() => {}); }
        await q.evaluate(() => { if (document.querySelector('#mxShop.on')) ZMixuePesan.close(false); });   // kasir: the catalog follows the greeting
        await q.evaluate(() => { ZMixue.state.stage = 'none'; ZMixue.state.item = null; ZMixue.state.tray = []; mixueSelected = null; });
      }
      ok('A05 portrait: tap-to-walk reaches every playable point and opens it', Object.values(taps).every(t => t.dialog || t.sheet), taps);
      report.points.taps = taps;
      // walk recording on the phone: door → kasir → pickup → T4 → Snow King → T2 → door
      await install(q);
      await at(q, 768, 900, 'up'); await settle(q);
      for (const [x, y] of [[732, 480], [786, 492], [1150, 876], [1322, 578], [1266, 726], [637, 560], [385, 698], [385, 862], [768, 900]]) {
        const pp = await q.evaluate(([x, y]) => __r2.path(P.x, P.y, x, y), [x, y]); if (pp) await q.evaluate(pp => __r2.walk(pp, false), pp);
      }
      const fpsPhone = await q.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { if (++n >= 120) r(+(n / ((performance.now() - t0) / 1000)).toFixed(1)); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
      report.camera.fpsPortraitHeadless = fpsPhone;
    } else {
      const hud = await q.evaluate(() => { const a = interactBtn.getBoundingClientRect(); return { a: [a.left, a.top, a.right, a.bottom].map(Math.round), canvas: (r => [r.left, r.top, r.right, r.bottom].map(Math.round))(C.getBoundingClientRect()) }; });
      ok('A05 landscape: whole room visible, A button on screen', cam.kasir.viewW >= 1536 - 1 && hud.a[2] <= 800 && hud.a[3] <= 360, { cam: cam.kasir, hud });
    }
    ok('no JavaScript errors (' + tag + ')', q.errs.length === 0, q.errs);
    const v = VIDEO && tag === 'a05-portrait' ? await q.video().path() : null; await q.ctx.close();
    if (v) fs.renameSync(v, OUT + 'video/a05-portrait-r2-gameplay.webm');
  }

  // ================================================================== 7. Bedroom V2 vs Mixue R2, same camera scale
  {
    const q = await open(browser, srv, { vp: { width: 1536, height: 1024 } });
    await at(q, 760, 760, 'down'); await frames(q, 6);
    await q.evaluate(() => { dialog = ['…']; render(); });
    const room = await q.evaluate(() => C.toDataURL('image/png'));
    await q.evaluate(() => { dialog = null; });
    await enterMixue(q);
    await at(q, 385, 698, 'down'); await frames(q, 6); await q.evaluate(() => { dialog = ['…']; render(); });
    const mix = await q.evaluate(() => C.toDataURL('image/png'));
    await q.evaluate(() => { dialog = null; });
    // compose side by side at 1 world px = 1 canvas px (same scale), crop 640×560 around Zila; plus close-ups
    const comp = await q.evaluate(async ([room, mix]) => {
      const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
      const [a, b] = await Promise.all([load(room), load(mix)]); const c = document.createElement('canvas'); c.width = 1300; c.height = 620; const g = c.getContext('2d');
      g.fillStyle = '#1a1020'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false;
      g.drawImage(a, 440, 400, 640, 560, 0, 50, 640, 560); g.drawImage(b, 65, 340, 640, 560, 660, 50, 640, 560);
      g.fillStyle = '#ffd5e6'; g.font = 'bold 22px monospace'; g.fillText('Bedroom V2 (runtime, 1:1)', 10, 32); g.fillText('Mixue R2 (runtime, 1:1)', 670, 32);
      return c.toDataURL('image/jpeg', 0.9);
    }, [room, mix]);
    fs.writeFileSync(OUT + 'kamar-v2-vs-mixue-r2.jpg', Buffer.from(comp.split(',')[1], 'base64'));
    // close-ups (2×) of layers 06 glass rack, 13 T2 front chair, 23 / 24 front plants: Zila at the legal point with the
    // most overlap behind the object (from the per-layer check above; side contact where nothing is behind) and in front
    await install(q);
    const tiles = [];
    for (const n of [6, 13, 23, 24]) {
      const L = MAN.layers[n - 1], r = report.layers[n];
      const side = await q.evaluate(([n, base]) => {           // legal point with Zila's body touching the layer, feet above / below the base
        const T = __r2, o = T.occ[n - 1].sprite, al = T.alpha[n - 1], s = T.s;
        const hit = (fx, fy) => { let k = 0; for (let y = fy - 96; y <= fy; y += 3) for (let x = fx - 24; x <= fx + 24; x += 3) { const i = Math.round(y * s) * C.width + Math.round(x * s); if (i >= 0 && i < al.length && al[i] >= 250) k++; } return k; };
        const best = (y0, y1) => { let b = null; for (let y = y0; y <= y1; y += 2) for (let x = o.x - 40; x <= o.x + o.w + 40; x += 2) { if (blocked(x, y)) continue; const k = hit(x, y); if (k > 0 && (!b || k > b.k)) b = { x, y, k }; } return b; };
        return { behind: best(base - 44, base - 1), front: best(base + 1, base + 60) };
      }, [n, L.base]);
      for (const which of ['behind', 'front']) {
        let pt = side[which];
        if (!pt && n === 6 && which === 'front') pt = await q.evaluate(() => { for (let y = 404; y < 470; y += 2) if (!blocked(870, y)) return { x: 870, y }; return null; });   // the rack stands behind the pickup counter: Zila at the counter
        if (!pt) { tiles.push({ L, which, none: true }); continue; }
        await at(q, pt.x, pt.y, which === 'behind' ? 'down' : 'up'); await frames(q, 4); await q.evaluate(() => { dialog = ['…']; render(); });
        tiles.push({ L, which, at: [pt.x, pt.y], png: await q.evaluate(() => C.toDataURL('image/png')) }); await q.evaluate(() => { dialog = null; });
      }
    }
    const sheet = await q.evaluate(async tiles => {
      const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
      const T = 260, Z = 2, c = document.createElement('canvas'); c.width = 2 * T * Z + 30; c.height = 4 * (T * Z + 46) + 10; const g = c.getContext('2d');
      g.fillStyle = '#1a1020'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.font = 'bold 15px monospace';
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i], ox = (i % 2) * (T * Z + 10) + 10, oy = ((i / 2) | 0) * (T * Z + 46) + 36;
        g.fillStyle = '#ffd5e6'; g.fillText(String(t.L.n).padStart(2, '0') + ' ' + t.L.id + ' · Zila ' + (t.which === 'behind' ? 'di belakang' : 'di depan') + (t.at ? ' (' + t.at.join(',') + ')' : '') + ' · 2×', ox, oy - 10);
        if (t.none) { g.fillStyle = '#5a4060'; g.fillRect(ox, oy, T * Z, T * Z); g.fillStyle = '#ffd5e6'; g.fillText('tidak ada titik legal di ' + (t.which === 'behind' ? 'belakang' : 'depan') + ' objek ini', ox + 20, oy + T * Z / 2); g.fillText(t.which === 'behind' ? '(menempel dinding / di balik konter)' : '(menempel dinding bawah)', ox + 20, oy + T * Z / 2 + 24); continue; }
        const im = await load(t.png);
        const ux0 = Math.min(t.L.x, t.at[0] - 30), uy0 = Math.min(t.L.y, t.at[1] - 104), ux1 = Math.max(t.L.x + t.L.w, t.at[0] + 30), uy1 = Math.max(t.L.y + t.L.h, t.at[1] + 6);
        const cx = Math.max(0, Math.min(1536 - T, (ux0 + ux1) / 2 - T / 2)), cy = Math.max(0, Math.min(1024 - T, (uy0 + uy1) / 2 - T / 2));
        g.drawImage(im, cx, cy, T, T, ox, oy, T * Z, T * Z);
      }
      return c.toDataURL('image/jpeg', 0.9);
    }, tiles.map(t => ({ ...t, L: { ...t.L } })));
    fs.writeFileSync(OUT + 'closeup-06-13-23-24.jpg', Buffer.from(sheet.split(',')[1], 'base64'));
    ok('Bedroom V2 vs Mixue R2 comparison + close-ups written (same 1:1 scale)', fs.existsSync(OUT + 'kamar-v2-vs-mixue-r2.jpg') && fs.existsSync(OUT + 'closeup-06-13-23-24.jpg'));
    await q.ctx.close();
  }

  // ================================================================== P1 and the old map still selectable
  {
    const q = await open(browser, srv, { vp: { width: 1536, height: 900 }, qs: '?mixue=p1' });
    await q.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); }); await q.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 });
    const r = await q.evaluate(() => ({ layout: ZMixue.layout, bg: ZLok.defs.mixue.bg, occ: ZLok.defs.mixue.occ.length, steps: ZMixue.def.steps().length }));
    ok('?mixue=p1: P1 layout (old art, 7 box occluders, 5 steps) unchanged', r.layout === 'p1' && /assets\/mixue\/latar-mixue/.test(r.bg) && r.occ === 7 && r.steps === 5, r);
    await q.ctx.close();
    const o = await open(browser, srv, { vp: { width: 1536, height: 900 }, qs: '?lok=lama' });
    await o.evaluate(() => { openTravelMenu(); chooseTravel('mixue'); }); await o.waitForFunction(() => currentMap === 'mixue' && !travelBusy, null, { timeout: 15000 });
    ok('?lok=lama: kit off, old Mixue', await o.evaluate(() => ZLok.off && !document.body.classList.contains('zl-on')));
    ok('no JavaScript errors (?mixue=p1, ?lok=lama)', q.errs.length === 0 && o.errs.length === 0, [...q.errs, ...o.errs]);
    await o.ctx.close();
  }

  await browser.close(); srv.close();
  fs.rmSync(OUT + 'video/tmp', { recursive: true, force: true });
  // phone-friendly MP4 (H.264) when ffmpeg is present; the raw WebM is dropped (size)
  for (const f of ['desktop-r2-gameplay', 'a05-portrait-r2-gameplay']) {
    const src = OUT + 'video/' + f + '.webm'; if (!fs.existsSync(src)) continue;
    try { require('child_process').execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', OUT + 'video/' + f + '.mp4']); fs.rmSync(src); } catch (e) { console.log('ffmpeg not available, WebM kept: ' + f); }
  }
  fs.writeFileSync(OUT + 'hasil-uji-r2.json', JSON.stringify(report, null, 1));
  const fail = results.filter(x => !x.pass).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
