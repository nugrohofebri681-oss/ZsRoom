/* The bedroom on the P1.4 core: surfaces to put things on, the placed items in the world, and the item verbs of
 * the proof of concept that play in the animated popup (inti/popup.js):
 *   buka    the small gift: lift it, untie the ribbon, open the lid, a hair clip comes out (gift stays, opened)
 *   pakai   lipstick: bring it to her lips, two strokes, done (the vanity look 'lip' is saved like at the vanity)
 *   berikan cat treat, only next to Oyen: the treat goes to Oyen, he eats, purrs (one treat less)
 *   cium    flowers: bring the bouquet close, smell it
 * Every scene changes the item state at one cue; ✕ / Esc before that cue changes nothing.
 * Owner rule Q: players see a scene only with reviewed Codex art (inti/seni.js). Until then each verb runs in its short
 * form (same state change, a line in the dialog bar, a quiet sound). The stand-in drawings below run in ?seni=sementara.
 */
(() => {
  'use strict';
  if (typeof ZTempat !== 'object') return;
  // ------------------------------------------------------------- surfaces (world = art pixels, latar-kamar-bersih)
  ZTempat.daftar({ id: 'meja-teh', map: 'room', name: 'Meja teh', kind: 'meja', x: 1030, y: 768, base: 792, slots: [[0, 0], [30, -3], [-34, 2], [56, -1]], reach: [905, 650, 260, 230] });
  ZTempat.daftar({ id: 'meja-belajar', map: 'room', name: 'Meja belajar', kind: 'meja', x: 460, y: 647, base: 700, slots: [[0, 0], [-62, -2], [64, 0], [-90, -4]], reach: [320, 520, 280, 260] });
  ZTempat.daftar({ id: 'meja-rias', map: 'room', name: 'Meja rias', kind: 'rias', x: 790, y: 302, base: 360, slots: [[-90, -4], [-30, 0], [90, -2], [40, 0]], reach: [650, 330, 300, 140] });
  // placed items in the room, y-sorted against Zila (the room has no actor list of its own)
  const prev = drawPlayer;
  drawPlayer = function () {
    if (currentMap !== 'room' || (typeof ZLok === 'object' && ZLok.current)) return prev.apply(this, arguments);
    const a = ZTempat.aktor('room'), py = P.y;
    for (const o of a) if (o.y <= py) o.draw();
    const r = prev.apply(this, arguments);
    for (const o of a) if (o.y > py) o.draw();
    return r;
  };

  // ------------------------------------------------------------- shared scene bits
  const W = 480, H = 360, K = 1.5, TOP = 22, CX = 236;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => p == null ? 0 : p <= a ? 0 : p >= b ? 1 : ease((p - a) / (b - a));
  function bg(g, c1 = '#fff6ef', c2 = '#f6dfe3') { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  function tag(g, id) { if (!ZDekat.seni(id)) ZDekat.label(g, W, 'ART SEMENTARA · uji internal'); }
  function item(g, i, x, y, size, rot = 0, opt) { const bb = ZItem.bbox(i); g.save(); g.translate(x, y); g.rotate(rot); ZItem.gambar(g, i, -((bb[0] + bb[2]) / 2) * size, -bb[3] * size, size, 'detail', opt); g.restore(); }
  const done = () => { if (typeof ZR === 'object' && ZR.save) ZR.save(); };
  // owner rule Q: a scene draws reviewed Codex frames (inti/seni.js); its stand-in drawing runs only in ?seni=sementara
  const adegan = (id, ms, w, standIn) => (g, now, a) => { if (ZSeni.siap(id)) { bg(g); ZSeni.gambar(g, id, now, a, { w, h: H, ms }); return; } standIn(g, now, a); };
  const buka = (id, opt) => { ZSeni.muat(id); return ZPopup.buka(opt); };
  // P1.4 R: with whole-frame Codex art (Batch P) a verb plays in ZAdegan, the Oyen-style popup, and changes the item
  // at ONE cue: the frame the art marks for it ("ubah" ms on the clip in assets/popup/manifest.json; else 60 % of the
  // clip). Scene ids and clip names: ADEGAN.aktivitas (inti/data/adegan.js). No art -> the paths below, unchanged.
  const zKonf = key => typeof ADEGAN === 'object' && typeof ZAdegan === 'object' && ADEGAN.aktivitas[key];
  const zSiap = key => { const c = zKonf(key); return !!(c && ZAdegan.siap(c.seni)); };
  function zBuka(key, def) { const c = zKonf(key); return c ? ZAdegan.buka(Object.assign({ id: key, seni: c.seni }, def)) : null; }
  // the action clip once; fn(api) at the marked frame; extra cues at dt ms after it (kept inside the clip)
  function zMain(a, key, fn, extra = []) {
    const c = zKonf(key), name = c.klip.aksi, k = ZAdegan.klip(c.seni, name), T = Math.max(0, k.total - 1);
    const mark = ((ZSeni.scene(c.seni) || {}).klip || {})[name] || {}, at = Math.min(mark.ubah != null ? mark.ubah : k.total * 0.6, T);
    return a.main({ klip: name, cues: [...(c.sfx || []).map(([t, id]) => ({ at: Math.min(t, T), sfx: id })), { at, fn }, ...extra.map(x => Object.assign({}, x, { at: Math.min(at + x.dt, T) }))] });
  }

  // ------------------------------------------------------------- buka: the gift
  // what is inside decides the reaction (Policy R: the response fits the gift). gift.meta.isi = the item type inside
  // (default the pink hair clip). seni: the Codex scene shows THIS content; any other content plays the short form,
  // so the picture never contradicts what she says.
  const ISI = {
    'koleksi.jepit-pita': { seni: true, kaget: 'EH?! Waw..', reaksi: 'Jepit pita! Lucu kaliii, mau langsung pake 😭', expr: 'girang', sub: 'jepitnya masuk koleksi' },
    'kenangan.polaroid': { kaget: 'Eh.. foto?', reaksi: 'Ini kan.. kita. Ihh malu, tapi disimpen ah.', expr: 'malu', sub: 'fotonya disimpan' },
    'makeup.lipstik': { kaget: 'Wah, lipstik!', reaksi: 'Warna rose. Tau aja aku suka yang ini.', expr: 'senang', sub: 'masuk tas makeup' },
  };
  const isiKado = g => { const t = (g.meta && g.meta.isi) || 'koleksi.jepit-pita'; return { type: t, r: ISI[t] || { kaget: 'Eh?', reaksi: 'Lucu! Makasih yaa.', expr: 'senang', sub: 'masuk tas' } }; };
  function bukaKado(gift) {
    const K0 = isiKado(gift), keluar = () => ZTas.buat(K0.type, { src: { dari: 'kado kecil', map: currentMap, t: Date.now() } });
    if (K0.r.seni && zSiap('buka-hadiah')) {
      if (gift.cond === 'dibuka') return false;
      return !!zBuka('buka-hadiah', { tahap: () => (ZTas.cari(gift.uid) || gift).cond === 'dibuka' ? 'dibuka' : null, title: 'Buka kado kecil', expr: 'penasaran', line: 'Emmm.. isinya apa yaa? Digoyang dulu.. bunyi ga?',
        aksi: [{ id: 'buka', label: 'Buka', primary: true, fn: zRun }, { id: 'nanti', label: 'Nanti aja', fn: a => a.tutup('batal') }] });
    }
    if (!K0.r.seni || !ZSeni.boleh('buka-kado')) {        // short form: same state change, a line, a sound
      if (gift.cond === 'dibuka') return false;
      ZTas.ubah(gift, { cond: 'dibuka' }); keluar();
      ZSuara.main('buka'); ZSuara.main('kilau'); ZSeni.ucap(K0.r.kaget + ' ' + K0.r.reaksi + ' (' + K0.r.sub + ')'); return true;
    }
    const api = buka('buka-kado', {
      id: 'buka-kado', ukuran: 'besar', kicker: 'Hadiah', title: 'Buka kado kecil', expr: 'penasaran', line: 'Emmm.. isinya apa yaa? Digoyang dulu.. bunyi ga?',
      adegan: { w: W, h: H, gambar: adegan('buka-kado', 2600, W, function (g, now, a) {
        bg(g); const p = a.p, pt = ZDekat.bust(g, CX, TOP, K, { lean: seg(p, 0, 0.2) * 3, breathe: 1 + Math.sin(now / 900) * 0.004 });
        const up = seg(p, 0, 0.22), x = pt.tanganKanan[0] + 50, y = pt.tanganKanan[1] + 40 - up * 34;
        item(g, gift, x, y, 110, Math.sin(now / 160) * 0.02 * up);
        if (a.s.isi) { const r = seg(p, 0.6, 0.9); item(g, a.s.isi, x, y - 60 - r * 34, 54 + r * 16); }
        tag(g, 'buka-kado');
      }) },
      aksi: [{ id: 'buka', label: 'Buka', primary: true, fn: run }, { id: 'nanti', label: 'Nanti aja', ghost: true, fn: a => a.tutup('batal') }],
    });
    if (!api) return false;
    async function zRun(a) {
      if (gift.cond === 'dibuka') return;
      a.line('Pelan-pelan.. pitanya dulu. Deg-degan kali.', 'fokus');
      const ok = await zMain(a, 'buka-hadiah', () => { ZTas.ubah(gift, { cond: 'dibuka' }); keluar(); ZSuara.main('kilau'); },
        [{ dt: 0, hati: '✦', line: K0.r.kaget, expr: 'kaget' }, { dt: 250, line: K0.r.reaksi, expr: K0.r.expr }, { dt: 600, hati: '♡' }]);
      if (ok) a.aksi([{ id: 'simpan', label: 'Simpan ke tas', sub: K0.r.sub, primary: true, fn: x => { ZSuara.main('masuk'); x.selesai(); } }]);
    }
    async function run(a) {
      if (gift.cond === 'dibuka') return;
      const ok = await a.main({ ms: 2600, cues: [
        { at: 150, line: 'Pelan-pelan.. pitanya dulu. Deg-degan kali.', expr: 'fokus' }, { at: 600, sfx: 'buka' }, { at: 1150, sfx: 'kertas' },
        { at: 1500, fn: x => { ZTas.ubah(gift, { cond: 'dibuka' }); x.s.isi = keluar(); x.partikel(CX + 60, 150, 'kilau', 4); ZSuara.main('kilau'); } },
        { at: 1700, line: K0.r.reaksi, expr: K0.r.expr }, { at: 2100, fn: x => x.partikel(CX + 40, 140, 'hati', 2) },
      ] });
      if (ok) a.aksi([{ id: 'simpan', label: 'Simpan ke tas', sub: K0.r.sub, primary: true, fn: x => { ZSuara.main('masuk'); x.selesai(); } }]);
    }
    return true;
  }
  // ------------------------------------------------------------- pakai: lipstick
  function pakaiLipstik(lip) {
    const pakai = () => { if (typeof M === 'object' && M.done) { M.done.lip = true; typeof mSave === 'function' && mSave(); } ZTas.ubah(lip, { meta: Object.assign({}, lip.meta, { dipakai: (lip.meta && lip.meta.dipakai || 0) + 1 }) }); };
    // Policy R: focused while applying, then checks the result: satisfied, or a little unsure now and then
    const hasil = () => ((lip.meta && lip.meta.dipakai) || 0) % 3 === 0 ? { line: 'Emmm.. ketebelan ga si? Ah gapapa, suka.', expr: 'malu' } : { line: 'Nah, cakep! Baguss ga si? ✨', expr: 'puas' };
    if (zSiap('lipstik')) return !!zBuka('lipstik', { title: 'Pakai lipstik', expr: 'penasaran', line: 'Warna rose.. tipis-tipis aja yaa.',
      aksi: [{ id: 'oles', label: 'Oles lipstik', primary: true, fn: async a => { a.line('Pelan.. jangan keluar garis.', 'fokus');
        if (await zMain(a, 'lipstik', x => { pakai(); const h = hasil(); x.line(h.line, h.expr); }, [{ dt: 0, hati: '✦' }])) a.aksi([{ id: 'selesai', label: 'Selesai', primary: true, fn: x => x.selesai() }]); } },
        { id: 'batal', label: 'Nggak jadi', fn: a => a.tutup('batal') }] });
    if (!ZSeni.boleh('makeup-lipstik')) {
      if (typeof M === 'object' && M.done) { M.done.lip = true; typeof mSave === 'function' && mSave(); }
      ZTas.ubah(lip, { meta: Object.assign({}, lip.meta, { dipakai: (lip.meta && lip.meta.dipakai || 0) + 1 }) });
      ZSuara.main('makeup'); ZSeni.ucap(((lip.meta && lip.meta.dipakai) || 0) % 3 === 2 ? 'Emmm.. ketebelan ga si? Ah gapapa, suka.' : 'Tipis-tipis.. nah, cakep. Baguss ga si? ✨'); return true;
    }
    const api = buka('makeup-lipstik', {
      id: 'makeup-lipstik', ukuran: 'besar', kicker: 'Makeup', title: 'Pakai lipstik', expr: 'penasaran', line: 'Warna rose.. tipis-tipis aja yaa.',
      adegan: { w: W, h: H, gambar: adegan('makeup-lipstik', 2300, W, function (g, now, a) {
        bg(g, '#fff7f2', '#f8e1ea'); const p = a.p, pt = ZDekat.bust(g, CX, TOP, K, { breathe: 1 + Math.sin(now / 900) * 0.004 });
        const to = seg(p, 0, 0.3) * (1 - seg(p, 0.78, 1)), stroke = p != null && p > 0.3 && p < 0.78 ? Math.sin((p - 0.3) * 26) * 7 : 0;
        const rx = pt.tanganKanan[0] + 4, ry = pt.tanganKanan[1] + 36, mx = pt.mulut[0] + 14 + stroke, my = pt.mulut[1] + 10;
        item(g, lip, rx + (mx - rx) * to, ry + (my - ry) * to, 52, -0.9 * to);
        tag(g, 'makeup-lipstik');
      }) },
      aksi: [{ id: 'oles', label: 'Oles lipstik', primary: true, fn: run }, { id: 'batal', label: 'Nggak jadi', ghost: true, fn: a => a.tutup('batal') }],
    });
    if (!api) return false;
    async function run(a) {
      const ok = await a.main({ ms: 2300, cues: [
        { at: 750, sfx: 'makeup' }, { at: 1150, sfx: 'makeup' },
        { at: 1500, fn: x => { if (typeof M === 'object' && M.done) { M.done.lip = true; typeof mSave === 'function' && mSave(); } ZTas.ubah(lip, { meta: Object.assign({}, lip.meta, { dipakai: (lip.meta && lip.meta.dipakai || 0) + 1 }) }); x.partikel(CX + 20, 160, 'kilau', 3); } },
        { at: 1650, line: 'Nah, cakep! Baguss ga si? ✨', expr: 'puas' },
      ] });
      if (ok) a.aksi([{ id: 'selesai', label: 'Selesai', primary: true, fn: x => x.selesai() }]);
    }
    return true;
  }
  // ------------------------------------------------------------- berikan: the cat treat (existing cat frames)
  const catFrames = ['assets/kamar/lemari-aktivitas-cat-0.webp', 'assets/kamar/lemari-aktivitas-cat-1.webp'];
  // Policy R: gemas, laughing or teasing, in turn, so the third treat is not the first one again
  const OYEN = {
    buka: ['Oyeeen! Tebak aku bawa apa? Hehe.', 'Oyen, sini.. ada yang enak nih.', 'Psst, Oyen. Jangan bilang siapa-siapa yaa.'],
    tunggu: ['Duduk dulu.. duduk.. pinter! Nih.', 'Tunggu.. tunggu.. nah!', 'Satu aja yaa. Janji?'],
    reaksi: [['Hahaha lahap kali kamu. Gemes kaliii!', 'ketawa'], ['Pelan-pelan, Oyen.. ga ada yang rebut kok.', 'senang'], ['Eh, udah minta lagi? Dasar rakus hehe.', 'jahil'], ['Isss gemesnya. Sini peluk.', 'girang']],
  };
  let oyenKe = 0;
  // ------------------------------------------------------------- toples: the treat supply in the room (K1, owner A)
  // Feeding never dead-ends after the 3 starter treats: a jar in the room holds more. Zila takes a few at a time into
  // the bag (never more than BAWA in the bag). For now the jar is topped up to HARIAN once per day; later a shop
  // (Indomaret...) fills it with ZToples.isi(n). No hunger, no penalty for Oyen. The jar has no picture of its own
  // yet (Codex brief, docs/p1_4/BRIEF_BATCH_K1.md): until it has one it is reached from the Oyen popup, nothing is drawn.
  const ZToples = (() => {
    const KEY = 'zsroom-toples-v1', HARIAN = 6, BAWA = 3, TYPE = 'alat.camilan-oyen';
    const hari = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    let st = null;
    function baca() {
      if (!st) { try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { st = null; } if (!st || typeof st.stok !== 'number') st = { stok: HARIAN, hari: hari() }; }
      if (st.hari !== hari()) { st.stok = Math.max(st.stok, HARIAN); st.hari = hari(); tulis(); }
      return st;
    }
    function tulis() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
    const diTas = () => ZTas.list(i => i.type === TYPE && i.at.w !== 'tempat').reduce((n, i) => n + i.qty, 0);
    const bisa = () => Math.min(baca().stok, Math.max(0, BAWA - diTas()));
    // moves k treats from the jar to the bag in one step (jar first, so a reload can never count them twice)
    function ambil() { const k = bisa(); if (!k) return null; st.stok -= k; tulis(); return ZTas.buat(TYPE, { qty: k, src: { dari: 'toples', map: 'room', t: Date.now() } }); }
    function isi(n) { baca().stok += Math.max(0, n | 0); tulis(); return st.stok; }
    return { stok: () => baca().stok, bisa, ambil, isi, diTas, HARIAN, BAWA };
  })();
  const TOPLES = {
    ambil: [['Ambil dari toples.. tiga aja yaa. Oyen langsung nengok hehe.', 'iseng'], ['Krasak-krasak.. nah, Oyen udah lari ke sini.', 'ketawa'], ['Segini cukup. Sisanya buat besok.', 'netral']],
    kosong: ['Toplesnya kosong.. besok diisi lagi yaa, Oyen.', 'kesal'],
  };
  let toplesKe = 0;
  const ambilLine = () => TOPLES.ambil[toplesKe++ % TOPLES.ambil.length];
  function kasihOyen(treat) {
    const n0 = oyenKe;
    if (zSiap('kasih-oyen')) {
      const zRun = async a => {
        const n = oyenKe++, [rl, re] = OYEN.reaksi[n % OYEN.reaksi.length];
        a.line(OYEN.tunggu[n % OYEN.tunggu.length], 'iseng');
        const ok = await zMain(a, 'kasih-oyen', () => ZTas.hapus(treat, 1), [{ dt: 50, sfx: 'meong' }, { dt: 250, line: rl, expr: re }, { dt: 500, hati: '♡' }]);
        if (!ok) return;
        const left = ZTas.cari(treat.uid);
        a.aksi(left ? [{ id: 'selesai', label: 'Udah dulu', primary: true, fn: x => x.selesai() }, { id: 'kasih', label: 'Kasih lagi', sub: 'sisa ' + left.qty, fn: zRun }]
          : ZToples.bisa() ? [{ id: 'toples', label: 'Ambil dari toples', sub: 'stok ' + ZToples.stok(), primary: true, fn: x => { const t = ZToples.ambil(); if (!t) return; const [l, e] = ambilLine(); x.line(l, e); treat = t;
              x.aksi([{ id: 'kasih', label: 'Kasih satu', sub: 'sisa ' + t.qty, primary: true, fn: zRun }, { id: 'selesai', label: 'Udah dulu', fn: y => y.selesai() }]); } },
              { id: 'selesai', label: 'Udah dulu', fn: x => x.selesai() }]
          : [{ id: 'selesai', label: 'Camilannya habis', sub: 'toples kosong', primary: true, fn: x => { x.line('Yahh abisss. Jangan ngeliatin gitu dong 😭', 'kesal'); x.selesai(); } }]);
      };
      return !!zBuka('kasih-oyen', { title: 'Kasih camilan', expr: 'iseng', line: OYEN.buka[n0 % OYEN.buka.length],
        aksi: [{ id: 'kasih', label: 'Kasih satu', sub: 'sisa ' + treat.qty, primary: true, fn: zRun }] });
    }
    if (!ZSeni.boleh('kucing-camilan')) {                 // the old cat frames show petting, not feeding: not used for players
      ZTas.hapus(treat, 1); ZSuara.main('meong'); const left = ZTas.cari(treat.uid), rl = OYEN.reaksi[oyenKe++ % OYEN.reaksi.length][0];
      ZSeni.ucap((left ? rl + ' ' : 'Yahh abisss. Jangan ngeliatin gitu dong, Oyen 😭 ') + (left ? '(sisa ' + left.qty + ')' : ZToples.bisa() ? '(ambil lagi di toples)' : '(camilannya habis)')); return true;
    }
    const api = buka('kucing-camilan', {
      id: 'kucing-camilan', ukuran: 'kecil', kicker: 'Oyen', title: 'Kasih camilan', expr: 'iseng', line: 'Oyeeen! Tebak aku bawa apa? Hehe.',
      adegan: { w: 360, h: 360, gambar: (g, now, a) => { if (ZSeni.siap('kucing-camilan')) { g.fillStyle = '#fff6ef'; g.fillRect(0, 0, 360, 360); ZSeni.gambar(g, 'kucing-camilan', now, a, { w: 360, h: 360, ms: 2400 }); return; }
        g.fillStyle = '#fff6ef'; g.fillRect(0, 0, 360, 360);
        const f = ZItem.image(catFrames[Math.floor(now / (a.p != null ? 260 : 700)) % 2]);
        if (f) g.drawImage(f, 0, 0, 360, 360);
        if (a.p != null && a.p < 0.55) { const t = seg(a.p, 0.05, 0.5); item(g, treat, 120 + t * 120, 250 - Math.sin(t * Math.PI) * 50 + t * 20, 40 - t * 14); }
        ZDekat.label(g, 360, 'ART LAMA · uji internal');
      } },
      aksi: [{ id: 'kasih', label: 'Kasih satu', sub: 'sisa ' + treat.qty, primary: true, fn: run }, { id: 'elus', label: 'Elus dulu', fn: x => { x.sfx('dengkur'); x.partikel(230, 170, 'hati', 2); x.line('Prrr.. manja kali kamu. Isss gemes!', 'girang'); } }],
    });
    if (!api) return false;
    async function run(a) {
      const ok = await a.main({ ms: 2400, cues: [
        { at: 300, sfx: 'buka' }, { at: 1250, fn: x => { ZTas.hapus(treat, 1); x.partikel(240, 200, 'remah', 2); } }, { at: 1300, sfx: 'meong' },
        { at: 1500, line: 'Hahaha lahap kali kamu. Gemes kaliii!', expr: 'ketawa' }, { at: 1800, fn: x => x.partikel(240, 160, 'hati', 3) }, { at: 2000, sfx: 'dengkur' },
      ] });
      if (!ok) return;
      const left = ZTas.cari(treat.uid);
      a.aksi(left ? [{ id: 'kasih', label: 'Kasih lagi', sub: 'sisa ' + left.qty, fn: run }, { id: 'selesai', label: 'Udah dulu', primary: true, fn: x => x.selesai() }]
        : [{ id: 'selesai', label: 'Camilannya habis', sub: ZToples.bisa() ? 'ambil lagi di toples' : 'toples kosong', primary: true, fn: x => x.selesai() }]);
    }
    return true;
  }
  // ------------------------------------------------------------- cium: flowers
  // the lines follow the bouquet (fresh / wilted) and come back different the next time; the Codex scene shows a fresh
  // bouquet, so a wilted one gets the short form (no picture that contradicts it)
  const BUNGA = {
    buka: [['Bungaaa! Cantik kaliii.', 'girang'], ['Masih seger. Cium lagi ahh.', 'senang'], ['Bunga ini bikin kamar wangi.', 'puas']],
    cium: [['Emmm.. wangi kaliii. Suka!', 'puas'], ['Hmm.. wanginya kalem.', 'senang'], ['Wanginya nempel di hidung hehe.', 'iseng']],
    layu: 'Yahh, udah agak layu.. tapi masih wangi kok. Ga mau dibuang.',
  };
  let bungaKe = 0;
  function ciumBunga(b) {
    if (b.cond === 'layu') { ZSeni.ucap(BUNGA.layu); return true; }
    const n = bungaKe++, [bl, be] = BUNGA.buka[n % BUNGA.buka.length], [cl, ce] = BUNGA.cium[n % BUNGA.cium.length];
    if (zSiap('lihat-bunga')) return !!zBuka('lihat-bunga', { title: ZItem.nama(b), expr: be, line: bl,
      aksi: [{ id: 'cium', label: 'Cium wanginya', primary: true, fn: async a => { if (await zMain(a, 'lihat-bunga', () => {}, [{ dt: 0, hati: '♡' }, { dt: 200, line: cl, expr: ce }])) a.aksi([{ id: 'selesai', label: 'Selesai', primary: true, fn: x => x.selesai() }]); } }] });
    if (!ZSeni.boleh('bunga-cium')) { ZSeni.ucap(cl + ' ♡'); return true; }
    const api = buka('bunga-cium', {
      id: 'bunga-cium', ukuran: 'kecil', kicker: 'Bunga', title: ZItem.nama(b), expr: 'girang', line: 'Bungaaa! Cantik kaliii.',
      adegan: { w: W, h: H, gambar: adegan('bunga-cium', 2000, W, function (g, now, a) {
        bg(g); const p = a.p, pt = ZDekat.bust(g, CX, TOP, K, { breathe: 1 + Math.sin(now / 900) * 0.004 });
        const to = seg(p, 0, 0.35) * (1 - seg(p, 0.75, 1)); item(g, b, pt.tanganKanan[0] + 20 + (pt.mulut[0] + 30 - pt.tanganKanan[0] - 20) * to, pt.tanganKanan[1] + 50 - to * 70, 96, -0.2 * to);
        tag(g, 'bunga-cium');
      }) },
      aksi: [{ id: 'cium', label: 'Cium wanginya', primary: true, fn: async a => { if (await a.main({ ms: 2000, cues: [{ at: 800, fn: x => x.partikel(CX + 50, 130, 'hati', 3) }, { at: 1000, line: 'Emmm.. wangi kaliii. Suka!', expr: 'puas' }] })) a.aksi([{ id: 'selesai', label: 'Selesai', primary: true, fn: x => x.selesai() }]); } }],
    });
    return !!api;
  }
  ZAksi.tambah({ id: 'buka', label: 'Buka', sub: 'buka kadonya', urut: 0, when: i => i.cond !== 'dibuka', fn: i => bukaKado(i) });
  ZAksi.tambah({ id: 'pakai', label: 'Pakai', sub: 'oles tipis', urut: 0, when: (i, c) => c.map === 'room', fn: i => pakaiLipstik(i) });
  ZAksi.tambah({ id: 'berikan', label: 'Kasih ke Oyen', urut: 0, when: (i, c) => c.map === 'room' && (c.dekat === 'cat' || c.dekat === 'catbed'), fn: i => kasihOyen(ZTas.cari(i.uid) || i) });
  ZAksi.tambah({ id: 'cium', label: 'Cium wanginya', urut: 2, fn: i => ciumBunga(i) });
  // the Oyen popup (kamar/lemari.js lCat, kept as the owner likes it) gets one more button when a treat is in the bag:
  // the treat is given right there, in the same popup frame (ZAdegan uses #lBubble too)
  if (typeof lCat === 'function') {
    const asli = lCat;
    lCat = function () {
      asli.apply(this, arguments);
      const box = document.getElementById('lChoices');
      if (ZToples.bisa()) {                              // the jar: only when the bag is short of treats
        const b = document.createElement('button'); b.textContent = 'Ambil camilan di toples (' + ZToples.stok() + ')'; b.dataset.aksi = 'ambil-toples';
        b.onclick = () => { if (!ZToples.ambil()) return; const [l] = ambilLine(); ZSuara.main('kertas'); lCat(); lSay(l); };
        box.prepend(b);
      }
      const t = ZTas.list(i => i.type === 'alat.camilan-oyen' && i.at.w !== 'tempat')[0]; if (!t) return;
      const btn = document.createElement('button'); btn.textContent = 'Kasih camilan (' + t.qty + ')'; btn.dataset.aksi = 'kasih-camilan';
      btn.onclick = () => { vEnd(); setTimeout(() => kasihOyen(ZTas.cari(t.uid) || t), 0); };
      box.prepend(btn);
    };
  }
  window.ZToples = ZToples;
  window.ZKamarInti = { bukaKado, pakaiLipstik, kasihOyen, ciumBunga, toples: ZToples };
})();
