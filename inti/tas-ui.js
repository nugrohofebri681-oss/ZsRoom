/* ZTasUI — the inventory screen (P1.4A), warm cream ZsRoom style, touch first, portrait and landscape.
 *
 *   a compact bag button (top right, with the number of things in the bag) opens a centred panel:
 *   category chips (only the categories she has, plus "Semua") · a grid of real item art with qty and a fill ring ·
 *   the detail of the chosen item (art, name, description, variant, state, where it came from) · its contextual verbs
 *   (inti/aksi.js) · "Di dekat Zila": what stands on the surface she is next to, to pick up again.
 * Verbs that open a scene (drink, eat, use, open ...) close the panel first; quick verbs keep it open.
 * Opening locks the map like every panel (vBegin / vEnd). Nothing here owns data: it reads ZTas and calls ZAksi.
 *   ZTasUI.buka(uid?)  ZTasUI.tutup()  ZTasUI.isOpen  ZTasUI.pilih(uid)
 */
const ZTasUI = (() => {
  'use strict';
  const POPUP = new Set(['minum', 'makan', 'pakai', 'berikan', 'buka', 'baca', 'lihat', 'cium', 'putar']);
  const shell = document.getElementById('shell') || document.body;
  const btn = document.createElement('button'); btn.id = 'tasBtn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Buka tas');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V7a5 5 0 0 1 10 0v1h2.2a1 1 0 0 1 1 .9l1 11a1 1 0 0 1-1 1.1H3.8a1 1 0 0 1-1-1.1l1-11a1 1 0 0 1 1-.9H7Zm2 0h6V7a3 3 0 0 0-6 0v1Z"/></svg><b></b>';
  const el = document.createElement('section'); el.id = 'tasPanel'; el.className = 'zl-modal tasModal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Tas Zila');
  el.innerHTML = '<div class="tasCard"><header class="tasHead"><div><div class="zuKicker">INVENTORY</div><div class="zuTitle">Tas Zila</div></div><span class="tasCount"></span>' +
    '<button class="zuClose tasClose" type="button" aria-label="Tutup">✕</button></header><nav class="tasCats" role="tablist"></nav>' +
    '<div class="tasBody"><div class="tasLeft"><div class="tasGrid" role="listbox"></div><div class="tasNear"></div></div><aside class="tasDetail" aria-live="polite"></aside></div></div>';
  shell.append(btn, el);
  const $ = s => el.querySelector(s);
  let open = false, cat = 'semua', sel = null, armed = null;

  function thumb(i, px, role = 'ikon') {
    const c = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); c.width = c.height = Math.round(px * dpr);
    c.style.width = c.style.height = px + 'px';
    const g = c.getContext('2d'); g.scale(dpr, dpr); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    let tries = 0; const paint = () => { g.clearRect(0, 0, px, px); if (!ZItem.gambar(g, i, 0, 0, px, role) && tries++ < 25) setTimeout(paint, 160); };
    paint(); return c;
  }
  const where = i => i.at.w === 'tangan' ? 'dibawa' : i.at.w === 'tempat' ? 'di ' + ((ZTempat.get(i.at.s, i.at.map) || {}).name || 'meja').toLowerCase() : '';
  function visible() { return ZTas.list(i => i.at.w === 'tas' || i.at.w === 'tangan').sort((a, b) => (a.at.w === 'tangan' ? -1 : 0) - (b.at.w === 'tangan' ? -1 : 0) || b.t - a.t); }
  function render() {
    if (!open) return;
    const all = visible(), cats = [...new Set(all.map(ZItem.kat))];
    if (cat !== 'semua' && !cats.includes(cat)) cat = 'semua';
    $('.tasCount').textContent = all.reduce((a, i) => a + i.qty, 0) + ' barang';
    const nav = $('.tasCats'); nav.replaceChildren();
    for (const id of ['semua', ...Object.keys(ZItem.KATEGORI).filter(k => cats.includes(k))]) {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.cat = id;
      b.setAttribute('aria-selected', String(id === cat)); b.className = id === cat ? 'on' : '';
      b.textContent = id === 'semua' ? 'Semua' : ZItem.KATEGORI[id].ikon + ' ' + ZItem.KATEGORI[id].label;
      b.onclick = () => { cat = id; render(); }; nav.append(b);
    }
    const list = all.filter(i => cat === 'semua' || ZItem.kat(i) === cat), grid = $('.tasGrid'); grid.replaceChildren();
    if (sel && !ZTas.cari(sel)) sel = null;
    if (!sel && list[0]) sel = list[0].uid;
    if (!list.length) grid.innerHTML = '<div class="tasEmpty"><b>Tasnya masih kosong</b><span>Barang yang dibeli, didapat, atau diambil akan masuk ke sini.</span></div>';
    for (const i of list) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tasItem' + (i.uid === sel ? ' on' : ''); b.dataset.uid = i.uid; b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', String(i.uid === sel)); b.setAttribute('aria-label', ZItem.nama(i) + (i.qty > 1 ? ', ' + i.qty : '') + (i.level != null ? ', sisa ' + Math.round(i.level * 100) + '%' : ''));
      b.append(thumb(i, 64));
      const n = document.createElement('span'); n.className = 'tasName'; n.textContent = ZItem.nama(i); b.append(n);
      if (i.qty > 1) { const q = document.createElement('i'); q.className = 'tasQty'; q.textContent = '×' + i.qty; b.append(q); }
      if (i.level != null && i.level < 0.999) { const r = document.createElement('i'); r.className = 'tasRing'; r.style.setProperty('--l', i.level); r.title = 'sisa ' + Math.round(i.level * 100) + '%'; b.append(r); }
      if (i.at.w === 'tangan') { const h = document.createElement('i'); h.className = 'tasHeld'; h.textContent = 'dibawa'; b.append(h); }
      b.onclick = () => { sel = i.uid; armed = null; ZSuara.main('klik'); render(); };
      grid.append(b);
    }
    near(); detail();
  }
  function near() {
    const box = $('.tasNear'), ctx = ZAksi.konteks(), s = ctx.permukaan; box.replaceChildren();
    if (!s) return;
    const on = ZTempat.isi(s.id, ctx.map);
    const h = document.createElement('div'); h.className = 'tasNearHead'; h.textContent = 'Di dekat Zila · ' + s.name + (on.length ? '' : ' (kosong)'); box.append(h);
    for (const i of on) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tasItem small' + (i.uid === sel ? ' on' : ''); b.dataset.uid = i.uid;
      b.append(thumb(i, 44)); const n = document.createElement('span'); n.className = 'tasName'; n.textContent = ZItem.nama(i); b.append(n);
      b.onclick = () => { sel = i.uid; armed = null; render(); }; box.append(b);
    }
  }
  function detail() {
    const box = $('.tasDetail'); box.replaceChildren();
    const i = sel && ZTas.cari(sel); if (!i) { box.innerHTML = '<p class="tasHint">Pilih barang untuk lihat detail.</p>'; return; }
    const d = ZItem.def(i.type) || {}, k = ZItem.KATEGORI[ZItem.kat(i)] || {};
    const art = document.createElement('div'); art.className = 'tasArt'; art.append(thumb(i, 128, 'detail')); box.append(art);
    const h = document.createElement('h3'); h.textContent = ZItem.nama(i); box.append(h);
    const chips = document.createElement('div'); chips.className = 'tasChips';
    const add = (t, cls) => { if (!t) return; const c = document.createElement('span'); c.textContent = t; if (cls) c.className = cls; chips.append(c); };
    add((k.ikon || '') + ' ' + (k.label || '')); add(i.size && 'Ukuran ' + i.size); (i.toppings || []).forEach(t => add('+' + t));
    if (i.level != null) add(ZItem.tahap(i) === 'kosong' ? 'kosong' : 'sisa ' + Math.round(i.level * 100) + '%', 'lvl');
    add(i.cond && i.cond !== 'baik' && i.cond); add(i.qty > 1 && '×' + i.qty); add(where(i)); add(d.cerita && 'barang cerita', 'story');
    box.append(chips);
    const p = document.createElement('p'); p.className = 'tasDesc'; p.textContent = ZItem.ket(i); box.append(p);
    if (i.src && (i.src.map || i.src.dari)) { const s = document.createElement('p'); s.className = 'tasSrc'; s.textContent = 'Dari ' + (i.src.dari || ({ mixue: 'Mixue', room: 'kamar' })[i.src.map] || i.src.map) + (i.src.ticket ? ' · ' + i.src.ticket : ''); box.append(s); }
    const acts = document.createElement('div'); acts.className = 'zuActs tasActs';
    for (const a of ZAksi.daftar(i)) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.act = a.id;
      b.className = 'zuAct' + (a.primary ? ' primary' : '') + (a.ghost ? ' ghost' : '') + (armed === a.id ? ' armed' : '');
      b.innerHTML = '<span><b></b>' + (a.sub || armed === a.id ? '<small></small>' : '') + '</span>';
      b.querySelector('b').textContent = armed === a.id ? 'Yakin buang?' : a.label; if (b.querySelector('small')) b.querySelector('small').textContent = armed === a.id ? 'tekan sekali lagi' : a.sub;
      b.onclick = () => act(i, a);
      acts.append(b);
    }
    box.append(acts);
  }
  function act(i, a) {
    if (a.bahaya && armed !== a.id) { armed = a.id; detail(); return; }
    armed = null;
    if (POPUP.has(a.id)) { const ctx = ZAksi.konteks(); tutup(); ZAksi.jalankan(i, a.id, ctx); return; }
    ZAksi.jalankan(i, a.id); render();
  }
  function buka(uid) {
    if (open) return true;
    if (typeof vBusy === 'function' && vBusy()) return false;
    if (typeof ZLok === 'object' && ZLok.panelOpen && ZLok.panelOpen()) return false;
    if (typeof vBegin === 'function') vBegin('tas');
    open = true; armed = null; if (uid) sel = uid;
    el.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); ZSuara.main('buka');
    render();
    requestAnimationFrame(() => { const b = el.querySelector('.tasItem.on') || $('.tasClose'); b.focus({ preventScroll: true }); });
    return true;
  }
  function tutup(silent) {
    if (!open) return; open = false; el.classList.remove('on'); btn.setAttribute('aria-expanded', 'false');
    if (!silent && typeof vEnd === 'function') { inEnd = true; try { vEnd(); } finally { inEnd = false; } }
  }
  let inEnd = false;
  if (typeof vEnd === 'function') { const prev = vEnd; vEnd = function () { if (open && !inEnd) tutup(true); return prev.apply(this, arguments); }; }
  btn.onclick = e => { e.stopPropagation(); open ? tutup() : buka(); };
  $('.tasClose').onclick = () => tutup();
  el.addEventListener('click', e => { if (e.target === el) tutup(); });
  addEventListener('keydown', e => {
    if (open) {
      if (e.key === 'Escape' || e.code === 'KeyI') { e.preventDefault(); e.stopImmediatePropagation(); tutup(); return; }
      if (e.target && e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.stopImmediatePropagation(); return; }
      if (/^(Arrow|Key[WASDE]|Space|Shift)/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); }
      return;
    }
    if (e.code === 'KeyI' && !e.repeat && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) { if (buka()) { e.preventDefault(); e.stopImmediatePropagation(); } }
  }, true);
  // badge + hide the button where it would cover something (dialogue, other panels, the motor transition)
  function badge() { btn.querySelector('b').textContent = String(ZTas.list(i => i.at.w === 'tas' || i.at.w === 'tangan').reduce((a, i) => a + i.qty, 0) || ''); }
  ZTas.on(() => { badge(); if (open) render(); });
  setInterval(() => {
    const hide = !open && ((typeof vBusy === 'function' && vBusy()) || (typeof travelBusy !== 'undefined' && travelBusy) || document.body.classList.contains('tk-eat'));
    btn.classList.toggle('hide', !!hide);
    // sit next to the activity button (the control the player already knows), else top right (CSS)
    const a = document.getElementById('vActivityBtn'), sr = shell.getBoundingClientRect(), r = a && a.offsetParent ? a.getBoundingClientRect() : null;
    if (r && r.width) { btn.style.left = Math.round(r.left - sr.left - 54) + 'px'; btn.style.top = Math.round(r.top - sr.top + r.height / 2 - 23) + 'px'; btn.style.right = 'auto'; }
    else { btn.style.left = ''; btn.style.top = ''; btn.style.right = ''; }
  }, 200);
  setTimeout(badge, 0);
  return { buka, tutup: () => tutup(), pilih: u => { sel = u; render(); }, get isOpen() { return open; }, el, btn };
})();
