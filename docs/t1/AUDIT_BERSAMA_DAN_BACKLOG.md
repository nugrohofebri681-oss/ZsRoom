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

| # | Adegan | Peta | Isi | Frame | Pemicu di game | Jalur kode | Status |
|---|---|---|---|---|---|---|---|
| 1 | `sabang-jeruk` | Sabang kedai | es jeruk gelas kaca, sedotan | `idle` 2 + `minum` 6 | jawaban kedai 1, "Es jeruk dan camilan" | siap (`pantai-t1.js`, T8/T9) | boleh diproduksi |
| 2 | `sabang-teh` | Sabang kedai | teh hangat gelas kecil, uap diam di frame (bukan efek CSS) | `idle` 2 + `minum` 5 | jawaban kedai 2, "Teh hangat, santai dulu" | siap (T8/T9) | boleh diproduksi |
| 3 | `sabang-main-air` | Sabang tepi pantai | kaki di air, cipratan di dalam frame | `idle` 2 + `main` 6 | selesai obrolan spot `shore` | siap (T10/T11), 2 ronde | boleh diproduksi |
| 4 | `sabang-makan` | Sabang | — | — | **tidak ada momen makan di Sabang** | belum | **menunggu keputusan owner** |
| 5 | `jogja-bakpia` | Jogja | — | — | **bakpia tidak ada di game** | belum | **menunggu keputusan owner** |

Koreksi dari Wave 3: "Sate dan teh hangat" adalah jawaban angkringan **Jogja** (Bu Sari, `jMark('snack')`), bukan menu kedai Sabang. Kedai Sabang hanya punya tiga minuman (kelapa, jeruk, teh). Karena itu baris 4 dan 5 tidak punya pemicu.

Rekomendasi untuk keputusan owner (pilih satu per baris; tidak ada yang dikerjakan sebelum dipilih):
- `sabang-makan`: (a) jadikan bagian "camilan" pada jawaban 1, sehingga adegan jeruk diberi klip `makan` tambahan; atau (b) hapus dari T1. Rekomendasi: **(b)**. Kedai Sabang sudah lengkap dengan tiga minuman, dan menambah menu berarti menambah sistem.
- `jogja-bakpia`: (a) ganti dengan tiga adegan angkringan per jawaban: `jogja-sate` ("Sate dan teh hangat"), `jogja-gorengan` ("Gorengan dan es teh") dan `jogja-nasikucing` ("Nasi kucing, biar sekalian makan"), dengan outfit `original`; atau (b) jadikan bakpia momen oleh-oleh baru. Rekomendasi: **(a)**, karena pemicunya sudah ada dan memakai pola yang sama dengan kedai Sabang.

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
