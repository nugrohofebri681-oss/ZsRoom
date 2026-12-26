/* Desk and bed activities as ZUI sheets (issue #58).
 *
 * The desk used to swap Zila for a seated sprite (always pink, low-res) and run a
 * two-line dialogue before ZILA-PC. Now Zila keeps standing by the desk and an
 * activity sheet opens with a preview cut from the approved room art:
 *   Laptop  -> the existing ZILA-PC (unchanged; still counts for the laptop goal)
 *   Jurnal  -> pick a feeling + one sentence; saved per day, shown in the journal card
 *   Foto    -> a polaroid strip of places already in the game
 *   Fokus   -> three short work steps with feedback; a small reward card at the end
 * The bed works the same way: rest, scroll, sleep, call (the old sleep flows).
 *
 * Saves: journal and focus progress live in the room state (zsroom-kamar-v1).
 * Loaded after room.js (uses window.ZR and ZUI).
 */
const ZDesk = (() => {
  'use strict';
  const D = () => ZILA_LINES.deskSheet;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const S = () => ZR.state();
  const FOCUS_MAX = 3;
  const night = () => ZR.partOfDay() === 'malam';
  // things standing on the study desk (inti/tempat.js surfaces): many = she remarks on the mess when she sits down
  const mejaIsi = () => typeof ZTas === 'object' ? ZTas.list(i => i.at && i.at.w === 'tempat' && i.at.s === 'meja-belajar').length : 0;
  let mumangKe = 0;
  // K1 (inti/kamar-k1.js): with its reviewed scene an action plays in the Oyen-style popup; without it, the old flow
  const k1 = (fn, key, old) => function () { if (window.ZKamarK1 && ZKamarK1.siap(key)) { vEnd(); ZKamarK1[fn](); return; } return old.apply(this, arguments); };
  const k1Siap = key => !!(window.ZKamarK1 && ZKamarK1.siap(key));
  // the desk remark follows the desk: things piled on it, or the K1 desk state (messy after studying, tidy after tidying)
  const berantakan = () => mejaIsi() >= 3 || (k1Siap('rapikan-meja') && S().meja !== 'rapi');

  // Standing activities: the old seated flow ended with standFromPose('desk'),
  // which teleported Zila. When she never sat down, leave her where she is.
  const prevStand = standFromPose;
  standFromPose = function (where) {
    if (currentMap === 'room' && P.pose === 'stand') return;
    return prevStand.apply(this, arguments);
  };

  // room-art preview: the desk corner, with the lamp and (optionally) the laptop lit
  function deskArt(laptopOn) {
    return ZUI.crop(ZR.cleanBg(), 318, 520, 280, 224, 500, (g, k, sx, sy) => {
      const lamp = g.createRadialGradient((500 - sx) * k, (582 - sy) * k, 4, (500 - sx) * k, (582 - sy) * k, 160 * k);
      lamp.addColorStop(0, 'rgba(255,205,135,.32)'); lamp.addColorStop(1, 'rgba(255,205,135,0)');
      g.globalCompositeOperation = 'screen'; g.fillStyle = lamp; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      if (laptopOn) {
        const x = (440 - sx) * k, y = (560 - sy) * k;
        const scr = g.createRadialGradient(x, y, 4, x, y, 95 * k);
        scr.addColorStop(0, 'rgba(160,190,255,.45)'); scr.addColorStop(1, 'rgba(160,190,255,0)');
        g.fillStyle = scr; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      }
      g.globalCompositeOperation = 'source-over';
    });
  }

  function stateOf() {
    const s = S();
    const study = s.study && s.study.day === s.day ? s.study.n : 0;
    const wrote = !!(s.journal && s.journal[s.day]);
    return { study, wrote };
  }

  // ---------------------------------------------------------- main
  function open() {
    if (vBusy()) return;
    const st = stateOf();
    ZUI.sheet({
      kicker: 'Meja belajar', title: 'Mau ngapain di meja?', expr: night() ? 'capek' : 'netral',
      line: pick(night() ? D().night : D().open.concat(berantakan() ? D().berantakan : (S().meja === 'rapi' || mejaIsi() <= 1) ? D().rapi : [])), art: deskArt(false), tag: 'MEJA · LAPTOP · JURNAL',
      actions: mainActions(st),
    });
  }
  function mainActions(st) {
    const list = [
      { id: 'laptop', label: 'Buka laptop', sub: D().laptopSub, icon: 'laptop', primary: true, fn: k1('ketik', 'komputer', laptop) },
      { id: 'journal', label: 'Tulis jurnal', sub: st.wrote ? D().journalSub.done : D().journalSub.todo, icon: 'pen', done: st.wrote, fn: k1('jurnal', 'jurnal', journal) },
      { id: 'photos', label: 'Lihat foto', sub: D().photosSub(ZAlbum.count, ZAlbum.unseen), icon: 'photo', fn: album },
      { id: 'focus', label: 'Fokus bentar', sub: D().focusSub(st.study, FOCUS_MAX), icon: 'focus', done: st.study >= FOCUS_MAX, fn: k1('belajar', 'belajar', focus) },
    ];
    // K1 activities that exist only as scenes (no old version to fall back on): shown once their art may play
    if (k1Siap('rapikan-meja')) list.push({ id: 'rapikan', label: 'Rapikan meja', sub: S().meja === 'rapi' ? 'udah rapi' : 'berantakan', icon: 'sparkle', done: S().meja === 'rapi', fn: k1('rapikan', 'rapikan-meja', () => {}) });
    if (k1Siap('baca-surat')) list.push({ id: 'surat', label: 'Baca surat', sub: ZKamarK1.suratBaru() ? 'ada surat baru' : 'baca lagi', icon: 'heart', fn: k1('surat', 'baca-surat', () => {}) });
    return list;
  }
  function backAction() { return { id: 'back', label: 'Kembali', icon: 'back', ghost: true, fn: () => backToMain() }; }
  function backToMain() {
    const api = ZUI.sheetApi;
    api.title('Meja belajar', 'Mau ngapain di meja?').expr('netral').line(D().back).art(deskArt(false), 'MEJA · LAPTOP · JURNAL').body(null).actions(mainActions(stateOf())).focus();
  }

  function laptop() {
    vEnd();
    P.dir = 'up';
    openLaptop();                       // ZILA-PC, unchanged; room.js counts the laptop goal
  }

  // -------------------------------------------------------- journal
  function journal() {
    if (!ZUI.sheetApi.open) { open(); }
    if (!ZUI.sheetApi.open) return;
    let feel = null, text = null;
    const wrap = document.createElement('div');
    wrap.innerHTML = '<div class="zuMeta"><span>Rasanya</span><span></span></div><div class="zuChips" data-k="feel"></div>' +
      '<div class="zuMeta" style="margin-top:10px"><span>Satu kalimat</span></div><div class="zuChips" data-k="text"></div>';
    wrap.querySelector('.zuMeta span:last-child').textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
    const feels = wrap.querySelector('[data-k=feel]'), texts = wrap.querySelector('[data-k=text]');
    const chip = (label, on, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'zuChip'; b.textContent = label; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = fn; return b; };
    const FE = D().feelings;
    const draw = () => {
      feels.replaceChildren(...Object.keys(FE).map(k => chip(k, k === feel, () => { feel = k; text = null; draw(); ZUI.sheetApi.line(D().journalPick, k === 'capek' ? 'capek' : k === 'kangen' ? 'malu' : 'senang'); })));
      texts.replaceChildren(...(feel ? FE[feel] : []).map(t => chip(t, t === text, () => { text = t; draw(); })));
      if (!feel) texts.innerHTML = '<span style="color:var(--zu-dim)">pilih rasanya dulu</span>';
      ZUI.sheetApi.actions([
        { id: 'save', label: 'Simpan', sub: text ? 'masuk jurnal hari ini' : 'pilih satu kalimat', icon: 'journal', primary: true, disabled: !text, fn: save },
        backAction(),
      ]);
    };
    function save() {
      const s = S(); s.journal = s.journal || {};
      // keep the last two weeks only
      const keys = Object.keys(s.journal).sort(); while (keys.length > 13) delete s.journal[keys.shift()];
      s.journal[s.day] = { feel, text };
      ZR.event('journal'); ZR.save();
      ZR.holdExpr(feel === 'capek' ? 'capek' : 'senang');
      vEnd();
      setTimeout(() => ZR.journalMoment(), 30);
    }
    ZUI.sheetApi.title('Meja belajar', 'Jurnal hari ini').expr('netral').line(D().journalAsk).art(deskArt(false), 'JURNAL').body(wrap);
    draw();
    ZUI.sheetApi.focus();
  }

  // --------------------------------------------------------- photos
  // The same album as ZILA-PC "Foto Kita" (kamar/album.js), filled by trip photos.
  // Closing it returns to the desk sheet.
  function album() {
    vEnd();
    ZAlbum.open('desk', () => { if (currentMap === 'room' && !vBusy()) { open(); ZUI.sheetApi.line(ZAlbum.count ? D().photosBack : D().photosNone); } });
    ZR.event('photos');
  }

  // ---------------------------------------------------------- focus
  let busy = false;
  function focus() {
    const api = ZUI.sheetApi;
    const body = document.createElement('div');
    body.innerHTML = '<div class="zuMeta"><span>Tugas kecil</span><span class="n"></span></div><div class="zuProg" style="margin-top:6px"><i></i></div>';
    const bar = body.querySelector('i'), label = body.querySelector('.n');
    const paint = () => { const n = stateOf().study; bar.style.width = (n / FOCUS_MAX * 100) + '%'; label.textContent = n + ' / ' + FOCUS_MAX; return n; };
    const acts = () => {
      const n = stateOf().study;
      api.actions([
        n >= FOCUS_MAX
          ? { id: 'step', label: 'Udah beres', sub: D().focusDone, icon: 'sparkle', done: true, disabled: true }
          : { id: 'step', label: 'Kerjain satu bagian', sub: 'bagian ' + (n + 1) + ' dari ' + FOCUS_MAX, icon: 'pen', primary: true, disabled: busy, fn: step },
        backAction(),
      ]);
    };
    function step() {
      if (busy) return;
      busy = true; api.line(D().focusBusy, 'fokus'); acts();
      const s = S();
      const n = Math.min(FOCUS_MAX, stateOf().study + 1);
      bar.style.width = (n / FOCUS_MAX * 100) + '%';
      setTimeout(() => {
        busy = false;
        s.study = { day: s.day, n }; ZR.save();
        paint();
        // the middle part is sometimes the hard one (every other session): stuck, annoyed, then "oh, gitu"
        const mumang = n === 2 && (mumangKe++ % 2 === 1), ln = mumang ? D().focusMumang[(mumangKe >> 1) % D().focusMumang.length] : D().focusStep[n - 1];
        api.line(ln, ZUI.exprDari(ln, n >= FOCUS_MAX ? 'senang' : 'fokus'));
        acts();
        if (n >= FOCUS_MAX) {
          ZR.event('study'); ZR.holdExpr('senang', 6000);
          setTimeout(() => {
            if (!api.open) return;
            vEnd();
            ZUI.moment({ kicker: 'Meja belajar', title: D().focusTitle, expr: 'senang', stamp: '3/3', text: D().focusCard, art: deskArt(true) });
          }, 900);
        } else api.focus();
      }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 900);
    }
    api.title('Meja belajar', 'Fokus bentar').expr('fokus').line(stateOf().study >= FOCUS_MAX ? D().focusDone : D().focusAsk).art(deskArt(true), 'FOKUS · LAPTOP NYALA').body(body);
    paint(); acts(); api.focus();
  }

  return { open, journal, album, focus };
})();

const ZBed = (() => {
  'use strict';
  const B = () => ZILA_LINES.bedSheet;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let restedAt = -1e9;
  const bedArt = () => ZUI.crop(ZR.cleanBg(), 222, 150, 330, 264, 500, (g, k, sx, sy) => {
    const x = (490 - sx) * k, y = (236 - sy) * k;
    const lamp = g.createRadialGradient(x, y, 4, x, y, 200 * k);
    lamp.addColorStop(0, 'rgba(255,205,135,.3)'); lamp.addColorStop(1, 'rgba(255,205,135,0)');
    g.globalCompositeOperation = 'screen'; g.fillStyle = lamp; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    g.globalCompositeOperation = 'source-over';
  });
  // The old sleep menu flows stay as they were; the sheet only starts them.
  const toSleepMenu = then => { vEnd(); openSleepMenu(); then && then(); };
  // K1 (inti/kamar-k1.js): sleep and phone play in the Oyen-style popup with their reviewed scenes; else the old menu
  const k1b = (fn, key, old) => () => { if (window.ZKamarK1 && ZKamarK1.siap(key)) { vEnd(); ZKamarK1[fn](); return; } old(); };
  function open() {
    if (vBusy()) return;
    const night = ZR.partOfDay() === 'malam';
    ZUI.sheet({
      kicker: 'Kasur', title: 'Rebahan dulu?', expr: night || ZR.state().energy < 30 ? 'capek' : 'netral',
      line: pick(night ? B().night : B().open), art: bedArt(), tag: 'KASUR · LAMPU TIDUR',
      actions: [
        { id: 'rest', label: 'Rebahan bentar', sub: B().restSub, icon: 'rest', primary: true, fn: rest },
        { id: 'scroll', label: 'Main HP', sub: B().scrollSub, icon: 'phone', fn: k1b('hp', 'main-hp', () => toSleepMenu(() => sleepPick('scroll'))) },
        { id: 'sleep', label: 'Tidur', sub: B().sleepSub, icon: 'moon', fn: k1b('tidur', 'tidur', () => toSleepMenu(() => sleepPick('force'))) },
        { id: 'call', label: 'Telpon Febri', sub: B().callSub, icon: 'call', fn: () => toSleepMenu(() => showCallFebri()) },
      ],
    });
  }
  function rest(btn) {
    const api = ZUI.sheetApi;
    if (performance.now() - restedAt < 60000) { api.line(B().restedAgain, 'malu'); return; }
    restedAt = performance.now();
    ZR.event('rest'); ZR.holdExpr('senang', 5000);
    api.line(B().rested, 'senang');
    btn.classList.add('done'); btn.querySelector('small').textContent = 'energi +12';
  }
  return { open };
})();

// Wardrobe / mirror / cat / makeup panel (kamar/lemari.js) gets the same portrait
// header; the expression follows the page.
(() => {
  const top = document.querySelector('#lBubble .lTop');
  if (!top || typeof lSay !== 'function') return;
  const face = ZUI.portrait({ expr: 'netral', size: '' });
  top.prepend(face);
  const EXPR = { wardrobe: 'senang', mirror: 'malu', cat: 'senang', makeup: 'fokus' };
  const prev = lSay;
  lSay = function (t) { ZUI.setPortrait(face, { expr: EXPR[L.page] || 'netral' }); return prev.apply(this, arguments); };
})();
