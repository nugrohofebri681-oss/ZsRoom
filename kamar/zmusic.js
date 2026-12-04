/* ZMusic: the ZILA-PC Musik app (S7 phase 1). Plays audio files the player owns, imported
 * from their own device. Nothing is bundled or downloaded: the library starts empty.
 *
 *   ZMusic.mount(container)   put the player UI in a container (the ZILA-PC Musik window)
 *   ZMusic.stop()             pause, release the audio source and the object URL
 *   ZMusic.toggle() / next() / prev() / select(i, play)
 *   ZMusic.on(fn)             fn(state) on every change; state = { playing, title, idx, count }
 *   ZMusic.state              the same snapshot
 *
 * Rules
 *   - Playback starts only from a user action (play, a track row, next/prev). Loading the
 *     library on open never starts sound.
 *   - Formats: whatever this browser can play (audio.canPlayType). MP3, WAV and OGG are the
 *     common set; a file the browser cannot play is refused with a message, not added.
 *   - One <audio> element. One object URL at a time, revoked when the track changes, on stop
 *     and on pagehide.
 *   - Storage: IndexedDB "zsroom-musik" keeps the imported files in THIS browser only (never
 *     uploaded). If IndexedDB is unavailable, blocked or full, the player still works and says
 *     the list lasts only until the page closes. "Hapus semua" empties it.
 *   - Volume is remembered in localStorage (wrapped in try/catch).
 */
const ZMusic = (() => {
  'use strict';
  const DB = 'zsroom-musik', STORE = 'lagu', VKEY = 'zsroom.musik.volume';
  const EXT = { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg; codecs=opus',
    m4a: 'audio/mp4', aac: 'audio/aac', flac: 'audio/flac', weba: 'audio/webm', webm: 'audio/webm' };
  const audio = new Audio(); audio.preload = 'metadata';
  let tracks = [], idx = -1, url = '', db = null, storage = 'checking', ready = null, dragging = false;
  const subs = new Set();

  // ------------------------------------------------------------ helpers
  const fmt = s => { if (!isFinite(s) || s < 0) return '–:––'; s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const ext = n => (String(n).split('.').pop() || '').toLowerCase();
  const typeOf = f => (f.type && f.type.startsWith('audio/') ? f.type : EXT[ext(f.name)] || f.type || '');
  const canPlay = t => !!t && audio.canPlayType(t) !== '';
  const label = n => String(n).replace(/\.[a-z0-9]{2,5}$/i, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const ICON = {
    play: 'M8 5v14l11-7z', pause: 'M7 5h4v14H7zM13 5h4v14h-4z', prev: 'M6 5h2v14H6zM20 5v14L9 12z', next: 'M16 5h2v14h-2zM4 5v14l11-7z',
    vol: 'M4 9h4l5-4v14l-5-4H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12', mute: 'M4 9h4l5-4v14l-5-4H4zM16 9l5 6M21 9l-5 6',
    del: 'M6 6l12 12M18 6L6 18', add: 'M12 5v14M5 12h14', note: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  };
  const svg = (n, fill) => '<svg viewBox="0 0 24 24" aria-hidden="true" class="' + (fill ? 'f' : 's') + '"><path d="' + ICON[n] + '"/></svg>';

  // ------------------------------------------------------------ storage (IndexedDB, optional)
  function openDB() {
    return new Promise(res => {
      let done = false; const fin = v => { if (!done) { done = true; res(v); } };
      try {
        if (!('indexedDB' in window) || !indexedDB) return fin(null);
        const rq = indexedDB.open(DB, 1);
        rq.onupgradeneeded = () => { const d = rq.result; if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'id' }); };
        rq.onsuccess = () => fin(rq.result); rq.onerror = () => fin(null); rq.onblocked = () => fin(null);
        setTimeout(() => fin(null), 4000);
      } catch (e) { fin(null); }
    });
  }
  function tx(mode, fn) {
    return new Promise(res => {
      if (!db) return res(false);
      try { const t = db.transaction(STORE, mode), s = t.objectStore(STORE), r = fn(s); t.oncomplete = () => res(r && 'result' in r ? r.result : true); t.onerror = t.onabort = () => res(false); }
      catch (e) { res(false); }
    });
  }
  function init() {
    if (ready) return ready;
    ready = openDB().then(async d => {
      db = d; storage = d ? 'ok' : 'off';
      if (d) {
        const rows = await tx('readonly', s => s.getAll());
        if (Array.isArray(rows)) for (const r of rows.sort((a, b) => a.added - b.added))
          if (r.blob && !tracks.some(t => t.id === r.id)) tracks.push({ id: r.id, name: r.name, type: r.type, size: r.size, dur: r.dur, blob: r.blob, saved: true });
      }
      render(); emit();
    });
    return ready;
  }

  // ------------------------------------------------------------ import
  function probe(blob) {          // duration from metadata; null when the browser cannot decode it
    return new Promise(res => {
      const a = new Audio(), u = URL.createObjectURL(blob); let done = false;
      const fin = v => { if (done) return; done = true; a.removeAttribute('src'); a.load(); URL.revokeObjectURL(u); res(v); };
      a.preload = 'metadata'; a.onloadedmetadata = () => fin(isFinite(a.duration) ? a.duration : 0); a.onerror = () => fin(null);
      setTimeout(() => fin(0), 8000); a.src = u;
    });
  }
  async function add(files) {
    await init();
    const bad = [], dup = [], unsaved = []; let n = 0;
    for (const f of files) {
      const type = typeOf(f);
      if (!canPlay(type)) { bad.push(f.name); continue; }
      if (tracks.some(t => t.name === f.name && t.size === f.size)) { dup.push(f.name); continue; }
      const dur = await probe(f);
      if (dur === null) { bad.push(f.name); continue; }
      const t = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name: f.name, type, size: f.size, dur, blob: f, saved: false };
      tracks.push(t); n++;
      if (storage === 'ok') {
        t.saved = !!(await tx('readwrite', s => s.put({ id: t.id, name: t.name, type, size: t.size, dur, blob: f, added: Date.now() })));
        if (!t.saved) unsaved.push(f.name);
      }
      render();
    }
    const msg = [];
    if (n) msg.push(n + ' lagu ditambahkan.');
    if (bad.length) msg.push('Tidak bisa diputar di browser ini: ' + bad.join(', ') + '.');
    if (dup.length) msg.push('Sudah ada: ' + dup.join(', ') + '.');
    if (unsaved.length) msg.push('Tidak tersimpan (penyimpanan penuh?): ' + unsaved.join(', ') + '. Lagu itu hilang saat halaman ditutup.');
    note(msg.join(' ')); render(); emit();
  }

  // ------------------------------------------------------------ playback
  function release() { if (url) { URL.revokeObjectURL(url); url = ''; } }
  function load(i) {
    if (i === idx && url) return;
    audio.pause(); release();
    idx = i; url = URL.createObjectURL(tracks[i].blob); audio.src = url;
  }
  function play() {
    if (!tracks.length) return;
    if (idx < 0 || !url) load(Math.max(0, idx));
    const p = audio.play();
    if (p && p.catch) p.catch(e => { if (e && e.name !== 'AbortError') note('Lagu ini tidak bisa diputar: ' + tracks[idx].name + '.'); });
  }
  function pause() { audio.pause(); }
  function toggle() { audio.paused || !url ? play() : pause(); }
  function select(i, andPlay = true) { if (!tracks[i]) return; load(i); render(); emit(); if (andPlay) play(); }
  function next() { if (!tracks.length) return; select((idx + 1) % tracks.length, true); }
  function prev() {
    if (!tracks.length) return;
    if (audio.currentTime > 3 && url) { audio.currentTime = 0; return; }
    select((idx - 1 + tracks.length) % tracks.length, true);
  }
  // stop: pause and free the source (used when the window or the PC is closed)
  function stop() {
    audio.pause();
    if (url) { audio.removeAttribute('src'); audio.load(); release(); }
    render(); emit();
  }
  async function remove(i) {
    const t = tracks[i]; if (!t) return;
    if (i === idx) { stop(); idx = -1; } else if (i < idx) idx--;
    tracks.splice(i, 1);
    if (t.saved) await tx('readwrite', s => s.delete(t.id));
    note('Dihapus: ' + label(t.name) + '.'); render(); emit();
  }
  async function clearAll() {
    stop(); idx = -1; tracks = [];
    if (storage === 'ok') await tx('readwrite', s => s.clear());
    note('Daftar putar dikosongkan.'); render(); emit();
  }
  audio.addEventListener('ended', () => { if (idx < tracks.length - 1) select(idx + 1, true); else { audio.currentTime = 0; render(); emit(); } });
  for (const ev of ['play', 'pause', 'loadedmetadata', 'durationchange']) audio.addEventListener(ev, () => { render(); emit(); });
  audio.addEventListener('timeupdate', () => time());
  audio.addEventListener('error', () => { if (url && idx >= 0) note('Lagu ini tidak bisa diputar: ' + tracks[idx].name + '.'); });
  addEventListener('pagehide', () => { audio.pause(); release(); });

  // volume (remembered)
  const v0 = parseFloat(ls(VKEY)); audio.volume = isFinite(v0) ? Math.min(1, Math.max(0, v0)) : .8;

  // ------------------------------------------------------------ UI
  let ui = null;
  function build() {
    const el = document.createElement('div'); el.className = 'zmu';
    el.innerHTML =
      '<div class="zmuNow"><div class="zmuArt" aria-hidden="true">' + svg('note') + '</div><div class="zmuMeta"><b class="zmuTitle"></b><span class="zmuSub"></span></div></div>' +
      '<div class="zmuSeekRow"><span class="zmuCur">0:00</span><input class="zmuSeek" type="range" min="0" max="1000" step="1" value="0" aria-label="Posisi lagu"><span class="zmuDur">–:––</span></div>' +
      '<div class="zmuCtl"><button type="button" class="zmuB" data-a="prev" aria-label="Lagu sebelumnya">' + svg('prev', 1) + '</button>' +
      '<button type="button" class="zmuB main" data-a="play" aria-label="Putar">' + svg('play', 1) + '</button>' +
      '<button type="button" class="zmuB" data-a="next" aria-label="Lagu berikutnya">' + svg('next', 1) + '</button>' +
      '<span class="zmuVol"><button type="button" class="zmuB" data-a="mute" aria-label="Bisukan">' + svg('vol') + '</button>' +
      '<input class="zmuVolR" type="range" min="0" max="100" step="1" aria-label="Volume"></span></div>' +
      '<div class="zmuList" role="list" aria-label="Daftar putar"></div>' +
      '<div class="zmuEmpty"><p><b>Belum ada lagu.</b></p><p>Tambahkan file musik milikmu dari perangkat ini (MP3, WAV, OGG). Tidak ada yang diunduh atau diunggah.</p></div>' +
      '<div class="zmuFoot"><label class="zmuAdd" role="button" tabindex="0">' + svg('add') + '<span>Tambah lagu</span><input type="file" accept="audio/*,.mp3,.wav,.ogg,.oga,.opus,.m4a,.aac,.flac" multiple></label>' +
      '<button type="button" class="zmuClear" data-a="clear">Hapus semua</button></div>' +
      '<p class="zmuNote" role="status" aria-live="polite"></p><p class="zmuStore"></p>';
    const q = s => el.querySelector(s);
    const u = { el, title: q('.zmuTitle'), sub: q('.zmuSub'), cur: q('.zmuCur'), dur: q('.zmuDur'), seek: q('.zmuSeek'), list: q('.zmuList'), empty: q('.zmuEmpty'),
      play: q('[data-a=play]'), mute: q('[data-a=mute]'), vol: q('.zmuVolR'), note: q('.zmuNote'), store: q('.zmuStore'), file: q('input[type=file]'), add: q('.zmuAdd'), clear: q('.zmuClear') };
    q('[data-a=prev]').onclick = prev; q('[data-a=next]').onclick = next; u.play.onclick = toggle;
    u.mute.onclick = () => { audio.muted = !audio.muted; render(); };
    u.vol.oninput = () => { audio.volume = u.vol.value / 100; if (audio.muted && audio.volume > 0) audio.muted = false; ls(VKEY, String(audio.volume)); render(); };
    u.seek.oninput = () => { dragging = true; const d = audio.duration; u.cur.textContent = fmt(isFinite(d) ? u.seek.value / 1000 * d : 0); };
    u.seek.onchange = () => { dragging = false; const d = audio.duration; if (url && isFinite(d)) audio.currentTime = u.seek.value / 1000 * d; time(); };
    u.file.onchange = () => { const fs = [...u.file.files]; u.file.value = ''; if (fs.length) add(fs); };
    u.add.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); u.file.click(); } };
    u.clear.onclick = () => { if (confirm('Hapus semua lagu dari daftar putar' + (storage === 'ok' ? ' dan dari penyimpanan browser ini' : '') + '?')) clearAll(); };
    u.list.onclick = e => {
      const row = e.target.closest('[data-i]'); if (!row) return;
      const i = +row.dataset.i;
      if (e.target.closest('[data-a=del]')) remove(i);
      else if (i === idx && url) toggle(); else select(i, true);
    };
    return u;
  }
  function time() {
    if (!ui) return;
    const d = audio.duration, t = audio.currentTime;
    if (!dragging) { ui.seek.value = url && isFinite(d) && d > 0 ? Math.round(t / d * 1000) : 0; ui.cur.textContent = fmt(url ? t : 0); }
    ui.seek.style.setProperty('--p', (ui.seek.value / 10) + '%');
  }
  function render() {
    if (!ui) return;
    const has = tracks.length > 0, t = tracks[idx], playing = !audio.paused && !!url;
    ui.el.classList.toggle('isEmpty', !has); ui.el.classList.toggle('playing', playing);
    ui.title.textContent = t ? label(t.name) : has ? 'Pilih lagu' : 'Belum ada lagu';
    ui.sub.textContent = t ? (idx + 1) + ' dari ' + tracks.length + (playing ? ' · diputar' : url ? ' · dijeda' : '') : has ? tracks.length + ' lagu' : '';
    const d = url && isFinite(audio.duration) ? audio.duration : t ? t.dur : NaN;
    ui.dur.textContent = fmt(d);
    ui.play.innerHTML = svg(playing ? 'pause' : 'play', 1); ui.play.setAttribute('aria-label', playing ? 'Jeda' : 'Putar');
    for (const b of ui.el.querySelectorAll('.zmuCtl .zmuB:not([data-a=mute])')) b.disabled = !has;
    ui.seek.disabled = !url;
    ui.mute.innerHTML = svg(audio.muted || audio.volume === 0 ? 'mute' : 'vol'); ui.mute.setAttribute('aria-label', audio.muted ? 'Nyalakan suara' : 'Bisukan');
    ui.vol.value = Math.round((audio.muted ? 0 : audio.volume) * 100); ui.vol.style.setProperty('--p', ui.vol.value + '%');
    ui.clear.hidden = !has;
    ui.list.innerHTML = tracks.map((x, i) => '<div class="zmuRow' + (i === idx ? ' cur' : '') + '" role="listitem" data-i="' + i + '">' +
      '<button type="button" class="zmuPick" aria-current="' + (i === idx) + '"><span class="n">' + (i === idx && playing ? '♪' : i + 1) + '</span>' +
      '<span class="t">' + esc(label(x.name)) + '</span><span class="d">' + fmt(x.dur) + '</span></button>' +
      '<button type="button" class="zmuDel" data-a="del" aria-label="Hapus ' + esc(label(x.name)) + '">' + svg('del') + '</button></div>').join('');
    ui.store.textContent = storage === 'ok' ? 'Lagu disimpan hanya di browser ini (IndexedDB), tidak diunggah ke mana pun.' :
      storage === 'off' ? 'Penyimpanan browser tidak tersedia: daftar putar hilang saat halaman ditutup.' : '';
    time();
  }
  let noteT = 0;
  function note(m) { if (!ui) return; ui.note.textContent = m || ''; clearTimeout(noteT); if (m) noteT = setTimeout(() => { if (ui) ui.note.textContent = ''; }, 7000); }
  function mount(container) { if (!ui) ui = build(); container.append(ui.el); render(); init(); return ui.el; }

  // ------------------------------------------------------------ state for the PC chrome
  const snap = () => ({ playing: !audio.paused && !!url, title: tracks[idx] ? label(tracks[idx].name) : '', idx, count: tracks.length, loaded: !!url });
  function emit() { const s = snap(); subs.forEach(f => { try { f(s); } catch (e) {} }); }
  function on(f) { subs.add(f); return () => subs.delete(f); }

  return { mount, stop, toggle, play, pause, next, prev, select, remove, clearAll, add, on, init, audio,
    get state() { return snap(); }, get storage() { return storage; }, get tracks() { return tracks.map(t => ({ name: t.name, dur: t.dur, saved: t.saved })); } };
})();
