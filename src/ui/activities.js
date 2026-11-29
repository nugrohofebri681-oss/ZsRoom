/* Activities & mini-games. Original v8.1 overlays (sleep menu, makeup, ZILA-PC laptop) and the
   owner's v9 flows (otw motor transition, Mixue order/selfie/eat, dimsum cashier) re-implemented
   as promise-based functions, plus new Oyen play mini-game, outfit pick and item use. */
(function () {
  'use strict';
  const A = {};
  const S = () => ZR.state.data;
  const L = () => ZR.data.ORIGINAL_LINES;
  let overlay = null;            // id of the open overlay (laptop/sleepMenu/makeupScene/otw)

  A.overlayOpen = () => !!overlay;
  function openOverlay(id) { overlay = id; ZR.show(id, true); ZR.time.paused = true; ZR.input.clear(); }
  function closeOverlay(id) { ZR.show(id, false); if (overlay === id) overlay = null; if (!ZR.menus.isOpen()) ZR.time.paused = false; }
  let escapeHandler = null;
  A.escape = () => escapeHandler && escapeHandler();

  function progress(fillId, pctId, stepPct, ms) {
    return new Promise((res) => {
      let p = 0; const fill = ZR.$(fillId), pct = pctId && ZR.$(pctId);
      fill.style.width = '0%'; if (pct) pct.textContent = '0%';
      const t = setInterval(() => {
        p = Math.min(100, p + (typeof stepPct === 'function' ? stepPct() : stepPct));
        fill.style.width = p + '%'; if (pct) pct.textContent = Math.round(p) + '%';
        if (p >= 100) { clearInterval(t); setTimeout(res, 280); }
      }, ms);
    });
  }

  /* ---------- makeup (v8.1) */
  A.makeup = async function () {
    openOverlay('makeupScene'); ZR.audio.sfx('sparkle');
    await progress('makeupFill', 'makeupPct', 4, 65);
    closeOverlay('makeupScene');
  };

  /* ---------- sleep menu (v8.1) + remaster: actually sleeping ends the day */
  A.sleepMenu = function () {
    return new Promise((resolve) => {
      openOverlay('sleepMenu');
      const panel = ZR.$('sleepChoicesPanel'), load = ZR.$('sleepLoading'), call = ZR.$('callFebri');
      const showPanel = () => { panel.style.display = 'block'; load.style.display = 'none'; call.style.display = 'none'; };
      const showCall = () => { if (ZR.vignette.current) ZR.vignette.show('bed_call'); panel.style.display = 'none'; load.style.display = 'none'; call.style.display = 'block'; ZR.$('sleepNowBtn').focus(); };
      showPanel();
      const done = (v) => { cleanup(); closeOverlay('sleepMenu'); resolve(v); };
      const onPick = async (e) => {
        const type = e.currentTarget.dataset.sleep; ZR.audio.sfx('select');
        if (type === 'call') return showCall();
        panel.style.display = 'none'; load.style.display = 'block';
        ZR.$('sleepLoadingTitle').textContent = type === 'scroll' ? 'scroll scroll scroll... seru juga 😭' : 'mencoba merem... 💤';
        await progress('sleepLoadFill', 'sleepLoadPct', 5, 65);
        load.style.display = 'none'; ZR.show('sleepMenu', false);
        if (type === 'scroll') ZR.state.add('mood', 4);
        await ZR.dlg.say(type === 'scroll' ? L().sleepScroll : L().sleepForce);
        ZR.show('sleepMenu', true); showCall();
      };
      const onCall = (e) => { A.openCallApp(e.currentTarget.dataset.call); };
      const btns = [...document.querySelectorAll('[data-sleep]')], cbtns = [...document.querySelectorAll('[data-call]')];
      btns.forEach((b) => b.addEventListener('click', onPick)); cbtns.forEach((b) => b.addEventListener('click', onCall));
      const sleepNow = () => { ZR.audio.sfx('select'); done('sleep'); };
      const back = () => done('back');
      ZR.$('sleepNowBtn').addEventListener('click', sleepNow); ZR.$('callBack').addEventListener('click', back);
      escapeHandler = back;
      function cleanup() {
        btns.forEach((b) => b.removeEventListener('click', onPick)); cbtns.forEach((b) => b.removeEventListener('click', onCall));
        ZR.$('sleepNowBtn').removeEventListener('click', sleepNow); ZR.$('callBack').removeEventListener('click', back); escapeHandler = null;
      }
    });
  };
  A.CALL_URLS = { hellotalk: 'https://www.hellotalk.com/', whatsapp: 'https://wa.me/' };
  /* called from real <a target=_blank> links (window.open is blocked in many embedded viewers) */
  A.openCallApp = function (app) {
    if (S().flags.calledDay !== S().day) { S().flags.calledDay = S().day; ZR.state.add('love', 8); ZR.state.add('mood', 6); }
    ZR.emit('act:callFebri');
    ZR.hud.toast('📞 nyambung ke sayang... ♡');
  };
  /* phone hotbar: call screen without the bed */
  A.callFebri = function () {
    const vg = ZR.vignette.art('phone_call');
    return ZR.menus.open(`${vg && !vg.interim ? `<img src="${vg.src}" alt="Telpon Febri" style="width:100%;border:3px solid #0c0810;margin-bottom:8px">` : ''}<div class="callTitle" style="text-align:center">📞 TELPON FEBRI</div><p style="text-align:center">Telpon lewat mana yaa?</p>
      <div class="callBtns">${Object.entries(A.CALL_URLS).map(([k, u]) => `<a class="callBtn" data-call="${k}" href="${u}" target="_blank" rel="noopener">${k === 'hellotalk' ? 'HelloTalk' : 'WhatsApp'}</a>`).join('')}</div>
      <button class="linkbtn" data-a="close">nanti dulu deh...</button>`, (box) => {
      box.querySelectorAll('[data-call]').forEach((a) => a.addEventListener('click', () => { A.openCallApp(a.dataset.call); ZR.menus.close(); }));
      box.querySelector('[data-a=close]').onclick = () => ZR.menus.close();
    });
  };

  /* end-of-day / nap sequence */
  A.sleep = async function (reason = 'bed') {
    const d = S(), m = d.minutes % 1440, night = d.minutes >= 1260 || m < 300 || d.minutes >= 1440;
    const fade = ZR.$('fade'); fade.classList.add('on'); ZR.audio.sfx('sleep');
    await ZR.sleep(700);
    let summary;
    if (night || reason === 'passout') {
      const daily = ZR.quests.dailyList(), done = daily.filter((t) => t.done).length;
      summary = `<h2>🌙 Hari ${d.day} selesai</h2><p>Tugas harian: <b>${done}/${daily.length}</b><br>Uang: <b>${ZR.rupiah(d.money)}</b><br>Level: <b>${d.level}</b> (${d.xp} XP)</p>` +
        (reason === 'passout' ? '<p>Zila ketiduran karena kecapekan... jangan begadang terus yaa 😭</p>' : d.flags.calledDay === d.day ? '<p>Udah telponan sama sayang sebelum tidur ♡</p>' : '<p>Besok jangan lupa telpon sayang yaa...</p>');
      ZR.time.advanceTo(reason === 'passout' ? 8 : 6, 30, true);
      d.stats.energy = reason === 'passout' ? 45 : 100; ZR.state.add('mood', reason === 'passout' ? -10 : 8);
      ZR.quests.ensureDaily();
    } else {
      ZR.time.advanceBy(120); ZR.state.add('energy', 30);
      summary = '<h2>💤 Tidur siang</h2><p>Zila rebahan dua jam... energi +30.</p>';
    }
    ZR.emit('stats:change', 'energy');
    ZR.emit('act:sleep');
    ZR.state.save('sleep');
    await ZR.menus.open(summary + '<button class="btn center" data-a="ok" style="width:100%">Selamat pagi ♡</button>', (box) => { box.querySelector('[data-a=ok]').onclick = () => ZR.menus.close(); });
    fade.classList.remove('on');
  };

  /* ---------- ZILA-PC laptop (v8.1). Apps now lazy-load from files instead of 4MB of inline base64. */
  A.laptop = function () {
    return new Promise((resolve) => {
      openOverlay('zilaLaptop'); ZR.emit('act:laptop'); ZR.audio.sfx('open');
      const viewer = ZR.$('zviewer'), frame = ZR.$('zframe');
      const openApp = (e) => {
        const b = e.currentTarget;
        if (b.dataset.toast) return toast(b.dataset.toast);
        ZR.$('zloading').style.display = 'grid';
        frame.onload = () => (ZR.$('zloading').style.display = 'none');
        frame.src = `assets/apps/${b.dataset.app}.html`;
        viewer.classList.add('on'); ZR.audio.sfx('select');
        if (ZR.audio.playing) { A._resumeMusic = true; ZR.audio.stop(); }   // apps have their own audio
        ZR.state.add('mood', 2); ZR.emit('act:app', { id: b.dataset.app });
      };
      const closeApp = () => { viewer.classList.remove('on'); frame.src = 'about:blank'; if (A._resumeMusic) { A._resumeMusic = false; ZR.audio.play(); } };
      const toast = (t) => { const e = ZR.$('ztoast'); e.textContent = t; e.style.display = 'block'; clearTimeout(A._zt); A._zt = setTimeout(() => (e.style.display = 'none'), 2200); };
      const apps = [...document.querySelectorAll('.zapp')];
      apps.forEach((b) => b.addEventListener('click', openApp));
      const close = () => {
        if (viewer.classList.contains('on')) return closeApp();
        apps.forEach((b) => b.removeEventListener('click', openApp));
        ZR.$('zClose').removeEventListener('click', close); ZR.$('zback').removeEventListener('click', closeApp);
        escapeHandler = null; closeOverlay('zilaLaptop'); ZR.audio.sfx('close'); resolve();
      };
      ZR.$('zClose').addEventListener('click', close); ZR.$('zback').addEventListener('click', closeApp);
      escapeHandler = close;
    });
  };

  /* ---------- owner's v9 motor "otw" transition */
  A.otw = async function (text, tiny) {
    ZR.$('otwText').textContent = text; ZR.$('otwTiny').textContent = tiny;
    openOverlay('otw');
    await progress('otwFill', null, () => 7 + Math.random() * 9, ZR.state.settings.reducedMotion ? 40 : 145);
    closeOverlay('otw');
  };

  /* ---------- Oyen play mini-game (new): stop the cursor inside the heart zone */
  A.oyenPlay = function () {
    return new Promise((resolve) => {
      let round = 0, wins = 0, pos = 0, dir = 1, raf = 0, last = 0, zone = null, locked = false;
      const speedFor = (r) => 0.9 + r * 0.35;
      const newZone = () => { const w = 0.24 - round * 0.05; const x = ZR.rand(0.08, 0.92 - w); zone = { x, w }; };
      ZR.menus.open(`<h2>🧶 Main sama Oyen</h2><p style="text-align:center">Tekan <b>A / E / Spasi</b> atau tap saat bola benang ada di zona ♥</p>
        <div class="meter" id="ometer"><div class="zone" id="ozone"></div><div class="cursor" id="ocur"></div></div>
        <div class="feedback" id="ofb">Ronde 1 / 3</div><button class="btn center" id="ohit" style="width:100%">🧶 Lempar!</button>`, (box) => {
        newZone(); draw();
        box.querySelector('#ohit').addEventListener('click', hit);
        box.querySelector('#ometer').addEventListener('pointerdown', hit);
      }).then(() => { cancelAnimationFrame(raf); off(); resolve(wins); });
      const off = ZR.on('input:interact', hit);
      function draw() {
        const z = ZR.$('ozone'), c = ZR.$('ocur'); if (!z) return;
        z.style.left = zone.x * 100 + '%'; z.style.width = zone.w * 100 + '%'; c.style.left = `calc(${pos * 100}% - 3px)`;
      }
      function loop(t) {
        const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
        if (!locked) { pos += dir * dt * speedFor(round); if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } }
        draw(); raf = requestAnimationFrame(loop);
      }
      raf = requestAnimationFrame(loop);
      function hit(e) {
        if (e && e.preventDefault) e.preventDefault();
        if (locked || !ZR.$('ofb')) return;
        locked = true;
        const ok = pos >= zone.x && pos <= zone.x + zone.w;
        if (ok) { wins++; ZR.audio.sfx('meow'); } else ZR.audio.sfx('error');
        ZR.$('ofb').textContent = ok ? 'Meow! Oyen nangkep bolanya ✨' : 'Yaah... bolanya kabur 🧶';
        round++;
        setTimeout(() => {
          if (round >= 3) { ZR.$('ofb').textContent = `Selesai! Oyen menang ${wins}/3`; setTimeout(() => ZR.menus.close(), 900); return; }
          newZone(); locked = false; ZR.$('ofb').textContent = `Ronde ${round + 1} / 3`;
        }, 700);
      }
    });
  };

  /* ---------- outfit pick (wardrobe). Outfit art is a CREATE item; choice is stored for future sprites. */
  A.outfit = async function () {
    const choice = await ZR.dlg.choose('Pakai yang mana yaa hari ini?', [
      { label: 'Piyama pink (yang ini aja hehe)', value: 'pajama' },
      { label: 'Kemeja kampus', value: 'campus' },
      { label: 'Dress jalan-jalan', value: 'dress' },
      { label: 'Nanti dulu deh...', value: null }
    ]);
    if (!choice) return false;
    S().flags.outfit = choice; S().flags.outfitDay = S().day;
    await ZR.dlg.say(choice === 'pajama' ? ['Hari ini mager... piyama aja deh hehe 💗'] : choice === 'campus' ? ['Okee... rapi dikit, siapa tau ke kampus.'] : ['Dress yang ini lucu bangett... siap jalan-jalan ♡']);
    ZR.state.add('mood', 5); ZR.emit('act:outfit', { id: choice });
    return true;
  };

  /* ---------- consumables */
  A.consume = async function (id) {
    const it = ZR.data.ITEMS[id];
    if (!it || !it.use || ZR.busy) return;
    if (!ZR.state.take(id)) return;
    await ZR.lock(async () => {
      ZR.audio.sfx('eat');
      Object.entries(it.use).forEach(([k, v]) => ZR.state.add(k, v));
      ZR.fx.spawn('heart', ZR.player.x, ZR.player.y - 100, 3);
      await ZR.dlg.say([id === 'twin' ? 'Slurrp... boba-nya kenyal bangett 🧋' : id === 'bakpao' ? 'Bakpao dari toko dimsum... masih anget hehe 🥟' : 'Nyam~ dingin-dingin enak bangett 🍦']);
    });
  };

  /* ---------- Mixue (v9 flow): menu → order lines → carry → table: pap → eat */
  A.mixueMenu = function () {
    const money = S().money;
    return ZR.menus.open(`<h2>🍦 MIXUE MENU</h2><p style="text-align:center">mau pesan apa hari ini? ♡ · Uang: <b>${ZR.rupiah(money)}</b></p>` +
      ['twin', 'ochoco', 'original'].map((k) => { const it = ZR.data.ITEMS[k]; const can = money >= it.price;
        return `<div class="loc"><img src="${it.icon}" alt="" style="width:56px;height:56px;object-fit:contain"><span style="flex:1"><b>${ZR.esc(it.name)}</b><br><small>${ZR.rupiah(it.price)}</small></span>
          <span style="display:grid;gap:4px"><button class="btn small" data-k="${k}" data-m="here" ${can ? '' : 'disabled'}>Makan di sini</button><button class="btn small" data-k="${k}" data-m="bag" ${can ? '' : 'disabled'}>Bungkus</button></span></div>`; }).join('') +
      (money < 8000 ? '<p class="feedback">Uangnya kurang... bantu jaga kasir dimsum dulu yuk hehe.</p>' : '') +
      '<button class="linkbtn" data-a="close">nanti dulu...</button>', (box) => {
      box.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => ZR.menus.close({ id: b.dataset.k, mode: b.dataset.m })));
      box.querySelector('[data-a=close]').onclick = () => ZR.menus.close(null);
    });
  };
  A.selfie = function (itemId) {
    return new Promise((resolve) => {
      ZR.menus.open(`<h2>📱 PAP DULU DONGG</h2><p style="text-align:center" id="sfSub">siap-siap selfie hehe...</p>
        <div class="selfie">${ZR.data.VIGNETTES_DELIVERED.includes('mixue_selfie') ? '<img src="assets/img/vignettes/mixue_selfie.webp" alt="Zila selfie" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0">' : '<img class="z" src="assets/img/ui/portrait_zila.png" alt="Zila">'}<img class="it" src="${ZR.data.ITEMS[itemId].icon}" alt=""><div class="cd" id="sfCd">1... 2... 3...</div><div class="flash" id="sfFlash"></div></div>`);
      setTimeout(() => { const c = ZR.$('sfCd'); if (c) c.textContent = 'senyum sayangg ♡'; }, 850);
      setTimeout(() => {
        const f = ZR.$('sfFlash'); if (f) { f.classList.add('go'); ZR.$('sfCd').textContent = 'cekrek! 📸'; ZR.$('sfSub').textContent = 'pap terkirim hehe 🤍'; }
        ZR.audio.sfx('shutter');
        S().photos.push({ place: 'Mixue', item: itemId, day: S().day, time: ZR.time.fmt(S().minutes % 1440) });
        ZR.state.add('love', 4); ZR.emit('mixue:selfie', { id: itemId });
      }, 1700);
      setTimeout(() => { ZR.menus.close(); resolve(); }, 2700);
    });
  };
  A.eat = function (itemId) {
    const drink = itemId === 'twin';
    return new Promise((resolve) => {
      ZR.menus.open(`<div style="text-align:center"><img src="${ZR.data.ITEMS[itemId].icon}" alt="" style="height:90px"><h2>${drink ? 'Zila lagi minum...' : 'Zila lagi makan...'}</h2>
        <p>${ZR.esc(ZR.data.ITEMS[itemId].name)} ♡</p><div class="makeupBar"><div class="makeupFill" id="eatFill"></div></div><p>♥ ♥ ♥</p></div>`);
      ZR.audio.sfx('eat');
      progress('eatFill', null, 5, 80).then(() => { ZR.menus.close(); resolve(); });
    });
  };

  /* ---------- Dimsum cashier (v9 mini-game, refined) */
  A.dimsumPOS = function () {
    const D = ZR.data, ds = S().dimsum;
    const order = () => D.DIMSUM_ORDERS[ds.done % D.DIMSUM_ORDERS.length];
    let cart = [0, 0, 0], stage = 'order', served = false;
    const total = () => cart.reduce((a, q, i) => a + q * D.DIMSUM_MENU[i].price, 0);
    return ZR.menus.open('<div id="pos"></div>', (box) => {
      const root = box.querySelector('#pos');
      const draw = (fb = '') => {
        const o = order();
        let html = `<div style="color:#b89aac;font-size:.8em">DIMSUM • MEJA KASIR ZILA</div><h2>${stage === 'paid' ? 'Pesanan siap!' : 'Pesanan #' + (ds.done + 1)}</h2>
          <div class="qitem"><b>${ZR.esc(o.name)}</b><small>"${ZR.esc(o.line)}"</small></div>`;
        if (stage === 'order') {
          html += D.DIMSUM_MENU.map((m, i) => `<div class="pos-row"><span>${m.name}<br><small>${ZR.rupiah(m.price)}</small></span><button data-d="${i}" data-v="-1" aria-label="Kurangi ${m.name}">−</button><b>${cart[i]}</b><button data-d="${i}" data-v="1" aria-label="Tambah ${m.name}">+</button></div>`).join('') +
            `<p>Total: <b>${ZR.rupiah(total())}</b></p><button class="btn center" data-a="check" style="width:100%">Konfirmasi pesanan</button>`;
        } else if (stage === 'pay') {
          const change = o.cash - total();
          const opts = [change + 5000, change, Math.max(0, change - 5000)].sort(() => Math.random() - 0.5);
          html += `<p>Total ${ZR.rupiah(total())} · Tunai ${ZR.rupiah(o.cash)}</p><p>Berapa kembaliannya?</p><div class="mbtnrow">` + opts.map((v) => `<button class="btn center" data-pay="${v}">${ZR.rupiah(v)}</button>`).join('') + '</div>';
        } else {
          html += '<p>Uang pas, struk sudah dicetak.<br>Dimsumnya sudah dibungkus rapi ♡</p><button class="btn center" data-a="finish" style="width:100%">Serahkan pesanan</button>';
        }
        html += `<p class="feedback" role="status">${ZR.esc(fb)}</p><button class="linkbtn" data-a="close">Tutup</button>`;
        root.innerHTML = html;
        root.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { cart[+b.dataset.d] = ZR.clamp(cart[+b.dataset.d] + +b.dataset.v, 0, 9); ZR.audio.sfx('blip'); draw(); }));
        root.querySelectorAll('[data-pay]').forEach((b) => (b.onclick = () => {
          if (+b.dataset.pay !== order().cash - total()) { ZR.audio.sfx('error'); return draw('Belum pas. Uang tunai dikurangi total belanja yaa.'); }
          stage = 'paid'; ZR.audio.sfx('cash'); draw();
        }));
        const q = (s) => root.querySelector(`[data-a=${s}]`);
        q('close').onclick = () => ZR.menus.close(served);
        if (q('check')) q('check').onclick = () => {
          if (cart.some((n, i) => n !== order().qty[i])) { ZR.audio.sfx('error'); return draw('Coba cek lagi menu dan jumlah yang diminta yaa.'); }
          stage = 'pay'; ZR.audio.sfx('select'); draw();
        };
        if (q('finish')) q('finish').onclick = () => {
          const name = order().name;
          ds.revenue += total(); ds.done++;
          ZR.state.addMoney(D.DIMSUM_WAGE); ZR.state.add('energy', -4); ZR.state.addXp(8);
          served = name;
          ZR.menus.close(name);
        };
      };
      draw();
    });
  };
  ZR.activities = A;
})();
