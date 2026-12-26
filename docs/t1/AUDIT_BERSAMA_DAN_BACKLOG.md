# T1 Wave 3 — audit aktivitas bersama (Jogja, Sabang) dan backlog Bromo/Bali

Status: dokumen kerja Claude, Sprint 1 Wave 3. Ini bukan izin produksi. Semua art baru tetap `status: "review"` dan `approved: false` sampai pemilik menyetujui.

## 1. Audit duduk berdua dan peluk

Prinsipnya: ilustrasi lama yang bagus **tidak dihapus**. Art baru hanya menambah cara tampil, tidak mengganti aset yang sudah ada.

| Aktivitas | Jogja sekarang | Sabang sekarang | Penilaian | Keputusan |
|---|---|---|---|---|
| Foto berpose (rangkul, peluk, cium, lucu) | `assets/jogja/foto-*.webp` | `assets/sabang/foto-*.webp` | Ilustrasi utuh Zila dan Febri satu gambar, kualitasnya baik | **Tetap.** Tidak perlu produksi |
| Peluk dulu (menu "Waktu kita") | Sejak #109: `foto-peluk.webp` diam dengan fade-in. Dua sprite jalan yang digeser dan dimiringkan tidak dipakai lagi | Sama, `assets/sabang/foto-peluk.webp` | Sudah memenuhi Rule Q, karena tidak ada transformasi sprite. Masih berupa gambar diam | **Tetap.** Opsional: 4–6 frame peluk per lokasi (Zila dan Febri dalam satu gambar), dengan `foto-peluk` sebagai frame akhir. Prioritas rendah |
| Duduk santai | Pemandangan `spot-bench.webp` dan sprite di bangku. Ada konstanta `JOGJA_SEATED = duduk-berdua.webp` | `spot-bench.webp` dan sprite | Ilustrasi bangku sudah baik. Sprite duduk di dunia masih sprite jalan | **Tetap** untuk ilustrasinya. Pose duduk dunia per outfit dikerjakan setelah K2 disetujui (memakai sistem `ZDuduk`), bukan sekarang |
| Jajan di spot | `spot-snack.webp` | `spot-snack.webp` | Baik | **Tetap** |
| Minum dan makan dari menu kedai | — | Sejak #109: pose pantai diam (`aksi-pantai-drink` dan `aksi-pantai-eat`). Kelapa muda: adegan `sabang-kelapa` (#153) | Kelapa lolos review Claude | Jeruk, teh hangat, dan makan menyusul (lihat §2) |
| Gandengan, ngobrol | UI dan sprite | UI dan sprite | Bukan art adegan | **Tetap** |

Kesimpulan: belum ada kebutuhan mendesak untuk mengganti aktivitas bersama. Ilustrasi peluk dan duduk yang ada sudah dipakai utuh. Produksi baru untuk aktivitas bersama hanya berupa animasi tambahan opsional, dan menunggu kapasitas setelah konsumsi T1.

## 2. Produksi T1 yang dibuka setelah sampel kelapa lolos

Urutan untuk Codex (#112). Satu PR per adegan.

Kontrak yang sama untuk semua adegan:
- adegan dalam frame (`item: "dalam-frame"`);
- kanvas 960×960;
- outfit peta (`casual` untuk Sabang, `original` untuk Jogja);
- frame utuh, master 1440 PNG di `arsip/master-seni`;
- runtime WebP q95 (lihat `art/submissions/t1/sabang-kelapa/RUNTIME.md`).

| # | Adegan | PR | Pemicu di game | Klip | Porsi | Status |
|---|---|---|---|---|---|---|
| 0 | `sabang-kelapa` | #153 | kedai, jawaban 0 "Kelapa muda berdua" | `idle` 2 + `minum` | 3 teguk | terintegrasi, review |
| 1 | `sabang-jeruk` | #164 | kedai, jawaban 1 "Es jeruk dan camilan" | `idle` 2 + `minum` 6 | 3 teguk | terintegrasi, review |
| 2 | `sabang-teh` | #165 | kedai, jawaban 2 "Teh hangat, santai dulu" | `idle` 2 + `minum` 5 | 3 teguk | terintegrasi, review |
| 3 | `sabang-main-air` | #168 | selesai obrolan spot `shore` | `idle` 1 + `main` 6 | 2 ronde | terintegrasi, review; **acuan akting emosi** |
| 4 | `sabang-makan` | #166 | **pilihan baru** kedai, jawaban 3 "Sate dan teh hangat, makan dulu" | `idle` 2 + `makan` 6 | 3 suap | terintegrasi; **menunggu owner** (`ADEGAN.pilihanBaru`) |
| 5 | `jogja-bakpia` | #167 | **pilihan baru** angkringan, jawaban 3 "Bakpia, buat ngemil sambil jalan"; tiga menu angkringan tetap | `idle` 2 + `gigit` 5 | 3 gigit | terintegrasi; **menunggu owner** |

Keputusan owner (sprint penutupan): seni sate dan bakpia **tidak dibuang**. Keduanya disiapkan sebagai pilihan interaksi tambahan tanpa toko atau transaksi baru, dan baru aktif setelah owner mengonfirmasi dengan mengubah `ADEGAN.pilihanBaru['sabang-makan']` / `['jogja-bakpia']` menjadi `true` di `inti/data/adegan.js`. Pratinjau untuk owner: `?seni=review&t1baru=1`.

Konsistensi yang diuji di `tools/inti/test-t1.cjs` (15/15):
- porsi dan ronde;
- cue `ubah` dari art (keadaan berubah di frame yang ditandai art);
- dialog suara Zila per adegan;
- Esc sebelum cue tidak mengubah apa pun;
- kunjungan kedua mulai dari 0;
- pemain tidak pernah melihat seni review.

Aturan: kalau adegan belum lolos, game tetap memakai kartu lama. Fallback ini diuji dengan pola T1 di `tools/inti/test-t1.cjs`.

## 3. Backlog sprint berikutnya: kontrak aktivitas Bromo dan Bali

Jangan dimulai di sprint ini. Peta Bromo dan Bali tidak diubah. Adegan baru hanya ditambahkan lewat manifest popup dan tidak mengubah geometri peta.

| ID | Peta | Aktivitas | Outfit | Kanvas | Frame | Catatan |
|---|---|---|---|---|---|---|
| B1 | Bromo spot `drink` | teh hangat, pegang gelas dengan dua tangan, uap | outfit Bromo yang dipakai (`blue`, `cocoa`, `maroon`, satu per paket) | 960×960 | `idle` 2 + `minum` 5 | Mulai dari satu outfit sebagai pilot, seperti K2 |
| B2 | Bromo spot `sunrise` | foto sunrise berdua | outfit Bromo | ilustrasi diam | 1 | Hanya bila foto `photo-*` lama dinilai kurang. Kalau tidak, **tetap** |
| B3 | Bromo spot `sand` | jalan di pasir dan menunjuk kawah | outfit Bromo | 960×960 | 6 | prioritas rendah |
| L1 | Bali Sanur spot `kite` | main layangan, tarik benang | outfit Bali | 960×960 | `idle` 2 + `tarik` 6 | Layangan berada di dalam frame |
| L2 | Bali Ubud spot `water` | main air sungai, sentuh air | outfit Bali | 960×960 | 6 | |
| L3 | Bali Uluwatu spot `aside` | duduk melihat laut | outfit Bali | ilustrasi diam | 1 | Hanya bila ilustrasi spot lama dinilai kurang |

Syarat untuk semua kontrak di atas:
- Workflow Q dan Policy R berlaku;
- sprite lock 63 file tidak disentuh;
- master lossless di branch arsip, dengan checksum;
- `approved: false`;
- harus ada test fallback.
