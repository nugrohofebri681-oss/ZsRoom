/* ZAlbum — "Foto Kita": one album for every trip photo (issue #60).
 *
 *  - Registry: every photo the game can produce has a stable id
 *    (jogja-peluk, sabang-lucu, bromo-maroon-1, bali-sanur-0 ...). New maps call
 *    ZAlbum.register({...}) with their own ids; nothing else changes.
 *  - Store: zila-album-v1 = { v, items: { id: { first, last, n, via } }, seen: [id] }.
 *    Only ids + timestamps, never image data. The picture is rebuilt from the
 *    asset path in the registry, so earned photos can later be re-rendered with
 *    the canonical characters without losing progress.
 *  - Unlock: only a finished in-map camera event adds a photo.
 *      Jogja / Sabang: the photo booth (vCapture) -> tUnlock('Foto <pose> di <place>')
 *      Bromo: bromo.js pushes '<outfit>-<n>' to bData.photos
 *      Bali:  bali.html (same-origin iframe) writes bali-foto-v2[<loc>-<i>]
 *  - Migration: sync() reads those legacy saves (read-only, never rewritten) and
 *    adds what is missing. It is idempotent: running it again adds nothing.
 *    Jogja / Sabang older saves only kept `photo: true`; the pose is recovered
 *    from the together-unlock list, and only if that is missing the default
 *    booth pose (rangkul) is used and the entry is marked `assumed`.
 *
 * Both entry points open the same view: ZILA-PC "Foto Kita" and the desk's
 * "Lihat foto". Loaded after room.js and kamar/aktivitas.js.
 */
const ZAlbum = (() => {
  'use strict';
  const KEY = 'zila-album-v1';
  const PLACES = [
    { id: 'jogja', name: 'Jogja', when: 'Sore di Malioboro', how: 'Ambil foto bareng Febri di Jogja.' },
    { id: 'sabang', name: 'Sabang', when: 'Laut biru', how: 'Ambil foto di pantai Sabang.' },
    { id: 'bromo', name: 'Bromo', when: 'Subuh yang dingin', how: 'Foto di Bromo, sesuai baju yang dipilih.' },
    { id: 'bali', name: 'Bali', when: 'Sanur · Ubud · Uluwatu', how: 'Foto di tiga tempat di Bali.' },
  ];
  const DEFS = new Map();
  function register(def) {
    if (!def || !def.id || !def.place || !def.src) throw new Error('ZAlbum.register needs id, place, src');
    DEFS.set(def.id, { order: DEFS.size, thumb: 'assets/album/thumb-' + def.id + '.webp', ...def });
  }

  // ------------------------------------------------------------ registry
  const BOOTH = { rangkul: ['Rangkul', 'dekat kamu, senengnya beda'], peluk: ['Peluk', 'sini, aku peluk dulu'],
    cium: ['Kecup', 'satu kecup, satu kenangan'], lucu: ['Pose lucu', 'ketawanya bareng kamu'] };
  for (const place of ['jogja', 'sabang']) for (const [pose, [title, cap]] of Object.entries(BOOTH)) {
    register({ id: place + '-' + pose, place, pose, title, caption: cap, src: (place === 'jogja' ? 'assets/jogja/' : 'assets/sabang/') + 'foto-' + pose + '.webp' });
  }
  const BROMO = { maroon: ['Maroon sebelum subuh', ['Selimutin scarf', 'Lihat sunrise']], cocoa: ['Coklat hangat', ['Dua cangkir hangat', 'Kejar aku']],
    blue: ['Biru langit pagi', ['Peluk di samping jeep', 'Duo paling heboh']] };
  for (const [set, [outfit, poses]] of Object.entries(BROMO)) poses.forEach((t, i) => register({
    id: 'bromo-' + set + '-' + (i + 1), place: 'bromo', outfit: set, pose: String(i + 1), title: t, caption: outfit, src: 'assets/bromo/photo-' + set + '-' + (i + 1) + '.webp' }));
  const BALI = { sanur: [['Kejar anginnya', 'Benangnya di kamu, gulungannya di aku.'], ['Kerang kecil', 'Sini aku lihat kerangnya.']],
    ubud: [['Satu langkah lagi', 'Pelan-pelan, jembatannya kecil.'], ['Teduh berdua', 'Topinya cuma satu. Bagi teduhnya.']],
    uluwatu: [['Peluk di ujung senja', 'Anginnya kenceng, sini aku rangkul.'], ['Di bawah kamboja', 'Satu foto sebelum matahari pulang.']] };
  for (const [loc, list] of Object.entries(BALI)) list.forEach(([t, cap], i) => register({
    id: 'bali-' + loc + '-' + i, place: 'bali', spot: loc, pose: String(i), title: t, caption: cap, src: 'assets/bali/' + loc + '-' + (i + 1) + '.webp' }));

  // --------------------------------------------------------------- store
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  let store = read(KEY);
  if (!store || typeof store !== 'object' || !store.items) store = { v: 1, items: {}, seen: [] };
  if (!Array.isArray(store.seen)) store.seen = [];
  let saveFailed = false;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); saveFailed = false; }
    catch { saveFailed = true; }                       // full storage: keep playing, say so in the album
  }
  const listeners = new Set();
  function earn(id, via = 'foto', extra) {
    if (!DEFS.has(id)) return false;
    const now = Date.now(), it = store.items[id];
    if (it) {
      if (via === 'foto') { it.last = now; it.n = (it.n || 1) + 1; if (it.assumed && extra && extra.exact) delete it.assumed; save(); }
      return false;
    }
    store.items[id] = { first: now, last: now, n: 1, via, ...(extra && extra.assumed ? { assumed: true } : {}) };
    save();
    listeners.forEach(f => { try { f(id, via); } catch (e) { console.error(e); } });
    return true;
  }
  const has = id => !!store.items[id];
  const earned = () => [...DEFS.values()].filter(d => store.items[d.id]);

  // ------------------------------------------- legacy adapters (read-only)
  function sync() {
    let added = 0;
    const tog = read('zila-febri-together-v1');
    const unlocked = tog && Array.isArray(tog.unlocked) ? tog.unlocked : [];
    for (const place of ['jogja', 'sabang']) {
      for (const pose of Object.keys(BOOTH)) if (unlocked.includes('Foto ' + pose + ' di ' + place)) added += earn(place + '-' + pose, 'migrasi');
      const legacy = read(place === 'jogja' ? 'zila-jogja-v1' : 'zila-sabang-v1');
      const any = Object.keys(BOOTH).some(p => has(place + '-' + p));
      if (legacy && legacy.photo === true && !any) added += earn(place + '-rangkul', 'migrasi', { assumed: true });
    }
    const bromo = read('zila-bromo-v1');
    if (bromo && Array.isArray(bromo.photos)) for (const id of bromo.photos) if (typeof id === 'string') added += earn('bromo-' + id, 'migrasi');
    const bali = read('bali-foto-v2');
    if (bali && typeof bali === 'object') for (const [k, v] of Object.entries(bali)) if (v === true) added += earn('bali-' + k, 'migrasi');
    return added;
  }

  // ------------------------------------------------ live camera hooks
  // Jogja / Sabang booth: tUnlock('Foto <pose> di <place>') runs once the countdown finished.
  if (typeof tUnlock === 'function') {
    const prev = tUnlock;
    tUnlock = function (key) {
      const r = prev.apply(this, arguments);
      const m = /^Foto (\w+) di (jogja|sabang)$/.exec(key || '');
      if (m) earn(m[2] + '-' + m[1], 'foto', { exact: true });
      return r;
    };
  }
  // Bromo: the photo id is pushed to bData.photos right before bMark('photo').
  if (typeof bMark === 'function') {
    const prev = bMark;
    bMark = function (k) {
      const r = prev.apply(this, arguments);
      if (k === 'photo') {
        const shot = typeof B === 'object' && B.photo ? B.photo.set + '-' + B.photo.pose : null;
        if (shot) earn('bromo-' + shot, 'foto');
        sync();                                      // anything else Bromo saved
      }
      return r;
    };
  }
  // Bali runs in a same-origin iframe: its localStorage write reaches this window as a storage event.
  addEventListener('storage', e => {
    if (e.key !== 'bali-foto-v2' || !e.newValue) return;
    try {
      const before = JSON.parse(e.oldValue || '{}') || {};
      for (const [k, v] of Object.entries(JSON.parse(e.newValue))) if (v === true && before[k] !== true) earn('bali-' + k, 'foto');
    } catch { }
  });

  // ------------------------------------------------------------------ UI
  const shell = document.getElementById('shell') || document.body;
  shell.insertAdjacentHTML('beforeend',
    '<section id="zaAlbum" role="dialog" aria-modal="true" aria-labelledby="zaTitle" hidden><div class="zaCard">' +
    '<header class="zaHead"><div class="txt"><div class="zuKicker" id="zaKicker">ZILA-PC · Galeri</div><div class="zuTitle" id="zaTitle">Foto Kita</div></div>' +
    '<span class="zaCount" id="zaCount"></span><button class="zuClose" id="zaClose" aria-label="Tutup album">' + ZUI.icon('close') + '</button></header>' +
    '<div class="zaBody" id="zaBody"></div></div></section>');
  const $ = id => document.getElementById(id);
  const root = $('zaAlbum');
  const face = ZUI.portrait({ expr: 'senang', size: '' });
  root.querySelector('.zaHead').prepend(face);
  let ctx = null;                 // { from, began, onClose }
  let viewing = null;             // id shown large

  const fmt = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  function open(from = 'room', onClose) {
    sync();
    const began = !(typeof vBusy === 'function' && vBusy());
    if (began) vBegin('album');
    ctx = { from, began, onClose };
    $('zaKicker').textContent = from === 'pc' ? 'ZILA-PC · Galeri' : from === 'desk' ? 'Meja belajar · Album' : 'Album';
    root.hidden = false;
    viewing = null; renderGrid();
    $('zaClose').focus({ preventScroll: true });
    return true;
  }
  function close() {
    if (root.hidden) return;
    if (viewing) { viewing = null; renderGrid(); return; }       // back from a photo first
    root.hidden = true;
    const c = ctx; ctx = null;
    if (c && c.began) vEnd();
    if (c && c.onClose) c.onClose();
  }
  $('zaClose').onclick = () => close();
  root.addEventListener('pointerdown', e => { if (e.target === root) close(); });
  addEventListener('keydown', e => {
    if (root.hidden) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (viewing && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) { e.preventDefault(); step(e.code === 'ArrowRight' ? 1 : -1); return; }
    if (['KeyE', 'Space'].includes(e.code) && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  function renderGrid() {
    const got = earned(), total = DEFS.size;
    $('zaTitle').textContent = 'Foto Kita';
    $('zaCount').textContent = got.length + ' / ' + total;
    ZUI.setPortrait(face, { expr: got.length ? 'senang' : 'netral' });
    const body = $('zaBody'); body.replaceChildren(); body.className = 'zaBody';
    if (saveFailed) body.insertAdjacentHTML('beforeend', '<p class="zaWarn">Penyimpanan browser penuh. Foto tetap terlihat sekarang, tapi mungkin tidak tersimpan setelah reload.</p>');
    if (!got.length) {
      body.insertAdjacentHTML('beforeend', '<div class="zaEmpty"><div class="zaEmptyArt" aria-hidden="true"><span></span><span></span><span></span></div>' +
        '<h3>Belum ada foto</h3><p>Album ini terisi sendiri tiap kali Zila foto bareng Febri di perjalanan. Coba mulai dari Jogja atau Sabang.</p></div>');
    }
    for (const pl of PLACES) {
      const defs = [...DEFS.values()].filter(d => d.place === pl.id);
      const n = defs.filter(d => has(d.id)).length;
      const sec = document.createElement('section'); sec.className = 'zaPlace' + (n ? '' : ' locked');
      sec.innerHTML = '<header><h4></h4><small></small><b></b></header><div class="zaGrid"></div>';
      sec.querySelector('h4').textContent = pl.name;
      sec.querySelector('small').textContent = n ? pl.when : pl.how;
      sec.querySelector('b').textContent = n + '/' + defs.length;
      const grid = sec.querySelector('.zaGrid');
      for (const d of defs) {
        const b = document.createElement('button'); b.type = 'button';
        if (has(d.id)) {
          const fresh = !store.seen.includes(d.id);
          b.className = 'zaTile' + (fresh ? ' fresh' : '');
          b.dataset.photo = d.id;
          b.setAttribute('aria-label', pl.name + ': ' + d.title + (fresh ? ' (baru)' : ''));
          b.innerHTML = '<img loading="lazy" decoding="async" alt=""><span></span>';
          b.querySelector('img').src = d.thumb;
          b.querySelector('img').onerror = function () { this.onerror = null; this.src = d.src; };
          b.querySelector('span').textContent = d.title;
          b.onclick = () => show(d.id);
        } else {
          b.className = 'zaTile lock'; b.disabled = true;
          b.setAttribute('aria-label', pl.name + ': belum diambil');
          b.innerHTML = '<i aria-hidden="true">' + ZUI.icon('photo') + '</i><span>Belum diambil</span>';
        }
        grid.append(b);
      }
      body.append(sec);
    }
  }
  function show(id) {
    const d = DEFS.get(id), it = store.items[id]; if (!d || !it) return;
    viewing = id;
    if (!store.seen.includes(id)) { store.seen.push(id); save(); }
    const pl = PLACES.find(p => p.id === d.place);
    const list = earned(), i = list.findIndex(x => x.id === id);
    $('zaTitle').textContent = pl.name + ' · ' + d.title;
    ZUI.setPortrait(face, { expr: d.pose === 'cium' || d.pose === 'peluk' ? 'malu' : 'senang' });
    const body = $('zaBody'); body.replaceChildren(); body.className = 'zaBody viewing';
    body.innerHTML = '<figure class="zaPolaroid"><img alt=""><figcaption><b></b><span></span><small></small></figcaption></figure>' +
      '<div class="zaNav"><button type="button" class="zuAct" data-nav="-1">' + ZUI.icon('back') + '<span>Sebelumnya</span></button>' +
      '<span class="zaPos"></span><button type="button" class="zuAct" data-nav="1"><span>Berikutnya</span>' + ZUI.icon('next') + '</button>' +
      '<button type="button" class="zuAct ghost zaBack">' + ZUI.icon('back') + '<span>Semua foto</span></button></div>';
    const img = body.querySelector('img');
    img.src = d.src; img.alt = 'Foto ' + pl.name + ': ' + d.title;
    body.querySelector('b').textContent = pl.name + ' · ' + d.title;
    body.querySelector('figcaption span').textContent = d.caption;
    body.querySelector('small').textContent = it.via === 'migrasi' ? 'dari progres lama' + (it.assumed ? ' · pose bawaan' : '') : 'diambil ' + fmt(it.first) + (it.n > 1 ? ' · ' + it.n + '× difoto' : '');
    body.querySelector('.zaPos').textContent = (i + 1) + ' / ' + list.length;
    body.querySelectorAll('[data-nav]').forEach(b => { b.disabled = list.length < 2; b.onclick = () => step(+b.dataset.nav); });
    body.querySelector('.zaBack').onclick = () => { viewing = null; renderGrid(); };
    body.querySelector('[data-nav="1"]').focus({ preventScroll: true });
  }
  function step(dir) {
    const list = earned(); if (!viewing || list.length < 2) return;
    const i = list.findIndex(x => x.id === viewing);
    show(list[(i + dir + list.length) % list.length].id);
  }

  // a small toast in the room when a trip photo lands in the album
  listeners.add((id, via) => {
    if (via !== 'foto') return;
    const t = document.getElementById('zrToast'); if (!t) return;
    const d = DEFS.get(id), pl = PLACES.find(p => p.id === d.place);
    t.innerHTML = '♡ Foto baru di album · <b></b>'; t.querySelector('b').textContent = pl.name + ' · ' + d.title;
    t.classList.add('on'); clearTimeout(t._za); t._za = setTimeout(() => t.classList.remove('on'), 2800);
  });

  sync();                                     // migrate existing progress on load
  return {
    register, earn, sync, open, close, has,
    get count() { return earned().length; }, get total() { return DEFS.size; },
    get unseen() { return earned().filter(d => !store.seen.includes(d.id)).length; },
    defs: () => [...DEFS.values()], places: () => PLACES.slice(), state: () => JSON.parse(JSON.stringify(store)),
    onEarn: f => listeners.add(f), get isOpen() { return !root.hidden; },
  };
})();
