/* Mixue on the ZLok kit — P1 of Lhokseumawe District V1 (docs/lhokseumawe/P0_AUDIT.md §4).
 *
 * Same art as before (assets/mixue/latar-mixue.webp); what changes is how the shop plays:
 *   kasir  -> choose from the menu (centred sheet), get a queue number
 *   wait   -> the order is made; the cashier calls the number (bark), the pickup counter lights up
 *   ambil  -> Zila carries the cup / cup sundae
 *   meja   -> sit and eat or drink (the existing eating overlay; the first time, the existing selfie)
 *   plus two customers to talk to, the Snow King statue, and the door (travel menu, by motor).
 * P1.3 (R2): the shop runs on the reusable ZToko modules (kota/toko/*, wired in kota/mixue-toko.js): catalog + cart +
 * virtual payment + queue ticket, products carried in Zila's right hand (one product) or on a tray (more), placed on
 * the table when she sits, eaten / drunk one by one in the eat panel (lick / spoon / straw, the level goes down step
 * by step), put back on the table and picked up again, empty cups cleaned off the table and thrown in the bin.
 * Names of the staff and customers are game characters, not real people; there are no prices
 * because the menu prices of the real shop are not verified (game design, see the P0 audit).
 * The old Mixue code stays in index.html and runs with ?lok=lama.
 */
const ZMixue = (() => {
  'use strict';
  if (typeof ZLok !== 'object' || ZLok.off) return null;
  const ITEMS = MIXUE_ITEMS, IMG = MIXUE_ITEM_IMAGES;
  // R2 (layout A2 + painted interior from art PR #98) is the default on this preview branch;
  // ?mixue=p1 keeps the P1 slice (old art, box occlusion) for comparison, ?lok=lama the pre-kit map.
  const R2 = !/[?&]mixue=p1\b/.test(location.search);
  // P1.2/P1.3: with R2 the kasir sells the full catalog (kota/mixue-toko.js -> ZToko modules); P1 keeps 3 items
  const T = R2 && typeof ZMixueToko === 'object' && ZMixueToko ? ZMixueToko : null;
  const SHOP = T ? T.shop : null, FORMS = SHOP ? SHOP.catalog.forms : null;
  const pics = {}; for (const k in IMG) { pics[k] = new Image(); pics[k].src = IMG[k]; }
  const KASIR = 'Kak Dani';
  const st = { stage: 'none', item: null, ticket: 0, readyAt: 0, called: false, talked: {}, photo: false, ate: 0, waitMs: 6500 };
  const ticket = () => 'A-' + String(st.ticket).padStart(2, '0');
  // P1.4: the products are item instances of the global inventory (inti/tas.js). st.pending = the paid order on the
  // counter (plain lines, not owned yet); from the pickup on they are Zila's: st.tray = what she carries visibly
  // (ZTas 'tangan', the contextual tray / hand visual), the tables hold theirs as ZTempat surfaces (T.meja),
  // st.hand = the product in the eat popup. Leaving the shop puts what she carries into the bag, nothing is dropped.
  Object.assign(st, { pending: [], hand: null, seat: null, slide: null, keep: false, cleaned: 0, thrown: 0, home: 0 });
  // st.tray: read = the carried instances in carry order; assign (tests, resets) = carry exactly these (others dropped)
  Object.defineProperty(st, 'tray', { enumerable: true, get: () => SHOP ? ZTas.pegang().sort((a, b) => (a.at.o || 0) - (b.at.o || 0)) : [],
    set: list => { if (!SHOP) return; for (const it of ZTas.pegang()) if (!list.includes(it)) ZTas.hapus(it); list.forEach(hold); } });
  let holdN = 0;
  const hold = it => ZTas.pindah(ZTas.adopsi(it), { w: 'tangan', o: ++holdN });
  const orderList = () => (st.stage === 'ordered' || st.stage === 'ready') && st.pending.length ? st.pending : st.tray;
  const orderName = () => SHOP && orderList().length ? (orderList().length === 1 ? orderList()[0].product.name : orderList().length + ' item (' + orderList()[0].product.name + ', …)') : (st.item ? ITEMS[st.item].name : '');
  const isEmpty = it => it.level <= 0.001;
  const say = ZLok.say;

  // ---------------------------------------------------------------- order flow
  function openMenu() {
    const grid = document.createElement('div'); grid.className = 'zuGrid';
    ZLok.sheet({
      kicker: 'MIXUE · KASIR', title: 'Mau pesan apa?', who: 'zila', expr: 'senang',
      line: 'Emmm.. mau yang mana yaa? Semua keliatan enak kaliii 😭',
      art: menuArt(), tag: 'menu hari ini',
      actions: Object.keys(ITEMS).map(id => ({
        label: ITEMS[id].name, sub: ITEMS[id].short + (st.ate && mixueConsumed.has(id) ? ' · udah dicoba' : ''), icon: id === 'twin' ? 'sparkle' : 'heart',
        primary: id === 'twin', fn: () => order(id),
      })).concat([{ label: 'Nanti dulu', ghost: true, icon: 'back', fn: () => { ZUI.sheetApi.close(); say([KASIR + ': siap, Kak. Kalau udah mau, panggil aja yaa.']); } }]),
    });
  }
  function menuArt() {
    const row = document.createElement('div'); row.className = 'zlArt';
    row.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:stretch';
    for (const id of Object.keys(ITEMS)) {
      const im = new Image(); im.src = IMG[id]; im.alt = ITEMS[id].name;          // the item art carries its own name label
      im.style.cssText = 'width:100%;min-height:0;background:#f8dfe7;border:2px solid #d9809f;box-sizing:border-box';
      row.append(im);
    }
    return row;
  }
  function order(id) {
    ZUI.sheetApi.close();
    st.stage = 'ordered'; st.item = id; st.ticket++; st.called = false; st.readyAt = performance.now() + st.waitMs;
    mixueSelected = null; mixueOrderCount++;
    say([
      KASIR + ': ' + ITEMS[id].name + ' satu yaa. Nomor antriannya ' + ticket() + '.',
      KASIR + ': ditunggu sebentar, nanti dipanggil di meja ambil sebelah kanan ♡',
      'Oke kakk, makasihh hehe.',
    ]);
  }
  function openShop() {
    SHOP.open({
      onPaid: placeOrder,
      onCancel: () => say([KASIR + ': siap, Kak. Kalau udah mau, panggil aja yaa.']),
    });
  }
  function placeOrder(o) {
    st.ticket = +o.ticket.slice(2); st.called = false; st.item = null;
    st.pending = []; for (const l of o.lines) for (let i = 0; i < l.qty; i++) st.pending.push({ product: l.product, size: T.aset.size(l.product.id, l.size), toppings: l.toppings, level: 1, price: l.unit });
    T.aset.preload(st.pending, ['held', 'table', 'catalog']);  // world art (hand / tray / table) + the bag icon load while the order is made
    st.stage = 'ordered'; st.readyAt = performance.now() + Math.min(12000, 3500 + 1200 * st.pending.length);
    st.paid = o; mixueSelected = null; mixueOrderCount++;
    say([
      KASIR + ': Pembayaran ' + (o.method === 'qris' ? 'QRIS' : 'tunai') + ' diterima, makasih Kak! Nomornya ' + o.ticket + '.',
      KASIR + ': ditunggu sebentar, nanti dipanggil di meja ambil sebelah kanan ♡',
      'Oke kakk, makasihh hehe.',
    ]);
  }
  function pickUp() {
    if (st.stage === 'ordered') { say(['Masih dibikin.. sabar, Zila. Sabarrr. Hehe.', '(Nomor ' + ticket() + ' belum dipanggil.)']); return; }
    st.stage = 'carry';
    if (SHOP) {
      for (const it of st.pending) { it.src = { map: 'mixue', ticket: ticket(), t: Date.now() }; hold(it); }   // now hers: into the global inventory
      st.pending = [];
      const drinks = st.tray.filter(t => FORMS[t.product.form].act === 'drink').length;
      say(['Staf Mixue: ' + ticket() + ', ' + orderName() + '. Selamat menikmati, Kak!', drinks === st.tray.length ? 'Yehhh, dingin kaliii 🧋' : 'Es krimmm! Langsung gigit ahh 🍦', '(Cari meja kosong buat duduk.)']);
      return;
    }
    mixueSelected = st.item;
    say(['Staf Mixue: ' + ticket() + ', ' + ITEMS[st.item].name + '. Selamat menikmati, Kak!', st.item === 'twin' ? 'Yeay, boba-nya banyak 😭🧋' : 'Es krimmm! Langsung gigit ahh 🍦', '(Cari meja kosong buat duduk.)']);
  }
  // ---------------------------------------------------------------- table: sit, eat / drink, put back, clean (P1.3)
  // Sitting: Zila walks the last step to the seat (input waits), the products go on the table and the table sheet
  // opens. Seated pose: ZDuduk (Codex P-D, #124/#99) where it exists for her outfit; else she stands at the seat.
  const ANGKAT_KURSI = 30;                                      // hip above the floor point at the chair, world units
  function slideTo(x, y, dir, after) {
    const d = Math.hypot(x - P.x, y - P.y);
    st.slide = { fx: P.x, fy: P.y, tx: x, ty: y, dir, after, t0: performance.now(), ms: Math.max(140, Math.min(700, d * 7)) };
  }
  function slideTick(now) {
    const s = st.slide; if (!s) return;
    const t = Math.min(1, (now - s.t0) / s.ms), dx = s.tx - s.fx, dy = s.ty - s.fy;
    P.x = s.fx + dx * t; P.y = s.fy + dy * t;
    if (t < 1 && Math.hypot(dx, dy) > 2) { P.moving = true; P.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); return; }
    P.moving = false; P.dir = s.dir; st.slide = null; if (s.after) s.after();
  }
  const tableName = id => (spotsR2.find(o => o.id === id) || {}).name || 'Meja';
  const pct = it => Math.round(it.level * 100) + '%';
  const itemLabel = it => [it.size, ...(it.toppings || []).map(x => '+' + x)].filter(Boolean).join(' ');
  function sit(spot) {
    const [sx, sy, dir] = spot.seat;
    slideTo(sx, sy, dir, () => {
      st.seat = spot.id; st.stage = 'seated';
      // seated pose (P-D) where it exists: her floor point moves onto the chair (just above the front chair's base
      // line), so the chair back covers her like the Codex placement; without the pose she stands at the seat as before
      if (typeof ZDuduk === 'object' && ZDuduk.siap(dir)) { if (spot.kursi) { st.kursiDari = P.y; P.y = spot.kursi; } ZDuduk.duduk({ dir, angkat: ANGKAT_KURSI }); }
      const n = st.tray.length ? T.meja.put(spot.id, st.tray) : 0;        // the rest stays carried
      tableSheet(st.tray.length ? 'Mejanya penuh, sisanya dipegang dulu.' : n ? 'Taruh di meja dulu, terus dinikmati satu-satu ♡' : 'Duduk lagi ah.');
    });
  }
  function tableArt(items) {                                    // the table seen up close: its products at their level
    const n = Math.max(3, items.length), c = document.createElement('canvas'); c.width = n * 44 * 3; c.height = 64 * 3;
    c.className = 'tkTableArt'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', items.map(it => it.product.name + ' ' + pct(it)).join(', '));
    const g = c.getContext('2d'); g.scale(3, 3); g.imageSmoothingEnabled = true;
    g.fillStyle = '#f3dde6'; g.beginPath(); g.roundRect(4, 46, n * 44 - 8, 14, 6); g.fill();
    items.forEach((it, i) => { const x = (n * 44) / 2 + (i - (items.length - 1) / 2) * 44;
      if (!T.aset.draw(g, it.product.id, it.size, 'table', x, 56, { level: it.level })) g.drawImage(ZToko.silhouette(it.product.form, 40), x - 20, 16, 40, 40); });
    return c;
  }
  function tableSheet(line) {
    const id = st.seat, items = T.meja.items(id), full = T.meja.full(id), emp = T.meja.empties(id);
    const acts = full.map((it, i) => {
      const f = FORMS[it.product.form];
      return { id: 'makan-' + i, label: (f.act === 'drink' ? 'Minum ' : 'Makan ') + it.product.name, sub: [itemLabel(it), 'sisa ' + pct(it)].filter(Boolean).join(' · '),
        icon: 'heart', primary: i === 0, fn: () => consume(it) };
    });
    if (emp.length) acts.push({ id: 'bersihkan', label: 'Bersihkan meja', sub: emp.length + ' kemasan kosong, bawa ke tempat sampah', icon: 'sparkle', primary: !full.length, fn: cleanTable });
    if (full.length) acts.push({ id: 'bawa', label: 'Bawa lagi', sub: 'ambil pesanan dari meja', icon: 'next', fn: takeBack });
    acts.push({ id: 'berdiri', label: 'Berdiri', ghost: true, icon: 'back', fn: () => ZUI.sheetApi.close() });
    st.keep = false;
    ZLok.sheet({ kicker: 'MIXUE · ' + tableName(id).toUpperCase(), title: items.length ? items.length + ' di meja' : 'Mejanya bersih', who: 'zila',
      expr: full.length ? 'senang' : 'netral', line: line || (full.length ? 'Mau yang mana dulu yaa?' : emp.length ? 'Udah habis semua. Beresin dulu mejanya.' : 'Mejanya udah bersih ✓'),
      art: items.length ? tableArt(items) : null, tag: 'di meja', actions: acts,
      onClose: () => { if (st.keep) { st.keep = false; return; } standUp(); } });
  }
  function consume(it) {
    st.keep = true; ZUI.sheetApi.close();
    const id = st.seat, i = T.meja.items(id).indexOf(it); if (i >= 0) it = T.meja.take(id, i);
    st.hand = it; st.stage = 'eating'; mixueSelected = null;
    T.makan.open(it, {
      onPut: (_, info) => { st.hand = null; T.meja.put(id, [it]); st.stage = 'seated'; if (info) info.shown = true; tableSheet(info && info.ringkas ? info.line : 'Taruh dulu, nanti dilanjut.'); },
      onDone: (_, info) => { if (info) info.shown = true;
        st.hand = null; st.stage = 'seated'; mixueConsumed.add(it.product.id); st.ate++;
        const f = FORMS[it.product.form];
        if (f.empty === 'cup') { ZTas.ubah(it, { level: 0 }); T.meja.put(id, [it]); } else ZTas.hapus(it);   // a cone is eaten whole
        tableSheet(f.empty === 'cup' ? 'Habiss. Gelasnya taruh di meja dulu.' : 'Cone-nya ikut dimakan, habis 😋');
      },
    });
  }
  function cleanTable() {
    const emp = T.meja.clean(st.seat); emp.forEach(hold); st.cleaned += emp.length;
    ZUI.sheetApi.close();                                         // stands up with the empties
  }
  function takeBack() {
    const id = st.seat, room = SHOP.MAX_ITEMS - st.tray.length;
    for (const it of T.meja.full(id).slice(0, room)) { const i = T.meja.items(id).indexOf(it); hold(T.meja.take(id, i)); }
    ZUI.sheetApi.close();
  }
  function standUp() {
    if (!st.seat) return;
    const id = st.seat; st.seat = null; st.stage = st.tray.length ? 'carry' : 'none';
    if (typeof ZDuduk === 'object') ZDuduk.berdiri();
    if (st.kursiDari != null) { P.y = st.kursiDari; st.kursiDari = null; }   // off the chair back to the seat point
    slideTo(P.x, Math.min(P.y + 22, 886), 'down', () => {
      if (st.tray.length && st.tray.every(isEmpty)) say(['Buang dulu ahh, biar ga diomelin.', '(Tempat sampahnya di sebelah meja ambil.)']);
      else if (T.meja.full(id).length && !st.tray.length) say(['(Pesanannya masih di meja. Duduk lagi kalau mau lanjut.)']);
    });
  }
  function throwAway() {
    const emp = st.tray.filter(isEmpty); emp.forEach(it => ZTas.hapus(it)); st.thrown += emp.length; ZSuara.main('keluar');
    st.stage = st.tray.length ? 'carry' : 'none';
    say(['(' + emp.length + ' kemasan kosong dibuang.)', T.meja.empties('meja2').length + T.meja.empties('meja4').length ? 'Eh, masih ada yang di meja lain.' : 'Bersih! Rajin kan aku ✓']);
  }
  function eat() {
    if (SHOP) return;
    const id = st.item; st.stage = 'eating';
    if (!mixueFirstEatDone) { say(['Eh eh, foto dulu! Pap dulu dongg.'], () => startMixueSelfie(id)); return; }
    startMixueEating(id);
  }

  // ---------------------------------------------------------------- spots
  const onTable = spot => !!(SHOP && spot && T.meja.items(spot.id) && T.meja.items(spot.id).length);
  const isTable = { verb: (spot) => st.stage === 'carry' || onTable(spot) ? 'Duduk' : 'Lihat', act: (spot) => {
    if (SHOP && spot && spot.seat && (st.stage === 'carry' || (onTable(spot) && (st.stage === 'none' || st.stage === 'ordered' || st.stage === 'ready')))) sit(spot);
    else if (st.stage === 'carry') eat();
    else if (st.stage === 'ordered' || st.stage === 'ready') say(['Lho, pesanannya belum diambil.', 'Ambil dulu di meja ambil sebelah kanan.']);
    else say(['Mejanya kosong. Bersih kali, tumben.', 'Pesan dulu, baru duduk. Masa duduk doang hehe.']);
  } };
  const spotsP1 = [
    { id: 'kasir', name: 'Kasir Mixue', verb: () => st.stage === 'none' ? 'Pesan' : 'Bicara', x: 560, y: 395, w: 180, h: 85, act: () => {
      if (st.stage === 'none') say([KASIR + ': Selamat datang di Mixue! Mau pesan apa hari ini? ♡', 'Emmm.. mau yang mana yaa..'], SHOP ? openShop : openMenu);
      else if (st.stage === 'ordered') say([KASIR + ': ' + ticket() + ' lagi dibuat yaa, Kak. Sebentar lagi!']);
      else if (st.stage === 'ready') say([KASIR + ': ' + ticket() + ' udah siap, ambil di sebelah kanan yaa ♡']);
      else say([KASIR + ': Selamat menikmati, Kak! Mejanya bebas pilih.']);
    } },
    { id: 'ambil', name: () => st.stage === 'ready' ? 'Pesanan ' + ticket() : 'Meja ambil', verb: () => st.stage === 'ready' ? 'Ambil' : 'Cek', x: 905, y: 400, w: 170, h: 80,
      when: () => st.stage === 'ordered' || st.stage === 'ready', act: pickUp },
    Object.assign({ id: 'meja1', name: 'Meja kanan atas', x: 900, y: 600, w: 105, h: 110 }, isTable),
    Object.assign({ id: 'meja2', name: 'Meja kanan bawah', x: 900, y: 780, w: 105, h: 110 }, isTable),
    { id: 'rara', name: 'Kak Rara', verb: 'Sapa', x: 440, y: 715, w: 70, h: 120, act: () => { st.talked.rara = true; say(st.talked.rara2 ?
      ['Kak Rara: O-Choco-nya enak loh, cokelatnya kerasa.', 'Noted kakk, nanti dicoba hehe.'] :
      ['Hai kakk, sendirian aja?', 'Kak Rara: Nunggu temen, hehe. Kamu baru pertama ke sini?', 'Ga sih, tapi tiap ke sini selalu bingung milih 😭', 'Kak Rara: Sama! Twin topping paling aman sih.'], () => { st.talked.rara2 = true; }); } },
    { id: 'fadil', name: 'Bang Fadil', verb: 'Sapa', x: 1052, y: 748, w: 72, h: 112, act: () => { st.talked.fadil = true; say(
      ['Bang Fadil: Antrinya lumayan ya sore gini.', 'Iyaa, tapi cepet kok dipanggilnya.', 'Bang Fadil: Mau pesen sundae buat adek, hehe.']); } },
    { id: 'snowking', name: 'Snow King', verb: 'Foto', x: 1155, y: 770, w: 62, h: 88, act: () => { st.photo = true; say(
      ['Lucu kali si Snow King 😭', 'Foto dulu ga si hahaha.', '(Cekrek! Foto Snow King masuk galeri HP Zila.)']); } },
    { id: 'pintu', name: 'Pintu keluar', verb: 'Keluar', x: 660, y: 920, w: 175, h: 60, act: () => {
      if (st.stage === 'ordered' || st.stage === 'ready') say(['EH, pesananku belum diambil!', 'Ambil dulu ahh, sayang kali kalau ditinggal.']);
      else if (st.stage === 'carry' && SHOP && st.tray.every(isEmpty)) say(['Eh, kemasannya buang dulu. Jangan jorok, Zila.']);
      else if (st.stage === 'carry') say(['Dibawa pulang aja deh. Masuk tas!', '(' + st.tray.length + ' barang masuk tas. Bisa dinikmati di mana aja.)'], takeHome);
      else if (SHOP && ['meja2', 'meja4'].some(m => T.meja.full(m).length)) say(['Isss, masih ada pesanan di meja!', 'Sayang kali, habisin dulu.']);
      else if (SHOP && ['meja2', 'meja4'].some(m => T.meja.empties(m).length)) say(['Mejanya belum dibersihin..', 'Beresin dulu ahh, biar enak buat yang lain.']);
      else openTravelMenu();
    } },
  ];
  const byId = id => spotsP1.find(o => o.id === id);
  // A2 rects (docs/lhokseumawe/p1_1/layout-kandidat.json, A2.spots); same behaviour as P1.
  const at = (o, x, y, w, h, extra) => Object.assign({}, o, { x, y, w, h }, extra || {});
  const spotsR2 = [
    at(byId('kasir'), 570, 330, 140, 56),
    at(byId('ambil'), 805, 346, 130, 54),
    Object.assign({ id: 'meja2', name: 'Meja kiri depan', x: 330, y: 735, w: 110, h: 64, seat: [385, 862, 'up'], kursi: 836 }, isTable),
    Object.assign({ id: 'meja4', name: 'Meja kanan depan', x: 1095, y: 750, w: 110, h: 64, seat: [1150, 876, 'up'], kursi: 851 }, isTable),
    at(byId('snowking'), 1290, 535, 60, 100),
    at(byId('pintu'), 690, 870, 156, 70),
    // P1.3: the bin next to the pickup counter (occluder 'tempat-sampah', solid [976,360,30,30]); only with empties in hand
    { id: 'sampah', name: 'Tempat sampah', verb: 'Buang', x: 950, y: 330, w: 82, h: 72, when: () => !!SHOP && st.tray.some(isEmpty), act: throwAway },               // A2 door [690,860,156,40], extended into the doorway so facing out offers "Keluar"
  ];
  // NPC points of A2. Not active in R2: there is no approved Mixue NPC art yet (NPC production is
  // on hold), so they are only checked for reach / targeting by tools/lokasi/test-mixue-r2.cjs.
  const npcPoints = [
    { id: 'rara', name: 'Kak Rara', verb: 'Sapa', x: 234, y: 455, w: 60, h: 70, stand: [318, 618] },
    { id: 'fadil', name: 'Bang Fadil', verb: 'Sapa', x: 652, y: 470, w: 50, h: 90, stand: [726, 654] },
    { id: 'pasangan', name: 'Pasangan', verb: 'Sapa', x: 935, y: 500, w: 64, h: 150, stand: [912, 744] },
  ];

  // ---------------------------------------------------------------- R2 per-pixel occlusion
  // 26 alpha cut-outs of the R2 painting, packed by tools/lokasi/build_mixue_r2.py into one atlas;
  // their pixels equal the background, so they only show where Zila stands behind (feet above base).
  // [n, base, x, y, w, h, sx, sy, id]
  const OCC_R2 = [
    [1, 386, 432, 268, 286, 116, 548, 0, 'kasir'],
    [2, 304, 452, 157, 106, 133, 62, 0, 'mesin-es-krim'],
    [3, 308, 591, 186, 128, 117, 418, 0, 'freezer'],
    [4, 386, 731, 265, 38, 120, 170, 0, 'etalase-topping'],
    [5, 400, 781, 288, 178, 111, 836, 0, 'meja-ambil'],
    [6, 320, 797, 195, 146, 111, 0, 149, 'rak-gelas'],
    [7, 390, 976, 321, 30, 69, 610, 149, 'tempat-sampah'],
    [8, 456, 610, 406, 12, 50, 810, 149, 'tiang-atas'],
    [9, 581, 206, 480, 116, 100, 272, 149, 'meja-t1'],
    [10, 621, 244, 561, 40, 60, 642, 149, 'kursi-depan-t1'],
    [11, 513, 244, 459, 39, 36, 838, 149, 'kursi-belakang-t1'],
    [12, 799, 331, 700, 108, 98, 390, 149, 'meja-t2'],
    [13, 839, 365, 779, 40, 60, 684, 149, 'kursi-depan-t2'],
    [14, 733, 365, 679, 39, 35, 920, 149, 'kursi-belakang-t2'],
    [15, 628, 906, 525, 122, 102, 148, 149, 'meja-t3'],
    [16, 668, 947, 608, 40, 60, 726, 149, 'kursi-depan-t3'],
    [17, 558, 947, 504, 39, 36, 879, 149, 'kursi-belakang-t3'],
    [18, 814, 1096, 715, 108, 98, 500, 149, 'meja-t4'],
    [19, 854, 1130, 794, 40, 60, 768, 149, 'kursi-depan-t4'],
    [20, 748, 1130, 694, 39, 35, 961, 149, 'kursi-belakang-t4'],
    [21, 635, 1290, 486, 60, 147, 0, 0, 'snow-king'],
    [22, 412, 170, 293, 50, 118, 210, 0, 'tanaman-kiri-belakang'],
    [23, 890, 1316, 771, 50, 118, 262, 0, 'tanaman-kanan-depan'],
    [24, 886, 172, 767, 50, 118, 314, 0, 'tanaman-kiri-depan'],
    [25, 440, 1200, 321, 50, 118, 366, 0, 'tanaman-kanan-belakang'],
    [26, 628, 610, 580, 12, 47, 824, 149, 'tiang-bawah'],
  ];
  const occAtlas = R2 ? new Image() : null;
  if (occAtlas) occAtlas.src = 'assets/mixue-hd/oklusi-a2-r2.webp';
  const occR2 = OCC_R2.map(([n, base, x, y, w, h, sx, sy, id]) => ({ n, id, base, sprite: { img: occAtlas, sx, sy, w, h, x, y } }));

  // ---------------------------------------------------------------- Living Store (#183): staff + customers on the shared
  // NPC system (kota/npc.js ZNpc.siklus, data kota/data/mixue-npc.js). Interior, catalog, payment, inventory, eating and
  // Zila's queue ticket are untouched; the NPCs are y-sorted actors next to her and the painted occluders.
  const HIDUP = R2 && typeof ZNpc === 'object' && typeof ZMIXUE_NPC === 'object' ? ZNpc.siklus(ZMIXUE_NPC, 0x4d1c5e) : null;
  const hidupActors = () => HIDUP ? HIDUP.npcs.filter((n, i) => !HIDUP.st[i].sembunyi).map(n => { const i = HIDUP.npcs.indexOf(n); return { y: HIDUP.st[i].y, x: HIDUP.st[i].x, draw: () => ZNpc.gambar(X, n, HIDUP.st[i]) }; }) : [];
  const hidupIdx = id => HIDUP ? HIDUP.npcs.findIndex(n => n.id === id) : -1;
  // talk spots only for named customers sitting at the customer tables T1 / T3, far from Zila's own spots
  const hidupSpots = () => !HIDUP ? [] : HIDUP.npcs.map((n, i) => n.lines ? { id: 'npc-' + n.id, name: n.name, verb: 'Sapa',
    get x() { return HIDUP.st[i].x - 30; }, get y() { return HIDUP.st[i].y - 70; }, w: 60, h: 70,
    when: () => { const s = HIDUP.st[i]; return !s.sembunyi && s.fase === 'diam' && (n.id === 'rara' || (s.kursiId && s.kursiId[0] === 'meja')) && (ZNpc.seni(n.rupa) || ZNpc.tinjau()); },
    act: () => { ZNpc.sapa(n, HIDUP.st[i]); say(n.lines.map(l => l.includes(':') ? l : n.name + ': ' + l)); } } : null).filter(Boolean);

  // products in Zila's hand (ZToko.Bawa: held art on the measured grip of her right hand) and on the tables (ZToko.Meja)
  // (the paid order waits on the counter until the pickup: nothing in her hands while it is made / called)
  // P1.4: carry the order out of the shop (cross-map PoC): the carried items go into the bag, then the travel menu
  function takeHome() { const n = st.tray.length; ZTas.simpan(st.tray); st.home += n; st.stage = 'none'; ZSuara.main('masuk'); openTravelMenu(); }
  const held = () => st.hand ? [st.hand] : st.stage === 'carry' || st.stage === 'seated' ? st.tray : [];
  const shopActors = () => T.bawa.actors(held()).concat(T.meja.actors());

  // ---------------------------------------------------------------- location
  const def = ZLok.define({
    id: 'mixue', name: 'Mixue', bg: R2 ? 'assets/mixue-hd/latar-a2-r2.webp' : MIXUE_BG,
    area: { l: 330, t: 90, r: 1215, b: 1000 },
    walk: { l: 405, t: 486, r: 1128, b: 932 },
    openings: [{ x: 665, y: 920, w: 165, h: 40 }],
    solids: [
      { x: 415, y: 535, w: 160, h: 62 },    // queue rope
      { x: 440, y: 690, w: 190, h: 148 },   // left table group + Kak Rara
      { x: 852, y: 640, w: 205, h: 80 },    // upper-right table
      { x: 852, y: 815, w: 205, h: 85 },    // lower-right table
      { x: 1062, y: 828, w: 56, h: 30 },    // Bang Fadil
      { x: 380, y: 900, w: 62, h: 45 },     // left plant
      { x: 1140, y: 830, w: 80, h: 30 },    // Snow King base
    ],
    occ: [
      { base: 597, rects: [[415, 505, 28, 95], [552, 505, 30, 95], [440, 535, 115, 22]] },
      { base: 838, rects: [[513, 668, 76, 170], [585, 688, 44, 145], [468, 688, 47, 58], [438, 718, 76, 125]] },
      { base: 718, rects: [[853, 622, 50, 70], [1003, 622, 50, 70], [908, 603, 90, 90], [940, 690, 25, 30]] },
      { base: 897, rects: [[853, 800, 50, 68], [1003, 800, 50, 68], [908, 778, 90, 92], [940, 865, 25, 32]] },
      { base: 858, rects: [[1050, 745, 78, 116]] },
      { base: 942, rects: [[376, 838, 70, 105]] },
      { base: 856, rects: [[1148, 768, 66, 88]] },
    ],
    spots: spotsP1, nav: mixueInteractables,
    actors: () => SHOP ? shopActors().concat(hidupActors()) : st.stage === 'carry' && pics[st.item].complete ? [{ y: P.y + 0.5, draw: () => {
      const s = 34, dx = P.dir === 'left' ? -26 : P.dir === 'right' ? 26 : 20;
      if (P.dir === 'up') return;                       // held in front of her, hidden by her back
      X.drawImage(pics[st.item], P.x + dx - s / 2, P.y - 50, s, s);
    } }] : [],
    overlay: () => {
      if (st.stage !== 'ready') return;
      const t = performance.now() / 1000, b = Math.sin(t * 3) * 2;
      const [cx, cy] = R2 ? [870, 318] : [988, 428];          // cup on the pickup counter
      if (SHOP) { const it = st.pending[0] || st.tray[0]; if (it && !T.aset.draw(X, it.product.id, it.size, 'table', cx, cy + 20 + b)) X.drawImage(SHOP.image(it.product, it.size), cx - 20, cy - 20 + b, 40, 40); }
      else { if (!pics[st.item].complete) return; X.drawImage(pics[st.item], cx - 20, cy - 20 + b, 40, 40); }
      X.save(); X.font = '900 18px monospace'; X.textAlign = 'center'; X.lineWidth = 4; X.strokeStyle = '#2a1222'; X.fillStyle = '#ffc2d9';
      X.strokeText(ticket(), cx, cy - 28 + b); X.fillText(ticket(), cx, cy - 28 + b); X.restore();
    },
    busy: () => !!st.slide,                                    // sitting down / standing up: input waits
    tick(dt, now) {
      slideTick(now);
      if (HIDUP) HIDUP.tick(Math.min(dt, 0.1));
      if (st.stage === 'ordered' && now >= st.readyAt) {
        st.stage = 'ready';
        ZLok.bark('Nomor ' + ticket() + ', ' + orderName() + ' sudah siap! ♡', KASIR, 3600);
      }
      if (!SHOP && st.stage === 'eating' && !mixueEating && !mixueSelfieBusy && mixueSelected === null && mixueConsumed.has(st.item)) {
        st.stage = 'none'; st.ate++; st.item = null;
      }
      // the existing selfie scene ends with a line and a follow-up ("eat:<id>") for the old handler
      if (typeof mixueAfterDialog === 'string' && mixueAfterDialog.startsWith('eat:') && dialog) {
        const id = mixueAfterDialog.slice(4); mixueAfterDialog = null;
        ZLok.after(() => { mixueFirstEatDone = true; startMixueEating(id); });
      }
    },
    status: () => ({
      none: st.ate ? 'Udah kenyang, tapi masih bisa pesan lagi hehe.' : 'Mau yang manis-manis. Pesan di kasir dulu.',
      ordered: 'Nunggu dipanggil · nomor ' + ticket(),
      ready: 'Nomor ' + ticket() + ' dipanggil! Ambil di meja kanan.',
      carry: SHOP && st.tray.every(isEmpty) ? 'Bawa kemasan kosong ke tempat sampah.' : 'Bawa ' + orderName() + ' · cari meja.',
      seated: 'Duduk di ' + (st.seat ? tableName(st.seat).toLowerCase() : 'meja') + '.',
      eating: 'Lagi menikmati ' + (SHOP ? (st.hand ? st.hand.product.name : '') : st.item ? ITEMS[st.item].name : '') + '.',
    })[st.stage],
    steps: () => [
      ['Pesan di kasir', st.ticket > 0], ['Ambil pesanan', st.ate > 0 || st.stage === 'carry' || st.stage === 'eating'],
      ['Makan / minum di meja', st.ate > 0]].concat(SHOP ? [['Bersihkan meja & buang kemasan', st.thrown > 0]] : [], R2 ? [] : [['Ngobrol sama pengunjung', !!(st.talked.rara || st.talked.fadil)]], [['Foto Snow King', st.photo]]),
    enter() { const c = document.getElementById('mixueCarry'); if (c) c.style.display = 'none'; if (HIDUP) ZNpc.muat(HIDUP.npcs); },
    leave() {
      if (SHOP) {                       // P1.4: nothing is dropped on leaving: carried / in-use items go into the bag,
        if (T.makan.isOpen) T.makan.close();       // what stands on a table stays there (ZTempat, global inventory)
        const out = ZTas.list(i => i.at.w === 'tangan' || i.at.w === 'pakai' || i.at.w === 'lepas'); if (out.length) ZTas.simpan(out);
        st.hand = null; st.seat = null; st.slide = null; st.pending = [];
        if (typeof ZDuduk === 'object') ZDuduk.berdiri();
        st.kursiDari = null;
      }
      if (st.stage !== 'eating' || SHOP) { st.stage = 'none'; st.item = null; }
      mixueSelected = null;
      if (HIDUP) ZNpc.lepas();
    },
  });

  if (def && R2) Object.assign(def, {
    area: { l: 126, t: 40, r: 1412, b: 950 },             // A2 camera: whole room incl. Snow King, portrait scale unchanged
    walk: { l: 175, t: 400, r: 1365, b: 890 },
    openings: [{ x: 690, y: 880, w: 156, h: 40 }],
    solids: [[430, 322, 290, 64], [730, 334, 40, 52], [780, 340, 180, 60], [976, 360, 30, 30], [612, 452, 8, 176],
      [205, 515, 118, 66], [244, 587, 40, 34], [244, 485, 40, 28], [330, 735, 110, 64], [365, 805, 40, 34], [365, 705, 40, 28],
      [905, 560, 124, 68], [947, 634, 40, 34], [947, 530, 40, 28], [1095, 750, 110, 64], [1130, 820, 40, 34], [1130, 720, 40, 28],
      [1290, 585, 60, 50], [170, 372, 50, 40], [1316, 850, 50, 40], [172, 846, 50, 40], [1200, 400, 50, 40], [662, 540, 30, 14]]
      .map(([x, y, w, h]) => ({ x, y, w, h })),
    occ: occR2, spots: spotsR2.concat(hidupSpots()),
  });
  // the cashier NPC turns to Zila when she talks to the till
  if (HIDUP) { const k = spotsR2.find(o => o.id === 'kasir'), act = k.act; k.act = (...a) => { const i = hidupIdx('kasir'); if (i >= 0) ZNpc.sapa(HIDUP.npcs[i], HIDUP.st[i]); return act(...a); }; }

  return { hidup: HIDUP, held: SHOP ? held : null, state: st, def, ticket, layout: R2 ? 'r2' : 'p1', npcPoints, occR2, shop: SHOP, toko: T, sit: SHOP ? sit : null, tableSheet: SHOP ? tableSheet : null };
})();
