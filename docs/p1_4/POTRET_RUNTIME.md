# Potret UI runtime (K1-D)

Sumber: 15 potret Policy R dari Codex #132.

**Master lossless tidak diubah:**
- `art/submissions/p1_4/ekspresi-zila/masters/<key>.png`
- `assets/potret/zila-<key>.webp` (512 px, sama piksel demi piksel dengan PNG)

**Runtime:** `assets/potret/ui/zila-<key>.webp`, 256 px WebP q95 (Lanczos), dibuat ulang dengan `python3 tools/inti/build_potret.py`. Total 15 file turun dari 3085 KB menjadi 365 KB (sekitar 24 KB per potret, sebelumnya sekitar 206 KB).

## Mengapa 256 px
Potret terbesar di UI adalah 76 css px (`.zuPortrait.lg`), atau 228 px perangkat pada DPR 3. Ukuran lain:
- 52 px: dialog dan sheet;
- 44 px: popup Oyen;
- 26 px: kecil.

Dengan 256 px, semua ukuran itu masih berupa pengecilan, sehingga detail wajah tidak hilang.

## Perbandingan sebelum mengganti

Ukuran yang dibandingkan: 26, 52 dan 76 px, pada DPR 2 dan 3.

| Kandidat | Total | PSNR wajah minimum (dB, 52 / 104 / 156 / 228 px perangkat) | Pengamatan visual pada 76 px × 3 |
|---|---|---|---|
| 512 (master) | 3085 KB | acuan | acuan |
| 256 lossless | 922 KB | 50.4 / 45.2 / 36.0 / 32.1 | sama dengan master |
| **256 q95 (dipilih)** | **365 KB** | 46.2 / 40.0 / 33.0 / 29.8 | tidak bisa dibedakan: lidah iseng, rona malu, tanda kesal dan mata ngantuk utuh |
| 256 q90 | 292 KB | 44.8 / 38.6 / 32.8 / 30.1 | hampir sama |
| 192 q90 | 198 KB | 42.2 / 35.3 / 30.6 / 27.2 | mulai lembek di 76 px (garis mata, rambut) → ditolak |

Bukti:
- `docs/p1_4/potret-runtime-26-52-76.jpg`: 15 ekspresi pada 26 / 52 / 76 px, DPR 2;
- `docs/p1_4/potret-runtime-wajah76.png`: crop wajah 76 px × DPR 3.

Catatan dari #132, tetap berlaku: pada 26 px beda alis dan rona tipis. Yang paling mudah dibaca di ukuran ini adalah ekspresi dengan bentuk mulut atau kelopak yang besar. Ini sifat ukurannya, bukan karena kompresi.

## Ekspresi: eksplisit dulu, kata kunci hanya cadangan
- `kamar/dialog.js`: `ex(expr, baris)` menandai wajah tiap baris di tabel `ZILA_EKSPRESI`. Barisnya tetap string, jadi sistem dialog tidak berubah.
- `ZUI.exprDari(text, def)` membaca tabel itu dulu. Aturan kata kunci hanya dipakai untuk baris yang belum ditandai.
- `api.line(text, expr)`, `sayLine(text, ms, expr)` dan cue ZAdegan dengan `expr` tetap menang atas keduanya.
- Pemanggil yang dulu memaksa satu wajah untuk semua variasi kalimat (jendela dan komik selalu `senang`) kini memakai wajah per baris. Contoh: "Panas kaliii di luar" → `capek`, "Eh, udah sore aja?" → `kaget`.

Status potret tetap `review`, `approved:false`.
