# Sprint 3 · Batch 1 · Kuta

Draft review · `approved:false` · #279 · checkpoint `b0ba8e4f5e9447fe730071f852e23b789a3f9528`

Master PNG lossless 3000 × 2000, 9 sektor native 1536 × 1024, 1 u = 1 px.
Senja mauve-merah dengan pantulan lembut di laut. Paving, pasir, jukung dan arsitektur pantai dibaca sebagai satu palet. Grid, posisi dan base oklusi mengikuti Sprint 2.

| Sampel | Warna median | Titik dunia |
|---|---|---|
| Laut | `#3F3162` | `(1530,148)` |
| Pasir | `#DC716D` | `(1450,775)` |
| Paving | `#B25B63` | `(1130,1660)` |

## Validasi

- Seluruh sektor lolos gerbang native dan identik dengan crop lossless master. Pasangan sumber serta jalur sambungan dicatat di `sektor.json`.
- `oklusi_ulang.py --cek --latar-baru --pembanding --seni` dan `potong_zona.py --cek` lulus. Seluruh 9 layer memiliki piksel yang sama dengan master.
- Sidik geometri 29 peta dan sprite lock 63 file lulus.
- Sampel indikator jalan memiliki mikrotekstur 7.61 dengan 0% bidang polos dan tekstur lantai 19.9. Indikator ini mendukung review visual.
- Renderer Chromium membandingkan entry, POI dan exit pada desktop. Emulasi A05 potret dan lanskap memakai pasangan kamera yang sama pada sample entry dan POI. A05 fisik belum diuji.

## Bukti dan sumber

- [Master dibanding Sprint 2](review/master-perbandingan.jpg)
- [Perbandingan renderer](review/renderer-perbandingan.jpg)
- [Detail 1:1](review/detail-1x.png)
- [Oklusi dan base](review/oklusi-overlay.jpg)
- [Data pemeriksaan](review/native-dan-grid.json) dan [data renderer](review/renderer.json)
- SHA-256 master `55dcd49216501788a87443d243e9cae501b3a315461a6f7405d5d39d2fb38b05`. Sumber dan hash per sektor ada di [sektor.json](sektor.json).

Refs #279
