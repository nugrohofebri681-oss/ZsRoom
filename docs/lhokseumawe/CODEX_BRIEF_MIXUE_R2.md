# CODEX ART BRIEF — MIXUE A2 R2: pass gaya pixel-art + topeng oklusi (revisi kecil)

Untuk: **Codex**. Dari: Claude (review & integrasi).

Status: **draf, menunggu pemilik.** Dasar: review P1.1d (`docs/lhokseumawe/P1_1D_REVIEW_KONSEP.md`) atas konsep
PR #95 (`a3139c9`). Pemilik menyukai komposisi, bentuk furnitur, dan pemisahan dua konter.

**Ini bukan menggambar ulang.** Komposisi, posisi, dan ukuran semua benda tetap. Yang diubah hanya rendering
(gaya) dan ditambah ekspor topeng oklusi.

## 1. Masalah yang diperbaiki

Bukti: `docs/lhokseumawe/p1_1/review/gaya-kamar-vs-mixue.jpg`, `metrik-gaya.json`, `preview-hp.jpg`.

| Hal | Bedroom V2 (`assets/kamar/latar-kamar-bersih.webp`) | Konsep A2 sekarang |
|---|---|---|
| Outline | plum-coklat gelap 1–2 px di setiap benda | hampir tidak ada (piksel gelap di meja 2% vs 47%) |
| Rendering | pixel-art HD: kelompok piksel jelas, dithering | gradasi halus seperti ilustrasi |
| Lantai | papan kayu bertekstur (detail 21) | keramik mulus (detail 10) |
| Warna | saturasi 0,54 | 0,37, putih pucat |

## 2. Yang diminta

| Hal | Aturan |
|---|---|
| Dasar | Mulai dari `konsep-A2.webp` / sumber registrasi Codex yang sama. Jangan generate ulang komposisi |
| Ukuran | 1536×1024, WebP/PNG opak. **Jangan** menurunkan resolusi lalu menaikkannya lagi, dan jangan filter pixelate/posterize global |
| Outline | Outline plum-coklat gelap 1–2 px di furnitur, konter, mesin, rak, tempat sampah, tiang tali, tanaman, Snow King, bingkai jendela, dan pintu. Sisi bawah benda (kontak lantai) tetap tegas |
| Rendering | Pewarnaan bertingkat (3–5 tingkat per material) dengan kelompok piksel yang jelas, dithering ringan di bayangan dan marmer. Contoh tingkat detail: meja belajar, karpet, dan kayu di kamar |
| Lantai | Keramik dengan nat tegas 1–2 px, variasi warna per ubin, sedikit dithering. Detail mendekati lantai kayu kamar, **tanpa** benda kecil atau pola ramai di lajur jalan |
| Warna/cahaya | Siang yang hangat. Saturasi naik sedikit (±0,45), putih dinding/lantai sedikit lebih hangat dan gelap (kecerahan ±0,70). Cahaya jendela kiri dipertahankan. Merah-pink Mixue tetap aksen |
| Benda pucat | Meja marmer, Snow King, rak gelas, mesin: outline gelap + bayangan kontak jelas, agar terpisah dari lantai di layar HP |
| Geometri | **±0 px** untuk semua anchor di `layout-kandidat.json` → `A2`. Perbedaan visual di manifest PR #95 (tiang 12 px, menu y 151, bingkai) boleh tetap |
| Orang | Tetap tanpa NPC dan tanpa Zila |

## 3. Topeng oklusi (baru)

Daftar: `docs/lhokseumawe/p1_1/layout-kandidat.json` → `A2.occ` (26 potongan; lihat `rancangan-oklusi-A2.jpg`).
Tali antre hanya **dua tiang**: no. 8 (tiang atas) dan no. 26 (tiang bawah). Garis talinya tidak dipotong.

| Aturan | |
|---|---|
| Format | satu PNG RGBA **1536×1024** per potongan, posisi sama dengan latar (ditumpuk 1:1) |
| Isi | piksel benda **identik** dengan latar R2 (diekspor dari sumber yang sama). Di luar benda: alpha 0 |
| Tepi | anti-alias maksimal 1 px, tanpa sisa lantai atau halo, tanpa pinggiran ganda |
| Bayangan | bayangan kontak di lantai **tidak** ikut potongan, tetap di latar |
| Tumpukan | potongan hanya berisi benda itu sendiri: kursi belakang tanpa tepi meja, mesin/freezer tanpa konter, rak tanpa meja ambil |
| Area belakang | **tidak perlu dilukis ulang.** Benda tetap ada di latar |

## 4. Kiriman

Branch `codex/art/mixue-a2-r2`, Draft PR:

```text
art/submissions/mixue-hd/r2/konsep-A2-r2.webp
art/submissions/mixue-hd/r2/oklusi/<nn>-<id>.png        (26 file, nn = 01..26 sesuai urutan A2.occ)
art/submissions/mixue-hd/r2/manifest.json               ("approved": false, sha256 tiap file, daftar potongan → nomor A2.occ)
art/submissions/mixue-hd/r2/CATATAN.md                  (apa yang diubah, masalah yang diketahui)
art/submissions/mixue-hd/r2/konsep-vs-r2.png            (opsional: berdampingan, detail 3×)
```

Jangan: mengubah kode, `assets/`, `kota/`, `index.html`, `main`, atlas Zila; memproduksi NPC/pose; D'Mentai.
Berhenti setelah R2.

## 5. Yang Claude lakukan setelah kiriman

1. `preview-mixue.cjs --bg …/konsep-A2-r2.webp` + `review_konsep.py`: perbandingan gaya dengan metrik yang sama.
2. Memasang 26 topeng di preview (oklusi per piksel), lalu uji Zila di belakang Snow King, kursi, meja, tanaman, dan tiang tali.
3. Laporan ke pemilik. Tidak dipasang ke runtime sebelum disetujui.
