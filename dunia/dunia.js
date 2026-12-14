/* ZDunia — Sprint 2 regional zones on the ZLok kit (issue #170, docs/sprint2/ATLAS_REGIONAL.md).
 *
 * No new engine: every zone is a ZLok location (kota/zlok.js) with a large world (`world`), so it gets the bedroom
 * walk contract (sprite D, 110 / Shift 165 u/s), y-sorted actors, the proximity cue, the dialogue box, the sheets and
 * the portrait / landscape camera. This file only turns zone DATA (dunia/data/zona-*.js) into ZLok locations:
 *   walk      [[x,y,w,h]...]      walkable ground (union of rects); outside is blocked
 *   solids    [[x,y,w,h]...]      blocked inside the walkable ground (walls, railings, water)
 *   props     [{label, x,y,w,h, tinggi, warna, bentuk}]   landmarks / buildings / trees: the footprint (x,y,w,h) is solid,
 *             the body is drawn upwards from it and y-sorted against Zila and the NPCs (she walks behind and in front)
 *   ground    [{bentuk, ...}]     painted ground (paths, water, sand), no collision
 *   spots     [{id, name, verb, x,y,w,h, lines | act}]    points of interest; visiting one is remembered
 *   exits     [{id, name, verb, x,y,w,h, to, entry, via, walk}]  to another zone: walk=true on stepping in, else on A
 *   entries   {id: {x,y,dir}}     arrival points
 *   npcs      [{id, name, warna, route:[[x,y]...], speed, lines}]  walk their route back and forth, stop to talk
 * Until Codex's HD art for a zone is integrated, the zone draws a BLOCKOUT (shapes + labels, watermark). Per Workflow
 * Q a blockout is never shown to players: the atlas is open only in review modes (?seni=review / sementara) or with
 * ?dunia=1. Players keep the old travel destinations, unchanged.
 * Saved: localStorage 'zila-dunia-v1' {visited:{zone:1}, poi:{'zone/poi':1}, last:{region:zone}}. Reload starts in the
 * room (as every map does); the progress stays.
 */
const ZDunia = (() => {
  'use strict';
  if (typeof ZLok !== 'object' || ZLok.off || typeof ZDUNIA_ATLAS !== 'object') return null;
  const q = location.search;
  const ON = /[?&]dunia=1\b/.test(q) || (typeof ZSeni === 'object' && ZSeni.mode !== 'pemain');
  const A = ZDUNIA_ATLAS, Z = (typeof ZDUNIA_ZONA === 'object' && ZDUNIA_ZONA) || {};
  const KEY = 'zila-dunia-v1';
  const save = (() => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') return { visited: v.visited || {}, poi: v.poi || {}, last: v.last || {}, pos: v.pos && typeof v.pos.z === 'string' ? v.pos : null }; } catch (e) {} return { visited: {}, poi: {}, last: {}, pos: null }; })();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const hit = (r, x, y) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
  const st = { arrived: 0, fade: null, npc: {} };
  const playable = id => !!(Z[id] && ZLok.has(id));

  // ------------------------------------------------------------------ blockout drawing
  const font = (px, w = 600) => w + ' ' + px + 'px system-ui, sans-serif';
  function shape(g, s) {
    g.beginPath();
    if (s.bentuk === 'poly') { s.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
    else if (s.bentuk === 'elips') g.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2, 0, 0, Math.PI * 2);
    else g.rect(s.x, s.y, s.w, s.h);
    g.fillStyle = s.warna; g.fill();
    if (s.garis) { g.strokeStyle = s.garis; g.lineWidth = s.tebal || 3; g.stroke(); }
    if (s.label) { g.fillStyle = s.tinta || 'rgba(40,30,40,.55)'; g.font = font(s.besar || 22); g.textAlign = 'center';
      const c = s.bentuk === 'poly' ? s.pts.reduce((a, [x, y]) => [a[0] + x / s.pts.length, a[1] + y / s.pts.length], [0, 0]) : [s.x + s.w / 2, s.y + s.h / 2];
      g.fillText(s.label, c[0], c[1]); }
  }
  // Codex art (KONTRAK_ZONA_WAVE1.md): a prop with `src` draws its picture anchored at the bottom centre of its footprint
  const pic = (o) => { if (!o._img) { o._img = new Image(); o._img.decoding = 'async'; o._img.src = o.src; } return o._img.complete && o._img.naturalWidth ? o._img : null; };
  function drawProp(g, p) {
    if (p.src) { const im = pic(p); if (im) { const w = p.gw || im.naturalWidth, h = p.gh || im.naturalHeight * w / im.naturalWidth; g.drawImage(im, p.x + p.w / 2 - w / 2, p.y + p.h - h, w, h); return; } }
    const h = p.tinggi || 120, top = p.y - h + p.h;
    g.save();
    g.fillStyle = 'rgba(30,20,30,.16)'; g.beginPath(); g.ellipse(p.x + p.w / 2, p.y + p.h, p.w * 0.55, Math.max(10, p.h * 0.35), 0, 0, Math.PI * 2); g.fill();
    if (p.bentuk === 'pohon') {
      g.fillStyle = '#7a5a3c'; g.fillRect(p.x + p.w / 2 - 7, p.y + p.h - h * 0.45, 14, h * 0.45);
      g.fillStyle = p.warna || '#6f9a5a'; g.beginPath(); g.arc(p.x + p.w / 2, top + h * 0.33, Math.max(p.w, 40) * 0.75, 0, Math.PI * 2); g.fill();
    } else if (p.bentuk === 'patung') {
      g.fillStyle = p.alas || '#b9a98d'; g.fillRect(p.x, p.y + p.h - h * 0.28, p.w, h * 0.28);
      g.fillStyle = p.warna || '#c9a35a'; g.beginPath();
      g.moveTo(p.x + p.w * 0.5, top); g.lineTo(p.x + p.w * 0.86, p.y + p.h - h * 0.28); g.lineTo(p.x + p.w * 0.14, p.y + p.h - h * 0.28); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(p.x - p.w * 0.25, top + h * 0.32); g.lineTo(p.x + p.w * 0.5, top + h * 0.22); g.lineTo(p.x + p.w * 1.25, top + h * 0.32); g.lineTo(p.x + p.w * 0.5, top + h * 0.42); g.closePath(); g.fill();
    } else {
      g.fillStyle = p.warna || '#d8c2a8'; g.fillRect(p.x, top, p.w, h);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(p.x, top, p.w, Math.min(26, h * 0.2));
      if (p.atap) { g.fillStyle = p.atap; g.beginPath(); g.moveTo(p.x - 14, top + 6); g.lineTo(p.x + p.w / 2, top - Math.min(70, p.w * 0.25)); g.lineTo(p.x + p.w + 14, top + 6); g.closePath(); g.fill(); }
      if (p.pintu) { const dh = Math.min(125, h * 0.62); g.fillStyle = 'rgba(60,40,40,.55)'; g.fillRect(p.x + p.pintu - 32, p.y + p.h - dh, 64, dh); }   // door ≈ 1.3 × Zila
      g.strokeStyle = 'rgba(60,40,50,.35)'; g.lineWidth = 2; g.strokeRect(p.x, top, p.w, h);
    }
    if (p.label) { g.font = font(p.besar || 20); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.88)';
      const ly = p.bentuk === 'pohon' ? top - 8 : top + 30; const tw = g.measureText(p.label).width + 16;
      g.fillRect(p.x + p.w / 2 - tw / 2, ly - 20, tw, 28); g.fillStyle = '#4a3340'; g.fillText(p.label, p.x + p.w / 2, ly); }
    g.restore();
  }
  // ------------------------------------------------------------------ NPCs (#183, contract docs/sprint2/KONTRAK_NPC.md)
  // Real sprite frames from a per-rupa atlas in the Zila V2 format (frame 256×272, pivot = feet, 2.589 px per unit,
  // rows down/left/right/up + pose rows, cols idle0 idle1 walk0..3), y-sorted by the feet like every actor. Without
  // art: review modes show an explicit debug placeholder; player mode shows the legacy sheet standing still (named
  // NPCs only, no sliding), never blockout shapes. Atlases load on zone entry and are released on leave; off-screen
  // NPCs are not drawn.
  const NPC_SENI = typeof ZDUNIA_NPC_SENI === 'object' ? ZDUNIA_NPC_SENI : {};
  const RUPA = typeof ZDUNIA_RUPA === 'object' ? ZDUNIA_RUPA : {};
  const tinjau = () => typeof ZSeni === 'object' && ZSeni.mode !== 'pemain';
  const npcSeni = r => { const a = r && NPC_SENI[r]; return a && (a.approved === true || tinjau()) ? a : null; };
  const npcImg = {};
  function npcMuat(list) { for (const n of list) { const a = npcSeni(n.rupa); if (a && !npcImg[n.rupa]) { const im = new Image(); im.decoding = 'async'; im.src = a.src; npcImg[n.rupa] = im; } } }
  function npcLepas() { for (const k in npcImg) delete npcImg[k]; }
  const arah4 = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  function drawNpc(g, n, s) {
    const v = ZLok.view;
    if (s.x < v.camX - 140 || s.x > v.camX + v.viewW + 140 || s.y < v.camY - 30 || s.y > v.camY + v.viewH + 200) { s.tampak = 0; return; }
    s.tampak = 1;
    const a = npcSeni(n.rupa), im = npcImg[n.rupa], x = s.x, y = s.y;
    if (a && im && im.complete && im.naturalWidth) {
      const k = 1 / a.pxPerUnit, [fw, fh] = a.frame, [px, py] = a.pivot, dir = s.hadapKe || s.arah || n.hadap || 'down';
      let row, col, pose = !s.jalan && !s.hadapKe && n.pose && a.pose && a.pose[n.pose];
      if (pose) { row = pose.baris; col = Math.floor(s.t * (pose.fps || 4)) % pose.n; }
      else { row = Math.max(0, a.dirs.indexOf(dir)); col = s.jalan ? 2 + Math.floor(s.t * s.fps) % 4 : Math.floor(s.t * ((a.fps && a.fps.idle) || 2)) % 2; }
      g.save(); g.fillStyle = 'rgba(30,20,30,.2)'; g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, Math.PI * 2); g.fill();
      g.drawImage(im, col * fw, row * fh, fw, fh, x - px * k, y - py * k, fw * k, fh * k); g.restore();
      s.frame = row + ':' + col; return;
    }
    s.frame = null;
    if (tinjau()) {                                              // explicit debug placeholder, review modes only
      g.save(); g.fillStyle = 'rgba(30,20,30,.2)'; g.beginPath(); g.ellipse(x, y, 20, 7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = n.warna || (n.ambien ? '#9fb0c4' : '#8fa7c9'); g.beginPath(); g.roundRect(x - 12, y - 68, 24, 64, 10); g.fill();
      g.fillStyle = '#e8c4a6'; g.beginPath(); g.arc(x, y - 80, 13, 0, Math.PI * 2); g.fill();
      if (!n.ambien) { g.font = font(13); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.85)'; const label = n.name + ' · NPC placeholder', tw = g.measureText(label).width + 10;
        g.fillRect(x - tw / 2, y - 116, tw, 18); g.fillStyle = '#4a3340'; g.fillText(label, x, y - 102); }
      g.restore(); return;
    }
    const lama = (RUPA[n.rupa] || {}).lama;
    if (!n.ambien && lama != null && typeof dsDrawNPC === 'function') dsDrawNPC(lama, x, y);   // legacy art, standing
  }
  // ambient crowd from ZDUNIA_KERAMAIAN: seeded per zone so it is the same after travel / save / reload
  function acak(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  function keramaian(id, z, bebas) {
    const out = [], rnd = acak(hash(id)), groups = (typeof ZDUNIA_KERAMAIAN === 'object' && ZDUNIA_KERAMAIAN[id]) || [];
    let k = 0;
    groups.forEach((gr, gi) => {
      const pick = i => gr.rupa[(i + gi) % gr.rupa.length];
      if (gr.titik) gr.titik.forEach(([x, y, hadap, pose], i) => out.push({ id: 'amb-' + (k++), ambien: true, rupa: pick(i), route: [[x, y]], diam: true, hadap, pose }));
      for (let i = 0; i < (gr.n || 0); i++) {
        const [ax, ay, aw, ah] = gr.area, route = [];
        for (let tries = 0; route.length < 4 && tries < 200; tries++) {
          const p = [Math.round(ax + rnd() * aw), Math.round(ay + rnd() * ah)];
          if (!bebas(p[0], p[1])) continue;
          const q = route[route.length - 1];
          if (q && (Math.hypot(p[0] - q[0], p[1] - q[1]) < 120 || !jalur(q, p, bebas))) continue;
          route.push(p);
        }
        if (route.length < 2) continue;
        const [v0, v1] = gr.kecepatan || [40, 55];
        out.push({ id: 'amb-' + (k++), ambien: true, rupa: pick(i), route, speed: Math.round(v0 + rnd() * (v1 - v0)), jeda: 1 + rnd() * 2.5 });
      }
    });
    return out;
  }
  function jalur(a, b, bebas) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20); for (let i = 1; i < n; i++) if (!bebas(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, true)) return false; return true; }
  function watermark(g, d) {
    const v = ZLok.view; g.save(); g.font = font(18, 700); g.textAlign = 'left'; g.fillStyle = 'rgba(70,40,60,.55)';
    g.fillText('BLOCKOUT · ' + d.name + ' · bukan seni final (#170)', v.camX + 16, v.camY + v.viewH - 18); g.restore();
  }

  // ------------------------------------------------------------------ zone -> ZLok location
  // Codex zone art (tools/dunia/potong_zona.py -> dunia/data/seni-zona.js): one whole painting in chunks + per-pixel
  // occluders cut from it (the Mixue R2 method). Used when approved, or in review modes (Workflow Q). With art the
  // blockout shapes, prop bodies and labels are not drawn; walk / solids / footprints / spots / exits stay the contract.
  const BLANK = new Image();
  function seniDari(id, e) {
    if (!e || !(e.approved === true || (typeof ZSeni === 'object' && ZSeni.mode !== 'pemain'))) return null;
    const occImg = { img: BLANK }, atasImg = { img: BLANK };
    return {
      tiles: e.tiles.map(t => ({ src: t.src, x: t.x, y: t.y, w: t.w, h: t.h })),
      occ: (e.occ || []).map(([n, base, x, y, w, h, sx, sy]) => ({ n, id: n, base, sprite: { get img() { return occImg.img; }, sx, sy, w, h, x, y } })),
      atas: (e.atas || []).map(([n, x, y, w, h, sx, sy]) => ({ n, x, y, w, h, sx, sy })),
      masuk() { if (e.oklusiSrc) { occImg.img = new Image(); occImg.img.src = e.oklusiSrc; } if (e.atasSrc) { atasImg.img = new Image(); atasImg.img.src = e.atasSrc; } },
      keluar() { occImg.img = BLANK; atasImg.img = BLANK; },
      gambarAtas(g) { const im = atasImg.img; if (!im.complete || !im.naturalWidth) return; for (const a of this.atas) g.drawImage(im, a.sx, a.sy, a.w, a.h, a.x, a.y, a.w, a.h); },
      get dimuat() { return occImg.img !== BLANK; },
    };
  }
  const seniZona = {};
  function build(id, z) {
    const art = seniZona[id] = seniDari(id, typeof ZDUNIA_SENI === 'object' ? ZDUNIA_SENI[id] : null);
    const meta = A.zones[id] || {}, propSolid = (z.props || []).filter(p => !p.tembus).map(p => [p.x, p.y, p.w, p.h]);
    const solid = (z.solids || []).concat(propSolid);
    const peran = (typeof ZDUNIA_PERAN === 'object' && ZDUNIA_PERAN[id]) || {};
    const near = (r, x, y, m) => x > r[0] - m && x < r[0] + r[2] + m && y > r[1] - m && y < r[1] + r[3] + m;
    const lantai = (x, y) => (z.walk || []).some(r => hit(r, x, y)) && !solid.some(s => x + 15 > s[0] && x - 15 < s[0] + s[2] && y + 3 > s[1] && y - 14 < s[1] + s[3]);
    // a crowd stop: walkable, clear of exits (60 u), entries (90 u) and the interaction spots (40 u); passing through is fine
    const bebas = (x, y, lewat) => lantai(x, y) && (lewat || (!(z.exits || []).some(e => near([e.x, e.y, e.w, e.h], x, y, 60))
      && !Object.values(z.entries || {}).some(e => Math.hypot(e.x - x, e.y - y) < 90) && !(z.spots || []).some(s => near([s.x, s.y, s.w, s.h], x, y, 40))));
    const npcs = z._npcs = (z.npcs || []).map(n => Object.assign({}, n, peran[n.id] || {})).concat(keramaian(id, z, bebas));
    st.npc[id] = npcs.map(n => ({ x: n.route[0][0], y: n.route[0][1], i: n.route.length > 1 ? 1 : 0, dir: 1, wait: 0, t: 0, jalan: false, arah: n.hadap || 'down', fps: Math.max(4, Math.min(10, (n.speed || 55) / 13.75)) }));
    const spots = [];
    for (const s of z.spots || []) spots.push({ id: s.id, name: s.name, verb: s.verb || 'Lihat', x: s.x, y: s.y, w: s.w, h: s.h, when: s.when,
      act: () => { mark(id, s.id); if (s.act) s.act(api); else if (!(s.adegan && s.adegan())) ZLok.say(s.lines || ['Bagus kali yaa..']); } });
    for (const e of z.exits || []) if (!e.walk) spots.push({ id: 'ke-' + e.id, name: e.name, verb: e.verb || 'Pergi', x: e.x, y: e.y, w: e.w, h: e.h, act: () => go(e) });
    npcs.forEach((n, i) => { if (n.lines) spots.push({ id: 'npc-' + n.id, name: n.name, verb: 'Ngobrol',   // ambient crowd is not talkable
      get x() { return st.npc[id][i].x - 26; }, get y() { return st.npc[id][i].y - 40; }, w: 52, h: 46,
      act: () => { const s = st.npc[id][i]; s.wait = Math.max(s.wait, 4); s.jalan = false; s.hadapKe = arah4(P.x - s.x, P.y - s.y);   // pause, face Zila
        ZLok.say(n.lines.map(l => l.includes(':') ? l : n.name + ': ' + l)); } }); });
    return ZLok.define({
      id, name: meta.name || z.name, world: z.world, viewH: z.viewH,
      tiles: art ? art.tiles : z.tiles, bg: z.bg, occ: art ? art.occ : [],
      drawBg: art || z.tiles || z.bg ? null : g => {
        g.fillStyle = z.dasar || '#d9cdb5'; g.fillRect(0, 0, z.world.w, z.world.h);
        for (const s of z.ground || []) shape(g, s);
      },
      blocked: (x, y) => !(z.walk || []).some(r => hit(r, x, y)) || solid.some(s => x + 15 > s[0] && x - 15 < s[0] + s[2] && y + 3 > s[1] && y - 14 < s[1] + s[3]),
      spots,
      actors: () => (art ? [] : (z.props || []).map(p => ({ y: p.y + p.h, draw: () => drawProp(X, p) })))
        .concat(npcs.map((n, i) => ({ y: st.npc[id][i].y, draw: () => drawNpc(X, n, st.npc[id][i]) }))),
      overlay: g => {
        if (art) art.gambarAtas(g);                                 // layer 'atas': canopies, cables above every actor
        else watermark(g, meta.name ? meta : z);
      },
      leave: () => { if (!blocked(P.x, P.y)) simpanPos(id); for (const o of z.props || []) o._img = null; if (art) art.keluar(); npcLepas(); },   // bounded memory: pictures go with the zone   // bounded memory: pictures go with the zone
      status: () => (A.regions[meta.region] || {}).name + ' · ' + (meta.real || ''),
      steps: () => (z.spots || []).filter(s => !s.opsional).map(s => [s.name, !!save.poi[id + '/' + s.id]]),
      tick: (dt) => tick(id, z, dt),
      enter: () => { if (art) art.masuk(); npcMuat(npcs); save.visited[id] = 1; save.last[meta.region] = id; persist(); },
    });
  }
  // location save (brief F): where she stands in a zone, every few seconds and on leaving; reload still starts in the
  // room (every map does), the atlas then offers "Lanjut di <zona>" back to that exact spot
  function simpanPos(id) { save.pos = { z: id, x: Math.round(P.x), y: Math.round(P.y), dir: P.dir }; persist(); st.posAt = performance.now(); }
  function tick(id, z, dt) {
    if (!st.fade && performance.now() - (st.posAt || 0) > 3000 && !blocked(P.x, P.y)) simpanPos(id);
    const main = tinjau();
    (z._npcs || []).forEach((n, i) => {
      const s = st.npc[id][i]; s.t += dt;
      if (s.wait > 0) { s.wait -= dt; s.jalan = false; if (s.wait <= 0) s.hadapKe = null; return; }
      s.hadapKe = null;
      if (n.diam || n.route.length < 2 || (!main && !(npcSeni(n.rupa)))) { s.jalan = false; return; }   // no art in player mode: stand still, never slide
      const [tx, ty] = n.route[s.i], dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), v = (n.speed || 55) * dt;
      if (d <= v) { s.x = tx; s.y = ty; s.wait = n.jeda || 1.2; s.jalan = false; if (s.i + s.dir >= n.route.length || s.i + s.dir < 0) s.dir *= -1; s.i += s.dir; }
      else { s.x += dx / d * v; s.y += dy / d * v; s.jalan = true; s.arah = arah4(dx, dy); }
    });
    if (performance.now() - st.arrived < 900 || st.fade) return;
    for (const e of z.exits || []) if (e.walk && hit([e.x, e.y, e.w, e.h], P.x, P.y)) { go(e); return; }
  }
  function mark(id, poi) { if (!save.poi[id + '/' + poi]) { save.poi[id + '/' + poi] = 1; persist(); } }

  // ------------------------------------------------------------------ travel between zones / home
  function fade(text, fn) {
    if (st.fade) return; const el = document.createElement('div'); el.className = 'zdFade'; el.textContent = text || '';
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#2b1f2c;color:#ffe9f0;font:600 18px system-ui;opacity:0;transition:opacity .28s';
    document.body.append(el); st.fade = el; requestAnimationFrame(() => { el.style.opacity = '1'; });
    setTimeout(() => { try { fn(); } finally { el.style.opacity = '0'; setTimeout(() => { el.remove(); st.fade = null; }, 300); } }, 420);
  }
  function enter(zone, entry, text) {
    const z = Z[zone]; if (!playable(zone)) return false;
    const e = (entry && typeof entry === 'object') ? entry : (z.entries && (z.entries[entry] || z.entries[Object.keys(z.entries)[0]])) || { x: z.world.w / 2, y: z.world.h / 2, dir: 'down' };
    fade(text || A.zones[zone].name, () => {
      if (typeof ZLok.close === 'function') ZLok.close();
      if (typeof travelClearKeys === 'function') travelClearKeys();
      dialog = null; di = 0;
      currentMap = zone; P.pose = 'stand'; P.x = e.x; P.y = e.y; P.dir = e.dir || 'down'; P.moving = false;
      const badge = document.getElementById('mapBadge'); if (badge) badge.style.display = 'none';
      st.arrived = performance.now();
    });
    return true;
  }
  const VIA = { jalan: 'jalan kaki', jeep: 'naik jeep', perahu: 'naik perahu', andong: 'naik andong', motor: 'naik motor', masuk: '' };
  function go(e) {
    if (e.to === 'atlas') { atlas(A.zones[currentMap] && A.zones[currentMap].region); return; }
    if (e.to === 'rumah') { home(); return; }
    if (playable(e.to)) { enter(e.to, e.entry, (VIA[e.via] ? VIA[e.via] + ' · ' : '') + A.zones[e.to].name); return; }
    const t = A.zones[e.to];
    ZLok.say(['Ke ' + (t ? t.name : e.to) + ' nanti yaa.. jalannya lagi disiapin hehe.']);
  }
  function home() { fade('pulang ke kamar', () => { if (typeof ZLok.close === 'function') ZLok.close(); dialog = null; di = 0; dsSwitch('room'); }); }

  // ------------------------------------------------------------------ atlas sheet
  const TAHAP = { riset: 'riset', blockout: 'blockout · bisa dijelajah (review)', seni: 'seni HD', playable: 'playable', qa: 'QA', owner: 'disetujui owner' };
  function atlas(region) {
    if (!region) {
      return ZUI.sheet({ kicker: 'ATLAS PERJALANAN · PRATINJAU', title: 'Mau jalan-jalan ke mana?', who: 'zila', expr: 'senang',
        line: 'Empat wilayah, banyak tempat. Kita mulai dari yang udah bisa dijelajah yaa.',
        actions: (save.pos && playable(save.pos.z) && save.pos.z !== currentMap ? [{ id: 'lanjut', label: 'Lanjut di ' + A.zones[save.pos.z].name, primary: true, icon: 'map',
          sub: 'kembali ke tempat terakhir', fn: () => { ZUI.sheetApi.close(); enter(save.pos.z, { x: save.pos.x, y: save.pos.y, dir: save.pos.dir || 'down' }, A.zones[save.pos.z].name); } }] : []).concat(Object.entries(A.regions).map(([rid, r]) => {
          const zs = Object.entries(A.zones).filter(([, z]) => z.region === rid && !z.interior);
          return { id: 'r-' + rid, label: r.icon + ' ' + r.name, sub: zs.filter(([k]) => playable(k)).length + '/' + zs.length + ' kawasan bisa dijelajah · ' + r.note, fn: () => atlas(rid) };
        })).concat([{ id: 'pulang', label: 'Pulang ke kamar', ghost: true, icon: 'back', fn: () => { ZUI.sheetApi.close(); home(); } }]) });
    }
    const r = A.regions[region];
    const zs = Object.entries(A.zones).filter(([, z]) => z.region === region && !z.interior);
    return ZUI.sheet({ kicker: 'ATLAS · ' + r.name.toUpperCase(), title: r.name, who: 'zila', expr: 'senang', line: r.note,
      actions: zs.map(([k, z]) => ({ id: 'z-' + k, label: z.name + (z.opsional ? ' (opsional)' : ''), primary: playable(k) && k === r.hub,
        sub: (playable(k) ? '● ' : '○ ') + (TAHAP[z.tahap] || z.tahap) + (save.visited[k] ? ' · sudah dikunjungi' : ''), disabled: !playable(k),
        fn: () => { ZUI.sheetApi.close(); enter(k, null, z.name); } }))
        .concat([{ id: 'kembali', label: 'Wilayah lain', ghost: true, icon: 'back', fn: () => atlas() }]) });
  }

  // ------------------------------------------------------------------ hooks: travel menu, define zones
  // pasangSeni(id, entry): (re)build a zone with an art entry (the generated file does it at load; tests use fixtures)
  const pasangSeni = (id, e) => { if (typeof ZDUNIA_SENI === 'object') ZDUNIA_SENI[id] = e; if (ON && Z[id]) build(id, Z[id]); return !!seniZona[id]; };
  const api = { atlas, enter, go, home, save, playable, mark, pasangSeni, seni: seniZona, get on() { return ON; }, zones: Z, A, npc: st.npc, npcAset: () => Object.keys(npcImg) };
  if (!ON) return api;
  for (const [id, z] of Object.entries(Z)) build(id, z);
  if (typeof travelDestinations === 'object') {
    travelDestinations.dunia = { name: 'Atlas perjalanan (pratinjau)', icon: '🗺️', desc: 'Dunia regional Sprint 2 · review', message: 'buka atlas perjalanan' };
    for (const id of Object.keys(Z)) travelDestinations[id] = travelDestinations[id] || { name: A.zones[id] ? A.zones[id].name : id, icon: '📍', desc: '', message: '', hidden: true };
    const prevChoose = chooseTravel;
    chooseTravel = function (dest) {
      if (dest === 'dunia') { if (travelMenuOpen) closeTravelMenu(); atlas(); return; }
      if (Z[dest]) { if (travelMenuOpen) closeTravelMenu(); enter(dest); return; }
      return prevChoose.apply(this, arguments);
    };
    const prevOpen = openTravelMenu;
    openTravelMenu = function () {
      if (Z[currentMap]) { atlas(A.zones[currentMap] && A.zones[currentMap].region); return; }   // inside a zone: the region atlas
      prevOpen.apply(this, arguments);
      // zones are reached through the atlas, never listed one by one in the old menu
      travelOverlay.querySelectorAll('.travelChoice').forEach(b => { const m = /chooseTravel\('([^']+)'\)/.exec(b.getAttribute('onclick') || ''); if (m && Z[m[1]]) b.remove(); });
    };
  }
  return api;
})();
