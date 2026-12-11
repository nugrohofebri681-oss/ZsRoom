/* ZToko.Konsumsi — eating / drinking one product, seated (P1.3, reusable for every shop).
 *
 * The way a product is consumed comes from its form in the shop's catalog data (forms[form].tool / steps):
 *   jilat    cone          lick the soft serve (the scoop gets smaller lick by lick, then the cone is eaten)
 *   sendok   sundae        a spoon takes a spoonful each time
 *   sedotan  cup / glass   sip through the straw, the drink goes down
 * Every step lowers the level (1 -> 0). The product can go back on the table at any level and be picked up again;
 * an empty cup stays as packaging (to the bin), a finished cone is gone.
 * The panel shows the product's catalog art at its level with a short tool animation (canvas, no new art: the state
 * art and Zila's seated eating poses are requested from Codex, docs/lhokseumawe/CODEX_BRIEF_KONSUMSI.md).
 *
 *   const K = ZToko.Konsumsi({ aset, forms, id })
 *   K.open(item, { onStep(level), onPut(item), onDone(item) })   item = { product, size, level }
 */
var ZToko = window.ZToko || (window.ZToko = {});
ZToko.Konsumsi = function (cfg) {
  'use strict';
  const A = cfg.aset, F = cfg.forms;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const TOOL = {
    jilat: { verb: 'Jilat', line: ['Mmm, dingin!', 'Enak bangett', 'Pelan-pelan, nanti meleleh', 'Tinggal dikit'] },
    sendok: { verb: 'Suap', line: ['Satu sendok dulu', 'Lembut banget', 'Toppingnya enak', 'Hampir habis'] },
    sedotan: { verb: 'Sedot', line: ['Segerr', 'Manisnya pas', 'Bobanya kenyal', 'Tinggal sedikit'] },
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  let root, cv, g, nameEl, sizeEl, lineEl, bar, fill, actB, putB, cur = null, cb = {}, anim = null, raf = 0;

  function build() {
    root = el('div', 'zl-modal tkEat'); root.id = cfg.id || 'tkEat'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    const p = el('div', 'tkEatPanel');
    const head = el('div', 'tkEatHead'); nameEl = el('div', 'tkEatName'); sizeEl = el('div', 'tkEatSize'); head.append(nameEl, sizeEl);
    cv = document.createElement('canvas'); cv.width = cv.height = 512; cv.className = 'tkEatArt'; g = cv.getContext('2d');
    lineEl = el('div', 'tkEatLine');
    bar = el('div', 'tkLevel'); fill = el('i'); bar.append(fill); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    const row = el('div', 'tkEatBtns');
    putB = el('button', 'tkGhost', 'Taruh di meja'); putB.type = 'button'; putB.onclick = put;
    actB = el('button', 'tkPrimary', ''); actB.type = 'button'; actB.onclick = step;
    row.append(putB, actB);
    p.append(head, cv, lineEl, bar, row); root.append(p);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); put(); } });
    document.getElementById('shell').append(root);
  }
  const form = it => F[it.product.form];
  const steps = it => form(it).steps || 5;
  function sync() {
    const it = cur, f = form(it), t = TOOL[f.tool] || TOOL.sedotan, done = it.level <= 0.001;
    nameEl.textContent = it.product.name; sizeEl.textContent = [it.size, ...(it.toppings || []).map(x => '+' + x)].filter(Boolean).join(' · ') || f.label;
    fill.style.width = Math.round(it.level * 100) + '%'; bar.setAttribute('aria-valuenow', Math.round(it.level * 100)); bar.setAttribute('aria-label', 'Isi ' + Math.round(it.level * 100) + '%');
    actB.textContent = done ? 'Selesai' : t.verb; actB.dataset.tool = f.tool; actB.disabled = !!anim;
    putB.hidden = done; putB.disabled = !!anim;
    root.dataset.tool = f.tool; root.dataset.level = it.level.toFixed(2);
  }
  // ---------------------------------------------------------------- drawing
  function paint(level, t) {
    g.clearRect(0, 0, 512, 512);
    const it = cur, id = it.product.id, m = A.meta(id, it.size, 'catalog'), im = A.img(id, it.size, 'catalog');
    const tool = form(it).tool, k = anim ? Math.sin(Math.min(1, t) * Math.PI) : 0;
    g.save();
    if (tool === 'jilat' && anim) { g.translate(256, 470); g.scale(1 + 0.03 * k, 1 - 0.03 * k); g.translate(-256, -470); }
    if (im && m) g.drawImage(A.levelCanvas(m, im, it.product.form, level), 0, 0, 512, 512);
    else g.drawImage(ZToko.silhouette(it.product.form, 512), 0, 0);
    g.restore();
    if (!anim || !m) return;
    const [x0, y0, x1, y1] = m.bbox, h = y1 - y0, cx = (x0 + x1) / 2;
    g.save();
    if (tool === 'sendok') {                                  // spoon dips into the top and comes out with a spoonful
      const sy = y0 + 0.08 * h + (1 - level) * 0.5 * h, py = sy - 150 * (1 - k), px = cx + 70 - 40 * k;
      g.translate(px, py); g.rotate(-0.5);
      g.fillStyle = '#d9dde3'; g.strokeStyle = '#6f7480'; g.lineWidth = 5;
      g.beginPath(); g.roundRect(-7, -150, 14, 150, 7); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, 18, 30, 38, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      if (t > 0.5) { g.fillStyle = '#fbeff2'; g.beginPath(); g.ellipse(0, 12, 22, 18, 0, 0, Math.PI * 2); g.fill(); }
    } else if (tool === 'jilat') {                            // a lick sweeps over the scoop
      const top = y0 + (1 - level) * 0.56 * h + 6;
      g.strokeStyle = '#f39ab8'; g.lineWidth = 16; g.lineCap = 'round'; g.globalAlpha = 0.85 * k;
      g.beginPath(); g.arc(cx, top + 60, 70, Math.PI * (1.15 + 0.3 * t), Math.PI * (1.55 + 0.3 * t)); g.stroke();
    } else {                                                  // sip: bubbles rise in the drink, the level goes down
      g.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + i / 6) % 1, bx = cx - 40 + ((i * 37) % 80), by = y1 - 40 - ph * 0.6 * h; g.globalAlpha = 0.7 * (1 - ph); g.beginPath(); g.arc(bx, by, 7 + (i % 3) * 3, 0, Math.PI * 2); g.fill(); }
    }
    g.restore();
  }
  function loop() {
    if (!anim) return;
    const t = (performance.now() - anim.t0) / anim.ms;
    if (t >= 1) { const a = anim; anim = null; cur.level = a.to; paint(cur.level, 0); sync(); if (cb.onStep) cb.onStep(cur.level, cur); return; }
    paint(a0lvl(t), t); raf = requestAnimationFrame(loop);
  }
  const a0lvl = t => anim.from + (anim.to - anim.from) * Math.min(1, t);
  function step() {
    if (!cur || anim) return;
    if (cur.level <= 0.001) { const it = cur; close(); if (cb.onDone) cb.onDone(it); return; }
    const n = steps(cur), to = Math.max(0, Math.round((cur.level - 1 / n) * n) / n);
    const t = TOOL[form(cur).tool] || TOOL.sedotan, i = n - Math.round(cur.level * n);
    lineEl.textContent = to <= 0 ? (form(cur).tool === 'jilat' ? 'Habis, cone-nya juga 😋' : 'Habis! Kemasannya dibuang nanti.') : t.line[Math.min(t.line.length - 1, i)];
    anim = { from: cur.level, to, t0: performance.now(), ms: reduced.matches ? 1 : 720 };
    sync(); loop();
  }
  function put() { if (!cur || anim) return; const it = cur; close(); if (cb.onPut) cb.onPut(it); }
  function open(item, callbacks = {}) {
    if (!root) build();
    cur = item; cb = callbacks; anim = null; cancelAnimationFrame(raf);
    if (cur.level == null) cur.level = 1;
    lineEl.textContent = form(cur).tool === 'jilat' ? 'Dingin-dingin, langsung dijilat.' : form(cur).tool === 'sendok' ? 'Ambil sendoknya dulu.' : 'Sedotannya udah siap.';
    A.preload([cur], ['catalog']).then(() => { if (cur === item && !anim) paint(cur.level, 0); });
    paint(cur.level, 0); sync();
    root.classList.add('on'); document.body.classList.add('tk-eat');
    setTimeout(() => actB.focus({ preventScroll: true }), 30);
  }
  function close() { if (!root) return; root.classList.remove('on'); document.body.classList.remove('tk-eat'); cancelAnimationFrame(raf); anim = null; cur = null; }
  return { open, close, step, put, get item() { return cur; }, get busy() { return !!anim; }, get isOpen() { return !!(root && root.classList.contains('on')); } };
};
