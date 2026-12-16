/* ZsRoom · Mixue Living Store (Sprint 2, #183): who works and who comes in, on the shared NPC system (kota/npc.js,
 * ZNpc.siklus). Coordinates are world units of the R2 painting (assets/mixue-hd/latar-a2-r2.webp, 1 px = 1 u).
 *
 * Staff: the cashier behind the till, the drink maker between the ice-cream machine and the pickup shelf, the cleaner
 * wiping the two customer tables and the floor. Customers: in through the door, queue at the left of the rope post,
 * order at the left end of the counter (Zila orders in the middle), wait right of the bin, pick up, sit at table T1 or
 * T3 (or take it away when both are full), eat / drink, throw the cup in the bin, out through the door, back later.
 * Never in Zila's way: T2 (meja2) and T4 (meja4) are hers and no NPC sits there; no NPC stops on the door, the till
 * front where she orders, or the pickup / bin while she is there (jauhZila); walking NPCs wait when she is on their
 * path (ZNpc). Routes go round the tables and the rope post through the waypoints below (checked by
 * tools/lokasi/test-mixue-npc.cjs). Population: 3 staff + 8 customers = 11 (#183 target 9–14 for this shop).
 * Without approved NPC art the player sees no NPC here (Workflow Q); review modes show labelled placeholders.
 */
// Mixue / Lhokseumawe characters for the shared library (ZDUNIA_RUPA): generic uniforms, no real logos or faces
Object.assign(ZDUNIA_RUPA, {
  'mixue-kasir':     { peran: 'Kasir Mixue: kerudung merah, kaos seragam merah-putih tanpa logo, celemek; pose kerja = mengetik di kasir', tinggi: 94 },
  'mixue-peracik':   { peran: 'Peracik minuman: topi/kerudung merah, celemek, sarung tangan; pose kerja = meracik', tinggi: 98 },
  'mixue-kebersihan':{ peran: 'Petugas kebersihan: kaos seragam, celemek, lap/sapu; pose kerja = mengelap meja', tinggi: 97 },
  'aceh-mahasiswi':  { peran: 'Mahasiswi Lhokseumawe: kerudung, tunik, tas selempang; duduk-makan (minum)', tinggi: 93 },
  'aceh-pemuda':     { peran: 'Pemuda Lhokseumawe: kemeja/kaos, celana panjang, ponsel; duduk-makan', tinggi: 101 },
  'aceh-ibu':        { peran: 'Ibu Aceh: kerudung panjang, gamis, tas tangan; duduk-makan', tinggi: 95 },
  'aceh-pelajar':    { peran: 'Pelajar SMA: seragam putih-abu, ransel; duduk-makan', tinggi: 97 },
});

const ZMIXUE_NPC = {
  titik: {
    luar: [768, 940], masuk: [768, 862], pintu: [768, 862],
    pesan: [545, 405],                                           // left end of the till; Zila orders at 570..710
    ambil: [945, 418], sampah: [1000, 414],
    'kiri-atas': [470, 422], 'kiri-bawah': [470, 668], 'tengah-bawah': [700, 668], 'tengah-atas': [770, 470],
    'kanan-atas': [1065, 500], 'kanan-bawah': [1065, 705], 'depan-pintu': [820, 780],
    // staff behind the counters. The R2 painting is already clean (no baked cashier, Codex #185) and has no floor
    // there (the counter top runs to the wall), so the figure is cut at the counter top's back edge (potong: y 292
    // till, 306 pickup): head and torso show above the counter, as behind any counter in 3/4 view. No patch needed.
    kasir: [622, 318], 'kasir-kiri': [560, 318], mesin: [500, 316], 'rak-ambil': [868, 330],
    't1-lap': [348, 548], 't3-lap': [1052, 596], 'lantai-a': [700, 560], 'lantai-b': [1210, 640], sudut: [1240, 470],
  },
  antre: { kasir: [[545, 456], [545, 512], [545, 568], [545, 624]] },   // slot 0 = front, left of the rope post (x 612)
  kursi: {
    tunggu: [{ p: [1045, 446], hadap: 'left', pose: null }, { p: [1098, 472], hadap: 'left', pose: null }, { p: [1146, 442], hadap: 'left', pose: null }],
    meja: [   // customer tables T1 and T3 only (T2 / T4 are Zila's); y follows the chair occluders (front chair covers the sitter)
      { p: [264, 618], hadap: 'up', pose: 'makan', masuk: ['tengah-atas', 'tengah-bawah', [400, 672], [264, 672]], keluar: [[264, 672], [400, 672], 'tengah-bawah', 'tengah-atas'] },
      { p: [967, 665], hadap: 'up', pose: 'makan', masuk: ['kanan-atas', 'kanan-bawah', [967, 705]], keluar: [[967, 705], 'kanan-bawah', 'kanan-atas'] },
      { p: [967, 562], hadap: 'down', pose: 'makan', masuk: [[967, 472]], keluar: [[967, 472]] },
    ],
  },
  aktor: [],
};
(() => {
  const N = ZMIXUE_NPC, ke = (t, o) => Object.assign({ ke: t }, o || {});
  const pelanggan = [
    { antre: 'kasir' },                                         // in through the door straight into the queue
    ke('pesan', { lama: [2.5, 4], hadap: 'up', jauhZila: 60 }),
    { kursi: 'tunggu', lewat: ['kiri-atas', 'kiri-bawah', 'tengah-bawah', 'tengah-atas'], lama: [4, 8] },
    ke('ambil', { lama: [1, 1.6], hadap: 'up', jauhZila: 70, bawa: true }),
    { kursi: 'meja', lama: [16, 28], penuh: 1 },               // both tables taken: take it away (skip the bin)
    ke('sampah', { lama: [0.8, 1.2], hadap: 'up', pose: 'buang', jauhZila: 60, buang: true }),
    ke('luar', { lewat: ['kanan-atas', 'kanan-bawah', 'depan-pintu', 'pintu'] }),   // out through the door, no stop on it
    { hilang: [8, 20] },
  ];
  const tamu = [
    ['pelanggan-1', 'aceh-mahasiswi', 0], ['fadil', 'aceh-pemuda', 5, 'Bang Fadil', ['Antrinya lumayan ya sore gini.', 'Zila: Iyaa, tapi cepet kok dipanggilnya.', 'Mau pesen sundae buat adek, hehe.']],
    ['pelanggan-3', 'aceh-ibu', 11], ['pelanggan-4', 'aceh-pelajar', 18], ['pelanggan-5', 'aceh-ibu', 26],
    ['pelanggan-6', 'aceh-pemuda', 34], ['pelanggan-7', 'aceh-pelajar', 43],
    // customers are only the X2 Lhokseumawe rupa (#197): they alone have carry, sit-eat (up/down) and bin poses
  ];
  for (const [id, rupa, mulai, name, lines] of tamu)
    N.aktor.push({ id, rupa, name: name || 'Pelanggan', ambien: !name, lines, speed: 48 + (mulai % 7), mulai, awal: 'luar', siklus: pelanggan });
  // a regular at T1's back chair, talkable; staff loops
  N.aktor.push({ id: 'rara', rupa: 'aceh-mahasiswi', name: 'Kak Rara', awal: [264, 516], siklus: [{ ke: [264, 516], lama: 1e9, hadap: 'down', pose: 'makan' }],
    lines: ['Hai kakk, sendirian aja?', 'Kak Rara: Nunggu temen, hehe. Kamu baru pertama ke sini?', 'Zila: Ga sih, tapi tiap ke sini selalu bingung milih 😭', 'Kak Rara: Sama! Twin topping paling aman sih.'] });
  N.aktor.push({ id: 'kasir', rupa: 'mixue-kasir', name: 'Kak Dani', staf: true, speed: 40, awal: 'kasir', potong: 292,
    siklus: [ke('kasir', { lama: [6, 12], hadap: 'down', pose: 'kerja' }), ke('kasir-kiri', { lama: [3, 6], hadap: 'down' })] });
  N.aktor.push({ id: 'peracik', rupa: 'mixue-peracik', name: 'Peracik', staf: true, ambien: true, speed: 46, awal: 'mesin',
    potong: 292, siklus: [ke('mesin', { lama: [5, 9], hadap: 'up', pose: 'kerja', potong: 292 }), ke('rak-ambil', { lama: [1.5, 2.5], hadap: 'down', pose: 'kerja', potong: 306 })] });
  N.aktor.push({ id: 'kebersihan', rupa: 'mixue-kebersihan', name: 'Petugas kebersihan', staf: true, ambien: true, speed: 40, awal: 'sudut',
    siklus: [ke('t3-lap', { lewat: ['kanan-atas'], lama: [4, 6], hadap: 'left', pose: 'kerja', jauhZila: 80 }), ke('lantai-b', { lama: [3, 5], hadap: 'down', pose: 'kerja', jauhZila: 80 }),
      ke('lantai-a', { lewat: ['kanan-bawah', 'tengah-bawah'], lama: [3, 5], hadap: 'down', pose: 'kerja', jauhZila: 80 }),
      ke('t1-lap', { lewat: ['tengah-bawah', [400, 672], [400, 560]], lama: [4, 6], hadap: 'left', pose: 'kerja', jauhZila: 80 }),
      ke('sudut', { lewat: [[400, 560], [400, 672], 'tengah-bawah', 'kanan-bawah', 'kanan-atas'], lama: [6, 10], hadap: 'down' })] });
})();
