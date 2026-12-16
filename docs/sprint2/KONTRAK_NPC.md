# Kontrak NPC universal: Sprint 2 Wave 1 (#183)

NPC adalah bagian wajib dari renovasi dunia. Dokumen ini adalah kontrak produksi sprite NPC untuk Codex dan kontrak integrasinya di game. Sistem yang dipakai adalah satu modul NPC universal `kota/npc.js` (`ZNpc`: atlas, gambar, rute, ngobrol, siklus aktivitas), dipakai bersama oleh zona regional (`dunia/dunia.js`) dan interior komersial (Mixue). Tidak ada engine kedua.

## 1. Audit aset NPC lama

| Aset | Dipakai di | Isi | Keputusan |
|---|---|---|---|
| `assets/bersama/sprite-npc.webp` | D'Mentai, Jogja lama, Sabang lama | 4 berdiri + 2 duduk, chibi pixel-art, hanya tampak depan, rambut/wajah hampir sama | **Dipertahankan di map lama.** Tidak dipakai sebagai seni NPC regional, karena gayanya pixel-art (berbeda dari Zila V2 HD), tanpa frame jalan, tanpa 4 arah, dan wajahnya mirip semua. Di zona regional mode pemain, sheet ini menjadi **fallback berdiri diam** untuk NPC bernama sampai seni nyata disetujui. |
| `assets/dimsum/npc-memesan-belakang.webp` | D'Mentai | 2 pelanggan tampak belakang | Tetap di D'Mentai. |
| Latar Mixue R2 | Mixue | Konter tanpa kasir dilukis | Seni interior, katalog dan pembayaran tetap. Staf dan pelanggan menjadi NPC hidup (§7). |
| Febri (`sprite-febri`, `walk-febri`, arah `*-f-*`) | Perjalanan lama | Karakter pendamping pribadi | **Bukan NPC umum.** Tidak dipakai ulang sebagai keramaian. |

## 2. Format atlas (v1.1, setelah pilot #184 r1 dan r2)

Pemasang `pasang_npc.py` membaca dua bentuk paket. Semua angka sel, pivot dan skala dibaca dari data, tidak dikodekan di game.

**A. Grid `npc.json` (bentuk utama Codex, dipakai pilot r2):** `art/npc/<rupa>/atlas.png` + `npc.json`.

| Butir | Nilai |
|---|---|
| Sel frame | Pilot: 256 × 272, pivot kaki (128, 264). **Mulai batch 16 rupa: 256 × 320, pivot (128, 304)**, ditulis di `npc.json` sebagai `"frame": [256, 320], "pivotKaki": [128, 304]`. |
| Skala | 246/95 = **2,5895 px/u**, sama dengan Zila. Jangan menskala sendiri; jangan mengecilkan figur agar muat sel. |
| Alasan sel baru | Di sel 272, petugas 102 u hanya punya 4–7 px di atas topi. Dewasa sampai 108 u (dengan topi atau sanggul) butuh sel 320: (304 − 8) / 2,5895 = 114 u. |
| Baris 0–3 | `down`, `left`, `right`, `up` |
| Kolom | `idle0`, `idle1`, `walk0`–`walk3` |
| Baris 4+ | Satu baris per pose dan arah: `"pose": {"kerja": {"baris": 4, "n": 4, "fps": 4}}` (menghadap bawah), atau daftar untuk beberapa arah: `"kerja": [{"baris": 4, "n": 4, "fps": 4, "arah": "up"}, {"baris": 5, "n": 4, "fps": 4, "arah": "down"}]`. `jalan-bawa` memakai empat baris, satu per arah. |

**B. `seni.json` dengan `layout` bebas (pilot r1):** `frame`, `pivotKaki`, `pixelPerUnit` (2–2,6), `tinggiTargetU`, dan `layout: {idle: {arah: [r,c]..}, walk: {arah: [[r,c]×4]}, <pose>: {arah: [[r,c]..]}}`. Tetap diterima.

**Untuk keduanya:**

| Butir | Nilai |
|---|---|
| Tinggi | Dewasa 92–108 u, lansia 88–96 u, anak 65–80 u, dari kaki ke ujung rambut/topi. Nilai per rupa di `ZDUNIA_RUPA`. |
| Pose | `kerja`, `duduk`, `makan`, `jalan-bawa`/`bawa`, dll. Aktivitas `menawarkan`, `menata`, `menari`, `menyapu`, `meracik`, `melayani`, `mengelap` jatuh ke `kerja` bila tidak dilukis tersendiri. |
| Timing | idle 2 fps; pose memakai `fps` paket. **Jalan dikunci ke jarak**: frame = ⌊jarak / langkah⌋ mod 4, sehingga kaki tidak meluncur. `langkah` diukur otomatis dari frame kontak tampak samping (`langkahU` di metadata opsional). |
| Peran diam | Penjual boleh tanpa frame jalan (sel kosong); game memakai idle/pose saja. |
| Bayangan | **Jangan dilukis.** Runtime menggambar elips bayangan. |

**Gaya.** Chibi HD dengan proporsi dan gaya lukis ZsRoom (Zila V2 / Mixue R2), bukan pixel-art dan bukan foto. Pakaian dan rambut sesuai budaya daerah, sopan, tanpa karikatur, tanpa wajah orang nyata, tanpa logo merek. NPC **bukan Zila yang diwarnai ulang**. Gaya rambut dan aksesori harus sama di semua baris (idle, jalan, pose).

**Paket Codex per rupa:** bentuk A atau B di atas, dengan `approved:false`. Draft PR terpisah dari lingkungan berisi master transparan, contact sheet, perbandingan dengan Zila 95 u, komposisi di sampel zona (desktop, A05 portrait, A05 landscape), dan video putar normal.

**Pemasangan (Claude):**
- Perintah: `python3 tools/dunia/pasang_npc.py art/npc/<rupa> ...` atau `<paket>=<rupa>` (`--cek` untuk validasi saja).
- Pemeriksaan per frame:
  - kaki di pivot ± 2 px, tengah x ± 24 px;
  - kepala/topi ≤ 2 px dari tepi atas = **ditolak** (terpotong); 3–7 px = peringatan (minta sel lebih tinggi); kiri-kanan ≥ 8 px; ≥ 8 px di bawah pivot;
  - tinggi idle/jalan = `tinggiTargetU` ± 8 %;
  - idle wajib ada.
- Hasil: `assets/npc/<rupa>.webp` dan `dunia/data/seni-npc.js` (status review, `approved:false`).

## 3. Perilaku di game (sudah berjalan, diuji `tools/dunia/test-dunia-npc.cjs`)

- **y-sort dan oklusi:**
  - NPC diurutkan menurut kaki bersama Zila, prop dan layer oklusi lukisan zona.
  - Perbaikan Sprint 2: `ZLok` dulu hanya menggambar oklusi di sekitar Zila, sehingga NPC di belakang pohon tidak pernah tertutup. Sekarang oklusi diperiksa untuk semua figur (Zila dan aktor ber-`x`).
  - `potong`: staf di balik konter dipotong di tepi belakang konter, jadi kepala dan badan tampak di atas konter tanpa kaki menembus meja.
  - Berdiri di belakang bangunan atau pohon berarti tertutup, di depan berarti menutupi.
  - Sprite NPC tidak pernah dilukis ke `latar.png`.
- **Tidak menghalangi:**
  - NPC tidak solid; Zila bisa lewat.
  - NPC yang berjalan **mengalah**: berhenti bila Zila berada dalam 46 u di depan jalurnya.
  - Titik berhenti tidak boleh berada dalam 60 u dari exit, 90 u dari entry, atau 40 u dari titik interaksi (khusus keramaian).
  - Penjual boleh berdiri di balik konternya.
- **Ngobrol:** NPC bernama berhenti, **menghadap Zila**, bicara lewat `ZLok.say` (dialog peran pendek; Zila memakai Policy R), lalu melanjutkan rute. Tidak ada quest paksa.
- **Keramaian ambient** (`ZDUNIA_KERAMAIAN`):
  - `titik`: orang di titik tertentu, misalnya menonton, duduk, melihat dagangan, atau bekerja.
  - `area`: pejalan yang mengembara dengan rute acak ber-seed per zona, sehingga sama setelah travel atau reload, tetap di lantai sah, dan tanpa duplikat.
  - Rupa berselang-seling, jadi tidak ada kembar berdampingan.
  - Keramaian tidak bisa diajak bicara (hanya dekorasi), sedangkan NPC bernama punya fungsi.
- **Kinerja dan memori (atlas runtime NPC saja):**
  - Atlas dimuat saat masuk zona/interior (hanya rupa yang dipakai) dan dilepas saat keluar, termasuk salinan runtime. Uji N13: enam kali GWK → kamar → Mixue, salinan 4 → 0 → 0 setiap putaran.
  - NPC di luar layar tidak digambar.
  - **Salinan runtime 62,5 %:** tiap file atlas digambar sekali ke canvas 0,625× (2,59 → 1,62 px/u, sel tetap piksel utuh) dan dipakai bersama semua rupa yang memakai file itu.
    - Master lossless, tinggi dalam unit dunia, pivot, sprite Zila dan seni lingkungan **tidak** disentuh.
    - Bila layar punya lebih banyak piksel per unit daripada salinan (desktop besar, DPR 3), atlas penuh yang digambar, jadi tidak pernah di-upscale. A05 portrait DPR 2 = 1,51 px/u dan desktop 1280 DPR 2 = 1,56 px/u masih di bawah 1,62.
    - Cache `ImageBitmap` juga diukur dan lebih lambat (median 7–13 ms), jadi tidak dipakai.
  - Hasil emulasi A05 (Chromium headless, CPU 4×, update + render di main thread):

    | Skenario | Sebelum | Sesudah |
    |---|---|---|
    | Mixue, 11 NPC, 4 atlas R2 berbeda | median 4,5–12,8 ms, p90 6,6–17,4 | median 0,1–0,6 ms, p90 1,0–1,4 |
    | Mixue, 1 atlas | median 0,7–1,3 ms | sama |
    | Malioboro, 22 NPC, 10 atlas berbeda (N14) | – | median 2,1 ms, p90 3,1 ms |

  - Memori decoded:
    - atlas R2 penuh 6,4–8,0 MiB per file (4 pilot = 28,7 MiB);
    - salinan 62,5 % 2,5–3,1 MiB per file (4 pilot = 11,2 MiB; 10 atlas = 27,4 MiB);
    - sel 256 × 320 untuk batch berikutnya ±18 % lebih besar.
  - Ini emulasi, **bukan** perangkat fisik. Pengukuran di A05 fisik masih harus dilakukan owner.
- **Tanpa seni:**
  - Mode review menampilkan placeholder debug berlabel "NPC placeholder".
  - Mode pemain tidak pernah memakai bentuk blockout. NPC bernama berdiri diam dengan sheet lama (tidak meluncur), dan keramaian tidak tampil.

## 3a. Siklus aktivitas (`ZNpc.siklus`)

Data, bukan kode khusus lokasi. Langkah siklus:
- `{titik}`: berjalan ke titik, diam `lama` detik, opsional `hadap`, `pose`, `bawa` (membawa pesanan), `buang`, `jauhZila` (tunggu Zila menjauh sebelum masuk titik itu).
- `{antre: id}`: masuk barisan; yang terdepan maju bila titik berikutnya kosong dari NPC dan Zila.
- `{kursi: id}`: pilih kursi kosong (tidak pernah dua NPC di satu kursi), lewat jalur `masuk`, keluar lewat `keluar`. Bila semua penuh, langkah dilewati.
- `{hilang: [min,max]}`: keluar layar lalu muncul lagi sebagai pelanggan baru.

RNG ber-seed, sehingga hasil sama setelah reload.

## 4. Populasi awal (usulan #183, disetel setelah uji seni nyata)

| Zona | Bernama | Ambient | Total | Target #183 |
|---|---|---|---|---|
| GWK | 7 | 13 | 20 | 16–24 |
| Malioboro | 3 | 19 | 22 | 22–32 |
| Beringharjo | 1 | 11 | 12 | 12–18 |
| Iboih | 3 | 8 | 11 | 10–16 |
| Penanjakan | 2 | 8 | 10 | 10–16 |
| Cemoro Lawang | 2 | 8 | 10 | 10–16 |

## 5. Pustaka rupa dan urutan produksi

**Pilot GWK (Codex, sekarang)** — empat rupa: `bali-pemandu`, `bali-pedagang`, `wisatawan-a`, `petugas`.

| Rupa | Kebutuhan |
|---|---|
| `bali-pemandu` | 4 arah idle + jalan |
| `wisatawan-a` | 4 arah idle + jalan |
| `petugas` | 4 arah idle + jalan |
| `bali-pedagang` | idle 4 arah + pose `kerja` (menata kain). Jalan opsional. |

**Setelah pilot lolos review owner**, batch variasi untuk keenam map Wave 1:
- keramaian umum: `wisatawan-b`/`c`, `keluarga-ayah`/`ibu`, `anak`, `lansia`, `pedagang`;
- regional: `bali-penari` (pose menari), `jogja-kusir`, `jogja-pedagang`, `jogja-pelajar`, `sabang-nelayan`, `sabang-pedagang`, `bromo-sopir`, `bromo-warga`, `wisatawan-dingin`;
- pose yang dipakai data zona sekarang:
  - `duduk`: wisatawan-a, wisatawan-b, wisatawan-c, lansia, keluarga-ayah, jogja-pelajar;
  - `kerja`: bali-penari (menari), bali-pedagang, jogja-pedagang, pedagang.

Peran dan deskripsi tiap rupa ada di `ZDUNIA_RUPA`. Satu master dipakai ulang lintas zona; tidak perlu master unik untuk setiap turis.

**Kendaraan** (becak, andong, perahu yang berangkat) adalah aktor terpisah dari lukisan dan masuk batch berikutnya.

## 6. Hasil pilot #184

r1 (`seni.json`, sel 256 × 256, 2 px/u) dan r2 (`npc.json`, sel 256 × 272, 2,5895 px/u) keduanya lolos validator. **r2 yang terpasang** (`assets/npc/`).

| Rupa | Tinggi | Langkah r2 | Pose | Catatan r2 |
|---|---|---|---|---|
| `bali-pemandu` | 100 u | 10,3 u/frame | – | Lolos. |
| `bali-pedagang` | 94 u | (tanpa jalan) | `kerja` menata kain, 4 frame | Lolos. Sanggul r1 yang hanya ada di pose sudah konsisten di semua baris. |
| `wisatawan-a` | 98 u | 7,6 u/frame | `duduk`, 4 frame | Lolos. |
| `petugas` | 102 u | 11,9 u/frame | – | Lolos dengan peringatan: topi 4–7 px dari tepi atas. Tidak terpotong, tetapi menjadi alasan sel 320 untuk batch berikutnya. |

Bukti: `docs/sprint2/bukti/npc/pilot-gwk-*.png` dan video `pilot-gwk-gerak-*.webm`. Semua masih review sampai owner menyetujui. Setelah itu, 16 rupa tambahan di §5 masuk produksi.

## 7. Mixue hidup (Lhokseumawe): kontrak produksi

Data di `kota/data/mixue-npc.js`, dijalankan oleh `ZNpc.siklus`. Seni interior, katalog, pembayaran, inventori, konsumsi dan antre Zila tidak berubah. Koordinat = unit dunia latar R2 `assets/mixue-hd/latar-a2-r2.webp` (1 px = 1 u).

**Latar.** R2 sudah bersih (dicek Codex #185, 0 piksel berbeda); tidak perlu patch. Di balik konter tidak ada lantai (permukaan konter bertemu dinding), jadi staf digambar dengan **`potong`**: figur dipotong di tepi belakang permukaan konter (y 292 kasir/mesin, y 306 rak ambil). Yang tampak hanya kepala dan badan, seperti di balik konter dalam 3/4. Tidak perlu layer konter baru. Staf tidak pernah lewat di depan konter.

**Format atlas:** grid `npc.json` sel **256 × 320, pivot (128, 304)**, 2,5895 px/u (§2). Setiap rupa: idle 4 arah (2 frame), jalan 4 arah (4 frame), dan pose di tabel.

| Rupa (ID) | Tinggi | Peran | Pose wajib (baris 4+) |
|---|---|---|---|
| `mixue-kasir` | 94 u | Kak Dani, kasir. Kerudung merah, kaos seragam merah-putih tanpa logo, celemek | `kerja` menghadap bawah: menerima pesanan, mengetik di kasir, menyerahkan struk (4 frame) |
| `mixue-peracik` | 98 u | Peracik. Topi/kerudung merah, celemek, sarung tangan | `kerja` menghadap **atas** (meracik di mesin es krim, 4 frame) dan `kerja` menghadap **bawah** (meletakkan cup di rak ambil, 4 frame) |
| `mixue-kebersihan` | 97 u | Petugas kebersihan. Seragam, celemek, lap/sapu | `kerja` menghadap **kiri** (mengelap meja, 4 frame) dan **bawah** (menyapu lantai, 4 frame) |
| `aceh-mahasiswi` | 93 u | Pelanggan, juga Kak Rara. Kerudung, tunik, tas selempang | pelanggan (lihat bawah) |
| `aceh-pemuda` | 101 u | Pelanggan, juga Bang Fadil. Kaos/kemeja, celana panjang, ponsel | pelanggan |
| `aceh-ibu` | 95 u | Pelanggan. Kerudung panjang, gamis, tas tangan | pelanggan |
| `aceh-pelajar` | 97 u | Pelanggan. Seragam SMA putih-abu, ransel | pelanggan |

Pelanggan juga memakai rupa regional yang disetujui (`wisatawan-c`, `keluarga-ibu`). Pose pelanggan:
- `jalan-bawa`: jalan 4 arah sambil memegang satu cup (4 frame per arah).
- `bawa`: idle 4 arah memegang cup.
- `makan` (duduk minum/makan es krim): menghadap **atas** (punggung ke kamera, kursi depan) dan **bawah** (kursi belakang), masing-masing 4 frame.
- `buang`: menghadap atas, memasukkan cup ke tempat sampah (2–3 frame).

**Cue produk.** Satu cup generik tanpa logo di tangan:
- memegang/membawa: `bawa`, `jalan-bawa`;
- menerima: sampai di titik ambil, cup muncul (`bawa`);
- mengonsumsi: `makan`;
- membuang: `buang`, setelah itu tangan kosong;
- menyerahkan (staf): frame akhir `kerja` kasir/peracik menyodorkan cup/struk ke depan.

Tidak ada sprite unik per SKU; katalog dan aset produk M1 hanya untuk Zila.

**Anchor kaki dan arah** (kaki = pivot):

| Titik | Posisi | Hadap | Pose | Catatan |
|---|---|---|---|---|
| Kasir | (622, 318) | bawah | `kerja` | potong 292 |
| Kasir kiri | (560, 318) | bawah | idle | potong 292 |
| Mesin | (500, 316) | atas | `kerja` | potong 292 |
| Rak ambil | (868, 330) | bawah | `kerja` | potong 306 |
| Pesan (pelanggan) | (545, 405) | atas | idle | Zila memesan di x 570–710 |
| Antre | (545, 456 / 512 / 568 / 624) | atas | idle | kiri tiang tali (x 612) |
| Tunggu | (1045, 446), (1098, 472), (1146, 442) | kiri | idle berdiri | – |
| Ambil | (945, 418) | atas | `bawa` | hotspot ambil Zila (805–935) tidak dipakai NPC selagi Zila dekat |
| Sampah | (1000, 414) | atas | `buang` | – |
| Meja T1 depan | (264, 618) | atas | `makan` | kursi depan menutupi badan bawah |
| Meja T1 belakang (Rara) | (264, 516) | bawah | `makan` | tetap |
| Meja T3 depan | (967, 665) | atas | `makan` | – |
| Meja T3 belakang | (967, 562) | bawah | `makan` | – |
| Lap T1 / T3 | (348, 548) / (1052, 596) | kiri | `kerja` | – |
| Lantai | (700, 560), (1210, 640) | bawah | `kerja` | – |

**Lintasan.** Pintu (768, 862) → antre → pesan → lewat kiri dan bawah meja → tunggu → ambil → kursi T1/T3 lewat jalur masuknya → sampah → keluar lewat kanan → pintu. Pelanggan menghilang 8–20 s lalu datang lagi.

**Timing.** Jalan 40–55 u/s (dikunci ke jarak); memesan 2,5–4 s; menunggu 4–8 s; mengambil 1–1,6 s; duduk 16–28 s; membuang 0,8–1,2 s; staf 3–12 s per titik. Fps pose 4 (kerja) dan 2 (makan).

**Populasi:** 3 staf + 7 pelanggan berputar + Kak Rara = **11** (target 9–14). Aturan:
- Pelanggan hanya memakai meja T1 dan T3; T2 dan T4 milik Zila.
- Tidak ada yang berhenti di pintu, depan kasir tempat Zila memesan, atau kursi Zila. NPC yang berjalan mengalah pada Zila.
- Perempuan berkerudung sesuai Lhokseumawe; seragam generik tanpa logo.
- Sebelum seni ada: mode review memakai placeholder berlabel, mode pemain tidak menggambar apa pun.

Diuji `tools/lokasi/test-mixue-npc.cjs` (M1–M10).

## 8. Gerbang

- Zona HD **tidak** dinyatakan selesai sebelum seni NPC fungsional terintegrasi dan diuji.
- Semua aset `approved:false`, Draft PR, checksum di arsip, sprite lock 63, tanpa merge ke main.
- Persetujuan gaya map dan gaya aktor adalah keputusan owner yang terpisah.

## 9. Wave 2: rupa baru dan pemakaian ulang

Format sama dengan §2 (sel 256 × 320, pivot (128, 304), 2,5895 px/u, idle + jalan 4 arah + pose). Data ada di `dunia/data/npc-wave2.js`. Gaya mengikuti NPC Wave 1. Harmonisasi gaya NPC ke chibi anime Zila adalah backlog terpisah (`BACKLOG_SPRINT2.md`), bukan syarat batch ini.

**Pemakaian ulang lebih dulu.** 27 desain yang ada dipakai di zona Wave 2:

| Zona | Desain lama yang dipakai |
|---|---|
| Sanur | bali-pedagang (Bli Wayan, pasar seni), pedagang, lansia, keluarga-ibu, keluarga-ayah, anak, wisatawan-a/b/c |
| Uluwatu | bali-pedagang (petugas sarung), bali-pemandu, wisatawan-c, keluarga-ayah |
| Pandawa | bali-pedagang (warung), wisatawan-a, keluarga-ibu |
| Keraton | jogja-pedagang (Bu Sri pembatik), jogja-pelajar, lansia, wisatawan-c |
| Prambanan | petugas, pedagang, jogja-pelajar, keluarga-ayah |
| Rubiah | sabang-nelayan (Bang Rizal), sabang-pedagang (Kak Ani), aceh-mahasiswi, aceh-pemuda, keluarga-ibu/ayah, anak |
| KM0 | petugas, aceh-pemuda (Bang Fikri), aceh-mahasiswi, sabang-pedagang, lansia |
| Lautan Pasir | bromo-sopir, bromo-warga, wisatawan-dingin, lansia |

**Rupa baru (14)** hanya untuk peran lokal yang belum ada:

| Rupa | Tinggi | Peran | Pose wajib |
|---|---|---|---|
| `bali-kecak` | 98 u | Penari Kecak, kain poleng, bertelanjang dada | `kerja` duduk bersila, tangan bergetar "cak" (4 frame); boleh tanpa jalan |
| `bali-kecak-b` | 96 u | Varian lebih tua, berkumis, udeng putih | sama |
| `bali-kecak-c` | 94 u | Varian remaja, bunga kamboja | sama |
| `bali-peselancar` | 100 u | Peselancar / penyewa kayak / sepeda | jalan + `bawa` (papan/dayung) |
| `bali-nelayan` | 98 u | Nelayan jukung / petani rumput laut | `kerja` menata jaring/rumput laut |
| `wisatawan-pantai` | 97 u | Wisatawan pantai | jalan |
| `jogja-abdi-dalem` | 100 u | Abdi dalem: surjan biru, blangkon, jarik, tanpa alas kaki | jalan pelan |
| `jogja-pengrawit` | 98 u | Penabuh gamelan, beskap | `kerja` duduk menabuh; boleh tanpa jalan |
| `jogja-pengrawit-b` | 96 u | Varian tua, surjan lurik | sama |
| `jogja-penari` | 96 u | Penari Ramayana, kemben dan jarik prada | `kerja` menari halus |
| `jogja-pemandu` | 100 u | Pemandu candi/keraton, kemeja batik | jalan + idle menghadap Zila |
| `sabang-pemandu-snorkel` | 100 u | Pemandu snorkel, rash guard lengan panjang | jalan |
| `wisatawan-snorkel` | 95 u | Wisatawan snorkel **berhijab**, baju renang muslimah, pelampung | jalan |
| `bromo-penyewa-kuda` | 100 u | Penyewa kuda Tengger: sarung, kupluk | jalan + idle memegang tali (kuda = aktor kendaraan, `KONTRAK_KENDARAAN.md`) |

Varian Kecak dan pengrawit dibuat karena satu kelompok pertunjukan yang seluruhnya kembar gagal uji N3 (NPC kembar berdampingan). Pakaian tetap seragam; wajah, umur dan postur berbeda.

**Urutan:**

1. Kecak (3);
2. pengrawit (2) + abdi dalem + pemandu Jogja;
3. pantai Bali (peselancar, nelayan, wisatawan-pantai);
4. Sabang (2);
5. penari Jogja + penyewa kuda.

Rupa yang selesai langsung dipasang. Sampai saat itu, mode pemain memakai sprite lama (`lama`) seperti Wave 1.
