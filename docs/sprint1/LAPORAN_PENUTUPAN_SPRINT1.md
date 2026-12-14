# Laporan penutupan Sprint 1

Branch: `claude/p1_4-adegan-oyen` (Draft PR #115). Tidak ada merge ke main.

## 1. Playable terbaru (satu link)

`https://raw.githack.com/nugrohofebri681-oss/ZsRoom/47cbc183aa50589d26192de2e2cb705ef3fc3cad/index.html?seni=review`

Tanpa `?seni=review`, link ini menampilkan mode pemain: seni yang belum disetujui disembunyikan dan game memakai kartu lama.

## 2. Matriks coverage Mixue final

`docs/m1/COVERAGE.md` dan `docs/mixue/PENUTUPAN_MIXUE.md`:
- M1: 46/46 varian, 137/137 sel, 411 tahap×peran terverifikasi;
- 3 cone dalam tahap kosong habis (tidak menggambar apa pun);
- kemasan kosong memakai kemasan asli, M dan L tidak saling pinjam (54 sel L berbeda sha256 dari M);
- registry 423 file = 423 referensi, tanpa file bersama dan tanpa yatim;
- uji aset hilang memakai fixture salinan registry, tanpa menghapus seni produksi.

Yang tersisa: revisi #160 dari Codex (straw double choco-cookies, kontinuitas sedotan di tutup kubah, residu kopi, offset sedotan lemon-americano). PR-nya belum dikirim. Revisi ini akan masuk lewat builder (`"revisi"`) dan diuji ulang dengan `test-m1`.

## 3. Checklist penyelesaian per peta

| Peta | Gameplay | Seni | Persetujuan visual |
|---|---|---|---|
| Kamar | ✅ terkunci (lock 63 file) | K1 ✅; K2 pilot biru menunggu owner, 15 adegan biru setelahnya, 6 outfit lain belum dimulai | menunggu owner |
| Mixue | ✅ **selesai teknis** | M1 137/137; revisi #160 menunggu Codex | menunggu owner |
| Sabang | ✅ kelapa aktif; jalur jeruk, teh dan main-air siap dan teruji | kelapa ✅; 3 adegan boleh diproduksi Codex (#112) | menunggu owner |
| Jogja | tanpa perubahan | menunggu keputusan owner (bakpia) | — |
| Bromo / Bali / D'Mentai | tanpa perubahan | Sprint 2 | — |

## 4. Regresi penuh (head 47cbc18)

| Suite | Hasil |
|---|---|
| k1 | 13/13 |
| adegan | 22/22 |
| inventory (+ G0 kontras Tas Zila) | 34/34 |
| k2 | 9/9 |
| k2-pilot | 9/9 |
| t1 (+ T8–T11) | 11/11 |
| m1 (fixture terisolasi) | 9/9 |
| mixue | 38/38 |
| mixue-r2 | 37/37 |
| mixue-pesan | 42/42 |
| mixue-toko + video | 29/29 |
| **mixue-tutup (baru)** | 6/6 |
| bedroom | 131/131 |
| zila-d | 40/40 |
| a05 | 14/14 |
| interactions | 39/39 |
| rc1 | 8/8 |
| aktivitas-lama | 4/4 |
| **Total** | **495/495** |
| Lock sprite | intact, 63 file |

Arsip `arsip/master-seni` (clone segar e78a69d): 257/257 checksum OK, tanpa hash ganda.

## 5. Status persetujuan visual

Semua seni tetap `approved:false`. Tidak ada yang disetujui sendiri. Yang menunggu owner:
1. pilot K2 biru;
2. Mixue (interior, produk, kemasan);
3. sabang-kelapa;
4. keputusan `sabang-makan` / `jogja-bakpia` (rekomendasi ada di `docs/t1/AUDIT_BERSAMA_DAN_BACKLOG.md` §2).

## 6. Backlog Sprint 2

`docs/sprint2/BACKLOG_SPRINT2.md` berisi Bromo, Bali dan D'Mentai, dependensi global G1–G4, dan urutan paralel. Belum ada produksi seni.
