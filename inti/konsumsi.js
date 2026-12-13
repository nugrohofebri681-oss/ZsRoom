/* ZKonsumsi — eating / drinking any consumable item in the animated popup (P1.4C / D). One animation per tool:
 *   sedotan  cup / glass   bring the glass up, the straw to her lips, sip (the level goes down), lower it
 *   jilat    cone          bring the cone up, lick (the scoop gets smaller), lower; the last bite eats the cone
 *   sendok   sundae        the spoon dips into the cup, comes up with a spoonful, she eats, the spoon goes back
 *   gigit    snack         bring it up, bite (crumbs), lower
 * The item's own state changes at ONE cue per step (the moment she swallows), so cancelling halfway keeps what
 * was eaten and nothing more. The level is the instance in ZTas, so it is the same everywhere afterwards.
 *
 *   ZKonsumsi.buka(inst, { onLangkah(level, inst), onTaruh(inst), onSelesai(inst), taruh: 'Taruh di meja', kicker })
 *   ZKonsumsi.langkah()  .taruh()  .tutup()  .item  .sibuk  .isOpen
 *
 * Art (owner rule Q): the popup plays only with reviewed Codex frames for scene 'konsumsi-<tool>' and the outfit she
 * wears (inti/seni.js), the item drawn by the engine at the frame's hand anchor. Without them players get the short
 * form (ringkas: one step, a line, a sound). The stand-in close-up (inti/dekat.js) plays only in ?seni=sementara.
 *
 * P1.4 R: when the product's shape has reviewed WHOLE-frame art (inti/data/adegan.js -> ADEGAN.konsumsi), the step
 * plays in ZAdegan, the Oyen-style popup (inti/adegan.js): the picture is one painted sequence, the level / amount /
 * product stay here. Same steps, same cue rule, same callbacks.
 */
const ZKonsumsi = (() => {
  'use strict';
  const TOOL = {
    // Policy R (docs/character/ZILA_PERSONALITY_BIBLE.md): before = excited, while = the action, after = enjoying /
    // satisfied / a joke. line[n] = after sip / bite n; expr[n] = her face then; habis = the last one; lanjut = she
    // picks up something already started. A slot may hold alternatives: the next session of the same tool takes the
    // next one (the first session always the first), so a second cup is not a word-for-word repeat. Calm lines on
    // purpose too: she is not always loud, and not every word is stretched.
    sedotan: { verb: 'Minum', line: [['WAW, segerr kaliii!', 'Hmm, seger.', 'Enak. Pas kali dinginnya.'], ['Emmm.. manisnya pas.', 'Ini favorit aku sih.', 'Pelan-pelan aja minumnya.'],
      ['Isss dingin kali, otakku beku.', 'Brr.. dingin. Tapi enak.', 'Bentar, napas dulu hehe.'], ['Tinggal dikit.. sedot pelan-pelan.', 'Sisa dikit. Sayang kalau ditinggal.', 'Dikit lagi.. sruuut.']],
      expr: ['girang', 'puas', 'kaget', 'iseng'], start: ['Emmm.. sedotannya udah siap. Yuk!', 'Minum dulu ahh.', 'Haus. Pas banget ada ini.'],
      lanjut: ['Lanjut ahh, masih ada.', 'Masih sisa. Abisin ahh.'], habis: ['Yehhh udah abisss. Gelasnya disimpen dulu.', 'Abis. Seger.', 'Udah abis. Kok cepet yaa.'], sfx: 'sedot', ms: 2100 },
    // the cone: Zila BITES her ice cream (her habit, bible §7); the tool key stays 'jilat' for the inventory contract
    jilat: { verb: 'Gigit', line: [['Hap! Isss ngilu kaliii.. tapi enak.', 'Hap! Ngilu.. tapi ga kapok.', 'Gigit aja. Ngilunya bentar doang.'], ['Enakk kaliii. Digigit aja, lebih cepet.', 'Lembut. Vanilanya kerasa.', 'Hmm, enak.'],
      ['Eh eh, netes! Cepet-cepet.', 'Awas netes.. aman.', 'Belepotan ga? Hehe.'], ['Tinggal cone-nya. Kriuk!', 'Cone-nya renyah kali.', 'Kriuk. Bagian favorit.']],
      expr: ['ketawa', 'puas', 'kaget', 'iseng'], start: ['Es krimmm! Langsung gigit aja ahh.', 'Es krim. Gigit dari atas ahh.', 'Mumpung belum meleleh.'],
      lanjut: ['Masih ada es krimnya. Lanjut.', 'Belum abis, cepet sebelum leleh.'], habis: ['Yehhh abisss, cone-nya juga. Kenyang hehe.', 'Abis. Enak.', 'Udah. Pengen lagi sih.'], sfx: 'gigit', ms: 1800 },
    sendok: { verb: 'Suap', line: [['Topping dulu dong, yang paling enak.', 'Suapan pertama, topping-nya dulu.', 'Hmm, mulai dari pinggir.'], ['Lembut kaliii.', 'Lembut.', 'Enak ternyata.'],
      ['Emmm.. satu sendok lagi boleh kan?', 'Satu lagi. Eh dua deh.', 'Pelan-pelan, biar lama.'], ['Hampir abis.. kok cepet sih 😭', 'Tinggal sedikit.', 'Sisa dikit, dikerok aja.']],
      expr: ['iseng', 'puas', 'penasaran', 'kesal'], start: ['Sundae! Mana sendoknya.. nah.', 'Sundae. Duduk manis dulu.', 'Yang ini dimakan pelan-pelan.'],
      lanjut: ['Sundae-nya masih ada. Lanjut.', 'Sisa tadi. Sayang kalau leleh.'], habis: ['Abisss. Cup-nya bersih kali, kayak dicuci hehe.', 'Abis. Kenyang.', 'Udah. Enak tadi.'], sfx: 'sendok', ms: 1700 },
    gigit: { verb: 'Gigit', line: ['Kriuk! Enak.', 'Emmm.. wangi kaliii.', 'Satu gigitan lagi. Terakhir. Beneran.'],
      expr: ['senang', 'puas', 'iseng'], start: 'Emmm, wangi. Laper jadinya.', habis: 'Abisss. Enakk kaliii.', sfx: 'gigit', ms: 1500 },
  };
  // the session of each tool (0 = the first): picks the alternative of every slot that holds more than one
  const sesi = {}, pilih = (x, n) => (Array.isArray(x) ? x[n % x.length] : x);
  const putaran = i => sesi[kons(i).tool] || 0;
  // opening a fresh one starts the next session of its tool; one already started gets a 'lanjut' line instead
  function awal(i) {
    const T = tool(i), t = kons(i).tool, baru = i.level == null || i.level >= 0.999;
    if (baru) sesi[t] = sesi[t] == null ? 0 : sesi[t] + 1;
    return !baru && T.lanjut ? pilih(T.lanjut, putaran(i)) : pilih(T.start, putaran(i));
  }
  const W = 480, H = 360, K = 1.5, TOP = 22, CX = 236;
  let cur = null, cb = {}, api = null, mv = null, ad = null;   // ad: the ZAdegan scene config while it is the popup      // mv: the current motion {kind, t0, ms, from, to}
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const kons = i => (ZItem.def(i.type) || {}).konsumsi || { tool: 'sedotan', steps: 5, empty: 'cup' };
  const tool = i => TOOL[kons(i).tool] || TOOL.sedotan;
  // what she says and how she looks after step idx (0-based) — the last step gets the 'habis' line and a satisfied face
  const ucap = (i, idx, last) => { const T = tool(i), n = Math.min(T.line.length - 1, idx), r = putaran(i); return last ? { line: pilih(T.habis, r), expr: 'puas' } : { line: pilih(T.line[n], r), expr: (T.expr || [])[n] || 'senang' }; };
  // ------------------------------------------------------------- the stage
  function bg(g) {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#fff6ef'); gr.addColorStop(1, '#f6dfe3'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.55)'; for (const [x, y, r] of [[70, 70, 34], [410, 60, 26], [400, 210, 40], [60, 250, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  }
  function draw(g, now, a) {
    bg(g);
    const i = cur; if (!i) return;
    const k = kons(i), p = a.p == null ? 0 : a.p, T = tool(i);
    if (ZSeni.siap('konsumsi-' + k.tool)) {                    // reviewed Codex frames: the hand holds the item layer
      const lvl = a.s.lvl != null ? a.s.lvl : i.level, bb = ZItem.bbox(i), sc = ZSeni.scene('konsumsi-' + k.tool);
      ZSeni.gambar(g, 'konsumsi-' + k.tool, now, a, { w: W, h: H, ms: T.ms, item: (g2, x, y, kk) => {
        const size = (sc.itemUkuran || 512) * kk;
        ZItem.gambar(g2, i, x - ((bb[0] + bb[2]) / 2) * size, y - bb[3] * size, size, 'detail', { level: lvl });
      } });
      return;
    }
    // phase curve: 0 rest -> 1 at the mouth, over the timeline (up 0..0.25, hold 0.25..0.72, down 0.72..1)
    const up = a.p == null ? 0 : p < 0.25 ? ease(p / 0.25) : p < 0.72 ? 1 : 1 - ease((p - 0.72) / 0.28);
    const breathe = 1 + Math.sin(now / 900) * 0.004, lean = up * 4;
    const pt = ZDekat.bust(g, CX, TOP, K, { lean, breathe });
    const lvl = a.s.lvl != null ? a.s.lvl : i.level;
    const size = 128, bb = ZItem.bbox(i);
    const rest = [pt.tanganKanan[0] - 6, pt.tanganKanan[1] + 34];                 // the bottom of the item at rest
    let ix, iy, rot = 0;
    if (k.tool === 'sendok') { ix = rest[0] + 8; iy = rest[1] + 8; }                // the cup stays low, the spoon travels
    else {
      const topAt = [pt.mulut[0] - 4, pt.mulut[1] + (k.tool === 'jilat' ? 10 : 2)];   // straw tip / scoop top at her lips
      const hTop = (bb[3] - bb[1]) * size;
      const mx = topAt[0], my = topAt[1] + hTop;
      ix = rest[0] + (mx - rest[0]) * up; iy = rest[1] + (my - rest[1]) * up;
      if (k.tool === 'jilat') rot = -0.18 * up + (a.p != null && p > 0.3 && p < 0.7 ? Math.sin((p - 0.3) * 40) * 0.04 : 0);
    }
    g.save(); g.translate(ix, iy); g.rotate(rot);
    const bx = -((bb[0] + bb[2]) / 2) * size, by = -bb[3] * size;
    if (!ZItem.gambar(g, i, bx, by, size, 'detail', { level: lvl })) { g.fillStyle = '#f0c9d4'; g.fillRect(bx + 40, by + 30, 48, 90); }
    g.restore();
    if (k.tool === 'sendok') spoon(g, a, p, pt, ix, iy, size, bb, lvl);
    if (!ZDekat.seni('konsumsi-' + k.tool)) ZDekat.label(g, W, 'ART SEMENTARA · uji internal');
  }
  function spoon(g, a, p, pt, ix, iy, size, bb, lvl) {
    const cupTop = [ix, iy - (bb[3] - bb[1]) * size * 0.75], mouth = [pt.mulut[0] + 2, pt.mulut[1] + 4];
    // 0..0.25 dip, 0.25..0.6 up to the mouth, 0.6..0.72 eat, 0.72..1 back over the cup
    let x = cupTop[0] + 26, y = cupTop[1] - 40, full = false;
    if (a.p != null) {
      if (p < 0.25) { const t = ease(p / 0.25); y = cupTop[1] - 40 + 52 * t; x = cupTop[0] + 26 - 14 * t; }
      else if (p < 0.6) { const t = ease((p - 0.25) / 0.35); x = cupTop[0] + 12 + (mouth[0] - cupTop[0] - 12) * t; y = cupTop[1] + 12 + (mouth[1] - cupTop[1] - 12) * t; full = true; }
      else if (p < 0.72) { x = mouth[0]; y = mouth[1]; full = p < 0.66; }
      else { const t = ease((p - 0.72) / 0.28); x = mouth[0] + (cupTop[0] + 26 - mouth[0]) * t; y = mouth[1] + (cupTop[1] - 40 - mouth[1]) * t; }
    }
    g.save(); g.translate(x, y); g.rotate(0.55);
    g.fillStyle = '#e6e9ee'; g.strokeStyle = '#7d8492'; g.lineWidth = 1.6;
    g.beginPath(); g.roundRect(-2.2, 6, 4.4, 46, 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, 0, 8, 10, 0, 0, 7); g.fill(); g.stroke();
    if (full && lvl > 0) { g.fillStyle = '#fff3f5'; g.beginPath(); g.ellipse(0, -1, 6, 5, 0, 0, 7); g.fill(); }
    g.restore();
  }
  // ------------------------------------------------------------- steps
  function actions() {
    const i = cur, done = i.level <= 0.001, T = tool(i);
    const list = [];
    if (!done && cb.taruh !== false) list.push({ id: 'taruh', label: cb.taruh || 'Simpan dulu', sub: 'sisa ' + Math.round(i.level * 100) + '%', ghost: true, fn: () => taruh() });
    list.push({ id: done ? 'selesai' : 'langkah', label: done ? 'Selesai' : T.verb, sub: done ? (kons(i).empty === 'cup' ? 'kemasannya disimpan / dibuang' : 'habis') : null, primary: true, fn: () => langkah() });
    api.aksi(list);
  }
  // ------------------------------------------------------------- whole-frame scene (ZAdegan, P1.4 R)
  function adegan(i) {
    if (typeof ZAdegan !== 'object' || typeof ADEGAN !== 'object') return null;
    const c = ADEGAN.konsumsi[kons(i).tool]; if (!c) return null;
    // one art pack serves many products: product id first (a sample), then shape + size, then the shape alone
    const d = ZItem.def(i.type) || {}, form = d.data && d.data.form, v = c.varian || {};
    const id = (d.data && v[d.data.id]) || v[form + '-' + i.size] || v[form];
    return id && ZAdegan.siap(id) ? Object.assign({ seni: id }, c) : null;
  }
  async function langkahAdegan() {
    const i = cur, k = kons(i), T = tool(i), c = ad;
    const n = k.steps || 5, from = i.level, to = Math.max(0, Math.round((from - 1 / n) * n) / n);
    const idx = n - Math.round(from * n), last = to <= 0;
    const u = ucap(i, idx, last);
    const cues = [{ at: 0, expr: idx === 0 ? 'antusias' : 'fokus' }, ...(c.sfx || []).map(([at, sfx]) => ({ at, sfx: last && k.tool === 'jilat' && sfx === 'gelas' ? 'gigit' : sfx })),
      { at: c.telan, fn: () => { ZTas.ubah(i, { level: to }); cb.onLangkah && cb.onLangkah(to, i); } },
      ...(c.hati != null ? [{ at: c.hati, hati: last ? '✦' : '♡' }] : []),
      { at: c.ucap, line: u.line, expr: u.expr }];
    const ok = await api.main({ klip: c.klip, cues });
    if (ok && cur) actions();
  }
  async function langkah() {
    if (!cur || !api || api.sibuk) return;
    if (ad) { const i = cur; if (i.level <= 0.001) { tutup('selesai'); cb.onSelesai && cb.onSelesai(i); return; } return langkahAdegan(); }
    const i = cur, k = kons(i), T = tool(i);
    if (i.level <= 0.001) { const it = i; tutup('selesai'); cb.onSelesai && cb.onSelesai(it); return; }
    const n = k.steps || 5, to = Math.max(0, Math.round((i.level - 1 / n) * n) / n), from = i.level;
    const idx = n - Math.round(from * n), last = to <= 0;
    const ms = T.ms, swallow = ms * 0.62;
    api.s.lvl = from;
    const tick = setInterval(() => { if (api && api.p != null && api.p > 0.28 && api.p < 0.62) api.s.lvl = from + (to - from) * ((api.p - 0.28) / 0.34); }, 30);
    const u = ucap(i, idx, last);
    const cues = [
      { at: ms * 0.05, expr: idx === 0 ? 'antusias' : 'fokus' },
      { at: ms * 0.3, sfx: T.sfx }, { at: ms * 0.45, sfx: k.tool === 'sedotan' ? 'sedot' : null },
      { at: swallow, fn: () => { ZTas.ubah(i, { level: to }); api.s.lvl = to; cb.onLangkah && cb.onLangkah(to, i); } },
      { at: ms * 0.66, line: u.line, expr: u.expr },
      { at: ms * 0.7, fn: a => a.partikel(CX + 40, 150, last ? 'kilau' : 'hati', 1) },
      { at: ms * 0.98, sfx: k.tool === 'sendok' ? null : last && k.tool === 'jilat' ? 'gigit' : 'gelas' },
    ].filter(c => c.sfx !== null || c.fn || c.line || c.expr);
    if (last && k.tool === 'jilat') cues.push({ at: ms * 0.62, fn: a => a.partikel(CX, 160, 'remah', 3) });
    const ok = await api.main({ ms, cues });
    clearInterval(tick); if (api) api.s.lvl = null;
    if (ok && cur) actions();
  }
  function taruh() { if (!cur || (api && api.sibuk)) return; const it = cur; tutup('taruh'); cb.onTaruh && cb.onTaruh(it); }
  function tutup(why) { if (!cur) return; const a = cur; cur = null; (ad ? ZAdegan : ZPopup).tutup(why === 'taruh' || why === 'selesai' ? 'selesai' : 'batal'); return a; }
  // the short form for players while the scene has no reviewed art: one step, a line, a sound, no picture
  function ringkas(i, c) {
    const k = kons(i), T = tool(i), n = k.steps || 5;
    if (i.level == null) i.level = 1;
    const from = i.level, to = Math.max(0, Math.round((from - 1 / n) * n) / n), idx = n - Math.round(from * n), last = to <= 0;
    ZTas.ubah(i, { level: to }); c.onLangkah && c.onLangkah(to, i);
    ZSuara.main(last && k.tool === 'jilat' ? 'gigit' : T.sfx);
    const info = { ringkas: true, shown: false, line: last ? ucap(i, idx, true).line : ucap(i, idx, false).line + ' (sisa ' + Math.round(to * 100) + '%)' };
    if (last) c.onSelesai && c.onSelesai(i, info); else c.onTaruh && c.onTaruh(i, info);
    if (!info.shown) ZSeni.ucap(info.line);
    return true;
  }
  function buka(inst, callbacks = {}) {
    if (!inst) return false;
    if (inst.level == null) inst.level = 1;
    const sc = adegan(inst);
    if (sc) {
      cur = inst; cb = callbacks; ad = sc;
      api = ZAdegan.buka({
        id: 'konsumsi-' + kons(inst).tool, seni: sc.seni, title: ZItem.nama(inst) + (inst.size ? ' · ' + inst.size : ''),
        alt: 'Zila ' + (kons(inst).act === 'drink' ? 'minum ' : 'makan ') + ZItem.nama(inst), expr: 'antusias', line: awal(inst),
        // visual stage of the item (cone / sundae): penuh, sebagian, hampir, habis — the exact level stays in ZTas
        tahap: sc.tahap ? () => sc.tahap[ZItem.tahap(inst)] || null : null,
        onClose: () => { if (!cur) return; const it = cur; cur = null; cb.onTaruh && cb.onTaruh(it); },
      });
      if (!api) { cur = null; ad = null; return false; }
      actions();
      return true;
    }
    ad = null;
    if (!ZSeni.boleh('konsumsi-' + kons(inst).tool)) return ringkas(inst, callbacks);
    ZSeni.muat('konsumsi-' + kons(inst).tool);
    cur = inst; cb = callbacks;
    if (cur.level == null) cur.level = 1;
    const T = tool(inst);
    api = ZPopup.buka({
      id: 'konsumsi-' + kons(inst).tool, ukuran: 'besar', kicker: callbacks.kicker || (ZItem.KATEGORI[ZItem.kat(inst)] || {}).label || '',
      title: ZItem.nama(inst), expr: 'senang', line: awal(inst), tag: [inst.size, ...(inst.toppings || []).map(x => '+' + x)].filter(Boolean).join(' · '),
      adegan: { w: W, h: H, gambar: draw },
      onClose: (a, why) => {
        if (!cur) return;                                  // closed through langkah / taruh: their callback runs
        const it = cur; cur = null;                        // cancelled (✕, Esc, vEnd elsewhere): it is put down like 'taruh'
        cb.onTaruh && cb.onTaruh(it);
      },
    });
    if (!api) { cur = null; return false; }
    actions();
    return true;
  }
  return { buka, langkah, taruh, tutup: () => tutup('batal'), TOOL, get item() { return cur; }, get sibuk() { return !!(api && cur && api.sibuk); }, get isOpen() { return !!cur && (ad ? ZAdegan.isOpen : ZPopup.isOpen); }, get adegan() { return ad && ad.seni; } };
})();
