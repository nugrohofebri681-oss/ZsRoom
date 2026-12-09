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
  const pics = {}; for (const k in IMG) { pics[k] = new Image(); pics[k].src = IMG[k]; }
  const KASIR = 'Kak Dani';
  const st = { stage: 'none', item: null, ticket: 0, readyAt: 0, called: false, talked: {}, photo: false, ate: 0, waitMs: 6500 };
  const ticket = () => 'A-' + String(st.ticket).padStart(2, '0');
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
  function pickUp() {
    if (st.stage === 'ordered') { say(['Masih dibikin... sabar yaa Zila hehe.', '(Nomor ' + ticket() + ' belum dipanggil.)']); return; }
    st.stage = 'carry'; mixueSelected = st.item;
    say(['Staf Mixue: ' + ticket() + ', ' + ITEMS[st.item].name + '. Selamat menikmati, Kak!', st.item === 'twin' ? 'Yeay, boba-nya banyak 😭🧋' : 'Yeayy, es krimnya dingin bangett 🍦', '(Cari meja kosong buat duduk.)']);
  }
  function eat() {
    const id = st.item; st.stage = 'eating';
    if (!mixueFirstEatDone) { say(['pap dulu dongg'], () => startMixueSelfie(id)); return; }
    startMixueEating(id);
  }

  // ---------------------------------------------------------------- spots
  const isTable = { verb: () => st.stage === 'carry' ? 'Duduk' : 'Lihat', act: () => {
    if (st.stage === 'carry') eat();
    else if (st.stage === 'ordered' || st.stage === 'ready') say(['Pesanannya belum diambil...', 'Ambil dulu di meja ambil sebelah kanan.']);
    else say(['Mejanya kosong dan bersih.', 'Pesan dulu di kasir, baru duduk di sini hehe.']);
  } };
  const spots = [
    { id: 'kasir', name: 'Kasir Mixue', verb: () => st.stage === 'none' ? 'Pesan' : 'Bicara', x: 560, y: 395, w: 180, h: 85, act: () => {
      if (st.stage === 'none') say([KASIR + ': Selamat datang di Mixue! Mau pesan apa hari ini? ♡', 'Mmm... pilih yang mana yaa...'], openMenu);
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

  // ---------------------------------------------------------------- location
  const def = ZLok.define({
    id: 'mixue', name: 'Mixue', bg: MIXUE_BG,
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
    spots, nav: mixueInteractables,
    actors: () => st.stage === 'carry' && pics[st.item].complete ? [{ y: P.y + 0.5, draw: () => {
      const s = 34, dx = P.dir === 'left' ? -26 : P.dir === 'right' ? 26 : 20;
      if (P.dir === 'up') return;                       // held in front of her, hidden by her back
      X.drawImage(pics[st.item], P.x + dx - s / 2, P.y - 50, s, s);
    } }] : [],
    overlay: () => {
      if (st.stage !== 'ready' || !pics[st.item].complete) return;
      const t = performance.now() / 1000, b = Math.sin(t * 3) * 2;
      X.drawImage(pics[st.item], 968, 408 + b, 40, 40);
      X.save(); X.font = '900 18px monospace'; X.textAlign = 'center'; X.lineWidth = 4; X.strokeStyle = '#2a1222'; X.fillStyle = '#ffc2d9';
      X.strokeText(ticket(), 988, 400 + b); X.fillText(ticket(), 988, 400 + b); X.restore();
    },
    tick(dt, now) {
      if (st.stage === 'ordered' && now >= st.readyAt) {
        st.stage = 'ready';
        ZLok.bark('Nomor ' + ticket() + ', ' + ITEMS[st.item].name + ' sudah siap! ♡', KASIR, 3600);
      }
      if (st.stage === 'eating' && !mixueEating && !mixueSelfieBusy && mixueSelected === null && mixueConsumed.has(st.item)) {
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
      carry: 'Bawa ' + (st.item ? ITEMS[st.item].name : '') + ' · cari meja.',
      eating: 'Lagi menikmati ' + (st.item ? ITEMS[st.item].name : '') + '.',
    })[st.stage],
    steps: () => [
      ['Pesan di kasir', st.ticket > 0], ['Ambil pesanan', st.ate > 0 || st.stage === 'carry' || st.stage === 'eating'],
      ['Makan / minum di meja', st.ate > 0], ['Ngobrol sama pengunjung', !!(st.talked.rara || st.talked.fadil)], ['Foto Snow King', st.photo],
    ],
    enter() { const c = document.getElementById('mixueCarry'); if (c) c.style.display = 'none'; },
    leave() { if (st.stage !== 'eating') { st.stage = 'none'; st.item = null; } mixueSelected = null; },
  });

  return { state: st, def, ticket };
})();
