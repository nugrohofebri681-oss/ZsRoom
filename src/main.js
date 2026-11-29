/* Boot, title screen, main loop, rendering setup, auto quality, autosave. */
(function () {
  'use strict';
  const canvas = ZR.$('game'), X = canvas.getContext('2d', { alpha: false });
  let dpr = 1, last = 0, running = false, autosaveAcc = 0;
  const perf = { acc: 0, frames: 0, slow: 0, fps: 60 };
  const M = (ZR.main = {});

  M.applyQuality = function () {
    const q = ZR.state.settings.quality;
    const eff = q === 'auto' ? (perf.slow > 3 || navigator.hardwareConcurrency <= 2 ? 'low' : 'high') : q;
    ZR.fx.quality = eff;
    document.body.classList.toggle('low-fx', eff === 'low');
    const devDpr = window.devicePixelRatio || 1;
    dpr = eff === 'low' ? 1 : Math.min(devDpr, q === 'high' ? 2 : 1.5);
    resize();
  };
  function resize() {
    const w = innerWidth, h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ZR.hud.layout();
    ZR.camera.resize(w, h);
    if (ZR.world.current) ZR.camera.follow(ZR.player.x, ZR.player.y, 0, true);
  }
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 200));

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    // auto quality: sustained slow frames → drop to 'low'
    perf.acc += dt; perf.frames++;
    if (perf.acc >= 1) {
      perf.fps = perf.frames / perf.acc; perf.acc = 0; perf.frames = 0;
      if (perf.fps < 38 && ZR.state.settings.quality === 'auto' && ZR.fx.quality !== 'low') { if (++perf.slow > 3) M.applyQuality(); } else if (perf.fps > 50) perf.slow = 0;
    }
    ZR.input.pollGamepad();
    ZR.player.update(dt);
    ZR.world.update(dt);
    ZR.camera.follow(ZR.player.x, ZR.player.y, dt);
    ZR.fx.update(dt);
    ZR.dlg.update(dt);
    ZR.time.tick(dt);
    autosaveAcc += dt;
    if (autosaveAcc > 60) { autosaveAcc = 0; if (!ZR.busy) ZR.state.save('auto'); }
    render(now);
  }
  function render(now) {
    const cam = ZR.camera;
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.fillStyle = '#0b080e'; X.fillRect(0, 0, canvas.width, canvas.height);
    const z = cam.zoom * dpr;
    X.setTransform(z, 0, 0, z, Math.round(canvas.width / 2 - cam.x * z), Math.round(canvas.height / 2 - cam.y * z));
    X.imageSmoothingEnabled = cam.zoom < 1.4;
    ZR.world.draw(X, now);
    ZR.world.drawPrompt(X, dpr);
    if (ZR.world.debug) {
      X.setTransform(dpr, 0, 0, dpr, 0, 0); X.fillStyle = '#0f0'; X.font = '12px monospace'; X.textAlign = 'left';
      X.fillText(`${perf.fps.toFixed(0)} fps · ${ZR.fx.quality} · dpr ${dpr} · zoom ${cam.zoom.toFixed(2)} · ${Math.round(ZR.player.x)},${Math.round(ZR.player.y)}`, 10, innerHeight - 10);
    }
  }

  /* ---------- input routing */
  ZR.on('input:interact', () => {
    if (!running || ZR.menus.isOpen() || ZR.activities.overlayOpen()) return;
    if (ZR.dlg.open()) return ZR.dlg.advance();
    if (!ZR.busy) ZR.world.tryInteract();
  });
  ZR.on('input:tap', (p) => {
    if (!running || ZR.menus.isOpen() || ZR.activities.overlayOpen()) return;
    if (ZR.dlg.open()) return ZR.dlg.advance();
    ZR.world.tap(p.x, p.y);
  });
  ZR.on('input:zoom', (f) => { ZR.camera.zoomBy(f); });
  ZR.on('camera:zoom', (u) => { ZR.state.settings.zoom = u; clearTimeout(M._zt); M._zt = setTimeout(ZR.state.saveSettings, 500); });

  /* ---------- world reactions */
  ZR.on('time:hour', (h) => {
    ZR.audio.setTrackForHour(h);
    if (h === 22) ZR.hud.toast('Udah malem... telpon sayang terus tidur yuk 💤', 3200);
    if (h === 7 || h === 12 || h === 18) ZR.state.save('auto');
  });
  ZR.on('time:passout', async () => {
    if (ZR.busy) return;
    await ZR.lock(async () => {
      await ZR.dlg.say(['Hoaaam... ngantuk bangett...', 'Zzz...']);
      await ZR.activities.sleep('passout');
      await ZR.world.enter('bedroom', 'bed');
    });
  });
  let warned = 0;
  ZR.on('stats:change', (k) => {
    if (k === 'energy' && ZR.state.data.stats.energy < 15 && warned !== ZR.state.data.day) { warned = ZR.state.data.day; ZR.hud.toast('Zila capek... istirahat atau jajan dulu yuk 🧋', 3000); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && running) ZR.state.save('hidden'); });
  addEventListener('pagehide', () => { if (running) ZR.state.save('hidden'); });

  /* ---------- boot */
  async function boot() {
    ZR.state.applySettings();
    ZR.hud.init();
    ZR.input.setup(canvas);
    ZR.world.init();
    M.applyQuality();
    const fill = ZR.$('tloadFill');
    try {
      await ZR.player.init();
      fill.style.width = '40%';
      await ZR.assets.loadAll(['assets/img/rooms/bedroom.webp', 'assets/img/ui/portrait_oyen.png'], (p) => (fill.style.width = 40 + p * 60 + '%'));
    } catch (e) {
      console.error(e);
      ZR.$('tloadTxt').textContent = 'Gagal memuat. Jalankan lewat server (lihat README).';
      return;
    }
    ZR.$('tload').classList.add('hidden'); ZR.$('tbtns').classList.remove('hidden');
    const has = ZR.state.hasSave();
    ZR.$('tContinue').disabled = !has;
    (has ? ZR.$('tContinue') : ZR.$('tNew')).focus();
    ZR.$('tContinue').onclick = () => start(true);
    ZR.$('tNew').onclick = () => start(false);
    ZR.$('tSettings').onclick = () => ZR.menus.settings(true);
    window.__zrReady = true;
  }
  async function start(cont) {
    ZR.audio.unlock();
    if (!(cont && ZR.state.load())) ZR.state.newGame();
    const d = ZR.state.data;
    ZR.quests.ensureDaily(); ZR.quests.refresh();
    ZR.camera.setUserZoom(ZR.state.settings.zoom);
    await ZR.world.enter(d.scene in ZR.scenes ? d.scene : 'bedroom', 'default', cont && d.player ? d.player : null);
    ZR.$('title').classList.add('out');
    ZR.hud.show(true); ZR.hud.refresh();
    resize();
    running = true; last = 0; requestAnimationFrame(frame);
    ZR.time.paused = false;
    if (ZR.state.settings.musicOn) ZR.audio.play();
    window.__zrStarted = true;
    if (!cont) {
      await ZR.sleep(400);
      ZR.world.runInteraction && ZR.lock(() => ZR.dlg.say(['Hoaam... pagi.', 'Oke Zila, mulai hari ini dengan semangat! ♡', 'Oyen udah nungguin dari tadi tuh...']));
      ZR.hud.toast('Tip: klik/tap lantai untuk jalan, klik perabot untuk berinteraksi', 3500);
    } else ZR.hud.toast(`Selamat datang kembali ♡ Hari ${d.day}`);
  }
  M.start = start;
  M.perf = perf;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
