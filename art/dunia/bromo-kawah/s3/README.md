# Sprint 3 · Batch 1 · Kawah Bromo

Draft review · `approved:false` · #281 · checkpoint `b0ba8e4f5e9447fe730071f852e23b789a3f9528`

Master PNG lossless 2400 × 2400, 6 sektor native 1536 × 1024, 1 u = 1 px.
Fajar dari kiri atas menghasilkan aksen persik pada batu, pagar, tangga dan tenda, dengan pasir abu-arang sebagai bidang utama. Grid, posisi dan base oklusi mengikuti Sprint 2.

| Sampel | Warna median | Titik dunia |
|---|---|---|
| Pasir | `#694B4A` | `(1510,2170)` |
| Batu | `#7C5755` | `(970,1535)` |
| Anak tangga | `#D08675` | `(1250,1060)` |

## Validasi

- Seluruh sektor lolos gerbang native dan identik dengan crop lossless master. Pasangan sumber serta jalur sambungan dicatat di `sektor.json`.
- `oklusi_ulang.py --cek --latar-baru --pembanding --seni` dan `potong_zona.py --cek` lulus. Seluruh 3 layer memiliki piksel yang sama dengan master.
- Sidik geometri 29 peta dan sprite lock 63 file lulus.
- Sampel indikator jalan memiliki mikrotekstur 8.1 dengan 2% bidang polos dan tekstur lantai 37.6. Indikator ini mendukung review visual.
- Renderer Chromium membandingkan entry, POI dan exit pada desktop. Emulasi A05 potret dan lanskap memakai pasangan kamera yang sama pada sample entry dan POI. A05 fisik belum diuji.

## Bukti dan sumber

- [Master dibanding Sprint 2](review/master-perbandingan.jpg)
- [Perbandingan renderer](review/renderer-perbandingan.jpg)
- [Detail 1:1](review/detail-1x.png)
- [Oklusi dan base](review/oklusi-overlay.jpg)
- [Data pemeriksaan](review/native-dan-grid.json) dan [data renderer](review/renderer.json)
- SHA-256 master `b4c03e9e60edbd50834f4963034e9f097e100e40afb18fa3947e048b8f14fca3`. Sumber dan hash per sektor ada di [sektor.json](sektor.json).

Refs #281
