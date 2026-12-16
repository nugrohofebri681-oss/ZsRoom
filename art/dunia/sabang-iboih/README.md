# Iboih · Pengecatan detail dan aksesibilitas Wave 1

Koreksi untuk PR #189 dan basis 2c94ec1. Status approved:false. Master penuh disusun dari sektor yang dilukis ulang pada 1536 × 1024 dan overlap tepi. Semua mask menyalin piksel master terbaru. Geometri usulan dan bukti renderer hanya review. Engine, data gameplay, NPC, dan atlas Zila berada pada baseline.

Pengecatan kembali batas pasir dan air, papan kayu dermaga, kedai dan homestay. Pulau Rubiah dan profil laut utara dipertahankan.

Flood fill renderer sebelum 0 POI terputus. Fixture geometri usulan 0 POI terputus. Daftar dan koordinat ada di hasil-browser.json.
Tiga konfigurasi browser review tanpa error halaman atau permintaan aset.

[Crop 1:1 1](review/1x-1.png) · [Crop 1:1 2](review/1x-2.png) · [Crop 1:1 3](review/1x-3.png) · [Acuan Bedroom V2 dan Mixue R2](review/acuan-ketajaman.png)
[Overlay geometri basis](review/overlay.jpg) · [Validator](review/validasi.txt) · [Asal sektor](review/provenance.json) · [Checksum](SHA256SUMS)

[renderer-a05-lanskap-dermaga](review/renderer-a05-lanskap-dermaga.jpg) · [renderer-a05-potret-dermaga](review/renderer-a05-potret-dermaga.jpg) · [renderer-desktop-dermaga](review/renderer-desktop-dermaga.jpg) · [renderer-desktop-kedai](review/renderer-desktop-kedai.jpg)

## Indikator detail luminans

- Crop 1 · 9.865 → 29.685
- Crop 2 · 9.391 → 29.745
- Crop 3 · 9.9 → 33.065

Pembanding crop Bedroom V2 19.899 · Mixue R2 22.14. Indikator detail mendampingi inspeksi visual layar dan crop 1:1. Nilai bukan metrik lapang dari review awal. Tangkapan A05 berasal dari emulasi desktop, bukan perangkat fisik. Koordinat overlay dan jalur usulan tetap memerlukan pemeriksaan integrasi Claude.
