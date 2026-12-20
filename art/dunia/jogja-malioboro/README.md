# Malioboro · Pengecatan detail dan aksesibilitas Wave 1

Koreksi untuk PR #191 dan basis 2c94ec1. Status approved:false. Master penuh disusun dari sektor yang dilukis ulang pada 1536 × 1024 dan overlap tepi. Semua mask menyalin piksel master terbaru. Geometri usulan dan bukti renderer hanya review. Engine, data gameplay, NPC, dan atlas Zila berada pada baseline.

Pengecatan kembali fasad, portiko pasar, trotoar, lampu, angkringan dan Titik Nol. Dua bangku dicat di tepi trotoar timur. Footprint fixture menjaga koridor lewat. Penambahan spot duduk memerlukan review Claude.

Flood fill renderer sebelum 0 POI terputus. Fixture geometri usulan 0 POI terputus. Daftar dan koordinat ada di hasil-browser.json.
Tiga konfigurasi browser review tanpa error halaman atau permintaan aset.

[Crop 1:1 1](review/1x-1.png) · [Crop 1:1 2](review/1x-2.png) · [Crop 1:1 3](review/1x-3.png) · [Acuan Bedroom V2 dan Mixue R2](review/acuan-ketajaman.png)
[Overlay geometri basis](review/overlay.jpg) · [Peta geometri usulan](review/geometri-usulan.json) · [Validator](review/validasi.txt) · [Asal sektor](review/provenance.json) · [Checksum](SHA256SUMS)

[renderer-a05-lanskap-pasar](review/renderer-a05-lanskap-pasar.jpg) · [renderer-a05-potret-pasar](review/renderer-a05-potret-pasar.jpg) · [renderer-desktop-angkringan](review/renderer-desktop-angkringan.jpg) · [renderer-desktop-pasar](review/renderer-desktop-pasar.jpg)

## Indikator detail luminans

- Crop 1 · 5.037 → 22.866
- Crop 2 · 4.365 → 20.92
- Crop 3 · 5.447 → 30.601

Pembanding crop Bedroom V2 19.899 · Mixue R2 22.14. Indikator detail mendampingi inspeksi visual layar dan crop 1:1. Nilai bukan metrik lapang dari review awal. Tangkapan A05 berasal dari emulasi desktop, bukan perangkat fisik. Koordinat overlay dan jalur usulan tetap memerlukan pemeriksaan integrasi Claude.
