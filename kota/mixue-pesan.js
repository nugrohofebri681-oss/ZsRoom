/* Mixue catalog + ordering UI (P1.2). Gameplay-neutral: it reads MIXUE_KATALOG (kota/data/mixue-katalog.js),
 * lets the player browse by category, pick size / toppings / quantity, fill a cart and pay virtually, then hands
 * the paid order to the caller (kota/mixue.js) as plain data:
 *   { ticket, method, total, lines: [{ product, size, toppings, qty, unit, total }] }
 * Adding a product = one line in the catalog data; nothing here changes.
 * Product art: product.art (Codex, P1.2). Until a file exists the card shows a neutral silhouette of the product's
 * form, labelled "gambar menyusul" — a stand-in, never final art.
 */
const ZMixuePesan = (() => {
  'use strict';
  if (typeof MIXUE_KATALOG !== 'object') return null;
  const K = MIXUE_KATALOG, byId = Object.fromEntries(K.products.map(p => [p.id, p]));
  const TOP = Object.fromEntries(K.toppings.map(t => [t.id, t]));
  const MAX_ITEMS = 6;                                  // what Zila can carry on one tray
  const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  // ---------------------------------------------------------------- product images (art or stand-in silhouette)
  const art = {}, ready = {};
  function silhouette(form, size = 256) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), s = size / 256;
    g.scale(s, s); g.fillStyle = '#d9b9c8'; g.strokeStyle = '#8c6178'; g.lineWidth = 5; g.lineJoin = 'round';
    const path = f => { g.beginPath(); f(); g.fill(); g.stroke(); };
    if (form === 'cone') { path(() => { g.moveTo(98, 120); g.lineTo(158, 120); g.lineTo(128, 236); g.closePath(); }); path(() => { g.ellipse(128, 104, 46, 34, 0, 0, Math.PI * 2); }); path(() => { g.ellipse(128, 70, 30, 26, 0, 0, Math.PI * 2); }); }
    else if (form === 'sundae') { path(() => { g.moveTo(70, 130); g.lineTo(186, 130); g.lineTo(168, 226); g.lineTo(88, 226); g.closePath(); }); path(() => { g.ellipse(128, 118, 56, 30, 0, 0, Math.PI * 2); }); g.fillRect(150, 60, 8, 70); }
    else { const w = form === 'shake' ? 88 : 76; path(() => { g.moveTo(128 - w / 2 - 6, 64); g.lineTo(128 + w / 2 + 6, 64); g.lineTo(128 + w / 2 - 6, 232); g.lineTo(128 - w / 2 + 6, 232); g.closePath(); });
      g.fillStyle = '#8c6178'; g.fillRect(136, 18, form === 'shake' ? 12 : 8, 52); }
    return c;
  }
  const silo = {}; for (const f of Object.keys(K.forms)) silo[f] = silhouette(f);
  function image(p) {                                   // an <img>/<canvas> usable with drawImage; real art once loaded
    if (!art[p.id]) { const im = new Image(); im.onload = () => { ready[p.id] = true; }; im.src = p.art; art[p.id] = im; }
    return ready[p.id] ? art[p.id] : silo[p.form];
  }
  const hasArt = p => (image(p), !!ready[p.id]);
  function thumb(p, cls) {
    const box = el('div', 'mxThumb ' + (cls || '')); box.dataset.form = p.form;
    const im = new Image(); im.alt = p.name; im.decoding = 'async';
    let stub = false;
    im.onload = () => { if (!stub) { box.classList.remove('stub'); ready[p.id] = true; } };
    im.onerror = () => { stub = true; box.classList.add('stub'); im.onerror = null; im.src = silo[p.form].toDataURL(); };
    im.src = p.art; box.append(im);
    box.append(el('span', 'mxStubTag', 'gambar menyusul'));
    if (!ready[p.id]) box.classList.add('stub');
    return box;
  }

  // ---------------------------------------------------------------- state + pricing
  const st = { open: false, cat: K.categories[0].id, cart: [], view: 'menu', detail: null, method: null, onPaid: null, onCancel: null, ticket: 0 };
  const unitPrice = (p, size, tops) => (size ? p.sizes.find(s => s.id === size).price : p.price) + tops.reduce((a, t) => a + TOP[t].price, 0);
  const count = () => st.cart.reduce((a, l) => a + l.qty, 0);
  const total = () => st.cart.reduce((a, l) => a + l.qty * l.unit, 0);
  const sameLine = (a, b) => a.product.id === b.product.id && a.size === b.size && a.toppings.join() === b.toppings.join();

  function add(p, size, tops, qty) {
    qty = Math.max(1, Math.min(qty, MAX_ITEMS - count())); if (qty <= 0) return false;
    const line = { product: p, size, toppings: tops.slice().sort(), qty, unit: unitPrice(p, size, tops) };
    const hit = st.cart.find(l => sameLine(l, line)); if (hit) hit.qty += qty; else st.cart.push(line);
    return true;
  }

  // ---------------------------------------------------------------- DOM
  let root = null, body = null, bar = null, title = null, kicker = null, back = null;
  function build() {
    root = el('div', 'zl-modal mxShop'); root.id = 'mxShop'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    const panel = el('div', 'mxPanel');
    const head = el('div', 'mxHead');
    back = el('button', 'mxBack', '‹'); back.type = 'button'; back.setAttribute('aria-label', 'Kembali'); back.onclick = () => go(st.view === 'pay' ? 'cart' : 'menu');
    const ht = el('div', 'mxHeadT'); kicker = el('div', 'mxKicker', 'MIXUE · KASIR'); title = el('div', 'mxTitle', 'Menu'); ht.append(kicker, title);
    const x = el('button', 'mxX', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Tutup'); x.onclick = () => close(true);
    head.append(back, ht, x);
    body = el('div', 'mxBody'); bar = el('div', 'mxBar');
    panel.append(head, body, bar); root.append(panel);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (st.view === 'menu') close(true); else back.onclick(); } });
    document.getElementById('shell').append(root);
  }
  function go(view, detail) { st.view = view; st.detail = detail || null; render(); body.scrollTop = 0; }

  function render() {
    back.hidden = st.view === 'menu' || st.view === 'done';
    title.textContent = { menu: 'Menu', detail: st.detail ? st.detail.name : '', cart: 'Keranjang', pay: 'Pembayaran', done: 'Pesanan diterima' }[st.view];
    body.replaceChildren(); bar.replaceChildren(); root.dataset.view = st.view;
    ({ menu: viewMenu, detail: viewDetail, cart: viewCart, pay: viewPay, done: viewDone })[st.view]();
  }

  function viewMenu() {
    const tabs = el('div', 'mxTabs'); tabs.setAttribute('role', 'tablist');
    for (const c of K.categories) {
      const n = K.products.filter(p => p.category === c.id).length; if (!n) continue;
      const b = el('button', 'mxTab' + (c.id === st.cat ? ' on' : ''), c.name); b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', c.id === st.cat); b.onclick = () => { st.cat = c.id; render(); };
      tabs.append(b);
    }
    const cat = K.categories.find(c => c.id === st.cat);
    const note = el('div', 'mxNote'); note.append(el('b', '', cat.name), el('span', '', ' · ' + cat.note));
    const grid = el('div', 'mxGrid');
    for (const p of K.products.filter(p => p.category === st.cat)) {
      const card = el('button', 'mxCard'); card.type = 'button'; card.dataset.id = p.id; card.onclick = () => go('detail', p);
      const info = el('div', 'mxCardInfo');
      info.append(el('div', 'mxName', p.name), el('div', 'mxDesc', p.desc));
      const foot = el('div', 'mxCardFoot'); foot.append(el('span', 'mxPrice', (p.sizes ? 'mulai ' : '') + rp(p.price)), el('span', 'mxPlus', '+'));
      info.append(foot); card.append(thumb(p), info); grid.append(card);
    }
    const ref = el('div', 'mxRef', K.priceStatus === 'gerai' ? 'Harga gerai ' + K.outlet : 'Harga umum Mixue Indonesia (bisa beda di gerai Lhokseumawe). Pembayaran virtual, bukan uang sungguhan.');
    body.append(tabs, note, grid, ref);
    cartBar();
  }

  function viewDetail() {
    const p = st.detail; let size = p.sizes ? p.sizes[0].id : null, tops = [], qty = 1;
    const wrap = el('div', 'mxDetail');
    const hero = thumb(p, 'big');
    const info = el('div', 'mxDInfo');
    info.append(el('div', 'mxDName', p.name), el('div', 'mxDDesc', p.desc));
    const meta = el('div', 'mxDMeta', K.forms[p.form].label + (p.priceRange ? ' · kisaran sumber ' + rp(p.priceRange[0]) + '–' + rp(p.priceRange[1]) : ''));
    info.append(meta);
    const opts = el('div', 'mxOpts');
    if (p.sizes) {
      const g = el('div', 'mxOptG'); g.append(el('div', 'mxOptL', 'Ukuran'));
      const row = el('div', 'mxSeg');
      for (const s of p.sizes) { const b = el('button', 'mxSegB', s.id + ' · ' + rp(s.price)); b.type = 'button'; b.dataset.size = s.id; b.onclick = () => { size = s.id; upd(); }; row.append(b); }
      g.append(row); opts.append(g);
    }
    if (p.toppings.length) {
      const g = el('div', 'mxOptG'); g.append(el('div', 'mxOptL', 'Tambah topping'));
      const row = el('div', 'mxChips');
      for (const id of p.toppings) { const t = TOP[id]; const b = el('button', 'mxChip', t.name + ' +' + rp(t.price)); b.type = 'button'; b.dataset.top = id; b.onclick = () => { tops = tops.includes(id) ? tops.filter(x => x !== id) : tops.concat(id); upd(); }; row.append(b); }
      g.append(row); opts.append(g);
    }
    const qg = el('div', 'mxOptG'); qg.append(el('div', 'mxOptL', 'Jumlah'));
    const step = el('div', 'mxStep'); const minus = el('button', 'mxStepB', '−'), num = el('span', 'mxStepN', '1'), plus = el('button', 'mxStepB', '+');
    minus.type = plus.type = 'button'; minus.setAttribute('aria-label', 'Kurangi'); plus.setAttribute('aria-label', 'Tambah');
    minus.onclick = () => { qty = Math.max(1, qty - 1); upd(); }; plus.onclick = () => { qty = Math.min(MAX_ITEMS - count(), qty + 1); upd(); };
    step.append(minus, num, plus); qg.append(step); opts.append(qg);
    wrap.append(hero, info, opts); body.append(wrap);
    const addB = el('button', 'mxPrimary'); addB.type = 'button';
    const full = MAX_ITEMS - count() <= 0;
    addB.onclick = () => { if (add(p, size, tops, qty)) go('menu'); };
    bar.append(addB);
    function upd() {
      opts.querySelectorAll('.mxSegB').forEach(b => b.classList.toggle('on', b.dataset.size === size));
      opts.querySelectorAll('.mxChip').forEach(b => b.classList.toggle('on', tops.includes(b.dataset.top)));
      num.textContent = qty; minus.disabled = qty <= 1; plus.disabled = qty >= MAX_ITEMS - count();
      addB.disabled = full; addB.textContent = full ? 'Nampan penuh (maks ' + MAX_ITEMS + ')' : 'Tambah ' + qty + ' · ' + rp(qty * unitPrice(p, size, tops));
    }
    upd();
  }

  function lineLabel(l) { return [l.size, ...l.toppings.map(t => '+' + TOP[t].name)].filter(Boolean).join(' · '); }
  function viewCart() {
    if (!st.cart.length) { body.append(el('div', 'mxEmpty', 'Keranjang masih kosong.')); const b = el('button', 'mxPrimary', 'Lihat menu'); b.type = 'button'; b.onclick = () => go('menu'); bar.append(b); return; }
    const list = el('div', 'mxLines');
    st.cart.forEach((l, i) => {
      const row = el('div', 'mxLine'); row.dataset.id = l.product.id;
      const mid = el('div', 'mxLineMid'); mid.append(el('div', 'mxName', l.product.name), el('div', 'mxDesc', lineLabel(l) || rp(l.unit)), el('div', 'mxPrice', rp(l.unit * l.qty)));
      const step = el('div', 'mxStep sm'); const m = el('button', 'mxStepB', '−'), n = el('span', 'mxStepN', String(l.qty)), pl = el('button', 'mxStepB', '+');
      m.type = pl.type = 'button'; m.setAttribute('aria-label', 'Kurangi'); pl.setAttribute('aria-label', 'Tambah');
      m.onclick = () => { l.qty--; if (!l.qty) st.cart.splice(i, 1); render(); };
      pl.onclick = () => { if (count() < MAX_ITEMS) { l.qty++; render(); } }; pl.disabled = count() >= MAX_ITEMS;
      step.append(m, n, pl); row.append(thumb(l.product, 'sm'), mid, step); list.append(row);
    });
    const sum = el('div', 'mxSum'); sum.append(el('span', '', count() + ' item'), el('b', '', rp(total())));
    body.append(list, sum, el('div', 'mxRef', 'Maksimal ' + MAX_ITEMS + ' item per pesanan (satu nampan).'));
    const b = el('button', 'mxPrimary', 'Bayar · ' + rp(total())); b.type = 'button'; b.onclick = () => go('pay'); bar.append(b);
  }

  const METHODS = [{ id: 'qris', name: 'QRIS', sub: 'Scan kode di kasir (virtual)' }, { id: 'tunai', name: 'Tunai', sub: 'Bayar ke kasir (virtual)' }];
  function viewPay() {
    const box = el('div', 'mxPay');
    box.append(el('div', 'mxPayT', 'Total bayar'), el('div', 'mxPayN', rp(total())));
    const m = el('div', 'mxMethods'); m.setAttribute('role', 'radiogroup');
    for (const o of METHODS) {
      const b = el('button', 'mxMethod' + (st.method === o.id ? ' on' : '')); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', st.method === o.id); b.dataset.m = o.id;
      b.append(el('b', '', o.name), el('span', '', o.sub)); b.onclick = () => { st.method = o.id; render(); }; m.append(b);
    }
    box.append(m);
    if (st.method === 'qris') { const q = el('div', 'mxQr'); q.append(qrArt(), el('span', '', 'Kode contoh untuk game, bukan pembayaran sungguhan')); box.append(q); }
    body.append(box);
    const b = el('button', 'mxPrimary', st.method ? 'Konfirmasi bayar ' + rp(total()) : 'Pilih cara bayar'); b.type = 'button'; b.disabled = !st.method;
    b.onclick = () => { b.disabled = true; b.textContent = 'Memproses…'; setTimeout(pay, 650); };
    bar.append(b);
  }
  function qrArt() {                                    // decorative pattern only, not a real code
    const c = document.createElement('canvas'); c.width = c.height = 116; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 116, 116); g.fillStyle = '#2a1828';
    let r = 7; for (let y = 0; y < 29; y++) for (let x = 0; x < 29; x++) { r = (r * 1103515245 + 12345) & 0x7fffffff; if ((r >> 7) & 1) g.fillRect(4 + x * 3.7, 4 + y * 3.7, 3.7, 3.7); }
    for (const [x, y] of [[4, 4], [82, 4], [4, 82]]) { g.fillRect(x, y, 30, 30); g.fillStyle = '#fff'; g.fillRect(x + 5, y + 5, 20, 20); g.fillStyle = '#2a1828'; g.fillRect(x + 10, y + 10, 10, 10); }
    return c;
  }
  let order = null;
  function pay() {
    st.ticket++;
    order = { ticket: 'A-' + String(st.ticket).padStart(2, '0'), method: st.method, total: total(),
      lines: st.cart.map(l => ({ product: l.product, size: l.size, toppings: l.toppings.slice(), qty: l.qty, unit: l.unit, total: l.unit * l.qty })) };
    go('done');
  }
  function viewDone() {
    const r = el('div', 'mxReceipt');
    r.append(el('div', 'mxOk', '✓ Pembayaran berhasil'), el('div', 'mxQL', 'Nomor antrean'), el('div', 'mxQN', order.ticket));
    const lines = el('div', 'mxRLines');
    for (const l of order.lines) { const row = el('div', 'mxRLine'); row.append(el('span', '', l.qty + '× ' + l.product.name + (lineLabel(l) ? ' (' + lineLabel(l) + ')' : '')), el('span', '', rp(l.total))); lines.append(row); }
    const tot = el('div', 'mxRLine tot'); tot.append(el('span', '', 'Total · ' + (order.method === 'qris' ? 'QRIS' : 'Tunai')), el('span', '', rp(order.total)));
    lines.append(tot); r.append(lines, el('div', 'mxRef', 'Pesanan dibuat. Tunggu nomornya dipanggil, lalu ambil di meja ambil.'));
    body.append(r);
    const b = el('button', 'mxPrimary', 'Oke, tunggu dipanggil'); b.type = 'button';
    b.onclick = () => { const o = order, f = st.onPaid; st.cart = []; st.method = null; order = null; st.view = 'menu'; close(false); if (f) f(o); };
    bar.append(b);
  }
  function cartBar() {
    const n = count(); if (!n) { bar.append(el('div', 'mxBarHint', 'Pilih menu, lalu tambahkan ke keranjang.')); return; }
    const b = el('button', 'mxPrimary cart'); b.type = 'button';
    b.append(el('span', 'mxCartN', String(n)), el('span', '', 'Lihat keranjang'), el('b', '', rp(total())));
    b.onclick = () => go('cart'); bar.append(b);
  }

  // ---------------------------------------------------------------- open / close
  function open({ onPaid, onCancel } = {}) {
    if (!root) build();
    st.onPaid = onPaid || null; st.onCancel = onCancel || null; st.open = true;
    if (typeof dialog !== 'undefined' && dialog) { dialog = null; di = 0; if (window.ZDialog) ZDialog.hide(); }
    P.moving = false; go('menu');
    root.classList.add('on'); document.body.classList.add('mx-shop');
    setTimeout(() => (root.querySelector('.mxTab.on') || root.querySelector('button')).focus({ preventScroll: true }), 30);
  }
  function close(cancelled) {
    if (!root || !st.open) return;
    st.open = false; root.classList.remove('on'); document.body.classList.remove('mx-shop');
    if (cancelled && st.onCancel) st.onCancel();
  }

  return { open, close, add, image, hasArt, silhouette: f => silo[f], rp, get state() { return st; }, get count() { return count(); }, get total() { return total(); }, byId, catalog: K, MAX_ITEMS };
})();
