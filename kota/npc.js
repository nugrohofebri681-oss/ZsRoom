/* ZNpc — the one NPC system for every ZLok location (#183, docs/sprint2/KONTRAK_NPC.md): regional zones (dunia/dunia.js)
 * and commercial interiors (Mixue first, then D'Mentai, Indomaret, mall, campus). Not a second engine: this is the NPC
 * code of the regional zones moved out of dunia.js so the interiors use the same atlases, drawing, gates and movement.
 *
 *   NPC (data)   {id, name, rupa, route:[[x,y]...], speed, jeda, diam, hadap, pose, lines, ambien}
 *   state        {x, y, i, dir, wait, t, jalan, arah, jarak, hadapKe, tampak, frame}
 *   ZNpc.keadaan(n)            fresh state at the first route point
 *   ZNpc.gerak(n, s, dt)       walk the route back and forth (pause `jeda` at each point), step aside for Zila
 *   ZNpc.gambar(g, n, s)       y-sorted draw: atlas frame / review placeholder / legacy sheet (player mode, named only)
 *   ZNpc.sapa(n, s)            talk: stop 4 s, face Zila
 *   ZNpc.muat(list) / lepas()  load the atlases a location uses on enter, release them on leave
 *   ZNpc.siklus(def)           activity cycles for interiors (enter, queue, order, wait, pick up, sit, eat, bin, leave):
 *                              steps per actor over named points, shared queues and seats; see kota/data/mixue-npc.js
 * Atlases: ZDUNIA_NPC_SENI (tools/dunia/pasang_npc.py), shown when approved or in review modes (Workflow Q). Without
 * art: review modes draw a labelled debug placeholder; player mode never draws blockout shapes (named NPCs stand still
 * on the legacy sheet when their rupa has one, the rest is not drawn) and nobody slides without walk frames.
 */
const ZNpc = (() => {
  'use strict';
  const SENI = () => (typeof ZDUNIA_NPC_SENI === 'object' ? ZDUNIA_NPC_SENI : {});
  const RUPA = () => (typeof ZDUNIA_RUPA === 'object' ? ZDUNIA_RUPA : {});
  const tinjau = () => typeof ZSeni === 'object' && ZSeni.mode !== 'pemain';
  const seni = r => { const a = r && SENI()[r]; return a && (a.approved === true || tinjau()) ? a : null; };
  const img = {};
  // Runtime only (masters, world-unit size and pivot unchanged; Zila and environment art never pass here): each NPC
  // atlas file is drawn once into a reduced canvas shared by every rupa using that file. Several full-size atlases on
  // screen otherwise cost the phone a re-decode per frame (A05 4x CPU, four R2 atlases: ~6 ms vs ~0.5 ms; an
  // ImageBitmap cache was measured and was slower). The copy's scale follows the screen: the canvas pixels per unit,
  // rounded UP to a step that keeps every cell whole pixels (1/gcd(cell w, cell h): 1/64 for 256x320 cells), so each
  // frame is drawn at ~1:1 (never upscaled). A scaled-down draw is the expensive part on a phone: measured on the Mixue
  // Living Store (11 X1/X2 NPCs, A05 landscape, 4x CPU) the NPC layer costs ~17 ms per frame from a 0.625 copy (ratio
  // 0.62), ~16 ms from 0.4375 (ratio 0.88), ~7 ms at ~1:1; the copies also shrink (56 -> 22 MB there). Above 1 (large
  // desktop, DPR 3) the full atlas is drawn. Rotating the phone rebuilds the copy at the new scale once (one copy per
  // file at a time).
  const kecil = {}, gcd = (p, q) => q ? gcd(q, p % q) : p;
  const pilih = (perlu, a) => { const q = gcd(a.frame[0], a.frame[1]), l = Math.ceil(perlu * q - 1e-6) / q; return l >= 1 ? 1 : Math.max(l, 1 / q); };
  const layar = () => (typeof C === 'object' && C && typeof ZLok === 'object' && ZLok.view && ZLok.view.viewW ? C.width / ZLok.view.viewW : 1);
  function salin(src, im, lvl) {
    if (lvl >= 1) { kecil[src] = { lvl: 1 }; return; }
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * lvl); c.height = Math.round(im.naturalHeight * lvl);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); kecil[src] = { lvl, c };
  }
  function muat(list) {
    for (const n of list) {
      const a = seni(n.rupa); if (!a || img[n.rupa]) continue;
      const im = new Image(); im.decoding = 'async'; im.src = a.src; img[n.rupa] = im;
      if (!kecil[a.src]) {
        kecil[a.src] = { tunggu: true };
        im.decode().then(() => { if (kecil[a.src]) salin(a.src, im, pilih(layar() / a.pxPerUnit, a)); }, () => {});
      }
    }
  }
  function lepas() { for (const k in img) delete img[k]; for (const k in kecil) delete kecil[k]; }
  const arah4 = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  const font = (px, w = 600) => w + ' ' + px + 'px system-ui, sans-serif';
  const keadaan = n => ({ x: n.route[0][0], y: n.route[0][1], i: n.route.length > 1 ? 1 : 0, dir: 1, wait: 0, t: 0, jalan: false, arah: n.hadap || 'down', jarak: 0 });
  // may this NPC move? Not with diam / a single point, and in player mode not without art (it would slide)
  const bolehJalan = n => !n.diam && !(!tinjau() && !seni(n.rupa));

  function gambar(g, n, s) {
    if (s.sembunyi) { s.tampak = 0; s.frame = null; return; }
    const v = ZLok.view;
    if (v && (s.x < v.camX - 140 || s.x > v.camX + v.viewW + 140 || s.y < v.camY - 30 || s.y > v.camY + v.viewH + 200)) { s.tampak = 0; return; }
    s.tampak = 1;
    const a = seni(n.rupa), im = img[n.rupa], x = s.x, y = s.y, poseNm = s.pose || n.pose;
    if (a && im && im.complete && im.naturalWidth) {
      const k = 1 / a.pxPerUnit, [fw, fh] = a.frame, [px, py] = a.pivot, dir = s.hadapKe || s.arah || n.hadap || 'down';
      const pose = !s.jalan && !s.hadapKe && poseNm && a.pose && a.pose[poseNm], pd = pose && (pose[dir] || (dir === (n.hadap || 'down') && pose.down));
      let cells, f;
      if (pd) { cells = pd; f = s.t * ((a.fpsPose && a.fpsPose[poseNm]) || 2.5); }
      else if (s.jalan && a.walk[dir] && a.walk[dir].length) { const wb = s.bawa && a.pose && a.pose['jalan-bawa'];   // carrying an order
        cells = (wb && wb[dir]) || a.walk[dir]; f = s.jarak / (a.langkah || 10); }                 // distance-locked: one frame per langkah u walked
      else { const ib = s.bawa && a.pose && a.pose.bawa; cells = (ib && ib[dir]) || a.idle[dir] || a.idle.down; f = s.t * 2; }
      const [row, col] = cells[Math.floor(f) % cells.length];
      // save / clip / restore only for a figure cut at a counter: on the A05 profile (portrait DPR 2, 4x CPU, Mixue
      // Living Store) a save/restore pair around every NPC was ~60 % of the frame's CPU samples; the shadow and the
      // sprite need no saved state (transform and smoothing are untouched), so the pixels are identical without it
      const cut = s.potong != null ? s.potong : n.potong;          // behind a counter: nothing below its back edge (no shadow)
      if (cut != null) { g.save(); g.beginPath(); g.rect(x - fw, y - fh * k - 10, fw * 2, cut - (y - fh * k - 10)); g.clip(); }
      else { g.fillStyle = 'rgba(30,20,30,.2)'; g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, Math.PI * 2); g.fill(); }
      // the reduced copy only while it still has at least as many pixels per unit as the screen (never upscaled)
      const kc = kecil[a.src], lvl = pilih(g.getTransform().a / a.pxPerUnit, a);
      if (kc && !kc.tunggu && kc.lvl !== lvl && !kc.ulang) { kc.ulang = true; setTimeout(() => { if (kecil[a.src] === kc) salin(a.src, im, lvl); }, 0); }   // rotated: rebuild once
      const c = kc && kc.c, z = c && kc.lvl >= lvl ? kc.lvl : 1;
      g.drawImage(z === 1 ? im : c, col * fw * z, row * fh * z, fw * z, fh * z, x - px * k, y - py * k, fw * k, fh * k); if (cut != null) g.restore();
      s.frame = row + ':' + col; return;
    }
    s.frame = null;
    if (tinjau()) {                                              // explicit debug placeholder, review modes only
      g.save(); const cut = s.potong != null ? s.potong : n.potong; if (cut != null) { g.beginPath(); g.rect(x - 60, y - 200, 120, cut - (y - 200)); g.clip(); }
      g.fillStyle = 'rgba(30,20,30,.2)'; g.beginPath(); g.ellipse(x, y, 20, 7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = n.warna || (n.ambien ? '#9fb0c4' : '#8fa7c9'); g.beginPath(); g.roundRect(x - 12, y - 68, 24, 64, 10); g.fill();
      g.fillStyle = '#e8c4a6'; g.beginPath(); g.arc(x, y - 80, 13, 0, Math.PI * 2); g.fill();
      if (!n.ambien) { g.font = font(13); g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.85)'; const label = n.name + ' · NPC placeholder', tw = g.measureText(label).width + 10;
        g.fillRect(x - tw / 2, y - 116, tw, 18); g.fillStyle = '#4a3340'; g.fillText(label, x, y - 102); }
      g.restore(); return;
    }
    const lama = (RUPA()[n.rupa] || {}).lama;
    if (!n.ambien && lama != null && typeof dsDrawNPC === 'function') dsDrawNPC(lama, x, y);   // legacy art, standing
  }

  // courtesy: a walking NPC never pushes through Zila; when she stands on its way it waits a moment
  function mengalah(s, dx, dy, d) {
    if (typeof P !== 'object') return false;
    const zx = P.x - s.x, zy = P.y - s.y, dz = Math.hypot(zx, zy);
    return dz < 46 && (zx * dx + zy * dy) / (d || 1) > 0;
  }
  // one step toward (tx, ty); true when arrived
  function langkah(n, s, tx, ty, dt) {
    const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), v = (n.speed || 55) * dt;
    s.mengalah = false;
    if (d <= v) { s.x = tx; s.y = ty; s.jalan = false; return true; }
    if (mengalah(s, dx, dy, d)) { s.jalan = false; s.mengalah = true; s.arah = arah4(dx, dy); return false; }
    s.x += dx / d * v; s.y += dy / d * v; s.jarak += v; s.jalan = true; s.arah = arah4(dx, dy); return false;
  }
  function gerak(n, s, dt) {
    s.t += dt;
    if (s.wait > 0) { s.wait -= dt; s.jalan = false; if (s.wait <= 0) s.hadapKe = null; return; }
    s.hadapKe = null;
    if (n.route.length < 2 || !bolehJalan(n)) { s.jalan = false; return; }
    const [tx, ty] = n.route[s.i];
    if (langkah(n, s, tx, ty, dt)) { s.wait = n.jeda || 1.2; if (s.i + s.dir >= n.route.length || s.i + s.dir < 0) s.dir *= -1; s.i += s.dir; }
  }
  function sapa(n, s) { s.wait = Math.max(s.wait, 4); s.jalan = false; if (typeof P === 'object') s.hadapKe = arah4(P.x - s.x, P.y - s.y); }

  // ---------------------------------------------------------------- activity cycles (interiors)
  // def = { titik: {name: [x, y]}, antre: {name: [[x, y] slot 0 = front, ...]},
  //         kursi: {name: [{p: [x, y], hadap, pose, masuk: [pts], keluar: [pts]}, ...]},
  //         aktor: [{id, name, rupa, speed, lines, ambien, mulai: s, awal: point, siklus: [step ...]}] }
  // step:  {ke: point, lewat: [points], lama: s | [min, max], hadap, pose, jauhZila: r, bawa, buang}
  //          walk there through the waypoints and stay; jauhZila: do not step onto the point while Zila is within r
  //          (the NPC waits at the last waypoint); bawa: carries an order from here on, buang: no longer;
  //          potong: behind a counter, the figure is cut at that world y (the counter top's back edge); also per actor
  //        {antre: name}     join the queue, move up slot by slot; the front leaves when the next point is free
  //        {kursi: name, lewat, lama, pose, penuh: n}   take a free place (its own entry / exit path), or skip the next
  //                          n steps when all are taken (a full shop: take the order away)
  //        {hilang: s | [min, max]}   out of the location for a while, then the cycle starts again at step 0
  // A point is a name from titik or [x, y]. Random durations use a seeded generator: the same shop after a reload.
  function siklus(def, seed) {
    let a = seed >>> 0 || 1;
    const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const dur = v => Array.isArray(v) ? v[0] + rnd() * (v[1] - v[0]) : (v || 0);
    const pt = v => typeof v === 'string' ? def.titik[v] : v;
    const antre = {}; for (const k in def.antre || {}) antre[k] = [];
    const duduk = {}; for (const k in def.kursi || {}) duduk[k] = def.kursi[k].map(() => null);
    const npcs = def.aktor.map(n => Object.assign({}, n, { route: [pt(n.awal || n.siklus[0].ke)] }));
    const st = npcs.map(n => Object.assign(keadaan(n), { langkahKe: 0, fase: n.mulai ? 'mulai' : 'baru', jalur: null, sembunyi: !!n.mulai, tunda: n.mulai || 0, kursiId: null, keluarLewat: [], bawa: false }));
    const zilaDekat = (p, r) => r && typeof P === 'object' && Math.hypot(P.x - p[0], P.y - p[1]) < r;
    function mulaiStep(n, s) {
      const step = n.siklus[s.langkahKe]; s.pose = null; s.diamDi = 0;
      if (step.hilang != null) { s.sembunyi = true; s.tunda = dur(step.hilang); s.fase = 'hilang'; s.bawa = false; return; }
      if (step.antre) { const q = antre[step.antre]; if (!q.includes(s)) q.push(s); s.fase = 'antre'; s.jalur = null; return; }
      const pre = s.keluarLewat.map(pt); s.keluarLewat = [];
      if (step.kursi) {
        const list = duduk[step.kursi], free = list.map((v, i) => v ? -1 : i).filter(i => i >= 0);
        if (!free.length) { s.langkahKe = (s.langkahKe + 1 + (step.penuh || 0)) % n.siklus.length; return mulaiStep(n, s); }   // full: skip (take it away)
        const i = free[Math.floor(rnd() * free.length)], k = def.kursi[step.kursi][i]; list[i] = s; s.kursiId = [step.kursi, i];
        s.jalur = pre.concat((step.lewat || []).map(pt), (k.masuk || []).map(pt), [k.p]); s.fase = 'jalan'; return;
      }
      s.jalur = pre.concat((step.lewat || []).map(pt), [pt(step.ke)]); s.fase = 'jalan';
    }
    function tiba(n, s) {
      const step = n.siklus[s.langkahKe];
      if (step.kursi) { const k = def.kursi[s.kursiId[0]][s.kursiId[1]]; s.arah = k.hadap || s.arah; s.pose = k.pose === undefined ? 'duduk' : k.pose; }
      else { if (step.hadap) s.arah = step.hadap; s.pose = step.pose || null; }
      if ('potong' in step) s.potong = step.potong;
      if (step.bawa) s.bawa = true; if (step.buang) s.bawa = false;
      s.fase = 'diam'; s.diamDi = dur(step.lama);
    }
    function selesai(n, s) {
      const dariKursi = s.kursiId && s.pose;
      if (s.kursiId) { const k = def.kursi[s.kursiId[0]][s.kursiId[1]]; s.keluarLewat = (k.keluar || []).slice(); duduk[s.kursiId[0]][s.kursiId[1]] = null; s.kursiId = null; }
      s.langkahKe = (s.langkahKe + 1) % n.siklus.length; mulaiStep(n, s);
      // still seated until the first step off the chair (never a standing frame on the seat point, also while waiting for Zila)
      if (dariKursi && s.fase === 'jalan') { s.pose = dariKursi; s.bangun = true; }
    }
    function tick(dt) {
      npcs.forEach((n, i) => {
        const s = st[i]; s.t += dt;
        if (s.wait > 0) { s.wait -= dt; s.jalan = false; if (s.wait <= 0) s.hadapKe = null; return; }   // talking
        s.hadapKe = null;
        if (s.fase === 'baru' || s.fase === 'mulai' || s.fase === 'hilang') {
          if (s.fase !== 'baru') { s.tunda -= dt; if (s.tunda > 0) return; }
          if (s.fase === 'hilang') s.langkahKe = (s.langkahKe + 1) % n.siklus.length;
          s.sembunyi = false; const p0 = pt(n.awal || n.siklus[0].ke); s.x = p0[0]; s.y = p0[1]; s.jarak = 0; mulaiStep(n, s); return;
        }
        const boleh = bolehJalan(n), step = n.siklus[s.langkahKe];
        if (s.fase === 'antre') {
          const q = antre[step.antre], k = q.indexOf(s), slots = def.antre[step.antre], slot = slots[Math.min(k, slots.length - 1)];
          if (!boleh) { s.x = slot[0]; s.y = slot[1]; } else if (!langkah(n, s, slot[0], slot[1], dt)) return;
          s.arah = 'up';
          const next = n.siklus[(s.langkahKe + 1) % n.siklus.length], tujuan = next && next.ke && pt(next.ke);
          const dipakai = tujuan && (st.some(o => o !== s && !o.sembunyi && Math.hypot(o.x - tujuan[0], o.y - tujuan[1]) < 30) || zilaDekat(tujuan, next.jauhZila));
          if (k === 0 && !dipakai) { q.shift(); selesai(n, s); }
          return;
        }
        if (s.fase === 'jalan') {
          const tgt = s.jalur[0];
          if (s.jalur.length === 1 && zilaDekat(tgt, step.jauhZila)) { s.jalan = false; return; }   // Zila is there: wait
          if (!boleh) { s.x = tgt[0]; s.y = tgt[1]; s.jalur.shift(); }       // player mode without walk art: never slide
          else if (langkah(n, s, tgt[0], tgt[1], dt)) s.jalur.shift();
          if (s.bangun && (s.jalan || !boleh)) { s.pose = null; s.bangun = false; }
          if (!s.jalur.length) tiba(n, s);
          return;
        }
        if (s.fase === 'diam') { s.diamDi -= dt; if (s.diamDi <= 0) selesai(n, s); }
      });
    }
    return { npcs, st, tick, antre, duduk, def, pt };
  }

  return { seni, muat, lepas, gambar, gerak, sapa, keadaan, arah4, siklus, bolehJalan, tinjau, aset: () => Object.keys(img),
    cache: () => Object.values(kecil).filter(k => k.c).map(k => k.c.width * k.c.height * 4), tingkat: () => Object.values(kecil).map(k => k.lvl || null) };   // reduced copies held (bytes each) and their levels
})();
