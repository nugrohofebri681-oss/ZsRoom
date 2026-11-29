/* HUD: functional versions of every panel painted (non-functionally) into the original mockup:
   profile/level, status bars, clock, task, location minimap, music player, hotbar. */
(function () {
  'use strict';
  const H = {};
  const S = () => ZR.state.data;
  let toastQ = [], toastBusy = false;

  H.toast = function (msg, ms = 2200) {
    toastQ.push([msg, ms]);
    if (!toastBusy) nextToast();
  };
  function nextToast() {
    const t = toastQ.shift(); if (!t) { toastBusy = false; return; }
    toastBusy = true; const el = ZR.$('toast'); el.textContent = t[0]; el.classList.add('on');
    setTimeout(() => { el.classList.remove('on'); setTimeout(nextToast, 320); }, t[1]);
  }

  H.layout = function () {
    const w = innerWidth, h = innerHeight;
    const compact = w < 1100 || h < 640;
    document.body.classList.toggle('compact', compact);
    document.body.classList.toggle('touch', ZR.isTouch());
    ZR.$('touch').classList.toggle('hidden', !ZR.isTouch() || ZR.$('hud').classList.contains('hidden'));
  };

  H.stats = function () {
    const d = S(), st = d.stats;
    ['love', 'energy', 'mood'].forEach((k) => {
      const row = document.querySelector(`.stat[data-stat=${k}]`);
      row.querySelector('i').style.width = st[k] + '%';
      row.querySelector('.v').textContent = Math.round(st[k]) + ' / 100';
      const m = document.querySelector(`.mt-bars i[data-m=${k}]`); if (m) m.style.setProperty('--w', st[k] + '%');
    });
    ZR.$('hudLevel').textContent = d.level;
    const xr = ZR.state.xpRange();
    ZR.$('hudXp').textContent = `${xr.cur} / ${xr.need}`;
    ZR.$('hudXpFill').style.width = Math.min(100, (xr.cur / xr.need) * 100) + '%';
    const hearts = Math.ceil(st.love / 34);
    ZR.$('hudHearts').innerHTML = [0, 1, 2].map((i) => `<span class="${i < hearts ? '' : 'off'}">♥</span>`).join('');
    ZR.$('hudMoney').textContent = ZR.rupiah(d.money);
    // expression badge (portrait expressions are an art CREATE item; until then an emote badge)
    ZR.$('hudFace').textContent = st.energy < 15 ? '💤' : st.mood > 85 ? '💗' : st.mood < 30 ? '😭' : '';
  };
  H.time = function () {
    const t = ZR.time;
    ZR.$('hudClock').textContent = t.fmt(S().minutes % 1440);
    ZR.$('hudPhaseIcon').textContent = t.phaseIcon();
    ZR.$('hudDay').textContent = `${t.weekday()}, Hari ${S().day}`;
    ZR.$('mtClock').textContent = t.fmt(S().minutes % 1440);
    ZR.$('mtIcon').textContent = t.phaseIcon();
    ZR.$('mtDay').textContent = 'H' + S().day;
  };
  H.quests = function () {
    const c = ZR.quests.current();
    ZR.$('hudQuest').innerHTML = c ? `${ZR.esc(c.q.title)}<small>▸ ${ZR.esc(c.text)}</small>` : 'Semua quest selesai ♡<small>Nikmati harimu, Zila.</small>';
    ZR.$('mtQuest').textContent = c ? '▸ ' + c.text : '';
    ZR.$('hudDaily').innerHTML = ZR.quests.dailyList().map((t) => `<li class="${t.done ? 'done' : ''}">${ZR.esc(t.text)}</li>`).join('');
  };
  H.location = function () {
    const sc = ZR.world.current; if (!sc) return;
    ZR.$('hudLocName').textContent = sc.name;
    const mm = ZR.$('minimap'), g = mm.getContext('2d'), im = ZR.assets.get(sc.image);
    g.fillStyle = '#0d0a10'; g.fillRect(0, 0, mm.width, mm.height);
    if (!im) return;
    const c = sc.content, s = Math.min(mm.width / c.w, mm.height / c.h), ox = (mm.width - c.w * s) / 2, oy = (mm.height - c.h * s) / 2;
    g.drawImage(im, c.x - sc.origin[0], c.y - sc.origin[1], c.w, c.h, ox, oy, c.w * s, c.h * s);
    const p = ZR.player, t = performance.now() / 300;
    g.fillStyle = '#ff7aa8'; g.strokeStyle = '#fff'; g.lineWidth = 2;
    g.beginPath(); g.arc(ox + (p.x - c.x) * s, oy + (p.y - c.y) * s, 4 + Math.sin(t), 0, 7); g.fill(); g.stroke();
  };

  /* ---------- hotbar */
  H.slots = [];
  H.hotbar = function () {
    const inv = S().inv;
    const cons = Object.keys(ZR.data.ITEMS).filter((k) => ZR.data.ITEMS[k].use && inv[k] > 0);
    const slots = [{ key: 1, id: 'phone' }, { key: 2, id: 'journal' }];
    for (let i = 0; i < 7; i++) slots.push({ key: i + 3, id: cons[i] || null, extra: i >= 2 });
    slots.push({ key: 0, id: 'camera' }, { key: null, id: 'headphones' });
    H.slots = slots;
    const bar = ZR.$('hotbar');
    bar.innerHTML = '';
    slots.forEach((s) => {
      const it = s.id && ZR.data.ITEMS[s.id];
      const b = document.createElement('button');
      b.className = 'slot' + (s.extra && !s.id ? ' extra' : '') + (s.id === 'headphones' && ZR.audio.playing ? ' sel' : '');
      b.setAttribute('aria-label', it ? `${it.name}${s.key !== null ? ' (tombol ' + s.key + ')' : ''}` : 'Slot kosong');
      b.title = it ? `${it.name} — ${it.desc}` : '';
      b.innerHTML = (s.key !== null ? `<span class="k">${s.key}</span>` : '') +
        (it ? (it.icon ? `<img src="${it.icon}" alt="">` : `<span class="emo">${it.emoji}</span>`) : '') +
        (it && it.use ? `<span class="n">${inv[s.id]}</span>` : '');
      b.addEventListener('click', (e) => { e.stopPropagation(); H.useSlot(s); });
      bar.appendChild(b);
    });
  };
  H.useSlot = function (s) {
    if (!s || !s.id || ZR.busy || ZR.dlg.open() || ZR.menus.isOpen()) return;
    ZR.audio.unlock();
    const it = ZR.data.ITEMS[s.id];
    if (s.id === 'phone') return ZR.menus.phone();
    if (s.id === 'journal') return ZR.menus.journal();
    if (s.id === 'camera') return ZR.menus.photo();
    if (s.id === 'headphones') { ZR.state.settings.musicOn = ZR.audio.toggle(); ZR.state.saveSettings(); return H.hotbar(); }
    if (it.use) ZR.activities.consume(s.id);
  };
  ZR.on('input:hotbar', (n) => { if (!ZR.dlg.open()) H.useSlot(H.slots.find((s) => s.key === n)); });

  H.music = function (info) {
    ZR.$('musicTitle').textContent = (info && info.name) || ZR.audio.track;
    ZR.$('musicPlay').textContent = ZR.audio.playing ? '⏸' : '▶';
    ZR.$('musicEq').classList.toggle('on', ZR.audio.playing);
  };

  H.init = function () {
    ZR.$('musicPlay').onclick = () => { ZR.state.settings.musicOn = ZR.audio.toggle(); ZR.state.saveSettings(); H.hotbar(); };
    ZR.$('musicNext').onclick = () => ZR.audio.next(1);
    ZR.$('musicPrev').onclick = () => ZR.audio.next(-1);
    ZR.$('btnMenu').onclick = () => ZR.menus.pause();
    ZR.$('btnZoomIn').onclick = () => ZR.camera.zoomBy(1.15);
    ZR.$('btnZoomOut').onclick = () => ZR.camera.zoomBy(1 / 1.15);
    ZR.on('stats:change', H.stats);
    ZR.on('time:minute', H.time);
    ZR.on('quests:change', H.quests); ZR.on('daily:new', H.quests); ZR.on('quest:start', H.quests);
    ZR.on('inv:change', H.hotbar);
    ZR.on('music:change', (i) => { H.music(i); H.hotbar(); });
    ZR.on('quest:done', (q) => { H.toast(`♥ Quest selesai: ${q.title}`, 2800); ZR.audio.sfx('success'); });
    ZR.on('quest:start', (q) => H.toast(`✦ Quest baru: ${q.title}`));
    ZR.on('daily:done', (t) => { H.toast(`♡ Tugas harian: ${t.text} ✓`); ZR.audio.sfx('coin'); });
    ZR.on('daily:all', () => H.toast('♥ Semua tugas harian selesai! +Rp5.000', 3000));
    ZR.on('level:up', (lv) => { H.toast(`✦ Level up! Zila sekarang Lv. ${lv}`, 3000); ZR.audio.sfx('sparkle'); });
    ZR.on('state:saved', (r) => r === 'manual' && H.toast('Tersimpan ♡'));
    setInterval(() => { if (!document.hidden && ZR.world.current) H.location(); }, ZR.fx.quality === 'low' ? 600 : 300);
    addEventListener('resize', H.layout);
    H.layout();
  };
  H.refresh = function () { H.stats(); H.time(); H.quests(); H.hotbar(); H.music(); H.location(); };
  H.show = function (on) { ZR.$('hud').classList.toggle('hidden', !on); H.layout(); };
  ZR.hud = H;
})();
