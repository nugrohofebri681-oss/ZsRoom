/* Lighting (time-of-day grading + light sources with flicker) and lightweight particles.
   Pre-rendered glow sprite keeps this cheap on Celeron-class CPUs; disabled on 'low' quality. */
(function () {
  'use strict';
  const FX = { particles: [], quality: 'high' };
  const glow = document.createElement('canvas'); glow.width = glow.height = 128;
  (function () {
    const g = glow.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  })();
  const tinted = {};
  function glowOf(color) {
    if (tinted[color]) return tinted[color];
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.drawImage(glow, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, 128, 128);
    return (tinted[color] = c);
  }
  // [minute, r,g,b, alpha, lightIntensity]
  const KEYS = [[0, 62, 64, 128, 0.42, 1], [300, 62, 64, 128, 0.42, 1], [370, 150, 136, 200, 0.24, 0.65], [450, 255, 255, 255, 0, 0.12],
    [990, 255, 255, 255, 0, 0.15], [1060, 255, 186, 140, 0.2, 0.45], [1140, 120, 100, 172, 0.3, 0.8], [1260, 62, 64, 128, 0.42, 1], [1440, 62, 64, 128, 0.42, 1]];
  FX.grade = function (m) {
    m = ((m % 1440) + 1440) % 1440;
    let i = 0; while (i < KEYS.length - 1 && KEYS[i + 1][0] <= m) i++;
    const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)], t = b[0] === a[0] ? 0 : (m - a[0]) / (b[0] - a[0]);
    const L = (j) => a[j] + (b[j] - a[j]) * t;
    return { r: L(1), g: L(2), b: L(3), a: L(4), light: L(5) };
  };

  FX.drawLighting = function (X, scene, view, now) {
    if (FX.quality === 'low' || scene.indoorLightOnly === false) return;
    const gr = FX.grade(ZR.state.data.minutes);
    const amb = scene.ambientScale == null ? 1 : scene.ambientScale;
    if (gr.a > 0.01 && amb > 0) {
      const a = gr.a * amb;
      X.save(); X.globalCompositeOperation = 'multiply';
      X.fillStyle = `rgb(${Math.round(255 + (gr.r - 255) * a)},${Math.round(255 + (gr.g - 255) * a)},${Math.round(255 + (gr.b - 255) * a)})`;
      X.fillRect(view.x - 2, view.y - 2, view.w + 4, view.h + 4); X.restore();
    }
    if (gr.a < 0.05 && amb > 0) { // daylight lift: the painting is evening-lit, brighten gently at noon
      X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = 0.07 * amb; X.fillStyle = '#fff6e8';
      X.fillRect(view.x, view.y, view.w, view.h); X.restore();
    }
    if (!scene.lights) return;
    X.save(); X.globalCompositeOperation = 'lighter';
    for (const L of scene.lights) {
      let k = L.always ? 0.6 + 0.4 * gr.light : gr.light;
      if (L.kind === 'candle') k *= 0.82 + 0.18 * Math.sin(now / 90 + L.x) * Math.sin(now / 37 + L.y);
      if (L.kind === 'fairy') k *= 0.6 + 0.4 * Math.sin(now / 700 + L.x / 40);
      if (L.kind === 'window') k = (1 - gr.light) * 0.9 + 0.1;
      X.globalAlpha = Math.max(0, Math.min(1, k * (L.a || 0.5)));
      const r = L.r;
      X.drawImage(glowOf(L.color), L.x - r, L.y - r, r * 2, r * 2);
    }
    X.restore();
  };

  /* ---------- particles */
  FX.spawn = function (type, x, y, n = 1, opts = {}) {
    if (FX.quality === 'low' && type !== 'heart') return;
    for (let i = 0; i < n; i++) {
      const p = { type, x: x + ZR.rand(-8, 8), y: y + ZR.rand(-4, 4), vx: ZR.rand(-10, 10), vy: ZR.rand(-34, -18), life: 0, max: opts.life || ZR.rand(1.2, 2), size: opts.size || 16, text: opts.text };
      if (type === 'z') { p.vx = ZR.rand(4, 10); p.vy = -14; p.text = 'z'; p.max = 2.6; }
      if (type === 'dust') { p.vx = ZR.rand(-4, 4); p.vy = ZR.rand(-3, 3); p.max = ZR.rand(4, 7); p.size = ZR.rand(1, 2.2); }
      if (type === 'steam') { p.vx = ZR.rand(-5, 5); p.vy = ZR.rand(-22, -12); p.max = 2.2; p.size = ZR.rand(8, 14); }
      if (type === 'sparkle') { p.vx = ZR.rand(-30, 30); p.vy = ZR.rand(-40, -10); p.max = 1.2; }
      FX.particles.push(p);
    }
    if (FX.particles.length > 220) FX.particles.splice(0, FX.particles.length - 220);
  };
  FX.update = function (dt) {
    const ps = FX.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.type === 'z') p.vx = Math.sin(p.life * 3) * 8;
      if (p.life > p.max) ps.splice(i, 1);
    }
  };
  FX.draw = function (X) {
    X.save(); X.textAlign = 'center'; X.textBaseline = 'middle';
    for (const p of FX.particles) {
      const t = p.life / p.max, a = t < 0.15 ? t / 0.15 : 1 - Math.max(0, (t - 0.6) / 0.4);
      X.globalAlpha = Math.max(0, a);
      if (p.type === 'dust') { X.fillStyle = '#fff2d6'; X.beginPath(); X.arc(p.x, p.y, p.size, 0, 7); X.fill(); continue; }
      if (p.type === 'steam') { X.fillStyle = '#ffffff'; X.globalAlpha *= 0.35; X.beginPath(); X.arc(p.x, p.y, p.size * (0.6 + t), 0, 7); X.fill(); continue; }
      const glyph = p.type === 'heart' ? '♥' : p.type === 'sparkle' ? '✦' : p.text || '•';
      X.font = `bold ${p.type === 'z' ? 14 + t * 8 : p.size}px ui-monospace,monospace`;
      X.lineWidth = 3; X.strokeStyle = '#2a1424';
      X.fillStyle = p.type === 'heart' ? '#ff7aa8' : p.type === 'sparkle' ? '#fff0a8' : '#e8e0ff';
      X.strokeText(glyph, p.x, p.y); X.fillText(glyph, p.x, p.y);
    }
    X.restore();
  };
  FX.clear = () => (FX.particles.length = 0);
  ZR.fx = FX;
})();
