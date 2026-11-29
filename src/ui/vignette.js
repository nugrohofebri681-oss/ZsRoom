/* Interaction vignette: a framed pop-up illustration shown above the dialogue while Zila is busy
   with something (sitting at the desk, petting Oyen...). Replaces drawing pose sprites on top of
   the room painting. Art comes from assets/img/vignettes/<id>.webp once delivered (listed in
   ZR.data.VIGNETTES_DELIVERED); until then the original v8.1 pose is shown as interim art. */
(function () {
  'use strict';
  const V = { current: null };
  const el = () => ZR.$('vignette');

  /* returns { src, interim } or null when there is nothing to show for this id */
  V.art = function (id) {
    const def = ZR.data.VIGNETTES[id];
    if (!def) return null;
    if (ZR.data.VIGNETTES_DELIVERED.includes(id)) return { src: `assets/img/vignettes/${id}.webp`, interim: false };
    if (def.interim) return { src: def.interim, interim: true };
    return null;
  };
  V.show = function (id) {
    const art = V.art(id), box = el();
    if (!art) return V.hide();
    if (V.current === id) return;
    V.current = id;
    const img = box.querySelector('img');
    img.src = art.src; img.alt = ZR.data.VIGNETTES[id].caption;
    box.classList.toggle('interim', art.interim);
    ZR.$('vigCaption').textContent = ZR.data.VIGNETTES[id].caption;
    box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
    box.setAttribute('aria-hidden', 'false');
    ZR.emit('vignette:show', id);
  };
  V.hide = function () {
    V.current = null;
    const box = el(); box.classList.remove('on'); box.setAttribute('aria-hidden', 'true');
  };
  /* run fn() with a vignette shown; always hides afterwards */
  V.during = async function (id, fn) {
    V.show(id);
    try { return await fn(); } finally { V.hide(); }
  };
  ZR.vignette = V;
})();
