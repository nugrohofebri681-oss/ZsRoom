/* Dialogue: DOM box (crisp text, wraps — fixes the original canvas text overflowing the box),
   typewriter, speaker name + portrait, choices with keyboard/pad/touch, promise-based API. */
(function () {
  'use strict';
  const PORTRAITS = {
    Zila: 'assets/img/ui/portrait_zila.png',
    Oyen: 'assets/img/ui/portrait_oyen.png',
    'Karyawan Mixue': 'assets/img/ui/portrait_mixue_staff.png'
  };
  const box = () => ZR.$('dialog');
  let queue = [], cur = null, shown = 0, typing = false, resolveFn = null, choiceState = null, acc = 0;

  function setSpeaker(who) {
    ZR.$('dName').textContent = who || '';
    const port = PORTRAITS[who];
    const wrap = box().querySelector('.dportrait');
    box().classList.toggle('noport', !who);
    if (port) { wrap.innerHTML = '<img alt="">'; wrap.firstChild.src = port; wrap.firstChild.alt = 'Potret ' + who; }
    else if (who) wrap.innerHTML = `<div class="initial">${ZR.esc(who[0])}</div>`;
  }
  function norm(l) {
    if (typeof l === 'string') {
      const m = /^(Zila|Febri|Karyawan Mixue|Oyen|Kak Naya|Bang Rafi|Bu Rini|Dek Salsa): (.*)$/.exec(l);
      return m ? { who: m[1], text: m[2] } : { who: 'Zila', text: l };
    }
    return Object.assign({ who: 'Zila' }, l);
  }
  function showLine() {
    cur = queue.shift();
    setSpeaker(cur.who);
    ZR.$('dText').textContent = ''; ZR.$('dChoices').innerHTML = '';
    shown = 0; typing = true; acc = 0;
    ZR.$('dNext').style.visibility = 'hidden';
    box().classList.remove('hidden');
    ZR.emit('dialog:line', cur);
  }
  function finishTyping() {
    typing = false; ZR.$('dText').textContent = cur.text;
    ZR.$('dNext').style.visibility = choiceState ? 'hidden' : 'visible';
    if (choiceState && !queue.length) renderChoices();
  }
  function close() {
    box().classList.add('hidden'); cur = null; choiceState = null;
    const r = resolveFn; resolveFn = null; r && r();
  }

  const dlg = {};
  dlg.open = () => !!cur;
  dlg.say = function (lines, opts = {}) {
    if (!Array.isArray(lines)) lines = [lines];
    return new Promise((res) => {
      queue = lines.map(norm); resolveFn = res; choiceState = null;
      if (!queue.length) return res();
      showLine();
    });
  };
  dlg.choose = function (prompt, options, who = 'Zila') {
    return new Promise((res) => {
      queue = []; choiceState = { options, idx: options.findIndex((o) => !o.disabled), res };
      cur = norm(typeof prompt === 'string' ? { who, text: prompt } : prompt);
      setSpeaker(cur.who);
      ZR.$('dText').textContent = ''; ZR.$('dChoices').innerHTML = '';
      shown = 0; typing = true; acc = 0;
      ZR.$('dNext').style.visibility = 'hidden';
      box().classList.remove('hidden');
    });
  };
  function renderChoices() {
    const c = ZR.$('dChoices'); c.innerHTML = '';
    choiceState.options.forEach((o, i) => {
      const b = document.createElement('button');
      b.textContent = `${i + 1}. ${o.label}`; b.disabled = !!o.disabled;
      b.addEventListener('click', (e) => { e.stopPropagation(); pick(i); });
      c.appendChild(b);
    });
    focusChoice();
  }
  function focusChoice() {
    const bs = ZR.$('dChoices').children;
    [...bs].forEach((b, i) => b.classList.toggle('focus', i === choiceState.idx));
  }
  function pick(i) {
    const o = choiceState.options[i]; if (!o || o.disabled) return;
    ZR.audio.sfx('select');
    const res = choiceState.res; choiceState = null;
    box().classList.add('hidden'); cur = null;
    res(o.value !== undefined ? o.value : i);
  }
  dlg.advance = function () {
    if (!cur) return false;
    if (typing) { finishTyping(); return true; }
    if (choiceState) { if (choiceState.idx >= 0) pick(choiceState.idx); return true; }
    ZR.audio.sfx('blip');
    if (queue.length) showLine(); else close();
    return true;
  };
  dlg.update = function (dt) {
    if (!cur || !typing) return;
    const speed = ZR.state.settings.textSpeed;
    if (speed >= 4 || ZR.state.settings.reducedMotion) return finishTyping();
    acc += dt * 42 * speed;
    const n = Math.min(cur.text.length, Math.floor(acc));
    if (n !== shown) {
      shown = n; ZR.$('dText').textContent = cur.text.slice(0, n);
      if (n % 2 === 0) ZR.audio.sfx('blip');
    }
    if (shown >= cur.text.length) finishTyping();
  };
  ZR.on('input:nav', (d) => {
    if (!choiceState || typing) return;
    const n = choiceState.options.length; let i = choiceState.idx;
    for (let k = 0; k < n; k++) { i = (i + d + n) % n; if (!choiceState.options[i].disabled) break; }
    choiceState.idx = i; focusChoice(); ZR.audio.sfx('blip');
  });
  ZR.on('input:hotbar', (n) => { if (choiceState && !typing && n >= 1 && n <= choiceState.options.length) pick(n - 1); });
  document.addEventListener('DOMContentLoaded', () => {
    box().addEventListener('click', () => { if (!choiceState) dlg.advance(); });
  });
  ZR.dlg = dlg;
})();
