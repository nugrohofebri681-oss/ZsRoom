/* Vanity / makeup — moved out of index.html (was the inline block after the
 * wardrobe) and reworked in room layer 2.
 *
 * Uses the room panel from kamar/lemari.js (#lBubble, lSay, lButtons, L.page)
 * and the shared vBegin/vEnd lifecycle. What changed against the old inline code:
 *  - FACE: the overlay and the tap points follow each outfit's own face. The old code
 *    used one fixed set of points, so on 7 of 8 outfits the eyeliner sat under the eyes
 *    and the lipstick under the mouth.
 *  - every tool leaves a visible, distinct mark (skincare, cushion and powder used to
 *    look identical or invisible while still showing ✓)
 *  - tap targets have a 44 px hit area (was 26–27 px)
 *  - a suggested order is shown as small numbers; any order still works
 *  - the look is saved (localStorage 'zila-makeup-v1') and its state is labelled
 *  - "Bersihkan semua" asks for a second tap; "Selesai" shows a before/after result
 *    and can go to the mirror, which now reflects the makeup
 */
const M_ART = {
  skin: 'assets/kamar/makeup-skin.webp', cushion: 'assets/kamar/makeup-cushion.webp',
  concealer: 'assets/kamar/makeup-concealer.webp', powder: 'assets/kamar/makeup-powder.webp',
  blush: 'assets/kamar/makeup-blush.webp', shadow: 'assets/kamar/makeup-shadow.webp',
  liner: 'assets/kamar/makeup-liner.webp', mascara: 'assets/kamar/makeup-mascara.webp',
  lip: 'assets/kamar/makeup-lip.webp', brush: 'assets/kamar/makeup-brush.webp',
  spray: 'assets/kamar/makeup-spray.webp', remove: 'assets/kamar/makeup-remove.webp',
};
const M_STORE = 'zila-makeup-v1';
const M = {
  tool: 'skin', done: {}, taps: new Set(),
  colors: { blush: '#c85d7c', shadow: '#ad7894', lip: '#a63f62' },
  image: null, token: 0, timer: null, fromPose: false, clearArmed: false,
};
try {
  const saved = JSON.parse(localStorage.getItem(M_STORE) || 'null');
  if (saved && typeof saved === 'object') {
    for (const k of Object.keys(saved.done || {})) if (k !== 'remove') M.done[k] = true;
    Object.assign(M.colors, saved.colors || {});
  }
} catch { }
function mSave() { try { localStorage.setItem(M_STORE, JSON.stringify({ done: M.done, colors: M.colors })); } catch { } }

const mText = () => ZILA_LINES.makeup;
// [label, points, suggested order]
const M_TOOLS = {
  skin: ['Skincare', ['forehead', 'cheekL', 'cheekR'], 1],
  cushion: ['Cushion', ['forehead', 'cheekL', 'cheekR'], 2],
  concealer: ['Concealer', ['eyeL', 'eyeR'], 3],
  powder: ['Bedak', ['forehead', 'cheekL', 'cheekR'], 4],
  blush: ['Blush', ['cheekL', 'cheekR'], 5],
  shadow: ['Eyeshadow', ['eyeL', 'eyeR'], 6],
  liner: ['Eyeliner', ['eyeL', 'eyeR'], 7],
  mascara: ['Maskara', ['eyeL', 'eyeR'], 8],
  lip: ['Lipstik', ['lips'], 9],
  brush: ['Sisir', ['hairL', 'hairR'], 10],
  spray: ['Setting spray', ['forehead'], 11],
  remove: ['Pembersih', ['cheekL'], 0],
};
const M_STEPS = Object.keys(M_TOOLS).filter(k => k !== 'remove');
const M_POINT_NAMES = { forehead: 'Dahi', cheekL: 'Pipi kiri', cheekR: 'Pipi kanan', eyeL: 'Mata kiri', eyeR: 'Mata kanan', lips: 'Bibir', hairL: 'Rambut kiri', hairR: 'Rambut kanan' };

/* Face anchors per outfit, in the 320x270 mirror canvas (sprite drawn 350 px tall,
 * centred, 13 px above the top). Measured from each outfit's down-facing sprite;
 * see docs/og-room/layer2/face-anchors.webp. eL/eR = eye centres, lid = upper lash
 * line y, hw = half eye width, cL/cR = cheeks, lip = mouth, fh = forehead. */
const M_FACE = {
  original: { eL: [123, 123], eR: [193, 123], lid: 108, hw: 20, cL: [116, 145], cR: [202, 145], lip: [160, 153], fh: [158, 92] },
  casual: { eL: [127, 113], eR: [190, 113], lid: 100, hw: 18, cL: [117, 136], cR: [201, 136], lip: [162, 143], fh: [159, 84] },
  maroon: { eL: [137, 111], eR: [200, 111], lid: 96, hw: 15, cL: [124, 129], cR: [212, 129], lip: [168, 138], fh: [168, 82] },
  brown: { eL: [128, 107], eR: [197, 107], lid: 91, hw: 15, cL: [119, 125], cR: [208, 125], lip: [163, 130], fh: [162, 78] },
  black: { eL: [135, 108], eR: [203, 108], lid: 93, hw: 15, cL: [123, 126], cR: [212, 126], lip: [168, 133], fh: [169, 80] },
  white: { eL: [127, 110], eR: [195, 110], lid: 94, hw: 15, cL: [119, 128], cR: [206, 128], lip: [162, 130], fh: [161, 80] },
  blue: { eL: [132, 105], eR: [195, 105], lid: 89, hw: 15, cL: [121, 123], cR: [205, 123], lip: [162, 130], fh: [163, 76] },
  cream: { eL: [125, 105], eR: [195, 105], lid: 89, hw: 15, cL: [118, 123], cR: [206, 123], lip: [163, 127], fh: [160, 76] },
};
const mFace = () => M_FACE[L.outfit] || M_FACE.original;
function mPoint(name, f = mFace()) {
  switch (name) {
    case 'forehead': return f.fh;
    case 'cheekL': return f.cL;
    case 'cheekR': return f.cR;
    case 'eyeL': return f.eL;
    case 'eyeR': return f.eR;
    case 'lips': return f.lip;
    case 'hairL': return [f.eL[0] - f.hw - 30, f.lid + 40];
    case 'hairR': return [f.eR[0] + f.hw + 30, f.lid + 40];
  }
  return [160, 120];
}

// ------------------------------------------------------------- drawing
// Draws the look in mirror-canvas coordinates on any context.
function mPaintLook(g, f, done = M.done, colors = M.colors) {
  const ell = (x, y, rx, ry, color, alpha) => { g.save(); g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); };
  const midX = (f.eL[0] + f.eR[0]) / 2;
  // base layers stay off the eyes: cheeks, forehead, chin only
  const base = (color, a) => { for (const c of [f.cL, f.cR]) ell(c[0] + (c === f.cL ? 4 : -4), c[1] + 1, 11, 6, color, a); ell(f.lip[0], f.lip[1] + 9, 10, 5, color, a); };
  if (done.cushion) base('#ffe3cf', 0.28);
  if (done.powder) { base('#fff6ee', 0.2); }
  if (done.concealer) for (const e of [f.eL, f.eR]) ell(e[0], e[1] + f.hw + 3, f.hw * 0.8, 3, '#ffe6cc', 0.45);
  if (done.blush) for (const c of [f.cL, f.cR]) { const x = c[0] + (c === f.cL ? 3 : -3); ell(x, c[1], 11, 5.5, colors.blush, 0.32); ell(x, c[1], 7, 3.5, colors.blush, 0.25); }
  if (done.shadow) for (const e of [f.eL, f.eR]) ell(e[0], f.lid - 2, f.hw + 1, 4.5, colors.shadow, 0.5);
  if (done.liner || done.mascara) {
    g.save(); g.strokeStyle = '#3b1d2c'; g.lineCap = 'round';
    for (const [e, side] of [[f.eL, -1], [f.eR, 1]]) {
      const x0 = e[0] - f.hw, x1 = e[0] + f.hw, outer = side < 0 ? x0 : x1;
      if (done.liner) {
        g.lineWidth = 2.2; g.beginPath();
        g.moveTo(x0, f.lid + f.hw * 0.35); g.quadraticCurveTo(e[0], f.lid - f.hw * 0.25, x1, f.lid + f.hw * 0.35); g.stroke();
        g.beginPath(); g.moveTo(outer, f.lid + f.hw * 0.3); g.lineTo(outer + side * 5, f.lid - 2); g.stroke();   // small wing
      }
      if (done.mascara) {
        g.lineWidth = 1.6;
        for (let i = 0; i < 3; i++) { const x = outer - side * (2 + i * 4), y = f.lid + (i ? 0 : 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + side * 3, y - 5); g.stroke(); }
      }
    }
    g.restore();
  }
  if (done.lip) { ell(f.lip[0], f.lip[1], 6.5, 3.2, colors.lip, 0.85); ell(f.lip[0] - 2, f.lip[1] - 1, 2, 1, '#ffffff', 0.5); }
  if (done.skin) for (const c of [f.cL, f.cR]) ell(c[0] + (c === f.cL ? 3 : -3), c[1] - 9, 4, 2, '#ffffff', 0.55);  // dewy glow
  if (done.brush) { g.save(); g.strokeStyle = 'rgba(255,236,226,.55)'; g.lineWidth = 2; for (const p of [mPoint('hairL', f), mPoint('hairR', f)]) { g.beginPath(); g.moveTo(p[0] - 2, p[1] - 14); g.quadraticCurveTo(p[0] + 3, p[1], p[0] - 1, p[1] + 14); g.stroke(); } g.restore(); }
  if (done.spray) { g.save(); g.fillStyle = '#fff3de'; g.font = '16px monospace'; for (const [dx, dy] of [[-62, -24], [60, -16], [-54, 34], [58, 40]]) g.fillText('✧', midX + dx, f.lid + dy); g.restore(); }
}
// Sprite + look at the sprite's native size (used by the mirror reflection).
function mLookCanvas(im, done = M.done) {
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const s = 350 / im.naturalHeight, offX = 160 - (im.naturalWidth * s) / 2;
  g.setTransform(1 / s, 0, 0, 1 / s, -offX / s, 13 / s);
  mPaintLook(g, mFace(), done);
  return c;
}
function mDrawTo(canvas, done) {
  if (!canvas || !M.image) return;
  const g = canvas.getContext('2d'), im = M.image, h = 350, w = (im.naturalWidth / im.naturalHeight) * h;
  g.clearRect(0, 0, 320, 270); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(im, 160 - w / 2, -13, w, h);
  mPaintLook(g, mFace(), done);
}
function mDraw() { mDrawTo(l$('mCanvas'), M.done); }

// ----------------------------------------------------------------- flow
const mOldMakeup = startMakeup;
startMakeup = function () {
  if (currentMap !== 'room') { mOldMakeup(); return; }
  if (V.busy) return;
  dialog = null; di = 0; window._makeupDialogue = false; window._standAfterMakeup = false;
  l$('makeupScene').classList.remove('on');
  M.fromPose = P.pose !== 'stand';
  vBegin('room-makeup');
  L.page = 'makeup';
  M.taps.clear(); M.clearArmed = false;
  M.tool = M_STEPS.find(k => !M.done[k]) || 'skin';
  l$('lBubble').hidden = false; l$('lBubble').classList.add('mOpen');
  l$('lTitle').textContent = mText().title;
  l$('lContent').className = '';
  l$('lContent').innerHTML = '<div class="mLayout"><div class="mMirror"><div class="mFace"><canvas id="mCanvas" width="320" height="270" role="img" aria-label="Wajah Zila di cermin"></canvas><div id="mTargets"></div><img id="mHand" alt=""></div><p id="mCount" aria-live="polite"></p><div id="mColors"></div></div><div id="mTools" aria-label="Alat makeup"></div></div>';
  for (const [k, [name, , order]] of Object.entries(M_TOOLS)) {
    const b = document.createElement('button');
    b.dataset.tool = k;
    b.innerHTML = (order ? '<b class="mOrder" aria-hidden="true">' + order + '</b>' : '') + '<img alt="" src="' + M_ART[k] + '"><span>' + name + '</span><i aria-hidden="true"></i>';
    b.setAttribute('aria-label', name + (order ? ', langkah ' + order : ''));
    b.onclick = () => mSelect(k);
    l$('mTools').append(b);
  }
  mSelect(M.tool, Object.keys(M.done).length ? mText().resume : mText().start);
  const token = ++M.token;
  vLoad(lURL(L.outfit)).then(im => { if (token !== M.token) return; M.image = im; mDraw(); }).catch(() => {
    // missing outfit art: fall back to the default face instead of an empty mirror
    vLoad(lURL('original')).then(im => { if (token === M.token) { M.image = im; mDraw(); } }).catch(() => { });
  });
  l$('lClose').focus();
};

function mMainButtons() {
  lButtons([
    ['Selesai · lihat hasil', mFinish],
    [M.clearArmed ? 'Yakin, hapus semua' : 'Bersihkan semua', () => {
      if (!M.clearArmed) { M.clearArmed = true; lSay(mText().clearAsk); mMainButtons(); return; }
      M.clearArmed = false; M.done = {}; M.taps.clear(); mSave(); mSelect(M.tool, mText().cleared); mDraw();
    }],
  ]);
}
function mSelect(k, say) {
  l$('lTitle').textContent = mText().title;
  M.clearArmed = false; mMainButtons();
  clearTimeout(M.timer);
  M.tool = k; M.taps.clear();
  l$('mHand').style.opacity = 0;
  document.querySelectorAll('#mTools button').forEach(b => {
    const on = b.dataset.tool === k;
    b.classList.toggle('selected', on); b.setAttribute('aria-pressed', String(on));
    b.querySelector('i').textContent = M.done[b.dataset.tool] ? '✓' : '';
  });
  lSay(say || mText().tools[k]);
  mTargets(); mColors(); mCount();
}
function mCount() {
  const n = M_STEPS.filter(k => M.done[k]).length;
  l$('mCount').textContent = (n ? mText().saved + ' · ' + n + '/11 langkah' : mText().unsaved + ' · 0/11') + ' · urutan bebas';
}
function mTargets() {
  const box = l$('mTargets'); box.replaceChildren();
  for (const k of M_TOOLS[M.tool][1]) {
    const [x, y] = mPoint(k), b = document.createElement('button');
    b.className = 'mTarget' + (M.taps.has(k) ? ' used' : '');
    b.style.left = (x / 320) * 100 + '%'; b.style.top = (y / 270) * 100 + '%';
    b.innerHTML = '<span aria-hidden="true">' + (M.taps.has(k) ? '✓' : '+') + '</span>';
    b.setAttribute('aria-label', M_POINT_NAMES[k] + (M.taps.has(k) ? ', sudah' : ''));
    b.disabled = M.taps.has(k);
    b.onclick = () => mApply(k);
    box.append(b);
  }
}
function mColors() {
  const box = l$('mColors'); box.replaceChildren();
  const k = M.tool;
  if (!['blush', 'shadow', 'lip'].includes(k)) return;
  const palette = k === 'blush' ? [['Rose', '#c85d7c'], ['Peach', '#dc926c'], ['Berry', '#a64b72']]
    : k === 'shadow' ? [['Mauve', '#ad7894'], ['Coklat', '#94674f'], ['Champagne', '#d4b085']]
      : [['Maroon', '#8b2c46'], ['Rose', '#a63f62'], ['Nude', '#b77b69']];
  for (const [label, color] of palette) {
    const b = document.createElement('button');
    b.textContent = label; b.className = M.colors[k] === color ? 'selected' : '';
    b.setAttribute('aria-pressed', String(M.colors[k] === color));
    b.style.borderBottomColor = color; b.style.borderBottomWidth = '5px';
    b.onclick = () => { M.colors[k] = color; mSave(); mColors(); mDraw(); };
    box.append(b);
  }
}
function mApply(point) {
  if (L.page !== 'makeup' || !M_TOOLS[M.tool][1].includes(point) || M.taps.has(point)) return;
  M.taps.add(point);
  const [x, y] = mPoint(point), hand = l$('mHand');
  hand.src = M_ART[M.tool];
  hand.style.left = ((x + 12) / 320) * 100 + '%'; hand.style.top = ((y - 12) / 270) * 100 + '%';
  hand.style.opacity = 1; hand.classList.remove('mSwipe'); void hand.offsetWidth; hand.classList.add('mSwipe');
  clearTimeout(M.timer);
  M.timer = setTimeout(() => { if (l$('mHand')) l$('mHand').style.opacity = 0; }, 700);
  const need = M_TOOLS[M.tool][1].length;
  if (M.tool === 'remove') { M.done = {}; mSave(); mDraw(); lSay(mText().removed); }
  else if (M.taps.size === need) { M.done[M.tool] = true; mSave(); mDraw(); lSay(mText().done[M.tool]); }
  else lSay(mText().oneMore(M.taps.size + '/' + need));
  document.querySelectorAll('#mTools button').forEach(b => b.querySelector('i').textContent = M.done[b.dataset.tool] ? '✓' : '');
  mTargets(); mCount();
}
// Result: before / after, then keep going, look in the mirror, or stop.
function mFinish() {
  const n = M_STEPS.filter(k => M.done[k]).length;
  l$('lTitle').textContent = mText().finishTitle;
  l$('mTargets').replaceChildren(); l$('mHand').style.opacity = 0;
  const lay = l$('lContent').querySelector('.mLayout');
  if (lay && n) {
    lay.insertAdjacentHTML('beforebegin', '<div class="mResult"><figure><canvas id="mBefore" width="320" height="270"></canvas><figcaption>Sebelum</figcaption></figure><span aria-hidden="true">→</span><figure><canvas id="mAfter" width="320" height="270"></canvas><figcaption>Sesudah · ' + n + '/11</figcaption></figure></div>');
    lay.hidden = true;
    mDrawTo(l$('mBefore'), {}); mDrawTo(l$('mAfter'), M.done);
  }
  lSay(n ? ZILA_LINES.makeup.finish[n % ZILA_LINES.makeup.finish.length] : mText().finishEmpty);
  const back = () => { l$('lContent').querySelector('.mResult')?.remove(); if (lay) lay.hidden = false; mSelect(M.tool); };
  lButtons([['Lanjut dandan', back], ['Ngaca', () => { lMirror(); }], ['Udah, selesai', () => vEnd()]]);
}

// Mirror reflection shows the current look (same drawing as the vanity).
if (typeof lMirror === 'function') {
  const mOldMirror = lMirror;
  lMirror = function () {
    L.page = 'mirror';
    l$('lBubble').classList.remove('mOpen');
    mOldMirror.apply(this, arguments);
    if (!M_STEPS.some(k => M.done[k])) return;
    const token = M.token;
    vLoad(lURL(L.outfit)).then(im => {
      const ref = l$('lContent').querySelector('.lReflection');
      if (ref && token === M.token) ref.src = mLookCanvas(im).toDataURL();
    }).catch(() => { });
  };
}

const mEnd = vEnd;
vEnd = function () {
  const was = L.page === 'makeup' || l$('lBubble').classList.contains('mOpen');
  if (was) { ++M.token; clearTimeout(M.timer); }
  mEnd();
  l$('lBubble').classList.remove('mOpen');
  if (M.fromPose) { standFromPose('vanity'); M.fromPose = false; }
};
// The original close button held the old function directly; route through the current cleanup.
l$('lClose').onclick = () => vEnd();
const mInteract = interact;
interact = function () { if (currentMap === 'room' && !dialog && !vBusy() && ROOM_NEAREST()?.id === 'vanity') { startMakeup(); return; } mInteract(); };
