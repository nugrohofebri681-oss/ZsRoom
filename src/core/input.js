/* Input: keyboard, analog joystick, touch buttons, click/tap-to-move, wheel/pinch zoom, gamepad.
   Produces a normalized move vector + discrete action events. */
(function () {
  'use strict';
  const keys = {};
  const joy = { x: 0, y: 0, active: false };
  let runToggle = false, runHeld = false;
  const input = { keys, joy, gamepad: { x: 0, y: 0 } };

  input.move = function () {
    let x = 0, y = 0;
    if (keys.ArrowLeft || keys.KeyA) x--;
    if (keys.ArrowRight || keys.KeyD) x++;
    if (keys.ArrowUp || keys.KeyW) y--;
    if (keys.ArrowDown || keys.KeyS) y++;
    if (x || y) { const l = Math.hypot(x, y); return { x: x / l, y: y / l, mag: 1 }; }
    const src = joy.active ? joy : input.gamepad;
    const m = Math.hypot(src.x, src.y);
    if (m > 0.18) { const k = Math.min(1, (m - 0.18) / 0.72); return { x: src.x / m, y: src.y / m, mag: Math.max(0.35, k) }; }
    return { x: 0, y: 0, mag: 0 };
  };
  input.running = () => keys.ShiftLeft || keys.ShiftRight || runToggle || runHeld;
  input.clear = () => { Object.keys(keys).forEach((k) => (keys[k] = false)); joy.x = joy.y = 0; joy.active = false; resetStick(); };

  const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'SELECT' || a.tagName === 'TEXTAREA'); };
  addEventListener('keydown', (e) => {
    if (typing() && e.code !== 'Escape') return;   // Esc must always close menus (a11y)
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    ZR.audio.unlock();
    keys[e.code] = true;
    if (e.repeat) return;
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') ZR.emit('input:interact', { source: 'key', code: e.code });
    else if (e.code === 'Escape' || e.code === 'KeyP') ZR.emit('input:menu');
    else if (e.code === 'KeyJ' || e.code === 'Tab') { e.preventDefault(); ZR.emit('input:journal'); }
    else if (e.code === 'KeyM') ZR.emit('input:map');
    else if (e.code === 'F3' || (e.code === 'KeyG' && e.shiftKey)) { e.preventDefault(); ZR.emit('input:debug'); }
    else if (e.code === 'Equal' || e.code === 'NumpadAdd') ZR.emit('input:zoom', 1.12);
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') ZR.emit('input:zoom', 1 / 1.12);
    else if (/^Digit[0-9]$/.test(e.code)) ZR.emit('input:hotbar', +e.code.slice(5));
    else if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'KeyW' || e.code === 'KeyS') ZR.emit('input:nav', e.code === 'ArrowUp' || e.code === 'KeyW' ? -1 : 1);
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => input.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden) input.clear(); });

  /* ---------- joystick (analog) */
  let stick, zone, joyId = null;
  function resetStick() { if (stick) stick.style.transform = 'translate(0,0)'; }
  function setupTouch() {
    zone = ZR.$('joystickZone'); stick = ZR.$('joystickStick');
    const apply = (e) => {
      const r = zone.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = r.width * 0.3;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const len = Math.hypot(dx, dy) || 1, s = Math.min(1, rad / len);
      stick.style.transform = `translate(${dx * s}px,${dy * s}px)`;
      joy.x = (dx * s) / rad; joy.y = (dy * s) / rad; joy.active = true;
      ZR.emit('input:manual');
    };
    zone.addEventListener('pointerdown', (e) => { e.preventDefault(); ZR.audio.unlock(); joyId = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch (_) {} apply(e); });
    zone.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) { e.preventDefault(); apply(e); } });
    const end = (e) => { if (joyId === null || e.pointerId === joyId) { joyId = null; joy.x = joy.y = 0; joy.active = false; resetStick(); } };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);

    const run = ZR.$('runBtn'), act = ZR.$('interactBtn');
    run.addEventListener('pointerdown', (e) => { e.preventDefault(); runToggle = !runToggle; run.classList.toggle('on', runToggle); });
    act.addEventListener('pointerdown', (e) => { e.preventDefault(); ZR.audio.unlock(); act.classList.add('pressed'); ZR.emit('input:interact', { source: 'touch' }); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => act.addEventListener(ev, () => act.classList.remove('pressed')));
  }

  /* ---------- canvas pointer: tap-to-move, pinch & wheel zoom */
  function setupCanvas(canvas) {
    const pts = new Map(); let pinch0 = 0, moved = false, downAt = null;
    canvas.addEventListener('pointerdown', (e) => {
      ZR.audio.unlock();
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); }
      moved = false; downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 12) moved = true;
      if (pts.size === 2 && pinch0) {
        const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        ZR.emit('input:zoom', d / pinch0); pinch0 = d; moved = true;
      }
    });
    const up = (e) => {
      const wasPinch = pts.size > 1;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch0 = 0;
      if (e.type === 'pointerup' && !wasPinch && !moved && downAt && performance.now() - downAt.t < 600) {
        ZR.emit('input:tap', { x: e.clientX, y: e.clientY });
      }
      if (!pts.size) downAt = null;
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); ZR.emit('input:zoom', e.deltaY < 0 ? 1.08 : 1 / 1.08); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* ---------- gamepad (polled from the main loop) */
  const padPrev = {};
  input.pollGamepad = function () {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const p = pads && [...pads].find((x) => x);
    if (!p) { input.gamepad.x = input.gamepad.y = 0; return; }
    input.gamepad.x = p.axes[0] || 0; input.gamepad.y = p.axes[1] || 0;
    if (p.buttons[14] && p.buttons[14].pressed) input.gamepad.x = -1;
    if (p.buttons[15] && p.buttons[15].pressed) input.gamepad.x = 1;
    if (p.buttons[12] && p.buttons[12].pressed) input.gamepad.y = -1;
    if (p.buttons[13] && p.buttons[13].pressed) input.gamepad.y = 1;
    runHeld = !!(p.buttons[1] && p.buttons[1].pressed);
    const edge = (i, ev, data) => { const v = !!(p.buttons[i] && p.buttons[i].pressed); if (v && !padPrev[i]) ZR.emit(ev, data); padPrev[i] = v; };
    edge(0, 'input:interact', { source: 'pad' }); edge(9, 'input:menu'); edge(8, 'input:journal');
    edge(12, 'input:nav', -1); edge(13, 'input:nav', 1);
  };

  input.setup = function (canvas) { setupTouch(); setupCanvas(canvas); };
  ZR.input = input;
})();
