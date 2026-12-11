/* Owner rule Q on the older activity popups (vAction, the hug in Jogja / Sabang). No new art, only what is made:
 *  - a pose made for the activity (assets/bersama/aksi-zila-*, sabang/aksi-pantai-*) is shown still: the CSS wobble
 *    that rotated / shifted the whole picture (vTaste, vWave, vStretch) is a simple transform of a still image -> off
 *  - an activity without a pose made for it (tidy, breathe, steam, makeup from the menu) no longer shows the walking
 *    sprite standing in, and the emoji / CSS stand-in props (books, dimsum, steam, sparkle, CSS box) are hidden; the
 *    card keeps its text, steps, progress and the breathing guide circle (UI, not art); an empty stage folds away
 *  - the hug: instead of two walking sprites slid together and tilted, the hug illustration made for that place
 *    (assets/<jogja|sabang>/foto-peluk.webp), still, with a fade-in
 * New poses / animations for these activities are Codex work (docs/WORKFLOW_SENI.md, batch issues).
 */
(() => {
  'use strict';
  const css = document.createElement('style');
  css.textContent = '.vActionStage img,#vActionZila{animation:none!important}' +
    '.vActionStage .vProp,.vActionStage .vSteam,.vActionStage .vMakeup,.vActionStage .vBox{display:none!important}' +
    '#vActionZila.qTanpaPose{visibility:hidden}#vActionStage.qKosong{display:none}' +
    '.tHugStage.qAda #tHugZ,.tHugStage.qAda #tHugF,.tHugStage.qAda .tHeart{display:none}' +
    '.tHugStage .qPeluk{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;border-radius:14px;animation:qFade .6s ease both}' +
    '@keyframes qFade{from{opacity:0}}@media(prefers-reduced-motion:reduce){.tHugStage .qPeluk{animation:none}}';
  document.head.append(css);
  const poses = () => (currentMap === 'sabang' ? V_BEACH_ACTIONS : V_ACTIONS);
  // no pose made for it: hide the sprite; with nothing else to show (not the breathing guide) the stage folds away
  const mark = kind => { const z = v$('vActionZila'), st = v$('vActionStage'); if (z) z.classList.toggle('qTanpaPose', !poses()[kind]); if (st) st.classList.toggle('qKosong', !poses()[kind] && kind !== 'breathe'); };
  const oldAction = vAction;
  vAction = function (kind) { const r = oldAction.apply(this, arguments); if (V.mode === 'action') mark(kind); return r; };
  const oldFocus = vFocus;
  vFocus = function () { const r = oldFocus.apply(this, arguments); const z = v$('vActionZila'); if (z) z.classList.remove('qTanpaPose'); v$('vActionStage').classList.remove('qKosong'); return r; };   // the seated pose is made for it
  // the hug scene: use the place's own hug illustration when the scene opens
  const scene = document.getElementById('tHugScene');
  if (scene) new MutationObserver(() => {
    if (scene.hidden) return;
    const stage = scene.querySelector('.tHugStage'), src = (V_PHOTOS[currentMap] || {}).peluk;
    if (!stage || !src) return;
    let im = stage.querySelector('.qPeluk');
    if (!im) { im = document.createElement('img'); im.className = 'qPeluk'; im.alt = 'Zila dan Febri berpelukan'; stage.append(im); }
    im.src = src; stage.classList.add('qAda');
  }).observe(scene, { attributes: true, attributeFilter: ['hidden'] });
})();
