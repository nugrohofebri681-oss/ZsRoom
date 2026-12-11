/* ZSuara — small modular sound effects (P1.4 K). Quiet, short, never on top of each other.
 *
 *   ZSuara.main(id, {gain, rate})   play one effect     ZSuara.volume = 0..1 (saved)   ZSuara.bisu = true|false (saved)
 *   ZSuara.daftar(id, synth)         add a synthesized effect: synth(ctx, out, t0, opts)
 *   ZSuara.file(id, url)             add / replace an effect with a recorded file (decoded the first time it plays)
 *
 * Until recorded SFX exist the effects are synthesized (WebAudio, nothing to download): straw sip, glass down,
 * spoon, lick, unwrap, item into the bag, paper, keyboard, makeup puff, cat, furniture, soft ui tick.
 * One AudioContext, created on the first play (after a user gesture). The same effect cannot restart within
 * 60 ms, and at most 6 voices play at once, so a fast tapper cannot stack them into noise. The level is kept low
 * (peak ~0.08 before the volume) so it sits under the map ambience.
 */
const ZSuara = (() => {
  'use strict';
  const KEY = 'zsroom-suara-v1';
  let cfg = { volume: 0.6, bisu: false }; try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) {}
  let ctx = null, master = null, voices = 0; const last = new Map(), files = new Map(), synths = new Map(), log = [];
  function audio() {
    if (ctx) return ctx;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ctx = new C(); master = ctx.createGain(); master.gain.value = cfg.bisu ? 0 : cfg.volume; master.connect(ctx.destination); return ctx;
  }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (_) {} if (master) master.gain.value = cfg.bisu ? 0 : cfg.volume; };
  // helpers for the synthesized set
  function env(c, out, t, peak, a, d) { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(out); return g; }
  function tone(c, out, t, f0, f1, peak, a, d, type = 'sine') { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + a + d); o.connect(env(c, out, t, peak, a, d)); o.start(t); o.stop(t + a + d + 0.02); return o; }
  let noiseBuf = null;
  function noise(c, out, t, peak, a, d, f, q = 1, type = 'bandpass') {
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(); s.buffer = noiseBuf; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    s.connect(fl).connect(env(c, out, t, peak, a, d)); s.start(t, Math.random() * 0.5); s.stop(t + a + d + 0.02); return s;
  }
  const S = {
    sedot: (c, o, t) => { for (let k = 0; k < 3; k++) noise(c, o, t + k * 0.11, 0.05, 0.02, 0.08, 900 + k * 120, 3); },
    gelas: (c, o, t) => { tone(c, o, t, 1800, 1500, 0.035, 0.003, 0.18, 'triangle'); noise(c, o, t, 0.04, 0.002, 0.05, 2500, 2); },
    sendok: (c, o, t) => { tone(c, o, t, 2600, 2400, 0.03, 0.002, 0.22, 'sine'); tone(c, o, t + 0.01, 3900, 3700, 0.015, 0.002, 0.15); },
    jilat: (c, o, t) => { noise(c, o, t, 0.035, 0.03, 0.12, 700, 2, 'lowpass'); },
    gigit: (c, o, t) => { noise(c, o, t, 0.06, 0.004, 0.07, 1800, 1.5); },
    buka: (c, o, t) => { for (let k = 0; k < 4; k++) noise(c, o, t + k * 0.06, 0.04, 0.01, 0.06, 3000 + k * 300, 1.2, 'highpass'); },
    masuk: (c, o, t) => { tone(c, o, t, 660, 0, 0.04, 0.01, 0.12); tone(c, o, t + 0.09, 990, 0, 0.035, 0.01, 0.2); },
    keluar: (c, o, t) => { tone(c, o, t, 880, 0, 0.035, 0.01, 0.1); tone(c, o, t + 0.08, 587, 0, 0.03, 0.01, 0.16); },
    kertas: (c, o, t) => { noise(c, o, t, 0.045, 0.02, 0.18, 4200, 0.8, 'highpass'); },
    ketik: (c, o, t) => { for (let k = 0; k < 5; k++) noise(c, o, t + k * 0.085 + Math.random() * 0.02, 0.04, 0.001, 0.03, 3200, 4); },
    makeup: (c, o, t) => { noise(c, o, t, 0.03, 0.04, 0.16, 1500, 0.7, 'lowpass'); },
    meong: (c, o, t) => { tone(c, o, t, 650, 390, 0.045, 0.04, 0.36); },
    dengkur: (c, o, t) => { const s = noise(c, o, t, 0.03, 0.1, 0.6, 120, 0.8, 'lowpass'); },
    mebel: (c, o, t) => { tone(c, o, t, 140, 90, 0.05, 0.005, 0.14, 'triangle'); noise(c, o, t, 0.03, 0.003, 0.08, 400, 1, 'lowpass'); },
    klik: (c, o, t) => { tone(c, o, t, 1200, 0, 0.02, 0.002, 0.05, 'triangle'); },
    kilau: (c, o, t) => { [1320, 1760, 2093].forEach((f, k) => tone(c, o, t + k * 0.07, f, 0, 0.02, 0.005, 0.25)); },
    taruh: (c, o, t) => { tone(c, o, t, 420, 300, 0.04, 0.003, 0.1, 'triangle'); },
  };
  for (const k in S) synths.set(k, S[k]);
  async function main(id, opt = {}) {
    log.push(id); if (log.length > 50) log.shift();
    if (cfg.bisu || cfg.volume <= 0) return false;
    const c = audio(); if (!c) return false;
    if (c.state === 'suspended') { try { await c.resume(); } catch (_) { return false; } }
    const now = c.currentTime;
    if (now - (last.get(id) || -1) < 0.06 || voices >= 6) return false;
    last.set(id, now); voices++; setTimeout(() => voices--, 700);
    const out = c.createGain(); out.gain.value = opt.gain == null ? 1 : opt.gain; out.connect(master);
    const f = files.get(id);
    if (f) {
      if (!f.buf) { try { f.buf = await c.decodeAudioData(await (await fetch(f.url)).arrayBuffer()); } catch (_) { files.delete(id); } }
      if (f.buf) { const s = c.createBufferSource(); s.buffer = f.buf; s.playbackRate.value = opt.rate || 1; s.connect(out); s.start(); return true; }
    }
    const fn = synths.get(id); if (!fn) return false;
    fn(c, out, now + 0.005, opt); return true;
  }
  return {
    main, daftar: (id, fn) => synths.set(id, fn), file: (id, url) => files.set(id, { url, buf: null }),
    get volume() { return cfg.volume; }, set volume(v) { cfg.volume = Math.max(0, Math.min(1, +v || 0)); store(); },
    get bisu() { return cfg.bisu; }, set bisu(v) { cfg.bisu = !!v; store(); },
    get log() { return log.slice(); }, get ids() { return [...synths.keys()]; },
  };
})();
