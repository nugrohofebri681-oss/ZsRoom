# Sprint 1 Wave 3 — Integrasi dan penyelesaian peta · laporan Claude

Branch terpadu: `claude/p1_4-adegan-oyen` (Draft PR #115). Hanya ada satu koordinator integrasi, yaitu sesi ini. Tidak ada merge ke main, dan semua art tetap `approved: false`.

**Playable terpadu (mode review):** lihat komentar terbaru di #115. Link memakai SHA lengkap supaya cache tidak salah:
`https://raw.githack.com/nugrohofebri681-oss/ZsRoom/<SHA>/index.html?seni=review`

## 1. Yang diintegrasikan

| PR | Paket | Cara masuk | Hasil review Claude |
|---|---|---|---|
| #153 | Sabang kelapa muda | merge, lalu runtime di-encode ulang ke q95 | Lolos: sedotan menyentuh bibir, genggaman dua tangan, latar menyambung |
| #154 | blue cermin | merge (manifest hanya `outfits.blue`) | Lolos |
| #155 | blue tidur dan bangun | merge | Lolos: selimut kontinu, `bangun-04b` ada |
| #156 | 8 potret blue | merge | Lolos. Catatan kecil: arah kedipan `iseng` dan arah kepala `malu` terbalik dibanding Pink |
| #157 | 2 pose duduk blue | merge | Lolos |
| #158 | kemasan kosong | builder resmi | Lolos |
| #159 | 9 sundae | builder resmi | Lolos. Tahap `hampir` dan `kosong` super-sundae terlalu mirip; cukup dicatat |
| #160 | 6 shake (masuk di tengah Wave 3) | builder resmi | Diintegrasikan sebagai review. **Revisi diminta:** choco-cookies `kosong` punya dua sedotan, sedotan patah di garis tutup kubah (choco, mango, taro), dan residu coffee `kosong` mirip boba |
| #106 | perbaikan regresi RC1 | cherry-pick `637cfea` | Hanya test. Kecepatan sprite tidak diubah |
| #109 | Rule Q untuk aktivitas lama | cherry-pick `e465b8e`, konflik include `index.html` digabung | `test-aktivitas-lama` 4/4 |

Semua manifest digabung tanpa konflik dan hanya menambah entri. Tidak ada scene, outfit, registry, atau config dari jalur lain yang tertimpa.

## 2. Regresi (head setelah merge #160)

| Suite | Hasil |
|---|---|
| test-k1 | 13/13 |
| test-adegan | 22/22 |
| test-inventory | 33/33 |
| test-k2 | 9/9 |
| **test-k2-pilot** (baru, gameplay normal) | 9/9 |
| test-t1 | 7/7 |
| test-m1 | 7/7 |
| test-mixue | 38/38 |
| test-mixue-r2 | 37/37 |
| test-mixue-pesan | 42/42 |
| test-mixue-toko (dengan video) | 29/29 |
| test-bedroom | 131/131 |
| zila-d-audit | 40/40 |
| A05 | 14/14 |
| test-interactions | 39/39 |
| **test-rc1** | **8/8** (sebelumnya 7/8) |
| **test-aktivitas-lama** (#109) | 4/4 |
| zila lock | utuh, 63 file |

Dua test sebelumnya bergantung pada jam saat dijalankan, karena kalimat siang/malam di meja dan jadwal di kamar mengikuti jam. Keduanya sekarang memakai tanggal tetap (`ZS_TEST_DATE`, bawaan `2026-12-07T10:00`):
- `test-interactions`, lewat #106;
- `test-adegan`, diperbaiki di Wave 3.

Gameplay tidak diubah.

## 3. Status outfit

| Outfit | Adegan kamar (K1) | Potret | Duduk | Status |
|---|---|---|---|---|
| `original` (Pink) | 18 adegan | 15 ekspresi | ada | review, menunggu pemilik |
| `blue` (piyama biru, pilot K2) | 3 dari 18: oyen-elus, cermin-ngaca, kasur-tidur | 8 inti | atas dan bawah | **pilot lengkap, menunggu review pemilik** |
| `casual` | hanya `sabang-kelapa` (map Sabang) | — | — | outfit map, bukan K2 |
| `maroon`, `brown`, `black`, `white`, `cream`, `casual` (kamar) | — | — | — | **ditahan** dan tidak diproduksi sampai pilot blue disetujui |

Sisa 15 adegan blue, urut prioritas, akan dibuka di #111 **setelah pemilik menyetujui pilot**:
1. Kamar:
   - oyen-main
   - kasur-hp
   - meja-belajar
   - rias-skincare
   - jurnal-tulis
   - meja-ketik
   - meja-rapikan
   - baca-surat
   - kucing-camilan
2. Konsumsi:
   - minum-sedotan-gelas
   - makan-sendok-sundae
   - makan-cone
3. Hadiah:
   - makeup-lipstik
   - buka-kado
   - bunga-cium

## 4. Mixue: matriks coverage

Matriks lengkap per produk ada di `docs/m1/COVERAGE.md`, dibuat oleh `node tools/lokasi/m1-coverage.cjs`.

| Keluarga | Produk-ukuran lengkap |
|---|---|
| cone | 1/1 |
| sundae | 11/11 |
| shake | 7/7 (revisi #160 tertunda) |
| tall | 2/27 |
| **Total** | **21/46 · 62/137 sel tahap (45 %)** |

Kemasan asli produk dipakai di tas dan di meja, termasuk saat kosong. Gelas netral hanya dipakai untuk animasi popup minum. Produk tanpa art tetap memakai fallback, dan ini diuji di `test-m1` S2 dan S4.

**Sisa untuk menyelesaikan renovasi Mixue:**
- 25 tall M/L × 3 tahap × 3 peran;
- revisi shake #160.

D'Mentai tetap ditunda sampai Mixue selesai.

## 5. Status renovasi per map

| Map | Selesai | Sedang berjalan | Belum |
|---|---|---|---|
| Kamar (Bedroom V2) | Sprite D dan lock, 18 adegan K1 Pink (review), patch dunia K1-D, pilot blue | — | 15 adegan blue (menunggu approval), 6 outfit |
| Mixue | Interior R2, katalog 40 produk, alur pesan, bayar, bawa, dan meja; M1 cone, sundae, shake | M1 tall (Codex) | revisi shake |
| Sabang | Kedai, pose pantai (Rule Q, #109), **kelapa muda** | — | jeruk, teh hangat, sate (dibuka di #112), main air |
| Jogja | Foto, peluk, duduk berdua, jajan (ilustrasi lama tetap) | — | bakpia (dibuka di #112) |
| Bromo | Spot dan foto lama | — | kontrak backlog di `docs/t1/AUDIT_BERSAMA_DAN_BACKLOG.md` §3 |
| Bali (Sanur, Ubud, Uluwatu) | Spot lama, S02 tidak diubah | — | kontrak backlog di §3 |
| D'Mentai | — | — | **ditunda** |

## 6. Arsip master (`arsip/master-seni`)

- Clone baru dari branch arsip menghasilkan `sha256sum -c` **171/171 OK**. Sekarang termasuk master m1-shake dari Codex.
- Tidak ada hash ganda, jadi tidak ada master duplikat. Satu-satunya file di luar daftar checksum adalah `README.md`.
- Branch arsip tidak di-merge ke game.
- Runtime kelapa q95 tercatat di `art/submissions/t1/sabang-kelapa/RUNTIME.md` dan `RUNTIME-Q95.sha256`. Master 1440 PNG tidak diubah.

## 7. Pekerjaan yang tersisa

1. **Pemilik:** review pilot blue dan seluruh art review. Ini syarat untuk membuka 15 adegan blue dan untuk mengubah `approved`.
2. **Codex M1:**
   - revisi #160;
   - tall 25 produk-ukuran, dalam paket per keluarga rasa.
3. **Codex T1:** sabang-jeruk → sabang-teh → sabang-makan → jogja-bakpia → sabang-main-air.
4. **Codex K2:**
   - koreksi kecil potret `iseng` dan `malu`;
   - 15 adegan blue, setelah approval.
5. **Sprint berikutnya:** kontrak aktivitas Bromo dan Bali (B1–B3, L1–L3), lalu D'Mentai setelah Mixue selesai.
