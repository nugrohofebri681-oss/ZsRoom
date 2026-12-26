/* Batch K1: the bedroom activities in ZAdegan, the Oyen-style popup (Codex PR #133-#143, Pink original).
 *
 * Every activity starts from the room object the player already uses; nothing here is a new engine:
 *   Oyen / kasur kucing  -> oyen-elus, oyen-main (+ the treat scene of Batch P and the treat jar), same popup frame
 *   Kasur (sheet)        -> Tidur: kasur-tidur (tidur, then bangun)      Main HP: kasur-hp (ketawa / kaget, then sleepy)
 *   Meja belajar (sheet) -> Fokus: meja-belajar   Rapikan meja: meja-rapikan   Baca surat: baca-surat
 *                           Tulis jurnal: jurnal-tulis   Buka laptop: meja-ketik (ZILA-PC stays one button away)
 *   Cermin               -> cermin-ngaca            Meja rias -> rias-skincare (pelembap, bedak; full makeup unchanged)
 *   Toples (new object next to the cat bed) -> treats into the bag; the jar shows full / few / empty from the real stock
 *
 * Rules kept from Batch P:
 *   - a scene plays only with its reviewed art for the outfit she wears (ZAdegan.siap: ?seni=review until the owner sets
 *     approved:true); otherwise the old popup / sheet runs exactly as before (the original Oyen popup is the fallback)
 *   - state changes at ONE cue of the clip ("ubah" in the manifest, else 60 %); closing before it changes nothing
 *   - the picture never goes back to "before": desk tidy -> idle@rapi, letter opened -> idle@dibuka, woke up -> idle@bangun
 *   - lines come from ZILA_LINES.k1 with explicit faces; each pool rotates, so a repeat is not the same sentence
 *   - not every activity feeds mood / energy / daily goals; some are just for fun (Oyen play, HP, mirror)
 * Room state (zsroom-kamar-v1 via ZR): meja 'berantakan' | 'rapi', surat { dibuka: {id: true} }; journal / study as before.
 */
(() => {
  'use strict';
  if (typeof ZAdegan !== 'object' || typeof ADEGAN !== 'object' || typeof ZR !== 'object') return;
  const T = () => ZILA_LINES.k1;
  const S = () => ZR.state();
  const konf = key => ADEGAN.aktivitas[key];
  const siap = key => { const c = konf(key); return !!(c && currentMap === 'room' && ZAdegan.siap(c.seni)); };
  // rotating pools: the n-th use of a pool gives its n-th line (a repeat is never the same sentence twice in a row)
  const ke = {};
  const giliran = (nama, pool) => { const n = ke[nama] = (ke[nama] || 0) + 1; return pool[(n - 1) % pool.length]; };
  const say = (a, nama, pool) => { const [l, e] = giliran(nama, pool); a.line(l, e); return l; };
  const simpan = () => ZR.save();
  function buka(key, def) {
    const c = konf(key);
    return ZAdegan.buka(Object.assign({ id: key, seni: c.seni }, def));
  }
  // play one clip; fn(api) at the frame the art marks ("ubah"), else at 60 %; extra cues at a fraction of the clip
  function main(a, key, nama, fn, extra = []) {
    const c = konf(key), klipNama = c.klip[nama] || nama, k = ZAdegan.klip(c.seni, klipNama), T0 = Math.max(0, k.total - 1);
    const mark = ((ZSeni.scene(c.seni) || {}).klip || {})[klipNama] || {}, at = Math.min(mark.ubah != null ? mark.ubah : k.total * 0.6, T0);
    const cues = (c.sfx || []).map(([t, id]) => ({ at: Math.min(t, T0), sfx: id }));
    if (fn) cues.push({ at, fn });
    for (const x of extra) cues.push(Object.assign({}, x, { at: Math.min(x.f != null ? k.total * x.f : at + (x.dt || 0), T0) }));
    return a.main({ klip: klipNama, cues });
  }
  const tutupLalu = (a, fn) => { a.tutup('ganti-panel'); setTimeout(fn, 0); };

  // =========================================================== Oyen (the original popup stays the fallback)
  function oyenAksi() {
    // K2: only actions drawn for the outfit she wears. A clip missing for this outfit (blue has oyen-elus, not oyen-main yet)
    // is hidden, never a dead button and never the Pink frames on another outfit.
    const list = [{ id: 'elus', label: 'Elus kepalanya', primary: true, fn: () => elus() }];
    if (siap('oyen-main')) list.push({ id: 'main', label: 'Ajak main', fn: () => mainOyen() });
    const t = ZTas.list(i => i.type === 'alat.camilan-oyen' && i.at.w !== 'tempat')[0];
    if (t) list.push({ id: 'kasih-camilan', label: 'Kasih camilan', sub: 'sisa ' + t.qty, fn: () => ZKamarInti.kasihOyen(ZTas.cari(t.uid) || t) });
    if (window.ZToples && ZToples.bisa()) list.push({ id: 'ambil-toples', label: 'Ambil camilan di toples', sub: 'stok ' + ZToples.stok(), fn: a => { if (!ZToples.ambil()) return; ZSuara.main('kertas'); say(a, 'toples', T().toples.ambil); a.aksi(oyenAksi()); } });
    list.push({ id: 'ngobrol', label: 'Ngobrol biasa', fn: a => { a.tutup('ngobrol'); setTimeout(() => { if (!vBusy()) { dialog = [...lines.cat]; di = 0; } }, 0); } });
    return list;
  }
  function bukaOyen(scene, line) {
    const a = buka(scene, { title: T().oyen.title, aksi: oyenAksi(), expr: 'senang', line: '' });
    if (a) { if (line) a.line(line[0], line[1]); else say(a, 'oyen.buka', T().oyen.buka); }
    return a;
  }
  // pet / play: each in its own scene, switched inside the same popup frame
  async function elus() {
    const a = ZAdegan.id === 'oyen-elus' ? ZAdegan.api : bukaOyen('oyen-elus', giliran('oyen.elusMulai', T().oyen.elusMulai)); if (!a) return;
    if (ZAdegan.id === 'oyen-elus' && a.s.elusan) say(a, 'oyen.elusMulai', T().oyen.elusMulai);
    a.s.elusan = true;
    const [l, e] = giliran('oyen.elus', T().oyen.elus);
    if (await main(a, 'oyen-elus', 'aksi', () => { ZR.event('cat'); }, [{ dt: 0, hati: '♡' }, { dt: 150, line: l, expr: e }])) a.aksi(oyenAksi());
  }
  async function mainOyen() {
    if (!siap('oyen-main')) return;
    const a = ZAdegan.id === 'oyen-main' ? ZAdegan.api : bukaOyen('oyen-main', giliran('oyen.mainMulai', T().oyen.mainMulai)); if (!a) return;
    if (a.s.mainan) say(a, 'oyen.mainMulai', T().oyen.mainMulai);
    a.s.mainan = true;
    const [kl, ke2] = giliran('oyen.mainKaget', T().oyen.mainKaget), [al, ae] = giliran('oyen.mainAkhir', T().oyen.mainAkhir);
    // the cat pounces around frame 2-3, she laughs at 4, the heart when it ends (just for fun: no stat)
    if (await main(a, 'oyen-main', 'aksi', null, [{ f: 0.22, line: kl, expr: ke2 }, { f: 0.5, line: al, expr: ae }, { f: 0.62, hati: '♡' }])) a.aksi(oyenAksi());
  }
  if (typeof lCat === 'function') {
    const prev = lCat;
    lCat = function () {
      if (siap('oyen-elus')) { vEnd(); bukaOyen('oyen-elus'); return; }
      return prev.apply(this, arguments);
    };
  }

  // =========================================================== Kasur: tidur & bangun
  function tidur() {
    if (!siap('tidur')) return false;
    const st = { tahap: null };
    const a = buka('tidur', { title: T().tidur.title, expr: 'ngantuk', line: '', tahap: () => st.tahap,
      aksi: [{ id: 'tidur', label: 'Bobo', primary: true, fn: bobo }, { id: 'nanti', label: 'Belum ngantuk', fn: x => x.tutup('batal') }] });
    if (!a) return false;
    say(a, 'tidur.buka', T().tidur.buka);
    async function bobo(x) {
      const [rl, re] = giliran('tidur.rebah', T().tidur.rebah), [pl, pe] = giliran('tidur.pulas', T().tidur.pulas);
      x.line(rl, re);
      const ok = await main(x, 'tidur', 'aksi', () => { st.tahap = 'tidur'; ZR.event('bed'); }, [{ dt: 0, line: pl, expr: pe }]);
      if (ok) x.aksi([{ id: 'bangun', label: 'Bangunin', primary: true, fn: bangun }, { id: 'biarin', label: 'Biarin bobo', fn: y => y.selesai() }]);
    }
    async function bangun(x) {
      const [ml, me] = giliran('tidur.malas', T().tidur.malas), [gl, ge] = giliran('tidur.geliat', T().tidur.geliat), [sl, se] = giliran('tidur.semangat', T().tidur.semangat);
      x.line(ml, me);
      const ok = await main(x, 'tidur', 'bangun', () => { st.tahap = 'bangun'; ZR.holdExpr('senang', 5000); },
        [{ f: 0.18, line: gl, expr: ge }, { dt: 0, line: sl, expr: se }]);
      if (ok) x.aksi([{ id: 'selesai', label: 'Selesai', primary: true, fn: y => y.selesai() }]);
    }
    return true;
  }
  // =========================================================== Kasur: main HP
  function hp() {
    if (!siap('main-hp')) return false;
    const st = { n: 0 };
    const a = buka('main-hp', { title: T().hp.title, expr: 'iseng', line: '', tahap: () => st.n >= 3 ? 'ngantuk' : null, aksi: aksi() });
    if (!a) return false;
    say(a, 'hp.buka', T().hp.buka);
    function aksi() {
      const list = [{ id: 'scroll', label: st.n >= 3 ? 'Satu video lagi..' : 'Scroll', primary: true, fn: scroll }, { id: 'udahan', label: 'Udahan', fn: x => x.selesai() }];
      if (st.n >= 4 && siap('tidur')) list.push({ id: 'bobo', label: 'Bobo aja', fn: x => tutupLalu(x, tidur) });
      return list;
    }
    async function scroll(x) {
      // laugh, laugh, surprise.. never the same order twice in a row; after a few videos the eyes get heavy
      const kind = ['ketawa', 'kaget', 'ketawa', 'ketawa', 'kaget'][st.n % 5];
      const [l, e] = giliran('hp.' + kind, T().hp[kind]);
      const ok = await main(x, 'main-hp', kind, () => { st.n++; }, [{ f: 0.4, line: l, expr: e }]);
      if (!ok) return;
      if (st.n >= 3) say(x, 'hp.ngantuk', T().hp.ngantuk);
      x.aksi(aksi());
    }
    return true;
  }

  // =========================================================== Meja: belajar (3 parts a day, as before)
  const FOKUS = 3;
  const studyN = () => { const s = S(); return s.study && s.study.day === s.day ? s.study.n : 0; };
  function belajar() {
    if (!siap('belajar')) return false;
    const a = buka('belajar', { title: T().belajar.title, expr: 'fokus', line: '', tahap: () => studyN() >= FOKUS ? 'selesai' : null, aksi: aksi() });
    if (!a) return false;
    if (studyN() >= FOKUS) a.line(...T().belajar.udah); else say(a, 'belajar.buka', T().belajar.buka);
    function aksi() {
      const n = studyN();
      if (n >= FOKUS) return [{ id: 'selesai', label: 'Udah beres', sub: 'besok lagi', primary: true, fn: x => x.selesai() }].concat(S().meja !== 'rapi' && siap('rapikan-meja') ? [{ id: 'rapikan', label: 'Rapikan meja', fn: x => tutupLalu(x, rapikan) }] : []);
      return [{ id: 'step', label: 'Kerjain satu bagian', sub: 'bagian ' + (n + 1) + ' dari ' + FOKUS, primary: true, fn: step }, { id: 'nanti', label: 'Nanti lagi', fn: x => x.tutup('batal') }];
    }
    async function step(x) {
      const n = studyN();
      if (n >= FOKUS) return;
      const save = m => { const s = S(); s.study = { day: s.day, n: m }; s.meja = 'berantakan'; simpan(); };
      if (n + 1 < FOKUS) {
        // the drawn arc: focus -> hand on the forehead (stuck) -> chin on the hand (bored) -> back to writing
        const [ml, me] = giliran('belajar.mumang', T().belajar.mumang), [bl, be] = giliran('belajar.bosan', T().belajar.bosan), [ll, le] = giliran('belajar.lanjut', T().belajar.lanjut);
        say(x, 'belajar.mulai', T().belajar.mulai);
        const ok = await main(x, 'belajar', 'aksi', () => save(n + 1), [{ f: 0.3, line: ml, expr: me }, { f: 0.48, line: bl, expr: be }, { f: 0.72, line: ll, expr: le }]);
        if (!ok) return;
        x.line(T().belajar.bagian(n + 1), 'fokus');
      } else {
        const [rl, re] = giliran('belajar.beres', T().belajar.beres);
        const ok = await main(x, 'belajar', 'beres', () => { save(FOKUS); ZR.event('study'); ZR.holdExpr('senang', 6000); }, [{ dt: 0, line: rl, expr: re }, { dt: 200, hati: '✦' }]);
        if (!ok) return;
      }
      x.aksi(aksi());
    }
    return true;
  }
  // =========================================================== Meja: rapikan (desk state berantakan -> rapi)
  function rapikan() {
    if (!siap('rapikan-meja')) return false;
    const st = () => S().meja === 'rapi' ? 'rapi' : 'berantakan';
    const a = buka('rapikan-meja', { title: T().rapikan.title, expr: 'kesal', line: '', tahap: st, aksi: aksi() });
    if (!a) return false;
    if (st() === 'rapi') a.line(...T().rapikan.sudah); else say(a, 'rapikan.berantakan', T().rapikan.berantakan);
    function aksi() {
      return st() === 'rapi' ? [{ id: 'selesai', label: 'Selesai', primary: true, fn: x => x.selesai() }]
        : [{ id: 'rapikan', label: 'Rapikan', primary: true, fn: go }, { id: 'nanti', label: 'Nanti aja', fn: x => x.tutup('batal') }];
    }
    async function go(x) {
      if (st() === 'rapi') return;
      say(x, 'rapikan.proses', T().rapikan.proses);
      const [rl, re] = giliran('rapikan.rapi', T().rapikan.rapi);
      if (await main(x, 'rapikan-meja', 'aksi', () => { S().meja = 'rapi'; simpan(); ZR.event('tidy'); }, [{ dt: 0, line: rl, expr: re }, { dt: 150, hati: '✦' }])) x.aksi(aksi());
    }
    return true;
  }
  // =========================================================== Meja: baca surat (letters as data, opened once)
  function suratState() { const s = S(); s.surat = s.surat || { dibuka: {} }; return s.surat; }
  function suratIni() {
    const list = T().surat.isi, sd = suratState();
    return list.find(x => !sd.dibuka[x.id]) || list[(Object.keys(sd.dibuka).length + (ke.suratUlang || 0)) % list.length];
  }
  const suratBaru = () => T().surat.isi.some(x => !suratState().dibuka[x.id]);
  function surat() {
    if (!siap('baca-surat')) return false;
    const L0 = suratIni(), dibuka = () => !!suratState().dibuka[L0.id];
    const a = buka('baca-surat', { title: T().surat.title + ' · ' + L0.dari, expr: 'penasaran', line: '', tahap: () => dibuka() ? 'dibuka' : null, aksi: aksi() });
    if (!a) return false;
    if (dibuka()) say(a, 'surat.lagi', T().surat.lagi); else say(a, 'surat.baru', T().surat.baru);
    function aksi() {
      return dibuka() ? [{ id: 'baca', label: 'Baca', primary: true, fn: baca }, { id: 'simpan', label: 'Simpan suratnya', fn: x => x.selesai() }]
        : [{ id: 'buka', label: 'Buka surat', primary: true, fn: bukaSurat }, { id: 'nanti', label: 'Nanti aja', fn: x => x.tutup('batal') }];
    }
    async function bukaSurat(x) {
      if (dibuka()) return;
      x.line(...T().surat.buka);
      if (!await main(x, 'baca-surat', 'buka', () => { suratState().dibuka[L0.id] = Date.now(); simpan(); })) return;
      await baca(x);
    }
    async function baca(x) {
      // the letter's own words, then her reaction to THIS letter (the drawn faces: curious -> shy -> smiling)
      x.line(L0.baca, 'penasaran');
      if (!await main(x, 'baca-surat', 'baca', null, [{ f: 0.5, line: L0.reaksi[0], expr: L0.reaksi[1] }, { f: 0.62, hati: '♡' }])) return;
      if (!suratBaru()) ke.suratUlang = (ke.suratUlang || 0) + 1;
      x.aksi([{ id: 'simpan', label: 'Simpan suratnya', primary: true, fn: y => y.selesai() }]);
    }
    return true;
  }
  // =========================================================== Meja: jurnal (feeling -> sentence -> she writes it)
  function jurnal() {
    if (!siap('jurnal')) return false;
    const today = () => { const s = S(); return s.journal && s.journal[s.day]; };
    const a = buka('jurnal', { title: T().jurnal.title, expr: 'penasaran', line: '', tahap: () => today() ? 'selesai' : null, aksi: [],
      onClose: (x, why) => { if (why === 'selesai' && x.s.tulis) setTimeout(() => ZR.journalMoment(), 30); } });
    if (!a) return false;
    if (today()) { a.line(...T().jurnal.sudah); a.aksi([{ id: 'baca', label: 'Baca tulisan hari ini', primary: true, fn: x => x.line(today().text, 'malu') }, { id: 'selesai', label: 'Selesai', fn: x => x.selesai() }]); return true; }
    say(a, 'jurnal.buka', T().jurnal.buka);
    const FE = ZILA_LINES.deskSheet.feelings;
    a.aksi(Object.keys(FE).map(k => ({ id: 'rasa-' + k, label: k, primary: k === 'senang', fn: x => pilihKalimat(x, k) })).concat([{ id: 'nanti', label: 'Nanti aja', fn: x => x.tutup('batal') }]));
    function pilihKalimat(x, feel) {
      x.line(...T().jurnal.pilih);
      x.aksi(FE[feel].map((t, i) => ({ id: 'kalimat-' + i, label: t, primary: i === 0, fn: y => tulis(y, feel, t) })));
    }
    async function tulis(x, feel, text) {
      if (today()) return;
      say(x, 'jurnal.tulis', T().jurnal.tulis);
      const [sl, se] = giliran('jurnal.senyum', T().jurnal.senyum);
      const ok = await main(x, 'jurnal', 'aksi', () => {
        const s = S(); s.journal = s.journal || {};
        const keys = Object.keys(s.journal).sort(); while (keys.length > 13) delete s.journal[keys.shift()];   // two weeks, as before
        s.journal[s.day] = { feel, text }; x.s.tulis = true; ZR.event('journal'); simpan();
      }, [{ dt: 0, line: sl, expr: se }]);
      if (ok) x.aksi([{ id: 'selesai', label: 'Selesai', primary: true, fn: y => y.selesai() }]);
    }
    return true;
  }
  // =========================================================== Meja: laptop (typing; ZILA-PC unchanged behind a button)
  function ketik() {
    if (!siap('komputer')) return false;
    const a = buka('komputer', { title: T().ketik.title, expr: 'penasaran', line: '', aksi: aksi() });
    if (!a) return false;
    say(a, 'ketik.buka', T().ketik.buka);
    ZR.event('desk');                                      // "Buka laptop" goal, as opening ZILA-PC counted it
    function aksi() {
      return [{ id: 'ketik', label: 'Ngetik bentar', primary: true, fn: go },
        { id: 'pc', label: 'Buka ZILA-PC', sub: 'surat & game', fn: x => tutupLalu(x, () => { P.dir = 'up'; openLaptop(); }) },
        { id: 'udahan', label: 'Udahan', fn: x => x.selesai() }];
    }
    async function go(x) {
      say(x, 'ketik.ketik', T().ketik.ketik);
      const [ml, me] = giliran('ketik.mikir', T().ketik.mikir), [hl, he] = giliran('ketik.hasil', T().ketik.hasil);
      if (await main(x, 'komputer', 'aksi', null, [{ f: 0.3, line: ml, expr: me }, { f: 0.75, line: hl, expr: he }])) x.aksi(aksi());
    }
    return true;
  }
  // =========================================================== Cermin (asks the player; the answer gets a reaction)
  function ngaca() {
    if (!siap('ngaca')) return false;
    const a = buka('ngaca', { title: T().ngaca.title, expr: 'iseng', line: '', aksi: aksi() });
    if (!a) return false;
    say(a, 'ngaca.buka', T().ngaca.buka);
    function aksi() {
      return [{ id: 'pose', label: 'Coba pose', primary: true, fn: go },
        { id: 'baju', label: 'Pilih baju', fn: x => tutupLalu(x, () => lOpen('wardrobe')) }, { id: 'selesai', label: 'Udah', fn: x => x.selesai() }];
    }
    async function go(x) {
      say(x, 'ngaca.pose', T().ngaca.pose);
      const [tl, te] = giliran('ngaca.tanya', T().ngaca.tanya);
      if (!await main(x, 'ngaca', 'aksi', () => ZR.event('mirror'), [{ f: 0.8, line: tl, expr: te }])) return;
      x.aksi([{ id: 'cantik', label: 'Cantik!', primary: true, fn: y => { say(y, 'ngaca.cantik', T().ngaca.cantik); y.hati('♡'); y.aksi(aksi()); } },
        { id: 'biasa', label: 'Biasa aja', fn: y => { say(y, 'ngaca.biasa', T().ngaca.biasa); y.aksi(aksi()); } }]);
    }
    return true;
  }
  // =========================================================== Meja rias: skincare (pelembap, bedak) / full makeup
  const itemDari = type => ZTas.list(i => i.type === type)[0];
  const pakai = (type, langkah) => {
    const i = itemDari(type); if (i) ZTas.ubah(i, { meta: Object.assign({}, i.meta, { dipakai: ((i.meta && i.meta.dipakai) || 0) + 1 }) });
    if (typeof M === 'object' && M.done) { M.done[langkah] = true; typeof mSave === 'function' && mSave(); }       // the vanity look knows it
  };
  let keMakeup = false;
  function rias(awal) {
    if (!siap('skincare')) return false;
    const st = { tahap: null };
    const a = buka('skincare', { title: T().rias.title, expr: 'penasaran', line: '', tahap: () => st.tahap, aksi: aksi() });
    if (!a) return false;
    say(a, 'rias.buka', T().rias.buka);
    function aksi() {
      return [{ id: 'pelembap', label: 'Pelembap', sub: 'skincare', primary: !st.tahap, fn: x => oles(x, 'krim') },
        { id: 'bedak', label: 'Bedak', sub: 'tipis', primary: st.tahap === 'pelembap', fn: x => oles(x, 'bedak') },
        { id: 'makeup', label: 'Dandan lengkap', sub: 'meja rias', fn: x => tutupLalu(x, () => { keMakeup = true; try { startMakeup(); } finally { keMakeup = false; } }) },
        { id: 'selesai', label: 'Udah', fn: x => x.selesai() }];
    }
    async function oles(x, jenis) {
      const krim = jenis === 'krim';
      say(x, 'rias.' + jenis, T().rias[jenis]);
      const [hl, he] = giliran('rias.' + jenis + 'Hasil', T().rias[jenis + 'Hasil']);
      const ok = await main(x, 'skincare', jenis, () => { pakai(krim ? 'skincare.pelembap' : 'makeup.bedak', krim ? 'skin' : 'powder'); st.tahap = krim ? 'pelembap' : 'bedak'; ZR.event('vanity'); },
        [{ dt: 0, line: hl, expr: he }, { dt: 150, hati: '✦' }]);
      if (ok) x.aksi(aksi());
    }
    if (awal) setTimeout(() => ZAdegan.api === a && oles(a, awal), 0);
    return true;
  }
  if (typeof startMakeup === 'function') {
    const prev = startMakeup;
    startMakeup = function () {
      if (!keMakeup && currentMap === 'room' && !vBusy() && rias()) return;
      return prev.apply(this, arguments);
    };
  }
  // the moisturiser and powder in the bag: "Pakai" opens the same scene with that step
  ZAksi.tambah({ id: 'pakai-rias', label: 'Pakai', sub: 'di meja rias', urut: 0, when: (i, c) => c.map === 'room' && (i.type === 'skincare.pelembap' || i.type === 'makeup.bedak') && siap('skincare'),
    fn: i => rias(i.type === 'skincare.pelembap' ? 'krim' : 'bedak') });
  // mirror: the scene, except when the wardrobe sends her to check an outfit (that preview stays the old page)
  if (typeof lMirror === 'function') {
    const prev = lMirror;
    lMirror = function () {
      if (!L.fromWardrobe && L.page === 'mirror' && siap('ngaca')) { vEnd(); ngaca(); return; }
      return prev.apply(this, arguments);
    };
  }

  // =========================================================== Toples camilan (Codex #143): a room object
  const TOPLES = { x: 1100, y: 590, dir: 'assets/kamar/toples-camilan/', w: 64, h: 64, anchor: [32, 56] };
  const tImg = {};
  const tGambar = k => { if (!tImg[k]) { tImg[k] = new Image(); tImg[k].src = TOPLES.dir + k + '.webp'; } return tImg[k]; };
  // the picture follows the real stock: 4-6 full, 1-3 a few, 0 empty
  const tKondisi = () => { const n = window.ZToples ? ZToples.stok() : 0; return n >= 4 ? 'penuh' : n >= 1 ? 'sedikit' : 'kosong'; };
  function tDraw() {
    const im = tGambar(tKondisi()); if (!im.complete || !im.naturalWidth) return;
    X.save();
    X.globalAlpha = 0.22; X.fillStyle = '#2a1522'; X.beginPath(); X.ellipse(TOPLES.x, TOPLES.y - 1, 15, 4, 0, 0, 7); X.fill();   // contact shadow
    X.globalAlpha = 1; X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high';
    X.drawImage(im, TOPLES.x - TOPLES.anchor[0], TOPLES.y - TOPLES.anchor[1], TOPLES.w, TOPLES.h);
    X.restore();
  }
  for (const k of ['penuh', 'sedikit', 'kosong']) tGambar(k);
  if (Array.isArray(window.interactables || (typeof interactables !== 'undefined' && interactables))) {
    const IA = typeof interactables !== 'undefined' ? interactables : window.interactables;
    const at = IA.findIndex(o => o.id === 'catbed');
    IA.splice(at < 0 ? IA.length : at, 0, { id: 'toples', x: TOPLES.x - 20, y: TOPLES.y - 44, w: 40, h: 44 });
  }
  if (typeof solids !== 'undefined' && Array.isArray(solids)) solids.push({ x: TOPLES.x - 17, y: TOPLES.y - 14, w: 34, h: 14 });
  // =========================================================== World state (overlays on the room art, Codex assets)
  // The room keeps its baked Bedroom V2 art. A state seen in a popup shows in the room only through a small patch cut
  // from that same art (world px = latar-kamar-bersih px), drawn right over the background, under items and Zila.
  // A patch is used only when assets/kamar/dunia/manifest.json lists it: no listed file, no request, nothing drawn.
  // Same gate as the scenes: players need "approved": true from the owner, ?seni=review shows "review" too.
  // Nothing here is a chore: a messy desk or an unmade bed never costs mood, energy or goals.
  const hariIni = t => { const d = new Date(t), n = new Date(); return d.toDateString() === n.toDateString(); };
  const DUNIA = {
    'meja-rapi':        () => S().meja === 'rapi',
    'meja-berantakan':  () => S().meja === 'berantakan',
    'surat-tertutup':   () => suratBaru() && !Object.values(suratState().dibuka).some(hariIni),
    'surat-terbuka':    () => Object.values(suratState().dibuka).some(hariIni),
    'kasur-kusut':      () => S().kasur === 'kusut',
  };
  const dunia = { m: null, img: {} };
  fetch('assets/kamar/dunia/manifest.json').then(r => r.ok ? r.json() : null).then(m => { dunia.m = (m && m.overlays) || {}; }).catch(() => { dunia.m = {}; });
  const duniaBoleh = o => o && o.file && (o.approved === true || (ZSeni.mode !== 'pemain' && (o.status === 'review' || o.status === 'lolos')));
  function duniaAktif() {
    if (!dunia.m) return [];
    return Object.keys(DUNIA).filter(id => duniaBoleh(dunia.m[id]) && DUNIA[id]());
  }
  function duniaDraw() {
    for (const id of duniaAktif()) {
      const o = dunia.m[id];
      let im = dunia.img[id]; if (!im) { im = dunia.img[id] = new Image(); im.src = 'assets/kamar/dunia/' + o.file; }   // lazy: loaded the first time the state is on
      if (im.complete && im.naturalWidth) X.drawImage(im, o.x, o.y, o.w || im.naturalWidth, o.h || im.naturalHeight);
    }
  }
  // the bed after sleeping or lying down: unmade until a new day (she makes it in the morning, off screen)
  if (typeof ZR.event === 'function') {
    const prevEv = ZR.event;
    ZR.event = function (id) { if ((id === 'bed' || id === 'rest') && currentMap === 'room') { S().kasur = 'kusut'; S().kasurHari = S().day; simpan(); } return prevEv.apply(this, arguments); };
  }
  if (S().kasur && S().kasurHari !== S().day) { delete S().kasur; delete S().kasurHari; simpan(); }

  const prevDraw = drawPlayer;
  drawPlayer = function () {
    if (currentMap !== 'room' || (typeof ZLok === 'object' && ZLok.current)) return prevDraw.apply(this, arguments);
    duniaDraw();
    if (TOPLES.y <= P.y) tDraw();
    const r = prevDraw.apply(this, arguments);
    if (TOPLES.y > P.y) tDraw();
    return r;
  };
  function toples() {
    if (!window.ZToples) return;
    if (ZToples.bisa()) { ZToples.ambil(); ZSuara.main('kertas'); const [l, e] = giliran('toples', T().toples.ambil); ZR.sayLine(l, 2800, e); return; }
    const [l, e] = ZToples.stok() ? T().toples.penuhTas : T().toples.kosong; ZR.sayLine(l, 2800, e);
  }
  ZR.route('toples', toples, ['Toples camilan', 'Ambil']);

  window.ZKamarK1 = { tidur, hp, belajar, rapikan, surat, jurnal, ketik, ngaca, rias, elus, main: mainOyen, toples, siap, suratBaru, toplesKondisi: tKondisi, dunia: duniaAktif };
})();
