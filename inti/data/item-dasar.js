/* Base items of the global inventory (P1.4 proof of concept): personal things, a gift, flowers, makeup, skincare,
 * a cat treat, stationery, a keepsake. Shop products register themselves (kota/mixue-toko.js: 'mixue.<id>').
 *
 * ART SEMENTARA: the makeup / skincare icons reuse the approved vanity tool art (assets/kamar/makeup-*.webp);
 * the others are small vector stand-ins drawn here, until Codex delivers the item art listed in
 * docs/p1_4/CODEX_KONTRAK_P1_4.md §2 (one PNG per item and state, transparent, same 512 px card as the shop items).
 * Starter items (ZTas.awal) are given once, on the first load of a save that has no inventory yet.
 */
(() => {
  'use strict';
  // a vector stand-in drawn in a 100 x 100 box; in the world ('meja') it stands bottom-centre, h world units tall
  const vec = (paint, h = 18) => ({
    draw(g, i, x, y, size, role) {
      g.save();
      if (role === 'meja') { const k = h / 100; g.translate(x - 50 * k, y - 100 * k); g.scale(k, k); }
      else { const k = size / 100; g.translate(x, y); g.scale(k, k); }
      g.lineJoin = 'round'; g.lineCap = 'round'; paint(g, i); g.restore(); return true;
    },
  });
  const ink = '#3a2229';
  function box(g, x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = ink; g.stroke(); }
  const GIFT = (g, i) => {
    const open = i.cond === 'dibuka';
    box(g, 18, 44, 64, 46, 6, '#f3a9c2');
    g.fillStyle = '#fff3c4'; g.fillRect(45, 44, 10, 46); g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(45, 44, 10, 46);
    if (open) { g.save(); g.translate(14, 40); g.rotate(-0.5); box(g, 0, -12, 70, 14, 4, '#f7bfd2'); g.restore(); g.fillStyle = '#fff'; for (const [a, b] of [[30, 30], [62, 26], [50, 18]]) { g.beginPath(); g.arc(a, b, 2.5, 0, 7); g.fill(); } }
    else { box(g, 14, 32, 72, 14, 4, '#f7bfd2'); g.fillStyle = '#fff3c4'; g.fillRect(45, 32, 10, 14);
      g.beginPath(); g.ellipse(40, 27, 11, 7, -0.5, 0, 7); g.ellipse(60, 27, 11, 7, 0.5, 0, 7); g.fillStyle = '#e0728f'; g.fill(); g.stroke(); }
  };
  const BOUQUET = (g, i) => {
    g.fillStyle = '#8cc08a'; g.strokeStyle = ink; g.lineWidth = 3;
    for (const a of [-0.35, 0, 0.35]) { g.save(); g.translate(50, 70); g.rotate(a); g.beginPath(); g.ellipse(0, -26, 6, 14, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    const c = i.cond === 'layu' ? ['#c9a1ad', '#d1b2a0', '#bfa3b8'] : ['#f28fb0', '#ffd27a', '#f5a3c7'];
    for (const [x, y, k] of [[38, 30, 0], [62, 30, 1], [50, 20, 2], [44, 42, 1], [58, 42, 0]]) { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fillStyle = c[k]; g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, 3, 0, 7); g.fillStyle = '#fff6'; g.fill(); }
    g.beginPath(); g.moveTo(30, 50); g.lineTo(70, 50); g.lineTo(58, 94); g.lineTo(42, 94); g.closePath(); g.fillStyle = '#fbeedd'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(50, 66, 12, 5, 0, 0, 7); g.fillStyle = '#e0728f'; g.fill(); g.stroke();
  };
  const TREAT = g => {
    box(g, 22, 20, 56, 70, 10, '#ffe4b8'); g.fillStyle = '#f2a65a'; g.fillRect(22, 20, 56, 14); g.strokeRect(22, 20, 56, 14);
    g.fillStyle = ink; g.beginPath(); g.ellipse(50, 60, 14, 10, 0, 0, 7); g.fill(); g.fillStyle = '#ffe4b8';
    for (const [x, y] of [[40, 50], [50, 47], [60, 50]]) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
    g.fillStyle = '#c4557a'; g.font = '900 13px sans-serif'; g.textAlign = 'center'; g.fillText('meow', 50, 84);
  };
  const BOOK = g => {
    box(g, 22, 14, 56, 76, 6, '#b9a3e3'); g.fillStyle = '#fffaf3'; g.fillRect(70, 18, 6, 68);
    box(g, 32, 30, 36, 18, 3, '#fffaf3'); g.fillStyle = '#e0728f'; g.beginPath(); g.arc(44, 66, 5, 0, 7); g.arc(54, 66, 5, 0, 7); g.fill();
    g.beginPath(); g.moveTo(39, 68); g.lineTo(49, 80); g.lineTo(59, 68); g.fill();
  };
  const PHOTO = g => {
    g.save(); g.translate(50, 52); g.rotate(-0.08); box(g, -32, -38, 64, 76, 3, '#fffaf3'); box(g, -26, -32, 52, 48, 2, '#f6d6c4');
    g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(12, -20, 7, 0, 7); g.fill();
    g.fillStyle = '#e8a0b4'; g.beginPath(); g.moveTo(-26, 16); g.lineTo(-8, -6); g.lineTo(6, 8); g.lineTo(14, 0); g.lineTo(26, 16); g.closePath(); g.fill();
    g.restore();
  };
  const CLIP = g => {
    g.strokeStyle = ink; g.lineWidth = 3;
    g.beginPath(); g.moveTo(50, 50); g.bezierCurveTo(20, 20, 14, 70, 50, 50); g.bezierCurveTo(86, 20, 92, 70, 50, 50); g.fillStyle = '#f5a3c7'; g.fill(); g.stroke();
    g.beginPath(); g.arc(50, 50, 7, 0, 7); g.fillStyle = '#e0728f'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(30, 66); g.lineTo(70, 66); g.stroke();
  };
  const tool = (src, h) => ({ src, h, fill: 0.8 });
  const D = [
    ['hadiah.kado-kecil', { name: 'Kado kecil', cat: 'hadiah', cerita: true, stack: false, desc: 'Kotak kado berpita. Dari siapa yaa... dibuka di kamar aja.', art: vec(GIFT, 16), tempat: ['meja', 'rias', 'rak'], aksi: ['buka'] }],
    ['koleksi.jepit-pita', { name: 'Jepit rambut pita', cat: 'koleksi', desc: 'Jepit pita pink, kecil dan lucu. Isi kado.', art: vec(CLIP, 8), tempat: ['meja', 'rias', 'rak'] }],
    ['bunga.buket-mawar', { name: 'Buket bunga', cat: 'bunga', stack: false, desc: 'Buket bunga kecil, wangi. Enak ditaruh di meja.', art: vec(BOUQUET, 24), tempat: ['meja', 'rias', 'rak'], aksi: ['cium'] }],
    ['makeup.lipstik', { name: 'Lipstik rose', cat: 'makeup', desc: 'Warna rose yang lembut, favorit.', art: tool('assets/kamar/makeup-lip.webp', 12), tempat: ['rias', 'meja'], aksi: ['pakai'] }],
    ['makeup.bedak', { name: 'Bedak tabur', cat: 'makeup', desc: 'Bedak tipis biar wajah halus.', art: tool('assets/kamar/makeup-powder.webp', 9), tempat: ['rias', 'meja'] }],
    ['skincare.pelembap', { name: 'Pelembap', cat: 'skincare', desc: 'Pelembap wajah, pakai sebelum makeup.', art: tool('assets/kamar/makeup-skin.webp', 11), tempat: ['rias', 'meja'] }],
    ['alat.camilan-oyen', { name: 'Camilan Oyen', cat: 'alat', desc: 'Camilan kucing kesukaan Oyen. Kasih kalau lagi dekat dia.', art: vec(TREAT, 14), tempat: ['meja', 'rak'], aksi: ['berikan'] }],
    ['buku.catatan', { name: 'Buku catatan', cat: 'buku', desc: 'Buku catatan ungu buat nulis yang penting-penting.', art: vec(BOOK, 14), tempat: ['meja', 'rak'] }],
    ['kenangan.polaroid', { name: 'Foto polaroid', cat: 'kenangan', stack: false, desc: 'Satu foto polaroid. Kenangan kecil yang disimpan baik-baik.', art: vec(PHOTO, 14), tempat: ['meja', 'rias', 'rak'] }],
  ];
  for (const [t, d] of D) ZItem.daftar(t, d);
  // starter items (once per save, see ZTas)
  for (const s of [
    { type: 'hadiah.kado-kecil', cond: 'terbungkus' }, { type: 'bunga.buket-mawar', cond: 'segar' }, { type: 'makeup.lipstik' },
    { type: 'makeup.bedak' }, { type: 'skincare.pelembap' }, { type: 'alat.camilan-oyen', qty: 3 }, { type: 'buku.catatan' }, { type: 'kenangan.polaroid' },
  ]) ZTas.awal(s);
})();
