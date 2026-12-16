# Kontrak produksi Codex, Sprint 2

Dokumen ini siap diberikan kepada Codex. Dasarnya adalah audit di `docs/sprint2/AUDIT_SPRINT2.md`; backlog dan gerbangnya ada di `docs/sprint2/BACKLOG_SPRINT2.md`.

## 0. Aturan bersama (sama dengan T1/M1)

- **Frame utuh ZAdegan:** `item: "dalam-frame"`, kanvas 960×960, satu `<img>` per frame. Tidak ada tempelan layer di runtime.
- **Format:**
  - runtime WebP q95 dengan pemeriksaan visual, seperti paket T1;
  - master PNG 1440 di branch `arsip/master-seni`, dengan entri `SHA256SUMS.txt`;
  - `master-checksums.txt` disertakan di paket.
- **Manifest:**
  - entri baru di `assets/popup/manifest.json` → `scenes`;
  - `status: "review"`, `approved: false`;
  - hanya scene milik paket tersebut; manifest lain tidak diubah.
- **Bukti per paket** (pola #164–#168): `lembar-3x.jpg`, `normal.mp4`, `slow-3x.mp4`, `quality.json`, `timing-audit.json`, `validator.txt`, `zila-lock.txt` (intact, 63 file), dan tes base.
- **PR:** satu PR per adegan, Draft, base `claude/p1_4-adegan-oyen`. Jangan merge ke main.
- **Workflow Q dan Policy R:**
  - tanpa seni yang lolos, game memakai alur lama;
  - dialog memakai suara Zila (`ZILA_LINES`), bukan baris netral.
- **Akting emosi:** gunakan **#168 `sabang-main-air`** sebagai acuan:
  - ekspresi yang berubah sepanjang klip (antisipasi → aksi → reaksi);
  - gerak tubuh penuh, bukan hanya tangan;
  - efek (cipratan, uap, angin) digambar di dalam frame, bukan efek CSS.
- **Klip:**
  - `idle` 2 frame (`ulang: true`);
  - klip aksi dengan `kunci` (frame kontak) dan `ubah` (ms saat keadaan berubah, misalnya isi gelas berkurang);
  - total klip aksi 1.2–1.8 detik.
- **Outfit:** nama outfit di manifest memakai awalan lokasi, agar tidak tertukar dengan outfit kamar:
  - `bromo-maroon`, `bromo-cocoa`, `bromo-blue`;
  - `bali-sanur`, `bali-ubud`, `bali-uluwatu`.

  > `bromo-blue` = **windbreaker biru + scarf putih**. Ini **bukan** piyama biru K2. Jangan memakai referensi piyama.

## 1. Bromo

### B1 `bromo-teh-manis`: pilot, bisa dikerjakan sekarang
| Field | Isi |
|---|---|
| Pemicu | kedai Bu Rini (`coffee`), pilihan **"Teh manis"** |
| Outfit pilot | `bromo-maroon` (set bawaan). Dua set lain menyusul setelah pilot lolos |
| Isi | Zila di bangku kedai subuh, gelas teh manis dipegang dua tangan, uap digambar di frame; latar dingin biru-ungu sebelum sunrise; napas berembun |
| Klip | `idle` 2, `minum` 5 (angkat → tiup → teguk (`kunci`) → hangat di wajah → turunkan), `ubah` ±700 ms |
| Porsi | 3 teguk (sama dengan T1) |
| Referensi | `assets/bromo/spot-drink.webp`, `maroon-z-*.webp`, `photo-maroon-*.webp` |
| Kode | Claude menambah jalur ZAdegan di `bCoffee` (gerbang per adegan). Coklat hangat dan Jahe hangat tetap memakai cangkir CSS sampai adegannya ada |

### B2 Foto sunrise: **tetap**
Tidak ada produksi. Foto `photo-<set>-1/2` dan panggung sunrise dipertahankan.

### B3 `bromo-pasir-hati`: prioritas rendah, tunggu B1
Satu adegan penutup setelah hati di pasir selesai: `idle` 2 + `senang` 4. Tidak ada spot kawah baru; lihat audit §1.1.

## 2. Bali

Kode L0 (Claude) harus selesai dulu: modul `inti/` dimuat di `bali.html`. Seni boleh dikerjakan paralel, karena manifest dan jalur file tidak bergantung pada kode.

### L1 `sanur-layangan`
| Field | Isi |
|---|---|
| Pemicu | Sanur, aktivitas "Terbangkan layangan", menggantikan layangan CSS `◆` di panel |
| Outfit | `bali-sanur`, sama dengan `sanur-z-*.webp` |
| Isi | Zila memegang benang, layangan **di dalam frame**, angin pagi Sanur; Febri tidak digambar (cerita: "gulungannya di aku" cukup lewat dialog) |
| Klip | `idle` 2, `tarik` 6 (tarik benang → layangan naik (`kunci`) → tertawa → tahan), `ubah` saat layangan naik |
| Ronde | 3 tarikan, lalu "Udah tinggi!" |
| Larangan | jangan menggambar ulang peta Sanur S02 |

### L2 `ubud-main-air`
| Field | Isi |
|---|---|
| Pemicu | Ubud, **setelah** puzzle "Tiga pintu air" selesai, sebagai hadiahnya. Puzzle tetap dipertahankan |
| Outfit | `bali-ubud` |
| Isi | Zila jongkok di pematang, tangan menyentuh aliran air sawah, cipratan kecil di frame |
| Klip | `idle` 2, `main` 6, `kunci` 3. Akting mengikuti #168, tetapi lebih tenang (sawah, siang) |
| Ronde | 2 |

### L3 Uluwatu: **tetap**
Ilustrasi `spot-uluwatu-aside.webp` dipertahankan. Tidak ada produksi.

## 3. D'Mentai

Gerbang: implementasi kode D0 menunggu persetujuan visual Mixue (G2). Kontrak seni di bawah boleh **disiapkan**, tetapi **produksi seni D3 dan D2 dimulai setelah owner menyetujui Mixue dan katalog D1**.

### D1 Kontrak katalog (data, oleh Claude)
- Sumber: `dsMenu` yang sudah ada di game, 6 box: Try Box 13.000, Best Seller Box 25.000, Cheese Box 28.000, Cheese Mix Box 30.000, Cheese Melt Box 35.000, Special Box 35.000. Data dan harga tidak diubah.
- Format data seperti `kota/data/mixue-katalog.js`: `id`, `nama`, `harga`, `desc`, `kategori`, `kemasan` (`box-4` | `box-8`), `peran` (`catalog`, `held`, `table`), `tahap` (`penuh`, `sebagian`, `hampir`, `kosong`).

### D3 Seni produk (Codex, setelah gerbang)
- Per box: `catalog` 512, `held` 64, `table` 64 × 4 tahap. Polanya sama dengan M1 (builder `"revisi"`, satu file per sel, tidak ada sel yang dipinjam).
- **Kemasan kosong memakai box aslinya**: box terbuka, saus mentai tersisa, tusuk/sumpit.
- Bukti: galeri 512/64/28 dan tampilan meja.

### D2 Interior HD (Codex, setelah gerbang dan keputusan owner)
- Layer seperti Mixue R2: `lantai`, `belakang`, `oklusi-*`.
- **Posisi POS, uap dapur dan meja dipertahankan**, karena mini-game kasir bergantung pada titik `pos` (715,380) dan `steam` (610,290).
- NPC tidak diproduksi; NPC tetap memakai sprite lama.
