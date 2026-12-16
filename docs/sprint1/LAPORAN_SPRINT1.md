# Sprint 1 — Integrasi & Percepatan Produksi · laporan Claude

Branch terpadu: `claude/p1_4-adegan-oyen` (Draft PR #115), commit **`12aaeb1`**. Isinya K1-D, K2 (#150), M1 (#151), T1 (#152), dan perbaikan test.

**Playable (mode review, art yang belum disetujui ikut tampil):**
https://raw.githack.com/nugrohofebri681-oss/ZsRoom/12aaeb1d4a27d60feae6e80ee35debdf03b42cc3/index.html?seni=review

Mode pemain (tanpa `?seni=review`) hanya menampilkan art dengan `approved: true`. Semua art sprint ini masih `approved: false`, jadi di mode pemain tampilannya sama seperti sebelumnya.

## Yang bisa dicoba di playable

| Lajur | Cara mencoba | Yang terlihat |
|---|---|---|
| K1-D | Kamar: tidur, rapikan meja, belajar, buka surat | Patch dunia: kasur kusut, meja rapi/berantakan, surat tertutup/terbuka |
| K2 | Lemari → **Piyama biru** → dekati Oyen → E | Popup Oyen dengan **9 cel biru** (elus). "Ajak main" tidak muncul di biru karena klip biru belum ada. Pink tetap punya "Ajak main". |
| M1 | Pintu → Lhokseumawe → Mixue → pesan **Brown Sugar Pearl (M/L)**, **Mocha Shake**, atau **Strawberry Sundae** → minum atau makan sebagian → taruh di meja / buka tas | Gambar kondisi `sebagian`, `hampir`, dan `kosong` (sundae) |
| T1 | Pintu → Sabang → kedai | Kode adegan sudah siap. Art kelapa muda belum ada (Codex baru diaktifkan), jadi kartu minum lama tetap dipakai. |

## Hasil per lajur

- **K1-D:** 5 webp identik byte-per-byte dengan #148, tanpa duplikasi. Checksum kiriman 38/38 OK.
- **K2:**
  - #150 lolos review sebagai pilot.
  - Manifest selektif: hanya `outfits.blue`.
  - "Ajak main" disembunyikan kalau klip outfit tidak ada.
  - `test-k2` 9/9 dengan art asli.
  - Paket berikutnya diaktifkan di #111: cermin, tidur dan bangun, 8 potret inti, 2 pose duduk.
  - Tujuh outfit lain tetap ditahan.
- **M1:**
  - #151 lolos sampel.
  - Builder resmi dijalankan di repo. `test-m1` menguji registry produksi (7/7).
  - Suite toko **dengan perekam video**: 29/29, MP4 ada di `docs/m1/bukti/`.
  - Suite pesan: 42/42.
  - Keputusan kemasan: lihat `docs/m1/REVIEW_151.md`. Gelas kosong di meja dan tas memakai kemasan asli produk; gelas netral hanya di popup.
  - Urutan ke Codex (#101): M1-S-kosong → sundae → shake → tall.
- **T1:**
  - Produksi `sabang-kelapa` diaktifkan di #112 (outfit `casual`, 960×960, `idle` + `minum`).
  - Setelah itu jeruk dan teh, lalu aktivitas Jogja/Sabang lain.
- **Master lossless:**
  - Branch arsip **`arsip/master-seni`**: append-only, `SHA256SUMS.txt`, tidak pernah di-merge.
  - Verifikasi dari clone baru: `sha256sum -c` 44/44 OK.
  - Lampiran GitHub Release tidak bisa dipakai dari cloud (Claude: buat release 403, unggah biner 415; Codex: `uploads.github.com` ditolak). Ini dilaporkan, tidak diakali.
  - Salinan workspace tidak dihapus.
  - Master K2 biru masih di workspace Codex dan perlu di-push ke branch arsip.

## Regresi di `12aaeb1`

| Suite | Hasil |
|---|---|
| test-k1 | 13/13 |
| test-adegan | 22/22 |
| test-inventory | 33/33 |
| test-k2 | 9/9 |
| test-t1 | 7/7 |
| test-m1 | 7/7 |
| test-mixue | 38/38 |
| test-mixue-r2 | 37/37 |
| test-mixue-pesan | 42/42 |
| test-mixue-toko + video (di `claude/s1-m1`) | 29/29 |
| test-bedroom | 131/131 |
| zila-d-audit | 40/40 |
| A05 | 14/14 |
| test-interactions | 39/39 |
| test-rc1 | 7/8 |
| zila lock | utuh, 63 file |

Catatan:
- **test-interactions** sebelumnya 33/39. Penyebabnya pengukur tinggi siluet di test ikut menghitung toples camilan yang digambar di pass kedalaman Zila; ini bukan perubahan gameplay. Perbaikannya ada di `9becb2f`.
- **test-rc1** gagal 1 karena ekspektasi kecepatan lama di peta cutscene. Kegagalan ini sudah diketahui, dan perbaikannya ada di #106 (branch terpisah).

## Batasan yang tetap berlaku

- Tidak ada merge ke main dan tidak ada perubahan `approved`.
- Sprite lock 63 file utuh.
- D'Mentai tidak dimulai. Bromo, Bali, dan Sanur S02 tidak disentuh.
