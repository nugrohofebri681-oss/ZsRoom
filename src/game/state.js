/* Game state, save/load (versioned, autosave), settings. */
(function () {
  'use strict';
  const SAVE_KEY = 'zsroom.remaster.save.v1';
  const SET_KEY = 'zsroom.remaster.settings.v1';
  const SAVE_VERSION = 1;

  function fresh() {
    return {
      v: SAVE_VERSION, created: Date.now(),
      day: 1, minutes: 6 * 60 + 30,               // 06:30, as painted in the original HUD mockup
      stats: { love: 100, energy: 80, mood: 75 }, // values painted in the original HUD mockup
      xp: 0, level: 1, money: 50000,
      inv: { twin: 0, ochoco: 0, original: 0, bakpao: 0 },
      scene: 'bedroom', player: null,
      flags: {}, counters: {},
      quests: {}, daily: null,
      oyen: { fedDay: 0, pettedDay: 0, playedDay: 0, affection: 50 },
      mixue: { consumed: [], orders: 0 },
      dimsum: { done: 0, revenue: 0 },
      photos: []
    };
  }
  const S = { data: fresh() };

  S.newGame = function () {
    S.data = fresh();
    // migrate the owner's v9 dimsum progress if this browser still has it
    try { const o = JSON.parse(localStorage.getItem('zila-dimsum-v1')); if (o && Number.isInteger(o.done)) { S.data.dimsum.done = o.done; S.data.dimsum.revenue = o.revenue || 0; } } catch (e) {}
    ZR.emit('state:new');
  };
  S.hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
  S.save = function (reason) {
    try {
      const p = ZR.player;
      if (p && ZR.world && ZR.world.current) S.data.player = { x: Math.round(p.x), y: Math.round(p.y), dir: p.dir };
      S.data.saved = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(S.data));
      ZR.emit('state:saved', reason);
      return true;
    } catch (e) { console.warn('[ZR] save failed', e); return false; }
  };
  S.load = function () {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!raw || typeof raw !== 'object') return false;
      const base = fresh();
      // shallow-merge per section so newer fields always exist (forward compatible)
      for (const k of Object.keys(base)) if (raw[k] !== undefined) base[k] = (typeof base[k] === 'object' && base[k] && !Array.isArray(base[k])) ? Object.assign(base[k], raw[k]) : raw[k];
      S.data = base;
      return true;
    } catch (e) { console.warn('[ZR] corrupt save ignored', e); return false; }
  };
  S.wipe = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} };

  /* ---------- stat helpers */
  S.add = function (stat, n) {
    const st = S.data.stats;
    if (!(stat in st)) return;
    const before = st[stat];
    st[stat] = ZR.clamp(Math.round((st[stat] + n) * 10) / 10, 0, 100);
    if (Math.round(before) !== Math.round(st[stat])) ZR.emit('stats:change', stat);
  };
  S.addXp = function (n) {
    S.data.xp += n;
    const L = ZR.data.XP_LEVELS;
    let lv = 1; while (lv < L.length && S.data.xp >= L[lv]) lv++;
    if (lv > S.data.level) { S.data.level = lv; ZR.emit('level:up', lv); }
    ZR.emit('stats:change', 'xp');
  };
  S.xpRange = function () {
    const L = ZR.data.XP_LEVELS, lv = S.data.level;
    return { cur: S.data.xp - L[lv - 1], need: (L[lv] || L[L.length - 1] + 500) - L[lv - 1] };
  };
  S.addMoney = (n) => { S.data.money = Math.max(0, S.data.money + n); ZR.emit('stats:change', 'money'); };
  S.give = (id, n = 1) => { S.data.inv[id] = (S.data.inv[id] || 0) + n; ZR.emit('inv:change', id); };
  S.take = (id, n = 1) => { if ((S.data.inv[id] || 0) < n) return false; S.data.inv[id] -= n; ZR.emit('inv:change', id); return true; };
  S.count = (k, n = 1) => { S.data.counters[k] = (S.data.counters[k] || 0) + n; return S.data.counters[k]; };
  S.reward = function (r) {
    if (!r) return;
    if (r.xp) S.addXp(r.xp);
    ['love', 'energy', 'mood'].forEach((k) => r[k] && S.add(k, r[k]));
    if (r.money) S.addMoney(r.money);
    if (r.item) S.give(r.item);
  };

  /* ---------- settings (separate from save so they survive "new game") */
  const DEFAULT_SETTINGS = { master: 0.8, music: 0.45, sfx: 0.7, musicOn: true, textSpeed: 1, quality: 'auto', largeText: false,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, timeScale: 1, leftHanded: false, joySize: 1, zoom: 1, hints: true };
  S.settings = Object.assign({}, DEFAULT_SETTINGS);
  try { Object.assign(S.settings, JSON.parse(localStorage.getItem(SET_KEY)) || {}); } catch (e) {}
  S.saveSettings = () => { try { localStorage.setItem(SET_KEY, JSON.stringify(S.settings)); } catch (e) {} ZR.emit('settings:change'); };
  S.applySettings = function () {
    const s = S.settings, b = document.body;
    ['master', 'music', 'sfx'].forEach((k) => ZR.audio.setVolume(k, s[k]));
    b.classList.toggle('large-text', !!s.largeText);
    b.classList.toggle('reduced-motion', !!s.reducedMotion);
    b.classList.toggle('left-handed', !!s.leftHanded);
    document.documentElement.style.setProperty('--joy', s.joySize);
  };
  ZR.state = S;
})();
