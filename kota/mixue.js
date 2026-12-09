/* Mixue on the ZLok kit — P1 of Lhokseumawe District V1 (docs/lhokseumawe/P0_AUDIT.md §4).
 *
 * Same art as before (assets/mixue/latar-mixue.webp); what changes is how the shop plays:
 *   kasir  -> choose from the menu (centred sheet), get a queue number
 *   wait   -> the order is made; the cashier calls the number (bark), the pickup counter lights up
 *   ambil  -> Zila carries the cup / cup sundae
 *   meja   -> sit and eat or drink (the existing eating overlay; the first time, the existing selfie)
 *   plus two customers to talk to, the Snow King statue, and the door (travel menu, by motor).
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
  // P1.2: with R2 the kasir sells the full catalog (kota/data/mixue-katalog.js via kota/mixue-pesan.js); P1 keeps 3 items
  const SHOP = R2 && typeof ZMixuePesan === 'object' && ZMixuePesan ? ZMixuePesan : null;
  const pics = {}; for (const k in IMG) { pics[k] = new Image(); pics[k].src = IMG[k]; }
  const KASIR = 'Kak Dani';
  const st = { stage: 'none', item: null, ticket: 0, readyAt: 0, called: false, talked: {}, photo: false, ate: 0, waitMs: 6500 };
  const ticket = () => 'A-' + String(st.ticket).padStart(2, '0');
  // catalog order: st.tray = one entry per item [{product, size, toppings}], st.table = items standing on the table
  const orderName = () => SHOP && st.tray.length ? (st.tray.length === 1 ? st.tray[0].product.name : st.tray.length + ' item (' + st.tray[0].product.name + ', …)') : (st.item ? ITEMS[st.item].name : '');
  Object.assign(st, { tray: [], table: [], seat: null });
  const say = ZLok.say;

  // ---------------------------------------------------------------- order flow
  function openMenu() {
    const grid = document.createElement('div'); grid.className = 'zuGrid';
    ZLok.sheet({
      kicker: 'MIXUE · KASIR', title: 'Mau pesan apa?', who: 'zila', expr: 'senang',
      line: 'Mmm... pilih yang mana yaa? Nanti nomor antriannya dipanggil.',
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
    st.tray = []; for (const l of o.lines) for (let i = 0; i < l.qty; i++) st.tray.push({ product: l.product, size: l.size, toppings: l.toppings });
    st.stage = 'ordered'; st.readyAt = performance.now() + Math.min(12000, 3500 + 1200 * st.tray.length);
    st.paid = o; mixueSelected = null; mixueOrderCount++;
    say([
      KASIR + ': Pembayaran ' + (o.method === 'qris' ? 'QRIS' : 'tunai') + ' diterima, makasih Kak! Nomornya ' + o.ticket + '.',
      KASIR + ': ditunggu sebentar, nanti dipanggil di meja ambil sebelah kanan ♡',
      'Oke kakk, makasihh hehe.',
    ]);
  }
  function pickUp() {
    if (st.stage === 'ordered') { say(['Masih dibikin... sabar yaa Zila hehe.', '(Nomor ' + ticket() + ' belum dipanggil.)']); return; }
    st.stage = 'carry';
    if (SHOP) {
      const drinks = st.tray.filter(t => SHOP.catalog.forms[t.product.form].act === 'drink').length;
      say(['Staf Mixue: ' + ticket() + ', ' + orderName() + '. Selamat menikmati, Kak!', drinks === st.tray.length ? 'Yeay, dingin bangett 🧋' : 'Yeayy, es krimnya dingin bangett 🍦', '(Cari meja kosong buat duduk.)']);
      return;
    }
    mixueSelected = st.item;
    say(['Staf Mixue: ' + ticket() + ', ' + ITEMS[st.item].name + '. Selamat menikmati, Kak!', st.item === 'twin' ? 'Yeay, boba-nya banyak 😭🧋' : 'Yeayy, es krimnya dingin bangett 🍦', '(Cari meja kosong buat duduk.)']);
  }
  // sit at the table's seat, put the tray on the table, then eat / drink item by item (existing activity panel;
  // the seated pose sprites come with the Pink pose sample, issue #99)
  function sit(spot) {
    const [sx, sy, dir] = spot.seat; P.x = sx; P.y = sy; P.dir = dir; P.moving = false;
    st.stage = 'eating'; st.seat = spot.id; st.table = st.tray.slice(); st.tray = [];
    consumeNext();
  }
  function consumeNext() {
    const it = st.table[0];
    if (!it) { st.stage = 'none'; st.seat = null; st.ate++; say(['Kenyang bangett 😌', '(Pesanannya habis. Masih bisa pesan lagi di kasir.)']); return; }
    const f = SHOP.catalog.forms[it.product.form], extra = [it.size, ...it.toppings.map(t => '+' + t)].filter(Boolean).join(' ');
    mixueEating = true;
    vAction(f.act, f.act === 'drink' ? 'Mmm.. minum dulu yaa' : 'Dimakan dulu ♡', it.product.name + (extra ? ' (' + extra + ')' : ''), () => {
      mixueEating = false; st.table.shift(); mixueConsumed.add(it.product.id);
      if (st.table.length) say([f.act === 'drink' ? 'Segerr. Lanjut yang berikutnya ah.' : 'Enak hahaha. Sekarang yang satunya.'], consumeNext); else consumeNext();
    });
    const box = document.getElementById('vActionObjects');
    if (box) { const im = SHOP.image(it.product), img = new Image(); img.className = 'mxActItem'; img.alt = it.product.name;
      img.src = im instanceof HTMLCanvasElement ? im.toDataURL() : im.src; box.replaceChildren(img); }
  }
  function eat() {
    if (SHOP) return;
    const id = st.item; st.stage = 'eating';
    if (!mixueFirstEatDone) { say(['pap dulu dongg'], () => startMixueSelfie(id)); return; }
    startMixueEating(id);
  }

  // ---------------------------------------------------------------- spots
  const isTable = { verb: () => st.stage === 'carry' ? 'Duduk' : 'Lihat', act: (spot) => {
    if (st.stage === 'carry' && SHOP && spot && spot.seat) sit(spot);
    else if (st.stage === 'carry') eat();
    else if (st.stage === 'ordered' || st.stage === 'ready') say(['Pesanannya belum diambil...', 'Ambil dulu di meja ambil sebelah kanan.']);
    else say(['Mejanya kosong dan bersih.', 'Pesan dulu di kasir, baru duduk di sini hehe.']);
  } };
  const spotsP1 = [
    { id: 'kasir', name: 'Kasir Mixue', verb: () => st.stage === 'none' ? 'Pesan' : 'Bicara', x: 560, y: 395, w: 180, h: 85, act: () => {
      if (st.stage === 'none') say([KASIR + ': Selamat datang di Mixue! Mau pesan apa hari ini? ♡', 'Mmm... pilih yang mana yaa...'], SHOP ? openShop : openMenu);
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
      if (st.stage === 'ordered' || st.stage === 'ready') say(['Eh, pesanannya belum diambil!', 'Ambil dulu ah, sayang kalau ditinggal.']);
      else if (st.stage === 'carry') say(['Dibawa pulang aja kali ya...', 'Hmm, enakan dimakan di sini deh. Cari meja dulu.']);
      else openTravelMenu();
    } },
  ];
  const byId = id => spotsP1.find(o => o.id === id);
  // A2 rects (docs/lhokseumawe/p1_1/layout-kandidat.json, A2.spots); same behaviour as P1.
  const at = (o, x, y, w, h, extra) => Object.assign({}, o, { x, y, w, h }, extra || {});
  const spotsR2 = [
    at(byId('kasir'), 570, 330, 140, 56),
    at(byId('ambil'), 805, 346, 130, 54),
    Object.assign({ id: 'meja2', name: 'Meja kiri depan', x: 330, y: 735, w: 110, h: 64, seat: [385, 862, 'up'] }, isTable),
    Object.assign({ id: 'meja4', name: 'Meja kanan depan', x: 1095, y: 750, w: 110, h: 64, seat: [1150, 876, 'up'] }, isTable),
    at(byId('snowking'), 1290, 535, 60, 100),
    at(byId('pintu'), 690, 870, 156, 70),               // A2 door [690,860,156,40], extended into the doorway so facing out offers "Keluar"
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

  // products in Zila's hands (carry) and on the table (eating), drawn from the catalog art
  const TABLE_TOP = { meja2: { x: 385, y: 752, base: 799 }, meja4: { x: 1150, y: 767, base: 814 } };
  const itemSize = p => ({ cone: 30, sundae: 28, tall: 34, shake: 34 })[p.form] || 30;
  function shopActors() {
    const out = [];
    if (st.stage === 'carry' && st.tray.length) out.push({ y: P.y + 0.5, draw: () => {
      if (P.dir === 'up') return;                               // held in front of her, hidden by her back
      const dx = P.dir === 'left' ? -24 : P.dir === 'right' ? 24 : 18;
      if (st.tray.length === 1) { const p = st.tray[0].product, s = itemSize(p); X.drawImage(SHOP.image(p), P.x + dx - s / 2, P.y - 32 - s / 2, s, s); return; }
      const n = st.tray.length, w = 18 + Math.min(n, 3) * 15, tx = P.x + dx * 0.6 - w / 2, ty = P.y - 22;   // a small tray
      X.save(); X.fillStyle = '#c9506f'; X.strokeStyle = '#5a1f33'; X.lineWidth = 2; X.beginPath(); X.roundRect(tx, ty, w, 7, 3); X.fill(); X.stroke(); X.restore();
      st.tray.slice(0, 3).forEach((t, i) => { const s = 20; X.drawImage(SHOP.image(t.product), tx + 9 + i * 15 - s / 2 + 7, ty - s + 2, s, s); });
      if (n > 3) { X.save(); X.font = '900 11px monospace'; X.fillStyle = '#fff'; X.strokeStyle = '#2a1222'; X.lineWidth = 3; X.strokeText('+' + (n - 3), tx + w - 4, ty - 2); X.fillText('+' + (n - 3), tx + w - 4, ty - 2); X.restore(); }
    } });
    const T = st.seat && TABLE_TOP[st.seat];
    if (T && st.table.length) out.push({ y: T.base + 0.5, draw: () => {
      const n = st.table.length, gap = 26;
      st.table.forEach((t, i) => { const s = itemSize(t.product) * 0.9, x = T.x + (i - (n - 1) / 2) * gap; X.drawImage(SHOP.image(t.product), x - s / 2, T.y - s, s, s); });
    } });
    return out;
  }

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
    actors: () => SHOP ? shopActors() : st.stage === 'carry' && pics[st.item].complete ? [{ y: P.y + 0.5, draw: () => {
      const s = 34, dx = P.dir === 'left' ? -26 : P.dir === 'right' ? 26 : 20;
      if (P.dir === 'up') return;                       // held in front of her, hidden by her back
      X.drawImage(pics[st.item], P.x + dx - s / 2, P.y - 50, s, s);
    } }] : [],
    overlay: () => {
      if (st.stage !== 'ready') return;
      const readyImg = SHOP ? (st.tray[0] && SHOP.image(st.tray[0].product)) : pics[st.item].complete && pics[st.item];
      if (!readyImg) return;
      const t = performance.now() / 1000, b = Math.sin(t * 3) * 2;
      const [cx, cy] = R2 ? [870, 318] : [988, 428];          // cup on the pickup counter
      X.drawImage(readyImg, cx - 20, cy - 20 + b, 40, 40);
      X.save(); X.font = '900 18px monospace'; X.textAlign = 'center'; X.lineWidth = 4; X.strokeStyle = '#2a1222'; X.fillStyle = '#ffc2d9';
      X.strokeText(ticket(), cx, cy - 28 + b); X.fillText(ticket(), cx, cy - 28 + b); X.restore();
    },
    tick(dt, now) {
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
      carry: 'Bawa ' + orderName() + ' · cari meja.',
      eating: 'Lagi menikmati ' + (SHOP ? (st.table[0] ? st.table[0].product.name : '') : st.item ? ITEMS[st.item].name : '') + '.',
    })[st.stage],
    steps: () => [
      ['Pesan di kasir', st.ticket > 0], ['Ambil pesanan', st.ate > 0 || st.stage === 'carry' || st.stage === 'eating'],
      ['Makan / minum di meja', st.ate > 0]].concat(R2 ? [] : [['Ngobrol sama pengunjung', !!(st.talked.rara || st.talked.fadil)]], [['Foto Snow King', st.photo]]),
    enter() { const c = document.getElementById('mixueCarry'); if (c) c.style.display = 'none'; },
    leave() { if (st.stage !== 'eating') { st.stage = 'none'; st.item = null; st.tray = []; } mixueSelected = null; },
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
    occ: occR2, spots: spotsR2,
  });

  return { state: st, def, ticket, layout: R2 ? 'r2' : 'p1', npcPoints, occR2, shop: SHOP };
})();
