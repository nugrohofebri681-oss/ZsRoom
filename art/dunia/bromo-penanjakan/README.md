# Penanjakan · Pengecatan detail dan aksesibilitas Wave 1

Koreksi untuk PR #192 dan basis 2c94ec1. Status approved:false. Master penuh disusun dari sektor yang dilukis ulang pada 1536 × 1024 dan overlap tepi. Semua mask menyalin piksel master terbaru. Geometri usulan dan bukti renderer hanya review. Engine, data gameplay, NPC, dan atlas Zila berada pada baseline.

Teras dan dek mendapat batu, panel, tekstur warung dan objek yang dilukis ulang. Rel kiri dan kanan terbuka pada y1190–1336, sepanjang 146 u per sisi. Paving setara level menghubungkan bordes ke warung dan teras bangku. Grading subuh memakai master sunrise baru dan alpha oklusi dengan geometri sama.

Flood fill renderer sebelum 0 POI terputus. Fixture geometri usulan 0 POI terputus. Daftar dan koordinat ada di hasil-browser.json.
Tiga konfigurasi browser review tanpa error halaman atau permintaan aset.

[Crop 1:1 1](review/1x-1.png) · [Crop 1:1 2](review/1x-2.png) · [Acuan Bedroom V2 dan Mixue R2](review/acuan-ketajaman.png)
[Overlay geometri basis](review/overlay.jpg) · [Peta geometri usulan](review/geometri-usulan.json) · [Validator](review/validasi.txt) · [Asal sektor](review/provenance.json) · [Checksum](SHA256SUMS)

[renderer-a05-lanskap-celah](review/renderer-a05-lanskap-celah.jpg) · [renderer-a05-potret-celah](review/renderer-a05-potret-celah.jpg) · [renderer-desktop-bangku](review/renderer-desktop-bangku.jpg) · [renderer-desktop-celah](review/renderer-desktop-celah.jpg) · [renderer-desktop-jalan-bangku](review/renderer-desktop-jalan-bangku.jpg) · [renderer-desktop-jalan-warung](review/renderer-desktop-jalan-warung.jpg) · [renderer-desktop-warung](review/renderer-desktop-warung.jpg)

## Indikator detail luminans

- Crop 1 · 11.176 → 19.006
- Crop 2 · 9.183 → 24.6

Pembanding crop Bedroom V2 19.899 · Mixue R2 22.14. Indikator detail mendampingi inspeksi visual layar dan crop 1:1. Nilai bukan metrik lapang dari review awal. Tangkapan A05 berasal dari emulasi desktop, bukan perangkat fisik. Koordinat overlay dan jalur usulan tetap memerlukan pemeriksaan integrasi Claude.
