# Laporan penutupan final Sprint 1

Branch: `claude/p1_4-adegan-oyen` (Draft PR #115). Ada satu koordinator integrasi. Tidak ada merge ke main.

## 1. Playable terbaru: semua enam paket (#163–#168) terintegrasi

`https://raw.githack.com/nugrohofebri681-oss/ZsRoom/1aec81c944e518cfa469a367a61f3f75307c0c5b/index.html?seni=review`

- Tanpa `?seni=review`, link ini menampilkan mode pemain: seni yang belum disetujui disembunyikan dan game memakai alur lama.
- Pratinjau pilihan sate (Sabang) dan bakpia (Jogja), khusus owner: tambahkan `&t1baru=1`.

## 2. M1 dan Mixue: selesai secara teknis

| Kriteria | Hasil |
|---|---|
| Revisi #163 (choco-cookies sedotan tunggal, sedotan tersambung di tutup kubah untuk choco/mango/taro/lemon-americano, residu coffee-smoothie berupa noda kopi) | diperiksa visual, lolos; masuk lewat builder resmi (`"revisi"`), registry tidak berubah selain sumber |
| 40 produk, 46 varian ukuran | ✅ |
| 137/137 sel kondisi | ✅ (`docs/m1/COVERAGE.md`) |
| 411 kombinasi tahap×peran + 3 cone habis | ✅ (`test-m1` S6) |
| Kemasan kosong asli; M/L tidak saling pinjam; aset hilang diuji dengan fixture | ✅ (`test-m1` 9/9) |
| inventory, Mixue, closure | 34/34, 38/38 + 37/37 + 42/42 + 29/29, 6/6 |

Status Mixue ada di `docs/mixue/PENUTUPAN_MIXUE.md`: **selesai teknis, menunggu persetujuan visual owner.** Scope tidak diperbesar.

## 3. T1: selesai

| Adegan | PR | Pemicu | Status |
|---|---|---|---|
| `sabang-kelapa` | #153 | kedai, jawaban 0 | aktif (review) |
| `sabang-jeruk` | #164 | kedai, jawaban 1 | aktif (review) |
| `sabang-teh` | #165 | kedai, jawaban 2 | aktif (review) |
| `sabang-main-air` | #168 | tepi pantai | aktif (review); acuan akting emosi |
| `sabang-makan` | #166 | pilihan baru di kedai: "Sate dan teh hangat, makan dulu" | **siap, menunggu owner** |
| `jogja-bakpia` | #167 | pilihan baru di angkringan: "Bakpia, buat ngemil sambil jalan"; tiga menu angkringan tetap | **siap, menunggu owner** |

- Seni sate dan bakpia tidak dibuang.
- Tidak ada toko atau transaksi baru.
- Untuk mengaktifkan: owner mengubah `ADEGAN.pilihanBaru` di `inti/data/adegan.js` menjadi `true`.
- Porsi, cue, animasi, dialog, pembatalan (Esc) dan pengulangan diuji di `test-t1` (15/15).
- Fallback diuji pada fixture manifest terisolasi.

## 4. Checklist penyelesaian per peta

| Peta | Gameplay | Seni | Persetujuan visual |
|---|---|---|---|
| Kamar | ✅ terkunci (lock 63 file) | K1 ✅; K2 pilot piyama biru menunggu owner; 15 adegan biru menyusul setelah owner menyetujui; 6 outfit lain belum dibuka | menunggu |
| Mixue | ✅ **selesai teknis** | M1 ✅ (#163 masuk) | menunggu |
| Sabang | ✅ 4 adegan aktif + sate (gerbang) | 5 paket | menunggu |
| Jogja | ✅ angkringan tetap + bakpia (gerbang) | 1 paket | menunggu |
| Bromo / Bali / D'Mentai | tanpa perubahan | Sprint 2 | — |

## 5. Regresi penuh (head 7b4ff2a + perbaikan instrumen `test-k2`)

| Suite | Hasil |
|---|---|
| k1 | 13/13 |
| adegan | 22/22 |
| inventory | 34/34 |
| k2 | 9/9 * |
| k2-pilot | 9/9 |
| **t1** | **15/15** |
| m1 | 9/9 |
| mixue | 38/38 |
| mixue-r2 | 37/37 |
| mixue-pesan | 42/42 |
| mixue-toko + video | 29/29 |
| mixue-tutup | 6/6 |
| bedroom | 131/131 |
| zila-d | 40/40 |
| a05 | 14/14 |
| interactions | 39/39 |
| rc1 | 8/8 |
| aktivitas-lama | 4/4 |
| **Total** | **499/499** |
| Lock sprite | intact, 63 file |

\* Di run penuh, `test-k2` Q3 sempat 8/9 karena masalah timing: frame pertama belum termuat saat dibaca (`src` kosong), sementara frame berikutnya benar dari `oyen-elus/blue/`. Saat dijalankan sendiri, hasilnya 9/9 dua kali. Instrumen diperbaiki dengan menunggu frame termuat sebelum membacanya; ekspektasinya tidak diubah. Hasil setelah perbaikan: 9/9.

**Arsip `arsip/master-seni`** (clone segar `6d94cc6`):
- **317/317 checksum OK**;
- semua master dari #163–#168 tercatat di arsip;
- satu hash ganda: pelat lokasi kedai yang sama dipakai sebagai referensi oleh 4 adegan T1. Ini referensi bersama, bukan master yang digandakan.

## 6. Status persetujuan visual

Semua seni tetap `approved:false`; tidak ada yang disetujui sendiri. Menunggu owner:
1. pilot K2 piyama biru;
2. Mixue dan M1;
3. enam adegan T1;
4. aktivasi pilihan sate dan bakpia.

## 7. Sprint 2

| Dokumen | Isi |
|---|---|
| `docs/sprint2/BACKLOG_SPRINT2.md` | backlog, dependensi G1–G4, urutan paralel |
| `docs/sprint2/AUDIT_SPRINT2.md` | audit Bromo (outfit lokasi maroon/cocoa/blue-windbreaker, minuman "Teh manis", tanpa spot kawah), Bali (iframe dan jembatan modul, Uluwatu tetap), D'Mentai (kasir dipertahankan, rencana ZLok/ZToko dengan gerbang G2) |
| `docs/sprint2/KONTRAK_CODEX_SPRINT2.md` | **siap diberikan ke Codex**: B1 `bromo-teh-manis` (pilot `bromo-maroon`), L1 `sanur-layangan`, L2 `ubud-main-air`, D1–D3 D'Mentai (dengan gerbang) |
