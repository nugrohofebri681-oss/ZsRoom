# Lhokseumawe P1.1b — Mixue A2: layout revisi, preview skala Zila, rancangan oklusi

**Status: menunggu tinjauan pemilik.** Dasar: persetujuan pemilik "P1.1 MIXUE HD: OWNER APPROVAL"
(Layout A dengan revisi, sampel pose Pink 12 frame, brief Codex boleh dibuat).

Yang ada di checkpoint ini:

| # | Target pemilik | Status | File |
|---|---|---|---|
| 1 | Konsep lukis interior Mixue A yang diperbaiki | **brief siap untuk Codex**. Lukisannya dibuat Codex, bukan Claude | `CODEX_BRIEF_MIXUE_KONSEP.md` |
| 2 | Layout kursi, antrean, dan jalur | selesai, tervalidasi otomatis | `p1_1/kandidat-A2*.jpg`, `p1_1/validasi-A2.json` |
| 3 | Preview interior pada skala Zila asli | selesai (blockout A2 di game asli) | `p1_1/preview/` |
| 4 | Rancangan layer oklusi | selesai | `p1_1/rancangan-oklusi-A2.jpg`, §4 |
| — | Brief pose Pink 12 frame | **draf, DITAHAN** sampai interior disetujui | `CODEX_BRIEF_POSE_DUDUK_PINK.md` |

Gameplay P1 tidak diubah. `kota/zlok.js`, `kota/mixue.js`, dan `index.html` tidak disentuh di
checkpoint ini. Preview memasang layout A2 ke game **saat runtime saja** lewat Playwright.

## 1. Perubahan A → A2

Bandingkan: `p1_1/perbandingan-A-vs-A2.jpg`.

| Bagian | A (P1.1) | A2 (sekarang) | Alasan |
|---|---|---|---|
| Kursi | kiri/kanan meja | **hanya depan & belakang meja** | pose yang ada/disetujui: hadap kamera (kursi belakang) dan membelakangi kamera (kursi depan). Pose samping tidak dibuat |
| Meja | 4 meja simetris 2×2 | 4 meja **tidak simetris**: T1 (205,515) Kak Rara, T2 (330,735) kosong, T3 (905,560) pasangan, T4 (1095,750) kosong | tata letak organik |
| Bangku jendela kiri | ada | dihapus | menghalangi jalur kiri, dan kursinya menyamping |
| Kasir | x 380–840 (460 u) | **x 430–720 (290 u)** + mesin & freezer di belakang | kasir dan meja ambil muat dalam satu lebar kamera portrait |
| Etalase topping | — | x 730–770, di antara dua konter | pemisah visual: dua konter terbaca sebagai dua tempat |
| Meja ambil | x 950–1210, sejajar kasir | **x 780–960, maju 18 u**, rak gelas di belakang | dekat kasir, tetap terpisah, terbaca di portrait |
| Tali antre | dua tali (520 & 700) | **satu tali di x 612** (sisi kiri lajur) | lajur antre lebih lega, tidak ada lorong sempit |
| Bang Fadil | (760,560) | (677,548), di lajur antre, kakinya solid | dia antre, bukan menghalangi jalur ke meja ambil |
| Snow King | (1290,760) dekat pintu | (1290,585) di sisi kanan | ruang foto tidak mengganggu arus pintu |
| Tanaman | 3 | 4, di sudut | sudut ruangan tidak kosong |
| Pintu staf, jendela | jendela 2 | jendela 2 + pintu staf di dinding kanan | detail dinding, tidak bisa dimasuki |
| Papan | MIXUE & AMBIL PESANAN di kanan | MIXUE di atas menu, AMBIL PESANAN di atas meja ambil | tiap papan menempel ke konternya |

Ukuran tetap: Zila 95 u, konter 56 u, meja 36 u, kursi 26 u, tanaman 80 u (skala Bedroom V2).

## 2. Validasi jalur (aturan game yang sama)

`python3 tools/lokasi/mixue_layout.py` → `p1_1/validasi-A2.json`. Validator memakai aturan
`blocked()` dari `kota/zlok.js` (kotak kaki x±15, y−14..+3) dan probe interaksi (52 u di depan
dada, objek diperbesar 25 u).

| Titik | Terjangkau dari pintu | Lebar tersempit di rute | Catatan |
|---|---|---|---|
| Kasir | ya | 126 u | dari lajur antre |
| Meja ambil | ya | 126 u | |
| Meja kiri bawah (T2) — duduk | ya, kursi depan bebas | > 280 u | titik duduk (385,862) hadap atas |
| Meja kanan bawah (T4) — duduk | ya, kursi depan bebas | > 280 u | titik duduk (1150,876) hadap atas |
| Kak Rara, Bang Fadil, pasangan | ya | 126 u | |
| Snow King | ya | 126 u | |
| Pintu | ya | — | |

126 u = 4,2× lebar kaki Zila (30 u). Tidak ada titik yang harus dicapai lewat furnitur.
Lantai bebas 532.052 u² (A: 516.396 u²).

## 3. Preview di game (skala Zila asli)

`node tools/lokasi/preview-mixue.cjs` → `p1_1/preview/` (emulasi Chromium, **bukan HP fisik**).

| Cek | Hasil |
|---|---|
| Semua titik berdiri terjangkau dengan `blocked()` milik game | lulus |
| Berdiri di tiap titik memilih objek yang benar (`resolve()` milik game) | lulus, 8/8 |
| Portrait 412×915: di kasir **dan** di meja ambil, kedua konter masuk kamera | lulus (kamera 569 u; kasir x 448–1017, ambil x 501–1070) |
| Tidak ada error halaman | lulus |

Screenshot: desktop / portrait / landscape × (kasir, meja ambil, duduk), plus
`desktop-oklusi-belakang-meja.jpg` (Zila di belakang Snow King: tertutup, hanya rambut terlihat).

Batasan jujur:
- Zila di posisi "duduk" masih berdiri di titik duduk. Pose duduk menunggu sampel Pink.
- NPC di preview masih bagian dari gambar blockout (belum objek terpisah), jadi mereka belum
  menutupi Zila. NPC sebagai objek terpisah ada di rencana layer L2.
- Dengan `--bg` yang sama, harness ini dipakai lagi untuk konsep lukis Codex.

## 4. Rancangan layer oklusi (untuk integrasi berikutnya)

Gambar: `p1_1/rancangan-oklusi-A2.jpg`. Data: `p1_1/layout-kandidat.json` → `A2.occ`
(25 potongan). Format sudah sama dengan `occ` di `kota/zlok.js`: `{base, rects}`.

Cara kerja (sudah dipakai Mixue P1): latar digambar dulu, lalu Zila, NPC, dan potongan art
diurutkan menurut `y`. Potongan dengan `base` lebih besar dari kaki Zila digambar di atasnya, jadi
benda di depan menutupi Zila.

| Grup | Potongan | Garis dasar | Catatan untuk lukisan |
|---|---|---|---|
| Konter belakang | 1 kasir, 4 etalase, 5 meja ambil, 7 tempat sampah | 386–400 | Zila tidak bisa ke belakang konter, tapi potongan tetap ada untuk staf |
| Peralatan belakang | 2 mesin, 3 freezer, 6 rak gelas | 304–320 | di belakang konter, untuk staf |
| Tali antre | 8 | 628 | tiang tipis: potongan selebar tiang |
| Meja | 9, 12, 15, 18 | 581, 799, 628, 814 | daun meja + kaki |
| Kursi belakang (hadap kamera) | 11, 14, 17, 20 | 513–748 | sandaran kursi menutupi pinggul saat duduk |
| Kursi depan (membelakangi) | 10, 13, 16, 19 | 621–854 | sandaran menutupi pinggul; dasar penting untuk pose membelakangi |
| Snow King | 21 | 635 | sudah diuji di preview |
| Tanaman | 22–25 | 412–890 | daun lebar: potongan mengikuti siluet, bukan kotak |

Syarat untuk Codex nanti (setelah konsep disetujui): tiap potongan dikirim sebagai PNG transparan
seukuran latar 1536×1024, isinya **hanya** benda itu. Claude yang mengukur ulang `rects` dan `base`
dari lukisan. Potongan tidak dikerjakan sebelum konsep disetujui.

## 5. Langkah berikut

1. Codex melukis **satu** konsep Mixue A2 dari `CODEX_BRIEF_MIXUE_KONSEP.md`.
2. Claude memasang lukisan itu di preview (`--bg`), mengulang tes §3, dan membandingkan dengan blockout.
3. Pemilik menilai. Kalau disetujui: potongan layer (§4), lalu brief pose Pink dilepas.
4. Tidak dikerjakan sekarang: 96 pose, D'Mentai P2, NPC/art toko lain, merge PR #92/#93, `main`.

## 6. P1.1c — A2 disetujui, konsep lukis dikirim ke Codex

- Pemilik **menyetujui layout A2** (baseline `dc4f8f0`). Tidak ada kandidat layout tambahan.
- Brief `CODEX_BRIEF_MIXUE_KONSEP.md` diperbarui seperlunya: status dikirim, arahan visual pemilik
  (dua konter jelas, papan menu tidak padat atau tertutup mesin, lajur antre bebas, tepi benda jelas
  untuk 25 layer), aturan usulan untuk pergeseran > 12 px, `CATATAN.md`, dan branch
  `codex/art/mixue-a2-konsep`.
- Tugas Codex: issue #94. Codex hanya membuat `art/submissions/mixue-hd/konsep-A2.webp` + manifest + catatan.
- Alat review siap dipakai saat kiriman masuk:
  1. `node tools/lokasi/preview-mixue.cjs --bg art/submissions/mixue-hd/konsep-A2.webp --out docs/lhokseumawe/p1_1/review/preview`
     untuk Zila sprite D skala asli, desktop/portrait/landscape, jalur dengan `blocked()` game, dan kamera portrait.
  2. `python3 tools/lokasi/review_konsep.py art/submissions/mixue-hd/konsep-A2.webp` menghasilkan:
     - `blockout-vs-konsep.jpg`;
     - `konsep-navigasi.jpg` (lantai jalan, benda solid, dan titik interaksi A2 di atas lukisan);
     - `oklusi-25.jpg` (lembar 25 potongan dengan garis dasar);
     - `review-konsep.json` (ukuran + kontras tepi di garis dasar).

     Kontras rendah hanya **petunjuk**: wajar untuk benda yang menempel ke benda lain (kursi belakang
     ke meja, mesin di belakang konter). Untuk benda yang berdiri di lantai, kontras rendah berarti
     tepinya perlu dicek.
- P1.1 **belum selesai**: menunggu konsep lukis dan persetujuan pemilik. Brief pose Pink tetap ditahan.
