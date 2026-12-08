# F1 K4 R2 · Kanan

Paket ini menggunakan brief dan alat Claude dari `24ec1be`. 24 cel R3.1 identik byte demi byte. Dua sisipan sebelumnya dipakai sebagai `-b` dengan byte PNG yang sama. Imagegen melukis dua posisi ayun sebelumnya sebagai `-a`. Perubahan dibatasi pada kaki ayun. Kepala dan area sepatu tumpu disalin utuh dari referensi stop pada root yang sama. Durasi 37,5 ms per sisipan atau 75 ms total. `approved:false`.

| Cel | Lead resmi |
| --- | --- |
| `stop-right-L-a` | 27.03 u |
| `stop-right-L-b` | 22.40 u |
| `stop-right-R-a` | 28.19 u |
| `stop-right-R-b` | 23.17 u |

[Validator struktur](structure.txt) lulus 28/28. [Audit K4 resmi](motion.txt) lulus dengan `legBackU.stopMaxU` **8.88 u**, kontak maksimum **2.00 u**, jarak berhenti **14.36 u**, dan lepas hingga idle **0.334 s** pada 110 u/s. Pergeseran tumpuan seluruh cel sisipan **0,00 u**. [Matriks resmi 1.200 posisi pelepasan](release-matrix.csv) dan [verifikasi 26 PNG terkunci](preserved-sha256.json).

## Uji renderer Claude

Chromium lokal menjalankan `test-r31.cjs` dengan biner sistem dan log pasangan cel tambahan. Harness kanan memakai tes yang sama dengan arah dan tanda sumbu x dibalik. **45/47 pemeriksaan lulus.** Pada empat profil waktu, tidak ada cel transisi terlewat. Pergantian yang menyentuh cel K4 maksimum **8,50 u**. Dua kegagalan yang tersisa terjadi antara cel jalan yang sudah dikunci, sebelum transisi K4.

- 30fps, 165 u/s, lepas pada cel 5 + 0.9. `walk5` → `walk7` mengukur **10.72 u**.
- jitter, 165 u/s, lepas pada cel 5 + 0.9. `walk5` → `walk7` mengukur **10.63 u**.

[Log renderer](renderer.txt) · [Rekaman 12 fase pada 110 u/s, 1×](stop-12fase-k4-v2-110.webp) · [Rekaman 165 u/s, 1×](stop-12fase-k4-v2-165.webp)

Review Claude masih diperlukan untuk kasus 165 u/s dan playtest kualitas pose pada frame time yang berbeda. Paket ini mengubah artwork K4 saja.
