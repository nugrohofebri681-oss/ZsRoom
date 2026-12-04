/* ZILA-PC skin (S7 artwork by Codex, PR #78): wallpaper, boot screen, six app icons,
 * 9-slice app windows with minimise/close, cursors.
 *
 * Functions are NOT rewritten: the original .zapp buttons from index.html (each with its own
 * onclick: openZApp(...), ZAlbum.open('pc'), the DO_NOT_OPEN toast) are moved, unchanged, into
 * the app windows by category. The letter viewer (#zviewer / iframe) is untouched.
 *   Surat   -> the nine letter buttons          Game  -> SAYANG OS, GAME CENTER
 *   Galeri  -> FOTO KITA (ZAlbum, opens direct)  Catatan -> DO_NOT_OPEN.txt
 *   Fokus   -> the existing desk "Fokus bentar" (closes the PC, opens ZDesk focus)
 *   Musik   -> ZMusic (kamar/zmusic.js): plays audio files the player imports from their own device.
 *              Minimise keeps it playing with a play/pause control in the status bar; closing the
 *              Musik window or the PC stops it and frees the audio source.
 * The wallpaper is a computer wallpaper (tropical scenery), not the bedroom window view.
 *
 * Rollback: ?pc=og keeps the old ZILA-PC exactly as before (this file does nothing).
 * Goal toasts (room.js #zrToast) are shown in the PC status bar while the PC is open, so on phones
 * they never cover the PC controls (the toast sits over the PC top bar otherwise).
 * Runtime art: assets/kamar/zila-pc/ (copies of art/submissions/bedroom-v2-s7/assets; masters
 * stay in art/submissions/bedroom-v2-s7/source). Loaded after room.js, aktivitas.js, album.js.
 */
const ZPC = (() => {
  'use strict';
  const root = document.getElementById('zilaLaptop');
  if (!root || new URLSearchParams(location.search).get('pc') === 'og') return { skinned: false };
  const ART = 'assets/kamar/zila-pc/';
  const desk = root.querySelector('.zdesk'), icons = root.querySelector('.zicons'), status = root.querySelector('.zstatus');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('zpc');
  // the close button keeps its onclick; the S7 close sprite replaces the "✕" glyph, so the text is just the word
  const closeBtn = root.querySelector('.zclose'); if (closeBtn) { closeBtn.textContent = 'Tutup'; closeBtn.setAttribute('aria-label', 'Tutup ZILA-PC'); }

  // ------------------------------------------------------------ sort the original buttons
  const apps = [...icons.querySelectorAll('.zapp')];
  const on = b => b.getAttribute('onclick') || '';
  const group = { surat: [], game: [], catatan: [] };
  let gallery = null;
  for (const b of apps) {
    if (b.id === 'zAlbumApp') gallery = b;
    else if (/SAYANG OS/.test(on(b))) group.game.push(b);
    else if (/zLaptopToast/.test(on(b))) group.catatan.push(b);
    else group.surat.push(b);
  }
  const APPS = [
    { id: 'surat', label: 'Surat', title: 'Surat', sub: n => n + ' surat' },
    { id: 'game', label: 'Game', title: 'Game', sub: () => 'SAYANG OS' },
    { id: 'galeri', label: 'Galeri', title: 'Foto Kita', direct: () => gallery && gallery.click() },
    { id: 'catatan', label: 'Catatan', title: 'Catatan', sub: n => n + ' file' },
    { id: 'musik', label: 'Musik', title: 'Musik', music: true },
    { id: 'fokus', label: 'Fokus', title: 'Fokus bentar', direct: focus },
  ];

  // ------------------------------------------------------------ desktop icons
  const grid = document.createElement('div'); grid.className = 'zpcIcons'; grid.setAttribute('role', 'list');
  for (const a of APPS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'zpcIcon'; b.dataset.app = a.id; b.setAttribute('role', 'listitem');
    b.innerHTML = `<img src="${ART}icon-${a.id}.png" alt="" draggable="false"><span>${a.label}</span>`;
    if (a.temp) b.dataset.temp = '1';
    b.onclick = () => (a.direct ? a.direct() : openWin(a));
    grid.append(b);
  }
  icons.style.display = 'none'; icons.after(grid);   // inline: .zicons sets display:grid, which beats [hidden]

  // ------------------------------------------------------------ app windows (one at a time)
  const win = document.createElement('section'); win.className = 'zpcWin'; win.hidden = true; win.setAttribute('role', 'dialog');
  win.innerHTML = '<header><b class="zpcWinTitle"></b><button type="button" class="zpcBtn" data-k="min" aria-label="Kecilkan"><img src="' + ART + 'button-minimize.png" alt=""></button>' +
    '<button type="button" class="zpcBtn" data-k="close" aria-label="Tutup"><img src="' + ART + 'button-close.png" alt=""></button></header><div class="zpcBody"></div>';
  const body = win.querySelector('.zpcBody'), title = win.querySelector('.zpcWinTitle');
  win.setAttribute('aria-label', 'Jendela aplikasi');
  desk.append(win);
  // parking for the original buttons while their window is closed (kept in the DOM, hidden)
  const park = document.createElement('div'); park.hidden = true; park.className = 'zpcPark'; desk.append(park);
  for (const k of Object.keys(group)) for (const b of group[k]) { b.classList.add('zpcItem'); park.append(b); }

  const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'zpcChip'; chip.hidden = true;
  chip.onclick = () => restore();
  status.insertBefore(chip, status.lastElementChild);

  let cur = null;
  function openWin(a) {
    park.append(...body.querySelectorAll('.zpcItem'));       // return the previous window's buttons
    body.replaceChildren();
    if (a.music && typeof ZMusic !== 'undefined') ZMusic.mount(body);
    else if (a.music) body.innerHTML = '<p class="zpcNote">Pemutar musik tidak termuat.</p>';
    else {
      const list = document.createElement('div'); list.className = 'zpcList'; list.append(...group[a.id]); body.append(list);
    }
    title.textContent = a.title; win.dataset.app = a.id; cur = a;
    win.hidden = false; chip.hidden = true; win.classList.remove('min'); syncMusic();
    (body.querySelector('button') || win.querySelector('[data-k=close]')).focus({ preventScroll: true });
  }
  // closing the Musik window stops the music; switching to another app or minimising keeps it playing
  function closeWin() {
    if (cur && cur.music && typeof ZMusic !== 'undefined') ZMusic.stop();
    park.append(...body.querySelectorAll('.zpcItem')); body.replaceChildren(); win.hidden = true; chip.hidden = true; cur = null; syncMusic();
  }
  function minimise() { if (!cur) return; win.hidden = true; chip.hidden = false; chip.innerHTML = `<img src="${ART}icon-${cur.id}.png" alt="">${cur.label}`; chip.setAttribute('aria-label', 'Buka lagi ' + cur.label); syncMusic(); }
  function restore() { if (!cur) return; win.hidden = false; chip.hidden = true; syncMusic(); }

  // music control in the status bar while the player is not on screen (minimised, or another app open)
  const mini = document.createElement('span'); mini.className = 'zpcMusic'; mini.hidden = true;
  mini.innerHTML = '<button type="button" class="zpcMusicPlay" aria-label="Putar"></button><button type="button" class="zpcMusicName" aria-label="Buka Musik"></button>';
  const miniPlay = mini.firstElementChild, miniName = mini.lastElementChild;
  miniPlay.onclick = () => ZMusic.toggle();
  miniName.onclick = () => { if (cur && cur.music) restore(); else openWin(APPS.find(a => a.music)); };
  status.insertBefore(mini, status.lastElementChild);
  function syncMusic(s) {
    if (typeof ZMusic === 'undefined') return;
    s = s || ZMusic.state;
    const visible = !win.hidden && cur && cur.music;
    mini.hidden = visible || !s.loaded;
    miniPlay.textContent = s.playing ? '❚❚' : '▶'; miniPlay.setAttribute('aria-label', s.playing ? 'Jeda musik' : 'Putar musik');
    miniName.textContent = '♪ ' + s.title; miniName.setAttribute('aria-label', 'Buka Musik: ' + s.title);
  }
  if (typeof ZMusic !== 'undefined') ZMusic.on(syncMusic);
  win.querySelector('[data-k=min]').onclick = minimise;
  win.querySelector('[data-k=close]').onclick = closeWin;

  function focus() {
    closeLaptop();
    if (typeof ZDesk !== 'undefined') { ZDesk.open(); ZDesk.focus(); }
  }

  // ------------------------------------------------------------ wallpaper, boot
  const wall = root.querySelector('.zwall');
  const night = () => { try { return ZR.partOfDay() === 'malam'; } catch (e) { const h = new Date().getHours(); return h >= 18 || h < 4; } };
  function paintWall() { const n = night(); wall.style.backgroundImage = `url(${ART}wallpaper-${n ? 'night' : 'day'}.webp)`; root.dataset.tod = n ? 'night' : 'day'; }
  const boot = document.createElement('div'); boot.className = 'zpcBoot'; boot.hidden = true;
  boot.innerHTML = `<img src="${ART}boot.webp" alt="ZILA-PC sedang menyala">`;
  boot.onclick = () => { boot.hidden = true; };
  desk.append(boot);
  let bootT = 0;
  const prevOpen = openLaptop;
  openLaptop = function () {
    const r = prevOpen.apply(this, arguments);
    paintWall(); closeWin(); document.body.classList.add('zpc-on'); mirrorToast();
    if (!reduced.matches) { boot.hidden = false; clearTimeout(bootT); bootT = setTimeout(() => { boot.hidden = true; }, 900); }
    return r;
  };
  const prevClose = closeLaptop;
  // closing the PC always stops the music (nothing keeps playing without a control on screen)
  closeLaptop = function () {
    closeWin(); if (typeof ZMusic !== 'undefined') ZMusic.stop();
    boot.hidden = true; document.body.classList.remove('zpc-on'); return prevClose.apply(this, arguments);
  };

  // goal toasts while the PC is open: shown in the status bar instead of over the PC top bar
  const zt = document.getElementById('zrToast'), msg = status.firstElementChild, msg0 = msg ? msg.innerHTML : '';
  let msgT = 0;
  function mirrorToast() {
    if (!zt || !msg || !root.classList.contains('on') || !zt.classList.contains('on')) return;
    msg.innerHTML = zt.innerHTML; msg.classList.add('zpcMsg');
    clearTimeout(msgT); msgT = setTimeout(() => { msg.innerHTML = msg0; msg.classList.remove('zpcMsg'); }, 2600);
  }
  if (zt) new MutationObserver(mirrorToast).observe(zt, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !root.classList.contains('on')) return;
    if (document.getElementById('zviewer').classList.contains('on')) return;   // the letter viewer has its own back
    if (!win.hidden) { closeWin(); e.stopPropagation(); }
  }, true);
  paintWall();
  // preload the runtime art so the first open does not flash
  for (const f of ['wallpaper-day.webp', 'wallpaper-night.webp', 'boot.webp']) { const i = new Image(); i.src = ART + f; }

  return { skinned: true, mini, openWin: id => openWin(APPS.find(a => a.id === id)), closeWin, minimise, restore, get current() { return cur && cur.id; }, groups: group };
})();
