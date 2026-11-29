/* Menus: pause, settings, journal (quests / daily / map / bag / controls), phone, photo mode. */
(function () {
  'use strict';
  const M = {};
  const S = () => ZR.state.data;
  let onClose = null, openFlag = false;

  M.isOpen = () => openFlag;
  M.open = function (html, bind) {
    const box = ZR.$('modalBox');
    box.innerHTML = html;
    ZR.show('modal', true); openFlag = true; ZR.time.paused = true; ZR.input.clear();
    ZR.audio.sfx('open');
    bind && bind(box);
    const f = box.querySelector('button:not([disabled]),input,select'); f && f.focus({ preventScroll: true });
    return new Promise((res) => (onClose = res));
  };
  M.close = function (val) {
    if (!openFlag) return;
    ZR.show('modal', false); openFlag = false; ZR.audio.sfx('close');
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); // keyboard goes back to the game
    if (!ZR.activities.overlayOpen()) ZR.time.paused = false;
    const r = onClose; onClose = null; r && r(val);
  };
  ZR.on('input:menu', () => {
    if (openFlag) return M.close();
    if (ZR.activities.overlayOpen()) return ZR.activities.escape();
    if (!ZR.dlg.open() && !ZR.busy && ZR.world.current) M.pause();
  });
  ZR.on('input:journal', () => { if (openFlag) return M.close(); if (!ZR.busy && !ZR.dlg.open()) M.journal(); });
  ZR.on('input:map', () => { if (!openFlag && !ZR.busy && !ZR.dlg.open()) M.journal('map'); });
  document.addEventListener('DOMContentLoaded', () => {
    ZR.$('modal').addEventListener('pointerdown', (e) => { if (e.target.id === 'modal') M.close(); });
  });

  /* ---------- pause */
  M.pause = function () {
    return M.open(`<h2>⏸ Jeda</h2><div class="mbtnrow">
      <button class="btn" data-a="resume">▶ Lanjut main</button>
      <button class="btn" data-a="journal">📖 Jurnal & peta</button>
      <button class="btn" data-a="save">💾 Simpan sekarang</button>
      <button class="btn" data-a="settings">⚙ Pengaturan</button>
      <button class="btn" data-a="controls">🎮 Kontrol</button>
      <button class="btn" data-a="title">⌂ Ke layar judul</button></div>
      <p style="text-align:center;font-size:.8em;color:#b89aac;margin-top:14px">Hari ${S().day} · ${ZR.time.fmt(S().minutes % 1440)} · autosave aktif</p>`, (box) => {
      box.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
        const a = b.dataset.a; M.close();
        if (a === 'journal') M.journal();
        if (a === 'save') ZR.state.save('manual');
        if (a === 'settings') M.settings();
        if (a === 'controls') M.journal('controls');
        if (a === 'title') { ZR.state.save('title'); location.reload(); }
      }));
    });
  };

  /* ---------- settings */
  M.settings = function (fromTitle) {
    const s = ZR.state.settings;
    const range = (k, label) => `<div class="row"><label for="s_${k}">${label}</label><input id="s_${k}" type="range" min="0" max="1" step="0.05" value="${s[k]}" data-k="${k}"></div>`;
    const sel = (k, label, opts) => `<div class="row"><label for="s_${k}">${label}</label><select id="s_${k}" data-k="${k}">${opts.map(([v, t]) => `<option value="${v}" ${String(s[k]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`;
    const chk = (k, label) => `<div class="row"><label for="s_${k}">${label}</label><input id="s_${k}" type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}></div>`;
    return M.open(`<h2>⚙ Pengaturan</h2>
      <h3>Audio</h3>${range('master', 'Volume utama')}${range('music', 'Musik')}${range('sfx', 'Efek suara')}${chk('musicOn', 'Musik lo-fi menyala')}
      <h3>Tampilan & performa</h3>${sel('quality', 'Kualitas grafis', [['auto', 'Otomatis'], ['high', 'Tinggi'], ['low', 'Hemat (HP/laptop lama)']])}
      ${chk('largeText', 'Teks besar')}${chk('reducedMotion', 'Kurangi animasi')}
      <h3>Permainan</h3>${sel('textSpeed', 'Kecepatan teks', [[0.5, 'Pelan'], [1, 'Normal'], [2, 'Cepat'], [4, 'Langsung']])}
      ${sel('timeScale', 'Kecepatan waktu', [[0.5, 'Santai (1 hari ≈ 48 mnt)'], [1, 'Normal (≈ 24 mnt)'], [2, 'Cepat (≈ 12 mnt)']])}
      <h3>Kontrol sentuh</h3>${sel('joySize', 'Ukuran joystick', [[0.85, 'Kecil'], [1, 'Normal'], [1.2, 'Besar']])}${chk('leftHanded', 'Mode kidal (joystick di kanan)')}
      <div class="mbtnrow two" style="margin-top:14px"><button class="btn center" data-a="close">Selesai</button>${fromTitle ? '' : '<button class="btn center" data-a="reset">Hapus save…</button>'}</div>`, (box) => {
      box.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('input', () => {
        const k = el.dataset.k;
        s[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : isNaN(+el.value) ? el.value : +el.value;
        if (k === 'musicOn') s.musicOn ? ZR.audio.play() : ZR.audio.stop();
        ZR.state.saveSettings(); ZR.state.applySettings(); ZR.main && ZR.main.applyQuality();
        if (el.type === 'range' && k === 'sfx') ZR.audio.sfx('select');
      }));
      box.querySelector('[data-a=close]').onclick = () => M.close();
      const r = box.querySelector('[data-a=reset]');
      if (r) r.onclick = async () => {
        M.close();
        const ok = await ZR.lock(() => ZR.dlg.choose('Yakin hapus semua progres dan mulai dari awal?', [{ label: 'Nggak jadi', value: false }, { label: 'Iya, hapus save', value: true }]));
        if (ok) { ZR.state.wipe(); location.reload(); }
      };
    });
  };

  /* ---------- journal */
  M.journal = function (tab = 'quest') {
    const render = (box, t) => {
      const body = box.querySelector('#jbody');
      box.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
      if (t === 'quest') {
        body.innerHTML = ZR.data.QUESTS.map((q) => {
          const st = ZR.quests.state(q.id);
          if (st.status === 'locked') return `<div class="qitem done"><b>🔒 ???</b><small>Selesaikan quest sebelumnya dulu.</small></div>`;
          const steps = q.steps.map((s, i) => `<small>${i < st.step || st.status === 'done' ? '♥' : i === st.step ? '▸' : '♡'} ${ZR.esc(s.text)}${i === st.step && s.count && st.status !== 'done' ? ` (${st.count}/${s.count})` : ''}</small>`).join('');
          return `<div class="qitem ${st.status === 'done' ? 'done' : ''}"><b>${st.status === 'done' ? '✓ ' : ''}${ZR.esc(q.title)}</b><small><i>${ZR.esc(q.desc)}</i></small>${steps}</div>`;
        }).join('');
      } else if (t === 'daily') {
        const list = ZR.quests.dailyList();
        body.innerHTML = `<p>Tugas hari ke-${S().day} (reset tiap pagi). Tiap tugas: +10 XP, +3 mood. Semua selesai: bonus Rp5.000.</p>` +
          list.map((x) => `<div class="qitem ${x.done ? 'done' : ''}"><b>${x.done ? '♥' : '♡'} ${ZR.esc(x.text)}</b></div>`).join('');
      } else if (t === 'map') {
        body.innerHTML = `<p>Peta dunia Zila. Lokasi yang bisa dikunjungi dipilih lewat <b>pintu kamar</b>.</p>` + ZR.data.WORLD.map((g) => `<h3>${ZR.esc(g.group)}</h3>` + g.items.map((l) =>
          `<div class="loc ${l.status === 'playable' ? '' : 'locked'}"><span>${l.icon} ${ZR.esc(l.name)}</span><small>${l.status === 'playable' ? (ZR.world.current && ZR.world.current.id === l.scene ? '📍 di sini' : 'bisa dikunjungi') : 'segera hadir'}</small></div>`).join('')).join('');
      } else if (t === 'bag') {
        const inv = S().inv;
        const items = Object.keys(ZR.data.ITEMS).filter((k) => ZR.data.ITEMS[k].key || inv[k] > 0);
        body.innerHTML = `<p>Uang: <b>${ZR.rupiah(S().money)}</b> · Pesanan dimsum dilayani: <b>${S().dimsum.done}</b> · Foto: <b>${S().photos.length}</b></p><div class="grid3">` +
          items.map((k) => { const it = ZR.data.ITEMS[k]; return `<div class="card">${it.icon ? `<img src="${it.icon}" alt="">` : `<div style="font-size:40px">${it.emoji}</div>`}<div><b>${ZR.esc(it.name)}</b>${it.use ? ` ×${inv[k]}` : ''}</div><small>${ZR.esc(it.desc)}</small>${it.use && inv[k] > 0 ? `<button class="btn small center" data-use="${k}" style="margin-top:6px;width:100%">Pakai</button>` : ''}</div>`; }).join('') + '</div>';
        body.querySelectorAll('[data-use]').forEach((b) => (b.onclick = () => { M.close(); ZR.activities.consume(b.dataset.use); }));
      } else if (t === 'controls') {
        body.innerHTML = `<h3>Keyboard</h3><p><span class="kbd">W</span><span class="kbd">A</span><span class="kbd">S</span><span class="kbd">D</span> / panah — jalan<br>
          <span class="kbd">Shift</span> — lari · <span class="kbd">E</span>/<span class="kbd">Spasi</span>/<span class="kbd">Enter</span> — interaksi / lanjut dialog<br>
          <span class="kbd">1</span>–<span class="kbd">0</span> — hotbar · <span class="kbd">J</span>/<span class="kbd">Tab</span> — jurnal · <span class="kbd">M</span> — peta · <span class="kbd">Esc</span>/<span class="kbd">P</span> — menu<br>
          <span class="kbd">+</span>/<span class="kbd">−</span> atau scroll — zoom kamera</p>
          <h3>Mouse / sentuh</h3><p>Klik/tap lantai untuk berjalan ke sana (pathfinding). Klik/tap perabot untuk mendekat lalu berinteraksi.
          Cubit (pinch) untuk zoom. Di HP: joystick kiri, tombol A interaksi, RUN untuk lari (toggle).</p>
          <h3>Gamepad</h3><p>Stik kiri/D-pad jalan · A interaksi · B lari · Start menu · Select jurnal.</p>`;
      }
    };
    return M.open(`<h2>📖 Jurnal Zila</h2><div class="tabs">
      <button data-t="quest">Quest</button><button data-t="daily">Harian</button><button data-t="map">Peta</button><button data-t="bag">Tas</button><button data-t="controls">Kontrol</button></div>
      <div id="jbody"></div><button class="linkbtn" data-a="close">tutup</button>`, (box) => {
      box.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => { ZR.audio.sfx('blip'); render(box, b.dataset.t); }));
      box.querySelector('[data-a=close]').onclick = () => M.close();
      render(box, tab);
    });
  };

  /* ---------- phone */
  M.phone = function () {
    const photos = S().photos.slice(-9).reverse();
    return M.open(`<h2>📱 HP Zila</h2><div class="mbtnrow">
      <button class="btn" data-a="call">📞 Telpon Febri</button></div>
      <h3>Album pap (${S().photos.length})</h3>
      ${photos.length ? `<div class="grid3">${photos.map((p) => `<div class="photo"><div class="pics"><img src="assets/img/ui/portrait_zila.png" alt="" style="height:56px">${p.item ? `<img src="${ZR.data.ITEMS[p.item].icon}" alt="">` : ''}</div>${ZR.esc(p.place)}<br><small>Hari ${p.day} · ${p.time}</small></div>`).join('')}</div>` : '<p>Belum ada foto. Pap dulu dongg di Mixue hehe.</p>'}
      <button class="linkbtn" data-a="close">tutup</button>`, (box) => {
      box.querySelector('[data-a=call]').onclick = () => { M.close(); ZR.activities.callFebri(false); };
      box.querySelector('[data-a=close]').onclick = () => M.close();
    });
  };

  /* ---------- photo mode: saves a real PNG of the current view */
  M.photo = async function () {
    if (ZR.busy) return;
    ZR.audio.sfx('shutter');
    const f = ZR.$('fade'); f.style.background = '#fff'; f.classList.add('on');
    await ZR.sleep(120); f.classList.remove('on'); setTimeout(() => (f.style.background = ''), 400);
    let url = null;
    try { url = ZR.$('game').toDataURL('image/png'); } catch (e) {}
    ZR.emit('act:photo');
    if (!url) return ZR.hud.toast('📸 Foto tidak bisa dibuat di mode file:// — buka lewat server/web.');
    const name = `zila-room-hari${S().day}-${ZR.time.fmt(S().minutes % 1440).replace(':', '')}.png`;
    // preview instead of a silent download: downloads are blocked in some embedded viewers
    return M.open(`<h2>📸 Cekrek!</h2><img src="${url}" alt="Foto kamar Zila" style="width:100%;border:3px solid #0c0810">
      <p style="text-align:center;font-size:.85em">Tekan lama (HP) atau klik kanan gambar → Simpan gambar.</p>
      <div class="mbtnrow two"><a class="btn center" href="${url}" download="${name}">Unduh PNG</a><button class="btn center" data-a="close">Tutup</button></div>`, (box) => {
      box.querySelector('[data-a=close]').onclick = () => M.close();
    });
  };
  ZR.menus = M;
})();
