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
  const save = (() => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') return { visited: v.visited || {}, poi: v.poi || {}, last: v.last || {} }; } catch (e) {} return { visited: {}, poi: {}, last: {} }; })();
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
      if (p.pintu) { g.fillStyle = 'rgba(60,40,40,.55)'; g.fillRect(p.x + p.pintu - 28, p.y + p.h - 70, 56, 70); }
      g.strokeStyle = 'rgba(60,40,50,.35)'; g.lineWidth = 2; g.strokeRect(p.x, top, p.w, h);
    }
    if (p.label) { g.font = font(p.besar || 20); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.88)';
      const ly = p.bentuk === 'pohon' ? top - 8 : top + 30; const tw = g.measureText(p.label).width + 16;
      g.fillRect(p.x + p.w / 2 - tw / 2, ly - 20, tw, 28); g.fillStyle = '#4a3340'; g.fillText(p.label, p.x + p.w / 2, ly); }
    g.restore();
  }
  function drawNpc(g, n, s) {
    const x = s.x, y = s.y;
    g.save(); g.fillStyle = 'rgba(30,20,30,.2)'; g.beginPath(); g.ellipse(x, y, 20, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = n.warna || '#8fa7c9'; g.beginPath(); g.roundRect(x - 17, y - 92, 34, 86, 14); g.fill();
    g.fillStyle = '#e8c4a6'; g.beginPath(); g.arc(x, y - 108, 18, 0, Math.PI * 2); g.fill();
    g.font = font(15); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.85)'; const tw = g.measureText(n.name).width + 10;
    g.fillRect(x - tw / 2, y - 152, tw, 20); g.fillStyle = '#4a3340'; g.fillText(n.name, x, y - 137); g.restore();
  }
  function watermark(g, d) {
    const v = ZLok.view; g.save(); g.font = font(18, 700); g.textAlign = 'left'; g.fillStyle = 'rgba(70,40,60,.55)';
    g.fillText('BLOCKOUT · ' + d.name + ' · bukan seni final (#170)', v.camX + 16, v.camY + v.viewH - 18); g.restore();
  }

  // ------------------------------------------------------------------ zone -> ZLok location
  function build(id, z) {
    const meta = A.zones[id] || {}, propSolid = (z.props || []).filter(p => !p.tembus).map(p => [p.x, p.y, p.w, p.h]);
    const solid = (z.solids || []).concat(propSolid);
    st.npc[id] = (z.npcs || []).map(n => ({ x: n.route[0][0], y: n.route[0][1], i: 1, dir: 1, wait: 0 }));
    const spots = [];
    for (const s of z.spots || []) spots.push({ id: s.id, name: s.name, verb: s.verb || 'Lihat', x: s.x, y: s.y, w: s.w, h: s.h, when: s.when,
      act: () => { mark(id, s.id); if (s.act) s.act(api); else ZLok.say(s.lines || ['Bagus kali yaa..']); } });
    for (const e of z.exits || []) if (!e.walk) spots.push({ id: 'ke-' + e.id, name: e.name, verb: e.verb || 'Pergi', x: e.x, y: e.y, w: e.w, h: e.h, act: () => go(e) });
    (z.npcs || []).forEach((n, i) => spots.push({ id: 'npc-' + n.id, name: n.name, verb: 'Ngobrol',
      get x() { return st.npc[id][i].x - 26; }, get y() { return st.npc[id][i].y - 40; }, w: 52, h: 46,
      act: () => { st.npc[id][i].wait = 4; ZLok.say(n.lines.map(l => l.includes(':') ? l : n.name + ': ' + l)); } }));
    return ZLok.define({
      id, name: meta.name || z.name, world: z.world, viewH: z.viewH,
      tiles: z.tiles, bg: z.bg,
      drawBg: z.tiles || z.bg ? null : g => {
        g.fillStyle = z.dasar || '#d9cdb5'; g.fillRect(0, 0, z.world.w, z.world.h);
        for (const s of z.ground || []) shape(g, s);
      },
      blocked: (x, y) => !(z.walk || []).some(r => hit(r, x, y)) || solid.some(s => x + 15 > s[0] && x - 15 < s[0] + s[2] && y + 3 > s[1] && y - 14 < s[1] + s[3]),
      spots,
      actors: () => (z.props || []).map(p => ({ y: p.y + p.h, draw: () => drawProp(X, p) }))
        .concat((z.npcs || []).map((n, i) => ({ y: st.npc[id][i].y, draw: () => drawNpc(X, n, st.npc[id][i]) }))),
      overlay: g => {
        for (const o of z.atas || []) { const im = pic(o); if (im) g.drawImage(im, o.x, o.y, o.w, o.h); }   // layer 'atas': canopies, cables above every actor
        if (!z.tiles && !z.bg) watermark(g, meta.name ? meta : z);
      },
      leave: () => { for (const o of (z.props || []).concat(z.atas || [])) o._img = null; },   // bounded memory: pictures go with the zone
      status: () => (A.regions[meta.region] || {}).name + ' · ' + (meta.real || ''),
      steps: () => (z.spots || []).filter(s => !s.opsional).map(s => [s.name, !!save.poi[id + '/' + s.id]]),
      tick: (dt) => tick(id, z, dt),
      enter: () => { save.visited[id] = 1; save.last[meta.region] = id; persist(); },
    });
  }
  function tick(id, z, dt) {
    (z.npcs || []).forEach((n, i) => {
      const s = st.npc[id][i]; if (s.wait > 0) { s.wait -= dt; return; }
      const [tx, ty] = n.route[s.i], dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), v = (n.speed || 55) * dt;
      if (d <= v) { s.x = tx; s.y = ty; s.wait = n.jeda || 1.2; if (s.i + s.dir >= n.route.length || s.i + s.dir < 0) s.dir *= -1; s.i += s.dir; }
      else { s.x += dx / d * v; s.y += dy / d * v; }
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
    const e = (z.entries && (z.entries[entry] || z.entries[Object.keys(z.entries)[0]])) || { x: z.world.w / 2, y: z.world.h / 2, dir: 'down' };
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
        actions: Object.entries(A.regions).map(([rid, r]) => {
          const zs = Object.entries(A.zones).filter(([, z]) => z.region === rid && !z.interior);
          return { id: 'r-' + rid, label: r.icon + ' ' + r.name, sub: zs.filter(([k]) => playable(k)).length + '/' + zs.length + ' kawasan bisa dijelajah · ' + r.note, fn: () => atlas(rid) };
        }).concat([{ id: 'pulang', label: 'Pulang ke kamar', ghost: true, icon: 'back', fn: () => { ZUI.sheetApi.close(); home(); } }]) });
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
  const api = { atlas, enter, go, home, save, playable, mark, get on() { return ON; }, zones: Z, A, npc: st.npc };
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
