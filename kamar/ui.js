/* ZUI — shared presentation for the bedroom: portrait, activity sheet, moment card.
 *
 * One component, three sizes (docs/og-room/UI_SYSTEM.md):
 *   micro    short line in the room bubble (room.js draws it with ZUI.portrait)
 *   activity ZUI.sheet({...})  — 2-4 verbs, one illustrated preview, live state
 *   moment   ZUI.moment({...}) — a high-value card, closes on any tap
 *
 * Portraits: ZUI.PORTRAITS maps who -> expression -> image URL (fixed overrides).
 * Zila's 15 Policy R portraits (Codex PR #132; lossless masters assets/potret/zila-<key>.webp, runtime
 * copies 256 px assets/potret/ui/ from tools/inti/build_potret.py; status review, approved:false) come from POTRET below: shown in ?seni=review,
 * and to players once the owner approves them; Pink original only (the portrait
 * wears it). Otherwise ZUI.portrait() draws the monogram crest with the
 * expression as a label. Never a crop of the walk sprite or of a scene.
 *
 * Loaded after kamar/dialog.js and before room.js. Uses vBegin / vEnd from the
 * base game so movement, the A button and other overlays stay locked while a
 * sheet or card is open.
 */
const ZUI = (() => {
  'use strict';
  const shell = document.getElementById('shell') || document.body;
  // expression keys: docs/character/ZILA_PERSONALITY_BIBLE.md §4 (Policy R); a key without its portrait shows 'netral' art
  const EXPR = { netral: 'netral', senang: 'senang', malu: 'malu', fokus: 'fokus', capek: 'capek', sedih: 'sedih', kaget: 'kaget',
    antusias: 'antusias', girang: 'girang', iseng: 'iseng', jahil: 'jahil', ketawa: 'ketawa', penasaran: 'penasaran', kesal: 'kesal', puas: 'puas', ngantuk: 'ngantuk' };
  const PEOPLE = { zila: { name: 'ZILA', mono: 'Z' }, febri: { name: 'FEBRI', mono: 'F' } };
  // who -> expression -> url (approved art only). Example once delivered:
  //   zila: { netral: 'assets/potret/zila-netral.webp', senang: 'assets/potret/zila-senang.webp' }
  const PORTRAITS = { zila: {}, febri: {} };
  // Policy R portraits per outfit. 'original' (Pink, #132) is built in; other outfits come from assets/potret/ui/manifest.json
  // (K2: Codex adds "<outfit>": { dir, keys, status, approved }). An outfit without its own portraits shows none: the
  // Pink face is never borrowed for another outfit. Owner gate per outfit: players need status lolos + approved:true.
  const POTRET = { status: 'review', approved: false, outfit: 'original', dir: 'assets/potret/ui/zila-',
    keys: ['netral', 'senang', 'antusias', 'girang', 'iseng', 'jahil', 'ketawa', 'penasaran', 'kaget', 'malu', 'kesal', 'puas', 'fokus', 'capek', 'ngantuk'] };
  POTRET.outfits = { original: { dir: POTRET.dir, keys: POTRET.keys, get status() { return POTRET.status; }, get approved() { return POTRET.approved; } } };
  // an outfit delivered with the 8 core faces first (AUDIT_K2_OUTFIT.md): the other keys use the nearest core face of the SAME outfit
  const INTI = { antusias: 'senang', puas: 'senang', girang: 'ketawa', jahil: 'iseng', penasaran: 'netral', fokus: 'netral', capek: 'ngantuk', sedih: 'malu' };
  fetch('assets/potret/ui/manifest.json').then(r => r.ok ? r.json() : null).then(m => {
    for (const [o, v] of Object.entries((m && m.outfits) || {})) if (o !== 'original' && v && v.dir && Array.isArray(v.keys)) POTRET.outfits[o] = v;
  }).catch(() => {});
  // the face that fits a spoken line (RPG dialog / barks): a small keyword table, not an emotion engine. The first rule
  // that matches wins; no match keeps the caller's default (mood, scene). Bible §5 vocabulary.
  const EXPR_DARI = [
    [/\b(ha){2,}|PRANK/i, 'ketawa'], [/EH\?!|\bEH\b|kaget/, 'kaget'], [/zzz|bobo|ngantuk|nguap/i, 'ngantuk'],
    [/capek|pegel|lelah|mumang/i, 'capek'], [/\b(malu|ihh)\b|jangan diliatin/i, 'malu'],
    [/isss+ (gemes|lucu)|lucu ka?li+|gemes/i, 'girang'], [/\bisss+\b|manyun|ngambek/i, 'kesal'],
    [/[A-Z]{4,}/, 'antusias'], [/^wa+w\b|yeh+h|yeay/i, 'antusias'], [/hehe/i, 'iseng'],
    [/^emm+|\?\s*$|apa (ya+|itu)|penasaran/i, 'penasaran'], [/enak|wangi|cakep|beres|seger|kenyang|suka\b/i, 'puas'],
  ];
  // explicit first: a line tagged in kamar/dialog.js (ZILA_EKSPRESI) shows that face; the keyword rules above are
  // only the fallback for untagged lines, so a sentence never picks a face by accident when it has its own
  function exprDari(text, def = 'netral') { const t = String(text || ''); if (typeof ZILA_EKSPRESI === 'object' && ZILA_EKSPRESI[t]) return ZILA_EKSPRESI[t]; for (const [re, e] of EXPR_DARI) if (re.test(t)) return e; return def; }
  function potret(who, expr) {
    const own = PORTRAITS[who] || {}; if (own[expr] || own.netral) return own[expr] || own.netral;
    if (who !== 'zila') return null;
    const seni = typeof ZSeni === 'object' ? ZSeni : null;
    const o = POTRET.outfits[seni ? seni.outfit() : 'original'];
    if (!o || !((o.status === 'lolos' && o.approved === true) || (seni && seni.mode !== 'pemain' && (o.status === 'review' || o.status === 'lolos')))) return null;
    const k = o.keys.includes(expr) ? expr : o.keys.includes(INTI[expr]) ? INTI[expr] : 'netral';
    return o.dir + k + '.webp';
  }

  // ------------------------------------------------------------ icons
  // Simple line icons in one stroke weight, so every action reads the same.
  const PATHS = {
    laptop: 'M5 6h14v9H5zM3 18h18l-2-3H5z',
    journal: 'M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M10 8h5M10 12h5',
    photo: 'M4 6h16v13H4zM4 15l4-4 4 4 3-3 5 5M15 9.5h.01',
    focus: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
    close: 'M6 6l12 12M18 6L6 18',
    back: 'M14 6l-6 6 6 6',
    next: 'M10 6l6 6-6 6',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    moon: 'M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z',
    phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
    rest: 'M3 17h18M5 17v-5h14v5M7 12V9h4v3',
    call: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',
    sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
    pen: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
  };
  const icon = name => '<svg class="zuI" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (PATHS[name] || PATHS.sparkle) + '"/></svg>';
  const CLIP = '<svg class="clip" viewBox="0 0 20 20" aria-hidden="true"><g fill="#ffb3cf" stroke="#1a0d1c" stroke-width="1.2">' +
    [0, 72, 144, 216, 288].map(a => '<ellipse cx="10" cy="5.2" rx="3.3" ry="4.4" transform="rotate(' + a + ' 10 10)"/>').join('') +
    '</g><circle cx="10" cy="10" r="2.4" fill="#ffe6ef" stroke="#1a0d1c" stroke-width="1"/></svg>';

  // ---------------------------------------------------------- portrait
  function portrait({ who = 'zila', expr = 'netral', size = '', label = true } = {}) {
    const el = document.createElement('div');
    setPortrait(el, { who, expr, size, label });
    return el;
  }
  function setPortrait(el, { who = el.dataset.who || 'zila', expr = 'netral', size, label = true }) {
    expr = EXPR[expr] || 'netral';
    const url = potret(who, expr), key = who + '|' + expr + '|' + label + '|' + (url || '');
    if (size !== undefined) el.className = 'zuPortrait' + (size ? ' ' + size : '');
    if (el.dataset.key === key) return el;
    el.dataset.key = key; el.dataset.who = who; el.dataset.expr = expr;
    const p = PEOPLE[who] || PEOPLE.zila;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', p.name[0] + p.name.slice(1).toLowerCase() + ', ' + expr);
    el.innerHTML = (url ? '<img alt="" src="' + url + '">' : '<span class="mono">' + p.mono + '</span>') +
      (who === 'zila' ? CLIP : '') + (label ? '<span class="expr">' + expr + '</span>' : '');
    return el;
  }

  // ------------------------------------------------------------- sheet
  shell.insertAdjacentHTML('beforeend',
    '<section id="zuSheet" role="dialog" aria-modal="true" aria-labelledby="zuTitle"><div class="zuCard">' +
    '<header class="zuHead"><div class="txt"><div class="zuKicker" id="zuKicker"></div><div class="zuTitle" id="zuTitle"></div></div>' +
    '<button class="zuClose" id="zuClose" aria-label="Tutup">' + icon('close') + '</button></header>' +
    '<div class="zuMain" id="zuMain"><div class="zuArt" id="zuArt"></div><div class="zuCol">' +
    '<p class="zuLine" id="zuLine" aria-live="polite"><b>ZILA</b><span></span></p>' +
    '<div class="zuBody" id="zuBody"></div><div class="zuActs" id="zuActs"></div></div></div></div></section>' +
    '<section id="zuMoment" role="dialog" aria-modal="true" aria-label="Momen"><div class="zuMCard" id="zuMCard"></div></section>');
  const $ = id => document.getElementById(id);
  const sheetEl = $('zuSheet'), momentEl = $('zuMoment');
  const headPortrait = portrait({ who: 'zila', expr: 'netral' });
  sheetEl.querySelector('.zuHead').prepend(headPortrait);

  let current = null;              // { onClose }
  const api = {
    line(text, expr) {
      $('zuLine').lastChild.textContent = text;
      if (expr) setPortrait(headPortrait, { expr });
      return api;
    },
    expr(e) { setPortrait(headPortrait, { expr: e }); return api; },
    art(node, tag) {
      const a = $('zuArt'); a.replaceChildren(); a.hidden = !node;
      a.classList.toggle('free', !!node && node.classList && node.classList.contains('zuPolaroid'));
      $('zuMain').classList.toggle('noart', !node);
      if (node) { a.append(node); if (tag) a.insertAdjacentHTML('beforeend', '<span class="tag"></span>'), a.lastChild.textContent = tag; }
      return api;
    },
    body(node) {
      const b = $('zuBody'); b.replaceChildren(); if (typeof node === 'string') b.innerHTML = node; else if (node) b.append(node);
      $('zuMain').classList.toggle('hasBody', !!node && !(node.classList && node.classList.contains('zuPager')));
      return api;
    },
    actions(list) {
      $('zuActs').replaceChildren(...list.map(a => {
        const b = document.createElement('button');
        b.className = 'zuAct' + (a.primary ? ' primary' : '') + (a.done ? ' done' : '') + (a.ghost ? ' ghost' : '') + (a.wide ? ' wide' : '');
        b.type = 'button'; if (a.id) b.dataset.act = a.id; b.disabled = !!a.disabled;
        b.innerHTML = (a.icon ? icon(a.icon) : '') + '<span><span class="l"></span>' + (a.sub ? '<small></small>' : '') + '</span>';
        b.querySelector('.l').textContent = a.label; if (a.sub) b.querySelector('small').textContent = a.sub;
        b.onclick = () => a.fn && a.fn(b);
        return b;
      }));
      return api;
    },
    title(kicker, title) { $('zuKicker').textContent = kicker || ''; $('zuTitle').textContent = title || ''; return api; },
    focus() { (sheetEl.querySelector('.zuAct:not([disabled])') || $('zuClose')).focus({ preventScroll: true }); return api; },
    close() { if (sheetEl.classList.contains('on')) vEnd(); },
    get open() { return sheetEl.classList.contains('on'); },
  };
  function sheet({ kicker, title, who = 'zila', expr = 'netral', line = '', art = null, tag = '', body = null, actions = [], onClose } = {}) {
    if (typeof vBusy === 'function' && vBusy() && !sheetEl.classList.contains('on')) return null;
    if (!sheetEl.classList.contains('on')) vBegin('zui-sheet');
    current = { onClose };
    setPortrait(headPortrait, { who, expr });
    $('zuLine').firstChild.textContent = (PEOPLE[who] || PEOPLE.zila).name;
    api.title(kicker, title).line(line).art(art, tag).body(body).actions(actions);
    sheetEl.classList.add('on');
    sheetEl.querySelector('.zuMain').scrollTop = 0;
    api.focus();
    return api;
  }
  $('zuClose').onclick = () => api.close();
  sheetEl.addEventListener('pointerdown', e => { if (e.target === sheetEl) api.close(); });

  // ------------------------------------------------------------ moment
  function moment({ kicker = '', title = '', who = 'zila', expr = 'senang', text = '', list = null, art = null, stamp = '', foot = 'ketuk di mana saja untuk lanjut', onClose } = {}) {
    if (typeof vBusy === 'function' && vBusy()) return false;
    vBegin('zui-moment');
    current = { onClose };
    const c = $('zuMCard'); c.replaceChildren();
    c.insertAdjacentHTML('beforeend', '<span class="sp" style="left:-12px;top:18%">✦</span><span class="sp" style="right:-10px;top:52%;animation-delay:.6s">✧</span>' +
      (stamp ? '<span class="stamp"></span>' : '') + '<div class="mHead"><div><div class="zuKicker"></div><h3></h3></div></div>');
    if (stamp) c.querySelector('.stamp').textContent = stamp;
    c.querySelector('.mHead').prepend(portrait({ who, expr, size: '' }));
    c.querySelector('.zuKicker').textContent = kicker; c.querySelector('h3').textContent = title;
    if (art) { const a = document.createElement('div'); a.className = 'mArt'; a.append(art); c.append(a); }
    if (text) { const p = document.createElement('p'); p.textContent = text; c.append(p); }
    if (list) {
      const ul = document.createElement('ul');
      for (const [t, done] of list) { const li = document.createElement('li'); li.textContent = (done ? '✓ ' : '○ ') + t; if (done) li.className = 'done'; ul.append(li); }
      c.append(ul);
    }
    const s = document.createElement('small'); s.textContent = foot; c.append(s);
    momentEl.classList.add('on');
    return true;
  }
  momentEl.addEventListener('click', () => vEnd());

  // ------------------------------------------------------ lifecycle
  const prevEnd = vEnd;
  vEnd = function () {
    const was = current; current = null;
    sheetEl.classList.remove('on'); momentEl.classList.remove('on');
    const r = prevEnd.apply(this, arguments);
    if (was && was.onClose) try { was.onClose(); } catch (e) { console.error(e); }
    return r;
  };
  const prevBusy = vBusy;
  vBusy = function () { return sheetEl.classList.contains('on') || momentEl.classList.contains('on') || prevBusy.apply(this, arguments); };
  addEventListener('keydown', e => {
    const s = sheetEl.classList.contains('on'), m = momentEl.classList.contains('on');
    if (!s && !m) return;
    if (e.code === 'Escape' || (m && ['KeyE', 'Space', 'Enter'].includes(e.code))) { e.preventDefault(); e.stopImmediatePropagation(); vEnd(); return; }
    if (s && e.code === 'Tab') {                               // keep focus inside the sheet
      const f = [...sheetEl.querySelectorAll('button:not([disabled])')]; if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      return;
    }
    if (['KeyE', 'Space'].includes(e.code) && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  // ------------------------------------------------- room-art helper
  // Draws a region of an already-loaded image (the room background) into a canvas,
  // so activity previews reuse approved room art instead of new placeholder art.
  function crop(src, sx, sy, sw, sh, w = 500, glow) {
    const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * sh / sw);
    const g = c.getContext('2d');
    const paint = im => {
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height);
      if (glow) glow(g, c.width / sw, sx, sy);
    };
    const im = typeof src === 'string' ? Object.assign(new Image(), { src }) : src;
    if (im.complete && im.naturalWidth) paint(im); else im.addEventListener('load', () => paint(im), { once: true });
    c.repaint = () => im.complete && im.naturalWidth && paint(im);
    return c;
  }

  return { portrait, setPortrait, sheet, moment, icon, crop, PORTRAITS, POTRET, potret, exprDari, EXPR, get sheetApi() { return api; } };
})();
