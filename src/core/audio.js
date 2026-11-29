/* Audio: procedural (no audio files to download) lo-fi music + UI/world SFX via WebAudio.
   Unlocked on first user gesture. Volumes: master / music / sfx, persisted in settings. */
(function () {
  'use strict';
  let ctx = null, master, musicBus, sfxBus, noiseBuf = null;
  let playing = false, trackIdx = 0, nextTime = 0, step = 0, timer = null;
  const vol = { master: 0.8, music: 0.45, sfx: 0.7 };

  const TRACKS = [
    { name: 'morning lo-fi ♪', bpm: 72, chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], scale: [60, 62, 64, 67, 69, 72] },
    { name: 'sore santai ♪', bpm: 66, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]], scale: [64, 67, 69, 71, 74, 76] },
    { name: 'malam tenang ♪', bpm: 58, chords: [[50, 53, 57, 60], [55, 58, 62, 65], [48, 51, 55, 58], [53, 57, 60, 63]], scale: [62, 65, 67, 69, 72] }
  ];
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch (e) { return false; }
    master = ctx.createGain(); master.connect(ctx.destination);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    musicBus = ctx.createGain(); musicBus.connect(lp); lp.connect(master);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVol();
    return true;
  }
  function unlock() { if (init() && ctx.state === 'suspended') ctx.resume(); }
  function applyVol() {
    if (!ctx) return;
    master.gain.value = vol.master; musicBus.gain.value = vol.music * 0.5; sfxBus.gain.value = vol.sfx;
  }
  function setVolume(kind, v) { vol[kind] = v; applyVol(); }

  function tone(freq, t, dur, { type = 'sine', gain = 0.2, attack = 0.01, bus = sfxBus, glide = null, filter = null } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glide) glide.forEach(([f, dt]) => o.frequency.exponentialRampToValueAtTime(f, t + dt));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (filter) { const f = ctx.createBiquadFilter(); f.type = filter.type; f.frequency.value = filter.freq; f.Q.value = filter.q || 1; o.connect(f); node = f; }
    node.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, { gain = 0.1, freq = 3000, type = 'bandpass', q = 1, bus = sfxBus } = {}) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  const SFX = {
    blip: (t) => tone(880 + Math.random() * 60, t, 0.04, { type: 'square', gain: 0.025 }),
    select: (t) => { tone(660, t, 0.08, { type: 'triangle', gain: 0.12 }); tone(990, t + 0.05, 0.1, { type: 'triangle', gain: 0.1 }); },
    open: (t) => { tone(520, t, 0.1, { type: 'triangle', gain: 0.1 }); tone(780, t + 0.06, 0.14, { type: 'triangle', gain: 0.1 }); },
    close: (t) => { tone(700, t, 0.08, { type: 'triangle', gain: 0.1 }); tone(470, t + 0.05, 0.12, { type: 'triangle', gain: 0.08 }); },
    step: (t) => noise(t, 0.05, { gain: 0.05, freq: 900, q: 2 }),
    door: (t) => { tone(110, t, 0.3, { type: 'sine', gain: 0.3, glide: [[70, 0.25]] }); noise(t, 0.15, { gain: 0.08, freq: 400 }); },
    cash: (t) => { tone(1568, t, 0.15, { type: 'square', gain: 0.06 }); tone(2093, t + 0.09, 0.3, { type: 'square', gain: 0.06 }); },
    coin: (t) => { tone(988, t, 0.08, { type: 'square', gain: 0.05 }); tone(1319, t + 0.07, 0.2, { type: 'square', gain: 0.05 }); },
    meow: (t) => tone(620, t, 0.42, { type: 'sawtooth', gain: 0.07, attack: 0.05, glide: [[880, 0.12], [520, 0.4]], filter: { type: 'bandpass', freq: 1300, q: 3 } }),
    purr: (t) => { for (let i = 0; i < 10; i++) noise(t + i * 0.08, 0.07, { gain: 0.06, freq: 160, type: 'lowpass' }); },
    shutter: (t) => { noise(t, 0.06, { gain: 0.25, freq: 4000 }); noise(t + 0.09, 0.05, { gain: 0.2, freq: 2500 }); },
    sparkle: (t) => [0, 4, 7, 12].forEach((s, i) => tone(mtof(76 + s), t + i * 0.06, 0.25, { type: 'sine', gain: 0.07 })),
    success: (t) => [0, 4, 7, 12, 16].forEach((s, i) => tone(mtof(67 + s), t + i * 0.08, 0.35, { type: 'triangle', gain: 0.08 })),
    error: (t) => tone(220, t, 0.2, { type: 'square', gain: 0.05, glide: [[160, 0.18]] }),
    sleep: (t) => [12, 7, 4, 0].forEach((s, i) => tone(mtof(64 + s), t + i * 0.2, 0.6, { type: 'sine', gain: 0.08 })),
    eat: (t) => { for (let i = 0; i < 3; i++) noise(t + i * 0.18, 0.08, { gain: 0.12, freq: 1800, q: 4 }); },
    pop: (t) => tone(400, t, 0.1, { type: 'sine', gain: 0.15, glide: [[900, 0.08]] })
  };
  let lastBlip = 0;
  function sfx(name) {
    if (!ctx || ctx.state !== 'running' || !SFX[name]) return;
    const t = ctx.currentTime;
    if (name === 'blip') { if (t - lastBlip < 0.05) return; lastBlip = t; }
    SFX[name](t + 0.005);
  }

  /* ---------- music scheduler (lookahead) */
  function schedule() {
    if (!ctx) return;
    const tr = TRACKS[trackIdx];
    const beat = 60 / tr.bpm, eighth = beat / 2;
    while (nextTime < ctx.currentTime + 0.4) {
      const bar = Math.floor(step / 8) % tr.chords.length, pos = step % 8, t = nextTime;
      const chord = tr.chords[bar];
      if (pos === 0) {
        chord.forEach((m, i) => { tone(mtof(m), t + i * 0.012, beat * 3.6, { type: 'triangle', gain: 0.05, attack: 0.04, bus: musicBus }); tone(mtof(m + 12), t, beat * 1.5, { type: 'sine', gain: 0.015, bus: musicBus }); });
        tone(mtof(chord[0] - 12), t, beat * 1.8, { type: 'sine', gain: 0.16, attack: 0.02, bus: musicBus });
        tone(58, t, 0.25, { type: 'sine', gain: 0.22, glide: [[40, 0.2]], bus: musicBus });
      }
      if (pos === 4) { tone(mtof(chord[0] - 12 + (bar % 2 ? 7 : 0)), t, beat * 1.4, { type: 'sine', gain: 0.12, bus: musicBus }); noise(t, 0.12, { gain: 0.05, freq: 1800, bus: musicBus }); }
      if (pos % 2 === 1) noise(t + 0.02, 0.03, { gain: 0.018, freq: 7000, type: 'highpass', bus: musicBus });
      if (Math.random() < 0.28 && pos !== 0) tone(mtof(ZR.pick(tr.scale)), t, beat * 1.2, { type: 'sine', gain: 0.045, attack: 0.02, bus: musicBus });
      if (Math.random() < 0.15) noise(t + Math.random() * eighth, 0.01, { gain: 0.03, freq: 5000, bus: musicBus }); // vinyl crackle
      nextTime += eighth * (pos % 2 ? 0.92 : 1.08); // swing
      step++;
    }
  }
  function play() {
    if (!init()) return;
    unlock();
    if (playing) return;
    playing = true; nextTime = ctx.currentTime + 0.1; step = 0;
    timer = setInterval(schedule, 100);
    ZR.emit('music:change', { playing, name: TRACKS[trackIdx].name });
  }
  function stop() { playing = false; clearInterval(timer); timer = null; ZR.emit('music:change', { playing, name: TRACKS[trackIdx].name }); }
  function toggle() { playing ? stop() : play(); return playing; }
  function next(d = 1) { trackIdx = (trackIdx + d + TRACKS.length) % TRACKS.length; step = 0; ZR.emit('music:change', { playing, name: TRACKS[trackIdx].name }); }
  function setTrackForHour(h) {
    const want = h >= 19 || h < 5 ? 2 : h >= 15 ? 1 : 0;
    if (want !== trackIdx) { trackIdx = want; step = 0; ZR.emit('music:change', { playing, name: TRACKS[trackIdx].name }); }
  }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });

  ZR.audio = { unlock, sfx, play, stop, toggle, next, setVolume, setTrackForHour, get playing() { return playing; }, get track() { return TRACKS[trackIdx].name; }, get ready() { return !!ctx; } };
})();
