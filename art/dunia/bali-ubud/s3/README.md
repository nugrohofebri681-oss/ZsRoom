# Sprint 3 · Batch 1 · Ubud

Draft review · `approved:false` · #280 · checkpoint `b0ba8e4f5e9447fe730071f852e23b789a3f9528`

Master PNG lossless 2800 × 2000, 6 sektor native 1536 × 1024, 1 u = 1 px.
Pagi tropis dengan terakota tenang dan hijau padi. Tiga pintu air, dinding berlumut, jembatan dan pura tetap terbaca dari jalur publik. Grid, posisi dan base oklusi mengikuti Sprint 2.

| Sampel | Warna median | Titik dunia |
|---|---|---|
| Tanah | `#A6584D` | `(1100,915)` |
| Air | `#6A828D` | `(1570,700)` |
| Sawah | `#5E5328` | `(1910,445)` |

## Validasi

- Seluruh sektor lolos gerbang native dan identik dengan crop lossless master. Pasangan sumber serta jalur sambungan dicatat di `sektor.json`.
- `oklusi_ulang.py --cek --latar-baru --pembanding --seni` dan `potong_zona.py --cek` lulus. Seluruh 11 layer memiliki piksel yang sama dengan master.
- Sidik geometri 29 peta dan sprite lock 63 file lulus.
- Sampel indikator jalan memiliki mikrotekstur 5.61 dengan 0% bidang polos dan tekstur lantai 37.7. Indikator ini mendukung review visual.
- Renderer Chromium membandingkan entry, POI dan exit pada desktop. Emulasi A05 potret dan lanskap memakai pasangan kamera yang sama pada sample entry dan POI. A05 fisik belum diuji.

## Bukti dan sumber

- [Master dibanding Sprint 2](review/master-perbandingan.jpg)
- [Perbandingan renderer](review/renderer-perbandingan.jpg)
- [Detail 1:1](review/detail-1x.png)
- [Oklusi dan base](review/oklusi-overlay.jpg)
- [Data pemeriksaan](review/native-dan-grid.json) dan [data renderer](review/renderer.json)
- SHA-256 master `0422e4c04750edfb9c6aa09d5631408b772747d5c6e376a496b53af897266497`. Sumber dan hash per sektor ada di [sektor.json](sektor.json).

Refs #280
