# Audit sebelum K2: adegan Batch P + K1 × 8 outfit

Status: **hanya rencana.** Produksi K2 belum dimulai dan menunggu persetujuan visual pemilik atas Batch P dan K1.

Outfit yang ada di lemari (`kamar/lemari.js`):

| Kode | Nama di lemari |
|---|---|
| `original` | Pink kesayangan |
| `maroon` | Dress maroon |
| `brown` | Daster coklat |
| `black` | Tanktop hitam |
| `white` | Dress putih |
| `blue` | Piyama biru |
| `cream` | Tanktop maroon · rok krem |
| `casual` | Pink santai · celana pendek |

Saat ini semua frame hanya ada untuk `original`. Outfit lain otomatis memakai jalur lama: popup Oyen asli, sheet, atau bentuk singkat.
**Outfit Pink tidak pernah dipinjam untuk outfit lain.** Ini dijaga oleh `ZAdegan.siap()`, yang memeriksa outfit, dan diuji di test-adegan R5.

## Mana yang benar-benar bergantung pada outfit

| Jenis aset | Memuat Zila? | Varian per outfit | Catatan |
|---|---|---|---|
| Adegan popup ZAdegan (18) | Ya, frame utuh | **Perlu** | Baju terlihat di setiap frame |
| Potret dialog (15 ekspresi, 256 px) | Ya, kerah dan bahu terlihat | **Perlu** | Lihat strategi potret di bawah |
| Pose duduk dunia (`assets/duduk`, 2 arah) | Ya | **Perlu** | Kecil, sekitar 25 KB per arah |
| Sprite jalan | Ya | Sudah ada per outfit | Dikunci (sprite lock) |
| Ikon barang, makanan, minuman (#126) | Tidak | Tidak | Dipakai bersama |
| Furnitur, toples, patch dunia D1–D3 | Tidak | Tidak | Dipakai bersama |
| Latar popup (kasur, meja, dan lainnya, di dalam frame) | Dipanggang di frame | — | Codex memakai ulang komposisi dan latar dari frame `original` sebagai acuan. Yang dilukis ulang hanya baju. |

## Matriks adegan × outfit

Prioritas: **A** = sering dipakai di semua outfit, **B** = biasa, **C** = konteksnya lebih cocok untuk baju rumah.
Tanda ✓ = sudah ada, ● = perlu dibuat, ○ = perlu dibuat tapi prioritas rendah.

Ukuran yang tercantum adalah ukuran runtime untuk satu outfit.

| Adegan | Asal | Frame | KB | Prio | original | maroon | brown | black | white | blue | cream | casual |
|---|---|---:|---:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| minum-sedotan-gelas | P | 22 | 2167 | A | ✓ | ● | ● | ● | ● | ● | ● | ● |
| makan-cone | P | 27 | 2516 | A | ✓ | ● | ● | ● | ● | ● | ● | ● |
| makan-sendok-sundae | P | 25 | 2404 | A | ✓ | ● | ● | ● | ● | ● | ● | ● |
| kucing-camilan | P | 9 | 1316 | A | ✓ | ● | ● | ● | ● | ● | ● | ● |
| oyen-elus | K1 | 9 | 1301 | A | ✓ | ● | ● | ● | ● | ● | ● | ● |
| oyen-main | K1 | 9 | 1394 | A | ✓ | ● | ● | ● | ● | ● | ● | ● |
| cermin-ngaca | K1 | 9 | 890 | A | ✓ | ● | ● | ● | ● | ● | ● | ● |
| kasur-hp | K1 | 16 | 1699 | B | ✓ | ○ | ● | ● | ○ | ● | ● | ● |
| meja-ketik | K1 | 9 | 1003 | B | ✓ | ● | ● | ● | ● | ● | ● | ● |
| jurnal-tulis | K1 | 9 | 988 | B | ✓ | ● | ● | ● | ● | ● | ● | ● |
| baca-surat | K1 | 15 | 1326 | B | ✓ | ● | ● | ● | ● | ● | ● | ● |
| buka-kado | P | 9 | 891 | B | ✓ | ● | ● | ● | ● | ● | ● | ● |
| bunga-cium | P | 8 | 758 | B | ✓ | ● | ● | ● | ● | ● | ● | ● |
| makeup-lipstik | P | 9 | 883 | B | ✓ | ● | ● | ● | ● | ● | ● | ● |
| meja-belajar | K1 | 16 | 1796 | B | ✓ | ○ | ● | ● | ○ | ● | ● | ● |
| meja-rapikan | K1 | 9 | 1019 | B | ✓ | ○ | ● | ● | ○ | ● | ● | ● |
| rias-skincare | K1 | 14 | 1484 | C | ✓ | ○ | ● | ● | ○ | ● | ● | ● |
| kasur-tidur | K1 | 16 | 1918 | C | ✓ | ○ | ● | ● | ○ | ● | ● | ● |

- Untuk dress maroon/putih (○), tidur, belajar, dan skincare berbaju pesta kurang masuk akal.
  - Usulannya: outfit itu tetap memakai jalur lama sampai produksi ○ dikerjakan paling akhir, atau tidak dikerjakan sama sekali kalau pemilik setuju.
  - Tidak ada larangan bermain. Aktivitasnya tetap jalan dengan bentuk lama.
- **Total runtime satu outfit: sekitar 25,1 MB** (18 adegan, sekitar 240 frame 960×720, rata-rata sekitar 100–120 KB per frame).

## Potret

- Saat ini ada 15 ekspresi × 1 outfit, sekitar 424 KB (256 px, q95).
- Untuk 7 outfit tambahan sekitar 3 MB di server. Pemain hanya memuat ekspresi yang muncul, untuk outfit yang sedang dipakai.
- Hemat tanpa menurunkan kualitas:
  - Tahap 1: **8 ekspresi inti per outfit** (netral, senang, ketawa, malu, iseng, kaget, ngantuk, kesal).
  - Ekspresi lain dipetakan ke ekspresi inti terdekat **dengan outfit yang sama**, misalnya girang → ketawa, antusias → senang, capek → ngantuk. Pemetaan ini cukup ditambahkan di `ZUI.exprDari`.
  - Tahap 2 melengkapi 7 ekspresi sisanya kalau pemilik merasa perlu.

## Pose duduk

- 2 arah (up/down) × 7 outfit = 14 file kecil, sekitar 350 KB total.
- Dipakai di kursi Mixue, kamar, dan tempat duduk lain (sistem kursi #124).
- Prioritas A karena murah dan sering terlihat.

## Penghematan aset

1. **Jangan commit `masters.zip` untuk K2.**
   - Saat ini `art/submissions/p1_4` = 417 MB, dan 242 MB di antaranya `masters.zip` K1/P. Riwayat git sudah 944 MB.
   - Kalau K2 × 7 outfit mengikuti pola yang sama, repo bertambah sekitar 1,7 GB hanya untuk master.
   - Usulan: master disimpan Codex sebagai lampiran PR atau release asset. Repo cukup memuat WebP runtime, contact sheet, satu MP4 normal + slow, dan validator.
2. **Satu komposisi, banyak baju.** Latar, properti, dan timing (`ms`, `ubah`, `kunci`) disalin dari `original`. Codex hanya mengganti baju, sehingga cue gameplay tetap sama dan Claude tidak perlu mengubah kode.
3. **Idle yang memakai ulang frame** (`idle@bangun` dan sejenisnya) tetap dipakai, jadi tidak perlu frame baru untuk keadaan menetap.
4. **Opsional, setelah diukur:** varian 720×540 untuk layar kecil. Di A05, stage popup sekitar 380 px CSS × DPR 2 ≈ 760 px, sehingga hemat sekitar 40 %. Opsi ini hanya dipakai kalau perbandingan visual 1:1 tidak menunjukkan penurunan.

## Runtime dan lazy loading

- **Sekarang:** ZAdegan memuat paket satu adegan saat popup dibuka. Saat pindah adegan, gambar adegan lain dilepas (`lepas`), jadi cache hanya satu paket (≤ 16 gambar di test-k1 K10). Potret dan pose duduk dimuat per outfit yang sedang dipakai.
- **Untuk K2 (tanpa engine baru):**
  - Path frame sudah per outfit (`outfits.<id>.dir`), jadi outfit baru cukup ditambahkan sebagai entri manifest.
  - Saat outfit diganti, potret dan pose duduk outfit lama tidak dimuat lagi. Cache browser cukup.
  - Prefetch kecil (opsional): 2 frame idle adegan dimuat saat Zila mendekati objeknya. Frame aksi tetap dimuat saat popup dibuka.
- **Yang diunduh pemain:**
  - Satu sesi biasa membuka 4–8 aktivitas, yaitu sekitar 5–12 MB pada saat aktivitas dibuka.
  - Tidak pernah semua outfit.
  - Server menampung sekitar 25 MB × 8 ≈ 200 MB, karena GitHub Pages hanya mengirim file yang diminta.

## Rencana produksi K2 (menunggu persetujuan)

1. **Tahap 0:**
   - Pemilik menyetujui visual Batch P + K1, yaitu gaya dasar.
   - Pemilik memilih outfit percontohan. Usulan: **`blue` (Piyama biru)**, karena cocok untuk semua adegan kamar termasuk tidur.
2. **Tahap 1, percontohan satu outfit:**
   - 3 adegan: oyen-elus, cermin-ngaca, kasur-tidur;
   - 8 potret inti;
   - 2 pose duduk.
   - Hasilnya direview pemilik.
3. **Tahap 2:** sisa adegan untuk outfit percontohan, dengan urutan prioritas A → B → C.
4. **Tahap 3:** outfit lain satu per satu (A dulu), setiap outfit lewat Workflow Q: issue → PR Codex → review Claude → integrasi → review pemilik.
5. Setiap tahap tetap memakai `status: "review"` dan `approved: false`. Approval hanya oleh pemilik.

Checklist kesiapan sebelum Tahap 1:
- [ ] Visual Batch P + K1 disetujui.
- [ ] Outfit percontohan dipilih.
- [ ] Keputusan masters.zip (tidak di-commit) disetujui.
- [ ] Keputusan untuk dress maroon/putih (○ dikerjakan terakhir, atau tetap jalur lama).
- [ ] Patch dunia D1–D3 (BRIEF_DUNIA_K1.md) tidak bergantung pada K2 dan bisa berjalan paralel.
