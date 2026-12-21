/* ZsRoom · Ubud three-gate subak puzzle in the regional world (Sprint 2 Wave 3, #239 / #251).
 *
 * The puzzle is the legacy Bali map activity (bali.html, activity() for loc 'ubud', "Alirkan air ke sawah"), ported
 * unchanged so the Ubud zone's "Atur" POI plays the real thing instead of a stand-in line:
 *  - three gates, each tap cycles Tutup -> Kecil -> Sedang -> Tutup;
 *  - the marks on the dyke ask for small, medium, small: goal [1, 2, 1];
 *  - legacy art spot-ubud-water.webp above the gates, the same gate flow heights (4 % / 38 % / 72 %);
 *  - on success the same closing line and the same progress: the Ubud stamp in the legacy Bali save
 *    ('zilas-world-bali-v1' marks.ubud), so the old map and the region share one stamp. Other fields are kept.
 * The legacy puzzle and its art are already player-facing in bali.html, so no new approval gate applies; the Ubud zone
 * itself stays behind its own review gate (seni approved:false).
 */
(() => {
  'use strict';
  const KEY = 'zilas-world-bali-v1', GOAL = [1, 2, 1], NAMA = ['Tutup', 'Kecil', 'Sedang'], ALIR = ['4%', '38%', '72%'];
  const ART = 'assets/bali/spot-ubud-water.webp';
  let v = [0, 0, 0];

  function cap() {                                   // the legacy stamp, shared with bali.html
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null') || { seen: false, loc: 'ubud', marks: {} };
      s.marks = Object.assign({}, s.marks, { ubud: true });
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) { /* private mode: the stamp is cosmetic */ }
  }
  const sudah = () => { try { return !!((JSON.parse(localStorage.getItem(KEY) || 'null') || {}).marks || {}).ubud; } catch (e) { return false; } };

  function gambar() {
    const img = document.createElement('img'); img.src = ART; img.alt = 'Tiga pintu air di Ubud';
    img.style.cssText = 'width:100%;display:block;max-height:30dvh;object-fit:contain;border-radius:4px';
    return img;
  }
  function pintu() {
    const row = document.createElement('div');
    row.className = 'ubudAir';
    row.style.cssText = 'display:flex;gap:10px;justify-content:center;align-items:flex-end;height:96px;margin:6px 0';
    v.forEach((x, i) => {
      const g = document.createElement('span');
      g.dataset.pintu = i; g.dataset.alir = x;
      g.style.cssText = 'display:grid;place-items:end center;width:24%;height:80%;position:relative;border:2px solid #6d5748;background:#614e49a8;overflow:hidden';
      const air = document.createElement('i');
      air.style.cssText = 'position:absolute;bottom:0;left:0;right:0;height:' + ALIR[x] + ';background:repeating-linear-gradient(160deg,#9dc8bd 0 5px,#7ca9a7 5px 10px)';
      const b = document.createElement('b'); b.textContent = NAMA[x];
      b.style.cssText = 'z-index:1;font:12px monospace;background:#302437bb;color:#fff;padding:3px';
      g.append(air, b); row.append(g);
    });
    const p = document.createElement('p');
    p.textContent = 'Ikuti tanda di pematang: aliran kecil, sedang, kecil. Ketuk pintu air untuk mengatur alirannya.';
    const wrap = document.createElement('div'); wrap.append(p, row);
    return wrap;
  }
  function air() {
    ZLok.sheet({
      kicker: 'UBUD · SUBAK', title: 'Tiga pintu air', who: 'zila', expr: 'netral',
      line: 'Pelan-pelan yaa.. kalau urutannya pas, airnya sampai ke petak paling ujung.',
      art: gambar(), body: pintu(),
      actions: v.map((x, i) => ({
        id: 'pintu-' + (i + 1), label: 'Pintu ' + (i + 1) + ' · ' + NAMA[x].toLowerCase(), icon: 'sparkle',
        fn: () => { v[i] = (x + 1) % 3; if (v.every((y, j) => y === GOAL[j])) selesai(); else air(); },
      })).concat([{ id: 'kembali', label: 'Kembali', ghost: true, icon: 'back', fn: () => ZUI.sheetApi.close() }]),
    });
  }
  function selesai() {
    cap();
    ZLok.sheet({
      kicker: 'UBUD · SUBAK', title: 'Airnya sampai ke tiga petak', who: 'febri', expr: 'senang',
      line: 'Yang tengah hampir luber tadi. Untung ada kamu yang ngecek ujungnya.',
      actions: [{ id: 'cap', label: 'Cap Ubud', primary: true, icon: 'heart', fn: () => ZUI.sheetApi.close() }],
    });
  }
  function buka() {
    if (typeof ZLok !== 'object' || typeof ZUI !== 'object') return false;
    v = [0, 0, 0];                                     // every visit starts with the gates shut, as in the legacy map
    air();
    return true;
  }
  window.ZUbudAir = { buka, sudah, GOAL, KEY };
})();
